import { consoleDoor } from "../../../access";
import { one } from "../../../../lib/db.js";
import { work } from "../../../../lib/recorder.js";
import { body } from "../desk";

export const maxDuration = 60;

// Records and checks waiting clips for one product, or one shop that has just joined, while someone is looking.
export async function POST(request) {
  if ((await consoleDoor(request)) !== "open") return Response.json({ error: "Sign in to the console first." }, { status: 401 });
  const { product, shop } = await body(request);
  if (shop) {
    if (!(await one("select 1 from shops where id=? and state='live'", [String(shop)]))) return Response.json({ error: "There is no such shop." }, { status: 404 });
    try { return Response.json(await work(5000, { shop: String(shop) })); }
    catch (error) { console.error("work:", error.message); return Response.json({ error: "Recording stopped for a moment. It will carry on." }, { status: 502 }); }
  }
  if (!(await one("select 1 from products where id=?", [String(product ?? "")]))) return Response.json({ error: "There is no such product." }, { status: 404 });
  try { return Response.json(await work(5000, { product })); }
  catch (error) { console.error("work:", error.message); return Response.json({ error: "Recording stopped for a moment. It will carry on." }, { status: 502 }); }
}
