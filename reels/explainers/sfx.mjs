// Small synthesised sound effects for the explainers (no samples, nothing to license), and a mixer that lays them
// over the music bed. All 44.1 kHz; mix() returns a 16-bit stereo WAV.
const SR = 44100;

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
}
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));

// Each returns a Float32Array (mono).
const SOUNDS = {
  // A soft UI tick: a short, high blip.
  tick: () => tone(0.05, (t) => Math.sin(2 * Math.PI * 1900 * t) * env(t, 0.002, 0.012) * 0.35),
  // A card flick: tick plus a little noise.
  flick: () => { const n = rng(7); return tone(0.07, (t) => (Math.sin(2 * Math.PI * 1400 * t) * 0.25 + n() * 0.12) * env(t, 0.002, 0.018)); },
  // A crisp snap for a card locking in.
  snap: () => { const n = rng(3); return tone(0.12, (t) => (n() * 0.6 + Math.sin(2 * Math.PI * 2600 * t) * 0.3) * env(t, 0.001, 0.02)); },
  // A playful thud: a low sine dropping in pitch, with a body knock.
  thud: () => { const n = rng(11); let ph = 0; return tone(0.6, (t) => { ph += (2 * Math.PI * (140 * Math.exp(-t * 9) + 45)) / SR; return (Math.sin(ph) * 0.95 + n() * 0.25 * Math.exp(-t * 40)) * env(t, 0.003, 0.16); }); },
  // A whoosh: noise swelling and fading, a little brighter in the middle.
  whoosh: () => { const n = rng(5); let lp = 0; return tone(0.45, (t) => { const x = t / 0.45; const a = 0.08 + 0.5 * Math.sin(Math.PI * x); lp += a * (n() - lp); return lp * Math.sin(Math.PI * x) * 0.55; }); },
  // A pop for things landing.
  pop: () => { let ph = 0; return tone(0.14, (t) => { ph += (2 * Math.PI * (520 + 900 * Math.exp(-t * 40))) / SR; return Math.sin(ph) * env(t, 0.002, 0.04) * 0.45; }); },
  // A low drop for chairs landing.
  drop: () => { let ph = 0; return tone(0.22, (t) => { ph += (2 * Math.PI * (220 * Math.exp(-t * 6) + 90)) / SR; return Math.sin(ph) * env(t, 0.002, 0.06) * 0.55; }); },
  // A clean two-note chime (the robot reaching the charger).
  chime: () => tone(1.4, (t) => (Math.sin(2 * Math.PI * 1046.5 * t) * env(t, 0.004, 0.45) + Math.sin(2 * Math.PI * 1568 * Math.max(0, t - 0.12)) * (t > 0.12 ? env(t - 0.12, 0.004, 0.6) : 0) * 0.8) * 0.28),
  // A dizzy twinkle.
  twinkle: () => tone(0.35, (t) => Math.sin(2 * Math.PI * (2400 + 600 * Math.sin(t * 60)) * t) * env(t, 0.003, 0.09) * 0.16),
  // A cinematic hit: a deep sub boom with a soft transient (less cartoon than thud).
  hit: () => { const n = rng(21); let ph = 0, lp = 0; return tone(1.1, (t) => { ph += (2 * Math.PI * (70 * Math.exp(-t * 3) + 38)) / SR; lp += 0.08 * (n() - lp); return Math.sin(ph) * env(t, 0.004, 0.35) * 0.9 + lp * env(t, 0.001, 0.05) * 1.4; }); },
  // A soft swell: filtered noise rising into the next beat.
  swell: () => { const n = rng(9); let lp = 0; return tone(0.9, (t) => { const x = t / 0.9; lp += (0.02 + 0.1 * x) * (n() - lp); return lp * Math.pow(x, 1.6) * (1 - Math.pow(x, 8)) * 0.9; }); },
  // A soft interface click.
  click: () => { const n = rng(13); return tone(0.06, (t) => (n() * 0.35 + Math.sin(2 * Math.PI * 900 * t) * 0.25) * env(t, 0.0008, 0.008)); },
  // Paper sliding across a desk.
  paper: () => { const n = rng(17); let lp = 0; return tone(0.35, (t) => { lp += 0.25 * (n() - lp); return lp * Math.sin(Math.PI * Math.min(1, t / 0.35)) * 0.5; }); },
  // The logo build: a soft rising shimmer.
  shimmer: () => tone(1.1, (t) => [784, 988, 1175, 1568].reduce((a, f, i) => a + (t > i * 0.09 ? Math.sin(2 * Math.PI * f * (t - i * 0.09)) * env(t - i * 0.09, 0.01, 0.35) : 0), 0) * 0.12),
};

function tone(seconds, fn) {
  const n = Math.round(seconds * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = fn(i / SR);
  return out;
}

// Decode the music bed (16-bit stereo PCM WAV) to two Float32 channels.
function decode(wav) {
  let o = 12;
  while (o < wav.length - 8 && wav.toString('ascii', o, o + 4) !== 'data') o += 8 + wav.readUInt32LE(o + 4);
  const start = o + 8, n = (wav.length - start) >> 2;
  const L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = wav.readInt16LE(start + i * 4) / 32768; R[i] = wav.readInt16LE(start + i * 4 + 2) / 32768; }
  return [L, R];
}

// music: WAV buffer; cues: [[seconds, name, gain?]]; returns a WAV buffer of `seconds` length.
export function mix(music, cues, seconds, { musicGain = 0.42 } = {}) {
  const n = Math.round(seconds * SR);
  const [mL, mR] = decode(music);
  const L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = (mL[i] ?? 0) * musicGain; R[i] = (mR[i] ?? 0) * musicGain; }
  const cache = {};
  for (const [at, name, gain = 1] of cues) {
    const s = (cache[name] ??= SOUNDS[name]());
    const o = Math.round(at * SR);
    for (let i = 0; i < s.length && o + i < n; i++) { if (o + i < 0) continue; L[o + i] += s[i] * gain; R[o + i] += s[i] * gain; }
  }
  // Fade out the last 2 s, soft-limit, encode.
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  const fade = 2 * SR;
  for (let i = 0; i < n; i++) {
    const g = i > n - fade ? (n - i) / fade : 1;
    const l = Math.tanh(L[i] * g * 1.1), r = Math.tanh(R[i] * g * 1.1);
    buf.writeInt16LE(Math.round(l * 32000), 44 + i * 4); buf.writeInt16LE(Math.round(r * 32000), 46 + i * 4);
  }
  return buf;
}
