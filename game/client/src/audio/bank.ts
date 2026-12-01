// The sound files (Phase 11, audio/DESIGN.md §2): every take of every sound in data/presentation/audio.json, fetched
// and decoded once, a few at a time, in order of need (guns, steps and blasts before the beds). A one-shot's start is
// trimmed to its first transient: the build put it 4 ms in, but an MP3 decoder may add padding before it (some trim
// the encoder's delay, some don't), and a shot must sound on the frame it's fired.
import type { AudioData } from "@redmond/shared";

export interface Take {
  buffer: AudioBuffer;
  /** Where to start playing it (s): its first transient, less a little. */
  offset: number;
}

/** What the bank needs of a context: decoding (an OfflineAudioContext would do, or a test's fake). */
export interface Decoder {
  decodeAudioData(data: ArrayBuffer): Promise<AudioBuffer>;
}

/** Sounds by the order they load in: what's heard most, and first, before the rest; the beds last. */
const ORDER = ["gun.", "step.", "boom.", "impact.", "reload.", "break.", "melee.", "body.", "hit.", "ui.", "gadget.", "drone.", "rope.", "ladder."];
/** Fetched and decoded at a time (each waits on the network as much as on decoding: fewer at a time takes far longer). */
const AT_ONCE = 6;
/** The first transient: the first sample above this fraction of the take's peak, in its first SCAN_S. */
const ONSET_FRACTION = 1 / 32;
const SCAN_S = 0.12;
/** Played from this long before it. */
const LEAD_S = 0.002;

export class SoundBank {
  private readonly takes = new Map<string, (Take | null)[]>();
  private readonly last = new Map<string, number>();
  readonly stats = { files: 0, loaded: 0, failed: 0, bytes: 0 };
  private loading: Promise<void> | null = null;

  constructor(
    private readonly decoder: Decoder,
    private readonly data: AudioData,
    private readonly fetchBytes: (url: string) => Promise<ArrayBuffer>,
    private readonly base = "/audio/",
    private readonly random: () => number = Math.random,
  ) {
    for (const [id, s] of Object.entries(data.sounds)) this.takes.set(id, s.takes.map(() => null));
    this.stats.files = [...this.takes.values()].reduce((a, t) => a + t.length, 0);
  }

  /** Fetch and decode everything (once; later calls wait on the same load). A file that fails is left out. */
  load(): Promise<void> {
    this.loading ??= this.run();
    return this.loading;
  }

  private async run(): Promise<void> {
    const rank = (id: string) => {
      const i = ORDER.findIndex((p) => id.startsWith(p));
      return i < 0 ? ORDER.length : i;
    };
    const ids = Object.keys(this.data.sounds).sort((a, b) => rank(a) - rank(b));
    const jobs = ids.flatMap((id) => this.data.sounds[id].takes.map((_, n) => ({ id, n })));
    let next = 0;
    const worker = async () => {
      while (next < jobs.length) {
        const { id, n } = jobs[next++];
        try {
          const bytes = await this.fetchBytes(`${this.base}${id}.${n}.mp3`);
          this.stats.bytes += bytes.byteLength;
          const buffer = await this.decoder.decodeAudioData(bytes);
          const s = this.data.sounds[id];
          this.takes.get(id)![n] = { buffer, offset: s.loop || !s.align ? 0 : onsetOffset(buffer.getChannelData(0), buffer.sampleRate) };
          this.stats.loaded++;
        } catch {
          this.stats.failed++;
        }
      }
    };
    await Promise.all(Array.from({ length: AT_ONCE }, worker));
  }

  /** A take of the sound, at random, never the one it played last (when it has others); null if none has loaded. */
  take(id: string): Take | null {
    const all = this.takes.get(id);
    if (!all) return null;
    const ready: number[] = [];
    all.forEach((t, i) => t && ready.push(i));
    if (!ready.length) return null;
    const last = this.last.get(id);
    const pool = ready.length > 1 ? ready.filter((i) => i !== last) : ready;
    const i = pool[Math.min(pool.length - 1, Math.floor(this.random() * pool.length))];
    this.last.set(id, i);
    return all[i];
  }

  /** Every take of the sound has loaded. */
  ready(id: string): boolean {
    return this.takes.get(id)?.every((t) => t !== null) ?? false;
  }
}

/**
 * Where a one-shot's first transient is (s), less LEAD_S: what any decoder padding before it adds up to. The peak it's
 * measured against is its first quarter second's (an aligned take's transient is in it; a long take isn't read through).
 */
export function onsetOffset(samples: Float32Array, rate: number): number {
  const n = Math.min(samples.length, Math.round(SCAN_S * rate));
  const m = Math.min(samples.length, Math.round(0.25 * rate));
  let peak = 0;
  for (let i = 0; i < m; i++) peak = Math.max(peak, Math.abs(samples[i]));
  const limit = peak * ONSET_FRACTION;
  for (let i = 0; i < n; i++) if (Math.abs(samples[i]) > limit) return Math.max(0, i / rate - LEAD_S);
  return 0;
}
