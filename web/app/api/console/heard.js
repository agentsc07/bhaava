import { spend } from "../../../lib/meter.js";
import { hear } from "../../../lib/speech.js";

const MOST = 2 * 1024 * 1024; // about 40 seconds of the page's own WAV
export const isSound = (request) => (request.headers.get("content-type") ?? "").startsWith("multipart/form-data");
// A short recording from the console's microphone, as words. The sound and the words are never stored or logged.
export async function heardIn(request) {
  if (Number(request.headers.get("content-length")) > MOST) return "";
  const file = (await request.formData().catch(() => new FormData())).get("audio");
  if (!file?.size || file.size > MOST) return "";
  await spend("make", "listen", file.size / 48_000); // 24,000 samples a second, two bytes each
  return ((await hear(Buffer.from(await file.arrayBuffer()), null, "audio/wav")).transcript ?? "").trim().slice(0, 600);
}
