"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ask, useDesk } from "./Desk";
import { Icon, Journey, Living, Pick, Play, State, Wrong, boardFor, lineClip, useDoing, useVoice } from "./parts";
import { KINDS, LANGS, LANGUAGES } from "./patterns";

const MOODS = [["gentle", "Soft"], ["cheerful", "Happy"], ["straight", "Quick"]];
const HINTS = { gentle: "For someone tired. No price.", cheerful: "For someone happy. No price.", straight: "For someone busy. No price.", offer: "Said only after a yes. {price} and {shop} fill themselves in." };

export default function Words({ first }) {
  const { products, brand } = useDesk(), product = products.find((p) => p.id === first) ?? products[0];
  return (
    <>
      <div className="head"><div><h1>Words</h1><p>Every word an ad says about your products is written and approved here.</p></div></div>
      {product ? <><nav className="tabs" aria-label="Products">{products.map((p) => <Link key={p.id} href={`/console/words?product=${p.id}`} scroll={false} aria-current={p.id === product.id ? "true" : undefined}><i className={p.state === "live" ? "good" : "act"} aria-hidden="true" />{p.name.en}</Link>)}</nav>
        <Lines key={product.id} product={product} /></> : <p className="empty">No products yet. <Link href="/console">Pick a stall</Link> to add the first one.</p>}
      <Rules key={brand.id} />
    </>
  );
}

