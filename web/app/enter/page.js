import AskedWall from "../AskedWall";
import "./enter.css";

export default async function Enter({ searchParams }) {
  const { wrong, wait, to } = await searchParams;
  return (
    <main className="enter">
      <AskedWall />
      <form method="post" action="/api/enter">
        <h1>The stall isn’t open to everyone yet.</h1>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoFocus autoComplete="current-password" aria-describedby="note" />
        {to === "three" && <input type="hidden" name="to" value="three" />}
        <button>Come in</button>
        <p id="note" role="status">{wait ? "Too many tries. Wait ten minutes, then try again." : wrong ? "That password didn’t work. Check it and try again." : ""}</p>
      </form>
    </main>
  );
}
