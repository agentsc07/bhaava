import { shopFor, stateOf } from "../../../lib/voices";
import { take, visitor } from "../../../lib/meter";

const LARGEST = 4_000_000; // a minute of talking, as WAV
const SAY = { tick: 400, audio: 400, short: 400, notYes: 422, silent: 422, quality: 422, consent: 403, noVoice: 409, limit: 429, busy: 429, full: 503, failed: 400, newName: 422, newPrice: 422, newWords: 422 };

// Every call carries the shop's secret in a header, so it stays out of request logs, and can only reach that one shop.
// `quick` leaves out the voice page's state. Errors travel as a code; the page says them in the shopkeeper's language.
export const shopRoute = (handle, { asks = false, quick = false } = {}) => async (request) => {
  try {
    const shop = await shopFor(request.headers.get("x-shop-key"));
    if (!shop) return Response.json({ error: "This link doesn’t open a shop. Ask for a new one from the brand console.", code: "key" }, { status: 401 });
    if (Number(request.headers.get("content-length")) > LARGEST) return Response.json({ error: "That recording is too long.", code: "audio" }, { status: 413 });
    if (asks && !(await take("visitor", 1, visitor(request)))) return Response.json({ error: "Too many tries. Wait ten minutes.", code: "busy" }, { status: 429 });
    const answer = await handle(shop, request);
    return answer instanceof Response ? answer : quick ? Response.json(answer, { headers: { "cache-control": "no-store" } }) : Response.json({ ...answer, shop: await stateOf(shop) });
  } catch (error) {
    if (error.code in SAY) return Response.json({ error: error.code, code: error.code, checks: error.checks }, { status: SAY[error.code] });
    console.error("shop:", error.message);
    const code = error.status === 402 ? "credits" : error.status === 429 ? "busy" : error.name === "TimeoutError" ? "slow" : "sorry";
    return Response.json({ error: code, code }, { status: 502 });
  }
};
export const sound = async (form) => { const file = form.get("audio"); return file instanceof Blob ? Buffer.from(await file.arrayBuffer()) : Buffer.alloc(0); };
export const language = (value) => (["en", "hi", "te"].includes(value) ? value : "en");
export const json = async (request) => { const sent = await request.json().catch(() => null); return sent && typeof sent === "object" ? sent : {}; };
export const pageLanguage = (request) => language(new URL(request.url).searchParams.get("lang"));
