import qrcode from "qrcode-generator";

// Drawn as one shape, so it prints sharp at any size.
export default function Code({ text, label }) {
  const qr = qrcode(0, "M");
  qr.addData(text); qr.make();
  const n = qr.getModuleCount(), dark = [];
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) if (qr.isDark(y, x)) dark.push(`M${x + 4} ${y + 4}h1v1h-1z`);
  return <svg className="qr" viewBox={`0 0 ${n + 8} ${n + 8}`} role="img" aria-label={label} shapeRendering="crispEdges"><path d={`M0 0h${n + 8}v${n + 8}H0z`} fill="#fff" /><path d={dark.join("")} fill="#17151c" /></svg>;
}
