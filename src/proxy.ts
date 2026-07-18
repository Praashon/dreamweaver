import { auth } from "@/lib/auth/server";
import { NextRequest } from "next/server";
import { getAuthRedirect } from "@/lib/auth/redirect";

export default function middleware(request: NextRequest) {
  // Server actions do their own auth checks.
  if (request.headers.has("Next-Action")) {
    return;
  }
  const redirectTo = getAuthRedirect(
    request.nextUrl.pathname === "/auth/callback"
      ? request.nextUrl.searchParams.get("redirect")
      : request.nextUrl.pathname + request.nextUrl.search,
  );
  return auth.middleware({
    loginUrl: `/sign-in?redirect=${encodeURIComponent(redirectTo)}`,
  })(request);
}

export const config = {
  // Neon exchanges the callback verifier for an app session before rendering.
  matcher: [
    "/auth/callback",
    "/dream/:path*",
    "/dashboard/:path*",
    "/settings/:path*",
  ],
};
