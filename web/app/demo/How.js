import { useEffect, useState } from "react";
import { MOODS, REASON, TONES, TONGUES, far, ruleName, rupees, share, sky, sold } from "./account";

const STEPS = { start: "Ready", question: "Asking", listening: "Listening", thinking: "Thinking", ask: "Asking first", react: "Answering", offer: "Offer made", yes: "They said yes", closed: "Closed", care: "Help is shown" };
const Bar = ({ of }) => <i className="bar" aria-hidden="true" style={{ "--of": of }} />;

// The shop's own slip: every line is printed from the start, and the values are filled in together when the reply lands.
function Line({ label, children }) {
  return <div className="line"><dt>{label}</dt><dd>{children && <span className="ink">{children}</span>}</dd></div>;
}

// A reply in another language, with its meaning in English under it.
function useMeaning(how) {
  const [found, setFound] = useState(null), text = how?.heard, lang = how?.lang;
  useEffect(() => {
    setFound(null);
    if (!text || !lang || lang === "en") return;
    const stop = new AbortController();
    fetch("/api/meaning", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, lang }), signal: stop.signal }).then((r) => r.json()).then(({ meaning }) => setFound(meaning && meaning.toLowerCase() !== text.toLowerCase() ? meaning : null)).catch(() => {});
    return () => stop.abort();
  }, [text, lang]);
  return found;
}

export default function How({ how, step, run }) {
  const [open, setOpen] = useState(false), offered = sold(how), kind = how?.mood === "comfort" && !offered, asked = kind && (step === "offer" || step === "yes"); // a low day: kind first, and the shop's usual only after they say yes to hearing it
  const meaning = useMeaning(how), now = step ? STEPS[step] : null, none = how && !offered;
  const short = !how ? now ?? "Answer the ad and watch" : offered ? `${MOODS[how.mood] ?? how.mood}. ${how.top[0]?.name ?? "The shop’s usual"}, ${rupees(how.price)}` : kind ? "Low. Kind first." : "Nothing was sold.";
  return (
    <aside className="how" data-open={open} data-none={Boolean(none)} aria-label="How it chose">
      <button className="tab" aria-expanded={open} aria-controls="slip" onClick={() => setOpen(!open)}><b>How it chose</b><span>{short}</span><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m6 15 6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
      <div className="slip" id="slip">
        <header><h2>How it chose</h2><p data-step={step ?? ""}>{now ?? "Waiting"}</p></header>
        <dl key={run} aria-live="polite">
          <Line label="Heard">{how?.heard && <><q lang={how.lang}>{how.heard}</q>{meaning && <em className="meaning">In English: {meaning}</em>}</>}</Line>
          <Line label="Mood">{how && <><strong>{MOODS[how.mood] ?? how.mood}</strong><Bar of={how.sure} /><em>{share(how.sure)} sure</em></>}</Line>
          <Line label="Reason">{how && (REASON[how.reason] ?? "None given")}</Line>
          {none ? (
            <div className="none"><strong>{asked ? "It asked first" : kind ? "Nothing sold yet" : "Nothing sold"}</strong><p>{asked ? "They said yes, so it named the shop’s usual thing." : how.why}</p></div>
          ) : (
            <>
              <Line label="Best fits">{how && (how.top.length ? <ol>{how.top.slice(0, 3).map((t) => <li key={t.id}><span>{t.name}</span><Bar of={t.score} /><em>{share(t.score)}</em></li>)}</ol> : "Nothing stood out")}</Line>
              <Line label="Shop">{how?.shop && <><b>{how.shop}</b><em>{how.metres === null ? "open now" : `open, ${far(how.metres)}`}</em></>}</Line>
              <Line label="Price">{offered && <><strong>{rupees(how.price)}</strong>{how.was > how.price && <s>{rupees(how.was)}</s>}<em>{ruleName(how.rule)}</em></>}</Line>
            </>
          )}
          <Line label="Voice">{how && <>{TONGUES[how.lang] ?? how.lang}{TONES[how.mood] && `, ${TONES[how.mood]}`}{how.voice && <em>{how.voice}</em>}</>}</Line>
          <Line label="Weather">{how && sky(how.weather)}</Line>
          <Line label="Time taken">{typeof how?.ms === "number" && <><strong>{how.ms.toLocaleString("en-IN")}</strong> ms</>}</Line>
        </dl>
        <p className="foot">{how ? "Real values from this reply. Mood never touches the price." : "Answer the ad. Each line fills in with what it really used."}</p>
      </div>
    </aside>
  );
}
