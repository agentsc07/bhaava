"use client";
import { useEffect, useState } from "react";
import Code from "../poster/Code";
import { ask, useDesk } from "./Desk";
import { dressFor } from "../../lib/style.js";
import { Icon, Pick, Sky, Stage, Wrong, useDoing } from "./parts";
import { whyQuiet } from "./state";
import "./places.css";

const SHAPES = [["full", "Full"], ["card", "Card"], ["strip", "Strip"], ["sound", "Sound"]];
const post = async (sites) => { const got = await (await fetch("/api/sites", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sites }) })).json(); if (got.error) throw new Error(got.error); return got; };

// One launch, one link, every place it can run. `campaign` is { key, name, brand }.
export default function Places({ campaign }) {
  const { data, sample } = useDesk(), { key } = campaign, plan = data.campaigns.find((c) => c.key === key);
  const shops = data.shops.filter((s) => plan?.shops.includes(s.id) && s.state === "live" && !s.off), brand = data.brands.find((b) => b.id === campaign.brand)?.name ?? campaign.brand;
  const [home, setHome] = useState(""), [copied, setCopied] = useState(""), [trouble, setTrouble] = useState(""), [shape, setShape] = useState("card"), [shop, setShop] = useState(shops[0]?.id ?? ""), [canShare, setCanShare] = useState(false);
  useEffect(() => { setHome(location.origin); setCanShare(Boolean(navigator.share)); }, []);
  const c = encodeURIComponent(key), link = `${home}/s/${c}`, sound = `${home}/ask?c=${c}&site=sound&shape=sound`, poster = `/poster?c=${c}${shop ? `&shop=${encodeURIComponent(shop)}` : ""}`;
  const tag = `<script src="${home}/ad.js" data-campaign="${key}"${shape === "card" ? "" : ` data-shape="${shape}"`}></script>`;
  const quiet = plan && whyQuiet(plan, data);
  const copy = async (id, text) => { try { await navigator.clipboard.writeText(text); setCopied(id); setTrouble(""); } catch { setTrouble("The browser didn’t allow copying. Select the text and copy it by hand."); } };
  const Copy = ({ id, text, children }) => <button className="go" disabled={!home} onClick={() => copy(id, text)}><Icon id={copied === id ? "check" : "copy"} />{copied === id ? "Copied" : children}</button>;
  const said = "Can I ask you something?", share = () => navigator.share({ title: said, text: said, url: link }).catch(() => {});
  return (
    <section className="places" aria-label={`Where ${campaign.name} runs`}>
      <Wrong list={[trouble].filter(Boolean)} />
      {/^https?:\/\/(localhost|127\.)/.test(home) && <p className="note act">These links only open on this computer. They work everywhere once Bhaava is online.</p>}
      <ul>
        <li className="web">
          <h3>A website or app</h3><p>Paste this where the ad should be.</p>
          <Pick label="Shape" options={SHAPES} value={shape} onChange={setShape} />
          {quiet ? <div className="shown"><div className="resting"><Sky mood="opening"><Stage shop={shops[0] ?? data.shops[0]} {...dressFor(plan, shops[0])} lang="en" mood="opening" product={null} /></Sky></div><p role="status"><b>Not speaking right now.</b> {quiet} Then the live ad shows here.</p></div>
            : <div className="shown" data-shape={shape}><iframe key={shape} src={`/ask?c=${c}&site=web&shape=${shape}`} title={`${campaign.name}, ${shape}`} loading="lazy" allow="microphone; autoplay" /></div>}
          <pre tabIndex={0}><code>{home && tag}</code></pre>
          <div className="row"><Copy id="web" text={tag}>Copy code</Copy></div>
          {sample ? <p className="hint">In the real console you also choose which websites may run it.</p> : <Sites />}
        </li>
        <li>
          <h3>A link to share</h3><p>For WhatsApp, messages and bios.</p>
          <figure><img src={`/s/${c}/opengraph-image`} alt="The picture people see with the link: a lit stall in the evening, asking “Can I ask you something?”" width="1200" height="630" loading="lazy" /><figcaption>{said}<small>{home.replace(/^https?:\/\//, "")}</small></figcaption></figure>
          <output>{home && link}</output>
          <div className="row"><Copy id="link" text={link}>Copy link</Copy>{canShare && <button onClick={share}>Share</button>}<a className="button" href={`https://wa.me/?text=${encodeURIComponent(`${said} ${link}`)}`} target="_blank" rel="noreferrer">WhatsApp</a></div>
        </li>
        <li>
          <h3>A poster for the counter</h3><p>One A4 sheet. Customers scan it.</p>
          {shops.length > 0 && <label>Shop<select value={shop} onChange={(e) => setShop(e.target.value)}>{shops.map((s) => <option key={s.id} value={s.id}>{s.name.en}</option>)}</select></label>}
          <a className="sheetlet" href={poster} target="_blank" rel="noreferrer" aria-label="Open the poster"><iframe key={poster} src={`${poster}&small=1`} title="Poster" tabIndex={-1} loading="lazy" /></a>
          <div className="row"><a className="button go" href={poster} target="_blank" rel="noreferrer">Open to print</a></div>
        </li>
        <li>
          <h3>Sound only</h3><p>For audio apps, and for people who listen more than they look.</p>
          <div className="scancode">{home && <Code text={sound} label="QR code that opens the sound only ad" />}</div>
          <output>{home && sound}</output>
          <div className="row"><Copy id="sound" text={sound}>Copy link</Copy><a className="button" href={sound} target="_blank" rel="noreferrer">Listen</a></div>
        </li>
      </ul>
      <p className="hint">Every place is part of one launch{brand ? ` by ${brand}` : ""}. Pausing it stops them all.</p>
    </section>
  );
}

// The websites that may run any ad. Nothing shows up on a website that is not here.
function Sites() {
  const [list, setList] = useState(null), [next, setNext] = useState(""), { busy, wrong, run } = useDoing();
  useEffect(() => { fetch("/api/sites?list").then((r) => r.json()).then((got) => setList(got.sites ?? []), () => setList([])); }, []);
  const save = (sites) => run("save", async () => { const got = await post(sites); setList(got.sites); if (!got.wrong.length) setNext(""); return got; });
  return (
    <div className="sites">
      <h4>Websites allowed to run it</h4>
      {list && <ul>{list.map((s) => <li key={s}><span>{s === "localhost" ? "This computer" : s}</span><button className="link" disabled={Boolean(busy)} aria-label={`Remove ${s}`} onClick={() => save(list.filter((x) => x !== s))}>Remove</button></li>)}{!list.length && <li>None yet, so no website can run it.</li>}</ul>}
      <form onSubmit={(e) => { e.preventDefault(); if (next.trim()) save([...list, next]); }}><input value={next} aria-label="Add a website" placeholder="example.com" autoCapitalize="none" spellCheck={false} onChange={(e) => setNext(e.target.value)} /><button disabled={!list || Boolean(busy)}>Add</button></form>
      <Wrong list={wrong} />
      <p className="hint">This list is shared by every business here.</p>
    </div>
  );
}
