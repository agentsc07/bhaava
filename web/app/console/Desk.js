"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NOTHING_SAVED, draftOf, rulesOf } from "../../lib/sample.js";
import { Icon, Wrong } from "./parts";
import "./places.css";

const Shared = createContext(null);
export const useDesk = () => useContext(Shared);
const PAGES = [["/console", "Create"], ["/console/shops", "Shops"], ["/console/results", "Results"]];
// The sample console at /try/console is this same desk. It reads through its own short list of calls, and what a visitor changes stays on their screen.
const sampling = () => typeof location !== "undefined" && location.pathname.startsWith("/try/");
const SAMPLE_CALLS = /^(\/hear|\/try|\/results\?.*)?$/;

export async function ask(path, sent) {
  const sample = sampling();
  if (sample && !SAMPLE_CALLS.test(path)) throw new Error(NOTHING_SAVED);
  const reply = await fetch(`/api${sample ? "/try" : ""}/console${path}`, sent instanceof FormData ? { method: "POST", body: sent } : sent ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(sent) } : {}).catch(() => null);
  if (reply?.status === 401 && !sample) location.assign("/console/enter");
  const got = await reply?.json().catch(() => null);
  if (!got) throw new Error("The server didn’t answer. Check your connection and try again.");
  if (got.error) throw new Error(got.error);
  return got;
}

