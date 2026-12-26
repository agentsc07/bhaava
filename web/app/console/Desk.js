"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./parts";

const Shared = createContext(null);
export const useDesk = () => useContext(Shared);
const PAGES = [["/console", "Templates"], ["/console/products", "Products"], ["/console/words", "Words"], ["/console/campaign", "Campaign"], ["/console/shops", "Shops"], ["/console/results", "Results"]];

export async function ask(path, sent) {
  const reply = await fetch(`/api/console${path}`, sent instanceof FormData ? { method: "POST", body: sent } : sent ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(sent) } : {}).catch(() => null);
  if (reply?.status === 401) location.assign("/console/enter");
  const got = await reply?.json().catch(() => null);
  if (!got) throw new Error("The server didn’t answer. Check your connection and try again.");
  if (got.error) throw new Error(got.error);
  return got;
}

export default function Desk({ children }) {
  const [data, setData] = useState(null), [brand, choose] = useState("chai-adda"), [trouble, setTrouble] = useState(""), [held, setHeld] = useState(null), [pausing, setPausing] = useState(false);
  const at = usePathname(), version = useRef(0);

  const load = useCallback(async () => {
    const mine = version.current;
    try { const got = await ask(""); if (mine === version.current) { setData(got); setTrouble(""); } } catch (error) { setTrouble(error.message); }
  }, []);
  // A change answers with the whole desk. A slower, older look at it must never overwrite that.
  const act = useCallback(async (what, sent = {}) => {
    version.current += 1;
    const { desk, ...done } = await ask("", { do: what, brand, ...sent });
    version.current += 1;
    setData(desk);
    return done;
  }, [brand]);
  useEffect(() => { load(); try { const kept = localStorage.getItem("andaaz-brand"); if (kept) choose(kept); } catch { /* private window */ } }, [load]);

  // Nothing records in the background: while someone is looking, this asks for the next few clips again and again.
  const waiting = data?.products.find((p) => p.brand === brand && p.state === "recording")?.id, joining = data?.shops.find((s) => s.brand === brand && s.standing.state === "recording" && s.standing.ready + s.standing.failed < s.standing.total)?.id;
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

  const pause = async () => { setPausing(true); try { await act("pause", { on: !data.paused }); } catch (error) { setTrouble(error.message); } setPausing(false); };
  const mine = data?.brands.find((b) => b.id === brand) ?? data?.brands[0];
  return (
    <div className="console" data-paused={data?.paused || undefined}>
      <a className="skip" href="#work">Skip to the page</a>
      <header className="bar">
        <p className="mark">Andaaz <span>console</span></p>
        <label className="brand"><span>Brand</span>
          <select value={mine?.id ?? brand} disabled={!data} onChange={(e) => { choose(e.target.value); try { localStorage.setItem("andaaz-brand", e.target.value); } catch { /* private window */ } }}>
            {(data?.brands ?? [{ id: brand, name: "Loading" }]).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </label>
        <button className="pause" onClick={pause} disabled={!data || pausing} aria-pressed={Boolean(data?.paused)}><Icon id={data?.paused ? "play" : "pause"} />{data?.paused ? "Resume ads" : "Pause all ads"}</button>
      </header>
      {data?.paused && <p className="stopped" role="status"><strong>All ads are paused.</strong> Nothing is playing on any site, for any brand, until you resume.</p>}
      <nav aria-label="Console">{PAGES.map(([href, name]) => <Link key={href} href={href} aria-current={at === href ? "page" : undefined}>{name}</Link>)}
        <p>Brands, shops and products here are invented.</p></nav>
      <main id="work">
        {trouble && <p className="note bad" role="alert"><Icon id="alert" />{trouble} <button className="link" onClick={load}>Try again</button></p>}
        {data ? <Shared.Provider value={{ data, brand: mine, products: data.products.filter((p) => p.brand === mine.id), shops: data.shops.filter((s) => s.state === "live" && (!s.brand || s.brand === mine.id)), act, load, held }}>{children}</Shared.Provider>
          : !trouble && <div className="wait" aria-label="Loading"><i /><i /><i /></div>}
      </main>
    </div>
  );
}
