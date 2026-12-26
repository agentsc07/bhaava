import { consoleDoor } from "../../../../access";
import { one } from "../../../../../lib/db.js";

// Any recording, drafts included, for the people who approve them. The public clip route never serves these.
export async function GET(request, { params }) {
  if ((await consoleDoor(request)) !== "open") return Response.json({ error: "Sign in to the console first." }, { status: 401 });
  const row = await one("select audio from recordings where id=? and audio is not null", [(await params).id]);
  if (!row) return Response.json({ error: "That recording isn’t ready yet." }, { status: 404 });
  return new Response(row.audio, { headers: { "content-type": "audio/mpeg", "cache-control": "private, no-store" } });
}
