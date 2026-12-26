import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

const API = "https://api.sarvam.ai";

export async function call(path, init, signal) {
  const send = () => fetch(API + path, { ...init, signal, headers: { ...init.headers, "api-subscription-key": process.env.SARVAM_API_KEY } });
  let reply = await send();
  if (reply.status === 429) { await new Promise((r) => setTimeout(r, 500)); reply = await send(); } // a busy moment, not a refusal
  if (!reply.ok) throw new Error(`${path} answered ${reply.status}`);
  return reply;
}
export const json = (body) => ({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

// A live line travels to the browser and back sealed, so /api/say only ever speaks lines that passed our checks,
// and no viewer's words appear in a URL or a server log.
const key = () => createHash("sha256").update(`andaaz:${process.env.SARVAM_API_KEY}`).digest();
export function seal(value, ms = 60_000) {
  const iv = randomBytes(12), cipher = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify({ ...value, until: Date.now() + ms })), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}
export function unseal(token) {
  const raw = Buffer.from(token, "base64url");
  const open = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
  open.setAuthTag(raw.subarray(12, 28));
  const value = JSON.parse(Buffer.concat([open.update(raw.subarray(28)), open.final()]));
  if (value.until < Date.now()) throw new Error("expired");
  return value;
}
