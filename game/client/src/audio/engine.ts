// The sound engine (Phase 11 M2, audio/DESIGN.md §3): Web Audio, four buses into a limiter, and voices.
//
//   voice: buffer source → lowpass (walls, distance) → gain → panner (HRTF, or equal-power on speakers) → its bus
//                                                       └→ send → the rooms' reverb (indoor and outdoor, crossfaded)
//   buses: world (placed in the world), own (your own gun, not placed), ui (the HUD's ticks), ambience (the beds)
//   ears: the world's and your gun's buses and the reverb → a lowpass and a gain (a stun dulls them) → master
//   head: what's in your head (the ringing after a stun) → master, past the ears and the HUD's volume
//   master: the ears, the HUD's bus and the head → master volume → limiter → speakers
//
// What a voice's level is (distance, the paths round and through walls) the caller works out (audio/gameAudio.ts):
// the panners only place it (their own distance model is off), so a sound heard round a door can seem to come from
// the door while it's as quiet as the whole way round makes it. Each sound has a limit on how many of it play at
// once (the oldest gives way), and so does the engine.
import type { AudioBus, AudioData, Vec3 } from "@redmond/shared";
import type { SoundBank, Take } from "./bank.js";
import { impulseResponse, toBuffer } from "./synth.js";

/** The most voices at once; past it the oldest placed voice gives way. */
export const MAX_VOICES = 56;
/** Above this a lowpass does nothing audible: it's left open. */
const OPEN_HZ = 18000;
/** A voice stopped early fades out over this long (s): no click. */
const STOP_FADE_S = 0.03;

export interface PlayOptions {
  /** Where it is in the world (null or absent: not placed — your own gun, the HUD). */
  pos?: Vec3 | null;
  /** On top of the sound's own level (dB): distance, walls, the cue's own. */
  gainDb?: number;
  /** A further factor (a crossfade's weight). */
  gain?: number;
  /** When to start (the context's time; default now). */
  at?: number;
  /** Its speed and pitch on top of the sound's random pitch (a weapon's pitch). */
  rate?: number;
  /** A lowpass (Hz): walls and distance; open above 18 kHz. */
  lowpassHz?: number;
  /** How much of it goes to the rooms' reverb (0–1). */
  reverb?: number;
  /** Its bus, if not the sound's own. */
  bus?: AudioBus;
}

export class Voice {
  ended = false;
  constructor(
    readonly id: string,
    readonly bus: AudioBus | "head",
    private readonly ctx: BaseAudioContext,
    readonly src: AudioBufferSourceNode,
    readonly filter: BiquadFilterNode,
    readonly gain: GainNode,
    readonly panner: PannerNode | null,
    readonly send: GainNode | null,
    readonly started: number,
    readonly ends: number,
    /** The level it was started at (linear): set() takes changes relative to the sound's own. */
    readonly base: number,
    /** It loops (a motor, a hum): the last to be let go when there are too many voices. */
    readonly loop = false,
  ) {}

  /** Move a playing voice (a loop on something that moves) and change its level, speed and lowpass, smoothly. */
  set(o: { pos?: Vec3 | null; gainDb?: number; gain?: number; rate?: number; lowpassHz?: number; reverb?: number }): void {
    if (this.ended) return;
    const t = this.ctx.currentTime;
    if (o.pos && this.panner) {
      this.panner.positionX.setTargetAtTime(o.pos[0], t, 0.03);
      this.panner.positionY.setTargetAtTime(o.pos[1], t, 0.03);
      this.panner.positionZ.setTargetAtTime(o.pos[2], t, 0.03);
    }
    if (o.gainDb !== undefined || o.gain !== undefined) this.gain.gain.setTargetAtTime(this.base * dbToGain(o.gainDb ?? 0) * (o.gain ?? 1), t, 0.05);
    if (o.rate !== undefined) this.src.playbackRate.setTargetAtTime(o.rate, t, 0.05);
    if (o.lowpassHz !== undefined) this.filter.frequency.setTargetAtTime(Math.min(OPEN_HZ + 4000, o.lowpassHz), t, 0.05);
    if (o.reverb !== undefined && this.send) this.send.gain.setTargetAtTime(o.reverb, t, 0.1);
  }

