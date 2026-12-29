// Makes an INVENTED catalogue of 100,000 items in a test database, to prove that a big catalogue stays fast.
// Run from web/: ANDAAZ_DATA=/some/test/folder node scripts/lakh.mjs [how many] [sheet.csv]
// With a second value it writes the items as a sheet instead, to try the upload.
import { existsSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const many = Number(process.argv[2] ?? 100_000), sheet = process.argv[3], folder = process.env.ANDAAZ_DATA;
if (!sheet && (!folder || resolve(folder) === resolve("data") || process.env.DATABASE_URL)) { console.error("Set ANDAAZ_DATA to a test folder. This never writes to web/data or a hosted database."); process.exit(1); }
if (existsSync("../.env")) process.loadEnvFile("../.env");

// [category, what, prices from and to, pack sizes]
const G = ["100 g pack", "200 g pack", "250 g pack", "400 g pack", "500 g pack", "1 kg pack", "Pack of two", "Pack of five", "Family pack", "Small pack"], M = ["One plate", "Two plates", "Box for one", "Box for two", "Family pack"], C = ["200 ml cup", "300 ml bottle", "500 ml bottle", "1 litre bottle", "Pack of four"], W = ["Size S", "Size M", "Size L", "Size XL", "Size XXL"], N = ["One piece", "Pack of two", "Pack of three", "Pack of six", "Pack of ten"];
const KINDS = [
  ["Snacks", ["Banana Chips", "Potato Chips", "Tapioca Chips", "Murukku", "Mixture", "Roasted Makhana", "Khakhra", "Ribbon Pakoda", "Roasted Peanuts", "Popcorn"], 20, 260, G], ["Bakery", ["Butter Biscuits", "Milk Rusk", "Veg Puff", "Sweet Bun", "Cream Roll"], 15, 240, G],
  ["Sweets", ["Besan Laddoo", "Coconut Barfi", "Milk Peda", "Mysore Pak", "Jalebi", "Carrot Halwa"], 60, 900, G], ["Meals", ["Veg Biryani", "Veg Pulao", "Curd Rice", "Lemon Rice", "Rajma Meal", "Paneer Curry Meal", "Vegetable Khichdi", "Chole Combo"], 60, 480, M],
  ["Ready to eat", ["Instant Noodles", "Instant Upma", "Instant Pasta", "Heat and Eat Dal"], 20, 220, G], ["Breakfast", ["Idli", "Masala Dosa", "Poha", "Aloo Paratha", "Rava Upma"], 30, 220, M],
  ["Cold drinks", ["Lassi", "Buttermilk", "Lemon Soda", "Cold Coffee", "Rose Sherbet", "Coconut Water"], 20, 240, C], ["Hot drinks", ["Ginger Tea", "Filter Coffee", "Green Tea", "Tomato Soup"], 15, 180, C],
  ["Fruits and vegetables", ["Apples", "Bananas", "Tomatoes", "Onions", "Spinach", "Guava"], 20, 320, G], ["Groceries", ["Toor Dal", "Wheat Atta", "Sona Masoori Rice", "Groundnut Oil", "Jaggery", "Turmeric Powder", "Mango Pickle"], 40, 1400, G],
  ["Household", ["Floor Cleaner", "Dishwash Bar", "Detergent Powder", "Agarbatti", "Cotton Mop"], 20, 700, N], ["Personal care", ["Bath Soap", "Herbal Shampoo", "Hair Oil", "Toothpaste"], 20, 600, N],
  ["Clothing", ["Cotton Shirt", "Cotton Kurta", "Silk Saree", "Printed Dupatta", "Winter Shawl"], 199, 12000, W], ["Stationery", ["Ruled Notebook", "Gel Pen", "Sketch Book", "Exam File"], 10, 400, N], ["Flowers", ["Jasmine Garland", "Marigold Garland", "Rose Bouquet"], 30, 900, N],
  ["Phone things", ["Phone Cover", "Charger Cable", "Earphones"], 99, 2400, N], ["Pooja room", ["Brass Lamp", "Copper Kalash"], 150, 6000, N], ["Toys", ["Wooden Top", "Rag Doll"], 60, 1500, N],
];
const FIRST = ["Malnad", "Godavari", "Konkan", "Deccan", "Kaveri", "Nilgiri", "Awadh", "Marwar", "Mithila", "Kutch", "Chettinad", "Rayalaseema", "Coorg", "Braj", "Vidarbha", "Telangana", "Malabar", "Udupi", "Kashi", "Hampi"], SECOND = ["Classic", "Masala", "Pepper", "Garden", "Festive", "Village", "Morning", "Evening", "Royal", "Simple", "Golden", "Rustic", "Sunday", "Corner", "Heritage", "Little", "Monsoon", "Summer", "Hilltop", "Riverside"];
// The same numbers every time, so two runs can be compared.
let seed = 20261229;
const roll = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
const things = KINDS.flatMap(([category, names, from, to, sizes]) => names.map((name) => ({ category, name, from, to, sizes }))), shops = ["chai-adda", "lakshmi", "amma-mess", "gulab"], items = [];
make: for (let round = 0; ; round += 1) for (const t of things) {
  if (items.length >= many) break make;
  const name = `${FIRST[round % 20]} ${SECOND[Math.floor(round / 20) % 20]} ${t.name}`, detail = t.sizes[Math.floor(round / 400) % t.sizes.length];
  if (round >= 400 * t.sizes.length) { if (round >= 4000) throw new Error("That is more items than this script can name."); continue; }
  const price = Math.round(t.from + (t.to - t.from) * roll() ** 2), x = roll();
  items.push({ row: items.length + 2, key: `${name}|${detail}`.toLowerCase(), name: { en: name }, detail: { en: detail }, price, lowest: Math.ceil(price * (0.75 + roll() * 0.2)), units: x < 0.05 ? 0 : x < 0.5 ? Math.ceil(roll() * 200) : null, available: x < 0.05 ? 0 : 1, shops: [shops[Math.floor(roll() * 4)]], category: t.category, facts: roll() < 0.3 ? [{ id: "f1", text: { en: "Packed the same day." } }] : [], push: roll() < 0.002 ? 3 : roll() < 0.02 ? 2 : roll() < 0.1 ? 1 : 0 });
}
if (sheet) {
  const cell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : v);
  writeFileSync(sheet, "\ufeff" + [["Name", "Size", "Category", "Price", "Lowest price", "Stock", "Shop", "Facts", "Push"], ...items.map((i) => [i.name.en, i.detail.en, i.category, i.price, i.lowest, i.units ?? "yes", i.shops[0], i.facts.map((f) => f.text.en).join("; "), i.push])].map((r) => r.map(cell).join(",")).join("\r\n"));
  console.log(`${items.length} invented items written to ${sheet}`);
  process.exit(0);
}
const { all, one, run } = await import("../lib/db.js"), { saveCampaign } = await import("../lib/catalogue.js"), { savePatterns, review, save, PATTERNS } = await import("../lib/bulk.js");
const brand = { id: "lakh-bazaar", name: "Lakh Bazaar (invented)", never: [], must: [] };
await run("insert or ignore into brands values(?, ?, 'Plain and friendly', '[]', '[]')", [brand.id, brand.name]);
if (!(await one("select 1 from campaigns where brand=?", [brand.id]))) await saveCampaign({ brand: brand.id, name: "Lakh Bazaar test (invented)", areas: ["secunderabad", "indiranagar"], shops, sites: ["music", "story", "video", "news"], starts: "2026-12-01", ends: "2027-02-28", budget: 5000 });
await savePatterns(brand, { en: PATTERNS.en });
const start = performance.now(), { list, wrong } = await review(brand, items), checked = performance.now(), done = await save(brand, list, null), saved = performance.now();
console.log(`checked ${items.length} in ${Math.round(checked - start)} ms, ${wrong.length} left out; saved ${done.big} in ${Math.round(saved - checked)} ms; tagged`, done.tagged);
console.log((await all("select need, count(*) n, max(push) push from needs group by need order by n desc")).map((r) => `${r.need} ${r.n}`).join(", "));
process.exit(0);
