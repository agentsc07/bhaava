import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { consoleDoor } from "../../../access";
import { PATTERNS, SMALL, patternProblems, patternsOf, recordLikely, review, save, savePatterns, sentence } from "../../../../lib/bulk.js";
import { all, one } from "../../../../lib/db.js";
import { LANGS, fill, work } from "../../../../lib/recorder.js";
import { MOST_BYTES, readItems, readRows } from "../../../../lib/sheet.js";

export const maxDuration = 60;
const MOST_SENT = 9 * 1024 * 1024; // the page packs a sheet before sending it, so one lakh rows fit
const say = (error, status) => Response.json({ error }, { status });
const EXAMPLE = [
  ["Name", "Size", "Category", "Price", "Lowest price", "Stock", "Shop", "Facts", "Hindi name", "Hindi size", "Telugu name", "Telugu size", "Tamil name", "Tamil size", "Kannada name", "Kannada size", "Bengali name", "Bengali size", "Push"],
  ["Lemon Rice", "One bowl", "Meals", "60", "50", "20", "Rasoi", "Made fresh every morning; Not spicy", "लेमन राइस", "एक कटोरा", "నిమ్మకాయ పులిహోర", "ఒక గిన్నె", "எலுமிச்சை சாதம்", "ஒரு கிண்ணம்", "ಚಿತ್ರಾನ್ನ", "ಒಂದು ಬಟ್ಟಲು", "লেবু ভাত", "এক বাটি", "2"],
  ["Masala Banana Chips", "200 g pack", "Snacks", "80", "", "yes", "", "", "", "", "", "", "", "", "", "", "", "", "0"],
];

// A sheet to start from. Its shop is a real one from this console, so it can be uploaded as it is.
export async function GET(request) {
  if ((await consoleDoor(request)) !== "open") return say("Sign in to the console first.", 401);
  const shop = await one("select name from shops where state='live' and off=0 order by brand, id limit 1"), name = shop ? JSON.parse(shop.name).en : "", rows = EXAMPLE.map((r, i) => r.map((c, k) => (i && k === 6 ? name : c)));
  return new Response("\ufeff" + rows.map((r) => r.map((c) => (/[",]/.test(c) ? `"${c.replaceAll('"', '""')}"` : c)).join(",")).join("\r\n"), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="bhaava-price-sheet.csv"' } });
}

// step=look reads the sheet and saves nothing. step=save needs the mark of the sheet the person was shown, so nobody can confirm prices they did not see.
export async function POST(request) {
  if ((await consoleDoor(request)) !== "open") return say("Sign in to the console first.", 401);
  const from = request.headers.get("origin");
  if (from && new URL(from).host !== request.headers.get("host")) return say("Open the console and try again.", 403);
  const size = Number(request.headers.get("content-length"));
  if (!size) return say("The file didn’t arrive. Choose it again.", 411);
  if (size > MOST_SENT) return say("That sheet is too big. Split it into two and add them one after the other.", 413);
  const sent = await request.formData().catch(() => new FormData()), get = (key) => String(sent.get(key) ?? "");
  const row = await one("select * from brands where id=?", [get("brand")]);
  if (!row) return say("Choose a brand first.", 400);
  const brand = { ...row, never: JSON.parse(row.never), must: JSON.parse(row.must) };
  try {
    if (get("step") === "record") {
      const { queued } = await recordLikely(30, { brand: brand.id }), { stopped } = await work(12_000, { bulk: true });
      const [n] = await all("select sum(status='ready') ready, sum(status in ('queued', 'recording', 'checking')) waiting, sum(status='failed') failed from recordings r join products p on p.id=r.ref where r.kind='bulk' and r.live=1 and p.brand=?", [brand.id]);
      return Response.json({ queued, ready: n.ready ?? 0, waiting: n.waiting ?? 0, failed: n.failed ?? 0, stopped });
    }
    const file = sent.get("sheet");
    if (!file?.size) return say("Choose a CSV, TSV or .xlsx file.", 400);
    let bytes = Buffer.from(await file.arrayBuffer());
    if (get("packed") === "1") try { bytes = gunzipSync(bytes, { maxOutputLength: MOST_BYTES }); } catch { return say("That sheet is too big or damaged. Split it, or save it as CSV and try again.", 413); }
    const shops = (await all("select id, name from shops where state='live' and off=0 and brand in ('', ?)", [brand.id])).map((s) => ({ ...s, name: JSON.parse(s.name) })), shop = shops.find((s) => s.id === get("shop"))?.id ?? "";
    const sum = createHash("sha256").update(bytes).update(`|${brand.id}|${shop}`).digest("hex"), read = readItems(readRows(bytes), { shops, shop }), approved = await patternsOf(brand.id);
    let words = null;
    try { words = JSON.parse(get("words")); } catch {}
    const known = Object.keys(approved).length > 0, texts = known ? approved : Object.fromEntries(LANGS.map((l) => [l, String(words?.[l] ?? PATTERNS[l]).trim().slice(0, 160)]));
    const found = await review(brand, read.items, texts), wrong = [...read.wrong, ...found.wrong].sort((a, b) => a.row - b.row), langs = Object.fromEntries(LANGS.map((l) => [l, found.list.filter((i) => i.name[l]).length]));
    if (get("step") === "save") {
      if (get("sum") !== sum) return say("The sheet changed while you were looking. Check it again.", 409);
      if (get("prices") !== "right") return say("Confirm the prices first.", 400);
      if (!found.list.length) return say("No row in this sheet can be saved.", 400);
      if (found.big && !known) {
        // Only the sentences for languages this sheet can really use are approved.
        const use = Object.fromEntries(LANGS.filter((l) => langs[l]).map((l) => [l, texts[l]])), done = words ? await savePatterns(brand, use) : { wrong: ["Approve the sentence first."] };
        if (done.wrong.length) return Response.json({ wrong: done.wrong });
      }
      return Response.json({ wrong: [], ...(await save(brand, found.list, texts)), left: wrong.length });
    }
    const first = (l) => found.list.find((i) => i.name[l]), byPrice = [...found.list].sort((a, b) => a.price - b.price), few = found.list.length <= SMALL ? found.list : [...new Set([...found.list.slice(0, 10), ...byPrice.slice(0, 5), ...byPrice.slice(-5)])];
    const nameOf = (id) => shops.find((s) => s.id === id)?.name;
    return Response.json({
      sum, rows: found.rows, items: found.list.length, big: found.big, small: found.small, columns: read.columns, langs, wrongCount: wrong.length, wrong: wrong.slice(0, 50), look: read.look.slice(0, 20),
      from: byPrice[0]?.price, to: byPrice.at(-1)?.price, few: few.map((i) => ({ row: i.row, name: i.name.en, detail: i.detail.en ?? "", price: i.price, lowest: i.lowest, at: i.at.map((s) => `${nameOf(s.shop).en}${s.price === i.price ? "" : `, ₹${s.price}`}`) })),
      words: found.big && !known ? LANGS.filter((l) => langs[l]).map((l) => ({ lang: l, text: texts[l], heard: fill(sentence(texts[l], l, first(l)), { price: first(l).at[0].price, shop: { name: { [l]: nameOf(first(l).at[0].shop)[l] ?? nameOf(first(l).at[0].shop).en } }, lang: l }), wrong: patternProblems(l, texts[l], brand) })) : [],
    });
  } catch (error) {
    if (error.sheet) return say(error.message, 422);
    console.error("upload:", error.message);
    return say("That didn’t go through. Nothing more was saved. Try the same sheet again: nothing is added twice.", 500);
  }
}
