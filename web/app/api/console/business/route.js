import { consoleDoor } from "../../../access";
import { randomBytes } from "node:crypto";
import { one, run } from "../../../../lib/db.js";
import { body } from "../desk";

// A new business starts empty: a name, one sentence about it, and nothing else. Products and shops come later.
export async function POST(request) {
  if ((await consoleDoor(request)) !== "open") return Response.json({ error: "Sign in to the console first." }, { status: 401 });
  const sent = await body(request), tidy = (text, most) => String(text ?? "").replace(/[<>{}]/g, "").replace(/\s+/g, " ").trim().slice(0, most), name = tidy(sent.name, 60), about = tidy(sent.about, 200);
  if (name.length < 2) return Response.json({ wrong: ["Give the business a name."] });
  if (!about) return Response.json({ wrong: ["Say what it sells, in one sentence."] });
  if (await one("select 1 from brands where lower(name)=lower(?)", [name])) return Response.json({ wrong: ["There is already a business with this name."] });
  const id = `${name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "business"}-${randomBytes(3).toString("hex")}`;
  await run("insert into brands(id, name, tone, never, must) values(?, ?, ?, '[]', '[]')", [id, name, about]);
  return Response.json({ id, wrong: [] });
}
