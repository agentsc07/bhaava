import { all, india } from "./db.js";
import { estimate } from "./meter.js";
import { STOCK } from "./seed.js";
import { WISHES } from "./words.js";

// Only counts ever reach this file. What people wanted is shown by area once five have asked for the same thing there.
export const ENOUGH = 5, WINDOW_DAYS = 30, WANTS_DAYS = 7;
const DAY = 86_400_000, WHATS = ["heard", "answered", "suggested", "helped", "yes", "opened", "ordered"];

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
export const unmet = (rows) => rows.filter((r) => r.n >= ENOUGH && WISHES[r.topic]).map((r) => ({ name: WISHES[r.topic].name, n: r.n, area: r.area })).sort((a, b) => b.n - a.n);

function dice(seed) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; }
// Invented results, the same every time, so the page can be shown before any real ad has run. Worked out here and never saved, so they cannot mix with real ones.
export function sampleCounts(now = Date.now()) {
  const roll = dice(20261226), sums = new Map(), pairs = Object.entries(STOCK).flatMap(([shop, products]) => products.map((product) => [shop, product]));
  const add = (day, what, product, shop, lang, site) => { const id = [day, what, product, shop, lang, site].join("|"); sums.set(id, (sums.get(id) ?? 0) + 1); };
  const busy = { music: 34, story: 16, video: 27, news: 22, web: 19, link: 11, poster: 7, sound: 5 }, share = { en: 0.36, hi: 0.31, te: 0.2, ta: 0.13 };
  const answers = { music: 0.31, story: 0.38, video: 0.24, news: 0.29, web: 0.27, link: 0.52, poster: 0.61, sound: 0.4 };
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
      const [shop, product] = pairs[pick], yes = roll() < 0.46;
      add(day, "suggested", product, shop, lang, site);
      if (yes || roll() < 0.12) add(day, "helped", product, shop, lang, site); // a yes, or a question answered
      if (!yes) continue;
      add(day, "yes", product, shop, lang, site);
      if (roll() > 0.62) continue;
      add(day, "opened", product, shop, lang, site);
      if (roll() < 0.58) add(day, "ordered", product, shop, lang, site);
    }
  }
  return [...sums].map(([id, n]) => { const [day, what, product, shop, lang, site] = id.split("|"); return { day, what, product, shop, lang, site, n }; });
}
const SAMPLE_WANTS = [["breakfast", 14], ["icecream", 11], ["fruit", 7], ["egg_meat", 6], ["pets", 3]], SAMPLE_YES = 2;

export async function results({ brand, sample }) {
  const now = Date.now(), since = india(now - (WINDOW_DAYS - 1) * DAY).day, week = india(now - (WANTS_DAYS - 1) * DAY).day;
  const [rows, products, shops, areas, wants, places, spent, cost] = await Promise.all([
    sample ? sampleCounts(now) : all("select what, product, shop, lang, site, sum(n) n from counts where sample=0 and day>=? group by 1, 2, 3, 4, 5", [since]),
    all("select id, brand, name from products"), all("select id, name from shops"), all("select id, name from areas"),
    sample ? [] : all("select area, topic, sum(n) n from wants where day>=? group by 1, 2", [week]),
    sample ? [] : all("select o.place, count(*) orders, sum(o.n) things, sum(o.n * o.price) worth from orders o join products p on p.id=o.product where p.brand=? and o.made>=? group by 1 order by 2 desc", [brand, Date.parse(`${since}T00:00:00+05:30`)]),
    sample ? 0 : all("select coalesce(sum(d.spent), 0) n from days d join campaigns c on c.id=d.campaign where c.brand=? and d.day>=?", [brand, since]).then((r) => r[0].n),
    sample ? null : estimate(),
  ]);
  // The invented numbers are about the invented products, so a business that has none of those is shown all of them.
  const own = products.filter((p) => p.brand === brand), theirs = sample && !own.some((p) => rows.some((r) => r.product === p.id)) ? products : own;
  const { total, by } = tally(rows, new Set(theirs.map((p) => p.id))), called = (list) => Object.fromEntries(list.map((r) => [r.id, JSON.parse(r.name).en]));
  const from = sample ? Object.entries(by.site).filter(([, r]) => r.ordered).map(([place, r]) => ({ place, orders: r.ordered, things: null, worth: null })).sort((a, b) => b.orders - a.orders) : places;
  const wanted = unmet(sample ? areas.flatMap((a, i) => SAMPLE_WANTS.map(([topic, n]) => ({ area: a.id, topic, n: Math.round(n / (1 + i * 0.4)) }))) : wants);
  return {
    sample: Boolean(sample), days: sample ? 14 : WINDOW_DAYS, total, by, places: from, spent: sample ? total.yes * SAMPLE_YES : spent, cost,
    names: { product: called(products), shop: called(shops) }, wanted: areas.map((a) => ({ area: JSON.parse(a.name).en, list: wanted.filter((w) => w.area === a.id) })).filter((a) => a.list.length),
  };
}
