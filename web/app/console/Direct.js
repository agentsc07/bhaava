"use client";
import { useState } from "react";
import { ask, useDesk } from "./Desk";
import { Icon, Wrong, useDoing } from "./parts";
import { LANGUAGES, MOODS } from "./patterns";

const IDEAS = ["Like sharing a secret", "Like calling out in a market", "Slow and warm, like a grandmother"];
const read = (kept) => { if (kept && typeof kept === "object") return kept; try { return JSON.parse(kept); } catch { return null; } }; // an object until it is saved
const about = (t) => [t.pace < 0.96 ? "slower" : t.pace > 1.05 ? "quicker" : "", t.loudness < 0.85 ? "softer" : t.loudness > 1.05 ? "louder" : "", t.pitch < -0.04 ? "deeper" : t.pitch > 0.04 ? "brighter" : "", t.tag === "<happy>" ? "smiling" : t.tag ? "with a sigh" : ""].filter(Boolean).join(", ") || "as it is";

// The owner says how. Three takes of the line on the stall come back, and one may be kept for this campaign.
export default function Direct({ c, put, seen, voice, stage }) {
  const { brand } = useDesk(), { busy, wrong, run, setWrong } = useDoing(), [text, setText] = useState(""), [takes, setTakes] = useState(null), kept = read(c.direction), { product, shop, mood, lang } = seen;
  const can = product && shop && product.shops.includes(shop.id) && product.lines.some((l) => l.kind === "offer" && l.lang === lang), usual = MOODS[mood] && (mood !== "comfort" || shop?.regular === product?.id) ? mood : "gentle";
  const clip = (settings) => async () => (await ask("/hear", { product: product.id, shop: shop.id, lang, mood: usual, settings })).id;
  const make = async (words) => {
    if (!words.trim()) return setWrong(["Say how it should sound."]);
    if (!can) return setWrong([`Write the ${LANGUAGES[lang]} words first, so there is something to say.`]);
    setText(words); voice.halt(); setTakes(null);
    await run("make", async () => {
      const got = await ask("/draft", { what: "direct", text: words }), done = [];
      // One after another, so a slow voice never fails all three.
      for (const { name, ...settings } of got.takes) done.push({ name, settings, id: await clip(settings)() });
      setTakes({ words, list: done });
    });
  };
  const play = (name, step) => (voice.now?.name === name ? voice.halt() : voice.say(name, [step], stage));
  const keep = (t) => put({ direction: t ? { say: takes.words, ...t.settings } : null });
  return (
    <section className="direct"><h3>Direct the voice</h3>
      {kept && <p className="todo calm"><span><b>{kept.say}</b> {about(kept)}</span>{can && <button onClick={() => play("kept", clip(kept))}><Icon id={voice.now?.name === "kept" ? "stop" : "play"} />{voice.now?.name === "kept" ? "Stop" : "Hear"}</button>}<button className="quiet" onClick={() => put({ direction: null })}>Go back to the usual way</button></p>}
      <form className="saying" onSubmit={(e) => { e.preventDefault(); make(text); }}><input aria-label="How should it sound?" maxLength={120} value={text} onChange={(e) => setText(e.target.value)} placeholder={IDEAS[0]} /><button className="go" disabled={Boolean(busy)}>{busy ? "Recording three" : "Record 3 takes"}</button></form>
      {!takes && !busy && <p className="samples">{IDEAS.map((i) => <button type="button" key={i} onClick={() => make(i)}>{i}</button>)}</p>}
      <Wrong list={wrong} />
      {busy && <div className="takes" aria-label="Recording"><i /><i /><i /></div>}
      {takes && <ol className="takes">{takes.list.map((t, i) => { const on = voice.now?.name === t.id, mine = kept && ["pace", "loudness", "pitch", "tag"].every((k) => kept[k] === t.settings[k]) && takes.words.startsWith(kept.say); return (
        <li key={t.id + i} data-kept={mine || undefined}><button className="hearit" onClick={() => play(t.id, t.id)} aria-label={`${on ? "Stop" : "Hear"} take ${i + 1}`}><Icon id={on ? "stop" : "play"} /></button><span><b>{t.name}</b><small>{about(t.settings)}</small></span><button aria-pressed={Boolean(mine)} onClick={() => keep(t)}>{mine ? "Kept" : "Keep"}</button></li>); })}</ol>}
    </section>
  );
}
