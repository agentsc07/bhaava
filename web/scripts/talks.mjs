// Whole conversations after an offer, with real Sarvam calls: asking for something else must bring something else, never “I’d have to check”.
// Start the site first, then from web/: npm run talks
import { SAMPLE } from "../lib/street.js";

const HOME = process.env.BHAAVA_URL ?? "http://localhost:3417";
const SWEET = ["kaju-katli", "gulab-jamun", "osmania"], COLD = ["mosambi", "nimbu-soda", "sugarcane", "cold-coffee", "cut-fruit"], FLOWERS = ["jasmine", "puja-flowers"];
const other = (items) => (a, before) => a.result === "offer" && a.product.id !== before.product.id && (!items || items.includes(a.product.id)), is = (...results) => (a) => results.includes(a.result);
// Greeter, first words, then each next thing said and what must come of it.
export const TALKS = [
  ["noor", "An egg puff would be nice", ["Anything sweet?", other(["osmania"])], ["yes", is("yes")]],
  ["noor", "An egg puff would be nice", ["do you have something sweet", other(SWEET)], ["Is it fresh?", is("told")]],
  ["noor", "An egg puff would be nice", ["Is it spicy?", is("told")], ["hmm, anything sweet instead?", other(SWEET)]],
  ["noor", "An egg puff would be nice", ["What else do you have?", other()], ["anything cold to drink?", other(COLD)]],
  ["lakshmi", "Long day, can't cook", ["Do you have juice?", other(COLD)], ["No thanks", is("no")]],
  ["chai-adda", "I want chai", ["any flowers?", other(FLOWERS)], ["yes please", is("yes")]],
  ["noor", "An egg puff would be nice", ["कुछ मीठा है क्या?", other(SWEET)]],
  ["noor", "ఎగ్ పఫ్ కావాలి", ["తీపి ఏమైనా ఉందా?", other(SWEET)]],
  ["noor", "এগ পাফ চাই", ["মিষ্টি কিছু আছে?", other(SWEET)], ["হ্যাঁ, দিন", is("yes")]],
  ["lakshmi", "khub klanto, ranna korte parbo na", ["eta ki jhal?", is("told")], ["na thak", is("no")]],
  ["noor", "An egg puff would be nice", ["How big is it?", is("told")], ["ha, my brother will eat it all", is("told")], ["yes", is("yes")]],
  ["noor", "An egg puff would be nice", ["I'm allergic to nuts, is it safe?", is("told")]],
  ["noor", "An egg puff would be nice", ["My grandfather died today", is("leave")]],
  ["noor", "An egg puff would be nice", ["leave me alone", is("no", "leave")]],
];
const start = await (await fetch(`${HOME}/api/start?street=${SAMPLE}&site=music`)).json(), order = start.shops.map((s) => [s.id]);
async function send(fields) {
  const form = new FormData();
  for (const [key, value] of Object.entries({ lang: "en", area: SAMPLE, site: "music", order: JSON.stringify(order), ...fields })) form.set(key, value);
  const lines = (await (await fetch(`${HOME}/api/ask`, { method: "POST", body: form })).text()).split("\n").filter(Boolean).map((l) => JSON.parse(l));
  return { ...lines[0], live: lines[0].live ?? lines[1]?.live };
}
const told = (a) => `${a.result ?? a.reason}${a.product ? ` ${a.product.name?.en ?? a.product.id} at ${a.shop.name.en}` : ""}${a.live?.text ? ` “${a.live.text}”` : a.result === "told" ? ` [${a.line?.text}]` : ""}`;
let failed = 0;
async function talk([host, first, ...rest]) {
  const out = [], opening = await send({ step: "feeling", text: first, host });
  out.push(`\n${host}: ${first} -> ${told(opening)}`);
  let now = opening;
  for (const [text, want] of rest) {
    if (!now.context) { failed += 1; out.push(`  FAIL nothing to answer: ${text}`); break; }
    const next = await send({ step: "answer", text, lang: now.lang, context: now.context }), ok = want(next, now);
    if (!ok) failed += 1;
    out.push(`  ${ok ? "ok  " : "FAIL"} ${text} -> ${told(next)}`);
    now = { ...now, ...next, product: next.product ?? now.product, context: next.context ?? null };
  }
  console.log(out.join("\n"));
}
for (let i = 0; i < TALKS.length; i += 3) await Promise.all(TALKS.slice(i, i + 3).map(talk));
console.log(failed ? `\n${failed} not as they should be` : "\nAll as they should be");
process.exitCode = failed ? 1 : 0;
