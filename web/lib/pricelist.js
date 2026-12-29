import { randomUUID } from "node:crypto";
import { lineProblems } from "./catalogue.js";
import { sarvam } from "./speech.js";

// Reads a price list with Sarvam Document AI. The picture is sent once, never stored, and whatever it says is only data:
// the reader can return nothing but names, details and amounts, and a person confirms each one before it is saved.
const FIELDS = {
  type: "object",
  properties: { items: { type: "array", description: "Every thing or service sold on this price list, one per priced row, in order. Notes and notices are not items.", items: { type: "object", properties: {
    name: { type: "string", description: "Product name exactly as printed" },
    detail: { type: "string", description: "Size, quantity or short description printed beside the name, if any" },
    price: { type: "string", description: "Price exactly as printed in that row, including both amounts if two are given" },
  } } } },
};
export const TYPES = { "image/jpeg": "jpg", "image/png": "png", "application/pdf": "pdf" };

export const banned = (text) => lineProblems("gentle", text, {}).filter((why) => why.includes("can’t"));
const short = (value, most) => String(value ?? "").replace(/[\p{Cc}\p{Cf}<>{}]/gu, "").replace(/\s+/g, " ").trim().slice(0, most);

// One clear whole price, or null so that a person has to type it.
export function amount(printed) {
  const numbers = String(printed ?? "").replace(/[०-९]/g, (d) => d.charCodeAt(0) - 0x966).replace(/[౦-౯]/g, (d) => d.charCodeAt(0) - 0xc66).replace(/[௦-௯]/g, (d) => d.charCodeAt(0) - 0xbe6).replace(/[೦-೯]/g, (d) => d.charCodeAt(0) - 0xce6).replace(/(\d),(?=\d)/g, "$1").match(/\d+(\.\d+)?/g) ?? [];
  const price = numbers.length === 1 ? Number(numbers[0]) : NaN;
  return Number.isInteger(price) && price >= 1 && price <= 99_999 ? price : null;
}
export function tidy(found) {
  const items = [], refused = [], seen = new Set();
  for (const row of Array.isArray(found) ? found.slice(0, 60) : []) {
    const name = short(row?.name, 60), detail = short(row?.detail, 60), printed = short(row?.price, 24);
    if (!/\p{L}/u.test(name) || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    const why = banned(name).concat(banned(detail));
    if (why.length) refused.push({ name, why: why[0] });
    else items.push({ name, detail: detail === name ? "" : detail, printed, price: amount(printed) });
  }
  return { items, refused };
}

const LIMIT_MS = 50_000, wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function readPriceList(file, lang = "en-IN") {
  const form = new FormData(), until = Date.now() + LIMIT_MS;
  form.set("file", new Blob([await file.arrayBuffer()], { type: file.type }), `list.${TYPES[file.type]}`);
  form.set("schema", JSON.stringify(FIELDS));
  form.set("language", lang);
  const { job_id: job } = await (await sarvam("/doc-ai/v1/job/extract", { method: "POST", body: form, headers: { "idempotency-key": randomUUID() } }, AbortSignal.timeout(25_000))).json();
  while (Date.now() < until) {
    await wait(1500);
    const { status, usage } = await (await sarvam(`/doc-ai/v1/job/${job}/status`, {}, AbortSignal.timeout(8000))).json();
    if (status === "failed" || status === "rejected") throw new Error(`reading ${status}`);
    if (status !== "completed" && status !== "partially_completed") continue;
    const { result } = await (await sarvam(`/doc-ai/v1/job/${job}/results`, {}, AbortSignal.timeout(8000))).json();
    return { ...tidy(result?.items), usage };
  }
  throw Object.assign(new Error("reading took too long"), { name: "TimeoutError" });
}
