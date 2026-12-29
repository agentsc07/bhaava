import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import test from "node:test";
import { money, needsOf, readItems, readRows } from "../lib/sheet.js";

const shops = [{ id: "rasoi", name: { en: "Amma Rasoi", te: "అమ్మ రసోయి" } }, { id: "gulab", name: { en: "Gulab Sweets" } }], bytes = (text) => Buffer.from(text);
const read = (text, more) => readItems(readRows(bytes(text)), { shops, ...more });
// A small zip, made by hand the way a spreadsheet app would.
function zip(files) {
  const parts = [], heads = []; let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const raw = Buffer.from(text), body = deflateRawSync(raw), local = Buffer.alloc(30), head = Buffer.alloc(46), title = Buffer.from(name);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt32LE(body.length, 18); local.writeUInt32LE(raw.length, 22); local.writeUInt16LE(title.length, 26);
    head.writeUInt32LE(0x02014b50, 0); head.writeUInt16LE(8, 10); head.writeUInt32LE(body.length, 20); head.writeUInt32LE(raw.length, 24); head.writeUInt16LE(title.length, 28); head.writeUInt32LE(at, 42);
    parts.push(local, title, body); heads.push(head, title); at += 30 + title.length + body.length;
  }
  const list = Buffer.concat(heads), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(Object.keys(files).length, 10); end.writeUInt32LE(list.length, 12); end.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, list, end]);
}
const book = (sheet, shared = "") => zip({ "xl/workbook.xml": '<workbook><sheets><sheet name="A" sheetId="1" r:id="rId7"/></sheets></workbook>', "xl/_rels/workbook.xml.rels": '<Relationships><Relationship Id="rId7" Target="worksheets/sheet3.xml"/></Relationships>', "xl/sharedStrings.xml": `<sst>${shared}</sst>`, "xl/worksheets/sheet3.xml": `<worksheet><sheetData>${sheet}</sheetData></worksheet>` });

test("columns may come in any order, with forgiving names", () => {
  const { items, wrong } = read('Shop,MRP,Selling price,Item name,Telugu name,Min price,Qty,Good to know\nAmma Rasoi,120,"₹1,099",Veg Thali,వెజ్ థాలీ,900,12,Serves two; Not spicy\n');
  assert.deepEqual(wrong, []);
  const [i] = items;
  assert.deepEqual([i.price, i.lowest, i.units, i.shops, i.name.te, i.facts.length], [1099, 900, 12, ["rasoi"], "వెజ్ థాలీ", 2]);
});
test("tabs, semicolons, quotes, a byte mark and UTF-16 are all read", () => {
  assert.equal(read("\ufeffName\tPrice\tShop\nTea\t20\tgulab").items[0].price, 20);
  assert.equal(read('Name;Price;Shop\n"Tea; ""big""";20;gulab').items[0].name.en, 'Tea; "big"');
  assert.equal(readItems(readRows(Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from("Name\tPrice\tShop\nTea\t20\tgulab", "utf16le")])), { shops }).items.length, 1);
  assert.throws(() => read('Name,Price\n"Tea,20'), /row 2 is never closed/);
});
test("a price is one clear whole amount up to ₹99,999", () => {
  assert.deepEqual(["99,999", "₹80/-", "Rs. 45", "45.00", "१२०", "1,00,000", "100000", "45.50", "25/40", "-5", "1e3", "0", "free", "=1+1", ""].map(money), [99999, 80, 45, 45, 120, null, null, null, null, null, null, null, null, null, null]);
});
test("each bad row says why and is left out", () => {
  const { items, wrong } = read(["Name,Price,Lowest price,Stock,Shop", "Tea,20,,yes,Gulab Sweets", "Cake,abc,,,gulab", "Bun,20,30,,gulab", "Rum cake,90,,,gulab", '"=HYPERLINK(1)",90,,,gulab', "Puff,20,,lots,gulab", "Roll,20,,,Nowhere", "Tea,25,,,gulab", ",20,,,gulab", ",,,,"].join("\n"));
  assert.deepEqual(items.map((i) => i.name.en), ["Tea"]);
  assert.deepEqual(wrong.map((w) => w.row), [3, 4, 5, 6, 7, 8, 9, 10]);
  assert.match(wrong[1].why[0], /₹30, is above the price, ₹20/); assert.match(wrong[6].why[0], /same as row 2/); assert.match(wrong[3].why[0], /formula/);
});
test("a sheet without a shop column uses the shop that was chosen", () => {
  assert.equal(read("Name,Price\nTea,20").items.length, 0);
  assert.deepEqual(read("Name,Price\nTea,20", { shop: "gulab" }).items[0].shops, ["gulab"]);
});
test("an .xlsx is read by its own links, with gaps, shared words and inline words", () => {
  const got = readItems(readRows(book('<row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="inlineStr"><is><t>Price</t></is></c><c r="D1" t="s"><v>1</v></c></row><row r="3"><c r="A3" t="s"><v>2</v></c><c r="C3"><v>45</v></c><c r="D3" t="s"><v>3</v></c></row>', "<si><t>Name</t></si><si><t>Shop</t></si><si><r><t>Salt &amp; </t></r><r><t>Pepper Chips</t></r></si><si><t>gulab</t></si>")), { shops });
  assert.deepEqual([got.items[0].name.en, got.items[0].price, got.items[0].row], ["Salt & Pepper Chips", 45, 3]);
});
test("a formula, an entity and a sheet that unpacks too big are refused", () => {
  const top = '<row r="1"><c r="A1" t="str"><v>Name</v></c><c r="B1" t="str"><v>Price</v></c></row>';
  assert.match(readItems(readRows(book(`${top}<row r="2"><c r="A2" t="str"><v>Tea</v></c><c r="B2"><f>10+10</f><v>20</v></c></row>`)), { shops, shop: "gulab" }).wrong[0].why[0], /formula/);
  assert.throws(() => readRows(zip({ "xl/workbook.xml": '<!DOCTYPE x [<!ENTITY a "aaaa">]><workbook/>' })), /aren’t allowed/);
  assert.throws(() => readRows(book(" ".repeat(61 * 1024 * 1024))), /too big/);
  assert.throws(() => readRows(Buffer.from("PK\x03\x04 not a zip at all, but long enough to look")), /damaged|can’t be read/);
});
test("plain words place most items, and one flavour does not fool them", () => {
  const n = (name, category = "") => needsOf({ name: { en: name }, detail: { en: "" }, category });
  assert.deepEqual(n("Tomato Chips"), ["munch"]); assert.deepEqual(n("Rose Bath Soap"), ["personal"]); assert.deepEqual(n("Cold Coffee")[0], "cold_drink"); assert.ok(!n("Cold Coffee").includes("hot_drink"));
  assert.deepEqual(n("Brass Lamp"), []); assert.ok(n("Curd Rice").includes("comfort_food"));
});
