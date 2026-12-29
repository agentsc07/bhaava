// Cuts the quiet at the end of an mp3 clip. A frame of silence carries almost no sound data, so whole frames can be dropped without decoding anything.
const RATE = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
const BITS = { 3: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], 2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160] };
export function frames(mp3) {
  const out = [];
  let at = mp3.subarray(0, 3).toString("latin1") === "ID3" ? 10 + ((mp3[6] << 21) | (mp3[7] << 14) | (mp3[8] << 7) | mp3[9]) : 0;
  while (at + 40 < mp3.length) {
    const version = (mp3[at + 1] >> 3) & 3, rate = RATE[version]?.[(mp3[at + 2] >> 2) & 3], kbps = BITS[version === 3 ? 3 : 2][mp3[at + 2] >> 4];
    if (mp3[at] !== 0xff || (mp3[at + 1] & 0xe6) !== 0xe2 || !rate || !kbps) { at += 1; continue; }
    const size = Math.floor(((version === 3 ? 144 : 72) * kbps * 1000) / rate) + ((mp3[at + 2] >> 1) & 1), mono = mp3[at + 3] >> 6 === 3, side = at + 4 + (mp3[at + 1] & 1 ? 0 : 2);
    const bits = (from, count) => { let n = 0; for (let i = from; i < from + count; i++) n = (n << 1) | ((mp3[side + (i >> 3)] >> (7 - (i & 7))) & 1); return n; };
    // Where the first granule's length and loudness sit in the frame's side information.
    const first = version === 3 ? (mono ? 18 : 20) : mono ? 9 : 10;
    out.push({ at, size, ms: ((version === 3 ? 1152 : 576) / rate) * 1000, data: bits(first, 12), gain: bits(first + 21, 8) });
    at += size;
  }
  return out;
}
export function trim(mp3, keep = 2) {
  const all = frames(mp3), last = all.findLastIndex(({ data, gain }) => data > 0 && gain >= 125);
  const end = all[Math.min(all.length - 1, last + keep)];
  return last > 3 ? mp3.subarray(0, end.at + end.size) : mp3; // never trust a clip that looks silent all the way
}
