import assert from "node:assert/strict";
import test from "node:test";
import { PRESETS } from "../app/scene/pieces.js";
import { MOST_LOGO, cleanSvg, contrast, dressFor, inkOn, styleOf, tidyLogo, tidyStyle } from "../lib/style.js";

const svg = (inside, more = "") => `<svg viewBox="0 0 9 9"${more}>${inside}</svg>`, data = (text, type = "image/svg+xml") => `data:${type};base64,${Buffer.from(text).toString("base64")}`;
const png = (w = 8, h = 8) => { const b = Buffer.alloc(40); b.set([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]); b.write("IHDR", 12, "latin1"); b.writeUInt32BE(w, 16); b.writeUInt32BE(h, 20); return b; };
const back = (logo) => Buffer.from(logo.split(",")[1], "base64").toString();
const logo = tidyLogo(data(svg('<path d="M0 0h9v9z"/>'))).logo, style = { look: "sweets", keeper: "turban", street: "sea", logo, colours: ["#C8321F", "#fff1d8"] };

test("one shop, or none yet, wears the whole look; several shops wear only the mark", () => {
  const whole = { look: "sweets", keeper: "turban", street: "sea", logo, brandColours: { paint: "#c8321f", cloth: "#fff1d8" } };
  assert.deepEqual(dressFor({ style, shops: ["a"] }, { id: "a" }), whole);
  assert.deepEqual(dressFor({ style: JSON.stringify(style), shops: ["a", "b"] }), whole);
  assert.deepEqual(dressFor({ style, shops: ["a", "b"] }, { id: "a" }), { mark: { logo, colours: ["#c8321f", "#fff1d8"] } });
});
test("no style, or a broken one, changes nothing", () => {
  for (const bad of ["", null, undefined, "{", "[]", "7", { look: "castle", keeper: "constructor", street: "__proto__", logo: "https://evil.example/x.png", colours: ["red", "#fff"] }]) {
    assert.deepEqual(dressFor({ style: bad, shops: ["a"] }, { id: "a" }), {});
    assert.deepEqual(dressFor({ style: bad, shops: ["a", "b"] }, { id: "a" }), {});
  }
});
test("a look made of pieces is kept only when every piece is known", () => {
  assert.deepEqual(styleOf({ style: { look: { ...PRESETS.tea, extra: 1 } } }).look, PRESETS.tea);
  assert.equal(styleOf({ style: { look: { ...PRESETS.tea, roof: "gold" } } }).look, null);
  assert.equal(styleOf({ style: { look: { roof: "tin" } } }).look, null);
});
test("a logo is known by its bytes, and by its size", () => {
  assert.equal(tidyLogo(data(png(), "text/plain")).logo.slice(0, 22), "data:image/png;base64,");
  for (const bad of ["", null, "x", data("GIF89a......", "image/png"), data("<html></html>"), data(png(9000, 9)), data(Buffer.alloc(MOST_LOGO + 1)), `data:image/png;base64,${"A".repeat(400_000)}`]) assert.deepEqual([tidyLogo(bad).logo, tidyLogo(bad).wrong.length], ["", 1]);
});
test("an SVG keeps its drawing and loses everything that could run or call out", () => {
  const dirty = svg(`<script>alert(1)</script><style>.a{fill:red}</style><style>@import url(https://x.example/a.css);</style><foreignObject><div onclick="x()"><b>hi</b></div></foreignObject><image href="https://x.example/p.png"/><a href="javascript:alert(1)"><path d="M1 1"/></a>
    <g onload="x()" fill="url(https://x.example/f)"><path class="a" d="M0 0h9v9z" fill="url(#g)" onclick='x()' style="fill:url(//x.example)"/><use xlink:href="https://x.example/s.svg#a"/><use xlink:href="#p"/></g><animate attributeName="href" to="javascript:1"/>`, ' onload="x()" xmlns="http://www.w3.org/2000/svg"');
  const clean = back(tidyLogo(data(`<?xml version="1.0"?><!-- hi --><!DOCTYPE svg PUBLIC "a" "http://b">${dirty}`)).logo);
  assert.doesNotMatch(clean, /script|onload|onclick|foreign|x\.example|javascript|<image|<a |animate|@import|<div/i);
  assert.match(clean, /<path class="a" d="M0 0h9v9z" fill="url\(#g\)"\/>/);
  assert.match(clean, /<use href="#p"\/>/); assert.match(clean, /\.a\{fill:red\}/);
});
test("an SVG that does not read cleanly is refused", () => {
  for (const bad of [svg("<path d='M0 0'"), svg("<g><path d='M0 0'/>"), svg("<g></svg><path/></g>"), svg(""), "<p><svg></svg></p>", `<!DOCTYPE svg [<!ENTITY x "<script/>">]>${svg("<path d='M0 0'/>")}`, `${svg("<path d='M0 0'/>")}<script>1</script>`, svg("<path d=M0/>")]) assert.equal(cleanSvg(bad), null, bad);
  const coded = cleanSvg(svg(`<path d="M0 0" style="fill:&#117;rl(https://x.example)"/>`));
  assert.doesNotMatch(coded, /example/);
});
test("what is saved is checked again", () => {
  const kept = JSON.parse(tidyStyle({ ...style, logo: data(svg('<script>1</script><path d="M0 0"/>')), more: 1 }));
  assert.deepEqual(Object.keys(kept), ["look", "keeper", "street", "logo", "colours"]);
  assert.doesNotMatch(back(kept.logo), /script/);
});
test("writing can be read on any colour, and the colour is never changed", () => {
  for (let r = 0; r < 256; r += 15) for (let g = 0; g < 256; g += 15) for (let b = 0; b < 256; b += 15) { const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`; assert.ok(contrast(inkOn(hex), hex) >= 4.5, hex); }
});
