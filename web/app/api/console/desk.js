import { addProduct, approve, clipIn, confirmPrice, dropRule, editLine, extraProblems, lineProblems, mustMissing, overview, pauseAll, refresh, saveCampaign, saveRule, sells, setFacts, setFluent, setLowest, setPrice, setPush, setStock } from "../../../lib/catalogue.js";
import { decide, recordAgain } from "../../../lib/join.js";
import { all, batch, india, one, run } from "../../../lib/db.js";
import { tidyTake } from "../../../lib/draft.js";
import { LANGS, snapshot } from "../../../lib/recorder.js";
import { percentOf } from "../../../lib/plain.js";
import { styleOf, tidyLogo, tidyStyle } from "../../../lib/style.js";
import { banned } from "../../../lib/pricelist.js";
import { lowestOf, percentPrice } from "../../../lib/rules.js";
import { GOALS, OFFER, SITES, fillPattern, goalOf, planFor } from "../../console/patterns.js";

export { mustMissing };
export const KINDS = ["offer"];

// Only JSON is accepted: a page on another site cannot send that without asking first.
export async function body(request) {
  if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) return {};
  const sent = await request.json().catch(() => null);
  return sent && typeof sent === "object" ? sent : {};
}
export async function desk() {
  const { lines, status, voices, ...data } = await overview(), whole = await snapshot({ drafts: true });
  // The soft opening for a hard day, for the template gallery.
  const soft = Object.fromEntries(data.shops.map((s) => [s.id, Object.fromEntries(LANGS.map((l) => [l, clipIn(whole, s, "house", "comfort", "comfort", l)?.clip ?? null]))]));
  // The discounts of a campaign that is still being made are shown here, though nothing records or plays them yet.
  return { ...data, soft, rules: whole.rules, products: data.products.map((p) => ({ ...p, rules: whole.rules.filter((r) => r.product === p.id) })) };
}

const words = (list) => [...new Set((Array.isArray(list) ? list : []).map((w) => String(w).trim().slice(0, 80)).filter(Boolean))].slice(0, 40);

