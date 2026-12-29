import { confirm, tapped } from "../../../../lib/spoken";
import { json, language, shopRoute } from "../door";

export const maxDuration = 60;
// A tapped yes carries the sealed change that was read back. A button on a plain screen sends the change itself, which is checked the same way.
export const POST = shopRoute(async (shop, request) => {
  const { token, change, lang } = await json(request);
  return token ? confirm(shop.id, token, ["en", "hi", "te", "ta", "kn"].includes(lang) ? lang : "en") : tapped(shop.id, change, language(lang));
}, { quick: true });
