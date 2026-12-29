"use client";
import { useEffect, useState } from "react";
import { ask, useDesk } from "./Desk";
import { Icon, Wrong, useDoing } from "./parts";
import { LANGUAGES } from "./patterns";

const NEXT = { price: "Confirm its price", words: "Write its words", approval: "Hear and approve its words", shops: "Choose a shop that sells it" };
export default function Check({ c, selling, go, flush, tryIt, faults, edit }) {
  const { act, data, held } = useDesk(), { busy, wrong, run } = useDoing(), [recording, setRecording] = useState(false);
  const mine = data.recordings.filter((r) => !r.own && selling.some((p) => r.ref === p.id || r.ref.startsWith(`${p.id}:`)) && c.shops.includes(r.shop) && c.langs.includes(r.lang)), ready = mine.filter((r) => r.status === "ready").length, failed = mine.filter((r) => r.status === "failed").length, waiting = mine.length - ready - failed;
  const able = selling.some((p) => !NEXT[p.state]), blocked = Object.keys(faults).length > 0;
  const launch = async () => { await flush(); const done = await run("launch", () => act("launch", { campaign: c.id })); if (done?.id) setRecording(true); };
  const { stopped } = useRecorder(recording && c.launched ? selling.filter((p) => !NEXT[p.state]) : [], waiting > 0);
  return (
    <section className="check">
      <h1>{c.launched ? c.name : "Ready?"}</h1>
      <ul className="ready">{selling.map((p) => {
        const todo = NEXT[p.state], on = p.live.filter((l) => c.langs.includes(l));
        return <li key={p.id} data-ok={!todo || undefined}><Icon id={todo ? "alert" : "check"} /><span><b>{p.name.en}</b><small>{todo ? "Waits until you do this" : p.drafts ? `${p.drafts} ${p.drafts === 1 ? "language is" : "languages are"} still a draft` : c.launched ? (on.length ? `On air in ${on.map((l) => LANGUAGES[l]).join(", ")}` : "Being recorded") : "Words approved"}</small></span>{(todo || p.drafts > 0) && <button className="quiet" onClick={() => go(p.state === "price" || p.state === "shops" ? "what" : "sound")}>{todo ?? "Approve them"}</button>}</li>;
      })}</ul>
      {!selling.length && <p className="fault">Nothing to sell yet. <button className="link" onClick={() => go("what")}>Choose something</button></p>}
      {!c.launched ? <p className="big"><button className="go launch" disabled={!able || blocked || Boolean(busy)} onClick={launch}>{busy ? "Launching" : "Launch"}</button>{!able && selling.length > 0 && <span className="hint">One thing has to be ready first.</span>}{blocked && <span className="hint">An answer still needs you.</span>}</p>
        : <>{mine.length > 0 && ready < mine.length && <div className="taping"><p role="status"><b className="num">{ready} of {mine.length}</b> recordings ready{failed ? `, ${failed} heard wrong` : ""}</p><progress max={mine.length} value={ready} aria-label="Recordings ready" />
          {!recording && waiting > 0 && <button onClick={() => setRecording(true)}>Record the rest</button>}{(stopped || held) && <p className="fault">{stopped || held}</p>}
          {failed > 0 && <button className="quiet" disabled={Boolean(busy)} onClick={() => run("again", async () => { for (const p of selling) await act("retry", { product: p.id }); setRecording(true); })}>Record those again</button>}</div>}
          <p className="row"><button onClick={() => run("pause", () => act("campaign", { campaign: { id: c.id, paused: !c.paused } }))} disabled={Boolean(busy)}><Icon id={c.paused ? "play" : "pause"} />{c.paused ? "Resume" : "Pause"}</button></p></>}
      <Wrong list={wrong} />
      <button className="quiet back" onClick={edit}>Change something</button>
      {tryIt}
    </section>
  );
}
// Records what is waiting while this page is open, a few clips at a time, one product after another.
function useRecorder(products, more) {
  const { load } = useDesk(), [stopped, setStopped] = useState(""), ids = products.map((p) => p.id).join();
  useEffect(() => {
    if (!ids || !more) return;
    let on = true;
    (async () => {
      while (on) for (const product of ids.split(",")) {
        if (!on) return;
        let why = null;
        try { why = (await ask("/work", { product })).stopped; } catch (error) { why = error.message; }
        if (!on) return;
        setStopped(why ?? ""); await load();
        await new Promise((r) => setTimeout(r, why ? 20_000 : 500));
      }
    })();
    return () => { on = false; };
  }, [ids, more, load]);
  return { stopped };
}
