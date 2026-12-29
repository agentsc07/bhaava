"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Say, pause, words } from "../ad/parts";
import { createPlayer } from "../ad/sound";
import { SAMPLE } from "../../lib/street";
import { SIGN, UI } from "../ask/words";
import { MOODS, TONGUES, rupees, share, sold } from "../demo/account";
import { Music, News, Story, Video } from "../demo/apps";
import { APPS } from "../demo/content";
import Street from "../scene/Street";
import { WORLDS, partOf, worldVars } from "../scene/worlds";
import { PEOPLE } from "./people";
import { answer, ready } from "./real";

const SCREENS = { music: Music, story: Story, video: Video, news: News };
const READ_MS = { en: 330, hi: 330, te: 480, ta: 480, kn: 480 }, LEAST_MS = 1600, SLIDE_MS = 950; // long enough to read a line that has no recorded voice yet
const HOST = { place: "stall", view: "stall", signText: SIGN.en, lang: "en", scene: "opening", turning: "", thing: null, product: null, doing: "" };
// Four sites, and a different shop of the sample street asking on each. None of them is where the example replies end, so four different shops are seen.
export const GREETERS = { music: "chai-adda", story: "selvi", video: "taaza", news: "noor" };
const lookOf = ({ id, look, keeper, street, place = "stall" }) => ({ id, look, keeper, street, place });
const SITE = () => ({ ad: false, stall: HOST, beside: null, sliding: false, line: null, reply: null, how: null, state: "site" }); // state: site, asked, now, done
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const nothing = () => {};

const SKY = 208; // how far down the words may reach, on the 390 x 760 screen, before they touch the shop's sign
// A long line, such as one with a discount and its reason, is set smaller until it clears the sign.
function Words({ line, style, live }) {
  const box = useRef(null);
  useLayoutEffect(() => {
    const fit = () => { if (!box.current) return; let size = 1; do box.current.style.setProperty("--fit", size.toFixed(2)); while (box.current.offsetTop + box.current.offsetHeight > SKY && (size -= 0.04) > 0.5); };
    fit(); document.fonts?.ready.then(fit);
  }, [line, style]);
  return <div className="words" ref={box} aria-live={live ? "polite" : "off"}><p className="label" lang="en">Ad, AI voice</p>{line && <Say key={line} text={line} style={style} as="p" start={0} />}</div>;
}

// The sample site itself, as it stands when the ad break comes.
function Under({ site }) {
  const items = APPS[site].items, i = Math.max(0, items?.findIndex((item) => item.start) ?? 0), Screen = SCREENS[site];
  const s = { i, t: items?.[i].start ?? 0, on: true, liked: [], speed: 1, pick: nothing, go: nothing, seek: nothing, toggle: nothing, like: nothing, faster: nothing };
  return <div className="demo" data-app={site} inert><div className="under"><Screen s={s} slot={null} spot={null} night={false} /></div></div>;
}