export default function Desk({ children, sample = false }) {
  const [data, setData] = useState(null), [chosen, choose] = useState(""), [adding, setAdding] = useState(false), [trouble, setTrouble] = useState(""), [held, setHeld] = useState(null), [pausing, setPausing] = useState(false), [told, setTold] = useState(false), base = sample ? "/try" : "", drafts = useRef(0);
  const at = usePathname(), router = useRouter(), version = useRef(0), mine = data?.brands.find((b) => b.id === chosen) ?? data?.brands[0], brand = mine?.id ?? "";

  const load = useCallback(async () => {
    const mine = version.current;
    try { const got = await ask(""); if (mine === version.current) { setData(got); setTrouble(""); } } catch (error) { setTrouble(error.message); }
  }, []);
  // A change answers with the whole desk. A slower, older look at it must never overwrite that.
  const act = useCallback(async (what, sent = {}) => {
    if (sample) return pretend(what, sent);
    version.current += 1;
    const { desk, ...done } = await ask("", { do: what, brand, ...sent });
    version.current += 1;
    setData(desk);
    return done;
  }, [brand, sample, data]);
  // The sample console: a campaign can be started, answered and thrown away on this screen. Everything else says that nothing is saved.
  function pretend(what, sent) {
    if (what === "start") {
      const id = `try-${(drafts.current += 1)}`, day = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10), c = draftOf({ id, brand, goal: sent.goal, look: sent.look, day }, data);
      setData((was) => ({ ...was, campaigns: [...was.campaigns, c], rules: [...was.rules, ...rulesOf(c, was.products)] }));
      return { id, wrong: [] };
    }
    if (what === "campaign" && !Object.hasOwn(sent.campaign, "paused")) {
      setData((was) => ({ ...was, campaigns: was.campaigns.map((c) => (c.id === sent.campaign.id ? { ...c, ...sent.campaign } : c)) }));
      return { id: sent.campaign.id, wrong: [] };
    }
    if (what === "drop" && sent.campaign.startsWith("try-")) { setData((was) => ({ ...was, campaigns: was.campaigns.filter((c) => c.id !== sent.campaign), rules: was.rules.filter((r) => r.campaign !== sent.campaign) })); return { wrong: [] }; }
    throw new Error(NOTHING_SAVED);
  }
  useEffect(() => { load(); try { const kept = localStorage.getItem("andaaz-brand"); if (kept) choose(kept); } catch { /* private window */ } }, [load]);

  // Nothing records in the background: while someone is looking, this asks for the next few clips again and again.
  const waiting = !sample && data?.products.find((p) => p.brand === brand && p.state === "recording")?.id, joining = !sample && data?.shops.find((s) => s.brand === brand && s.standing.state === "recording" && s.standing.ready + s.standing.failed < s.standing.total)?.id;
  useEffect(() => {
    if (!waiting && !joining) return;
    let on = true;
    const look = setInterval(load, 1400);
    (async () => {
      while (on) {
        let stopped = null;
        try { stopped = (await ask("/work", waiting ? { product: waiting } : { shop: joining })).stopped; } catch (error) { stopped = error.message; }
        if (!on) return;
        setHeld(stopped); load();
        await new Promise((r) => setTimeout(r, stopped ? 20_000 : 400));
      }
    })();
    return () => { on = false; clearInterval(look); };
  }, [waiting, joining, load]);

  // On a phone the page names scroll sideways; keep the current one in view.
  useEffect(() => { document.querySelector(".console > nav [aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" }); }, [at]);

  const pause = async () => { if (sample) return setTold(true); setPausing(true); try { await act("pause", { on: !data.paused }); } catch (error) { setTrouble(error.message); } setPausing(false); };
  const pick = (id) => { choose(id); try { localStorage.setItem("andaaz-brand", id); } catch { /* private window */ } };
  const added = async (id) => { await load(); pick(id); setAdding(false); router.push("/console"); };
  return (
    <div className="console" data-sample={sample || undefined} data-paused={data?.paused || undefined}>
      <a className="skip" href="#work">Skip to the page</a>
      {sample && <p className="samplebar"><span><b>Sample console.</b> Look around, nothing is saved.</span><a href="/">Home</a><a href="/console/enter">Sign in</a></p>}
      <header className="bar">
        <p className="mark">Bhaava <span>console</span></p>
        <div className="brand">
          <label><span>Business</span>
            <select value={brand} disabled={!data} onChange={(e) => pick(e.target.value)}>{(data?.brands ?? [{ id: "", name: "Loading" }]).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
          <button className="new" aria-expanded={adding} aria-controls="newbusiness" disabled={!data} onClick={() => (sample ? setTold(true) : setAdding(!adding))}>New business</button>
        </div>
        <button className="pause small" onClick={pause} disabled={!data || pausing} aria-pressed={Boolean(data?.paused)}><Icon id={data?.paused ? "play" : "pause"} />{data?.paused ? "Resume ads" : "Pause all ads"}</button>
        {adding && <Business onDone={added} onClose={() => setAdding(false)} />}
      </header>
      {told && <p className="stopped nosave" role="status">{NOTHING_SAVED} <button className="link" onClick={() => setTold(false)}>Close</button></p>}
      {data?.paused && <p className="stopped" role="status"><strong>All ads are paused.</strong> Nothing is playing on any site, for any brand, until you resume.</p>}
      <nav aria-label="Console">{PAGES.map(([href, name]) => <Link key={href} href={base + href} aria-current={at === base + href ? "page" : undefined}>{name}</Link>)}
        <p>The businesses, shops and products that came with this demo are invented.</p></nav>
      <main id="work">
        {trouble && <p className="note bad" role="alert"><Icon id="alert" />{trouble} <button className="link" onClick={load}>Try again</button></p>}
        {mine ? <Shared.Provider value={{ data, brand: mine, products: data.products.filter((p) => p.brand === mine.id), shops: data.shops.filter((s) => s.state === "live" && (!s.brand || s.brand === mine.id)), act, load, held, sample, base }}>{children}</Shared.Provider>
          : !trouble && <div className="wait" aria-label="Loading"><i /><i /><i /></div>}
      </main>
    </div>
  );
}

function Business({ onDone, onClose }) {
  const [name, setName] = useState(""), [about, setAbout] = useState(""), [busy, setBusy] = useState(false), [wrong, setWrong] = useState([]);
  const make = async (event) => {
    event.preventDefault(); setBusy(true); setWrong([]);
    try { const got = await ask("/business", { name, about }); if (got.wrong.length) setWrong(got.wrong); else return await onDone(got.id); } catch (error) { setWrong([error.message]); }
    setBusy(false);
  };
  return (
    <form id="newbusiness" className="business" onSubmit={make} onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <label>Name<input value={name} autoFocus required maxLength={60} autoComplete="off" onChange={(e) => setName(e.target.value)} /></label>
      <label>What does it sell?<input value={about} required maxLength={200} autoComplete="off" placeholder="Fresh flowers near the station" onChange={(e) => setAbout(e.target.value)} /></label>
      <div className="row"><button className="go" disabled={busy}>{busy ? "Making it" : "Make it"}</button><button type="button" className="quiet" onClick={onClose}>Cancel</button></div>
      <Wrong list={wrong} />
    </form>
  );
}
