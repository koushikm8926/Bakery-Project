import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { requestHost } from "@/lib/request-host";

const ADMIN_HOST = "admin.sandtonbakery.com";
const SHOP_URL = "https://www.sandtonbakery.com";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The admin address opens the portal; its links to the shop go to the main site.
  if (pathname === "/" || pathname === "/shop") {
    if (requestHost(request.headers) !== ADMIN_HOST) return NextResponse.next();
    return NextResponse.redirect(pathname === "/" ? new URL("/admin", request.url) : `${SHOP_URL}/shop`);
  }

  // Optimistic check only: bounce visitors without a session cookie away from
  // the admin portal. The real role check happens on the server in every admin
  // page and action (see src/lib/session.ts).
  if (pathname === "/admin/login") return NextResponse.next();
  if (!request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/", "/shop", "/admin/:path*"] };