  /** Fade it out and stop it. */
  stop(fade = STOP_FADE_S): void {
    if (this.ended) return;
    this.ended = true;
    const t = this.ctx.currentTime;
    this.gain.gain.cancelScheduledValues(t);
    this.gain.gain.setValueAtTime(this.gain.gain.value, t);
    this.gain.gain.linearRampToValueAtTime(0, t + fade);
    try {
      this.src.stop(t + fade + 0.01);
    } catch {
      // never started (scheduled ahead): it just won't
    }
  }
}

export const dbToGain = (db: number) => Math.pow(10, db / 20);

export class AudioEngine {
  readonly master: GainNode;
  readonly buses: Record<AudioBus | "head", GainNode>;
  private readonly limiter: DynamicsCompressorNode;
  /** What you hear the world through: open, or dulled for a while after a stun (deafen). */
  private readonly ears: BiquadFilterNode;
  private readonly earsGain: GainNode;
  private readonly sendBus: GainNode;
  /** The two rooms' reverbs: each fed only while it's heard (a convolver fed nothing does no work). */
  private readonly rooms: { conv: ConvolverNode; gain: GainNode; fed: boolean }[] = [];
  private voices: Voice[] = [];
  /** HRTF panning (headphones) or equal-power (speakers): new voices take it. */
  hrtf = true;
  readonly stats = { started: 0, stolen: 0, skipped: 0 };
  /**
   * The voices started lately, for the e2e checks: each sound's id, when it was asked for (`made`) and when it starts
   * (`at`, both the context's time), where it's placed, its level (dB) and its lowpass (Hz).
   */
  readonly log: { id: string; made: number; at: number; pos: Vec3 | null; gainDb: number; lowpassHz: number }[] = [];

  constructor(
    readonly ctx: AudioContext | OfflineAudioContext,
    private readonly data: AudioData,
    readonly bank: SoundBank,
  ) {
    this.master = ctx.createGain();
    this.limiter = ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -6;
    this.limiter.knee.value = 4;
    this.limiter.ratio.value = 12;
    this.limiter.attack.value = 0.002;
    this.limiter.release.value = 0.18;
    this.master.connect(this.limiter);
    this.limiter.connect(ctx.destination);
    this.ears = ctx.createBiquadFilter();
    this.ears.type = "lowpass";
    this.ears.frequency.value = 22000;
    this.ears.Q.value = 0.4;
    this.earsGain = ctx.createGain();
    this.ears.connect(this.earsGain);
    this.earsGain.connect(this.master);
    const bus = (to: AudioNode) => {
      const g = ctx.createGain();
      g.connect(to);
      return g;
    };
    this.buses = { world: bus(this.ears), own: bus(this.ears), ui: bus(this.master), ambience: bus(this.ears), head: bus(this.master) };
    // The rooms' reverb: one send, two rooms (a room's tail; outside, a longer sparse one), crossfaded by where you are.
    this.sendBus = ctx.createGain();
    const room = (rt60: number, opts: Parameters<typeof impulseResponse>[2]) => {
      const conv = ctx.createConvolver();
      conv.normalize = false;
      conv.buffer = toBuffer(ctx, impulseResponse(ctx.sampleRate, rt60, opts));
      const gain = ctx.createGain();
      gain.gain.value = 0;
      conv.connect(gain);
      gain.connect(this.ears);
      this.rooms.push({ conv, gain, fed: false });
    };
    room(0.75, { predelay: 0.006, damp: 0.6, early: 8, seed: 11 }); // indoors
    room(1.6, { predelay: 0.03, damp: 0.75, early: 3, seed: 23 }); // outside
    this.setRoom(0);
  }

