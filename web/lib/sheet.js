import { inflateRawSync } from "node:zlib";
import { lineProblems } from "./catalogue.js";
import { NEEDS } from "./words.js";

// Reads a price sheet: CSV, TSV or .xlsx. A sheet is only data. Nothing in it is ever run, and a person confirms the prices before anything is saved.
export const MOST_ROWS = 120_000, MOST_PRICE = 99_999, MOST_BYTES = 60 * 1024 * 1024;
const MOST_COLUMNS = 60, oops = (message) => Object.assign(new Error(message), { sheet: true });
export const LETTERS = { hi: /[\u0900-\u0963\u0966-\u097f]/, te: /[ఀ-౿]/, ta: /[஀-௿]/, kn: /[ಀ-೿]/, bn: /[\u0980-\u09ff]/ };

// ---- Rows and cells ----
export function readText(bytes) {
  const text = bytes[0] === 0xff && bytes[1] === 0xfe ? new TextDecoder("utf-16le").decode(bytes) : new TextDecoder().decode(bytes);
  if (text.includes("\0")) throw oops("This isn’t a CSV, TSV or .xlsx file.");
  const first = text.slice(0, 2000).split(/\r?\n/).find((l) => l.trim()) ?? "", many = (mark) => first.split(mark).length;
  const mark = ["\t", ",", ";"].sort((a, b) => many(b) - many(a))[0], rows = [];
  let row = [], cell = "", quoted = false, opened = 0;
  const end = () => { if (row.length < MOST_COLUMNS) row.push(cell); cell = ""; };
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += c; i += 1; } else quoted = false; }
    else if (c === '"' && !cell) { quoted = true; opened = rows.length + 1; }
    else if (c === mark) end();
    else if (c === "\n") { end(); rows.push(row); row = []; if (rows.length > MOST_ROWS + 10) throw oops(`Use at most ${MOST_ROWS.toLocaleString("en-IN")} rows in one sheet.`); }
    else if (c !== "\r") cell += c;
  }
  if (quoted) throw oops(`A quote mark opened in row ${opened} is never closed.`);
  if (cell || row.length) { end(); rows.push(row); }
  return rows;
}

