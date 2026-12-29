// One voice at a time. Clips are decoded whole, which plays the same way in every browser, and the loudness lights the stall's lamp.
let context, meter, source, turn = 0;
export function wake() {
  if (!context) { context = new AudioContext(); meter = context.createAnalyser(); meter.fftSize = 512; meter.connect(context.destination); }
  if (context.state !== "running") context.resume();
}
export function stop() { turn += 1; try { source?.stop(); } catch { /* it had already ended */ } source = null; }

// Resolves true at the end, false if something else started first. Throws a plain message if the clip is missing.
export async function play(id, stall) {
  stop();
  const mine = turn, reply = await fetch(`/api${location.pathname.startsWith("/try/") ? "/try" : ""}/console/clip/${id}`);
  if (!reply.ok) throw new Error((await reply.json().catch(() => ({}))).error ?? "That recording didn’t load. Try again.");
  const buffer = await context.decodeAudioData(await reply.arrayBuffer());
  if (mine !== turn) return false;
  return new Promise((resolve) => {
    const samples = new Uint8Array(meter.fftSize), here = context.createBufferSource();
    let frame;
    (function glow() {
      meter.getByteTimeDomainData(samples);
      let sum = 0;
      for (const s of samples) sum += ((s - 128) / 128) ** 2;
      stall?.style.setProperty("--level", Math.min(1, Math.sqrt(sum / samples.length) * 5).toFixed(2));
      frame = requestAnimationFrame(glow);
    })();
    here.buffer = buffer; here.connect(meter); source = here;
    here.onended = () => { cancelAnimationFrame(frame); stall?.style.setProperty("--level", "0"); resolve(mine === turn); };
    here.start();
  });
}
