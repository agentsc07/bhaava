import { all, india, run, setting } from "./db.js";
import { estimate } from "./meter.js";
import { STOCK } from "./seed.js";
import { WISHES } from "./words.js";

// Only counts ever reach this file. A topic nobody sells is shown once five people have asked for it.
export const ENOUGH = 5, WINDOW_DAYS = 30;
const DAY = 86_400_000, WHATS = ["heard", "answered", "suggested", "yes", "opened"];

// Heard and answered happen before a product is chosen, so they count every ad. The rest counts only this brand's products.
export function tally(rows, mine) {
  const kept = rows.filter((r) => !r.product || mine.has(r.product)), empty = () => Object.fromEntries(WHATS.map((w) => [w, 0]));
  const total = empty(), by = { product: {}, shop: {}, lang: {}, site: {} };
  for (const r of kept) {
    if (!(r.what in total)) continue;
    total[r.what] += r.n;
    for (const key of Object.keys(by)) if (r[key]) (by[key][r[key]] ??= empty())[r.what] += r.n;
  }
  return { total, by };
}
export const unmet = (rows) => rows.filter((r) => r.n >= ENOUGH && WISHES[r.topic]).map((r) => ({ name: WISHES[r.topic].name, n: r.n })).sort((a, b) => b.n - a.n);

function dice(seed) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; }
// Invented results, the same every time, so the page can be shown before any real ad has run. Always stored with sample=1.
export function sampleCounts(now = Date.now()) {
  const roll = dice(20261226), sums = new Map(), pairs = Object.entries(STOCK).flatMap(([shop, products]) => products.map((product) => [shop, product]));
  const add = (day, what, product, shop, lang, site) => { const id = [day, what, product, shop, lang, site].join("|"); sums.set(id, (sums.get(id) ?? 0) + 1); };
  const busy = { music: 34, story: 16, video: 27, news: 22 }, share = { en: 0.4, hi: 0.36, te: 0.24 }, answers = { music: 0.31, story: 0.38, video: 0.24, news: 0.29 };
  const weight = pairs.map((_, i) => 1 + ((i * 7) % 5)), all = weight.reduce((a, b) => a + b, 0);
  for (let back = 13; back >= 0; back -= 1) for (const [site, n] of Object.entries(busy)) for (const [lang, part] of Object.entries(share)) {
    const day = india(now - back * DAY).day;
    for (let i = Math.round(n * part * (0.75 + roll() * 0.5)); i > 0; i -= 1) {
      add(day, "heard", "", "", lang, site);
      if (roll() > answers[site]) continue;
      add(day, "answered", "", "", lang, site);
      if (roll() > 0.82) continue;
      let at = roll() * all, pick = 0;
      while ((at -= weight[pick]) > 0) pick += 1;
      const [shop, product] = pairs[pick];
      add(day, "suggested", product, shop, lang, site);
      if (roll() > 0.46) continue;
      add(day, "yes", product, shop, lang, site);
      if (roll() < 0.37) add(day, "opened", product, shop, lang, site);
    }
  }
  return [...sums].map(([id, n]) => { const [day, what, product, shop, lang, site] = id.split("|"); return { day, what, product, shop, lang, site, n }; });
}
const SAMPLE_WISHES = { breakfast: 31, icecream: 22, fruit: 17, egg_meat: 12, staples: 8, bakery: 6, pets: 3, baby: 2 };
async function addSample() {
  if (await setting("sample_results")) return;
  await run("insert or ignore into counts(day, what, product, shop, lang, site, sample, n) select json_extract(value,'$.day'), json_extract(value,'$.what'), json_extract(value,'$.product'), json_extract(value,'$.shop'), json_extract(value,'$.lang'), json_extract(value,'$.site'), 1, json_extract(value,'$.n') from json_each(?)", [JSON.stringify(sampleCounts())]);
  await run("insert or ignore into wishes(topic, sample, n) select key, 1, value from json_each(?)", [JSON.stringify(SAMPLE_WISHES)]);
  await setting("sample_results", "1");
}

export async function results({ brand, sample }) {
  if (sample) await addSample();
  const since = sample ? "" : india(Date.now() - (WINDOW_DAYS - 1) * DAY).day, only = sample ? 1 : 0;
  const [rows, products, wishes, cost] = await Promise.all([
    all("select what, product, shop, lang, site, sum(n) n from counts where sample=? and day>=? group by 1, 2, 3, 4, 5", [only, since]),
    all("select id from products where brand=?", [brand]), all("select topic, n from wishes where sample=?", [only]), sample ? null : estimate(),
  ]);
  return { sample: Boolean(sample), days: sample ? 14 : WINDOW_DAYS, ...tally(rows, new Set(products.map((p) => p.id))), unmet: unmet(wishes), cost };
}