  get now(): number {
    return this.ctx.currentTime;
  }

  /** Voices playing (or waiting to start). */
  get active(): number {
    return this.voices.length;
  }

  /**
   * How much you're inside (0 out, 1 in): the reverb's room, crossfaded. A room not heard isn't fed (its convolution is
   * the costliest thing running), with a margin so a doorway doesn't switch it on and off.
   */
  setRoom(indoor: number): void {
    const t = this.ctx.currentTime;
    const k = Math.max(0, Math.min(1, indoor));
    [0.9 * k, 0.55 * (1 - k)].forEach((level, i) => {
      const r = this.rooms[i];
      r.gain.gain.setTargetAtTime(level, t, 0.3);
      if (level > 0.03 && !r.fed) {
        this.sendBus.connect(r.conv);
        r.fed = true;
      } else if (level < 0.005 && r.fed) {
        this.sendBus.disconnect(r.conv);
        r.fed = false;
      }
    });
  }

  /** Which rooms' reverbs are fed (tests). */
  get roomsFed(): boolean[] {
    return this.rooms.map((r) => r.fed);
  }

  /** A stun's deafness: the world dulled and quieter at once, coming back over `seconds`. */
  deafen(seconds: number): void {
    const t = this.ctx.currentTime;
    const f = this.ears.frequency;
    const g = this.earsGain.gain;
    f.cancelScheduledValues(t);
    g.cancelScheduledValues(t);
    f.setValueAtTime(550, t);
    g.setValueAtTime(0.3, t);
    f.setValueAtTime(550, t + seconds * 0.35);
    g.setValueAtTime(0.3, t + seconds * 0.35);
    f.exponentialRampToValueAtTime(22000, t + seconds);
    g.linearRampToValueAtTime(1, t + seconds);
  }

  /** Volumes (0–1): everything, and the HUD's own sounds. */
  setVolumes(master: number, ui: number): void {
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(master * master, t, 0.02); // a slider reads better squared
    this.buses.ui.gain.setTargetAtTime(ui * ui, t, 0.02);
  }

  /** Where you hear from: the camera, looking along `forward` with `up` up. */
  setListener(pos: Vec3, forward: Vec3, up: Vec3): void {
    const l = this.ctx.listener;
    const t = this.ctx.currentTime;
    if (l.positionX) {
      l.positionX.setValueAtTime(pos[0], t);
      l.positionY.setValueAtTime(pos[1], t);
      l.positionZ.setValueAtTime(pos[2], t);
      l.forwardX.setValueAtTime(forward[0], t);
      l.forwardY.setValueAtTime(forward[1], t);
      l.forwardZ.setValueAtTime(forward[2], t);
      l.upX.setValueAtTime(up[0], t);
      l.upY.setValueAtTime(up[1], t);
      l.upZ.setValueAtTime(up[2], t);
    } else {
      // (Older engines: the deprecated setters.)
      l.setPosition(pos[0], pos[1], pos[2]);
      l.setOrientation(forward[0], forward[1], forward[2], up[0], up[1], up[2]);
    }
  }

  /** Play one of a sound's takes (at random), placed or not; null if it hasn't loaded (it's skipped, not queued). */
  play(id: string, o: PlayOptions = {}): Voice | null {
    const s = this.data.sounds[id];
    const take = s ? this.bank.take(id) : null;
    if (!s || !take) {
      this.stats.skipped++;
      return null;
    }
    // The sound's own limit: the oldest of it gives way.
    const same = this.voices.filter((v) => v.id === id && !v.ended);
    if (same.length >= s.voices) same[0].stop();
    const jitter = s.pitch > 0 ? 1 + (Math.random() * 2 - 1) * s.pitch : 1;
    return this.start(id, take, s.bus, s.gainDb, !!s.loop, s.loop ? { start: take.offset + 0.08, period: s.loop } : null, { ...o, rate: (o.rate ?? 1) * jitter });
  }

