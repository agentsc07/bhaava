"use client";
import { useEffect, useRef, useState } from "react";
import { clock } from "../../lib/plain.js";
import { lastHour } from "../../lib/rules.js";
import { ask, useDesk } from "./Desk";
import { Icon, Pick, Say, soundForm, useDoing } from "./parts";
import { LANGUAGES, MOODS } from "./patterns";
import { sellsIn } from "./state";

const SAMPLES = ["So tired, don’t feel like cooking", "I got the job!", "बारिश में फँस गए", "చాలా ఆకలిగా ఉంది", "My grandmother passed away"];
const WEATHER = [["", "Clear"], ["rain", "Rain"], ["hot", "Hot"], ["cold", "Cold"]], WHO = [["first", "First time"], ["regular", "Regular"]];
const STOPS = { danger: "It shows where to get help. Nothing is sold.", leave: "It says a kind word and stops. Nothing is sold.", unsure: "It offers nothing.", quiet: "It is not on air then.", comfort: "It is kind first, and asks before offering anything." };
const middle = ([from, to]) => { const m = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3)), a = m(from), b = m(to), at = (a + ((b - a + 1440) % 1440 || 1440) / 2) % 1440; return `${String(Math.floor(at / 60)).padStart(2, "0")}:00`; };

// One customer at a time, through the same choice the live ad makes. Nothing is spent and nothing is kept.
export default function Try({ c, onAnswer, onHear, playing, go, flush }) {
  const { data, brand, shops, sample } = useDesk(), { busy, wrong, run, setWrong } = useDoing(), [said, setSaid] = useState(""), [time, setTime] = useState(() => middle(c.hours)), [weather, setWeather] = useState(""), [who, setWho] = useState("first"), [area, setArea] = useState(() => c.areas.find((a) => shops.some((s) => s.area === a && c.shops.includes(s.id) && sellsIn(c, data.products).some((p) => p.shops.includes(s.id)))) ?? c.areas[0]), [got, setGot] = useState(null), box = useRef(null);
  const here = c.areas.includes(area) ? area : c.areas[0];
  const send = async (words = said) => {
    if (!words.trim()) return setWrong(["Write or say what a customer says."]);
    onAnswer({ asking: true, weather });
    await flush();
    const answer = await run("try", () => ask("/try", { campaign: c.id, brand: brand.id, said: words, time, weather, who, area: here, ...(sample && { draft: c }) }));
    setGot(answer && { ...answer, said: words }); onAnswer(answer && { ...answer, weather });
  };
  const speak = async (blob) => { const heard = await run("hear", () => ask("/try", soundForm(blob))); if (heard?.said) { setSaid(heard.said); send(heard.said); } };
  // The stall answers first; then the reasons come into view too.
  useEffect(() => {
    if (!got || !box.current) return;
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", front = box.current.closest(".front"), stall = front?.querySelector(".stage");
    // Beside the questions the stall stays in place and the answer slides up to it.
    if (front && getComputedStyle(front).overflowY === "auto") front.scrollBy({ top: box.current.getBoundingClientRect().top - stall.getBoundingClientRect().bottom - 66, behavior });
    else box.current.scrollIntoView({ block: "nearest", behavior });
  }, [got]);
  const shop = got?.shop && data.shops.find((s) => s.id === got.shop), product = got?.product && data.products.find((p) => p.id === got.product);
  const closing = shops.find((s) => c.shops.includes(s.id) && s.area === here && s.close !== "24:00"), soon = closing && Array.from({ length: 48 }, (_, i) => `${String(i >> 1).padStart(2, "0")}:${i % 2 ? "30" : "00"}`).find((t) => lastHour(closing, t));
  return (
    <section className="try" aria-labelledby="try-title"><h2 id="try-title">Try a customer</h2>
      <form onSubmit={(e) => { e.preventDefault(); send(); }}>
        <div className="saying"><input aria-label="What the customer says" value={said} maxLength={400} onChange={(e) => setSaid(e.target.value)} placeholder="How’s your day been?" /><Say onSound={speak} busy={busy === "hear"} label="Say it" /><button className="go" disabled={Boolean(busy)}>{busy === "try" ? "Choosing" : "Try"}</button></div>
      {wrong.length > 0 && <p className="fault" role="alert">{wrong[0]}</p>}
      <div className="got" ref={box} role="status" data-busy={busy === "try" || undefined}>{got && (product ? <>
        <p className="pick"><b>{product.name.en}</b> {got.was && <s>₹{got.was}</s>} <b className="num">₹{got.price}</b><span>at {shop.name.en}{got.next ? `, sent from ${data.shops.find((s) => s.id === got.next)?.name.en}` : ""}</span></p>
        {got.words && <p className="spoken" lang={got.lang}>{got.words}</p>}
        <dl><div><dt>Heard as</dt><dd>{MOODS[got.mood] ?? "Unclear"}, {Math.round(got.sure * 100)}% sure</dd></div><div><dt>Speaks</dt><dd>{LANGUAGES[got.lang]}, {got.voice === "own" ? "the shopkeeper’s own voice" : "a ready-made voice"}</dd></div><div><dt>Offer</dt><dd>{got.rule ? got.rule.name : "None applies"}</dd></div></dl>
        <p className="because">{got.result === "comfort" ? STOPS.comfort : got.why}</p>
        {got.top.length > 1 && <ul className="close" aria-label="What it compared">{got.top.map((t) => <li key={t.id}><span>{t.name}</span><i aria-hidden="true"><b style={{ width: `${Math.round(t.score * 100)}%` }} /></i><span className="num">{Math.round(t.score * 100)}%</span></li>)}</ul>}
        <p className="row">{onHear && <button type="button" onClick={onHear}><Icon id={playing ? "stop" : "play"} />{playing ? "Stop" : "Hear it"}</button>}{!got.recorded && <span className="state act">Not recorded yet</span>}{!got.approved && <button type="button" className="quiet" onClick={() => go("sound")}>Approve its words</button>}</p>
      </> : <><p className="pick"><b>{STOPS[got.result]}</b></p>{got.why && got.result !== "danger" && got.result !== "leave" && <p className="because">{got.why}</p>}{got.result === "quiet" && <p className="hint">You tried {clock(time)}.</p>}</>)}</div>
        <p className="samples">{SAMPLES.map((s) => <button type="button" key={s} disabled={Boolean(busy)} onClick={() => { setSaid(s); send(s); }}>{s}</button>)}</p>
        <div className="moment"><label className="when">At<input type="time" value={time} onChange={(e) => e.target.value && setTime(e.target.value)} /></label>{soon && <button type="button" className="quiet" onClick={() => setTime(soon)}>Last hour</button>}
          <Pick label="Weather" options={WEATHER} value={weather} onChange={setWeather} /><Pick label="Customer" options={WHO} value={who} onChange={setWho} />
          {c.areas.length > 1 && <label className="when">Near<select value={here} onChange={(e) => setArea(e.target.value)}>{data.areas.filter((a) => c.areas.includes(a.id)).map((a) => <option key={a.id} value={a.id}>{a.name.en.split(",")[0]}</option>)}</select></label>}</div>
      </form>
    </section>
  );
}
