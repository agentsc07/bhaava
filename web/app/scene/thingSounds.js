// A tiny sound for each thing, made from five recipes. Nothing here lasts 1.2 s or peaks above 0.12.
const LOUDEST = 0.11;

function envelope(context, out, at, length, gain, attack = 0.008) {
  const level = context.createGain();
  level.gain.setValueAtTime(0.0001, at);
  level.gain.linearRampToValueAtTime(gain * LOUDEST, at + attack);
  level.gain.exponentialRampToValueAtTime(0.0001, at + length);
  level.connect(out);
  return level;
}
function tone(context, out, at, { from, to = from, length = 0.2, gain = 1, type = "sine", attack }) {
  const wave = context.createOscillator();
  wave.type = type;
  wave.frequency.setValueAtTime(from, at);
  wave.frequency.exponentialRampToValueAtTime(to, at + length);
  wave.connect(envelope(context, out, at, length, gain, attack));
  wave.start(at); wave.stop(at + length);
}
function hiss(context, out, at, { pitch = 1200, length = 0.1, gain = 1, attack }) {
  const samples = context.createBuffer(1, Math.ceil(context.sampleRate * length), context.sampleRate), data = samples.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource(), filter = context.createBiquadFilter();
  source.buffer = samples; filter.type = "bandpass"; filter.frequency.value = pitch; filter.Q.value = 0.9;
  source.connect(filter).connect(envelope(context, out, at, length, gain * 1.6, attack)); // the filter takes some of the level away
  source.start(at);
}

const RECIPES = {
  // notes one after another: [pitch, ...]
  notes: (c, out, at, { pitches, step = 0.1, length = 0.3, gain = 0.8, type = "triangle" }) => pitches.forEach((from, i) => tone(c, out, at + i * step, { from, length, gain: gain * (step < length ? 0.6 : 1), type })),
  // something set down
  thump: (c, out, at, { pitch = 150, gain = 0.8 }) => { tone(c, out, at + 0.18, { from: pitch, to: pitch * 0.5, length: 0.16, gain: gain * 0.7 }); hiss(c, out, at + 0.18, { pitch: pitch * 6, length: 0.05, gain: gain * 0.3 }); },
  // brushes, wheels on track, clicks
  ticks: (c, out, at, { times, pitch = 1800, length = 0.05, gain = 0.9 }) => times.forEach((t) => hiss(c, out, at + t, { pitch, length, gain })),
  // air, wind, engines
  sweep: (c, out, at, { pitch = 500, length = 1, gain = 0.8 }) => hiss(c, out, at, { pitch, length, gain, attack: length * 0.4 }),
  // a voice or a horn that slides
  slide: (c, out, at, { calls, type = "triangle", gain = 0.8 }) => calls.forEach(([t, from, to, length]) => tone(c, out, at + t, { from, to, length, gain, type, attack: 0.03 })),
};
const drop = (pitch, gain) => ["thump", { pitch, gain }];
const SOUNDS = {
  train: [["ticks", { times: [0, 0.12, 0.42, 0.54, 0.84, 0.96], pitch: 420, length: 0.09 }]],
  bus: [["sweep", { pitch: 260, length: 1 }], ["slide", { calls: [[0.3, 311, 308, 0.22]], gain: 0.25 }]],
  auto: [["slide", { calls: [[0, 440, 430, 0.12], [0.18, 440, 430, 0.2]], gain: 0.5 }]],
  traffic: [["slide", { calls: [[0, 370, 368, 0.16], [0.3, 494, 490, 0.12], [0.5, 415, 410, 0.26]], gain: 0.45 }]],
  bicycle: [["notes", { pitches: [2093, 2637, 2093, 2637], step: 0.09, length: 0.28, gain: 0.5, type: "sine" }]],
  suitcase: [drop(130)],
  umbrella: [["sweep", { pitch: 900, length: 0.35 }], drop(190, 0.4)],
  sun: [["notes", { pitches: [523, 659, 784], step: 0.16, length: 0.6, gain: 0.55, type: "sine" }]],
  fan: [["sweep", { pitch: 380, length: 1.1 }]],
  blanket: [["sweep", { pitch: 700, length: 0.45, gain: 0.6 }]],
  crackers: [["ticks", { times: [0.1, 0.32, 0.38, 0.6, 0.66, 0.74], pitch: 2200, length: 0.09 }]],
  "birthday-cap": [["notes", { pitches: [523, 523, 587, 523], step: 0.17, length: 0.28 }]],
  balloons: [["slide", { calls: [[0, 420, 760, 0.25], [0.3, 520, 900, 0.25]], gain: 0.4, type: "sine" }]],
  trophy: [["notes", { pitches: [523, 659, 784, 1047], step: 0.11, length: 0.4 }]],
  medal: [["notes", { pitches: [784, 1175], step: 0.12, length: 0.5, type: "sine" }]],
  "cricket-bat": [["ticks", { times: [0.15], pitch: 950, length: 0.07 }], drop(240, 0.6)],
  football: [["thump", { pitch: 120, gain: 0.9 }], ["slide", { calls: [[0.5, 110, 60, 0.1], [0.72, 105, 60, 0.08]], gain: 0.5, type: "sine" }]],
  books: [drop(170), ["ticks", { times: [0.42, 0.52], pitch: 2600, gain: 0.4 }]],
  pencil: [["ticks", { times: [0, 0.11, 0.2, 0.33, 0.42], pitch: 3200, length: 0.08, gain: 0.6 }]],
  laptop: [["ticks", { times: [0, 0.09, 0.21, 0.28, 0.4, 0.47], pitch: 2000, length: 0.03 }]],
  phone: [["notes", { pitches: [880, 1109], step: 0.13, length: 0.24, type: "sine" }]],
  headphones: [["notes", { pitches: [330, 392, 494, 392], step: 0.14, length: 0.3, type: "sine" }]],
  guitar: [["notes", { pitches: [196, 247, 294, 392, 494], step: 0.05, length: 0.8, gain: 0.55 }]],
  film: [["ticks", { times: [0.2, 0.22], pitch: 1300, length: 0.06 }]],
  dog: [["slide", { calls: [[0, 380, 190, 0.12], [0.26, 400, 200, 0.13]], gain: 0.8 }]],
  cat: [["slide", { calls: [[0, 520, 760, 0.18], [0.18, 760, 440, 0.34]], gain: 0.4 }]],
  kite: [["sweep", { pitch: 1100, length: 1, gain: 0.7 }]],
  flowers: [["notes", { pitches: [1047, 1319, 1568], step: 0.1, length: 0.35, gain: 0.45, type: "sine" }]],
  clock: [["ticks", { times: [0, 0.3, 0.6, 0.9], pitch: 2400, length: 0.03 }]],
  moon: [["notes", { pitches: [659, 494], step: 0.3, length: 0.7, gain: 0.45, type: "sine" }]],
  broom: [["sweep", { pitch: 2400, length: 0.35, gain: 0.7 }], ["ticks", { times: [0.5], pitch: 2400, length: 0.3, gain: 0.5 }]],
  dumbbell: [drop(95, 1), ["notes", { pitches: [1320], length: 0.25, gain: 0.2, type: "sine" }]],
};

// `context` is an AudioContext the viewer's tap has already woken. `out` is where the sound goes, such as context.destination.
export function playThing(context, out, id) {
  const at = context.currentTime + 0.02;
  for (const [recipe, settings] of SOUNDS[id] ?? []) RECIPES[recipe](context, out, at, settings);
}
