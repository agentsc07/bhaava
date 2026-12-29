import assert from "node:assert/strict";
import test from "node:test";
import { cleanName } from "../app/ask/name.js";

const NAMES = `Gandhi Kothari Lakshita Achut Rishit Aarav Vivaan Aditya Arjun Sai Krishna Ishaan Rohan Kabir Ananya Diya Saanvi Aadhya Pari Anika
Navya Priya Pooja Sneha Kavya Lakshmi Meenakshi Sharadha Harshita Nishit Akshit Rakshit Purohit Mohit Achyut Gandharva Sugandha Randhir Randeep Mukunda
Pundarik Kunal Jyothi Swathi Srinivas Venkatesh Ramesh Suresh Lalitha Gowthami`.split(/\s+/);

test("50 common Indian names stay on the cup", () => {
  assert.equal(NAMES.length, 50);
  for (const name of NAMES) assert.equal(cleanName(name), name);
  for (const name of ["आशा", "మీరా", "Sai Charan"]) assert.equal(cleanName(name), name);
});
test("rude words are blanked, in any case and beside a name", () => {
  for (const name of ["Fuck", "chutiya", "Mr GANDU", "madarchod"]) assert.equal(cleanName(name), "");
});
test("symbols go and 16 characters is the limit", () => {
  assert.equal(cleanName("A<b>sha1!"), "Absha");
  assert.equal(cleanName("x".repeat(40)).length, 16);
});
