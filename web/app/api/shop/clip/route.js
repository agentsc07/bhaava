import { addVoice } from "../../../../lib/voices";
import { language, shopRoute, sound } from "../door";

export const maxDuration = 60;
export const POST = shopRoute(async (shop, request) => {
  const form = await request.formData();
  await addVoice(shop, form.get("mood"), await sound(form), language(form.get("lang")));
}, { asks: true });