// An .xlsx is a zip of XML. Only the few parts we need are unpacked, each with a size limit, and entities are never expanded.
function unzip(zip) {
  let at = zip.length - 22;
  for (const stop = Math.max(0, at - 65_536); at >= stop && zip.readUInt32LE(at) !== 0x06054b50; at -= 1);
  if (at < 0 || zip.readUInt32LE(at) !== 0x06054b50) throw oops("This .xlsx file is damaged. Save it again and retry.");
  const files = new Map(), total = zip.readUInt16LE(at + 10);
  let next = zip.readUInt32LE(at + 16), left = MOST_BYTES;
  for (let i = 0; i < Math.min(total, 2000); i += 1) {
    if (zip.readUInt32LE(next) !== 0x02014b50) break;
    const name = zip.readUInt16LE(next + 28), extra = zip.readUInt16LE(next + 30), note = zip.readUInt16LE(next + 32);
    files.set(zip.toString("utf8", next + 46, next + 46 + name), { how: zip.readUInt16LE(next + 10), size: zip.readUInt32LE(next + 20), from: zip.readUInt32LE(next + 42) });
    next += 46 + name + extra + note;
  }
  return (name) => {
    const f = files.get(name);
    if (!f) return "";
    const from = f.from + 30 + zip.readUInt16LE(f.from + 26) + zip.readUInt16LE(f.from + 28), packed = zip.subarray(from, from + f.size);
    let out;
    try { out = f.how === 0 ? packed : f.how === 8 ? inflateRawSync(packed, { maxOutputLength: Math.max(1, left) }) : null; }
    catch (error) { throw oops(error.code === "ERR_BUFFER_TOO_LARGE" ? "This sheet is too big once unpacked. Split it, or save it as CSV." : "This .xlsx file is damaged. Save it again and retry."); }
    if (!out || out.length > left) throw oops("This .xlsx file can’t be read. Save it as CSV and try again.");
    left -= out.length;
    const xml = out.toString("utf8");
    if (/<!(DOCTYPE|ENTITY)/i.test(xml)) throw oops("This .xlsx file has parts that aren’t allowed. Save it as CSV and try again.");
    return xml;
  };
}
const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const plain = (xml) => xml.replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|(amp|lt|gt|quot|apos));/gi, (whole, ten, hex, name) => { if (name) return NAMED[name.toLowerCase()]; const n = ten ? Number(ten) : parseInt(hex, 16); return n <= 0x10ffff ? String.fromCodePoint(n) : ""; });
// Walks <tag ...>inside</tag> from left to right without looking anything up twice, so a hostile file cannot make it slow.
function* tags(xml, tag) {
  for (let at = 0; ;) {
    const from = xml.indexOf(`<${tag}`, at);
    if (from < 0) return;
    const head = xml.indexOf(">", from);
    if (head < 0) return;
    at = head + 1;
    if (!/[\s/>]/.test(xml[from + tag.length + 1])) continue;
    const about = xml.slice(from + tag.length + 1, head);
    if (about.endsWith("/")) { yield [about, ""]; continue; }
    const to = xml.indexOf(`</${tag}>`, at);
    if (to < 0) return;
    yield [about, xml.slice(at, to)];
    at = to + tag.length + 3;
  }
}
const words = (xml) => { let text = ""; for (const [, inside] of tags(xml, "t")) text += plain(inside); return text; };
const attribute = (about, name) => about.match(new RegExp(`(?:^|\\s)${name}="([^"]{0,300})"`))?.[1];
export function readXlsx(bytes) {
  const part = unzip(Buffer.from(bytes)), first = [...tags(part("xl/workbook.xml"), "sheet")].find(([about]) => !/state="(very)?hidden"/i.test(about)), link = first && attribute(first[0], "r:id");
  const target = link && [...tags(part("xl/_rels/workbook.xml.rels"), "Relationship")].find(([about]) => attribute(about, "Id") === link);
  const path = target ? attribute(target[0], "Target") : "worksheets/sheet1.xml", sheet = part(path.startsWith("/") ? path.slice(1) : `xl/${path}`);
  if (!sheet) throw oops("No sheet was found in this file. Save it as CSV and try again.");
  const shared = [...tags(part("xl/sharedStrings.xml"), "si")].map(([, inside]) => words(inside)), rows = [];
  for (const [about, inside] of tags(sheet, "row")) {
    const n = Number(attribute(about, "r")) || rows.length + 1, row = [];
    if (n > MOST_ROWS + 10) throw oops(`Use at most ${MOST_ROWS.toLocaleString("en-IN")} rows in one sheet.`);
    for (const [cell, value] of tags(inside, "c")) {
      const letters = attribute(cell, "r")?.match(/^[A-Z]{1,3}/)?.[0], column = letters ? [...letters].reduce((sum, c) => sum * 26 + c.charCodeAt(0) - 64, 0) - 1 : row.length;
      if (column >= MOST_COLUMNS) continue;
      const kind = attribute(cell, "t"), [v] = tags(value, "v"), raw = v ? plain(v[1]) : "";
      // The result of a formula may be out of date, so it is refused instead of trusted.
      row[column] = /<f[\s>/]/.test(value) ? "=formula" : kind === "s" ? shared[Number(raw)] ?? "" : kind === "inlineStr" ? words(value) : raw;
    }
    while (rows.length < n - 1) rows.push([]);
    rows.push(Array.from(row, (c) => c ?? ""));
  }
  return rows;
}
export function readRows(bytes) {
  try { return bytes[0] === 0x50 && bytes[1] === 0x4b ? readXlsx(bytes) : readText(bytes); }
  catch (error) { if (error.sheet) throw error; throw oops("This file can’t be read. Save it as CSV and try again."); }
}