function Lines({ product }) {
  const { act, data, shops, brand } = useDesk(), { busy, wrong, run, setWrong } = useDoing(), voice = useVoice(), inside = useRef(null);
  const sells = shops.filter((s) => product.shops.includes(s.id)), [picked, setPicked] = useState(""), [mood, setMood] = useState("gentle"), [lang, setLang] = useState("en");
  const [ownId, own] = picked.split(":"), shop = sells.find((s) => s.id === ownId) ?? sells[0];
  const [editing, setEditing] = useState({}), [why, setWhy] = useState({}), [note, setNote] = useState("");
  const drafts = product.lines.filter((l) => l.status === "draft"), unchecked = product.lines.filter((l) => l.lang !== "en" && !l.fluent).length, open = Object.keys(editing).length;
  const edit = (key, text) => setEditing((e) => { const next = { ...e }; if (text === null) delete next[key]; else next[key] = text; return next; });
  const clip = (kind, l, m = kind === "offer" ? mood : kind) => {
    const mine = own && data.recordings.find((r) => r.own && r.shop === shop.id && r.ref === product.id && r.kind === (kind === "offer" ? "offer" : "ask") && r.mood === m && r.lang === l && r.status === "ready");
    return mine ? mine.id : lineClip({ product: product.id, shop: shop.id, kind, lang: l, mood: m });
  };
  const hear = (kind, l) => (voice.now?.name === `${kind} ${l}` ? voice.halt() : voice.say(`${kind} ${l}`, [clip(kind, l)]));
  const save = async (key) => {
    const [kind, l] = key.split(" "), done = await run(key, () => act("line", { product: product.id, kind, lang: l, text: editing[key] }));
    setWrong([]);
    setWhy((w) => ({ ...w, [key]: done ? done.wrong : ["That didn’t save. Try again."] }));
    if (done && !done.wrong.length) edit(key, null);
  };
  const approve = async (which) => {
    const done = await run("approve", () => act("approve", { product: product.id, which: which.map(({ kind, lang: l, text }) => ({ kind, lang: l, text })) }));
    if (!done) return;
    setWhy(Object.fromEntries(done.refused.map((r) => [`${r.kind} ${r.lang}`, r.wrong])));
    setNote(done.refused.length ? `${done.approved} approved. ${done.refused.length} could not be approved: see the reasons beside them.` : "");
  };
  const suggest = async () => {
    const got = await run("suggest", () => ask("/draft", { what: "lines", brand: brand.id, product: product.id }));
    if (!got) return;
    setEditing((e) => ({ ...e, ...got.lines })); setWhy({});
    setNote(`${Object.keys(got.lines).length} suggestions are open below${got.dropped ? `, and ${got.dropped} were dropped for breaking a rule` : ""}. Save the ones you like. They stay drafts until you approve them.`);
  };
  const playing = voice.now?.name === "ad";
  return (
    <>
      {product.state !== "live" && <Journey product={product} />}
      <div className="desk">
        <aside className="own">
          <h2>{product.state === "live" ? "Hear its own ad" : "Hear it before it goes on air"}</h2>
          {shop ? <Living inside={inside} look={shop.look} keeper={shop.keeper} sign={shop.name[lang]} brand={shop.brand && brand.name} lang={lang} mood={mood} product={playing && voice.now.step >= 1 ? boardFor(product, shop, lang) : null} /> : <p className="hint">Choose a shop that sells it on the Products page.</p>}
          {shop && <><Pick label="Ad language" options={Object.entries(LANGUAGES)} value={lang} onChange={(l) => { voice.halt(); setLang(l); }} />
            <button className="go" disabled={product.lines.length < 12} onClick={() => (playing ? voice.halt() : voice.say("ad", [clip(mood, lang), clip("offer", lang)], inside))}><Icon id={playing ? "stop" : "play"} />{playing ? (voice.now.step < 0 ? "Fetching the voice" : "Stop") : "Play the ad"}</button></>}
        </aside>
        <section className="sheet">
          <div className="row spread"><h2>{product.name.en} <State of={product.state} /></h2>
            <div className="row"><button onClick={suggest} disabled={Boolean(busy)}>{busy === "suggest" ? "Writing suggestions" : "Suggest lines"}</button>
              <button className="go" disabled={!drafts.length || Boolean(busy) || Boolean(open)} onClick={() => approve(drafts)}>{busy === "approve" ? "Approving" : drafts.length ? `Approve all ${drafts.length} drafts` : "All lines approved"}</button></div></div>
          <div className="row hearing">
            {sells.length > 0 && <label>Hear it at<select value={picked || shop.id} onChange={(e) => setPicked(e.target.value)}>{sells.flatMap((s) => [<option key={s.id} value={s.id}>{s.name.en}</option>, ...(s.own ? [<option key={`${s.id}:own`} value={`${s.id}:own`}>{s.name.en}, own voice</option>] : [])])}</select></label>}
            <Pick label="Mood of the offer" options={MOODS} value={mood} onChange={setMood} />
          </div>
          {unchecked > 0 && <p className="note act"><Icon id="alert" /><span>{unchecked} Hindi and Telugu lines still need a fluent speaker to read them. Tick each one once that is done.</span></p>}
          {note && <p className="note" role="status">{note}</p>}
          <Wrong list={[...wrong, voice.trouble].filter(Boolean)} />
          <div className="lines">
            <div className="top"><span />{LANGS.map((l) => <b key={l}>{LANGUAGES[l]}</b>)}</div>
            {Object.entries(KINDS).map(([kind, name]) => (
              <div className="kind" key={kind}><div className="which"><b>{name}</b><p className="hint">{HINTS[kind]}</p></div>
                {LANGS.map((l) => { const key = `${kind} ${l}`; return <Line key={key} {...{ kind, l, busy, line: product.lines.find((x) => x.kind === kind && x.lang === l), text: editing[key], why: why[key], hear: shop && (() => hear(kind, l)), on: voice.now?.name === key }}
                  edit={(t) => { edit(key, t); if (t === null) setWhy((w) => ({ ...w, [key]: undefined })); }} save={() => save(key)} approve={(line) => approve([line])} tick={(on) => run(key, () => act("fluent", { product: product.id, kind, lang: l, on }))} />; })}
              </div>))}
          </div>
        </section>
      </div>
    </>
  );
}
function Line({ kind, l, line, text, why, busy, hear, on, edit, save, approve, tick }) {
  const editing = text !== undefined, live = line?.status === "approved";
  return (
    <div className="line" data-status={line?.status ?? "missing"}>
      <b className="small">{LANGUAGES[l]}</b>
      {editing ? <form onSubmit={(e) => { e.preventDefault(); save(); }}>
        <textarea lang={l} rows={3} maxLength={200} value={text} aria-label={`${KINDS[kind]} in ${LANGUAGES[l]}`} onChange={(e) => edit(e.target.value)} autoFocus={!line} />
        {live && <p className="hint">Saving takes this product off air.</p>}
        <Wrong list={why} />
        <p className="row"><button className="go" disabled={Boolean(busy) || !text.trim()}>Save draft</button><button type="button" className="quiet" onClick={() => edit(null)}>Cancel</button></p>
      </form> : <>
        <p className="text" lang={l}>{line ? line.text : "Not written yet"}</p>
        <Wrong list={why} />
        <p className="row"><span className={`state ${live ? "good" : "act"}`}>{live ? "Approved" : line ? "Draft" : "Missing"}</span>
          {line && hear && <Play on={on} onClick={hear} label={`${on ? "Stop" : "Hear"} ${KINDS[kind]} in ${LANGUAGES[l]}`}>Hear</Play>}
          <button className="quiet" onClick={() => edit(line?.text ?? "")} aria-label={`Edit ${KINDS[kind]} in ${LANGUAGES[l]}`}>{line ? "Edit" : "Write"}</button>
          {line && !live && <button disabled={Boolean(busy)} onClick={() => approve(line)} aria-label={`Approve ${KINDS[kind]} in ${LANGUAGES[l]}`}>Approve</button>}</p>
        {line && l !== "en" && <label className="fluent" data-on={Boolean(line.fluent)}><input type="checkbox" checked={Boolean(line.fluent)} disabled={Boolean(busy)} onChange={(e) => tick(e.target.checked)} /><span>{line.fluent ? "Checked by a fluent speaker" : "Needs a fluent speaker"}</span></label>}
      </>}
    </div>
  );
}

