import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { launchOf } from "../../../lib/places.js";
import { inkOn, styleOf } from "../../../lib/style.js";

export const alt = "A shopkeeper at a small lit stall in the evening, asking: can I ask you something?";
export const size = { width: 1200, height: 630 }, contentType = "image/jpeg";
export const dynamic = "force-dynamic";

// Our own drawing of the stall, with the business's name under the question, on its own colour and beside its logo when it has them. Chat apps drop heavy pictures, so it leaves as a JPEG;
// sharp comes with Next. If it is missing, the drawing goes out as it is, without the name.
export default async function Image({ params }) {
  const art = join(process.cwd(), "app/s/art"), launch = await launchOf((await params).key), name = launch?.brandName ?? "", { logo, colours } = styleOf(launch), paint = colours?.[0] ?? "#ffc774", plain = /^[\x20-\x7e]{1,40}$/.test(name);
  const [stall, font] = await Promise.all([readFile(join(art, "stall.jpg")), readFile(join(art, "yatra-one.ttf"))]);
  const drawn = new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", position: "relative", fontFamily: "Yatra" }}>
      <img src={`data:image/jpeg;base64,${stall.toString("base64")}`} width={1200} height={630} alt="" />
      {(plain || logo) && <div style={{ position: "absolute", left: 64, bottom: 56, display: "flex", alignItems: "center", gap: 18, padding: "10px 24px", borderRadius: 12, background: paint, color: inkOn(paint), fontSize: 36 }}>{logo && <img src={logo} width={56} height={56} alt="" style={{ objectFit: "contain" }} />}{plain && `From ${name}`}</div>}
    </div>,
    { ...size, fonts: [{ name: "Yatra", data: font, weight: 400, style: "normal" }] },
  );
  const picture = await import("sharp").then(async ({ default: sharp }) => sharp(Buffer.from(await drawn.arrayBuffer())).jpeg({ quality: 84 }).toBuffer()).catch(() => stall);
  return new Response(picture, { headers: { "content-type": contentType, "cache-control": "public, max-age=3600" } });
}
