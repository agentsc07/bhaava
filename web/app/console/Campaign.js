"use client";
import { useEffect, useState } from "react";
import { ask, useDesk } from "./Desk";
import { Checks, Icon, Wrong, useDoing } from "./parts";
import { SITES } from "./patterns";

const today = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
const rupees = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const nice = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default function Campaign() {
  const { data, brand, shops } = useDesk(), mine = data.campaigns.filter((c) => c.brand === brand.id), [open, setOpen] = useState(null), [site, setSite] = useState(null);
  const fresh = { name: "", areas: data.areas.map((a) => a.id), shops: shops.map((s) => s.id), sites: Object.keys(SITES), starts: today(), ends: today(), budget: 1000 };
  return (
    <>
      <div className="head"><div><h1>Campaign</h1><p>Where, when and for how much your products may be suggested.</p></div><button onClick={() => setOpen(open === "new" ? null : "new")} aria-expanded={open === "new"}>New campaign</button></div>
      {open === "new" && <section className="fill"><h2>New campaign</h2><Form key={brand.id} start={fresh} onDone={() => setOpen(null)} /></section>}
      {!mine.length && <p className="empty">{brand.name} has no campaign, so none of its products can be shown. Start one above.</p>}
      {mine.map((c) => <One key={c.id} c={c} open={open === c.id} toggle={() => setOpen(open === c.id ? null : c.id)} />)}
      <Where />
      <section><h2>Preview on a site</h2><p className="lead">The real ad on four invented sites. A preview counts and is charged like any other ad.</p>
        <p className="row">{Object.entries(SITES).map(([id, name]) => <button key={id} aria-pressed={site === id} onClick={() => setSite(site === id ? null : id)}>{name}</button>)}{site && <a href={`/demo?site=${site}`} target="_blank" rel="noreferrer">Open in a new tab</a>}</p>
        {site && <iframe className="preview" key={site} src={`/demo?site=${site}`} title={`${SITES[site]} preview`} allow="microphone; autoplay" />}
      </section>
    </>
  );
}
function One({ c, open, toggle }) {
  const { act, data, shops } = useDesk(), { busy, wrong, run } = useDoing(), day = today(), left = Math.max(0, c.budget - c.spent);
  const state = data.paused ? ["All ads are paused", "bad"] : c.paused ? ["Paused", "bad"] : c.starts > day ? ["Not started", "idle"] : c.ends < day ? ["Ended", "idle"] : !left ? ["Budget used", "bad"] : ["Running", "good"];
  const names = (list, from) => (list.length === from.length ? "All" : list.map((id) => from.find((x) => x.id === id)?.name.en).join(", "));
  return (
    <section className="campaign">
      <div className="row spread"><h2>{c.name} <span className={`state ${state[1]}`}>{state[0]}</span></h2><div className="row"><button disabled={Boolean(busy)} onClick={() => run("pause", () => act("campaign", { campaign: { ...c, paused: !c.paused } }))}><Icon id={c.paused ? "play" : "pause"} />{c.paused ? "Resume campaign" : "Pause campaign"}</button><button onClick={toggle} aria-expanded={open}>{open ? "Close" : "Edit"}</button></div></div>
      <Wrong list={wrong} />
      {open ? <Form start={c} onDone={toggle} /> : <dl className="facts">
        <div><dt>Budget</dt><dd>{rupees(left)} left of {rupees(c.budget)}<span className="meter" aria-hidden="true"><i style={{ width: `${c.budget ? Math.min(100, (c.spent / c.budget) * 100) : 0}%` }} /></span><small>₹1 is charged each time a product is suggested</small></dd></div>
        <div><dt>Dates</dt><dd>{nice(c.starts)} to {nice(c.ends)}</dd></div>
        <div><dt>Areas</dt><dd>{c.areas.map((id) => data.areas.find((a) => a.id === id)?.name.en.split(",")[0]).join(" and ")}</dd></div>
        <div><dt>Shops</dt><dd>{names(c.shops, shops)}</dd></div>
        <div><dt>Kinds of site</dt><dd>{c.sites.length === 4 ? "All four" : c.sites.map((s) => SITES[s]).join(", ")}</dd></div>
      </dl>}
    </section>
  );
}
function Form({ start, onDone }) {
  const { act, data, shops } = useDesk(), { busy, wrong, run } = useDoing(), [c, setC] = useState(start), put = (part) => setC((x) => ({ ...x, ...part }));
  return (
    <form className="maker" onSubmit={async (e) => { e.preventDefault(); const done = await run("save", () => act("campaign", { campaign: { ...c, budget: c.budget === "" ? NaN : Number(c.budget) } })); if (done?.id) onDone(); }}>
      <div className="two four"><label>Name<input required maxLength={80} value={c.name} onChange={(e) => put({ name: e.target.value })} placeholder="Rainy evenings" /></label>
        <label>Budget in rupees<input className="num" inputMode="numeric" required value={c.budget} onChange={(e) => put({ budget: e.target.value })} /></label>
        <label>Starts<input type="date" required value={c.starts} onChange={(e) => put({ starts: e.target.value })} /></label><label>Ends<input type="date" required value={c.ends} onChange={(e) => put({ ends: e.target.value })} /></label></div>
      <div className="three"><Checks label="Areas" options={data.areas.map((a) => [a.id, a.name.en])} value={c.areas} onChange={(areas) => put({ areas })} />
        <Checks label="Shops" options={shops.map((s) => [s.id, s.name.en])} value={c.shops} onChange={(v) => put({ shops: v })} />
        <Checks label="Kinds of site" options={Object.entries(SITES)} value={c.sites} onChange={(sites) => put({ sites })} /></div>
      <Wrong list={wrong} />
      <p className="row"><button className="go" disabled={Boolean(busy)}>{busy ? "Saving" : "Save campaign"}</button><button type="button" className="quiet" onClick={onDone}>Cancel</button></p>
    </form>
  );
}
function Where() {
  const { data, brand, products, shops } = useDesk(), [now, setNow] = useState(null), [trouble, setTrouble] = useState(""), name = (list, id) => list.find((x) => x.id === id)?.name.en;
  useEffect(() => { let on = true; ask("/where").then((got) => on && (setNow(got), setTrouble("")), (error) => on && setTrouble(error.message)); return () => { on = false; }; }, [data]);
  const cell = (area, site) => {
    const c = now.cells.find((x) => x.area === area && x.site === site), mine = c.list.filter((x) => x.brand === brand.id), ids = [...new Set(mine.map((x) => x.product))];
    if (ids.length) return <><b>{ids.length} {ids.length === 1 ? "product" : "products"}</b><ul>{ids.map((id) => <li key={id}>{name(products, id)}<small>{mine.filter((x) => x.product === id).map((x) => name(shops, x.shop)).join(", ")}</small></li>)}</ul></>;
    return <span className="none">{now.paused ? "Paused" : !c.open ? "All shops are closed" : "Nothing: no running campaign here, or its products are off air"}</span>;
  };
  // Kinds of site with the same answer everywhere share one row.
  const rows = !now ? [] : Object.keys(SITES).reduce((all, site) => {
    const same = JSON.stringify(data.areas.map((a) => now.cells.find((x) => x.area === a.id && x.site === site).list.filter((x) => x.brand === brand.id).map((x) => x.product + x.shop))), row = all.find((r) => r.same === same);
    if (row) row.sites.push(site); else all.push({ same, sites: [site] });
    return all;
  }, []);
  return (
    <section><h2>What can be shown right now</h2>
      <p className="lead">{now ? `At ${now.time} in India, worked out by the same rules the live ad uses: on air, in stock, shop open, campaign running and budget left.` : "Working it out."}</p>
      <Wrong list={[trouble].filter(Boolean)} />
      {now && <table className="where"><thead><tr><th>Kind of site</th>{data.areas.map((a) => <th key={a.id}>{a.name.en}</th>)}</tr></thead>
        <tbody>{rows.map(({ sites: [site], sites }) => <tr key={site}><th scope="row">{sites.map((s) => SITES[s]).join(", ")}</th>{data.areas.map((a) => <td key={a.id} data-label={a.name.en}>{cell(a.id, site)}</td>)}</tr>)}</tbody></table>}
    </section>
  );
}
