import { agree } from "../../../../lib/voices";
import { language, shopRoute, sound } from "../door";

export const maxDuration = 60;
export const POST = shopRoute(async (shop, request) => {
  const form = await request.formData();
  await agree(shop, await sound(form), { lang: language(form.get("lang")), own: form.get("own") === "yes", read: form.get("read") === "yes" });
}, { asks: true });
