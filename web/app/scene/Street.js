// The street between two stalls, in one continuous shot. Keep it mounted in place of <Stall>, and change its props:
//
//   <Street from={{ id: "a", ...stallA }} />                                            just stall a
//   <Street from={{ id: "a", ...stallA }} to={{ id: "b", ...stallB }} />                b waits off screen, already drawn
//   <Street from={...a} to={...b} sliding onSettled={() => settleOn(b)} />              900 ms along the street to b
//   <Street from={{ id: "b", ...stallB }} />                                            settled
//
// `from` and `to` are the Stall's own props plus an `id` (the shop's). The id is what lets b stay the same element when it
// becomes `from`, so nothing is drawn again and nothing jumps. Give b no product until it has settled: then it lands there.
// The sky stands still, as it would, and a tree between the stalls passes by. With reduced motion it is one cross-fade.
import { useEffect, useRef } from "react";
import Stall from "./Stall";
import { LIGHT, lightOf } from "./Backdrop";

const SAFETY_MS = 2000; // a page in the background may never report the end of an animation

// Rooted halfway between the two stalls, tall enough to hide where one street meets the next. It stands in the same light as they do.
const Tree = ({ p }) => (
  <svg className="between" viewBox="-44 0 180 844" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <g transform="translate(46 712) scale(1.9) translate(-46 -712)">
      <path d="M39 712c3-60 2-120 0-190h13c-2 70-3 130 2 190z" fill={p.bark} /><path d="M44 560c-14-20-30-28-40-50M46 540c10-20 26-28 38-52" stroke={p.bark} strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M-34 480c-16-26 4-52 26-50-4-34 34-52 54-34 20-20 58-4 54 32 24-2 40 26 22 50 10 26-18 44-38 32-14 18-44 18-56 2-18 14-48 8-50-10-14 0-20-12-12-22z" fill={p.leaf} /><path d="M-20 462c-4-18 10-28 24-24 2-22 26-32 42-20" stroke={p.leaf2} strokeWidth="6" strokeLinecap="round" fill="none" />
    </g>
  </svg>
);

export default function Street({ from, to = null, sliding = false, onSettled }) {
  const moving = Boolean(to && sliding), settle = useRef(onSettled), done = useRef(false);
  settle.current = onSettled;
  const finish = () => { if (!done.current) { done.current = true; settle.current?.(); } };
  useEffect(() => {
    if (!moving) return;
    done.current = false;
    const timer = setTimeout(finish, SAFETY_MS);
    return () => clearTimeout(timer);
  }, [moving, to?.id]);
  return (
    <div className="passing" data-moving={moving || undefined}>
      {[from, to].filter(Boolean).map(({ id, ...stall }, i) => (
        <div key={id ?? i} className="plot" data-side={i ? "to" : "from"} data-beside={to ? "" : undefined} aria-hidden={i ? "true" : undefined}
          onAnimationEnd={i ? (event) => event.target === event.currentTarget && finish() : undefined}>
          <Stall {...stall} />
        </div>
      ))}
      {to && <div key="tree" className="gap"><Tree p={LIGHT[lightOf(from.scene, from.time)]} /></div>}
    </div>
  );
}
