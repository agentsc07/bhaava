import { inviteFor } from "../../../lib/join";
import { take, visitor } from "../../../lib/meter";

const SAY = { key: 401, agree: 400, photo: 415, large: 413, notShop: 422, unclear: 422, name: 422, fields: 422, full: 429, limit: 429, busy: 429, slow: 504 };
export const say = (code, more) => Response.json({ code, ...more }, { status: SAY[code] ?? 502 });

// The invite travels in a header, so it stays out of request logs. It opens nothing but this brand's join form.
export const joinRoute = (handle, most) => async (request) => {
  try {
    const size = Number(request.headers.get("content-length"));
    if (!size || size > most) return say("large");
    const invite = await inviteFor(request.headers.get("x-invite"));
    if (!invite) return say("key");
    if (!(await take("visitor", 1, visitor(request)))) return say("busy");
    return Response.json(await handle(invite, request), { headers: { "cache-control": "no-store" } });
  } catch (error) {
    if (error.code in SAY) return say(error.code, error.fields && { fields: error.fields });
    console.error("join:", error.message);
    return say(error.status === 429 ? "busy" : error.name === "TimeoutError" ? "slow" : "sorry");
  }
};
