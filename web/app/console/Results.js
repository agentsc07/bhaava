"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ask, useDesk } from "./Desk";
import { Pick, Wrong } from "./parts";
import { PLACES } from "./places-names";
import "./results.css";

const EVERY_MS = 4000, LANGUAGES = { en: "English", hi: "Hindi", te: "Telugu", ta: "Tamil", kn: "Kannada", bn: "Bengali" };
const n = (value) => (value ?? 0).toLocaleString("en-IN"), rate = (part, whole) => (whole && part <= whole ? `${Math.round((part / whole) * 100)}%` : "");
const rupees = (value, exact) => `₹${(value ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: exact || value % 1 ? 2 : 0 })}`;

export default function Results() {
  // Nothing chosen yet: real results when there is an order to show, the sample ones until then.
  const { brand, sample: pretend, base } = useDesk(), [chosen, choose] = useState(null), [none, setNone] = useState(false), kind = pretend ? "sample" : chosen ?? (none ? "sample" : "real"), [got, setGot] = useState(null), [trouble, setTrouble] = useState("");
  useEffect(() => { choose(null); setNone(false); }, [brand.id]);
  // Looks again every few seconds while someone is looking. A slow answer is waited for, never doubled up.
  useEffect(() => {
    let on = true, timer;
    setGot(null); setTrouble("");
    const look = async () => {
      if (!document.hidden) try {
        const next = await ask(`/results?brand=${encodeURIComponent(brand.id)}${kind === "sample" ? "&sample=1" : ""}`);
        if (on && kind === "real" && !chosen && !next.total.ordered) return setNone(true);
        if (on) { setGot(next); setTrouble(""); }
      } catch (error) { if (on) setTrouble(error.message); }
      if (on && kind === "real") timer = setTimeout(look, EVERY_MS);
    };
    look();
    return () => { on = false; clearTimeout(timer); };
  }, [brand.id, kind]); // eslint-disable-line react-hooks/exhaustive-deps
  const t = got?.total, sample = kind === "sample", some = Boolean(t && (t.heard || t.suggested)), days = sample ? "14 sample days" : `last ${got?.days} days`;
  return (
    <div className="results">
      <div className="head"><h1>Results</h1>{!pretend && <Pick label="Show" options={[["real", "Real results"], ["sample", "Sample results"]]} value={kind} onChange={choose} />}</div>
      {sample && <p className="note act samplenote"><strong>Sample results.</strong> {none && !chosen ? "There are no real orders yet, so these" : "These"} invented numbers show how the page works. They are never mixed with real ones.</p>}
      <Wrong list={[trouble].filter(Boolean)} />
      {!got ? !trouble && <div className="wait" aria-label="Loading"><i /><i /><i /></div> : <>
        <p className="told"><b className="num">{n(t.helped)}</b> {t.helped === 1 ? "person" : "people"} helped. <b className="num">{n(t.ordered)}</b> ordered. You spent <b className="num">{rupees(got.spent)}</b>.</p>
        {some ? <Path t={t} days={days} /> : <p className="empty">No ads have run yet. Open one from <Link href={`${base}/console/places`}>Places</Link>, or look at the sample results.</p>}
        {t.suggested > 0 && <div className="twoways"><Split title="By shop link" rows={got.by.shop} name={(id) => got.names.shop[id]} /><Split title="By language" rows={got.by.lang} name={(id) => LANGUAGES[id]} /></div>}
        {got.next.length > 0 && <section className="next"><h2>What to do next</h2><ol>{got.next.map((x) => <li key={x.see}><p>{x.see} <b>{x.so}</b></p><Link className="button" href={x.to === "shops" ? `${base}/console/shops` : `${base}/console/create?open=${x.to}`}>{x.go}</Link></li>)}</ol></section>}
        {some && <details className="all"><summary>All numbers</summary>
          <section><h2>From hearing to ordering, {days}</h2>
            <table className="funnel"><thead><tr><th>Step</th><th>Ads</th><th>Share</th></tr></thead><tbody>
              {[["heard", "Heard the question", "Every business’s ads"], ["answered", "Answered", "Every business’s ads", "heard", "of those who heard"], ["suggested", `Offered something from ${brand.name}`, "", "answered", "of those who answered"],
                ["yes", "Said yes", "The only step that is paid for", "suggested", "of offers"], ["opened", "Opened the order page", "", "yes", "of those who said yes"], ["ordered", "Ordered", "", "yes", "of those who said yes"]]
                .map(([what, name, about, before, label]) => <tr key={what}><td data-label="Step"><b>{name}</b>{about && <small>{about}</small>}</td><td data-label="Ads"><Bar value={t[what]} most={Math.max(t.heard, t.suggested)} /></td><td data-label="Share">{before && rate(t[what], t[before]) ? `${rate(t[what], t[before])} ${label}` : ""}</td></tr>)}
            </tbody></table><p className="hint">Helped means they said yes, had a question answered, or were sent to a neighbour who had what they wanted. Each ad counts once.</p></section>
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
        </details>}
        <p className="hint">{sample ? "" : "Updates by itself. "}Counts only. Nothing anyone said, and nothing about how they felt, is kept.</p>
      </>}
    </div>
  );
}
// From heard to ordered as one stream: each step is as tall as the number of people in it, and the slope between two steps is the people who stopped there.
function Path({ t, days }) {
  const steps = [["heard", "Heard it"], ["answered", "Answered"], ["suggested", "Got an offer"], ["yes", "Said yes"], ["ordered", "Ordered"]].map(([id, name], i, all) => ({ id, name, n: t[id], of: i ? rate(t[id], t[all[i - 1][0]]) : "" }));
  const most = Math.max(1, ...steps.map((s) => s.n)), half = (v) => (v ? Math.max(1.2, (v / most) * 50) : 0.4), W = 100, F = 44;
  const top = [], low = [];
  steps.forEach((s, i) => { const h = half(s.n); top.push(`${i * W} ${50 - h}`, `${i * W + F} ${50 - h}`); low.unshift(`${i * W + F} ${50 + h}`, `${i * W} ${50 + h}`); });
  return (
    <figure className="path"><figcaption>From heard to ordered, {days}</figcaption>
      <svg viewBox={`0 0 ${4 * W + F} 100`} preserveAspectRatio="none" aria-hidden="true"><path className="stream" d={`M${top.join("L")}L${low.join("L")}Z`} />{steps.map((s, i) => <rect key={s.id} x={i * W} y={50 - half(s.n)} width={F} height={half(s.n) * 2} />)}</svg>
      <ol>{steps.map((s) => <li key={s.id} style={{ "--wide": `${(s.n / most) * 100}%` }}><b className="num">{n(s.n)}</b><span>{s.name}</span><i aria-hidden="true" /><small>{s.of && `${s.of} went on`}</small></li>)}</ol>
    </figure>
  );
}
function Split({ title, rows, name }) {
  const list = Object.entries(rows).filter(([id]) => name(id)).sort((a, b) => b[1].ordered - a[1].ordered || b[1].yes - a[1].yes), shown = list.slice(0, 6), most = Math.max(1, ...list.map(([, r]) => r.yes));
  return <section><h2>{title}</h2><table><thead><tr><th>{title === "By language" ? "Language" : "Shop"}</th><th>Said yes</th><th>Ordered</th></tr></thead><tbody>{shown.map(([id, r]) => <tr key={id}><th scope="row">{name(id)}</th><td data-label="Said yes"><Bar value={r.yes} most={most} /></td><td data-label="Ordered" className="num">{n(r.ordered)}</td></tr>)}</tbody></table>
    {list.length > shown.length && <p className="hint">{list.length - shown.length === 1 ? "One more is" : `${list.length - shown.length} more are`} in All numbers.</p>}</section>;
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
