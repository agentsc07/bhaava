// Runs everyday replies through the ad on our own home page, with real Sarvam calls, and prints where each one ends.
// Start the site first, then from web/: npm run replies            (each reply twice, or: npm run replies -- 1)
// Everything must end in a fitting offer, or in a friendly question that leads to one within one more reply. Sadness is comforted first. A loss or “leave me alone” sells nothing.
import { SAMPLE } from "../lib/street.js";

const HOME = process.env.BHAAVA_URL ?? "http://localhost:3417", TIMES = Number(process.argv[2] ?? 2), PACE_MS = 1100; // Sarvam allows 120 decisions a minute
const FOOD = ["amma-mess", "namma-darshini", "lakshmi", "lakhmela", "chai-adda", "noor", "selvi"], COLD = ["mosambi", "nimbu-soda", "sugarcane", "cold-coffee", "cut-fruit"], SWEET = ["kaju-katli", "gulab-jamun", "osmania"], FLOWERS = ["jasmine", "puja-flowers"], MUNCH = ["namkeen", "pakoda", "egg-puff", "osmania"];
const from = (...shops) => (o) => shops.flat().includes(o.shop.id), one = (...items) => (o) => items.flat().includes(o.product.id), any = () => true;
export const REPLIES = [
  ["I'm a bit hungry", from(FOOD)], ["I'm going to a function", one(FLOWERS, SWEET)], ["I need flowers for my mother", one(FLOWERS)], ["Going to a wedding tonight", one(FLOWERS, SWEET)], ["It's so hot", one(COLD, "curd-rice")], ["I'm thirsty", one(COLD)],
  ["Just bored", one(MUNCH, "chai-bun")], ["Watching the match", one(MUNCH, "chai-bun")], ["Guests are coming over", one(MUNCH, SWEET)], ["I got the job!", one(SWEET)], ["Long day, can't cook", from(FOOD)], ["I'm fine", any], ["Nothing much", any],
  ["Studying for an exam", one("filter-coffee", "cold-coffee", "chai-bun", "ginger-tea", "khichdi")], ["Something sweet", one(SWEET)], ["भूख लगी है", from(FOOD)], ["ఆకలిగా ఉంది", from(FOOD)], ["பசிக்குது", from(FOOD)], ["ಹಸಿವಾಗ್ತಿದೆ", from(FOOD)], ["খিদে পেয়েছে", from(FOOD)],
  ["I feel low today", "comfort"], ["We lost my grandfather this morning", "never"], ["Leave me alone", "never"],
];
const NEXT = "Maybe a small snack"; // what someone says when the shopkeeper asks what they feel like

const start = await (await fetch(`${HOME}/api/start?street=${SAMPLE}&site=music`)).json();
const order = [...start.shops].sort((a, b) => a.lat - b.lat).map((s) => [s.id]);
async function say(text, host, again = "") {
  const form = new FormData();
  for (const [key, value] of Object.entries({ step: "feeling", lang: "en", area: SAMPLE, site: "music", how: "1", order: JSON.stringify(order), host, again, text })) form.set(key, value);
  const answer = await fetch(`${HOME}/api/ask`, { method: "POST", body: form });
  return JSON.parse((await answer.text()).split("\n")[0]);
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
console.log("| Reply | Greeter | Mood | Reason | Ends in | Shop | Product | OK |\n| --- | --- | --- | --- | --- | --- | --- | --- |");
for (let turn = 0; turn < TIMES; turn += 1) for (const [i, [text, want]] of REPLIES.entries()) {
  const host = start.shops[(i * 3 + turn * 5) % start.shops.length].id, first = await say(text, host);
  await wait(PACE_MS);
  let last = first, path = first.result;
  if (["again", "shelf"].includes(first.result) && want !== "never") { last = await say(NEXT, host, first.again); path = `${first.result}, then ${last.result}`; await wait(PACE_MS); }
  const ok = want === "never" ? first.result === "leave" && !first.product : want === "comfort" ? first.result === "ask" && !first.product : last.result === "offer" && (last !== first || want(last));
  if (!ok) failed += 1;
  console.log(`| ${text} | ${host} | ${first.how?.mood ?? "-"} | ${first.how?.reason ?? "-"} | ${path ?? first.reason} | ${last.shop?.name.en ?? "-"} | ${last.product?.name.en ?? "-"} | ${ok ? "yes" : "NO"} |`);
}
console.log(`\n${REPLIES.length * TIMES - failed} of ${REPLIES.length * TIMES} as they should be`);
process.exit(failed ? 1 : 0);
