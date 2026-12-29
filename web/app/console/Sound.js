"use client";
import { useEffect, useState } from "react";
import { ask, useDesk } from "./Desk";
import { Chips, Icon, Wrong, useDoing } from "./parts";
import { LANGUAGES, MOODS, OWN_NAMES, fillPattern, goalOf } from "./patterns";
import { sellsIn } from "./state";
import { State } from "./What";
import Direct from "./Direct";

export default function Sound({ c, put, view, seen, voice, stage }) {
  const { products, shops } = useDesk(), selling = sellsIn(c, products), voices = shops.filter((s) => c.shops.includes(s.id));
  const first = selling.find((p) => p.lines.some((l) => l.kind === "offer" && l.status === "draft")) ?? selling[0], [open, setOpen] = useState(first?.id);
  return (
    <>
      <Chips label="Languages" options={Object.entries(OWN_NAMES).map(([l, name]) => [l, name, l])} value={c.langs} least={1} onChange={(langs) => { put({ langs }); if (!langs.includes(seen.lang)) view({ lang: langs[0] }); }} />
      <Chips label="Speak to people who are" options={Object.entries({ ...MOODS, gentle: "Tired", cheerful: "Happy", straight: "Busy", comfort: "Low" })} value={c.moods} least={1} onChange={(moods) => { put({ moods }); if (!moods.includes(seen.mood)) view({ mood: moods[0] }); }} />
      <fieldset className="chips"><legend>Whose voice</legend><div>{voices.map((s) => <label key={s.id}><input type="radio" name="voice" checked={seen.shop?.id === s.id} onChange={() => view({ shop: s.id, product: selling.find((p) => p.shops.includes(s.id))?.id })} /><span>{s.name.en}{s.own ? ", own voice" : ""}</span></label>)}</div></fieldset>
      <Direct {...{ c, put, seen, voice, stage }} />
      <h3>The words</h3>
      <ul className="scripts">{selling.map((p) => <Script key={p.id} {...{ p, c, voice, view, seen, stage }} open={open === p.id} toggle={() => { setOpen(open === p.id ? null : p.id); view({ product: p.id }); }} />)}</ul>
      <Manner />
    </>
  );
}
function Script({ p, c, open, toggle, voice, view, seen, stage }) {
  const { act, brand, shops } = useDesk(), { busy, wrong, run } = useDoing(), [editing, setEditing] = useState({}), [why, setWhy] = useState({}), [heard, setHeard] = useState({}), [note, setNote] = useState("");
  const lines = c.langs.map((l) => [l, p.lines.find((x) => x.kind === "offer" && x.lang === l)]), drafts = lines.filter(([, l]) => l?.status === "draft").length, missing = lines.filter(([, l]) => !l).length;
  const sellers = shops.filter((s) => p.shops.includes(s.id)), shop = sellers.find((s) => s.id === seen.shop?.id) ?? sellers.find((s) => c.shops.includes(s.id)) ?? sellers[0], mood = seen.mood !== "comfort" && MOODS[seen.mood] ? seen.mood : "gentle";
  const edit = (l, text) => setEditing((e) => { const next = { ...e }; if (text === null) delete next[l]; else next[l] = text; return next; });
  const hear = async (l, text) => {
    const name = `${p.id} ${l}`;
    if (voice.now?.name === name) return voice.halt();
    view({ product: p.id, shop: shop.id, lang: l, mood });
    // Heard, or tried and the voice did not answer: either way the person may then decide.
    await voice.say(name, [async () => { try { return (await ask("/hear", { product: p.id, shop: shop.id, lang: l, mood })).id; } finally { setHeard((h) => ({ ...h, [l]: text })); } }], stage);
  };
  const save = async (l) => { const done = await run(l, () => act("line", { product: p.id, kind: "offer", lang: l, text: editing[l] })); setWhy((w) => ({ ...w, [l]: done?.wrong })); if (done && !done.wrong.length) edit(l, null); };
  const approve = async (l, text) => { const done = await run(`yes ${l}`, () => act("approve", { product: p.id, which: [{ kind: "offer", lang: l, text }] })); if (done) setWhy((w) => ({ ...w, [l]: done.refused[0]?.wrong })); };
  const suggest = async () => { const got = await run("suggest", () => ask("/draft", { what: "lines", brand: brand.id, product: p.id, goal: c.goal })); if (!got) return; const mine = Object.fromEntries(Object.entries(got.lines).map(([k, t]) => [k.split(" ")[1], t]).filter(([l]) => c.langs.includes(l))); setEditing(mine); setNote(Object.keys(mine).length ? "Save the ones you like." : "Nothing better came back."); };
  const pattern = () => { const g = goalOf(c.goal); setEditing(Object.fromEntries(c.langs.filter((l) => p.name[l]).map((l) => [l, fillPattern(g.line[l], l, p)]))); setNote("Save the ones you like."); };
  return (
    <li data-open={open || undefined}>
      <button className="who" aria-expanded={open} onClick={toggle}><b>{p.name.en}</b><small>{missing ? `${missing} to write` : drafts ? `${drafts} to approve` : "Approved"}</small><Icon id="down" /></button>
      {open && <>
        <State p={p.state === "approval" || p.state === "words" ? { state: "" } : p} />
        <ul className="lines4">{lines.map(([l, line]) => {
          const text = editing[l], on = voice.now?.name === `${p.id} ${l}`, ok = line?.status === "approved";
          return <li key={l} data-ok={ok || undefined}><span className="tongue">{LANGUAGES[l]}</span>
            {text !== undefined ? <form onSubmit={(e) => { e.preventDefault(); save(l); }}><textarea lang={l} rows={2} maxLength={200} value={text} aria-label={`Words in ${LANGUAGES[l]}`} aria-invalid={Boolean(why[l]?.length) || undefined} onChange={(e) => edit(l, e.target.value)} /><Wrong list={why[l]} /><p className="row"><button className="go" disabled={Boolean(busy) || !text.trim()}>Save</button><button type="button" className="quiet" onClick={() => { edit(l, null); setWhy((w) => ({ ...w, [l]: null })); }}>Cancel</button>{ok && <span className="hint">Goes off air until you approve it again.</span>}</p></form>
              : <><p lang={l} className="text">{line?.text ?? "Not written yet"}</p><Wrong list={why[l]} />
                <p className="row">{line && shop && <button disabled={Boolean(busy)} className={!ok && heard[l] !== line.text ? "go" : ""} onClick={() => hear(l, line.text)} aria-label={`${on ? "Stop" : "Hear"} ${LANGUAGES[l]}`}><Icon id={on ? "stop" : "play"} />{on ? (voice.now.step < 0 ? "One moment" : "Stop") : "Hear"}</button>}
                  {line && !ok && <button className={heard[l] === line.text ? "go" : ""} disabled={Boolean(busy) || heard[l] !== line.text} title={heard[l] === line.text ? undefined : "Hear it first"} onClick={() => approve(l, line.text)} aria-label={`Approve ${LANGUAGES[l]}`}>Approve</button>}
                  <button className="quiet" onClick={() => edit(l, line?.text ?? fillPattern(goalOf(c.goal).line[l], l, p))} aria-label={`${line ? "Change" : "Write"} ${LANGUAGES[l]}`}>{line ? "Change" : "Write"}</button>
                  {ok && <span className="state good">Approved</span>}
                  {line && l !== "en" && <label className="fluent"><input type="checkbox" checked={Boolean(line.fluent)} disabled={Boolean(busy)} onChange={(e) => run("fluent", () => act("fluent", { product: p.id, kind: "offer", lang: l, on: e.target.checked }))} />A fluent speaker checked it</label>}</p></>}
          </li>; })}</ul>
        <p className="row"><button disabled={Boolean(busy)} onClick={suggest}>{busy === "suggest" ? "Writing" : "Suggest words"}</button><button className="quiet" onClick={pattern}>Use this goal’s words</button><span role="status" className="hint">{note}</span></p>
        <Wrong list={[...(wrong.length && !Object.values(why).some((w) => w?.length) ? wrong : []), voice.trouble].filter(Boolean)} />
      </>}
    </li>
  );
}

