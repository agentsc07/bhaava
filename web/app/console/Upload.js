"use client";
import { useRef, useState } from "react";
import { ask, useDesk } from "./Desk";
import { Icon, Wrong, useDoing } from "./parts";

const NAMES = { en: "English", hi: "Hindi", te: "Telugu", ta: "Tamil", kn: "Kannada", bn: "Bengali" }, count = (n) => n.toLocaleString("en-IN"), rupees = (n) => `₹${count(n)}`;
// Packs the sheet first: one lakh rows then travel in a few seconds. An .xlsx is packed already.
async function pack(file) {
  if (/\.xlsx$/i.test(file.name) || typeof CompressionStream === "undefined") return [file, "0"];
  return [await new Response(file.stream().pipeThrough(new CompressionStream("gzip"))).blob(), "1"];
}

export default function Upload({ brand, onDone }) {
  const id = brand?.id ?? brand, { shops, load, sample } = useDesk(), { busy, wrong, run } = useDoing();
  const [file, setFile] = useState(null), [shop, setShop] = useState(""), [seen, setSeen] = useState(null), [words, setWords] = useState({}), [done, setDone] = useState(null), [clips, setClips] = useState(null), pick = useRef(null), result = useRef(null);

  const send = async (step, sheet, more = {}) => {
    const body = new FormData(), [packed, flag] = await pack(sheet);
    for (const [key, value] of Object.entries({ step, brand: id, shop, packed: flag, ...more })) body.set(key, value);
    body.set("sheet", packed, "sheet");
    return ask("/upload", body);
  };
  const look = (sheet, where = shop, said) => {
    if (!sheet) return;
    setFile(sheet); setSeen(null); setDone(null); setClips(null);
    run("look", async () => {
      const got = await send("look", sheet, { shop: where, ...(said && { words: JSON.stringify(said) }) });
      setSeen(got); setWords(Object.fromEntries(got.words.map((w) => [w.lang, w.text])));
      requestAnimationFrame(() => result.current?.focus());
    });
  };
  const save = () => run("save", async () => {
    const got = await send("save", file, { sum: seen.sum, prices: "right", ...(seen.words.length && { words: JSON.stringify(words) }) });
    if (got.wrong.length) return got;
    setDone(got); setSeen(null); load?.();
    requestAnimationFrame(() => result.current?.focus());
  });
  const record = () => run("record", async () => { const body = new FormData(); body.set("step", "record"); body.set("brand", id); const got = await ask("/upload", body); setClips(got); if (got.stopped) return { wrong: [got.stopped] }; });
  const changed = seen?.words.some((w) => w.text !== words[w.lang]);

  return (
    <section className="fill upload"><h2>Add from a spreadsheet</h2>
      <p className="lead">CSV, TSV or .xlsx, up to 1,20,000 rows. Name and price are enough to start. Nothing is saved until you confirm the prices.</p>
      <div className="two">
        <label>Shop, if a row names none<select value={shop} disabled={Boolean(busy)} onChange={(e) => { setShop(e.target.value); if (file && !done) look(file, e.target.value); }}><option value="">Use the sheet</option>{shops.map((s) => <option key={s.id} value={s.id}>{s.name.en}</option>)}</select></label>
        <p className="row" style={{ alignSelf: "end" }}>
          <input ref={pick} type="file" hidden accept=".csv,.tsv,.txt,.xlsx,text/csv,text/tab-separated-values" onChange={(e) => { look(e.target.files[0]); e.target.value = ""; }} />
          <button type="button" className={seen ? "" : "go"} disabled={Boolean(busy)} onClick={() => pick.current.click()}><Icon id="upload" />{busy === "look" ? "Reading the sheet" : file ? "Choose another" : "Choose a file"}</button>
          {!sample && <a href="/api/console/upload" download>Example sheet</a>}
          <button type="button" className="quiet" onClick={() => onDone?.()}>Close</button>
        </p>
      </div>
      {busy === "look" && <div className="wait" role="status" aria-label="Reading the sheet"><i /><i /><i /></div>}
      {!seen && <Wrong list={wrong} />}
      {seen && <div ref={result} className="maker" tabIndex={-1} role="group" aria-label="What was read">
        <p role="status"><strong>{seen.items ? `${count(seen.items)} ${seen.items === 1 ? "item" : "items"} ready, ${seen.from === seen.to ? rupees(seen.from) : `${rupees(seen.from)} to ${rupees(seen.to)}`}.` : "No row can be saved yet."}</strong>{seen.wrongCount > 0 && ` ${count(seen.wrongCount)} ${seen.wrongCount === 1 ? "row" : "rows"} left out.`}</p>
        {seen.wrongCount > 0 && <details open={seen.wrongCount <= 10}><summary>Rows left out</summary><ul className="wrong">{seen.wrong.map((w) => <li key={w.row}><b>Row {w.row}{w.name && `, ${w.name}`}:</b> {w.why.join(" ")}</li>)}</ul>{seen.wrongCount > seen.wrong.length && <p className="hint">And {count(seen.wrongCount - seen.wrong.length)} more. Fix these first.</p>}</details>}
        {seen.look.length > 0 && <div className="note act"><Icon id="alert" /><div><p><strong>Look at these twice.</strong></p><ul>{seen.look.map((l) => <li key={l.row}>Row {l.row}, {l.name}: {rupees(l.price)}, lowest {rupees(l.lowest)}</li>)}</ul></div></div>}
        {seen.few.length > 0 && <>
          <div className="scroll" tabIndex={0} role="region" aria-label="Prices to check"><table>
            <thead><tr><th>Product</th><th>Price</th><th>Lowest</th><th>Sold at</th></tr></thead>
            <tbody>{seen.few.map((i) => <tr key={i.row}><td data-label="Product"><b>{i.name}</b>{i.detail && <small>{i.detail}</small>}</td><td data-label="Price" className="num">{rupees(i.price)}</td><td data-label="Lowest" className="num">{rupees(i.lowest)}</td><td data-label="Sold at">{i.at.join("; ")}</td></tr>)}</tbody>
          </table></div>
          {seen.items > seen.few.length && <p className="hint">The first ten, the five cheapest and the five dearest of {count(seen.items)}.</p>}
          {seen.words.length > 0 && <fieldset className="maker"><legend>What the ad says for each item</legend>
            {seen.words.map((w) => <div key={w.lang}><label>{NAMES[w.lang]}, {count(seen.langs[w.lang])} items<input lang={w.lang} maxLength={160} value={words[w.lang]} onChange={(e) => setWords((all) => ({ ...all, [w.lang]: e.target.value }))} /></label>
              {!changed && <p className="hint" lang={w.lang}>“{w.heard}”</p>}<Wrong list={w.wrong} /></div>)}
            <p className="hint">Keep {"{name}"}, {"{price}"} and {"{shop}"}. An item plays only in the languages it has a name in.</p>
            {changed && <p><button type="button" disabled={Boolean(busy)} onClick={() => look(file, shop, words)}>See the new words</button></p>}
          </fieldset>}
          <Wrong list={wrong} />
          <p className="row"><button type="button" className="go" disabled={Boolean(busy) || changed || seen.words.some((w) => w.wrong.length)} onClick={save}>{busy === "save" ? "Saving" : seen.words.length ? "These prices and words are right" : "These prices are right"}</button>
            <span className="hint">{seen.small > 0 && "New products wait until you approve their lines. "}{seen.big > 0 && "Each item plays once its recording is checked."}</span></p>
        </>}
      </div>}
      {done && <div ref={result} className="maker" tabIndex={-1} role="group" aria-label="Saved">
        <p role="status"><strong>Saved {count(done.big + done.small)} {done.big + done.small === 1 ? "item" : "items"}.</strong> Items that were not in the sheet stay as they were.</p>
        {done.tagged.none > 0 && <p className="note act"><Icon id="alert" /><span>{count(done.tagged.none)} items could not be placed, so they won’t be suggested. Add a category and upload the sheet again.</span></p>}
        {done.big > 0 && <p className="row"><button type="button" disabled={Boolean(busy)} onClick={record}>{busy === "record" ? "Recording" : clips?.waiting ? "Record more" : "Record the likely ones now"}</button><span className="hint" role="status">{clips ? `${count(clips.ready)} ready, ${count(clips.waiting)} waiting${clips.failed ? `, ${count(clips.failed)} did not pass` : ""}.` : "The rest are recorded when someone first needs them."}</span></p>}
        <Wrong list={wrong} />
      </div>}
    </section>
  );
}
