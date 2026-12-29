// The sound under the voice: rain, a quiet street, and a few plucked notes. All made here, so there are no files or licences.
const MIX = {
  opening: { street: 1, music: 0.7, bpm: 76, often: 0.4 },
  rain: { rain: 1 },
  gentle: { rain: 1, street: 0.25, music: 0.8, bpm: 58, often: 0.45, low: true },
  cheerful: { street: 1, music: 1, bpm: 112, often: 0.75, taps: true },
  straight: { street: 0.2 },
  comfort: { rain: 0.7, street: 0.15, music: 0.7, bpm: 50, often: 0.4, low: true },
  closed: { rain: 1 },
  none: {},
};
const LOUD = { rain: 0.04, street: 0.08, music: 0.75 };
const UNDER_VOICE = { rain: 0.8, street: 0.55, music: 0.5 };
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16]; // raga Bhupali: five notes that never clash
const ROOT = 293.66;

export function createBed(context, out) {
  const noise = context.createBuffer(1, context.sampleRate * 3, context.sampleRate), data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const bus = Object.fromEntries(Object.keys(LOUD).map((name) => {
    const gain = context.createGain();
    gain.gain.value = 0;
    gain.connect(out);
    return [name, gain];
  }));
  const hiss = (cutoff, into) => {
    const source = context.createBufferSource(), soft = context.createBiquadFilter();
    source.buffer = noise; source.loop = true; soft.type = "lowpass"; soft.frequency.value = cutoff;
    source.connect(soft).connect(into);
    source.start();
  };
  hiss(1100, bus.rain);
  hiss(420, bus.street);

  // A short tail, so the notes sit in the street and not on top of it.
  const room = context.createConvolver(), tail = context.createBuffer(2, context.sampleRate * 1.6, context.sampleRate), wet = context.createGain();
  for (const side of [0, 1]) { const d = tail.getChannelData(side); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
  room.buffer = tail; wet.gain.value = 0.35;
  room.connect(wet).connect(bus.music);

  function ring(freq, at, loud, long, shape, to = freq) {
    const tone = context.createOscillator(), shut = context.createGain();
    tone.type = shape;
    tone.frequency.setValueAtTime(freq, at);
    if (to !== freq) tone.frequency.exponentialRampToValueAtTime(to, at + 0.07);
    shut.gain.setValueAtTime(0.0001, at);
    shut.gain.exponentialRampToValueAtTime(loud, at + 0.008);
    shut.gain.exponentialRampToValueAtTime(0.0001, at + long);
    tone.connect(shut);
    shut.connect(bus.music); shut.connect(room);
    tone.start(at); tone.stop(at + long + 0.05);
  }

  let mix = MIX.none, speaking = false, next = 0, beat = 0, step = 3;
  function write() {
    if (!mix.music) return;
    if (next < context.currentTime) next = context.currentTime + 0.05;
    for (const gap = 30 / mix.bpm; next < context.currentTime + 0.5; next += gap, beat += 1) {
      const root = mix.low ? ROOT / 2 : ROOT;
      if (beat % 8 === 0) ring(ROOT / 2, next, 0.16, 2.6, "triangle");
      if (beat % 8 === 4) ring((ROOT / 2) * 1.5, next, 0.09, 2.2, "triangle");
      if (Math.random() < mix.often) {
        step = Math.max(0, Math.min(SCALE.length - 1, step + Math.floor(Math.random() * 5) - 2));
        ring(root * 2 ** (SCALE[step] / 12), next, 0.13, mix.low ? 1.8 : 1.1, "triangle");
      }
      if (mix.taps && beat % 2 === 0) ring(beat % 4 ? 190 : 120, next, 0.2, 0.16, "sine", beat % 4 ? 140 : 62);
    }
  }
  const timer = setInterval(write, 150);
  function level() {
    for (const [name, gain] of Object.entries(bus)) gain.gain.setTargetAtTime((mix[name] ?? 0) * LOUD[name] * (speaking ? UNDER_VOICE[name] : 1), context.currentTime, speaking ? 0.12 : 0.5);
  }
  return {
    place(name) { mix = MIX[name]; level(); write(); },
    speak(on) { speaking = on; level(); },
    close() { clearInterval(timer); },
  };
}
