import { headers } from "next/headers";
import { inviteFor } from "../../lib/join";
import Join from "./Join";
import { NO_KEY } from "./words";
import Shut from "../Shut";
import "./join.css";

// The link holds the brand's invite, so it is never passed on to another site.
export const metadata = { title: "Add your shop | Bhaava", description: "Your shop becomes a drawn stall in a brand’s ads.", referrer: "no-referrer", robots: { index: false, follow: false } };
// The page shrinks when the keyboard opens, so the sign stays in view while its name is typed.
export const viewport = { themeColor: "#1f2244", interactiveWidget: "resizes-content" };

export default async function Page({ searchParams }) {
  const { invite: key } = await searchParams, invite = await inviteFor(key);
  if (invite) return <Join secret={key} invite={invite} first={/\b(en|hi|te)\b/.exec((await headers()).get("accept-language") ?? "")?.[1] ?? "en"} />;
  return (
    <main className="join nokey">
      <Shut />
      <p className="onward"><a className="try" href="/try/shop">Try a sample shop</a><a className="home" href="/">Home</a></p>
      <h1 className="unseen">{NO_KEY.en[0]}</h1>
      {Object.entries(NO_KEY).map(([lang, [title, text]]) => <section key={lang} lang={lang}><h2>{title}</h2><p>{text}</p></section>)}
    </main>
  );
}
