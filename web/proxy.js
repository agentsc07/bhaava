import { NextResponse } from "next/server";
import { consoleDoor, door } from "./app/access";

export function proxy(request) {
  const state = door(request), { pathname } = request.nextUrl;
  if (state === "open") {
    if (!pathname.startsWith("/console") || pathname === "/console/enter") return NextResponse.next();
    const desk = consoleDoor(request);
    if (desk === "open") return NextResponse.next();
    if (desk === "unset") return new NextResponse("The brand console needs its CONSOLE_PASSWORD setting before it can open.", { status: 503 });
    return NextResponse.redirect(new URL("/console/enter", request.url));
  }
  if (state === "unset") return new NextResponse("This site needs its SITE_PASSWORD setting before it can open.", { status: 503 });
  // A shopkeeper's invite is its own key: these pages and calls check it themselves and open nothing else.
  if (pathname === "/enter" || pathname === "/api/enter" || pathname === "/join" || pathname.startsWith("/api/join")) return NextResponse.next();
  if (pathname.startsWith("/api/") || pathname.startsWith("/clips/")) return new NextResponse(null, { status: 401 });
  return NextResponse.redirect(new URL(pathname === "/three" ? "/enter?to=three" : "/enter", request.url));
}
// Everything except the site's own code, fonts and icon.
export const config = { matcher: "/((?!_next/static|icon.svg).*)" };