  /** Play a buffer made in code (synth.ts) as a voice of its own. */
  playBuffer(id: string, buffer: AudioBuffer, bus: AudioBus | "head", o: PlayOptions & { loop?: boolean } = {}): Voice {
    return this.start(id, { buffer, offset: 0 }, bus, 0, !!o.loop, o.loop ? { start: 0, period: buffer.duration } : null, o);
  }

  private start(id: string, take: Take, soundBus: AudioBus | "head", soundDb: number, loop: boolean, window: { start: number; period: number } | null, o: PlayOptions & { bus?: AudioBus | "head" }): Voice {
    const ctx = this.ctx;
    this.prune();
    if (this.voices.length >= MAX_VOICES) {
      // The oldest one-shot placed in the world gives way (a loop, a motor or a hum, only if nothing else can).
      const victim = this.voices.find((v) => v.bus === "world" && !v.loop && !v.ended) ?? this.voices.find((v) => !v.loop && !v.ended) ?? this.voices[0];
      victim.stop();
      this.stats.stolen++;
    }
    const busName = o.bus ?? soundBus;
    const src = ctx.createBufferSource();
    src.buffer = take.buffer;
    src.playbackRate.value = o.rate ?? 1;
    if (loop && window) {
      src.loop = true;
      src.loopStart = window.start;
      src.loopEnd = window.start + window.period;
    }
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 0.5;
    filter.frequency.value = Math.min(OPEN_HZ + 4000, o.lowpassHz ?? OPEN_HZ + 4000);
    const gain = ctx.createGain();
    const base = dbToGain(soundDb);
    const level = base * dbToGain(o.gainDb ?? 0) * (o.gain ?? 1);
    gain.gain.value = level;
    src.connect(filter);
    filter.connect(gain);
    let panner: PannerNode | null = null;
    if (o.pos) {
      panner = ctx.createPanner();
      panner.panningModel = this.hrtf ? "HRTF" : "equalpower";
      panner.distanceModel = "linear";
      panner.rolloffFactor = 0; // the level is the caller's (paths, walls): the panner only places it
      panner.positionX.value = o.pos[0];
      panner.positionY.value = o.pos[1];
      panner.positionZ.value = o.pos[2];
      gain.connect(panner);
      panner.connect(this.buses[busName]);
    } else gain.connect(this.buses[busName]);
    let send: GainNode | null = null;
    if ((o.reverb ?? 0) > 0) {
      send = ctx.createGain();
      send.gain.value = o.reverb!;
      gain.connect(send);
      send.connect(this.sendBus);
    }
    const at = Math.max(ctx.currentTime, o.at ?? ctx.currentTime);
    const rate = o.rate ?? 1;
    const ends = loop ? Infinity : at + (take.buffer.duration - take.offset) / Math.max(0.25, rate);
    const v = new Voice(id, busName, ctx, src, filter, gain, panner, send, at, ends, base, loop);
    src.onended = () => {
      v.ended = true;
      try {
        gain.disconnect();
        send?.disconnect();
        panner?.disconnect();
      } catch {
        // already gone
      }
    };
    if (loop && window) src.start(at, window.start);
    else src.start(at, take.offset);
    this.voices.push(v);
    this.stats.started++;
    this.log.push({ id, made: ctx.currentTime, at, pos: o.pos ? [o.pos[0], o.pos[1], o.pos[2]] : null, gainDb: 20 * Math.log10(Math.max(1e-6, level)), lowpassHz: o.lowpassHz ?? 22000 });
    if (this.log.length > 200) this.log.shift();
    return v;
  }

  /** Drop what has finished. */
  prune(): void {
    const t = this.ctx.currentTime;
    if (this.voices.some((v) => v.ended || v.ends < t)) this.voices = this.voices.filter((v) => !v.ended && v.ends >= t);
  }

  /** Stop everything (a page leaving the match). */
  stopAll(): void {
    for (const v of this.voices) v.stop();
    this.voices = [];
  }
}
