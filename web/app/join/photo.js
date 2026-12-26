// Makes the photo small before it leaves the phone. Drawing it again also drops everything hidden in the file, such as where it was taken.
const MOST = 1024;
export async function shrink(file) {
  const url = URL.createObjectURL(file), picture = new Image(), canvas = document.createElement("canvas");
  try {
    picture.src = url;
    await picture.decode();
    const k = Math.min(1, MOST / Math.max(picture.naturalWidth, picture.naturalHeight));
    canvas.width = Math.max(1, Math.round(picture.naturalWidth * k)); canvas.height = Math.max(1, Math.round(picture.naturalHeight * k));
    const pen = canvas.getContext("2d");
    pen.fillStyle = "#fff"; pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const small = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    if (small?.type !== "image/jpeg") throw new Error("no picture");
    return small;
  } catch { throw { code: "photo" }; } // a kind this browser can't draw, such as HEIC on Android
  finally { URL.revokeObjectURL(url); picture.removeAttribute("src"); canvas.width = canvas.height = 0; }
}