async function saveBrand({ brand: id, tone, never, must, sure }) {
  const next = { tone: String(tone ?? "").trim().slice(0, 300), never: words(never), must: words(must) }, data = await snapshot();
  const mine = data.products.filter((p) => p.brand === id);
  const broken = data.lines.filter((l) => l.status === "approved" && KINDS.includes(l.kind)).flatMap((l) => {
    const product = mine.find((p) => p.id === l.product);
    return product && (lineProblems(l.kind, l.text, { brand: next }).length || mustMissing(l.kind, l.lang, l.text, next.must).length) ? [{ ...l, name: product.name.en }] : [];
  });
  if (broken.length && !sure) return { wrong: [], ask: { lines: broken.length, products: [...new Set(broken.map((l) => l.name))] } };
  await batch([["update brands set tone=?, never=?, must=? where id=?", [next.tone, JSON.stringify(next.never), JSON.stringify(next.must), id]],
    ...broken.map((l) => ["update lines set status='draft' where product=? and kind=? and lang=?", [l.product, l.kind, l.lang]])]);
  await refresh();
  return { wrong: [], undone: broken.length };
}
const shopsFor = (data, brand) => data.shops.filter((s) => s.state === "live" && (!s.brand || s.brand === brand));
async function add({ brand, goal, campaign: id, icon, name, detail, fits, price, lowest, needs, shops }) {
  const data = await snapshot(), known = new Set(shopsFor(data, brand).map((s) => s.id)), chosen = list(shops).filter((s) => known.has(s)), pattern = goalOf(goal).line;
  if (!chosen.length) return { wrong: ["Choose at least one shop that sells it."] };
  const made = await addProduct({ brand, icon, name, detail, fits, price, lowest: Number(lowest) || undefined, needs: list(needs).slice(0, 3) });
  if (!made.id) return made;
  for (const shop of chosen) await setStock(shop, made.id, true);
  const skipped = [];
  for (const kind of KINDS) for (const lang of LANGS.filter((l) => name[l]?.trim())) {
    const { wrong } = await editLine(made.id, kind, lang, fillPattern(pattern[lang], lang, { name, detail }));
    if (wrong.length) skipped.push({ kind, lang, wrong });
  }
  // The person pressed a button that names this price, which is the confirmation the server asks for.
  await confirmPrice(made.id, price);
  const mine = data.campaigns.find((c) => c.id === id && c.brand === brand);
  if (mine?.products.length) await campaign({ brand, campaign: { id, products: [...mine.products, made.id] } });
  else if (mine) await spreadOffers(mine.id);
  return { ...made, skipped };
}
const list = (value) => (Array.isArray(value) ? value.map(String) : []);
const number = (value) => (value === "" || value === null || value === undefined ? NaN : Number(value));
// What the owner's voice direction may hold: their words and settings the voice supports. It has to fit the 120 letters a campaign keeps.
export function direction(sent) {
  if (!sent) return "";
  const take = tidyTake(sent), say = [...String(sent.say ?? "").replace(/\s+/g, " ").trim()], whole = () => JSON.stringify({ say: say.join(""), ...take });
  while (whole().length > 120) say.pop();
  return whole();
}
// How this campaign's stall looks. See lib/style.js for what may be kept.
async function dress(id, style) { await run("update campaigns set style=? where id=?", [tidyStyle(style), id]); await refresh(); }
// Only what is sent is checked and changed, so the page can save one answer at a time.
async function campaign({ campaign: c = {}, brand }) {
  const data = await snapshot(), old = c.id && data.campaigns.find((x) => x.id === String(c.id)), next = {};
  if (c.id && old?.brand !== brand) return { wrong: ["That campaign belongs to another brand."] };
  const take = (key, how) => { if (Object.hasOwn(c, key)) next[key] = how(c[key]); }, known = (from) => (v) => list(v).filter((x) => from.includes(x)), text = (v) => String(v ?? "");
  take("name", (v) => text(v).slice(0, 80)); take("starts", text); take("ends", text); take("paused", Boolean);
  for (const key of ["budget", "per_yes", "most", "money"]) take(key, number);
  for (const key of ["daily", "reach"]) take(key, (v) => (v === null || v === "" ? null : number(v)));
  take("areas", known(data.areas.map((a) => a.id))); take("shops", known(shopsFor(data, brand).map((s) => s.id))); take("sites", known(Object.keys(SITES)));
  take("langs", list); take("moods", list); take("hours", (v) => list(v).slice(0, 2)); take("goal", text); take("direction", direction);
  take("products", known(data.products.filter((p) => p.brand === brand).map((p) => p.id)));
  const done = await saveCampaign({ ...(old ? { id: old.id } : { launched: 0 }), brand, ...next });
  if (done.id && next.products) await spreadOffers(done.id);
  if (done.id && Object.hasOwn(c, "style")) await dress(done.id, c.style);
  return done;
}
// Choosing a goal answers every question once. It is kept as a draft that nobody can hear until Launch.
async function start({ brand, goal, look }) {
  if (!GOALS.some((g) => g.id === goal)) return { wrong: ["Choose what you want."] };
  const data = await snapshot(), mine = data.products.filter((p) => p.brand === brand && p.active);
  const plan = planFor(goal, { day: india().day, areas: data.areas.map((a) => a.id), shops: shopsFor(data, brand).map((s) => s.id), products: mine });
  const made = await saveCampaign({ ...plan, brand, launched: 0 });
  if (made.id && mine.length) await offer({ brand, campaign: made.id, ...goalOf(goal).offer });
  // The look picked on the first screen comes along.
  if (made.id && styleOf({ style: { look } }).look) await dress(made.id, { look });
  return made;
}
// ---- Offers: one switch for the whole campaign, one known price for each product ----
// Three at most for one product in one campaign: what another campaign offers is not in the way.
const only = (data, c) => ({ ...data, rules: data.rules.filter((r) => r.campaign === c.id) });
const offersOf = (data, c, kind) => data.rules.filter((r) => r.campaign === c.id && !r.shop && (!kind || r.kind === kind));
async function offer({ brand, campaign: id, kind, percent, off, prices = {}, starts, ends, units, on = true }) {
  const data = await snapshot({ drafts: true }), c = data.campaigns.find((x) => x.id === String(id) && x.brand === brand);
  if (!c) return { wrong: ["That campaign belongs to another brand."] };
  const had = offersOf(data, c, kind), mine = data.products.filter((p) => p.active && sells(c, p)), held = [];
  if (!on) { for (const r of had) await dropRule(r.id); return { wrong: [] }; }
  if (!mine.length) return { wrong: ["Choose what you are selling first."] };
  if (!(Number(percent) > 0) && !(Number(off) > 0) && !Object.keys(prices).length) return { wrong: ["Enter how much to take off."] };
  if (Number(percent) > c.most) return { wrong: [`That is more than your biggest discount, ${c.most}%.`] };
  let kept = 0;
  for (const p of mine) {
    const own = Number(prices[p.id]) || null, price = own ?? (Number(off) > 0 ? Math.max(1, p.price - Math.round(Number(off))) : percentPrice(p.price, Number(percent), lowestOf(p)));
    const done = !own && price === p.price && lowestOf(p) === p.price ? { wrong: [`Your lowest price is the full price, ₹${p.price}. Lower it to allow a discount.`] }
      : await saveRule({ id: had.find((r) => r.product === p.id)?.id, campaign: c.id, product: p.id, kind, price, starts, ends, units: Number(units ?? 0) }, only(data, c));
    if (done.wrong.length) held.push({ product: p.id, name: p.name.en, wrong: done.wrong }); else kept += 1;
  }
  // The others keep what they had. When none could take it, the reason is the owner's to fix.
  return kept ? { wrong: [], held } : { wrong: [...new Set(held.flatMap((h) => h.wrong))], held };
}
// A product that joins the campaign later gets the same discounts, and one that leaves loses them.
async function spreadOffers(id) {
  const data = await snapshot({ drafts: true }), c = data.campaigns.find((x) => x.id === id), mine = data.products.filter((p) => p.active && sells(c, p)), rules = offersOf(data, c);
  for (const r of rules) if (!mine.some((p) => p.id === r.product)) await dropRule(r.id);
  for (const kind of new Set(rules.map((r) => r.kind))) {
    const had = rules.filter((r) => r.kind === kind), like = had[0], percent = Math.max(...had.map((r) => percentOf(data.products.find((x) => x.id === r.product)?.price ?? r.price, r.price)));
    if (percent > 0) for (const p of mine.filter((p) => !had.some((r) => r.product === p.id))) await saveRule({ campaign: id, product: p.id, kind, percent, starts: like.starts, ends: like.ends, units: like.units }, only(data, c));
  }
}
async function launch({ brand, campaign: id }) {
  const { products, campaigns } = await overview(), c = campaigns.find((x) => x.id === String(id) && x.brand === brand);
  if (!c) return { wrong: ["That campaign belongs to another brand."] };
  const mine = products.filter((p) => p.active && sells(c, p));
  if (!mine.length) return { wrong: ["Choose what you are selling first."] };
  if (!mine.some((p) => ["live", "recording", "failed"].includes(p.state) && p.shops.some((s) => c.shops.includes(s)))) return { wrong: ["Hear and approve the words of at least one product first."] };
  if (c.ends < india().day) return { wrong: ["The last day is over. Choose a later one."] };
  return saveCampaign({ id: c.id, brand, launched: 1, paused: 0 }); // everything else is checked again there
}
async function dropDraft({ brand, campaign: id }) {
  if (!(await run("delete from campaigns where id=? and brand=? and launched=0 and spent=0", [String(id), brand]))) return { wrong: ["Only a draft can be deleted. Pause this one instead."] };
  await run("delete from rules where campaign=?", [String(id)]); await refresh();
  return { wrong: [] };
}

