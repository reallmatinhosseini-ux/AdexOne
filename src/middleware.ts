import { NextResponse, type NextRequest } from "next/server";

/**
 * Lightweight middleware — just redirects unauthenticated users away from
 * protected routes based on cookie presence. Real auth checks happen in
 * server components via requireUser()/requireAdmin() so rendering is safe.
 */

const PROTECTED = [/^\/dashboard/, /^\/journal/, /^\/analytics/, /^\/ai/, /^\/accounts/, /^\/community/, /^\/feed/, /^\/inbox/, /^\/leaderboards/, /^\/profile/, /^\/settings/, /^\/checkout/, /^\/u\//];
const AUTH_ROUTES = [/^\/login/, /^\/register/, /^\/forgot-password/];
const ADMIN = [/^\/admin/];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // In demo mode (no DATABASE_URL) let everyone through so investors can explore.
  if (!process.env.DATABASE_URL) return NextResponse.next();
  const hasSession = req.cookies.get("adex_session")?.value;

  // Admin requires any session; the page itself enforces role via requireAdmin()
  if (ADMIN.some((r) => r.test(pathname)) && !hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (PROTECTED.some((r) => r.test(pathname)) && !hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (AUTH_ROUTES.some((r) => r.test(pathname)) && hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