const split = (text) => text.split("\n").map((t) => t.trim()).filter(Boolean);
function Manner() {
  const { brand, act } = useDesk(), { busy, wrong, run } = useDoing(), [form, setForm] = useState({ tone: brand.tone, never: brand.never.join("\n"), must: brand.must.join("\n") }), [sure, setSure] = useState(null), [saved, setSaved] = useState("");
  useEffect(() => { setSure(null); }, [form]);
  const put = (part) => { setSaved(""); setForm((f) => ({ ...f, ...part })); }, changed = form.tone !== brand.tone || form.never !== brand.never.join("\n") || form.must !== brand.must.join("\n");
  const save = async (agreed) => {
    const done = await run("save", () => act("brand", { tone: form.tone, never: split(form.never), must: split(form.must), sure: agreed }));
    if (!done) return;
    if (done.ask) return setSure(done.ask);
    setSure(null); setSaved(done.undone ? `Saved. ${done.undone} lines need new words.` : "Saved");
  };
  return (
    <form className="manner" onSubmit={(e) => { e.preventDefault(); save(false); }}><h3>How {brand.name} always talks</h3>
      <label>Manner<textarea rows={2} maxLength={300} value={form.tone} onChange={(e) => put({ tone: e.target.value })} /></label>
      <div className="pair"><label>Never say<textarea rows={3} value={form.never} placeholder="One on each line" onChange={(e) => put({ never: e.target.value })} /></label><label>Always say<textarea rows={3} value={form.must} placeholder="One on each line" onChange={(e) => put({ must: e.target.value })} /></label></div>
      <Wrong list={wrong} />
      {sure ? <div className="todo"><span><b>{sure.lines} approved {sure.lines === 1 ? "line breaks" : "lines break"} this.</b> {sure.products.join(", ")} would go off air until rewritten.</span><button type="button" className="stop" disabled={Boolean(busy)} onClick={() => save(true)}>Save anyway</button><button type="button" className="quiet" onClick={() => setSure(null)}>Go back</button></div>
        : <p className="row">{changed && <button className="go" disabled={Boolean(busy)}>{busy ? "Saving" : "Save manner"}</button>}<span role="status">{saved}</span></p>}
    </form>
  );
}
