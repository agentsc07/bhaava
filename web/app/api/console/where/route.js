import { consoleDoor } from "../../../access";
import { candidates, isOpen } from "../../../../lib/catalogue.js";
import { india } from "../../../../lib/db.js";
import { paused } from "../../../../lib/meter.js";

// The same function the live ad uses, asked for every area and kind of site.
export async function GET(request) {
  if ((await consoleDoor(request)) !== "open") return Response.json({ error: "Sign in to the console first." }, { status: 401 });
  const cells = [], now = Date.now(), { time } = india(now), stopped = await paused();
  const { data } = await candidates({ area: "", site: "", now });
  for (const area of data.areas) for (const site of ["music", "story", "video", "news"]) {
    const { list } = await candidates({ area: area.id, site, now });
    cells.push({ area: area.id, site, open: data.shops.some((s) => s.area === area.id && !s.off && isOpen(s, time)), list: list.map((c) => ({ product: c.product.id, brand: c.product.brand, shop: c.shop.id, campaign: c.campaign.id })) });
  }
  return Response.json({ time, paused: stopped, cells }, { headers: { "cache-control": "no-store" } });
}
