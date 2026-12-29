// Records from the microphone as the raw sound, then hands back a mono 16-bit WAV at 24,000 samples a second: what the voice copies are made from.
const RATE = 24_000;
const TAP = `registerProcessor("tap", class extends AudioWorkletProcessor { process([input]) { if (input[0]) this.port.postMessage(input[0].slice()); return true; } });`;

function wav(samples) {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2)), text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF"); view.setUint32(4, 36 + samples.length * 2, true); text(8, "WAVEfmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true); view.setUint32(28, RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, "data"); view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true));
  return new Blob([view], { type: "audio/wav" });
}
async function resample(parts, length, rate) {
  const offline = new OfflineAudioContext(1, Math.max(1, Math.round((length / rate) * RATE)), RATE), sound = offline.createBuffer(1, length, rate), source = offline.createBufferSource();
  let at = 0;
  for (const part of parts) { sound.copyToChannel(part, 0, at); at += part.length; }
  source.buffer = sound; source.connect(offline.destination); source.start();
  return (await offline.startRendering()).getChannelData(0);
}

// `onSound(seconds, level)` runs many times a second. Returns { stop, done }; done gives { blob, seconds, loud }.
export async function record(most, onSound) {
  const context = new AudioContext(); // made inside the tap, or iPhone keeps it silent
  let stream;
  try {
    // The phone's own clean-up flattens a voice, and Sarvam removes background noise anyway.
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const url = URL.createObjectURL(new Blob([TAP], { type: "text/javascript" }));
    await context.audioWorklet.addModule(url).finally(() => URL.revokeObjectURL(url));
    await context.resume();
  } catch (error) { stream?.getTracks().forEach((t) => t.stop()); context.close(); throw error; }
  const parts = [], tap = new AudioWorkletNode(context, "tap");
  let length = 0, energy = 0, finish, over = false;
  const done = new Promise((resolve, reject) => {
    finish = () => {
      if (over) return;
      over = true;
      stream.getTracks().forEach((t) => t.stop());
      const rate = context.sampleRate;
      context.close();
      if (!length) return reject(new Error("nothing recorded"));
      resample(parts, length, rate).then((samples) => resolve({ blob: wav(samples), seconds: samples.length / RATE, loud: Math.sqrt(energy / length) }), reject);
    };
  });
  tap.port.onmessage = ({ data }) => {
    if (over) return;
    const room = Math.max(0, Math.round(most * context.sampleRate) - length), part = data.length > room ? data.slice(0, room) : data;
    let sum = 0;
    for (const s of part) sum += s * s;
    parts.push(part); length += part.length; energy += sum;
    onSound(length / context.sampleRate, Math.min(1, Math.sqrt(sum / (part.length || 1)) * 6));
    if (length >= most * context.sampleRate) finish();
  };
  stream.getTracks()[0].onended = finish; // a phone call, or the microphone unplugged
  context.createMediaStreamSource(stream).connect(tap).connect(context.destination);
  return { stop: finish, done };
}

// Records one sentence and stops by itself once the person has gone quiet. Resolves to the WAV, or to null when nobody spoke.
// `onLevel` gets the loudness; `hold.stop` ends it early.
export async function listen(most, onLevel, hold = {}) {
  let floor = 1, spoke = 0, last = 0, before = 0, live = null, ended = false;
  hold.stop = () => { ended = true; live?.stop(); };
  live = await record(most, (seconds, level) => {
    onLevel(level);
    floor = Math.min(floor * 1.0005, Math.max(level, 0.004));
    if (level > Math.max(0.05, floor * 3)) { spoke += seconds - before; last = seconds; }
    before = seconds;
    if (spoke > 0.2 && seconds - last > 1.3) live?.stop();
  });
  if (ended) live.stop();
  const made = await live.done.catch(() => null);
  onLevel(0);
  return made && spoke > 0.12 ? made.blob : null;
}
