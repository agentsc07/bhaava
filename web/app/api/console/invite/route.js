import { consoleDoor } from "../../../access";
import { one } from "../../../../lib/db.js";
import { invites, newInvite } from "../../../../lib/join.js";
import { body } from "../desk";

const locked = async (request) => (await consoleDoor(request)) !== "open" && Response.json({ error: "Sign in to the console first." }, { status: 401 });
const links = async () => Response.json(await invites(), { headers: { "cache-control": "no-store" } });
export async function GET(request) { return (await locked(request)) || links(); }
export async function POST(request) {
  const shut = await locked(request);
  if (shut) return shut;
  const { brand } = await body(request);
  if (!(await one("select 1 from brands where id=?", [String(brand ?? "")]))) return Response.json({ error: "Choose a brand first." }, { status: 404 });
  await newInvite(brand);
  return links();
}
