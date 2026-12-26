"use client";
import { useEffect, useState } from "react";
import { ask, useDesk } from "./Desk";
import { Icon, Wrong } from "./parts";
import { LANGUAGES } from "./patterns";

export default function Shops() {
  const { data, products, brand } = useDesk(), [links, setLinks] = useState(null), [trouble, setTrouble] = useState(""), [copied, setCopied] = useState("");
  useEffect(() => { ask("/links").then(setLinks, (error) => setTrouble(error.message)); }, []);
  const copy = async (id) => { try { await navigator.clipboard.writeText(location.origin + links[id]); setCopied(id); setTrouble(""); } catch { setTrouble("The browser didn’t allow copying. Open the page and copy its address instead."); } };
  return (
    <>
      <div className="head"><div><h1>Shops</h1><p>Send each shopkeeper their private link. There they listen to their ad, lend their voice with consent, and can take the shop down at any time.</p></div></div>
      <p className="note"><Icon id="alert" /><span>Anyone with a shop’s link can change that shop’s voice and manner. Send it only to the shopkeeper.</span></p>
      <Wrong list={[trouble].filter(Boolean)} />
      <table className="shops"><thead><tr><th>Shop</th><th>Area and hours</th><th>Sells from {brand.name}</th><th>Voice</th><th>State</th><th>Private link</th></tr></thead>
        <tbody>{data.shops.map((s) => { const sold = products.filter((p) => p.shops.includes(s.id)); return (
          <tr key={s.id}><td data-label="Shop"><b>{s.name.en}</b><small>Speaks {LANGUAGES[s.lang]} first</small></td>
            <td data-label="Area and hours">{data.areas.find((a) => a.id === s.area)?.name.en}<small>{s.open} to {s.close}</small></td>
            <td data-label={`Sells from ${brand.name}`}>{sold.map((p) => p.name.en).join(", ") || "Nothing yet"}</td>
            <td data-label="Voice">{s.own ? "The shopkeeper’s own" : "Ready-made AI voice"}</td>
            <td data-label="State">{s.off ? <span className="state bad">Taken down</span> : <span className="state good">Open</span>}</td>
            <td data-label="Private link"><span className="row"><button disabled={!links} onClick={() => copy(s.id)}><Icon id={copied === s.id ? "check" : "copy"} />{copied === s.id ? "Copied" : "Copy link"}</button>{links && <a href={links[s.id]} target="_blank" rel="noreferrer">Open</a>}</span></td></tr>); })}</tbody></table>
    </>
  );
}