// ---- Headers, in any order and many spellings. The first spelling found wins, so a selling price beats an MRP. ----
const HEADERS = {
  name: ["name", "productname", "itemname", "product", "item", "title"], price: ["price", "sellingprice", "saleprice", "priceinrupees", "pricers", "priceinr", "rate", "amount", "mrp"],
  lowest: ["lowestprice", "lowest", "minimumprice", "minprice", "leastprice", "floorprice"], stock: ["stock", "quantity", "qty", "units", "instock", "available", "stockleft"],
  shop: ["shop", "shops", "shopname", "soldat", "store", "stores", "branch", "outlet"], facts: ["facts", "fact", "goodtoknow"], detail: ["detail", "details", "description", "size", "packsize", "pack", "whatitis"],
  category: ["category", "type", "section", "department", "group"], push: ["push", "priority", "pushit"],
};
const TONGUE = { hindi: "hi", hi: "hi", telugu: "te", te: "te", tamil: "ta", ta: "ta", kannada: "kn", kn: "kn", bengali: "bn", bangla: "bn", bn: "bn", english: "en", en: "en" };
export function columnsOf(row) {
  const heads = row.map((cell) => {
    const parts = String(cell ?? "").toLowerCase().split(/[^a-z]+/).filter(Boolean), tongue = parts.map((p) => TONGUE[p]).find(Boolean) ?? "en";
    return { tongue, word: parts.filter((p) => !TONGUE[p] && p !== "in" && p !== "the").join("") || (parts.length ? "name" : "") };
  });
  const at = {};
  for (const [key, spellings] of Object.entries(HEADERS)) for (const tongue of ["en", "hi", "te", "ta", "kn", "bn"]) {
    if (tongue !== "en" && key !== "name" && key !== "detail") continue;
    for (const s of spellings) { const i = heads.findIndex((h) => h.word === s && h.tongue === tongue); if (i >= 0) { at[tongue === "en" ? key : `${key}_${tongue}`] = i; break; } }
  }
  return at;
}

// ---- One row ----
const digits = (text) => text.replace(/[०-९]/g, (d) => d.charCodeAt(0) - 0x966).replace(/[౦-౯]/g, (d) => d.charCodeAt(0) - 0xc66).replace(/[௦-௯]/g, (d) => d.charCodeAt(0) - 0xbe6).replace(/[೦-೯]/g, (d) => d.charCodeAt(0) - 0xce6);
export function money(cell) {
  const found = digits(cell.trim()).match(/^(?:₹|rs\.?|inr)?\s*(\d{1,3}(?:,\d{2,3})+|\d{1,9})(?:\.0{1,2})?\s*(?:\/-|rupees|rs\.?)?$/i), n = found ? Number(found[1].replaceAll(",", "")) : NaN;
  return n >= 1 && n <= MOST_PRICE ? n : null;
}
const clean = (value, most) => String(value ?? "").replace(/[\p{Cc}\p{Cf}<>{}]/gu, " ").replace(/\s+/g, " ").trim().slice(0, most);
const banned = (text) => lineProblems("gentle", text, {}).find((why) => why.includes("can’t"));
const same = (text) => text.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu, "");
const NONE = /^(no|none|out|out of stock|sold out|nil)$/i, SOME = /^(yes|y|in stock|available|many|plenty)?$/i;

