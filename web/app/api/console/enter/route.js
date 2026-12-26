import { CONSOLE_COOKIE, consolePass, opensConsole } from "../../../access";
import { take, visitor } from "../../../../lib/meter.js";

export async function POST(request) {
  const sent = await request.formData().catch(() => new FormData());
  const go = (path, headers = {}) => new Response(null, { status: 303, headers: { location: path, ...headers } });
  if (!process.env.CONSOLE_PASSWORD) return go(process.env.VERCEL ? "/console/enter?unset=1" : "/console");
  if (!(await take("login", 1, visitor(request)))) return go("/console/enter?wait=1");
  if (!opensConsole(String(sent.get("password") ?? ""))) return go("/console/enter?wrong=1");
  return go("/console", { "set-cookie": `${CONSOLE_COOKIE}=${consolePass()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${process.env.VERCEL ? "; Secure" : ""}` });
}
