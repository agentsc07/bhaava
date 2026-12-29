import { hearProduct, newProduct } from "../../../../lib/spoken";
import { json, language, shopRoute, sound } from "../door";

export const maxDuration = 60;
// A recording or a sentence comes back as a filled form. The form itself, once read by the shopkeeper, becomes a draft for the brand.
export const POST = shopRoute(async (shop, request) => {
  if ((request.headers.get("content-type") ?? "").startsWith("application/json")) { const sent = await json(request); return newProduct(shop.id, sent, language(sent.lang)); }
  const form = await request.formData(), audio = await sound(form);
  return hearProduct({ audio: audio.length > 4000 ? audio : null, text: form.get("text") });
}, { asks: true, quick: true });
