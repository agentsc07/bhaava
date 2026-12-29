import { QUESTION } from "./scene/worlds";

// Our own question as wall texture, always in every script we speak. It stands behind whatever holds it, which needs `isolation:isolate`.
export default function AskedWall() {
  return <div className="asked-wall" aria-hidden="true">{Object.entries(QUESTION).map(([lang, words]) => <i key={lang} lang={lang}>{words}</i>)}</div>;
}
