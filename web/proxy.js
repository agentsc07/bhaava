import { NextResponse } from "next/server";
import { door } from "./app/access";

export function proxy(request) {
  const state = door(request), { pathname } = request.nextUrl;
  if (state === "open") return NextResponse.next();
  if (state === "unset") return new NextResponse("This site needs its SITE_PASSWORD setting before it can open.", { status: 503 });
  if (pathname === "/enter" || pathname === "/api/enter") return NextResponse.next();
  if (pathname.startsWith("/api/") || pathname.startsWith("/clips/")) return new NextResponse(null, { status: 401 });
  return NextResponse.redirect(new URL(pathname === "/three" ? "/enter?to=three" : "/enter", request.url));
}
// Everything except the site's own code, fonts and icon.
export const config = { matcher: "/((?!_next/static|icon.svg).*)" };
