// Hears one reply. Opens the microphone, waits up to 7 seconds for someone to speak, and closes it once they have stopped.
// Besides the recording it gives one word for how loud and fast they spoke: soft, normal or quick. That word is only ever used for volume and pace.
const TICK_MS = 50, WAIT_MS = 7000, END_MS = 900, MOST_MS = 10_000;
export function energyOf(levels) {
  const loud = levels.filter((l) => l > 0), mean = loud.reduce((a, b) => a + b, 0) / (loud.length || 1);
  if (loud.length < 8) return "normal";
  // Rises and falls of loudness stand in for syllables.
  let beats = 0;
  for (let i = 2; i < levels.length - 2; i += 1) if (levels[i] > 0 && levels[i] >= levels[i - 1] && levels[i] > levels[i + 1] && levels[i] > Math.min(levels[i - 2], levels[i + 2]) * 1.25) beats += 1;
  const pace = beats / ((loud.length * TICK_MS) / 1000);
  return mean < 0.035 ? "soft" : pace > 4.6 && mean > 0.05 ? "quick" : "normal";
}
export async function listen({ onOpen, onLevel }) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const context = new AudioContext(), meter = context.createAnalyser();
  context.resume();
  context.createMediaStreamSource(stream).connect(meter);
  const samples = new Uint8Array(meter.fftSize), chunks = [], levels = [], recorder = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
  let floor = 1, spoke = 0, quiet = 0, dropped = false;
  recorder.ondataavailable = (event) => chunks.push(event.data);
  return new Promise((resolve) => {
    const started = Date.now(), stop = (drop = false) => { dropped ||= drop; if (recorder.state === "recording") recorder.stop(); };
    const watch = setInterval(() => {
      meter.getByteTimeDomainData(samples);
      let sum = 0;
      for (const s of samples) sum += ((s - 128) / 128) ** 2;
      const loud = Math.sqrt(sum / samples.length), talking = loud > Math.max(0.018, floor * 3), gone = Date.now() - started;
      floor = Math.min(floor, Math.max(loud, 0.004));
      onLevel?.(talking ? Math.min(1, loud * 6) : 0);
      if (talking) { spoke += 1; quiet = 0; } else quiet += 1;
      if (spoke) levels.push(talking ? loud : 0);
      if (spoke < 4 ? gone > WAIT_MS : quiet * TICK_MS >= END_MS || gone > MOST_MS) stop();
    }, TICK_MS);
    recorder.onstop = () => {
      clearInterval(watch);
      stream.getTracks().forEach((track) => track.stop());
      context.close();
      onLevel?.(0);
      resolve(dropped || spoke < 4 ? null : { audio: new Blob(chunks, { type: recorder.mimeType }), energy: energyOf(levels) });
    };
    recorder.start();
    onOpen(() => stop(true));
  });
}
