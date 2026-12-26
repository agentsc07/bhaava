// Records and checks every clip that is waiting. Run from web/: npm run record
import { existsSync } from "node:fs";
if (existsSync("../.env")) process.loadEnvFile("../.env");
const { refresh, work } = await import("../lib/recorder.js");
const { all } = await import("../lib/db.js");
const limit = Number(process.argv[2] ?? 540) * 1000, start = Date.now();
await refresh();
for (let left = 1; left && Date.now() - start < limit;) {
  const p = await work(Math.min(15_000, limit));
  console.log(`${p.ready} of ${p.total} ready, ${p.failed} failed${p.stopped ? `. Stopped: ${p.stopped}` : ""}`);
  left = p.stopped ? 0 : p.waiting + p.busy;
}
for (const r of await all("select shop, kind, ref, lang, mood, text, heard, error from recordings where live=1 and status='failed'")) console.log(`FAILED ${r.shop || "host"} ${r.kind} ${r.ref} ${r.lang} ${r.mood}: ${r.error}\n  wanted: ${r.text}\n  heard:  ${r.heard}`);