// Turns the rows into items, and says in plain words what is wrong with each row that can't be used. Such a row is left out whole.
export function readItems(rows, { shops, shop: usual = "" }) {
  const top = rows.slice(0, 10).findIndex((row) => { const at = columnsOf(row); return at.name !== undefined && at.price !== undefined; });
  if (top < 0) throw oops("The first row needs column names. At least “Name” and “Price” have to be there.");
  const at = columnsOf(rows[top]), byName = new Map(shops.flatMap((s) => [s.id, ...Object.values(s.name)].map((n) => [same(n), s.id]))), items = [], wrong = [], look = [], seen = new Map();
  for (let i = top + 1; i < rows.length; i += 1) {
    const row = rows[i], get = (key) => (at[key] === undefined ? "" : String(row[at[key]] ?? "").trim()), n = i + 1;
    if (!row.some((cell) => String(cell ?? "").trim())) continue;
    if (items.length + wrong.length >= MOST_ROWS) throw oops(`Use at most ${MOST_ROWS.toLocaleString("en-IN")} rows in one sheet.`);
    const why = [], name = {}, detail = {};
    if (Object.keys(at).some((key) => /^[=+@]|^-./.test(get(key)))) why.push("A cell holds a formula or starts with = + - or @. Paste the plain value.");
    for (const lang of ["en", "hi", "te", "ta", "kn", "bn"]) {
      const tail = lang === "en" ? "" : `_${lang}`, called = clean(get(`name${tail}`), 60), about = clean(get(`detail${tail}`), 60);
      if (called) name[lang] = called;
      if (about) detail[lang] = about;
      if (lang !== "en" && [called, about].some((t) => t && !LETTERS[lang].test(t))) why.push(`The ${{ hi: "Hindi", te: "Telugu", ta: "Tamil", kn: "Kannada", bn: "Bengali" }[lang]} words aren’t in ${{ hi: "Hindi", te: "Telugu", ta: "Tamil", kn: "Kannada", bn: "Bengali" }[lang]} letters.`);
    }
    if (!/[a-z]/i.test(name.en ?? "")) why.push("Give it a name in English letters.");
    const price = money(get("price")), lowest = get("lowest") ? money(get("lowest")) : price, left = digits(get("stock")).replaceAll(",", "");
    if (price === null) why.push(get("price") ? `“${clean(get("price"), 20)}” isn’t one whole price from ₹1 to ₹99,999.` : "The price is missing.");
    else if (lowest === null) why.push("The lowest price isn’t one whole price.");
    else if (lowest > price) why.push(`The lowest price, ₹${lowest}, is above the price, ₹${price}.`);
    const units = /^\d{1,6}(\.0+)?$/.test(left) ? Math.trunc(Number(left)) : null;
    if (units === null && !NONE.test(left) && !SOME.test(left) && left !== "-") why.push("Stock is a number, yes or no.");
    const where = (get("shop") || usual).split(/[;|]/).map((s) => s.trim()).filter(Boolean), sold = where.map((s) => byName.get(same(s)));
    if (!where.length) why.push("Say which shop sells it.");
    where.forEach((s, k) => { if (!sold[k]) why.push(`There is no shop called “${clean(s, 40)}”.`); });
    const push = get("push") ? Number(get("push")) : 0;
    if (![0, 1, 2, 3].includes(push)) why.push("Push is 0, 1, 2 or 3.");
    const facts = get("facts").split(/[;|]/).map((f) => clean(f, 140)).filter(Boolean).slice(0, 6).map((text, k) => ({ id: `f${k + 1}`, text: { en: text } }));
    if (facts.some((f) => /₹|rupee/i.test(f.text.en))) why.push("Leave prices out of the facts.");
    const not = [...Object.values(name), ...Object.values(detail), ...facts.map((f) => f.text.en)].map(banned).find(Boolean);
    if (not) why.push(not);
    const key = `${same(name.en ?? "")}|${same(detail.en ?? "")}`;
    for (const s of new Set(sold)) if (s) { const had = seen.get(`${key}|${s}`); if (had) why.push(`It is the same as row ${had}.`); else if (!why.length) seen.set(`${key}|${s}`, n); }
    if (why.length) { wrong.push({ row: n, name: name.en ?? "", why: [...new Set(why)] }); continue; }
    if (price >= 10_000 || lowest < price * 0.3) look.push({ row: n, name: name.en, price, lowest });
    items.push({ row: n, key, name, detail, price, lowest, units, available: units === 0 || NONE.test(left) ? 0 : 1, shops: [...new Set(sold)], category: clean(get("category"), 40), facts, push });
  }
  return { items, wrong, look, columns: Object.keys(at) };
}

