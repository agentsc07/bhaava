// Straight-line distance, used on the server from an area's centre and in the browser from the viewer. No location is ever sent.
export function straight(a, b) {
  const rad = Math.PI / 180, h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12_742_000 * Math.asin(Math.sqrt(h));
}
export const metres = (a, b) => Math.max(100, Math.round(straight(a, b) / 100) * 100); // to the nearest 100, as it is spoken
