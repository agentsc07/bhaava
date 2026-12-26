"use client";
import { useEffect, useRef, useState } from "react";
import qrcode from "qrcode-generator";
import { ask, useDesk } from "./Desk";
import { Icon, Living, Pick, Wrong, hoursOf, useDoing } from "./parts";
import { LANGUAGES } from "./patterns";

export default function Shops() {
  const { data, products, brand, shops } = useDesk(), [links, setLinks] = useState(null), [trouble, setTrouble] = useState(""), [copied, setCopied] = useState("");
  const joined = data.shops.filter((s) => s.brand === brand.id), waiting = joined.filter((s) => s.state === "waiting"), recording = joined.filter((s) => s.standing.state === "recording");
  useEffect(() => { ask("/links").then(setLinks, (error) => setTrouble(error.message)); }, [joined.length]);
  const copy = async (id, path) => { try { await navigator.clipboard.writeText(location.origin + path); setCopied(id); setTrouble(""); } catch { setTrouble("The browser didn’t allow copying. Open the page and copy its address instead."); } };
  return (
    <>
      <div className="head"><div><h1>Shops</h1><p>Invite shops that sell {brand.name}, look at each one, and give shopkeepers their private link.</p></div></div>
      <Wrong list={[trouble].filter(Boolean)} />
      <Invite key={brand.id} {...{ brand, copy, copied }} />
      {waiting.length > 0 && <section className="joiners"><h2>{waiting.length === 1 ? "One shop is waiting for you" : `${waiting.length} shops are waiting for you`}</h2><ul>{waiting.map((s) => <Joiner key={s.id} shop={s} />)}</ul></section>}
      {recording.length > 0 && <section className="joiners"><h2>Getting ready</h2>{recording.map((s) => <Progress key={s.id} shop={s} />)}</section>}
      <h2>Shops you can use</h2>
      <p className="note"><Icon id="alert" /><span>Anyone with a shop’s private link can change that shop’s voice and manner. Send it only to the shopkeeper.</span></p>
      <table className="shops"><thead><tr><th>Shop</th><th>Area and hours</th><th>Sells from {brand.name}</th><th>Voice</th><th>State</th><th>Private link</th></tr></thead>
        <tbody>{shops.map((s) => { const sold = products.filter((p) => p.shops.includes(s.id)); return (
          <tr key={s.id}><td data-label="Shop"><b>{s.name.en}</b><small>{s.brand ? "Joined by invite. " : ""}Speaks {LANGUAGES[s.lang]} first</small></td>
            <td data-label="Area and hours">{data.areas.find((a) => a.id === s.area)?.name.en}<small>{hoursOf(s)}</small></td>
            <td data-label={`Sells from ${brand.name}`}>{sold.map((p) => p.name.en).join(", ") || "Nothing yet"}</td>
            <td data-label="Voice">{s.own ? "The shopkeeper’s own" : "Ready-made AI voice"}</td>
            <td data-label="State">{s.off ? <span className="state bad">Taken down</span> : s.standing?.state === "recording" ? <span className="state busy">Getting ready</span> : <span className="state good">On air</span>}{s.brand && <Remove shop={s} />}</td>
            <td data-label="Private link"><span className="row"><button disabled={!links?.[s.id]} onClick={() => copy(s.id, links[s.id])}><Icon id={copied === s.id ? "check" : "copy"} />{copied === s.id ? "Copied" : "Copy link"}</button>{links?.[s.id] && <a href={links[s.id]} target="_blank" rel="noreferrer">Open</a>}</span></td></tr>); })}</tbody></table>
    </>
  );
}

