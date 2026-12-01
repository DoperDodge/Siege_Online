// The few sounds made in code (Phase 11, audio/DESIGN.md §3): what electronics make, which is a tone anyway (a
// device's beep, a proximity alarm's piezo, a defuser's chirp), the ringing in your ears after a stun (a high tone
// over hiss, as tinnitus is), and the rooms' reverb (an impulse response: noise falling away as a room's does). Pure
// functions of their parameters returning samples (tests read them), and a helper that puts them in AudioBuffers.

/** A seeded generator (the same sound every time: no randomness in what's built). */
function noise(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) / 4294967296) * 2 - 1;
  };
}

/**
 * A room's impulse response, stereo: a few early reflections, then noise decaying by 60 dB over `rt60` seconds,
 * darker as it goes (`damp`: how much faster the highs die, 0–1), after `predelay` seconds.
 */
export function impulseResponse(rate: number, rt60: number, opts: { predelay?: number; damp?: number; early?: number; seed?: number } = {}): [Float32Array, Float32Array] {
  const n = Math.max(1, Math.round(rate * (rt60 + (opts.predelay ?? 0))));
  const pre = Math.round(rate * (opts.predelay ?? 0));
  const out: [Float32Array, Float32Array] = [new Float32Array(n), new Float32Array(n)];
  const damp = opts.damp ?? 0.5;
  for (let ch = 0; ch < 2; ch++) {
    const rnd = noise((opts.seed ?? 7) + ch * 101);
    const y = out[ch];
    let lp = 0;
    for (let i = pre; i < n; i++) {
      const t = (i - pre) / rate;
      const env = Math.pow(10, (-3 * t) / rt60); // −60 dB at rt60
      // One-pole lowpass whose cutoff falls with time: highs decay faster than lows.
      const a = Math.min(0.95, 0.15 + damp * 0.8 * (t / rt60));
      lp = lp * a + rnd() * (1 - a);
      y[i] = lp * env * (1 + a);
    }
    // Early reflections: a few taps in the first 40 ms, from the walls.
    const taps = opts.early ?? 6;
    for (let k = 0; k < taps; k++) {
      const i = pre + Math.round(rate * (0.004 + 0.036 * ((k + 0.37 * ch) / taps)));
      if (i < n) y[i] += (k % 2 ? -1 : 1) * 0.6 * Math.pow(0.8, k);
    }
    // Unit energy, so the reverb's level is its send's.
    let e = 0;
    for (let i = 0; i < n; i++) e += y[i] * y[i];
    const g = e > 0 ? 1 / Math.sqrt(e) : 0;
    for (let i = 0; i < n; i++) y[i] *= g;
  }
  return out;
}

/** A device's beep: a tone with a little of its odd harmonics (a piezo isn't a pure sine), clicks-free. */
export function beep(rate: number, hz: number, seconds: number, level = 0.8): Float32Array {
  const n = Math.round(rate * seconds);
  const y = new Float32Array(n);
  const edge = Math.round(rate * 0.004);
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    const w = 2 * Math.PI * hz * t;
    const env = Math.min(1, i / edge, (n - 1 - i) / edge);
    y[i] = level * env * (0.82 * Math.sin(w) + 0.12 * Math.sin(3 * w) + 0.06 * Math.sin(5 * w));
  }
  return y;
}

/** A proximity alarm's piezo: a harsh tone pulsing on and off, `seconds` long (it loops). */
export function alarm(rate: number, seconds = 1.2, hz = 3150): Float32Array {
  const y = new Float32Array(Math.round(rate * seconds));
  const on = beep(rate, hz, 0.16, 0.9);
  for (let start = 0; start < y.length; start += Math.round(rate * 0.3)) y.set(on.subarray(0, Math.min(on.length, y.length - start)), start);
  return y;
}

/** A defuser's or a tablet's chirp: two short beeps up a fifth. */
export function chirp(rate: number): Float32Array {
  const a = beep(rate, 1760, 0.06, 0.6);
  const b = beep(rate, 2637, 0.07, 0.6);
  const y = new Float32Array(a.length + Math.round(rate * 0.03) + b.length);
  y.set(a, 0);
  y.set(b, a.length + Math.round(rate * 0.03));
  return y;
}

/** The ringing after a stun: a high tone over a little hiss, fading out over `seconds`. */
export function tinnitus(rate: number, seconds: number, hz = 4300): Float32Array {
  const n = Math.round(rate * seconds);
  const y = new Float32Array(n);
  const rnd = noise(4242);
  let hp = 0;
  let prev = 0;
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    const env = Math.min(1, t / 0.05) * Math.pow(1 - t / seconds, 1.6);
    const r = rnd();
    hp = 0.97 * (hp + r - prev); // the hiss, high-passed
    prev = r;
    y[i] = env * (0.5 * Math.sin(2 * Math.PI * hz * t + 0.6 * Math.sin(2 * Math.PI * 3 * t)) + 0.08 * hp);
  }
  return y;
}

/** Samples into an AudioBuffer (one array per channel). */
export function toBuffer(ctx: BaseAudioContext, channels: readonly Float32Array[]): AudioBuffer {
  const b = ctx.createBuffer(channels.length, channels[0].length, ctx.sampleRate);
  channels.forEach((c, i) => b.copyToChannel(c as Float32Array<ArrayBuffer>, i));
  return b;
}
