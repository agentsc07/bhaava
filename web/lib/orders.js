import { randomBytes } from "node:crypto";
import { all, batch, india, one, run } from "./db.js";
import { count } from "./meter.js";

// Paid on a yes, not on an offer. A free yes is used up first. The discount given comes out of the money set aside for it.
export async function charge({ campaign, shop, price, was }) {
  const free = await run("update shops set free = free - 1 where id=? and free > 0", [shop]), off = was ? was - price : 0;
  const cost = free ? 0 : (await one("select per_yes from campaigns where id=?", [campaign]))?.per_yes ?? 0;
  await batch([["update campaigns set spent = spent + ?, given = given + ? where id=?", [cost, off, campaign]], ...[campaign, `shop:${shop}`].map((who) => ["insert into days values(?1, ?2, ?3) on conflict do update set spent = spent + ?3", [who, india().day, cost]])]);
  return cost;
}
const FREE_SENT = 1, FREE_FIRST = 5; // free yeses: for sending someone next door, and for both shops when a neighbour who was brought in gets a first order

// A sample order: which thing, from where, at what price and why. Nothing about the person.
export async function place({ shop, product, price, rule = "", lang, place = "", via = "", campaign = "" }, n = 1) {
  const id = randomBytes(9).toString("base64url"), many = Math.max(1, Math.min(9, Number(n) | 0)), first = !(await one("select 1 from orders where shop=? limit 1", [shop]));
  const about = await one("select brought_by from shops where id=?", [shop]);
  await batch([
    ["insert into orders(id, shop, product, price, n, rule, lang, place, via, campaign, state, made) values(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)", [id, shop, product, price, many, rule, lang, place, via, campaign, Date.now()]],
    ["update rules set used = used + ? where id=? and kind='stock'", [many, rule]],
    ["update stock set units = max(0, units - ?) where shop=? and product=? and units is not null", [many, shop, product]],
    ...(via ? [["update shops set free = free + ? where id=?", [FREE_SENT, via]]] : []),
    ...(first && about?.brought_by ? [["update shops set free = free + ? where id in (?, ?)", [FREE_FIRST, shop, about.brought_by]]] : []),
  ]);
  await count("ordered", { product, shop, lang, site: place });
  return { id, state: "new" };
}
export const orderState = (id) => one("select state, shop, product, price, n from orders where id=?", [String(id)]);
export const ordersFor = (shop, since = Date.now() - 86_400_000) => all("select o.id, o.product, o.price, o.n, o.rule, o.lang, o.state, o.made, o.ready, p.name, p.icon, v.name via from orders o join products p on p.id=o.product left join shops v on v.id=o.via where o.shop=? and o.made>? order by o.made desc limit 50", [shop, since]);
export const markReady = (shop, id) => run("update orders set state='ready', ready=? where id=? and shop=? and state='new'", [Date.now(), String(id), shop]);
