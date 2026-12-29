import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { launchOf } from "../../../lib/places.js";

export const alt = "A shopkeeper at a small lit stall in the evening, asking: can I ask you something?";
export const size = { width: 1200, height: 630 }, contentType = "image/jpeg";
export const dynamic = "force-dynamic";

// Our own drawing of the stall, with the business's name written under the question. Chat apps drop heavy pictures, so it leaves as a JPEG;
// sharp comes with Next. If it is missing, the drawing goes out as it is, without the name.
export default async function Image({ params }) {
  const art = join(process.cwd(), "app/s/art"), launch = await launchOf((await params).key), name = launch?.brandName ?? "";
  const [stall, font] = await Promise.all([readFile(join(art, "stall.jpg")), readFile(join(art, "yatra-one.ttf"))]);
  const drawn = new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", position: "relative", fontFamily: "Yatra" }}>
      <img src={`data:image/jpeg;base64,${stall.toString("base64")}`} width={1200} height={630} alt="" />
      {/^[\x20-\x7e]{1,40}$/.test(name) && <div style={{ position: "absolute", left: 64, bottom: 56, display: "flex", padding: "10px 24px", borderRadius: 12, background: "#ffc774", color: "#17151c", fontSize: 36 }}>{`From ${name}`}</div>}
    </div>,
    { ...size, fonts: [{ name: "Yatra", data: font, weight: 400, style: "normal" }] },
  );
  const picture = await import("sharp").then(async ({ default: sharp }) => sharp(Buffer.from(await drawn.arrayBuffer())).jpeg({ quality: 84 }).toBuffer()).catch(() => stall);
  return new Response(picture, { headers: { "content-type": contentType, "cache-control": "public, max-age=3600" } });
}
