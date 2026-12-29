// How a brand dresses its ad: a saved look, its keeper and street, its logo and two colours. Only known ids, plain hex colours and a checked picture are ever kept.
// dressFor, styleOf and inkOn are pure and run in the browser too. tidyLogo runs on the server.
import { BUILD, PRESETS, SLOTS } from "../app/scene/pieces.js";
import { KEEPERS, STREETS } from "../app/scene/worlds.js";

export const PLAIN_STYLE = { look: null, keeper: "", street: "", logo: "", colours: null }, MOST_LOGO = 200 * 1024;
const has = (object, key) => typeof key === "string" && Object.hasOwn(object, key), HEX = /^#[0-9a-f]{6}$/i, SAFE_LOGO = /^data:image\/(png|svg\+xml);base64,[a-z0-9+/]+=*$/i;
const parsed = (value) => { if (typeof value !== "string") return value; try { return JSON.parse(value); } catch { return null; } };

// A saved style, whatever shape it comes in. Anything unknown is left out, so a bad one can never break a stall.
export function styleOf(campaign) {
  const s = parsed(campaign?.style) ?? {}, whole = s.look && typeof s.look === "object" && BUILD.every((slot) => has(SLOTS[slot].pieces, s.look[slot]));
  return {
    look: has(PRESETS, s.look) ? s.look : whole ? Object.fromEntries(BUILD.map((slot) => [slot, s.look[slot]])) : null,
    keeper: has(KEEPERS, s.keeper) ? s.keeper : "", street: has(STREETS, s.street) ? s.street : "",
    logo: typeof s.logo === "string" && s.logo.length < MOST_LOGO * 1.4 && SAFE_LOGO.test(s.logo) ? s.logo : "",
    colours: Array.isArray(s.colours) && s.colours.length === 2 && s.colours.every((c) => HEX.test(c)) ? s.colours.map((c) => c.toLowerCase()) : null,
  };
}
// What the Stall is given. One shop, or no shop chosen yet: the whole stall is the brand's. Several shops: each keeps its own, and the brand is on the product and the bag.
export function dressFor(campaign, shop) {
  const { look, keeper, street, logo, colours } = styleOf(campaign), brand = { ...(logo && { logo }), ...(colours && { colours }) };
  if (shop && (campaign?.shops?.length ?? 0) !== 1) return logo || colours ? { mark: { logo, colours } } : {};
  return { ...(look && { look }), ...(keeper && { keeper }), ...(street && { street }), ...(brand.logo && { logo }), ...(colours && { brandColours: { paint: colours[0], cloth: colours[1] } }) };
}

