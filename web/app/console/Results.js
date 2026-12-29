"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ask, useDesk } from "./Desk";
import { Pick, Wrong } from "./parts";
import { PLACES } from "./places-names";
import "./results.css";

const EVERY_MS = 4000, LANGUAGES = { en: "English", hi: "Hindi", te: "Telugu", ta: "Tamil" };
const n = (value) => (value ?? 0).toLocaleString("en-IN"), rate = (part, whole) => (whole && part <= whole ? `${Math.round((part / whole) * 100)}%` : "");
const rupees = (value, exact) => `₹${(value ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: exact || value % 1 ? 2 : 0 })}`;

export default function Results() {
  const { brand } = useDesk(), [kind, setKind] = useState("real"), [got, setGot] = useState(null), [trouble, setTrouble] = useState("");
  // Looks again every few seconds while someone is looking. A slow answer is waited for, never doubled up.
  useEffect(() => {
    let on = true, timer;
    setGot(null); setTrouble("");
    const look = async () => {
      if (!document.hidden) try {
        const next = await ask(`/results?brand=${encodeURIComponent(brand.id)}${kind === "sample" ? "&sample=1" : ""}`);
        if (on) { setGot(next); setTrouble(""); }
      } catch (error) { if (on) setTrouble(error.message); }
      if (on && kind === "real") timer = setTimeout(look, EVERY_MS);
    };
    look();
    return () => { on = false; clearTimeout(timer); };
  }, [brand.id, kind]);
  const t = got?.total, sample = kind === "sample";
  return (
    <div className="results">
      <div className="head"><div><h1>Results</h1><p>{sample ? "" : "Updates by itself. "}Counts only. Nothing anyone said, and nothing about how they felt, is kept.</p></div>
        <Pick label="Show" options={[["real", "Real results"], ["sample", "Sample results"]]} value={kind} onChange={setKind} /></div>
      {sample && <p className="note act samplenote"><strong>Sample results.</strong> These numbers are invented to show how the page works. They are never mixed with real ones.</p>}
      <Wrong list={[trouble].filter(Boolean)} />
      {!got ? !trouble && <div className="wait" aria-label="Loading"><i /><i /><i /></div> : <>
        <section className="helped">
          <p><b className="num">{n(t.helped)}</b><span>people helped</span></p>
          <p>They said yes, had a question answered, or were sent to a neighbour who had what they wanted. Each ad counts once.</p>
          <p className="paid"><b className="num">{rupees(got.spent)}</b><span>spent, only on a yes</span></p>
        </section>
        <section><h2>From hearing to ordering, {sample ? "14 sample days" : `last ${got.days} days`}</h2>
          {!t.heard && !t.answered && !t.suggested ? <p className="empty">No ads have run yet. Open one from <Link href="/console/places">Places</Link>, or look at the sample results.</p> :
          <table className="funnel"><thead><tr><th>Step</th><th>Ads</th><th>Share</th></tr></thead><tbody>
            {[["heard", "Heard the question", "Every business’s ads"], ["answered", "Answered", "Every business’s ads", "heard", "of those who heard"], ["suggested", `Offered something from ${brand.name}`, "", "answered", "of those who answered"],
              ["yes", "Said yes", "The only step that is paid for", "suggested", "of offers"], ["opened", "Opened the order page", "", "yes", "of those who said yes"], ["ordered", "Ordered", "", "yes", "of those who said yes"]]
              .map(([what, name, about, before, label]) => <tr key={what}><td data-label="Step"><b>{name}</b>{about && <small>{about}</small>}</td><td data-label="Ads"><Bar value={t[what]} most={Math.max(t.heard, t.answered, t.suggested)} /></td><td data-label="Share">{before && rate(t[what], t[before]) ? `${rate(t[what], t[before])} ${label}` : ""}</td></tr>)}
          </tbody></table>}</section>
        <section><h2>Where each order came from</h2>
          {got.places.length ? <table className="from"><thead><tr><th>Place</th><th>Orders</th>{!sample && <th>Worth</th>}</tr></thead><tbody>
            {got.places.map((p) => <tr key={p.place}><th scope="row">{PLACES[p.place] ?? "Not known"}</th><td data-label="Orders"><Bar value={p.orders} most={got.places[0].orders} /></td>{!sample && <td data-label="Worth" className="num">{rupees(p.worth)}</td>}</tr>)}</tbody></table>
            : <p className="empty">No orders yet. The first one shows up here by itself.</p>}</section>
        {t.suggested > 0 && <div className="breaks">
          <Break title="By product" rows={got.by.product} name={(id) => got.names.product[id]} /><Break title="By shop" rows={got.by.shop} name={(id) => got.names.shop[id]} />
          <Break title="By language" rows={got.by.lang} name={(id) => LANGUAGES[id]} whole /><Break title="By kind of site" rows={got.by.site} name={(id) => PLACES[id]} whole /></div>}
        <section><h2>What people wanted</h2><p className="lead">Things people asked for that no shop near them sells{sample ? "" : ", in the last 7 days"}. Something appears once five people in an area have asked for it.</p>
          {got.wanted.length ? <div className="wants">{got.wanted.map((a) => <div key={a.area}><h3>{a.area}</h3><table><thead><tr><th>What</th><th>Times asked</th></tr></thead><tbody>{a.list.map((w) => <tr key={w.name}><th scope="row">{w.name}</th><td><Bar value={w.n} most={a.list[0].n} /></td></tr>)}</tbody></table></div>)}</div> : <p className="empty">Nothing has been asked for five times this week.</p>}</section>
        {got.cost && <section><h2>What it costs to run</h2>
          <dl className="facts"><div><dt>Each 1,000 ads, estimate</dt><dd className="big">{got.cost.perThousand === null ? "Not known yet" : rupees(got.cost.perThousand, true)}</dd><dd><small>{got.cost.perThousand === null ? "It needs at least one real ad." : `Worked out from ${n(got.cost.ads)} real ads so far.`}</small></dd></div>
            <div><dt>Recording and setup so far, estimate</dt><dd className="big">{rupees(got.cost.recording, true)}</dd><dd><small>Paid once, ahead of time. Not part of each ad.</small></dd></div></dl>
          <p className="lead">Estimates, not a bill. They multiply what was used by Sarvam’s listed prices from December 2026. The newest voice has no listed price yet, so it is counted at the highest listed speech price. Both figures cover every business.</p></section>}
      </>}
    </div>
  );
}
const Bar = ({ value, most }) => <span className="count"><span className="num">{n(value)}</span><i aria-hidden="true"><b style={{ width: `${most ? Math.min(100, (value / most) * 100) : 0}%` }} /></i></span>;
function Break({ title, rows, name, whole }) {
  const list = Object.entries(rows).sort((a, b) => b[1].suggested - a[1].suggested), most = Math.max(1, ...list.map(([, r]) => r.suggested));
  const cell = (label, value, of) => <td data-label={label} className="num">{n(value)}{of !== undefined && <small>{rate(value, of)}</small>}</td>;
  return (
    <section><h2>{title}</h2><table><thead><tr><th>{title.slice(3).replace(/^./, (c) => c.toUpperCase())}</th>{whole && <><th>Heard</th><th>Answered</th></>}<th>Offered</th><th>Helped</th><th>Yes</th><th>Opened</th><th>Ordered</th></tr></thead>
      <tbody>{list.map(([id, r]) => <tr key={id}><th scope="row">{name(id) ?? "No longer listed"}</th>{whole && <>{cell("Heard", r.heard)}{cell("Answered", r.answered)}</>}
        {whole ? cell("Offered", r.suggested) : <td data-label="Offered"><Bar value={r.suggested} most={most} /></td>}{cell("Helped", r.helped)}{cell("Yes", r.yes, r.suggested)}{cell("Opened", r.opened)}{cell("Ordered", r.ordered)}</tr>)}</tbody></table>
      {whole && <p className="hint">Heard and answered count every business’s ads.</p>}</section>
  );
}
