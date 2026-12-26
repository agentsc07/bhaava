import { addProduct, approve, clipIn, confirmPrice, editLine, extraProblems, lineProblems, mustMissing, overview, pauseAll, refresh, saveCampaign, setFluent, setPrice, setStock } from "../../../lib/catalogue.js";
import { decide, recordAgain } from "../../../lib/join.js";
import { all, batch, one, run } from "../../../lib/db.js";
import { ASKS, LANGS, snapshot } from "../../../lib/recorder.js";
import { TEMPLATES, fillPattern } from "../../console/patterns.js";

export { mustMissing };
export const KINDS = [...ASKS, "offer"];
const SITES = ["music", "story", "video", "news"];

// Only JSON is accepted: a page on another site cannot send that without asking first.
export async function body(request) {
  if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) return {};
  const sent = await request.json().catch(() => null);
  return sent && typeof sent === "object" ? sent : {};
}
export async function desk() {
  const { lines, status, voices, ...data } = await overview(), whole = await snapshot();
  // The soft opening for a hard day, for the template gallery.
  const soft = Object.fromEntries(data.shops.map((s) => [s.id, Object.fromEntries(LANGS.map((l) => [l, clipIn(whole, s, "house", "comfort", "comfort", l)?.clip ?? null]))]));
  return { ...data, soft };
}

const words = (list) => [...new Set((Array.isArray(list) ? list : []).map((w) => String(w).trim().slice(0, 80)).filter(Boolean))].slice(0, 40);

async function saveBrand({ brand: id, tone, never, must, sure }) {
  const next = { tone: String(tone ?? "").trim().slice(0, 300), never: words(never), must: words(must) }, data = await snapshot();
  const mine = data.products.filter((p) => p.brand === id);
  const broken = data.lines.filter((l) => l.status === "approved").flatMap((l) => {
    const product = mine.find((p) => p.id === l.product);
    return product && (lineProblems(l.kind, l.text, { brand: next }).length || mustMissing(l.kind, l.lang, l.text, next.must).length) ? [{ ...l, name: product.name.en }] : [];
  });
  if (broken.length && !sure) return { wrong: [], ask: { lines: broken.length, products: [...new Set(broken.map((l) => l.name))] } };
  await batch([["update brands set tone=?, never=?, must=? where id=?", [next.tone, JSON.stringify(next.never), JSON.stringify(next.must), id]],
    ...broken.map((l) => ["update lines set status='draft' where product=? and kind=? and lang=?", [l.product, l.kind, l.lang]])]);
  await refresh();
  return { wrong: [], undone: broken.length };
}
async function add({ brand, look, icon, name, detail, fits, price, shops }) {
  const template = TEMPLATES.find((t) => t.look === look), known = new Set((await all("select id from shops where state='live' and brand in ('', ?)", [String(brand)])).map((s) => s.id));
  const chosen = (Array.isArray(shops) ? shops : []).filter((s) => known.has(s));
  if (!template) return { wrong: ["Choose a template."] };
  if (!chosen.length) return { wrong: ["Choose at least one shop that sells it."] };
  const made = await addProduct({ brand, icon, name, detail, fits, price });
  if (!made.id) return made;
  for (const shop of chosen) await setStock(shop, made.id, true);
  const skipped = [];
  for (const kind of KINDS) for (const lang of LANGS) {
    const { wrong } = await editLine(made.id, kind, lang, fillPattern(template.lines[kind][lang], lang, { name, detail }));
    if (wrong.length) skipped.push({ kind, lang, wrong });
  }
  // The person pressed a button that names this price, which is the confirmation the server asks for.
  await confirmPrice(made.id, price);
  return { ...made, skipped };
}
const list = (value) => (Array.isArray(value) ? value.map(String) : []);
async function campaign({ campaign: c = {}, brand }) {
  if (c.id && (await one("select brand from campaigns where id=?", [String(c.id)]))?.brand !== brand) return { wrong: ["That campaign belongs to another brand."] };
  const data = await snapshot();
  return saveCampaign({ id: c.id, brand, name: String(c.name ?? "").slice(0, 80), starts: String(c.starts ?? ""), ends: String(c.ends ?? ""), budget: Number(c.budget), paused: Boolean(c.paused),
    areas: list(c.areas).filter((a) => data.areas.some((x) => x.id === a)), shops: list(c.shops).filter((s) => data.shops.some((x) => x.id === s && x.state === "live" && (!x.brand || x.brand === brand))), sites: list(c.sites).filter((s) => SITES.includes(s)) });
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
  price: ({ product, price }) => setPrice(product, price),
  confirm: ({ product, price }) => confirmPrice(product, price),
  stock: async ({ product, shop, on }, brand) => {
    if (!(await one("select 1 from shops where id=? and state='live' and brand in ('', ?)", [String(shop), brand.id]))) return { wrong: ["That shop isn’t here."] };
    await (on ? setStock(shop, product, true) : run("delete from stock where shop=? and product=?", [shop, product]).then(refresh));
    return { wrong: [] };
  },
  active: async ({ product, on }) => { await run("update products set active=? where id=?", [on ? 1 : 0, product]); await refresh(); return { wrong: [] }; },
  retry: async ({ product }) => { await run("update recordings set status='queued', takes=0 where ref=? and live=1 and status='failed'", [product]); return { wrong: [] }; },
  pause: async ({ on }) => { await pauseAll(Boolean(on)); return { wrong: [] }; },
  // Approving a shop that wants to join starts its recordings. Nothing plays there until all of them have passed.
  shop: ({ shop, yes, brand }) => decide(brand, String(shop), yes === true),
  again: async ({ shop, brand }) => { if (await one("select 1 from shops where id=? and brand=? and state='live'", [String(shop), brand])) await recordAgain(String(shop)); return { wrong: [] }; },
  brand: saveBrand, add, campaign,
};
const NO_PRODUCT = ["pause", "brand", "add", "campaign", "shop", "again"];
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
