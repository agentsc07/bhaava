import { consoleDoor } from "../../../access";
import { take, visitor } from "../../../../lib/meter.js";
import { snapshot } from "../../../../lib/recorder.js";
import { body } from "../desk";
import { heardIn, isSound } from "../heard";
import { attempt, saidIn } from "./attempt.js";

export const maxDuration = 30;
const no = (error, status) => Response.json({ error }, { status });

// What the ad would say to one customer. The same code as the live ad: it costs the campaign nothing and keeps nothing.
export async function POST(request) {
  if ((await consoleDoor(request)) !== "open") return no("Sign in to the console first.", 401);
  // The first step of a spoken try: sound in, words out. The page then asks with the words, so a person can see what was heard.
  if (isSound(request)) {
    try { const said = await heardIn(request); return said ? Response.json({ said }) : no("Nothing was heard. Try again, a little closer.", 422); }
    catch (error) { console.error("try:", error.message); return no("The microphone sound couldn’t be read. Type it instead.", 502); }
  }
  const sent = await body(request), said = saidIn(sent);
  if (!said) return no("Write what a customer says.", 400);
  if (!(await take("visitor", 1, `try ${visitor(request)}`))) return no("That is a lot of tries at once. Wait a few minutes.", 429);
  const real = await snapshot({ drafts: true }), c = real.campaigns.find((x) => x.id === sent.campaign && x.brand === sent.brand);
  return c ? attempt(sent, said, real, c) : no("Open a campaign first.", 404);
}
