import { tell } from "../../../../lib/spoken";
import { language, shopRoute, sound } from "../door";

export const maxDuration = 60;
// What the shopkeeper said, or typed, becomes one change to read back. A recording is dropped as soon as it has been heard.
export const POST = shopRoute(async (shop, request) => {
  const form = await request.formData(), audio = await sound(form), get = (key) => String(form.get(key) ?? "");
  return tell(shop.id, { audio: audio.length > 4000 ? audio : null, text: get("text"), lang: language(get("lang")), before: get("before").slice(0, 400), token: get("token") || undefined });
}, { asks: true, quick: true });
