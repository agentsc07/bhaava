import { one } from "../../../../lib/db.js";
import { door } from "../../../access";

// Serves only clips that are approved, checked and live at this moment. Drafts are played through the console, never here.
export async function GET(request, { params }) {
  if (door(request) !== "open") return new Response(null, { status: 401 });
  const row = await one("select audio from recordings where id=? and live=1 and status='ready'", [(await params).id]);
  if (!row) return new Response(null, { status: 404 });
  return new Response(row.audio, { headers: { "content-type": "audio/mpeg", "cache-control": "private, max-age=300" } });
}
