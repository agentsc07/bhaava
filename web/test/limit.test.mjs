import assert from "node:assert/strict";
import test from "node:test";

process.env.ANDAAZ_VISITOR_CAP = "3";
process.env.ANDAAZ_DAILY_CAP = "5";
const { allowed } = await import("../app/api/limit.js");
const from = (address) => new Request("http://x", { headers: { "x-forwarded-for": address } });

test("caps one visitor, then everyone for the day, and both reset", () => {
  const start = Date.parse("2026-12-26T10:00:00Z");
  assert.deepEqual([1, 2, 3, 4].map(() => allowed(from("1.1.1.1"), start)), [true, true, true, false]);
  assert.deepEqual([1, 2, 3].map(() => allowed(from("2.2.2.2"), start)), [true, true, false], "daily cap");
  const tomorrow = start + 24 * 3600_000;
  assert.equal(allowed(from("1.1.1.1"), tomorrow), true);
});
