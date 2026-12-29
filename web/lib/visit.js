import { desk } from "../app/api/console/desk.js";
import { attempt, saidIn } from "../app/api/console/try/attempt.js";
import { heardIn, isSound } from "../app/api/console/heard.js";
import { seal, unseal } from "../app/api/sarvam.js";
import { asVisitor, india, one, visiting } from "./db.js";
import { lookAt, spellNames } from "./join.js";
import { mayTry } from "./meter.js";
import { clipsFor, snapshot } from "./recorder.js";
import { results } from "./results.js";
import { NOTHING_SAVED, changed, draftOf, rulesOf } from "./sample.js";
import { AREAS, BRANDS, CAMPAIGNS, PRODUCTS, SHOPS } from "./seed.js";
import { aloud, board, confirm, hearProduct, newProduct, tapped, tell, today, undo, untouched } from "./spoken.js";

// Everything a visitor may call, with no password, link or account. Whatever is not on this list is refused, and every call on it
// runs as a visitor, so the database itself turns down anything that would change it. See asVisitor in db.js.
const HOUR = 3_600_000, LARGEST = 4_000_000, ids = (list) => new Set(list.map((x) => x.id)), SHOP = "lakshmi";
const brands = ids(BRANDS), shops = ids(SHOPS), products = ids(PRODUCTS), campaigns = ids(CAMPAIGNS), areas = ids(AREAS);
const plain = { "cache-control": "no-store" }, json = (value, status = 200) => Response.json(value, { status, headers: plain }), no = (error, status) => json({ error }, status);
const sound = (audio) => new Response(audio, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
const stop = (code) => { throw Object.assign(new Error(code), { code }); };

// ---- The console ----
// Built from the invented businesses that come with the project and nothing else, so a business or shop somebody really adds never shows here.
const only = (row, ...keys) => Object.fromEntries(keys.filter((k) => row[k] !== undefined).map((k) => [k, row[k]]));
export async function sampleDesk() {
  const all = await desk(), rule = (r) => campaigns.has(r.campaign) && products.has(r.product) && (!r.shop || shops.has(r.shop));
  return {
    sample: true, paused: false, areas: all.areas.filter((a) => areas.has(a.id)), brands: all.brands.filter((b) => brands.has(b.id)),
    shops: all.shops.filter((s) => shops.has(s.id)).map((s) => only(s, "id", "name", "area", "lat", "lng", "open", "close", "closed", "off", "own", "brand", "state", "lang", "look", "pieces", "keeper", "street", "voice", "regular", "words", "daily", "blocked")),
    products: all.products.filter((p) => products.has(p.id)).map((p) => ({ ...p, shops: p.shops.filter((s) => shops.has(s)), rules: p.rules.filter(rule) })),
    stock: all.stock.filter((s) => shops.has(s.shop) && products.has(s.product)), campaigns: all.campaigns.filter((c) => campaigns.has(c.id)), rules: all.rules.filter(rule),
    recordings: all.recordings.filter((r) => shops.has(r.shop) && products.has(r.ref.split(":")[0])).map((r) => only(r, "id", "kind", "ref", "shop", "mood", "lang", "text", "status", "own")),
    soft: Object.fromEntries(Object.entries(all.soft).filter(([s]) => shops.has(s))),
  };
}
const sampleData = async () => { const all = await snapshot({ drafts: true }); return { ...all, shops: all.shops.filter((s) => shops.has(s.id)), products: all.products.filter((p) => products.has(p.id)), brands: all.brands.filter((b) => brands.has(b.id)) }; };
async function customer(request) {
  if (isSound(request)) { const said = await heardIn(request); return said ? json({ said }) : no("Nothing was heard. Try again, a little closer.", 422); }
  const sent = await request.json().catch(() => ({})), said = saidIn(sent), data = await sampleData(), mine = sent.draft && typeof sent.draft === "object" ? sent.draft : {}, id = String(sent.campaign ?? "");
  if (!said) return no("Write what a customer says.", 400);
  const real = campaigns.has(id) && data.campaigns.find((c) => c.id === id);
  if (!real && !(id.startsWith("try-") && id.length < 40 && brands.has(sent.brand))) return no("Open a campaign first.", 404);
  const made = real || { ...draftOf({ id, brand: sent.brand, goal: mine.goal, day: india().day }, data), key: "try" }, c = changed(made, mine, data);
  return attempt(sent, said, { ...data, campaigns: [c], rules: real ? data.rules : rulesOf(c, data.products) }, c);
}
// Only what is already recorded, checked and on air. Nothing is ever recorded for a visitor.
async function line(request) {
  const { product: p, shop: s, kind = "offer", rule = "", lang, mood, settings } = await request.json().catch(() => ({}));
  if (settings) return no(NOTHING_SAVED, 403);
  const data = await sampleData(), shop = data.shops.find((x) => x.id === s), product = data.products.find((x) => x.id === p), ref = kind === "deal" ? `${p}:${rule}` : p;
  const row = shop && product && clipsFor(data, shop, product).find((c) => c.lang === lang && c.kind === kind && c.ref === ref && c.mood === mood);
  return row && (await one("select 1 from recordings where id=? and status='ready' and audio is not null", [row.id])) ? json({ id: row.id }) : no("The sample console plays only what is already recorded, and this isn’t.", 404);
}
async function clip(request, id) {
  const row = await one("select shop, kind, audio from recordings where id=? and live=1 and own=0 and status='ready' and audio is not null", [String(id)]);
  return row && row.kind !== "say" && (!row.shop || shops.has(row.shop)) ? sound(row.audio) : no("That recording isn’t ready.", 404);
}

// ---- One sample shop, as this visitor has changed it. Their tab holds the changes, sealed, and sends them along ----
const page = (lang) => (["en", "hi", "te"].includes(lang) ? lang : "en"), spoken = (lang) => (["en", "hi", "te", "ta", "kn"].includes(lang) ? lang : "en");
function opened(state) { try { const s = unseal(String(state)); return s.use === "shop" ? s.state : untouched(); } catch { return untouched(); } }
const shop = (work) => async (request) => {
  const form = (request.headers.get("content-type") ?? "").startsWith("multipart/form-data") ? await request.formData() : null, sent = form ? Object.fromEntries(form) : (await request.json().catch(() => null)) ?? {};
  return asVisitor(opened(sent.tab), async () => {
    const answer = await work(sent);
    return answer instanceof Response ? answer : json({ ...answer, tab: seal({ use: "shop", state: visiting().state }, 12 * HOUR) });
  });
};
const audioOf = async (file) => { if (!(file instanceof Blob)) return null; const bytes = Buffer.from(await file.arrayBuffer()); return bytes.length > 4000 ? bytes : null; };
const text = (v, most) => (typeof v === "string" ? v : "").slice(0, most);
async function note(sent) {
  let said;
  try { said = unseal(String(sent.token)); } catch { stop("failed"); }
  return said.use === "say" ? sound(await aloud(said.text, said.lang)) : stop("failed");
}

// ---- Drawing a shop of your own ----
async function look(request) {
  const form = await request.formData().catch(() => stop("sorry")), photo = form.get("photo"), audio = form.get("audio"), lang = String(form.get("lang"));
  if (photo instanceof Blob) {
    if (form.get("agreed") !== "yes") stop("agree");
    const picture = Buffer.from(await photo.arrayBuffer()); // held only while it is being read
    return picture.length < 1000 || picture.readUInt16BE(0) !== 0xffd8 ? stop("photo") : lookAt({ photo: picture });
  }
  if (audio instanceof Blob) { const heard = await audioOf(audio); return heard ? lookAt({ audio: heard, lang }) : stop("unclear"); }
  return lookAt({ text: text(form.get("text"), 400), lang });
}
// What the try-out of joining may offer: a sample brand's own products, with no invite behind it.
export async function sampleInvite() {
  const data = await sampleData(), brand = data.brands.find((b) => b.id === "ghar-jaisa");
  return { brand: { id: brand.id, name: brand.name }, areas: data.areas.map(({ id, name }) => ({ id, name })), products: data.products.filter((p) => p.brand === brand.id && p.active && p.priced).map(({ id, icon, name, detail, price }) => ({ id, icon, name, detail, price })) };
}
const names = async (request) => { const sent = (await request.json().catch(() => null)) ?? {}; return { names: await spellNames({ name: text(sent.name, 80), lang: page(sent.lang) }) }; };

// `costs` marks the calls that use Sarvam. Those are counted, on a limit that belongs to visitors alone.
export const CALLS = {
  "GET console": { do: async () => json(await sampleDesk()) },
  "GET console/results": { do: async (request) => { const brand = new URL(request.url).searchParams.get("brand") ?? ""; if (!brands.has(brand)) return no("Choose a brand first.", 404); const got = await results({ brand, sample: true }), known = (names, all) => Object.fromEntries(Object.entries(names).filter(([id]) => all.has(id))); return json({ ...got, names: { product: known(got.names.product, products), shop: known(got.names.shop, shops) } }); } },
  "GET console/clip": { do: clip, one: true },
  "POST console/hear": { do: line },
  "POST console/try": { do: customer, costs: true },
  "POST shop/today": { do: shop(({ lang }) => today(SHOP, page(lang))) },
  "POST shop/board": { do: shop(({ lang }) => board(SHOP, page(lang))) },
  "POST shop/change": { do: shop(({ token, change, lang }) => (token ? confirm(SHOP, token, spoken(lang)) : tapped(SHOP, change, page(lang)))) },
  "POST shop/undo": { do: shop(({ lang, id }) => undo(SHOP, page(lang), id)) },
  "POST shop/tell": { costs: true, do: shop(async (sent) => tell(SHOP, { audio: await audioOf(sent.audio), text: text(sent.text, 240), lang: page(sent.lang), before: text(sent.before, 400), token: sent.token || undefined })) },
  "POST shop/new": { costs: true, do: shop(async (sent) => (sent.name ? newProduct(SHOP, sent, page(sent.lang)) : hearProduct({ audio: await audioOf(sent.audio), text: text(sent.text, 300) }))) },
  "POST shop/say": { costs: true, do: shop(note) },
  "POST join/look": { costs: true, do: async (request) => json(await look(request)) },
  "POST join/names": { costs: true, do: async (request) => json(await names(request)) },
};
const SAY = { agree: 400, photo: 415, notShop: 422, unclear: 422, name: 422, silent: 422, failed: 400, newName: 422, newPrice: 422, newWords: 422, sample: 403, busy: 429 };
export async function visit(request, path) {
  const call = CALLS[`${request.method} ${path.slice(0, 2).join("/")}`];
  if (!call || path.length !== (call.one ? 3 : path[1] === undefined ? 1 : 2)) return json({ error: NOTHING_SAVED, code: "sample" }, 403);
  const size = Number(request.headers.get("content-length"));
  if (request.method === "POST" && (!size || size > LARGEST)) return json({ error: "That is too large.", code: "large" }, 413);
  try {
    if (call.costs && !(await mayTry(request))) return json({ error: "Many people are trying this right now. Wait a few minutes.", code: "busy" }, 429);
    return await asVisitor(null, () => call.do(request, path[2]));
  } catch (error) {
    if (error.code in SAY) return json({ error: error.code === "sample" ? NOTHING_SAVED : error.code, code: error.code }, SAY[error.code]);
    console.error("try:", error.message);
    const code = error.status === 429 ? "busy" : error.name === "TimeoutError" ? "slow" : "sorry";
    return json({ error: "No answer came back. Try again in a moment.", code }, code === "busy" ? 429 : 502);
  }
}