// ---- What an item is for ----
// Plain words first: they are instant, free and always give the same answer. Only what they can't place is ever asked about.
const RULES = [
  [/\b(shampoo|soap|toothpaste|toothbrush|razor|shav\w*|haircut|hair ?oil|face ?wash|lotion|deodorant|comb|talc|sanitary|personal care|grooming)\b/, "personal"],
  [/\b(detergent|cleaner|phenyl|mop|broom|bucket|dish ?wash|garbage|scrub\w*|matchbox|candles?|bulb|foil|napkins?|tissues?|agarbatti|incense|household|cleaning)\b/, "household"],
  [/\b(t-?shirts?|shirts?|kurt[ai]s?|sar(ee|i)s?|dupatta|jeans|trousers?|socks?|shawl|sweater|jacket|leggings?|clothing|garments?|apparel)\b/, "clothing"],
  [/\b(notebooks?|pens?|pencils?|erasers?|stapler|files?|folders?|markers?|glue|geometry|crayons?|textbooks?|books?|stationery|sketch ?book)\b/, "study"],
  [/\b(charger|cable|earphones?|screen guard|tempered|phone (case|cover)|battery|repair|adapter|power ?bank)\b/, "repair"],
  [/\b(jasmine|marigold|roses?|garlands?|flowers?|bouquet|lotus|gajra)\b/, "flowers", "gift"],
  [/\b(laddoos?|laddus?|barfi|burfi|jalebi|halwa|peda|jamuns?|rasgullas?|mysore pak|katli|kheer|payasam|sweets?|mithai|chocolates?|cakes?|pastry|kulfi|ice ?cream|cookies|candy|brownies?|dessert)\b/, "sweet"],
  [/\b(gift|hamper|assorted|mithai|barfi|katli|bouquet)\b/, "gift"], [/\b(cake|gift|hamper|mithai|celebration|party|laddoos?|biryani)\b/, "celebrate"],
  [/\b(iced?|cold|chilled|soda|lassi|buttermilk|chaas|cola|squash|sherbet|sharbat|coconut water|lemonade|milkshake|smoothie|cold drinks?|nannari)\b(?! wash)/, "cold_drink"],
  [/\b(chai|hot (tea|coffee|chocolate|milk)|filter coffee|coffee|kashayam|green tea|(ginger|masala|lemon|cardamom|tulsi) tea|tea|soup|hot drinks?)\b/, "hot_drink"], [/\b(coffee|energy drink|espresso)\b/, "stay_awake"],
  [/\b(idli|dosa|upma|poha|pongal|paratha|vada|uttapam|cornflakes|oats|muesli|bread|breakfast)\b/, "breakfast"],
  [/\b(ready to eat|instant|noodles|cup noodles|heat and eat|frozen|khichdi|pasta|maggi)\b/, "quick_dinner"],
  [/\b(biryani|pulao|thali|meals?|curry|dal makhani|rajma|chole|paneer butter|fried rice|combo|roti|naan)\b/, "full_meal"],
  [/\b(khichdi|curd rice|sambar rice|rasam|lemon rice|pongal|home ?style)\b/, "comfort_food"],
  [/\b(chips|namkeen|mixture|murukku|chakli|popcorn|peanuts|bhujia|sev|makhana|nachos|crackers|wafers|snacks?|khakhra)\b/, "munch"],
  [/\b(samosas?|pakodas?|bajji|bonda|sandwich|puffs?|rolls?|buns?|cutlets?|biscuits?|rusks?|toast|momos?|snacks?)\b/, "light_bite"],
  [/\b(family pack|party pack|sharing|bucket biryani|platter)\b/, "share"],
  [/\b(fresh|apples?|bananas?|mango(es)?|oranges?|grapes|papaya|guava|pomegranate|tomato(es)?|onions?|potato(es)?|spinach|carrots?|juice|fruits?|vegetables?|coriander)\b/, "fresh"],
  [/\b(atta|flour|rice bag|raw rice|basmati|ponni|sona masoori|toor|moong|urad|chana|dal|sugar|salt|oil|ghee|masala powder|turmeric|chilli powder|milk|curd|butter|pickle|papad|jaggery|rava|besan|spices?|grocer(y|ies)|staples|pulses|dairy)\b/, "groceries"],
];
// A snack made with one of these is not the thing itself: “Tomato chips” is not fresh, and “Coffee biscuit” is not a hot drink.
const NOT = [[["munch", "light_bite", "quick_dinner", "sweet"], ["fresh", "groceries", "hot_drink", "stay_awake"]], [["household", "personal", "clothing", "study", "repair"], ["fresh", "flowers", "groceries", "light_bite", "sweet", "munch", "full_meal", "gift", "celebrate", "hot_drink", "cold_drink", "breakfast", "stay_awake", "comfort_food", "quick_dinner", "share"]], [["cold_drink"], ["hot_drink", "fresh"]]];
export function needsOf({ name, detail, category }) {
  const text = `${name.en} ${detail?.en ?? ""} ${category ?? ""}`.toLowerCase();
  let found = [...new Set(RULES.filter(([words]) => words.test(text)).flatMap(([, ...needs]) => needs))];
  for (const [has, drop] of NOT) if (found.some((n) => has.includes(n))) found = found.filter((n) => has.includes(n) || !drop.includes(n));
  return found.slice(0, 3);
}
export const fitsOf = (needs) => needs.map((n) => NEEDS[n]).join("; ") || "nothing in particular";