export default function Wall({ fonts }) {
  const [panels, setPanels] = useState(() => PEOPLE.map(SITE));
  const [playing, setPlaying] = useState(false), [note, setNote] = useState("");
  const turn = useRef(0), player = useRef(null), row = useRef(null), active = useRef(0);
  useEffect(() => () => { turn.current += 1; player.current?.close(); player.current = null; }, []);

  const show = (i, change) => setPanels((all) => all.map((p, n) => (n === i ? { ...p, ...change, stall: { ...p.stall, ...change.stall } } : p)));
  const phone = (i) => row.current?.children[i];

  async function speak(i, line, src, lang) {
    show(i, { line });
    const began = performance.now(), heard = src && (await player.current.play(src));
    if (!heard) await pause(Math.max(LEAST_MS, words(line).length * READ_MS[lang]) - (performance.now() - began));
  }

  async function person(i, set, id) {
    const { site, replies } = PEOPLE[i], over = () => id !== turn.current;
    active.current = i;
    phone(i).scrollIntoView({ block: "nearest", inline: "center", behavior: still() ? "auto" : "smooth" });
    show(i, { state: "now", stall: { doing: "waiting" } });
    player.current.place("opening");
    await pause(500);
    let got, reply;
    for (reply of replies.filter((r) => replies.length === 1 || r.lang === "en" || set.opening[r.lang]?.clip)) {
      const letters = [...new Intl.Segmenter(reply.lang, { granularity: "grapheme" }).segment(reply.said)].map((s) => s.segment);
      for (let n = 2; !still() && n < letters.length; n += 2) { if (over()) return; show(i, { reply: { ...reply, said: letters.slice(0, n).join("") } }); await pause(38); }
      if (over()) return;
      show(i, { reply, stall: { doing: "thinking" } });
      [got] = await Promise.all([answer(set, site, reply.said, GREETERS[site]).catch(() => null), pause(700)]);
      if (over()) return;
      if (got?.result && !["again", "shelf"].includes(got.result)) break;
    }
    if (!got?.result) { show(i, { state: "done", stall: { doing: "" }, line: null, failed: true }); return pause(600); }
    const lang = got.lang ?? "en";
    show(i, { how: got.how, sold: got.product ? { name: got.product.name.en, price: got.product.price, was: got.product.was } : null });
    if (!got.shop) {
      // Nothing is sold: a loss, a wish to be left alone, or nothing that fits. The stall closes, or asks once more.
      const line = got.line ?? set.bye[lang];
      const closes = !["again", "shelf"].includes(got.result);
      player.current.place(closes ? "closed" : "opening");
      show(i, { line: null, stall: { doing: "", lang, signText: SIGN[lang], scene: closes ? "closed" : "opening" } });
      await pause(closes ? 1500 : 200);
      if (!over()) await speak(i, line.text, line.clip && `/api/clip/${line.clip}`, lang);
    } else {
      const { shop, mood } = got, to = { lang, scene: mood, ...lookOf(shop), signText: shop.name[lang], brand: shop.brand, doing: "", thing: got.thing ?? null };
      player.current.place(mood);
      // Along the street to the shop that has it, with its name and distance on screen.
      const line = [shop.name[lang], typeof got.how?.metres === "number" && UI[lang].away(got.how.metres)].filter(Boolean).join(", ");
      show(i, { line, stall: { doing: "" }, beside: to }); await pause(60); if (over()) return;
      show(i, { sliding: true });
      const [live] = await Promise.all([got.live, pause(still() ? 450 : SLIDE_MS).then(() => over() || show(i, { stall: to, beside: null, sliding: false }))]);
      if (over()) return;
      if (got.thing) player.current.thing(got.thing);
      // The line written for this reply first. If it has no voice, the shop's recorded one.
      if (live) show(i, { line: live.text });
      const heard = live && (await player.current.play(`/api/say?t=${live.token}`));
      if (over()) return;
      if (!heard && got.react) await speak(i, got.react.text, got.react.clip && `/api/clip/${got.react.clip}`, lang);
      if (over()) return;
      await pause(200);
      const p = got.product;
      if (p) show(i, { stall: { view: "counter", doing: "offering", product: { icon: p.icon, name: p.name[lang], price: p.price, was: p.was, reason: p.reason, lines: [p.detail[lang], shop.name[lang]] } } });
      if (!over() && got.line) await speak(i, got.line.text, got.line.clip && `/api/clip/${got.line.clip}`, lang);
    }
    if (over()) return;
    show(i, { state: "done", stall: { view: "stall", doing: "" } });
    player.current.place("none");
    await pause(700);
  }

  async function start() {
    const id = ++turn.current;
    (player.current ??= createPlayer(() => phone(active.current)?.querySelector(".stall"))).wake();
    setNote(""); setPlaying(true); setPanels(PEOPLE.map(SITE));
    const sets = await Promise.all(PEOPLE.map((p) => ready(p.site)));
    if (id !== turn.current) return;
    if (sets.some((s) => !s)) { setPlaying(false); return setNote("No shop is open right now, or the ads are paused, so there is no ad break."); }
    await pause(400);
    // The ad break opens on all four at once.
    active.current = 0;
    for (const [i, set] of sets.entries()) { if (id !== turn.current) return; show(i, { ad: true, state: "asked", line: set.opening.en.text, stall: { ...lookOf(set.shops.find((s) => s.id === GREETERS[PEOPLE[i].site]) ?? set.shops[i % set.shops.length]), time: partOf(new Date().getHours()), rain: Boolean(set.weather?.[SAMPLE]?.rain) } }); await pause(still() ? 0 : 140); }
    await speak(0, sets[0].opening.en.text, sets[0].opening.en.clip && `/api/clip/${sets[0].opening.en.clip}`, "en");
    for (const i of PEOPLE.keys()) { if (id !== turn.current) return; await person(i, sets[i], id); }
    if (id === turn.current) setPlaying(false);
  }
  function stop() {
    turn.current += 1;
    player.current?.stop(); player.current?.place("none");
    setPanels((all) => all.map((p, n) => (p.state === "done" ? p : SITE())));
    setPlaying(false);
  }

  return (
    <main className={`four ${fonts}`} data-one={panels.some((p) => p.state === "now")}>
      <header>
        <div><a href="/">Bhaava</a><h1>Four people are asked how they are.</h1></div>
        <button onClick={playing ? stop : start}>{playing ? "Stop" : "One ad break, four people"}</button>
      </header>
      <div className="row" ref={row} role="group" aria-label="Four phones" tabIndex={-1}>
        {PEOPLE.map(({ site }, i) => {
          const p = panels[i], { how, reply, stall } = p, world = [p.beside?.scene, stall.scene].find((s) => Object.hasOwn(WORLDS, s ?? "")) ?? "opening";
          return (
            <section key={site} className="world" style={worldVars(world, stall.time)} data-world={world} data-state={p.state} aria-label={APPS[site].name}>
              <div className="phone"><div className="canvas">
                <Under site={site} />
                {p.ad && (
                  <div className="stage" lang={stall.lang} data-lang={stall.lang}>
                    <Street from={stall} to={p.beside ? { ...stall, ...p.beside } : undefined} sliding={p.sliding} />
                    <Words line={p.line} live={p.state === "now"} style={stall.scene === "closed" ? "comfort" : MOODS[stall.scene] ? stall.scene : ""} />
                    {reply && <p className="reply" lang={reply.lang}>{reply.said}</p>}
                  </div>
                )}
              </div></div>
              <div className="told">
                {p.failed ? <p className="got">No answer this time. Please play it again.</p> : how ? (
                  <>
                    <p className="said">{reply.means ?? reply.said}<small>{TONGUES[how.lang]}</small></p>
                    <p className="got" data-sold={sold(how)}>{p.sold ? <>{p.sold.name}, {rupees(p.sold.price)}{p.sold.was > p.sold.price && <s>{rupees(p.sold.was)}</s>}</> : sold(how) ? rupees(how.price) : "Nothing sold"}</p>
                    <p className="because">{["leave", "danger"].includes(how.mood) ? "" : `${MOODS[how.mood]}, ${share(how.sure)} sure. `}{how.why}</p>
                  </>
                ) : <p className="where"><b>{APPS[site].name}</b>{APPS[site].kind}</p>}
              </div>
            </section>
          );
        })}
      </div>
      <footer><p role="status">{note || "The four replies are examples we typed. The choosing and the voices are real. The sites, shops and prices are invented."}</p><nav><a href="/demo">Answer it yourself</a></nav></footer>
    </main>
  );
}
