import { lookAt } from "../../../../lib/join";
import { joinRoute } from "../door";

export const maxDuration = 30;
const stop = (code) => { throw Object.assign(new Error(code), { code }); };
const bytes = async (file) => Buffer.from(await file.arrayBuffer());
// A photo is held only while it is being read. It is never written to a disk, a database or a log.
export const POST = joinRoute(async (invite, request) => {
  const form = await request.formData().catch(() => stop("sorry")), photo = form.get("photo"), audio = form.get("audio"), lang = String(form.get("lang"));
  if (photo instanceof Blob) {
    if (form.get("agreed") !== "yes") stop("agree");
    const picture = await bytes(photo);
    if (picture.length < 1000 || picture.readUInt16BE(0) !== 0xffd8) stop("photo");
    return lookAt({ photo: picture });
  }
  if (audio instanceof Blob) { const sound = await bytes(audio); return sound.length > 4000 ? lookAt({ audio: sound, lang }) : stop("unclear"); }
  return lookAt({ text: String(form.get("text") ?? "").slice(0, 400), lang });
}, 3_500_000);
