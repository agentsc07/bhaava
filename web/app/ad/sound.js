// Safari, and every browser on iPhone, never says a streamed clip has ended, so there we load it whole first.
const WHOLE = typeof navigator !== "undefined" && /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg\//.test(navigator.userAgent);
const LONGEST_MS = 15000; // no clip may hold up the ad for longer than this
const LIVE_START_MS = 2500; // a live line that has not started by now gives way to an approved one

// One player for the whole ad. The loudness of the playing clip drives the lamp and steam through --level.
export function createPlayer(getStall) {
  const context = new AudioContext();
  const voice = new Audio();
  const meter = context.createAnalyser();
  meter.fftSize = 512;
  context.createMediaElementSource(voice).connect(meter).connect(context.destination);

  // Soft rain: filtered noise, made here so there is no file to load.
  const noise = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const drops = context.createBufferSource(), soft = context.createBiquadFilter(), rain = context.createGain();
  drops.buffer = noise; drops.loop = true; soft.type = "lowpass"; soft.frequency.value = 1100; rain.gain.value = 0;
  drops.connect(soft).connect(rain).connect(context.destination);
  drops.start();

  const samples = new Uint8Array(meter.fftSize);
  let frame = 0, finish = null, limit = 0;
  function glow() {
    meter.getByteTimeDomainData(samples);
    let sum = 0;
    for (const s of samples) sum += ((s - 128) / 128) ** 2;
    getStall()?.style.setProperty("--level", Math.min(1, Math.sqrt(sum / samples.length) * 5).toFixed(2));
    frame = requestAnimationFrame(glow);
  }
  function stop() {
    clearTimeout(limit);
    voice.pause();
    cancelAnimationFrame(frame);
    getStall()?.style.setProperty("--level", "0");
    finish?.(false); finish = null;
  }
  return {
    wake: () => context.resume(),
    stop,
    // Resolves true when the clip ends, false if it was stopped or could not play. The words are on screen either way.
    play(source) {
      stop();
      return new Promise((resolve) => {
        finish = resolve;
        voice.onended = () => { if (finish === resolve) { finish = null; stop(); resolve(true); } };
        voice.onerror = () => finish === resolve && stop();
        const live = source.startsWith("/api/"), giveUp = () => finish === resolve && stop();
        limit = setTimeout(giveUp, live ? LIVE_START_MS : LONGEST_MS);
        const begin = (src) => {
          if (finish !== resolve) return;
          voice.src = src;
          voice.play().then(() => { if (finish === resolve) { clearTimeout(limit); limit = setTimeout(giveUp, LONGEST_MS); cancelAnimationFrame(frame); glow(); } }, () => finish === resolve && stop());
        };
        if (!WHOLE || !live) return begin(source);
        fetch(source).then((r) => (r.ok ? r.blob() : Promise.reject())).then((blob) => begin(URL.createObjectURL(blob))).catch(() => finish === resolve && stop());
      });
    },
    rain(on) { rain.gain.setTargetAtTime(on ? 0.035 : 0, context.currentTime, 0.6); },
    close() { stop(); context.close(); },
  };
}

// Records one reply: up to 4 seconds, ending early once the viewer stops talking.
export async function record(onStart) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const context = new AudioContext(), meter = context.createAnalyser();
  context.createMediaStreamSource(stream).connect(meter);
  const samples = new Uint8Array(meter.fftSize), chunks = [];
  const recorder = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
  recorder.ondataavailable = (event) => chunks.push(event.data);
  const done = new Promise((resolve) => {
    recorder.onstop = () => {
      clearInterval(watch); clearTimeout(limit);
      stream.getTracks().forEach((track) => track.stop());
      context.close();
      resolve(new Blob(chunks, { type: recorder.mimeType }));
    };
  });
  const stop = () => recorder.state === "recording" && recorder.stop();
  let floor = 1, spoke = 0, quiet = 0;
  const watch = setInterval(() => {
    meter.getByteTimeDomainData(samples);
    let sum = 0;
    for (const s of samples) sum += ((s - 128) / 128) ** 2;
    const loud = Math.sqrt(sum / samples.length);
    floor = Math.min(floor, Math.max(loud, 0.004));
    if (loud > Math.max(0.02, floor * 3)) { spoke += 1; quiet = 0; } else quiet += 1;
    if (spoke >= 4 && quiet >= 14) stop(); // 0.7 seconds of quiet after real speech
  }, 50);
  const limit = setTimeout(stop, 4000);
  recorder.start();
  onStart(stop);
  return done;
}
