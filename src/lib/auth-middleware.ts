import NextAuth from "next-auth";
import type { JWT } from "next-auth/jwt";

export const { auth } = NextAuth({
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  useSecureCookies: process.env.NODE_ENV === "production",
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },
  providers: [],
  callbacks: {
    async session({ session, token }) {
      const authToken: JWT = token;
      session.user.id = authToken.sub ?? "";
      session.user.role = authToken.role ?? "EDITOR";
      return session;
    },
  },
});
