import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-middleware";

export const proxy = auth((request) => {
  const pathname = request.nextUrl.pathname;
  const isAdminRoute = pathname.startsWith("/admin");
  const isLoginRoute = pathname === "/admin/login";
  const isAuthenticatedAdmin = request.auth?.user?.role === "ADMIN";

  if (isLoginRoute && isAuthenticatedAdmin) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  if (isAdminRoute && !isLoginRoute && !isAuthenticatedAdmin) {
    const loginUrl = new URL("/admin/login", request.url);
    const relativeCallback = `${pathname}${request.nextUrl.search}`;
    loginUrl.searchParams.set("callbackUrl", relativeCallback);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*"],
};
