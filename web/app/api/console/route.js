import { consoleDoor } from "../../access";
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
  try { const done = await act(await body(request)); return Response.json({ ...done, desk: await desk() }); } catch (error) { return oops(error); }
}
