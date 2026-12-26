"use client";
import { useEffect, useState } from "react";
import { ask, useDesk } from "./Desk";
import { Pick, Wrong } from "./parts";
import { LANGUAGES, SITES } from "./patterns";

const n = (value) => (value ?? 0).toLocaleString("en-IN"), rate = (part, whole) => (whole && part <= whole ? `${Math.round((part / whole) * 100)}%` : "");
const rupees = (value) => `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;

export default function Results() {
  const { brand, products, shops } = useDesk(), [kind, setKind] = useState("real"), [got, setGot] = useState(null), [trouble, setTrouble] = useState("");
  useEffect(() => {
    let on = true;
    setGot(null); setTrouble("");
    ask(`/results?brand=${brand.id}${kind === "sample" ? "&sample=1" : ""}`).then((r) => on && setGot(r), (error) => on && setTrouble(error.message));
    return () => { on = false; };
  }, [brand.id, kind]);
  const names = (list) => (id) => list.find((x) => x.id === id)?.name.en ?? "No longer listed", t = got?.total;
  return (
    <>
      <div className="head"><div><h1>Results</h1><p>Counts only. No replies, names, places or moods are kept, so none can be shown.</p></div>
        <Pick label="Show" options={[["real", "Real results"], ["sample", "Sample results"]]} value={kind} onChange={setKind} /></div>
      {kind === "sample" && <p className="note act samplenote"><strong>Sample results.</strong> These numbers are invented to show how the page works. They are never mixed with real ones.</p>}
      <Wrong list={[trouble].filter(Boolean)} />
      {!got ? !trouble && <div className="wait" aria-label="Loading"><i /><i /><i /></div> : <>
        <section><h2>From hearing to opening, {kind === "sample" ? "14 sample days" : `last ${got.days} days`}</h2>
          {!t.heard && !t.suggested ? <p className="empty">No ads have run yet. Preview one from the Campaign page, or look at the sample results.</p> :
          <table className="funnel"><thead><tr><th>Step</th><th>Ads</th><th>Share</th></tr></thead><tbody>
            <Step most={Math.max(t.heard, t.answered)} name="Heard the question" about="All ads on all sites, for every brand" value={t.heard} of={t.heard} />
            <Step most={Math.max(t.heard, t.answered)} name="Answered" about="All ads. A product is chosen only after this" value={t.answered} of={t.heard} label="of those who heard" />
            <Step most={Math.max(t.heard, t.answered)} name={`Offered a ${brand.name} product`} about="₹1 is charged here" value={t.suggested} of={t.answered} label="of those who answered" />
            <Step most={Math.max(t.heard, t.answered)} name="Said yes" value={t.yes} of={t.suggested} label="of offers" />
            <Step most={Math.max(t.heard, t.answered)} name="Opened the app" value={t.opened} of={t.yes} label="of those who said yes" />
          </tbody></table>}</section>
        {t.suggested > 0 && <div className="breaks">
          <Break title="By product" rows={got.by.product} name={names(products)} /><Break title="By shop" rows={got.by.shop} name={names(shops)} />
          <Break title="By language" rows={got.by.lang} name={(id) => LANGUAGES[id]} whole /><Break title="By kind of site" rows={got.by.site} name={(id) => SITES[id]} whole /></div>}
        <section><h2>Asked for, but nobody sells it</h2><p className="lead">From a short fixed list. A topic appears once five people have asked for it, and it covers every brand.</p>
          {got.unmet.length ? <table className="wishes"><thead><tr><th>What people wanted</th><th>Times asked</th></tr></thead><tbody>{got.unmet.map((w) => <tr key={w.name}><td>{w.name}</td><td><Bar value={w.n} most={got.unmet[0].n} /></td></tr>)}</tbody></table> : <p className="empty">Nothing has been asked for five times yet.</p>}</section>
        {got.cost && <section><h2>What it costs to run</h2>
          <dl className="facts"><div><dt>Each 1,000 ads, estimate</dt><dd className="big">{got.cost.perThousand === null ? "Not known yet" : rupees(got.cost.perThousand)}</dd><dd><small>{got.cost.perThousand === null ? "It needs at least one real ad." : `Worked out from ${n(got.cost.ads)} real ads so far.`}</small></dd></div>
            <div><dt>Recording and setup so far, estimate</dt><dd className="big">{rupees(got.cost.recording)}</dd><dd><small>Paid once, ahead of time. Not part of each ad.</small></dd></div></dl>
          <p className="lead">Estimates, not a bill. They multiply what was used by Sarvam’s listed prices from December 2026. The newest voice has no listed price yet, so it is counted at the highest listed speech price. Both figures cover all brands.</p></section>}
      </>}
    </>
  );
}
function Step({ name, about, value, of, label, most }) {
  return <tr><td data-label="Step"><b>{name}</b>{about && <small>{about}</small>}</td><td data-label="Ads"><Bar value={value} most={most} /></td><td data-label="Share">{label && rate(value, of) ? `${rate(value, of)} ${label}` : ""}</td></tr>;
}
const Bar = ({ value, most }) => <span className="count"><span className="num">{n(value)}</span><i aria-hidden="true"><b style={{ width: `${most ? Math.min(100, (value / most) * 100) : 0}%` }} /></i></span>;
function Break({ title, rows, name, whole }) {
  const list = Object.entries(rows).sort((a, b) => b[1].suggested - a[1].suggested), most = Math.max(1, ...list.map(([, r]) => r.suggested));
  return (
    <section><h2>{title}</h2><table><thead><tr><th>{title.slice(3).replace(/^./, (c) => c.toUpperCase())}</th>{whole && <><th>Heard</th><th>Answered</th></>}<th>Offered</th><th>Said yes</th><th>Opened</th></tr></thead>
      <tbody>{list.map(([id, r]) => <tr key={id}><th scope="row">{name(id)}</th>{whole && <><td data-label="Heard" className="num">{n(r.heard)}</td><td data-label="Answered" className="num">{n(r.answered)}<small>{rate(r.answered, r.heard)}</small></td></>}
        <td data-label="Offered"><Bar value={r.suggested} most={most} /></td><td data-label="Said yes" className="num">{n(r.yes)}<small>{rate(r.yes, r.suggested)}</small></td><td data-label="Opened" className="num">{n(r.opened)}<small>{rate(r.opened, r.yes)}</small></td></tr>)}</tbody></table>
      {whole && <p className="hint">Heard and answered count every brand’s ads.</p>}</section>
  );
}
