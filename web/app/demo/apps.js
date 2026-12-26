import { Clip, Cover, Icon, Plinth, Wheel } from "./art";
import { APPS, clock } from "./content";

function Scrub({ s, item, label }) {
  return (
    <div className="scrub">
      <input type="range" min="0" max={item.length} step="1" value={Math.floor(s.t)} aria-label={label} aria-valuetext={`${clock(s.t)} of ${clock(item.length)}`}
        style={{ "--p": `${(s.t / item.length) * 100}%` }} onChange={(e) => s.seek(Number(e.target.value))} />
      <div className="times"><span>{clock(s.t)}</span><span>{clock(item.length)}</span></div>
    </div>
  );
}

function Play({ s, size }) {
  return <button className="play" data-play aria-label={s.on ? "Pause" : "Play"} onClick={s.toggle}><Icon name={s.on ? "pause" : "play"} size={size} /></button>;
}

function Like({ s, what }) {
  const liked = s.liked.includes(s.i);
  return <button className="round like" aria-pressed={liked} aria-label={`Like this ${what}`} onClick={s.like}><Icon name="heart" filled={liked} /></button>;
}

export function Music({ s, slot }) {
  const { name, items } = APPS.music, item = items[s.i];
  return (
    <div className="app music">
      <header><b className="brand">{name}</b><span>Evening bus playlist</span></header>
      <div className="art"><Cover i={s.i} /></div>
      <div className="now"><div><h2>{item.title}</h2><p>{item.by}</p></div><Like s={s} what="song" /></div>
      <Scrub s={s} item={item} label="Position in song" />
      <div className="controls">
        <button className="round" aria-label="Previous song" onClick={() => s.go(-1)}><Icon name="prev" size={30} /></button>
        <Play s={s} size={34} />
        <button className="round" aria-label="Next song" onClick={() => s.go(1)}><Icon name="next" size={30} /></button>
      </div>
      <ul className="queue" aria-label="Up next">
        {[1, 2].map((n) => {
          const k = (s.i + n) % items.length;
          return <li key={k}><button onClick={() => s.pick(k)}><Cover i={k} /><span><b>{items[k].title}</b><small>{items[k].by}</small></span><small>{clock(items[k].length)}</small></button></li>;
        })}
      </ul>
      {slot}
    </div>
  );
}

export function Story({ s, slot }) {
  const { name, title, items } = APPS.story, item = items[s.i];
  const at = Math.floor(s.t / 6) % item.lines.length;
  return (
    <div className="app story">
      <header><b className="brand">{name}</b><button className="speed" onClick={s.faster} aria-label={`Speed ${s.speed} times. Change speed`}>{s.speed}× speed</button></header>
      <h2>{title}</h2>
      <div className="lane" role="group" aria-label="Chapters">
        {items.map((c, k) => <button key={c.title} aria-pressed={k === s.i} aria-label={`Chapter ${k + 1}, ${c.title}`} onClick={() => s.pick(k)}><span>{k + 1}</span></button>)}
      </div>
      <p className="chapter">{item.title}</p>
      <div className="page"><div key={s.i}>{item.lines.map((line, k) => <p key={k} className={k === at ? "lit" : ""}>{line}</p>)}</div></div>
      <Scrub s={s} item={item} label="Position in chapter" />
      <div className="controls">
        <button className="jump" aria-label="Back 15 seconds" onClick={() => s.seek(Math.max(0, s.t - 15))}><Icon name="back" size={28} /><span>15 s</span></button>
        <Play s={s} size={30} />
        <button className="jump" aria-label="Forward 15 seconds" onClick={() => s.seek(Math.min(item.length - 1, s.t + 15))}><Icon name="ahead" size={28} /><span>15 s</span></button>
      </div>
      {slot}
    </div>
  );
}

export function Video({ s, slot }) {
  const { name, items } = APPS.video, item = items[s.i];
  return (
    <div className="app video">
      <header><b className="brand">{name}</b><span>{s.i + 1} of {items.length}</span></header>
      <div className="art">
        <Clip key={s.i} i={s.i} t={s.t} length={item.length} />
        <div className="turn">
          <button aria-label="Previous video" onClick={() => s.go(-1)}><Icon name="up" /></button>
          <button aria-label="Next video" onClick={() => s.go(1)}><Icon name="down" /></button>
        </div>
      </div>
      <Scrub s={s} item={item} label="Position in video" />
      <div className="now"><Play s={s} size={26} /><div><h2>{item.title}</h2><p>{item.by}</p></div><Like s={s} what="video" /></div>
      {slot}
    </div>
  );
}

export function News({ night, spot }) {
  const { match, more } = APPS.news;
  return (
    <div className="app news" role="region" aria-label="Khabar Chabutra" tabIndex={0}>
      <header>
        <b className="brand" lang="hi">खबर चबूतरा</b>
        <Plinth />
        <p><span>Khabar Chabutra</span><span>{night ? "Night edition" : "Day edition"}</span></p>
      </header>
      <article>
        <h2>{match.title}</h2>
        <p className="by">{match.by}</p>
        {match.lead.map((p) => <p key={p}>{p}</p>)}
        {spot}
        <table>
          <caption>Talab Trophy final. Kites won by 3 wickets, with one ball left.</caption>
          {match.card.map((side) => (
            <tbody key={side.team}>
              <tr className="side"><th scope="row">{side.team}<small>{side.overs}</small></th><td>{side.score}</td></tr>
              {side.rows.map(([who, did]) => <tr key={who}><th scope="row">{who}</th><td>{did}</td></tr>)}
            </tbody>
          ))}
        </table>
        {match.rest.map((p) => <p key={p}>{p}</p>)}
        <figure><Wheel /><figcaption>Keshri’s boundaries: four sixes (solid) and five fours (dashed). The heavy line is the last one.</figcaption></figure>
        <blockquote><p>“{match.quote}”</p><footer>{match.said}</footer></blockquote>
        <p>{match.last}</p>
      </article>
      <section>
        <h3>Also on the chabutra today</h3>
        {more.map((item) => <div key={item.title}><h4>{item.title}</h4><p>{item.text}</p></div>)}
      </section>
      <p className="made">Khabar Chabutra is an invented site. So are its teams, players, places and stories.</p>
    </div>
  );
}
