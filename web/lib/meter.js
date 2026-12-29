import { createHmac } from "node:crypto";
import { all, india, one, run, setting, visiting } from "./db.js";

// Sarvam's listed pay-as-you-go prices in rupees, December 2026. The voice model has no listed price yet, so its cost uses
// the highest listed speech price. Everything built on these is an estimate.
export const PRICES = { listen: 0.49 / 60, speak: 3 / 1000, clone: 2 / 1000, prism: 4 / 1e6, write: 10 / 1e6, written: 25 / 1e6, read: 1, clef: 20 / 1e6 };

// job: "ad" for what a viewer's answer costs, "make" for recording and setup done ahead of time.
export async function spend(job, what, units) {
  if (!units) return;
  await run("insert into costs values(?1, ?2, ?3, ?4, ?5) on conflict do update set units = units + ?4, rupees = rupees + ?5", [india().day, job, what, units, units * PRICES[what]]);
}
export async function estimate() {
  const rows = await all("select job, what, sum(units) units, sum(rupees) rupees from costs group by job, what");
  const ads = (await one("select coalesce(sum(n), 0) n from counts where what='heard' and sample=0")).n, sum = (job) => rows.filter((r) => r.job === job).reduce((s, r) => s + r.rupees, 0);
  return { rows, ads, perThousand: ads ? (sum("ad") / ads) * 1000 : null, recording: sum("make") };
}

export async function count(what, { product = "", shop = "", lang = "", site = "" } = {}) {
  await run("insert into counts values(?, ?, ?, ?, ?, ?, 0, 1) on conflict do update set n = n + 1", [india().day, what, product, shop, lang, site]);
}

// Caps live in the database, so every copy of the server shares them.
const MINUTE = 60_000, DAY = 24 * 60 * MINUTE;
const LIMITS = {
  visitor: [Number(process.env.ANDAAZ_VISITOR_CAP) || 240, 10 * MINUTE], // a shared office or campus network counts as one visitor
  ads: [Number(process.env.ANDAAZ_DAILY_CAP) || 2000, DAY],
  recording: [Number(process.env.ANDAAZ_RECORDING_CAP) || 40_000, DAY], // characters
  cloning: [Number(process.env.ANDAAZ_CLONING_CAP) || 24, DAY], // new voices
  reading: [Number(process.env.ANDAAZ_READING_CAP) || 40, DAY], // price-list photos and drafting jobs
  joining: [Number(process.env.ANDAAZ_JOINING_CAP) || 200, DAY], // photos, descriptions and names from shops that want to join
  login: [10, 10 * MINUTE],
  tryer: [Number(process.env.ANDAAZ_TRYER_CAP) || 90, 10 * MINUTE], // one address on the sample pages
  trying: [Number(process.env.ANDAAZ_TRYING_CAP) || 600, DAY], // everyone on the sample pages together
};
export async function take(kind, amount = 1, who = "", now = Date.now()) {
  // Someone trying a sample page was counted at the door, on a limit of its own. They never use up what the ads or the owners need.
  if (visiting()) return true;
  const [most, every] = LIMITS[kind], slot = Math.floor(now / every);
  const row = await one("insert into caps values(?1, ?2, ?3) on conflict(id) do update set n = n + ?2 returning n", [`${kind}:${who}:${slot}`, amount, (slot + 1) * every]);
  if (Math.random() < 0.02) await run("delete from caps where until < ?", [now]);
  return row.n <= most;
}
// The address is only kept as a keyed hash, for ten minutes, to count requests.
export const visitor = (request) => createHmac("sha256", process.env.SARVAM_API_KEY ?? "local").update((request.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim()).digest("base64url").slice(0, 16);
export const allowed = async (request) => (await take("visitor", 1, visitor(request))) && take("ads");
export const mayTry = async (request) => (await take("tryer", 1, visitor(request))) && take("trying");
export const paused = async () => (await setting("paused")) === "1";