function Invite({ brand, copy, copied }) {
  const [links, setLinks] = useState(null), [sure, setSure] = useState(false), { busy, wrong, run } = useDoing(), path = links?.[brand.id];
  useEffect(() => { ask("/invite").then(setLinks, () => setLinks({})); }, []);
  const make = () => run("make", async () => { setLinks(await ask("/invite", { brand: brand.id })); setSure(false); });
  const here = typeof location !== "undefined" && /^(localhost|127\.|\[::1\])/.test(location.hostname);
  return (
    <section className="invite">
      <div>
        <h2>Invite a shop</h2>
        <p>The shopkeeper opens this link on their phone. They photograph or describe their shop, and it becomes a drawn stall with {brand.name} on it. You approve each one before it speaks.</p>
        {path ? (
          <>
            <div className="row"><button className="go" onClick={() => copy("invite", path)}><Icon id={copied === "invite" ? "check" : "copy"} />{copied === "invite" ? "Copied" : "Copy invite link"}</button><a href={path} target="_blank" rel="noreferrer">Open it here</a></div>
            {here && <p className="hint">Right now this link and code only open on this computer. They will work on any phone once the site is online.</p>}
            {sure ? <div className="row"><p>The old link and any printed code will stop working.</p><button disabled={Boolean(busy)} onClick={make}>{busy ? "Making it" : "Make a new one"}</button><button className="quiet" onClick={() => setSure(false)}>Keep this one</button></div>
              : <button className="link" onClick={() => setSure(true)}>Make a new link</button>}
          </>
        ) : <button className="go" disabled={!links || Boolean(busy)} onClick={make}>{busy ? "Making it" : "Make an invite link"}</button>}
        <Wrong list={wrong} />
      </div>
      {path && <Code text={location.origin + path} label={`QR code that opens the ${brand.name} invite`} />}
    </section>
  );
}
function Code({ text, label }) {
  const qr = qrcode(0, "M");
  qr.addData(text); qr.make();
  const n = qr.getModuleCount(), dark = [];
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) if (qr.isDark(y, x)) dark.push(`M${x + 4} ${y + 4}h1v1h-1z`);
  return <svg className="qr" viewBox={`0 0 ${n + 8} ${n + 8}`} role="img" aria-label={label} shapeRendering="crispEdges"><path d={`M0 0h${n + 8}v${n + 8}H0z`} fill="#fff" /><path d={dark.join("")} fill="#17151c" /></svg>;
}

// Exactly what viewers would see and hear named, before the brand says yes.
function Joiner({ shop: s }) {
  const { data, brand, act } = useDesk(), [lang, setLang] = useState(s.lang), inside = useRef(null), { busy, wrong, run } = useDoing();
  const sells = data.stock.filter((x) => x.shop === s.id).map((x) => data.products.find((p) => p.id === x.product)?.name.en).filter(Boolean), area = data.areas.find((a) => a.id === s.area);
  const campaigns = data.campaigns.filter((c) => c.brand === brand.id && c.areas.includes(s.area)).map((c) => c.name);
  const say = (yes) => run(yes ? "yes" : "no", () => act("shop", { shop: s.id, yes }));
  return (
    <li>
      <Living inside={inside} look={s.look} keeper={s.keeper} sign={s.name[lang]} brand={brand.name} lang={lang} mood="gentle" product={null} />
      <div>
        <h3>{s.name.en}</h3>
        <Pick label="Language" options={Object.entries(LANGUAGES)} value={lang} onChange={setLang} />
        <dl className="facts"><div><dt>Name on the sign</dt><dd>{Object.entries(s.name).map(([l, n]) => <span key={l} lang={l}>{n}</span>)}</dd></div>
          <div><dt>Where</dt><dd>{area?.name.en}. {s.lat === null ? "No exact place given, so no distance is spoken." : "Exact place given."}</dd></div><div><dt>Hours</dt><dd>{hoursOf(s)}</dd></div><div><dt>Would sell</dt><dd>{sells.join(", ")}</dd></div>
          <div><dt>Joins</dt><dd>{campaigns.join(", ") || "No campaign covers this area yet, so it won’t be shown until one does."}</dd></div></dl>
        <p className="hint">After you approve, its lines are recorded and checked. It goes on air by itself when all of them pass.</p>
        <div className="row"><button className="go" disabled={Boolean(busy)} onClick={() => say(true)}>{busy === "yes" ? "Approving" : "Approve this shop"}</button><button disabled={Boolean(busy)} onClick={() => say(false)}>{busy === "no" ? "Turning down" : "Turn it down"}</button></div>
        <Wrong list={wrong} />
      </div>
    </li>
  );
}
function Progress({ shop: s }) {
  const { act, held } = useDesk(), { busy, wrong, run } = useDoing(), { ready, total, failed } = s.standing;
  return (
    <div className="getting"><p><b>{s.name.en}</b> {ready} of {total} lines recorded and checked{failed ? `, ${failed} did not pass` : ""}.</p><progress value={ready} max={total} aria-label={`${s.name.en}: lines ready`} />
      {failed > 0 && ready + failed === total && <button disabled={Boolean(busy)} onClick={() => run("again", () => act("again", { shop: s.id }))}>Record those again</button>}
      {held && <p className="note act">{held}</p>}<Wrong list={wrong} /></div>
  );
}
function Remove({ shop: s }) {
  const { act } = useDesk(), [sure, setSure] = useState(false), { busy, wrong, run } = useDoing();
  return <>{sure ? <span className="row"><button disabled={Boolean(busy)} onClick={() => run("no", () => act("shop", { shop: s.id, yes: false }))}>{busy ? "Removing" : "Yes, remove"}</button><button className="quiet" onClick={() => setSure(false)}>Keep</button></span> : <button className="link" onClick={() => setSure(true)}>Remove</button>}<Wrong list={wrong} /></>;
}