// Writing on a brand's colour: the brand's colour stays, and the writing turns dark or light until it can be read.
const part = (hex, at) => { const v = parseInt(hex.slice(at, at + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lightness = (hex) => 0.2126 * part(hex, 1) + 0.7152 * part(hex, 3) + 0.0722 * part(hex, 5);
export const contrast = (a, b) => { const [x, y] = [lightness(a), lightness(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
export function inkOn(hex) {
  const best = (list) => list.reduce((a, b) => (contrast(b, hex) > contrast(a, hex) ? b : a)), warm = best(["#2b1712", "#fff1d8"]);
  return contrast(warm, hex) >= 4.5 ? warm : best(["#000000", "#ffffff"]);
}

// ---- A logo ----
// Drawn shapes only. A tag that is not on this list goes, with everything inside it: scripts, foreignObject, pictures, links, animation.
const TAGS = new Set("svg g path rect circle ellipse line polyline polygon defs lineargradient radialgradient stop clippath mask pattern symbol use title desc text tspan style".split(" "));
const SHAPES = new Set("path rect circle ellipse line polyline polygon text use".split(" "));
const outside = (css) => /@import|expression|javascript:|\\|<|&#/i.test(css) || /url\(\s*(?!["']?#)/i.test(css);
const ATTR = /([^\s=/"'<>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g, TAG = /^<(\/?)([a-z][\w:.-]*)((?:\s+[^\s=/"'<>]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/i;
function attributes(text) {
  let out = "";
  for (const [, name, a, b] of text.matchAll(ATTR)) {
    const value = a ?? b, low = name.toLowerCase();
    if (low.startsWith("on") || low.startsWith("xmlns") || value.includes("<") || outside(value)) continue;
    if (low === "href" || low === "xlink:href") { if (/^#[\w.:-]+$/.test(value)) out += ` href="${value}"`; continue; }
    if (/^[a-z][\w-]*$/i.test(name) || low === "xml:space") out += ` ${name}="${value.replaceAll('"', "&quot;")}"`;
  }
  return out;
}
// Reads the file tag by tag and writes a new one from what is allowed. Anything that does not read cleanly is refused, never guessed at.
export function cleanSvg(source) {
  let rest = source.replace(/^\uFEFF/, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<\?[\s\S]*?\?>/g, "").replace(/<!DOCTYPE[^>[]*(\[[^\]]*\])?[^>]*>/i, (all, inner) => (inner ? "<!" : "")).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, (_, text) => (text.includes("<") ? "" : text)).trim();
  let out = "", drawn = 0, skip = 0;
  const open = [];
  while (rest) {
    if (rest[0] !== "<") {
      const end = rest.indexOf("<"), text = end < 0 ? rest : rest.slice(0, end), inside = open.at(-1);
      rest = end < 0 ? "" : rest.slice(end);
      if (!open.length) { if (text.trim()) return null; continue; }
      if (skip || !["style", "text", "tspan", "title", "desc"].includes(inside)) continue;
      if (inside === "style") { if (!outside(text)) out += text; } else out += text.replace(/&(?!(amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/gi, "&amp;");
      continue;
    }
    const tag = TAG.exec(rest);
    if (!tag) return null;
    rest = rest.slice(tag[0].length);
    const [, closing, name, attrs, alone] = tag, low = name.toLowerCase();
    if (closing) {
      if (open.pop() !== low) return null;
      if (skip) skip -= 1; else out += `</${name}>`;
      if (!open.length) break;
      continue;
    }
    if (!open.length && low !== "svg") return null;
    const bad = skip > 0 || !TAGS.has(low);
    if (!bad) { drawn += SHAPES.has(low) ? 1 : 0; out += `<${name}${open.length ? "" : ' xmlns="http://www.w3.org/2000/svg"'}${attributes(attrs)}${alone ? "/" : ""}>`; }
    if (!alone) { open.push(low); if (bad) skip += 1; } else if (!open.length) break;
  }
  return drawn && !open.length && !rest.trim() ? out : null;
}
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
// What the file is, is read from its bytes, never from its name or from what the browser says.
export function tidyLogo(data) {
  const found = /^data:[\w/+.-]*(?:;charset=[\w-]+)?;base64,([a-z0-9+/]+=*)$/i.exec(String(data ?? "").slice(0, MOST_LOGO * 1.5 + 100)), no = (why) => ({ logo: "", wrong: [why] });
  if (String(data ?? "").length > MOST_LOGO * 1.4) return no("That file is too big. A logo can be up to 200 KB.");
  const bytes = found && Buffer.from(found[1], "base64");
  if (!bytes?.length) return no("Choose a PNG or an SVG.");
  if (bytes.length > MOST_LOGO) return no("That file is too big. A logo can be up to 200 KB.");
  if (PNG.every((b, i) => bytes[i] === b)) {
    if (bytes.length < 33 || bytes.toString("latin1", 12, 16) !== "IHDR") return no("That PNG doesn’t open. Save it again and retry.");
    const [w, h] = [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
    return w && h && w <= 4096 && h <= 4096 ? { logo: `data:image/png;base64,${bytes.toString("base64")}`, wrong: [] } : no("That picture is too large. Make it 4,096 pixels or less on each side.");
  }
  const text = bytes.toString("utf8");
  if (!/<svg[\s>]/i.test(text)) return no("Choose a PNG or an SVG.");
  const clean = cleanSvg(text);
  return clean ? { logo: `data:image/svg+xml;base64,${Buffer.from(clean).toString("base64")}`, wrong: [] } : no("That SVG can’t be used safely. Save it as plain SVG with outlined shapes, or use a PNG.");
}
// What is saved. The logo is checked again here, whatever the page sent.
export function tidyStyle(sent) {
  const style = styleOf({ style: sent });
  return JSON.stringify({ ...style, logo: style.logo ? tidyLogo(style.logo).logo : "" });
}
