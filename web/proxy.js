import { NextResponse } from "next/server";
import { consoleDoor, door, openSite } from "./app/access";
import { ancestors, fromWeb, holds, mayOpen, pass, sites, webPass } from "./lib/places.js";

// Passwords first. Null means come in.
function stopped(request) {
  const state = door(request), { pathname } = request.nextUrl;
  if (state === "open") {
    if (!(pathname === "/console" || pathname.startsWith("/console/")) || pathname === "/console/enter") return null;
    const desk = consoleDoor(request);
    if (desk === "open") return null;
    if (desk === "unset") return new NextResponse("The brand console needs its CONSOLE_PASSWORD setting before it can open.", { status: 503 });
    return NextResponse.redirect(new URL("/console/enter", request.url));
  }
  if (state === "unset") return openSite() ? new NextResponse("This page is not open to everyone.", { status: 404 }) : new NextResponse("This site needs its SITE_PASSWORD setting before it can open.", { status: 503 });
  // A shopkeeper's invite or private link is its own key: these pages and calls check it themselves and open nothing else.
  if (pathname === "/enter" || pathname === "/api/enter" || ["/join", "/shop"].includes(pathname) || pathname.startsWith("/api/join") || pathname.startsWith("/api/shop/")) return null;
  if (pathname.startsWith("/api/") || pathname.startsWith("/clips/") || pathname === "/ad.js") return new NextResponse(null, { status: 401 });
  return NextResponse.redirect(new URL(pathname === "/three" ? "/enter?to=three" : "/enter", request.url));
}

export async function proxy(request) {
  const no = stopped(request), { pathname, searchParams } = request.nextUrl, web = searchParams.get("site") === "web";
  if (no) return no;
  // An ad on somebody's website runs only if that website is on the list. This runs on Node everywhere, so it can read the list.
  if (((["/api/start", "/api/hello"].includes(pathname) && web) || (pathname === "/api/ask" && fromWeb(request))) && !webPass(request)) return NextResponse.json({ result: null, paused: true, reason: "site not allowed" }, { status: 403 });
  if (pathname !== "/ask") {
    const next = NextResponse.next();
    if (!pathname.startsWith("/api/") && pathname !== "/ad.js") next.headers.set("content-security-policy", "frame-ancestors 'self'");
    return next;
  }
  if (web && !holds(searchParams.get("pass")) && (await mayOpen(request))) {
    const to = new URL(request.url);
    to.searchParams.set("pass", pass());
    return NextResponse.redirect(to);
  }
  const next = NextResponse.next();
  next.headers.set("content-security-policy", ancestors(await sites()));
  next.headers.set("referrer-policy", "strict-origin-when-cross-origin");
  return next;
}
// Everything except the site's own code, fonts and icon.
export const config = { matcher: "/((?!_next/static|icon.svg).*)" };
