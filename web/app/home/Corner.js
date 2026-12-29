"use client";
import { useEffect, useRef, useState } from "react";
import Stall from "../scene/Stall";
import { QUESTION, partOf } from "../scene/worlds";

export { Stall }; // the row of stalls on the page draws it in the browser too, from here
const EMPTY_MS = 2500; // an ad that ends this soon had nothing to show
const TURN_MS = 4500; // the sign stays long enough to be read before its letters turn to the next language
const TONGUES = Object.keys(QUESTION);
const HOST = { look: "tea", keeper: "apron", street: "platform", product: null };

// The stall between two talks. Its sign turns through every language we speak, and stands still with reduced motion.
function Resting({ shut, time }) {
  const [n, setN] = useState(0), lang = TONGUES[n];
  useEffect(() => {
    if (shut || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setN((was) => (was + 1) % TONGUES.length), TURN_MS);
    return () => clearInterval(timer);
  }, [shut]);
  return <Stall {...HOST} time={time} lang={lang} signText={QUESTION[lang]} doing="waiting" scene={shut ? "closed" : "opening"} />;
}

// The real ad, standing beside the name. When it closes, the stall stays and can be asked again. It is told the page's hour, so the two skies always agree.
export default function Corner({ hour }) {
  const [on, setOn] = useState(true), [runs, setRuns] = useState(0), [shut, setShut] = useState(false);
  const frame = useRef(null), since = useRef(0), time = partOf(hour);
  useEffect(() => {
    since.current = Date.now();
    const hear = (e) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow || e.data?.type !== "andaaz:end") return;
      setShut(Date.now() - since.current < EMPTY_MS); setOn(false);
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, []);
  const again = () => { since.current = Date.now(); setRuns(runs + 1); setOn(true); };
  return (
    <div className="corner"><div className="pane">
      {on ? <iframe key={runs} ref={frame} src={`/ask?site=music&turn=1&hour=${hour}&slot=${time === "night" ? "night" : "day"}`} title="A shopkeeper who asks how you are. You can answer." allow="microphone; autoplay; geolocation" />
        : <div className="stage"><Resting shut={shut} time={time} /><p className="rest">{shut ? "No shop is open right now." : "Come by any time."} <button onClick={again}>{shut ? "Try again" : "Ask me again"}</button></p></div>}
    </div></div>
  );
}
