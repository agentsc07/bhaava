import { consoleDoor } from "../../../access";
import { asked, decideChange } from "../../../../lib/spoken.js";
import { body } from "../desk";

// Changes shopkeepers asked for that go past the brand's own limits. Nothing happens until the brand decides.
const locked = async (request) => (await consoleDoor(request)) !== "open" && Response.json({ error: "Sign in to the console first." }, { status: 401 });
const waiting = async (brand) => Response.json({ list: await asked(brand) }, { headers: { "cache-control": "no-store" } });
export async function GET(request) { return (await locked(request)) || waiting(new URL(request.url).searchParams.get("brand") ?? ""); }
export async function POST(request) {
  const shut = await locked(request);
  if (shut) return shut;
  const { brand, id, yes } = await body(request), { wrong, product } = await decideChange(String(brand ?? ""), id, yes === true);
  return Response.json({ wrong, product, list: await asked(String(brand ?? "")) });
}