// Everything a brand manager can do. Each one is decided here, whatever the page asked for.
const ACTIONS = {
  line: async ({ product, kind, lang, text }, brand, item) => {
    const extra = extraProblems(kind, lang, String(text ?? ""), brand, item), found = lineProblems(kind, String(text ?? ""), { brand });
    return found.length || extra.length ? { wrong: [...found, ...extra] } : editLine(product, kind, lang, String(text));
  },
  // `which` carries the exact words the person had in front of them, so a line that changed meanwhile is never approved unseen.
  approve: async ({ product, which }, brand, item) => {
    const seen = Array.isArray(which) ? which : [], drafts = await all("select * from lines where product=? and status='draft'", [product]), good = [], held = [];
    for (const { kind, lang, text } of seen) {
      const line = drafts.find((l) => l.kind === kind && l.lang === lang);
      if (!line) continue;
      const wrong = line.text === text ? extraProblems(kind, lang, text, brand, item) : ["This line changed while you were looking. Read it again."];
      if (wrong.length) held.push({ kind, lang, wrong }); else good.push({ kind, lang });
    }
    const { approved, refused } = await approve(product, good);
    return { wrong: [], approved, refused: [...held, ...refused] };
  },
  fluent: async ({ product, kind, lang, on }) => { await setFluent(product, kind, lang, Boolean(on)); return { wrong: [] }; },
  // A discount keeps its percent when the price changes, so a dearer price never quietly becomes a bigger discount.
  price: async ({ product, price }, brand, item) => {
    const done = await setPrice(product, price);
    if (done.wrong.length || price === item.price) return done;
    const { lowest } = await one("select lowest from products where id=?", [product]), rules = await all("select id, price from rules where product=? and shop=''", [product]);
    if (rules.length) {
      await batch(rules.map((r) => { const next = percentPrice(price, percentOf(item.price, r.price), lowest ?? price); return next < price ? ["update rules set price=? where id=?", [next, r.id]] : ["delete from rules where id=?", [r.id]]; }));
      await refresh();
    }
    return done;
  },
  confirm: ({ product, price }) => confirmPrice(product, price),
  stock: async ({ product, shop, on }, brand) => {
    if (!(await one("select 1 from shops where id=? and state='live' and brand in ('', ?)", [String(shop), brand.id]))) return { wrong: ["That shop isn’t here."] };
    await (on ? setStock(shop, product, true) : run("delete from stock where shop=? and product=?", [shop, product]).then(refresh));
    return { wrong: [] };
  },
  units: async ({ product, shop, units }) => {
    if (units !== null && !(Number.isInteger(units) && units >= 0 && units <= 9999)) return { wrong: ["Enter how many are left, or leave it empty."] };
    return { wrong: (await run("update stock set units=? where shop=? and product=?", [units, String(shop), product])) ? [] : ["Tick the shop first."] };
  },
  // A name in one language is part of that language's line, so the line goes back to draft with the new name in it.
  names: async ({ product, name = {}, icon }, brand, item) => {
    const next = { ...item.name }, lines = await all("select lang, text from lines where product=? and kind='offer'", [product]);
    for (const lang of LANGS) if (typeof name[lang] === "string") next[lang] = name[lang].replace(/[\p{Cc}<>{}]/gu, "").trim().slice(0, 60);
    if (!next.en) return { wrong: ["Give the product a name in English letters."] };
    const why = banned(Object.values(next).join(" "));
    if (why.length) return { wrong: why };
    await run("update products set name=?, icon=coalesce(?, icon) where id=?", [JSON.stringify(next), icon ? String(icon).slice(0, 30) : null, product]);
    for (const lang of LANGS.filter((l) => next[l] && next[l] !== item.name[l])) {
      const line = lines.find((l) => l.lang === lang), old = item.name[lang];
      await editLine(product, "offer", lang, line && old && line.text.includes(old) ? line.text.replace(old, next[lang]) : fillPattern(OFFER[lang], lang, { name: next, detail: JSON.parse(item.detail) }));
    }
    await refresh();
    return { wrong: [] };
  },
  lowest: ({ product, lowest }) => setLowest(product, lowest),
  push: ({ product, push }) => setPush(product, push),
  facts: ({ product, facts }) => setFacts(product, facts),
  active: async ({ product, on }) => { await run("update products set active=? where id=?", [on ? 1 : 0, product]); await refresh(); return { wrong: [] }; },
  retry: async ({ product }) => { await run("update recordings set status='queued', takes=0 where ref=? and live=1 and status='failed'", [product]); return { wrong: [] }; },
  pause: async ({ on }) => { await pauseAll(Boolean(on)); return { wrong: [] }; },
  // Approving a shop that wants to join starts its recordings. Nothing plays there until all of them have passed.
  shop: ({ shop, yes, brand }) => decide(brand, String(shop), yes === true),
  again: async ({ shop, brand }) => { if (await one("select 1 from shops where id=? and brand=? and state='live'", [String(shop), brand])) await recordAgain(String(shop)); return { wrong: [] }; },
  brand: saveBrand, add, campaign, start, offer, launch, drop: dropDraft,
  // A logo is checked and cleaned here and handed back. It is kept only when the style is saved, and checked again then.
  logo: async ({ logo }) => tidyLogo(logo),
};
const NO_PRODUCT = ["pause", "brand", "add", "campaign", "start", "offer", "launch", "drop", "shop", "again", "logo"];
export async function act(sent) {
  const action = Object.hasOwn(ACTIONS, sent.do) && ACTIONS[sent.do];
  if (!action) return { wrong: ["The console doesn’t know that action. Reload the page."] };
  if (sent.do === "pause") return action(sent);
  const row = await one("select * from brands where id=?", [String(sent.brand ?? "")]);
  if (!row) return { wrong: ["Choose a brand first."] };
  if (NO_PRODUCT.includes(sent.do)) return action(sent);
  const item = await one("select * from products where id=? and brand=?", [String(sent.product ?? ""), row.id]);
  if (!item) return { wrong: ["This brand has no such product. Reload the page."] };
  if (sent.kind !== undefined && !(KINDS.includes(sent.kind) && LANGS.includes(sent.lang))) return { wrong: ["There is no such line."] };
  return action(sent, { ...row, never: JSON.parse(row.never), must: JSON.parse(row.must) }, { ...item, name: JSON.parse(item.name) });
}
