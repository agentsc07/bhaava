import { consoleDoor } from "../../../access";
import { results } from "../../../../lib/results.js";

export async function GET(request) {
  if ((await consoleDoor(request)) !== "open") return Response.json({ error: "Sign in to the console first." }, { status: 401 });
  const query = new URL(request.url).searchParams;
  return Response.json(await results({ brand: query.get("brand") ?? "", sample: query.get("sample") === "1" }), { headers: { "cache-control": "no-store" } });
}
