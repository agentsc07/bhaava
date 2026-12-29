import "../../enter/enter.css";

export const metadata = { title: "Sign in to the Bhaava console" };

export default async function Enter({ searchParams }) {
  const { wrong, wait, unset } = await searchParams;
  return (
    <main className="enter">
      <form method="post" action="/api/console/enter">
        <h1>Sign in to the brand console</h1>
        <label htmlFor="password">Console password</label>
        <input id="password" name="password" type="password" required autoFocus autoComplete="current-password" aria-describedby="note" />
        <button>Sign in</button>
        <p id="note" role="status">{unset ? "This site needs its CONSOLE_PASSWORD setting before the console can open." : wait ? "Too many tries. Wait ten minutes, then try again." : wrong ? "That password didn’t work. Check it and try again." : ""}</p>
        <p className="or"><a href="/try/console">Look around the sample console</a></p>
      </form>
    </main>
  );
}
