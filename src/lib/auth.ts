import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { DefaultSession } from "next-auth";
import type { JWT } from "next-auth/jwt";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { loginSchema } from "@/features/auth/schema";
import { getClientIp, RateLimiter } from "@/lib/rate-limit";

declare module "next-auth" {
  interface User {
    role: Role;
  }

  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: Role;
  }
}

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 5;
const emailRateLimiter = new RateLimiter(MAX_LOGIN_ATTEMPTS, LOGIN_WINDOW_MS);
const ipRateLimiter = new RateLimiter(MAX_LOGIN_ATTEMPTS * 3, LOGIN_WINDOW_MS);

// Precomputed valid bcrypt hash used to keep timing consistent when a user is missing.
const DUMMY_PASSWORD_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKcEeO7eL5w2wC8I9hQ4N8W5vR1bY8o2vR1bK";

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  useSecureCookies: process.env.NODE_ENV === "production",
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
    updateAge: 60 * 60,
  },
  pages: {
    signIn: "/admin/login",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);

        if (!parsed.success) {
          return null;
        }

        const email = parsed.data.email.trim().toLowerCase();
        const ip = await getClientIp();
        const ipKey = `login-ip:${ip}`;
        const emailKey = `login-email:${email}`;

        if (ipRateLimiter.isLimited(ipKey) || emailRateLimiter.isLimited(emailKey)) {
          return null;
        }

        let user;

        try {
          user = await prisma.user.findUnique({ where: { email } });
        } catch (error) {
          if (
            error instanceof PrismaClientKnownRequestError &&
            error.code === "P2021"
          ) {
            throw new Error("The database is not initialized.");
          }

          throw error;
        }

        if (!user) {
          await bcrypt.compare(parsed.data.password, DUMMY_PASSWORD_HASH);
          ipRateLimiter.recordFailure(ipKey);
          emailRateLimiter.recordFailure(emailKey);
          return null;
        }

        const passwordMatches = await bcrypt.compare(
          parsed.data.password,
          user.passwordHash,
        );

        if (!passwordMatches || user.role !== "ADMIN") {
          ipRateLimiter.recordFailure(ipKey);
          emailRateLimiter.recordFailure(emailKey);
          return null;
        }

        emailRateLimiter.clear(emailKey);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role;
      }

      return token;
    },
    async session({ session, token }) {
      const authToken: JWT = token;
      session.user.id = authToken.sub ?? "";
      session.user.role = authToken.role ?? "EDITOR";
      return session;
    },
  },
});

/**
 * Admin session check for API routes (returns true/false).
 * Currently verifies the NextAuth ADMIN session; replace with custom auth if needed.
 */
export async function requireAdmin(): Promise<boolean> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId || session.user.role !== "ADMIN") {
    return false;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  return user?.role === "ADMIN";
}
