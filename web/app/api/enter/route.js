import { COOKIE, opens, pass } from "../../access";
import { limiter } from "../limit";

const mayTry = limiter(10, Infinity); // ten guesses in ten minutes

export async function POST(request) {
  const sent = await request.formData().catch(() => new FormData()), to = sent.get("to") === "three" ? "/three" : "/demo";
  const go = (path, headers = {}) => new Response(null, { status: 303, headers: { location: path, ...headers } });
  if (!mayTry(request)) return go("/enter?wait=1");
  if (!opens(String(sent.get("password") ?? ""))) return go(`/enter?wrong=1${to === "/three" ? "&to=three" : ""}`);
  return go(to, { "set-cookie": `${COOKIE}=${pass()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=1209600${process.env.VERCEL ? "; Secure" : ""}` });
}
