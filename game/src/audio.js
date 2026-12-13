// Dawn Ledger — synthesized sound only: water, casts, bites, the reel's argument.
// No audio files, no network; the AudioContext wakes on the first input.
let ctx = null, master = null, muted = false, ambientNodes = null;

export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.5; }
export const isMuted = () => muted;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
  startAmbient();
  return ctx;
}
export function wakeAudio() { ensure(); }

function tone(freq, dur, { type = 'sine', gain = 0.15, slide = 0, delay = 0 } = {}) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator(), g = c.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + dur + 0.02);
}

function noise(dur, { gain = 0.12, freq = 900, q = 0.8, delay = 0 } = {}) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + delay;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const filter = c.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = q;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master); src.start(t);
}

// Looping water: filtered noise breathing on a slow LFO, plus a soft dawn pad chord.
function startAmbient() {
  const c = ctx;
  const len = c.sampleRate * 3;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; d[i] = last * 3.2; }
  const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
  const filter = c.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 520;
  const g = c.createGain(); g.gain.value = 0.16;
  const lfo = c.createOscillator(); lfo.frequency.value = 0.14;
  const lfoGain = c.createGain(); lfoGain.gain.value = 0.07;
  lfo.connect(lfoGain); lfoGain.connect(g.gain);
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(); lfo.start();
  ambientNodes = { src, lfo };
  [196, 246.9, 293.7].forEach((f, i) => {
    const osc = c.createOscillator(); osc.type = 'triangle'; osc.frequency.value = f;
    const og = c.createGain(); og.gain.value = 0.012;
    const olfo = c.createOscillator(); olfo.frequency.value = 0.05 + i * 0.017;
    const ogain = c.createGain(); ogain.gain.value = 0.008;
    olfo.connect(ogain); ogain.connect(og.gain);
    osc.connect(og); og.connect(master); osc.start(); olfo.start();
  });
}

export const sfx = {
  cast: () => { noise(0.35, { gain: 0.1, freq: 1600, q: 0.5 }); tone(620, 0.3, { type: 'sine', gain: 0.05, slide: -380 }); },
  splash: () => { noise(0.28, { gain: 0.18, freq: 1100 }); tone(300, 0.18, { gain: 0.06, slide: -160 }); },
  nibble: () => tone(880, 0.09, { type: 'triangle', gain: 0.07 }),
  bite: () => { tone(1180, 0.14, { type: 'square', gain: 0.08 }); tone(1180, 0.14, { type: 'square', gain: 0.08, delay: 0.16 }); noise(0.2, { gain: 0.14, freq: 900 }); },
  hook: () => { tone(440, 0.16, { type: 'sawtooth', gain: 0.07, slide: 420 }); noise(0.3, { gain: 0.12, freq: 700 }); },
  reel: () => noise(0.07, { gain: 0.05, freq: 2400, q: 2 }),
  strain: () => tone(140, 0.2, { type: 'sawtooth', gain: 0.05, slide: 60 }),
  snap: () => { noise(0.12, { gain: 0.22, freq: 3000, q: 3 }); tone(900, 0.25, { gain: 0.08, slide: -700 }); },
  land: () => { [523, 659, 784].forEach((f, i) => tone(f, 0.32, { type: 'triangle', gain: 0.11, delay: i * 0.1 })); noise(0.4, { gain: 0.1, freq: 800 }); },
  trophy: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.45, { type: 'triangle', gain: 0.12, delay: i * 0.11 })); },
  coin: () => { tone(1568, 0.12, { type: 'square', gain: 0.06 }); tone(2093, 0.22, { type: 'square', gain: 0.06, delay: 0.07 }); },
  page: () => noise(0.16, { gain: 0.08, freq: 2000, q: 0.4 }),
  tide: () => { tone(196, 0.9, { type: 'sine', gain: 0.12 }); tone(294, 0.9, { type: 'sine', gain: 0.09, delay: 0.18 }); },
  deny: () => tone(185, 0.22, { type: 'square', gain: 0.06 }),
  click: () => tone(740, 0.06, { type: 'triangle', gain: 0.06 }),
};
