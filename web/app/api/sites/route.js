import { consoleDoor, door } from "../../access";
import { launchOf, onList, saveSites, sites } from "../../../lib/places.js";
import { paused } from "../../../lib/meter.js";
import { body } from "../console/desk";

const shut = async (request) => (await consoleDoor(request)) !== "open" && Response.json({ error: "Sign in to the console first." }, { status: 401 });

// ad.js asks this before it draws anything, so a website that is not on the list, or a launch that is over, shows nothing at all.
export async function GET(request) {
  if (new URL(request.url).searchParams.has("list")) return (await shut(request)) || Response.json({ sites: await sites() }, { headers: { "cache-control": "no-store" } });
  if (door(request) !== "open") return new Response(null, { status: 401 });
  const key = new URL(request.url).searchParams.get("c"), from = request.headers.get("origin") ?? request.headers.get("referer"), mine = new URL(request.url).host === (() => { try { return new URL(from).host; } catch { return null; } })();
  const headers = { "cache-control": "no-store", vary: "origin", ...(request.headers.get("origin") && { "access-control-allow-origin": request.headers.get("origin") }) };
  if (!mine && !onList(from, await sites())) return Response.json({ show: false, why: "This website is not on the list. Add it under Places in the console." }, { headers });
  const launch = await launchOf(key), show = Boolean(launch?.launched && !launch.paused && !(await paused()));
  return Response.json({ show, ...(!show && { why: launch ? "This launch is not running." : "There is no launch with this key." }) }, { headers });
}
export async function POST(request) {
  const no = await shut(request);
  if (no) return no;
  return Response.json(await saveSites((await body(request)).sites));
}
