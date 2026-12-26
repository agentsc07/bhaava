import { consoleDoor } from "../../../access";
import { spend, take } from "../../../../lib/meter.js";
import { TYPES, readPriceList } from "../../../../lib/pricelist.js";

export const maxDuration = 60;
const MOST = 8 * 1024 * 1024;
const say = (error, status) => Response.json({ error }, { status });

export async function POST(request) {
  if ((await consoleDoor(request)) !== "open") return Response.json({ error: "Sign in to the console first." }, { status: 401 });
  const size = Number(request.headers.get("content-length"));
  if (!size) return say("The file didn’t arrive. Choose it again.", 411);
  if (size > MOST + 10_000) return say("That file is over 8 MB. Take a smaller photo or crop it.", 413);
  const file = (await request.formData().catch(() => new FormData())).get("list");
  if (!file?.size || !TYPES[file.type]) return say("Use a JPG or PNG photo, or a PDF.", 415);
  if (file.size > MOST) return say("That file is over 8 MB. Take a smaller photo or crop it.", 413);
  if (!(await take("reading"))) return say("Today’s limit for reading price lists is reached. Add products by hand, or try again tomorrow.", 429);
  try {
    const { usage, ...found } = await readPriceList(file);
    await spend("make", "read", usage?.pages_processed ?? 1);
    return Response.json(found);
  } catch (error) {
    console.error("read:", error.message);
    return say(error.name === "TimeoutError" ? "Reading took too long. Try a closer, sharper photo of one page." : "The list couldn’t be read. Try a closer, sharper photo of one page.", 502);
  }
}