const split = (text) => text.split("\n").map((t) => t.trim()).filter(Boolean);
function Rules() {
  const { brand, act } = useDesk(), { busy, wrong, run } = useDoing();
  const [form, setForm] = useState({ tone: brand.tone, never: brand.never.join("\n"), must: brand.must.join("\n") }), [sure, setSure] = useState(null), [saved, setSaved] = useState("");
  useEffect(() => { setSure(null); }, [form]);
  const put = (part) => { setSaved(""); setForm((f) => ({ ...f, ...part })); };
  const save = async (agreed) => {
    const done = await run("save", () => act("brand", { tone: form.tone, never: split(form.never), must: split(form.must), sure: agreed }));
    if (!done) return;
    if (done.ask) return setSure(done.ask);
    setSure(null); setSaved(done.undone ? `Saved. ${done.undone} lines went back to draft and need new words.` : "Saved.");
  };
  return (
    <section className="rules"><h2>How {brand.name} speaks</h2><p className="lead">These rules apply to every line of every {brand.name} product. The server refuses to approve a line that breaks one.</p>
      <form onSubmit={(e) => { e.preventDefault(); save(false); }}>
        <label>Tone<textarea rows={4} maxLength={300} value={form.tone} onChange={(e) => put({ tone: e.target.value })} /><span className="hint">Guides suggested lines.</span></label>
        <label>Never say<textarea rows={4} value={form.never} onChange={(e) => put({ never: e.target.value })} /><span className="hint">One word or phrase on each line, in any language.</span></label>
        <label>Must say<textarea rows={4} value={form.must} onChange={(e) => put({ must: e.target.value })} /><span className="hint">One on each line. Each must appear in every offer written in the same script.</span></label>
        <Wrong list={wrong} />
        {sure ? <div className="note bad"><Icon id="alert" /><div><p><strong>{sure.lines} approved {sure.lines === 1 ? "line breaks" : "lines break"} these rules.</strong> Saving takes {sure.products.join(", ")} off air until {sure.lines === 1 ? "it is" : "they are"} rewritten.</p><p className="row"><button type="button" className="stop" disabled={Boolean(busy)} onClick={() => save(true)}>Save and take off air</button><button type="button" className="quiet" onClick={() => setSure(null)}>Go back</button></p></div></div>
          : <p className="row"><button className="go" disabled={Boolean(busy)}>{busy ? "Saving" : "Save rules"}</button><span role="status">{saved}</span></p>}
      </form>
    </section>
  );
}
