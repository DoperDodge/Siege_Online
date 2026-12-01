// The sound pass (Phase 11, audio/DESIGN.md): the sound data and its built files.
import { existsSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { audioProblems, loadAudioData, loadGameData, texturesSchema, type AudioData } from "@redmond/shared";

const AUDIO = new URL("../public/audio/", import.meta.url);
interface Manifest {
  rate: number;
  bytes: number;
  sounds: Record<string, { channels: number; takes: { file: string; seconds: number; bytes: number }[]; loop?: { start: number; period: number } }>;
}
const manifest = JSON.parse(readFileSync(new URL("manifest.json", AUDIO), "utf8")) as Manifest;
const texturesJson = JSON.parse(readFileSync(new URL("../../../data/presentation/textures.json", import.meta.url), "utf8")) as unknown;

describe("sound data (audio/DESIGN.md §2)", () => {
  it("is whole: every source known and CC0, every voice with its three layers, every texture set with a step surface", () => {
    const a = loadAudioData();
    expect(audioProblems(a, texturesSchema.parse(texturesJson).sets.map((s) => s.id))).toEqual([]);
    for (const s of Object.values(a.sources)) expect(s.license).toBe("CC0 1.0");
  });

  it("names a voice for every weapon that fires, by id or by its class", () => {
    const a = loadAudioData();
    const data = loadGameData();
    for (const w of data.weapons.values()) {
      if (w.class === "shield") continue;
      const voice = a.weapons[w.id]?.voice ?? a.byClass[w.class as keyof AudioData["byClass"]].voice;
      expect(a.sounds[`gun.${voice}.near`], w.id).toBeDefined();
    }
    // Every weapon listed is a real one.
    for (const id of Object.keys(a.weapons)) expect(data.weapons.has(id), id).toBe(true);
  });

  it("is built: every take's file is there, the manifest matches the data, and it all stays small", () => {
    const a = loadAudioData();
    expect(Object.keys(manifest.sounds).sort()).toEqual(Object.keys(a.sounds).sort());
    let bytes = 0;
    for (const [id, s] of Object.entries(a.sounds)) {
      const m = manifest.sounds[id];
      expect(m.takes.length, id).toBe(s.takes.length);
      expect(m.channels, id).toBe(s.channels);
      for (const t of m.takes) {
        const file = new URL(t.file, AUDIO);
        expect(existsSync(file), t.file).toBe(true);
        expect(statSync(file).size, t.file).toBe(t.bytes);
        // An MP3: a frame sync (or an ID3 tag) up front.
        const head = readFileSync(file).subarray(0, 3);
        expect(head[0] === 0xff || head.toString("latin1") === "ID3", t.file).toBe(true);
        bytes += t.bytes;
      }
      if (s.loop) expect(m.loop, id).toEqual({ start: 0.08, period: s.loop });
    }
    expect(bytes).toBe(manifest.bytes);
    // The shipped sound stays small (DESIGN §2: ≤ 6 MB; the art's budget is separate).
    expect(bytes).toBeLessThan(6e6);
  });
});

// ---------------------------------------------------------------- the engine, without a browser (a fake Web Audio)

import { AudioEngine, MAX_VOICES } from "../src/audio/engine.js";
import { onsetOffset, SoundBank } from "../src/audio/bank.js";
import { GameAudio, distanceDb, ownLead, powerSum, reloadMoments, stepDb, strideM, throughHz } from "../src/audio/gameAudio.js";
import { Surfaces } from "../src/audio/surfaces.js";
import { alarm, beep, impulseResponse, tinnitus } from "../src/audio/synth.js";
import { loadArtData, Sim, Stance, TICK_HZ, type SimEvent } from "@redmond/shared";

/** An AudioParam that remembers what it was told. */
function param(value = 0) {
  const p = {
    value,
    calls: [] as string[],
    setValueAtTime: (v: number) => void ((p.value = v), p.calls.push("set")),
    setTargetAtTime: (v: number) => void ((p.value = v), p.calls.push("target")),
    linearRampToValueAtTime: (v: number) => void ((p.value = v), p.calls.push("linear")),
    exponentialRampToValueAtTime: (v: number) => void ((p.value = v), p.calls.push("exp")),
    cancelScheduledValues: () => void p.calls.push("cancel"),
  };
  return p;
}
const node = () => ({ connect: () => undefined, disconnect: () => undefined });
/** Enough of an AudioContext for the engine: every node it makes, kept for the checks. */
function fakeContext() {
  const made = { sources: [] as ReturnType<typeof source>[], panners: [] as { panningModel: string }[] };
  const source = () => {
    const s = { ...node(), buffer: null as unknown, loop: false, loopStart: 0, loopEnd: 0, playbackRate: param(1), started: null as null | [number, number], stopped: false, onended: null as unknown, start: (at: number, off: number) => void (s.started = [at, off]), stop: () => void (s.stopped = true) };
    made.sources.push(s);
    return s;
  };
  const ctx = {
    currentTime: 10,
    sampleRate: 48000,
    state: "running",
    destination: node(),
    listener: { positionX: param(), positionY: param(), positionZ: param(), forwardX: param(), forwardY: param(), forwardZ: param(-1), upX: param(), upY: param(1), upZ: param() },
    createGain: () => ({ ...node(), gain: param(1) }),
    createBiquadFilter: () => ({ ...node(), type: "", frequency: param(22000), Q: param(1) }),
    createDynamicsCompressor: () => ({ ...node(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() }),
    createConvolver: () => ({ ...node(), normalize: true, buffer: null }),
    createPanner: () => {
      const p = { ...node(), panningModel: "", distanceModel: "", rolloffFactor: 1, positionX: param(), positionY: param(), positionZ: param() };
      made.panners.push(p);
      return p;
    },
    createBufferSource: source,
    createBuffer: (channels: number, length: number, rate: number) => ({ numberOfChannels: channels, length, sampleRate: rate, duration: length / rate, data: Array.from({ length: channels }, () => new Float32Array(length)), copyToChannel(c: Float32Array, i: number) { this.data[i].set(c); }, getChannelData(i: number) { return this.data[i]; } }),
    decodeAudioData: async (b: ArrayBuffer) => {
      // A "decoded" take: silence, then the transient 30 ms in (as a decoder's padding would put it), 0.5 s long.
      const buf = ctx.createBuffer(1, 24000, 48000);
      buf.getChannelData(0)[1440 + (new Uint8Array(b)[0] ?? 0)] = 0.9;
      return buf;
    },
  };
  return { ctx, made };
}

async function engine() {
  const data = loadAudioData();
  const { ctx, made } = fakeContext();
  const bank = new SoundBank(ctx as never, data, async () => new Uint8Array([0]).buffer, "/audio/", () => 0.3);
  await bank.load();
  return { eng: new AudioEngine(ctx as never, data, bank), ctx, made, data, bank };
}

describe("sound engine (audio/DESIGN.md §3)", () => {
  it("trims a take's start to its transient (a decoder's padding), and plays from there", async () => {
    const x = new Float32Array(4800);
    x[1200] = 0.5;
    expect(onsetOffset(x, 48000)).toBeCloseTo(1200 / 48000 - 0.002, 6);
    const { eng, made } = await engine();
    eng.play("gun.rifle556.close", { pos: [1, 2, 3] });
    expect(made.sources[0].started![1]).toBeCloseTo(0.03 - 0.002, 4); // the fake's transient at 30 ms
  });

  it("places what's in the world (HRTF, or equal-power for speakers) and leaves your own gun unplaced", async () => {
    const { eng, made } = await engine();
    eng.play("step.wood", { pos: [0, 0, 0] });
    eng.hrtf = false;
    eng.play("step.wood", { pos: [0, 0, 0] });
    eng.play("gun.m4.near" as string);
    eng.play("gun.rifle556.near");
    expect(made.panners.map((p) => p.panningModel)).toEqual(["HRTF", "equalpower"]);
    expect(eng.log.at(-1)).toMatchObject({ id: "gun.rifle556.near", pos: null });
    expect(eng.stats.skipped).toBe(1); // no such sound
  });

  it("keeps each sound to its own limit (the oldest gives way) and everything to MAX_VOICES", async () => {
    const { eng, made, data } = await engine();
    const limit = data.sounds["step.concrete"].voices;
    for (let i = 0; i < limit + 3; i++) eng.play("step.concrete", { pos: [i, 0, 0] });
    expect(made.sources.filter((s) => s.stopped)).toHaveLength(3);
    for (let i = 0; i < MAX_VOICES + 10; i++) eng.play(i % 2 ? "impact.wood" : "boom.small", { pos: [i, 0, 0] });
    eng.prune();
    expect(eng.active).toBeLessThanOrEqual(MAX_VOICES);
  });

  it("loops a loop over its window (the margin either side the build left), whatever padding a decoder added", async () => {
    const { eng, made } = await engine();
    eng.play("drone.motor", { pos: [0, 0, 0] });
    const s = made.sources.at(-1)!;
    expect(s.loop).toBe(true);
    expect(s.loopStart).toBeCloseTo(0.08, 6);
    expect(s.loopEnd - s.loopStart).toBeCloseTo(3, 6);
    expect(s.started![1]).toBeCloseTo(0.08, 6);
  });

  it("feeds only the reverb of where you are (outside, inside, both while going through a door)", async () => {
    const { eng } = await engine();
    expect(eng.roomsFed).toEqual([false, true]); // outside to start
    eng.setRoom(1);
    expect(eng.roomsFed).toEqual([true, false]);
    eng.setRoom(0.5);
    expect(eng.roomsFed).toEqual([true, true]);
    eng.setRoom(0.97); // a margin: the outside's reverb at 1.7 % stays fed (off under 0.5 %, on over 3 %)
    expect(eng.roomsFed).toEqual([true, true]);
    eng.setRoom(1);
    expect(eng.roomsFed).toEqual([true, false]);
  });

  it("a stun dulls the world at once and brings it back over its seconds", async () => {
    const { eng } = await engine();
    eng.deafen(3);
    const ears = (eng as unknown as { ears: { frequency: ReturnType<typeof param> } }).ears;
    expect(ears.frequency.calls).toEqual(["cancel", "set", "set", "exp"]);
    expect(ears.frequency.value).toBe(22000);
  });
});

describe("what's heard where (audio/DESIGN.md §4, §6)", () => {
  it("falls off with distance, inversely past refM, gone by maxM; two paths' powers add", () => {
    expect(distanceDb(1, 2, 50)).toBe(0);
    expect(distanceDb(4, 2, 50)).toBeCloseTo(-6.02, 2);
    expect(distanceDb(8, 2, 50)).toBeCloseTo(-12.04, 2);
    expect(distanceDb(50, 2, 50)).toBe(-Infinity);
    expect(distanceDb(45, 2, 50)).toBeLessThan(-20 * Math.log10(45 / 2) - 6); // fading out near maxM
    expect(powerSum(-6, -6)).toBeCloseTo(-2.99, 2);
    expect(powerSum(-Infinity, -10)).toBe(-10);
    // Muffled by what it went through: open, a pane, a slab.
    expect(throughHz(0)).toBe(20000);
    expect(throughHz(5)).toBeGreaterThan(5000);
    expect(throughHz(24)).toBeLessThan(500);
  });

  it("steps: longer at a run, shorter crouched; louder sprinting, quieter slow and crouched", () => {
    expect(strideM(3, Stance.Stand)).toBeGreaterThan(strideM(1.5, Stance.Stand));
    expect(strideM(1.6, Stance.Crouch)).toBeLessThan(strideM(1.6, Stance.Stand));
    // A few steps a second at any speed.
    for (const v of [1.5, 3, 5]) expect(v / strideM(v, Stance.Stand)).toBeGreaterThan(1.8);
    expect(stepDb(5, Stance.Stand, true)).toBeGreaterThan(stepDb(3, Stance.Stand, false));
    expect(stepDb(1.9, Stance.Stand, false)).toBeLessThan(stepDb(3, Stance.Stand, false));
    expect(stepDb(1.6, Stance.Crouch, false)).toBeLessThan(stepDb(1.9, Stance.Stand, false));
    // Every weapon's walk (2.44–3.1 m/s) at full level, and no jump near it: others' speed jitters a little.
    for (const v of [2.44, 2.6, 2.85, 3.1]) expect(stepDb(v, Stance.Stand, false)).toBe(0);
    for (let v = 1.5; v < 2.5; v += 0.05) expect(Math.abs(stepDb(v + 0.1, Stance.Stand, false) - stepDb(v, Stance.Stand, false))).toBeLessThanOrEqual(1.01);
  });

  it("a reload's sounds fall at its moments: out before in, the bolt after, from empty only", () => {
    const r = { kind: "magazine" as const, tacticalTicks: 166, emptyTicks: 237, refillTacticalTicks: 140, refillEmptyTicks: 150, magOutTacticalTicks: 30, magOutEmptyTicks: 32 };
    const tac = reloadMoments(r, false)!;
    const empty = reloadMoments(r, true)!;
    expect(tac.out).toBeLessThan(tac.in);
    expect(tac.bolt).toBeNull();
    expect(empty.bolt!).toBeGreaterThan(empty.in);
    expect(empty.bolt!).toBeLessThan(r.emptyTicks / TICK_HZ);
    expect(reloadMoments({ kind: "per_shell", perShellTicks: 30, emptyExtraTicks: 40 }, true)).toBeNull();
  });

  it("knows Millrace's floors by their look: the mill's boards, the store's concrete, the office's carpet, the yard's grass", async () => {
    const sim = await Sim.create("millrace");
    const s = new Surfaces(sim.level, loadArtData(), loadAudioData());
    const at = (id: string) => {
      const r = sim.level.def.rooms.find((x) => x.id === id)!;
      return s.floorAt(r.anchor[0], r.anchor[1], r.anchor[2]);
    };
    const art = loadArtData().maps.get("millrace")!;
    const expectFor = (room: string) => {
      const style = art.styles[art.rooms[room] ?? art.default];
      return loadAudioData().steps[loadArtData().materials[style.floor].set];
    };
    for (const r of sim.level.def.rooms) if (art.styles[art.rooms[r.id] ?? art.default].floor !== "ground") expect(at(r.id), r.id).toBe(expectFor(r.id));
    const kinds = new Set(sim.level.def.rooms.map((r) => at(r.id)));
    expect(kinds.size).toBeGreaterThanOrEqual(3);
    // Outside on the yard: the ground's layers (grass by default).
    expect(["grass", "gravel", "concrete"]).toContain(s.floorAt(-20, 0, 60));
  });
});

describe("timing (audio/DESIGN.md §5)", () => {
  it("your shots are placed on their ticks (and where in the tick), a tick ahead, so a burst keeps its cadence", async () => {
    const sim = await Sim.create("movement_lab");
    const ctrl = sim.addPlayer("tester", "cleave");
    const data = loadAudioData();
    const { ctx } = fakeContext();
    const bank = new SoundBank(ctx as never, data, async () => new Uint8Array([0]).buffer);
    await bank.load();
    const eng = new AudioEngine(ctx as never, data, bank);
    const pawnId = ctrl.possessedPawnId;
    const audio = new GameAudio(eng, data, { sim, ownPawns: () => [pawnId], viewedPawn: () => pawnId, drawn: () => null, ticks: () => ({ render: 0, now: 0 }), me: () => 1 }, new Surfaces(sim.level, loadArtData(), data));
    const weapon = sim.pawns.get(pawnId)?.loadout?.weapons[0];
    expect(weapon).toBeDefined();
    const shot = (frac: number): SimEvent => ({ kind: "shot", pawnId, seq: 1, slot: 0, weaponId: weapon!.id, shotIdx: 0, pellets: 1, yaw: 0, pitch: 0, origin: [0, 1.6, 0], frac, cone: 0 });
    const DT = 1 / TICK_HZ;
    // A slow page: three ticks a frame (21 fps) for a while (the lead follows the frame rate up).
    const frame = (ticks: (SimEvent[] | null)[], frameS: number) => {
      audio.beginTicks();
      for (const events of ticks) {
        audio.nextTick(); // every tick (lab.ts tick)
        if (events) audio.ownEvents(events); // only a tick that did something (an online session's onLocalEvents)
      }
      audio.endTicks(0, frameS);
    };
    for (let i = 0; i < 80; i++) frame([null, null, null], 3 * DT);
    // Then a frame of three ticks: a shot in the first (halfway in), none in the second (not reported), one in the third
    // (a quarter in).
    frame([[shot(0.5)], null, [shot(0.25)]], 3 * DT);
    const near = eng.log.filter((v) => v.id.endsWith(".near"));
    expect(near).toHaveLength(2);
    expect(near[1].at - near[0].at).toBeCloseTo(2 * DT + (0.25 - 0.5) * DT, 4); // exactly their spacing in game time
    expect(near[0].at).toBeGreaterThanOrEqual(ctx.currentTime); // never in the past
    expect(near[1].at - ctx.currentTime).toBeLessThanOrEqual(3 * DT); // and not more than three ticks late
    // A fast page (a tick a frame): a shot a little ahead of now, by where in its tick it fell.
    for (let i = 0; i < 80; i++) frame([null], DT);
    frame([[shot(0.75)]], DT);
    const last = eng.log.filter((v) => v.id.endsWith(".near")).at(-1)!;
    expect(last.at - ctx.currentTime).toBeCloseTo(ownLead(DT) - 0.25 * DT, 4);
    // A shot in the first of three ticks whose others did nothing (online, unreported) is still the first tick's: as
    // early as the lead allows, not the frame's last tick.
    for (let i = 0; i < 80; i++) frame([null, null, null], 3 * DT);
    frame([null, [shot(0)], null], 3 * DT);
    const lone = eng.log.filter((v) => v.id.endsWith(".near")).at(-1)!;
    expect(lone.at - ctx.currentTime).toBeCloseTo(ownLead(3 * DT) - 2 * DT, 3);
  });
});

describe("sounds made in code (audio/DESIGN.md §3)", () => {
  it("are tones and noise of the right length, without clicks", () => {
    const b = beep(48000, 2000, 0.1);
    expect(b.length).toBe(4800);
    expect(Math.abs(b[0])).toBeLessThan(1e-3);
    expect(Math.abs(b[b.length - 1])).toBeLessThan(1e-3);
    expect(alarm(48000, 1.2).length).toBe(57600);
    const t = tinnitus(48000, 2);
    expect(Math.abs(t[t.length - 1])).toBeLessThan(1e-3); // faded out
    const [l, r] = impulseResponse(48000, 0.8, { predelay: 0.01 });
    expect(l.length).toBe(Math.round(48000 * 0.81));
    // Unit energy, and the tail well below the start.
    expect(l.reduce((a, v) => a + v * v, 0)).toBeCloseTo(1, 4);
    const rms = (x: Float32Array, a: number, b: number) => Math.sqrt(x.slice(a, b).reduce((s, v) => s + v * v, 0) / (b - a));
    expect(rms(r, 48000 * 0.6, 48000 * 0.8)).toBeLessThan(rms(r, 48000 * 0.02, 48000 * 0.2) / 10);
  });
});
