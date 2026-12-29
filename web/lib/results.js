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
  // An ad that was answered was heard. An answer can come without a "heard" (the count was lost, or the ad was started another way), so each place counts at least its answers.
  // Not done by language: the question is asked in one language and may be answered in another.
  for (const r of Object.values(by.site)) r.heard = Math.max(r.heard, r.answered);
  total.heard = Math.max(total.heard, total.answered, Object.values(by.site).reduce((sum, r) => sum + r.heard, 0));
  return { total, by };
}
export const unmet = (rows) => rows.filter((r) => r.n >= ENOUGH && WISHES[r.topic]).map((r) => ({ name: WISHES[r.topic].name, n: r.n, area: r.area })).sort((a, b) => b.n - a.n);

function dice(seed) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; }
// Invented results, the same every time, so the page can be shown before any real ad has run. Worked out here and never saved, so they cannot mix with real ones.
const PAIRS = Object.entries(STOCK).flatMap(([shop, products]) => products.map((product) => [shop, product]));
// `pairs` is who sells what today, so the invented numbers are always about shops and products that are really here.
export function sampleCounts(now = Date.now(), pairs = PAIRS, mine = null) {
  const roll = dice(20261226), sums = new Map();
  if (!pairs.length) return [];
  const add = (day, what, product, shop, lang, site) => { const id = [day, what, product, shop, lang, site].join("|"); sums.set(id, (sums.get(id) ?? 0) + 1); };
  const busy = { music: 34, story: 16, video: 27, news: 22, web: 19, link: 11, poster: 7, sound: 5 }, share = { en: 0.32, hi: 0.27, te: 0.16, ta: 0.11, kn: 0.08, bn: 0.06 };
  const answers = { music: 0.31, story: 0.38, video: 0.24, news: 0.29, web: 0.27, link: 0.52, poster: 0.61, sound: 0.4 };
  // With `mine`, half of the offers are this brand's own things, however many shops and brands there are.
  const plain = pairs.map((_, i) => 1 + ((i * 7) % 5)), sum = (own) => plain.reduce((s, w, i) => s + (mine?.has(pairs[i][1]) === own ? w : 0), 0), even = mine && sum(true) && sum(false) ? sum(false) / sum(true) : 1, weight = plain.map((w, i) => (mine?.has(pairs[i][1]) ? w * even : w)), all = weight.reduce((a, b) => a + b, 0);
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
const LANGUAGES = { en: "English", hi: "Hindi", te: "Telugu", ta: "Tamil", kn: "Kannada", bn: "Bengali" }, SITES = { music: "music", story: "stories", video: "video", news: "news and cricket", web: "websites", link: "the share link", poster: "the counter poster", sound: "sound only ads" };
const FEW = 20, APART = 0.1, percent = (n) => `${Math.round(n * 100)}%`;
// What to do next, by plain rules: a gap between two groups counts only when each has at least `FEW` people and they are at least `APART` apart. No model writes this.
export function advice({ total, by, names, wanted }) {
  const out = [], ranked = (rows, part, whole, few = FEW) => Object.entries(rows).filter(([, r]) => r[whole] >= few).map(([id, r]) => ({ id, rate: r[part] / r[whole], n: r[whole], got: r[part] })).sort((a, b) => b.rate - a.rate);
  const gap = (list) => (list.length > 1 && list[0].rate - list.at(-1).rate >= APART ? [list[0], list.at(-1)] : null);
  const wish = wanted.map((a) => ({ ...a.list[0], area: a.area.split(",")[0] })).sort((a, b) => b.n - a.n)[0];
  if (wish) out.push({ see: `${wish.n} people near ${wish.area} asked for ${wish.name.toLowerCase()}. No shop there sells it.`, so: "Add it to a shop there, if you can.", to: "shops", go: "Open Shops" });
  const lost = ranked(by.shop, "ordered", "yes", 10).at(-1), usual = total.yes ? total.ordered / total.yes : 0;
  if (lost && names.shop[lost.id] && usual - lost.rate >= APART / 2) out.push({ see: `At ${names.shop[lost.id]}, ${lost.got} of ${lost.n} people who said yes went on to order. Everywhere together it is ${percent(usual)}.`, so: "Open its order page and check the price and the time shown.", to: "shops", go: "Open Shops" });
  const tongue = gap(ranked(by.lang, "yes", "suggested"));
  if (tongue) out.push({ see: `${percent(tongue[0].rate)} say yes in ${LANGUAGES[tongue[0].id]}, and ${percent(tongue[1].rate)} in ${LANGUAGES[tongue[1].id]}.`, so: `Listen to the ${LANGUAGES[tongue[1].id]} words again, or ask a fluent speaker to.`, to: "sound", go: "Hear the words" });
  const place = gap(ranked(by.site, "answered", "heard"));
  if (place) out.push({ see: `${percent(place[0].rate)} answer on ${SITES[place[0].id] ?? place[0].id}, and ${percent(place[1].rate)} on ${SITES[place[1].id] ?? place[1].id}.`, so: `Put more of your ads on ${SITES[place[0].id] ?? place[0].id}.`, to: "where", go: "Choose places" });
  const thing = gap(ranked(by.product, "yes", "suggested"));
  if (thing && names.product[thing[1].id]) out.push({ see: `${names.product[thing[0].id]} gets a yes ${percent(thing[0].rate)} of the time, ${names.product[thing[1].id]} ${percent(thing[1].rate)}.`, so: `Try a small offer on ${names.product[thing[1].id]}.`, to: "offers", go: "Set an offer" });
  return out.slice(0, 3);
}
const SAMPLE_WANTS = [["breakfast", 14], ["icecream", 11], ["fruit", 7], ["egg_meat", 6], ["pets", 3]], SAMPLE_YES = 2;

export async function results({ brand, sample }) {
  const now = Date.now(), since = india(now - (WINDOW_DAYS - 1) * DAY).day, week = india(now - (WANTS_DAYS - 1) * DAY).day;
  const stocked = sample && (await all("select s.shop, s.product, p.brand from stock s join products p on p.id=s.product join shops h on h.id=s.shop where p.bulk=0 and p.active=1 and h.state='live' order by 1, 2"));
  const [rows, products, shops, areas, wants, places, spent, cost] = await Promise.all([
    sample ? sampleCounts(now, stocked.length ? stocked.map((r) => [r.shop, r.product]) : undefined, new Set(stocked.filter((r) => r.brand === brand).map((r) => r.product))) : all("select what, product, shop, lang, site, sum(n) n from counts where sample=0 and day>=? group by 1, 2, 3, 4, 5", [since]),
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
  const names = { product: called(products), shop: called(shops) }, listed = areas.map((a) => ({ area: JSON.parse(a.name).en, list: wanted.filter((w) => w.area === a.id) })).filter((a) => a.list.length);
  return {
    next: advice({ total, by, names, wanted: listed }),
    sample: Boolean(sample), days: sample ? 14 : WINDOW_DAYS, total, by, places: from, spent: sample ? total.yes * SAMPLE_YES : spent, cost,
    names, wanted: listed,
  };
}
