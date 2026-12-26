import { after } from "next/server";
import { consoleDoor } from "../../access";
import { work } from "../../../lib/recorder.js";
import { act, body, desk } from "./desk";

export const maxDuration = 60;
const oops = (error) => { console.error("console:", error.message); return Response.json({ error: "That didn’t go through. Check your connection and try again." }, { status: 500 }); };

export async function GET(request) {
  if ((await consoleDoor(request)) !== "open") return Response.json({ error: "Sign in to the console first." }, { status: 401 });
  try { return Response.json(await desk(), { headers: { "cache-control": "no-store" } }); } catch (error) { return oops(error); }
}
// Every change answers with the whole desk, so the page always shows what the server decided.
export async function POST(request) {
  if ((await consoleDoor(request)) !== "open") return Response.json({ error: "Sign in to the console first." }, { status: 401 });
  try { const sent = await body(request), done = await act(sent);
    // A newly approved shop starts recording even if the console is closed. Whatever is left carries on when someone opens it.
    if (sent.do === "shop" && sent.yes === true && !done.wrong.length) after(() => work(50_000, { shop: String(sent.shop) }).catch((error) => console.error("work:", error.message)));
    return Response.json({ ...done, desk: await desk() }); } catch (error) { return oops(error); }
}
