// The game's sounds (Phase 11, audio/DESIGN.md): what makes each sound, when, and how loud it is where you are.
//
// Timing (§5): your own body's sounds come from its prediction, the tick they happen, so a shot sounds with its
// muzzle flash; the frame's ticks run in a burst, so each is placed back on the tick it fell in (and where in the
// tick, a shot's `frac`) a fixed moment ahead, keeping a burst's cadence even. Everyone else's shots sound when the
// frame on screen reaches them (render/fxBus.ts holds them till then, as it does their flashes and tracers); blasts,
// broken panels and bullet marks when they're drawn; footsteps, reloads, ropes and ladders from the bodies as they're
// drawn (yours as predicted, others between their snapshots); gadgets from the gadget table as it's drawn.
//
// Level (§4): each placed sound's level at the listener is its own (audio.json), less its distance (inverse, gone by
// its maxM), less what the paths to you lose (shared/audio/acoustics.ts): straight through walls and floors, muffled
// by what they cross, and round by the doorways, windows, stairs and holes, from the last opening on the way. Indoors
// a room's reverb joins in.
import type * as THREE from "three";
import {
  Acoustics,
  Btn,
  GFlag,
  Hand,
  handSlot,
  insideAny,
  isFlying,
  kindId,
  PawnKind,
  PawnMode,
  QUERY_SOUND,
  raycastLevel,
  ReloadKind,
  Flights,
  slotGadget,
  Stance,
  TICK_HZ,
  viewDir,
  WeaponAct,
  zoneBoxes,
  type AudioData,
  type Gadget,
  type GadgetData,
  type GameEvent,
  type IndexedOp,
  type LevelHit,
  type PanelChange,
  type Pawn,
  type PawnState,
  type ResolvedWeapon,
  type SimEvent,
  type Sim,
  type SoundPaths,
  type Surface,
  type Vec3,
  type ZoneBox,
} from "@redmond/shared";
import { L_CORE, L_STEEL } from "@redmond/shared";
import type { AudioSink } from "../render/fxBus.js";
import type { AudioEngine, PlayOptions, Voice } from "./engine.js";
import { IMPACT_OF, Surfaces } from "./surfaces.js";
import { alarm, chirp, tinnitus, toBuffer } from "./synth.js";

const DT = 1 / TICK_HZ;
/**
 * Your own predicted sounds are placed back on the moment each happened, this far later (s): a frame's worth (its
 * ticks ran in a burst at its start), a tick at least and three at most, so a burst's cadence holds at any frame rate.
 */
export const ownLead = (frameS: number) => Math.min(3 * DT, Math.max(DT, frameS + DT / 4));
/** Quieter than nothing: not played at all (dB at the listener, all told). */
const INAUDIBLE_DB = -58;
/** Others' guns: the close takes up to here (m), the far ones from here, crossfaded between. */
const CLOSE_M = 12;
const FAR_M = 45;
/** A pellet end within this of a body's middle hit it (m): a body's hit, not a wall's. */
const BODY_HIT_M = 0.6;
/** At most this many impacts a shot (a shotgun's eight pellets aren't eight clicks). */
const IMPACTS_PER_SHOT = 2;
/** Footsteps: none below this speed (m/s). */
const STEP_MIN_SPEED = 0.6;
/** Faster than any body runs (m/s): a drawn body moving so fast was put there (a teleport, a correction's glide), not walking. */
const MAX_RUN_SPEED = 8;
/** A ladder's rung every this far climbed (m); a rope's slide every this far moved on it. */
const RUNG_M = 0.35;
const ROPE_M = 1.1;
/** A fall at least this fast lands with a thud (m/s down, the drawn speed). */
const LAND_SPEED = 3.2;
/** Each gadget's blast (and the ingredients'): its sound, and how much louder or quieter than the sound's own (dB). */
const BLASTS: Record<string, [string, number]> = {
  breach_charge: ["boom.breach", 0],
  burn_frame: ["boom.breach", -4],
  heavy_breach_charge: ["boom.heavy", 0],
  remote_charge: ["boom.heavy", 0],
  gas_pipe: ["boom.heavy", -2],
  claymore: ["boom.grenade", 3],
  frag: ["boom.grenade", 0],
  impact_grenade: ["boom.grenade", -3],
  hailstone: ["boom.small", 0],
  stud_cross: ["boom.small", -4],
  stud_ring: ["boom.small", -4],
  stud_spine: ["boom.small", -4],
};
/** A placed loop's paths to you are worked out again this often (ms): its place follows it every frame. */
const LOOP_PATHS_MS = 120;
/** How much of a sound goes to the room's reverb: placed sounds, your own gun, your steps (indoors; half outside). */
const REVERB = { world: 0.22, own: 0.3, steps: 0.08 } as const;

/** Muffled through what the straight path crossed (Hz): a few dB through a pane hardly, a slab to a thud. */
export const throughHz = (lossDb: number) => (lossDb <= 0 ? 20000 : Math.max(240, 20000 * Math.pow(10, -lossDb / 14)));
/** …round the openings (Hz): each bend takes some of the top off. */
export const aroundHz = (lossDb: number) => Math.max(1200, 20000 * Math.pow(10, -lossDb / 40));
/** The air takes the top off far away (Hz). */
export const airHz = (d: number) => Math.max(2500, 20000 * Math.exp(-d / 160));

/** A sound's fall with distance (dB): none within refM, inversely beyond, fading to nothing at maxM. */
export function distanceDb(d: number, refM: number, maxM: number): number {
  if (d >= maxM) return -Infinity;
  let db = d <= refM ? 0 : -20 * Math.log10(d / refM);
  const fadeFrom = maxM * 0.7;
  if (d > fadeFrom) db += 20 * Math.log10(Math.max(1e-4, 1 - (d - fadeFrom) / (maxM - fadeFrom)));
  return db;
}

/** Two paths' levels together (dB): their powers add. */
export const powerSum = (a: number, b: number) => (a === -Infinity ? b : b === -Infinity ? a : 10 * Math.log10(Math.pow(10, a / 10) + Math.pow(10, b / 10)));

/** A footstep's length (m) at a speed: a walk's short steps, a sprint's long ones (and so a few steps a second at any speed). */
export const strideM = (speed: number, stance: Stance) => (speed / (1.5 + 0.38 * speed)) * (stance === Stance.Crouch ? 0.8 : 1);

/**
 * A step's level for how the body moves (dB, on the surface's own), growing with its speed rather than jumping at a
 * threshold (others' speed is read off their drawn moves, which jitter; a walk at 2.44–3.1 m/s by the weapon,
 * data/movement.json, sat on the old one): a slow walk (Alt, 1.2–1.6 m/s) 7 dB under a walk (2.3 m/s and up), an aimed
 * walk (1.9) between; a sprint 3 over; a crouched walk 9 under, a slow crouch 14.
 */
export function stepDb(speed: number, stance: Stance, sprinting: boolean): number {
  const ramp = (lo: number, hi: number) => Math.max(0, Math.min(1, (speed - lo) / (hi - lo)));
  if (stance === Stance.Crouch) return -14 + 5 * ramp(0.8, 1.5);
  return sprinting ? 3 : -7 + 7 * ramp(1.6, 2.3);
}

/** Where a magazine reload's sounds fall (s from its start): out, in, and (from empty) the bolt or slide. */
export function reloadMoments(r: ResolvedWeapon["reload"], empty: boolean): { out: number; in: number; bolt: number | null } | null {
  if (r.kind !== "magazine") return null;
  const out = (empty ? r.magOutEmptyTicks : r.magOutTacticalTicks) * DT;
  const fill = (empty ? r.refillEmptyTicks : r.refillTacticalTicks) * DT;
  const end = (empty ? r.emptyTicks : r.tacticalTicks) * DT;
  // The magazine leaves a moment before the counter says so, and goes in a moment before it refills (the hands' work).
  return { out: Math.max(0, out - 0.15), in: Math.max(out + 0.2, fill - 0.12), bolt: empty ? fill + 0.45 * (end - fill) : null };
}

interface Walker {
  x: number;
  y: number;
  z: number;
  /** The distance since the last step (m), and the last rung or rope stretch. */
  acc: number;
  climb: number;
  rope: number;
  grounded: boolean;
  /** The fastest it was falling while in the air (m/s). */
  fall: number;
  mode: PawnMode;
  stance: Stance;
  ads: boolean;
  hand: number;
  leaning: boolean;
  meleeTicks: number;
  /** A reload being heard: when it began (this frame's time, s), its slot, the moments played. */
  reload: { from: number; slot: number; empty: boolean | null; played: number; shells: number } | null;
  speed: number;
  seen: number;
}

interface Loop {
  voice: Voice;
  id: string;
  pos: Vec3;
  /** When it stops by itself (perf ms), or Infinity. */
  until: number;
  extraDb: number;
  /** When its paths are next worked out (perf ms). */
  next: number;
}

export interface AudioHost {
  sim: Sim;
  /** The pawns that are yours. */
  ownPawns(): readonly number[];
  /** The body (or drone) whose eyes you hear with: its steps are your own. */
  viewedPawn(): number;
  /** A pawn as it's drawn this frame (yours predicted, others between snapshots), or null if it isn't drawn. */
  drawn(pawnId: number): PawnState | null;
  /** The gadget table's clock as it's drawn: others' throws at the render tick, yours at the server's present. */
  ticks(): { render: number; now: number };
  /** Your controller (your own gadgets are drawn from the present). */
  me(): number;
}

export class GameAudio implements AudioSink {
  readonly acoustics: Acoustics;
  private readonly surfaces: Surfaces;
  private readonly building: ZoneBox[];
  private readonly walkers = new Map<number, Walker>();
  private readonly loops = new Map<string, Loop>();
  private readonly flights: Flights;
  private readonly flown = new Map<number, number>();
  private readonly known = new Map<number, Gadget>();
  /** The gadget table has been seen once: what's in it then was there before (a join), not just put down. */
  private primed = false;
  private listener: Vec3 = [0, 0, 0];
  private indoor = 0;
  private frameTime = 0;
  /** Your predicted events this frame, with the tick they fell in. */
  private own: { e: SimEvent; tick: number }[] = [];
  private tickInFrame = 0;
  /** The frame's length, smoothed (s): how far ahead your own sounds go. */
  private frameS = DT;
  private amb: { out: Voice | null; in: Voice | null } = { out: null, in: null };
  private readonly synth: Record<"alarm" | "chirp", AudioBuffer>;
  private readonly impactsThisShot = new Map<number, number>();
  /** This frame's paths to you, by where they start (a burst from one place is worked out once). */
  private readonly pathCache = new Map<string, SoundPaths>();

  constructor(
    readonly engine: AudioEngine,
    private readonly data: AudioData,
    private readonly host: AudioHost,
    surfaces: Surfaces,
  ) {
    const sim = host.sim;
    this.acoustics = new Acoustics(sim.R, sim.world, sim.level);
    this.surfaces = surfaces;
    this.building = zoneBoxes(sim.level.def, "building");
    this.flights = new Flights({ q: sim, rules: sim.data.gadgetRules, gravity: sim.data.movement.gravity });
    const ctx = engine.ctx;
    this.synth = { alarm: toBuffer(ctx, [alarm(ctx.sampleRate)]), chirp: toBuffer(ctx, [chirp(ctx.sampleRate)]) };
  }

  // ------------------------------------------------------------------ levels and places

  /** A placed sound's level, place and muffling where you are; null if it can't be heard. */
  private heard(id: string, pos: Vec3, extraDb = 0): PlayOptions | null {
    return this.heardFar(id, pos, extraDb)?.o ?? null;
  }

  /** …and how far it went to get to you (m: straight, or round by the openings, whichever it's heard by). */
  private heardFar(id: string, pos: Vec3, extraDb = 0): { o: PlayOptions; d: number } | null {
    const s = this.data.sounds[id];
    if (!s) return null;
    const p = this.paths(pos);
    const straight = distanceDb(p.straight.distance, s.refM, s.maxM) - p.straight.lossDb;
    const around = p.around ? distanceDb(p.around.distance, s.refM, s.maxM) - p.around.lossDb : -Infinity;
    const level = powerSum(straight, around);
    if (level + s.gainDb + extraDb < INAUDIBLE_DB) return null;
    const viaAround = around > straight;
    const d = viaAround ? p.around!.distance : p.straight.distance;
    const muffle = viaAround ? aroundHz(p.around!.lossDb) : throughHz(p.straight.lossDb);
    return {
      d,
      o: {
        pos: viaAround ? p.around!.via : pos,
        gainDb: level + extraDb,
        lowpassHz: Math.min(muffle, airHz(d)),
        // (A sound too quiet to hear here isn't worth the room's reverb: it feeds nothing.)
        reverb: level + extraDb + s.gainDb > -30 ? REVERB.world * (0.5 + 0.5 * this.indoor) : 0,
      },
    };
  }

  /** The paths from `pos` to you, once a frame for each place (to a quarter metre). */
  private paths(pos: Vec3): SoundPaths {
    const key = `${Math.round(pos[0] * 4)},${Math.round(pos[1] * 4)},${Math.round(pos[2] * 4)}`;
    let p = this.pathCache.get(key);
    if (!p) this.pathCache.set(key, (p = this.acoustics.paths(pos, this.listener)));
    return p;
  }

  /** Play a placed sound if it can be heard. */
  private at(id: string, pos: Vec3, extraDb = 0, o: PlayOptions = {}): Voice | null {
    const h = this.heard(id, pos, extraDb);
    return h ? this.engine.play(id, { ...h, ...o, gainDb: (h.gainDb ?? 0) + (o.gainDb ?? 0) }) : null;
  }

  /** Play one of your own sounds: not placed (it's where you are), a little of the room in it. */
  private mine(id: string, o: PlayOptions = {}): Voice | null {
    return this.engine.play(id, { reverb: REVERB.own * (0.5 + 0.5 * this.indoor), ...o });
  }

  private isOwn(pawnId: number): boolean {
    return this.host.ownPawns().includes(pawnId) && pawnId === this.host.viewedPawn();
  }

  /** A weapon's gun voice and pitch (audio.json `weapons`, or its class's). */
  voiceOf(w: ResolvedWeapon): { voice: string; pitch: number; pump: boolean; reload: string } {
    const cls = this.data.byClass[w.class as keyof AudioData["byClass"]] ?? this.data.byClass.assault_rifle;
    const own = this.data.weapons[w.id];
    return { voice: own?.voice ?? cls.voice, pitch: own?.pitch ?? cls.pitch ?? 1, pump: own?.pump ?? cls.pump ?? false, reload: cls.reload };
  }

  private suppressedOf(w: ResolvedWeapon): string {
    return w.class === "handgun" || w.class === "smg" || w.class === "machine_pistol" || w.class === "hand_cannon" ? "gun.suppressed.pistol" : "gun.suppressed.rifle";
  }

  private weaponOf(pawnId: number, slot: number): ResolvedWeapon | null {
    return this.host.sim.pawns.get(pawnId)?.loadout?.weapons[slot] ?? null;
  }

  // ------------------------------------------------------------------ your own predicted events

  /** Before the frame's ticks run. */
  beginTicks(): void {
    this.own = [];
    this.tickInFrame = 0;
  }

  /** A predicted tick starts (every one, events or not: an online session reports only the ticks that had some). */
  nextTick(): void {
    this.tickInFrame++;
  }

  /** What the current fresh predicted tick did (gathered; played once the frame's ticks are done, each at its moment). */
  ownEvents(events: readonly SimEvent[]): void {
    const tick = Math.max(0, this.tickInFrame - 1);
    const mine = this.host.ownPawns();
    for (const e of events) if ("pawnId" in e && mine.includes(e.pawnId)) this.own.push({ e, tick });
  }

  /**
   * The frame's ticks are done (`acc`: the time left over that no tick has had yet, s; `frameS`: the frame's length):
   * play what they did, each at the moment it happened (the frame's last tick ended `acc` ago; a shot's `frac` is where
   * in its tick it fell), plus the lead, so their spacing is the game's.
   */
  endTicks(acc = 0, frameS = DT): void {
    this.frameS += (Math.min(0.1, Math.max(0, frameS)) - this.frameS) * 0.1;
    const lead = ownLead(this.frameS);
    const n = Math.max(1, this.tickInFrame);
    const now = this.engine.now;
    for (const { e, tick } of this.own) {
      const frac = e.kind === "shot" ? e.frac : 0;
      this.ownEvent(e, Math.max(now, now + lead - acc - (n - tick - frac) * DT));
    }
    this.own = [];
  }

  private ownEvent(e: SimEvent, at: number): void {
    switch (e.kind) {
      case "shot": {
        const w = this.weaponOf(e.pawnId, e.slot);
        if (!w) return;
        const v = this.voiceOf(w);
        if (w.suppressed) this.mine(this.suppressedOf(w), { at, rate: v.pitch });
        else this.mine(`gun.${v.voice}.near`, { at, rate: v.pitch });
        this.afterShot(w, v.pump, null, at);
        return;
      }
      case "dry":
        this.mine("gun.dry", { at });
        return;
      case "meleeImpact": {
        // The knife meets what's in front of it: a body (the server judges the damage), the level, or nothing.
        const dir = viewDir(e.yaw, e.pitch);
        const body = this.bodyAlong(e.origin, dir, 1.6, e.pawnId);
        const hit = raycastLevel(this.host.sim, e.origin, dir, 1.6);
        if (body) this.mine("melee.flesh", { at });
        else if (hit) this.mine(hit.panel ? "hit.wood" : "impact.concrete", { at, gainDb: 6 });
        return;
      }
      case "swing": {
        // A hammer's blow that met something (it spent a charge): a sledgehammer on it.
        const dir = viewDir(e.yaw, e.pitch);
        this.mine(e.spent ? "melee.wall" : "melee.swing", { at });
        if (e.spent && raycastLevel(this.host.sim, e.origin, dir, 2.2)?.panel === null) this.mine("melee.brick", { at, gainDb: -4 });
        return;
      }
      case "gshot":
        this.mine("gun.suppressed.pistol", { at, rate: 1.15, gainDb: -2 });
        return;
      case "throw":
        this.mine("gadget.throw", { at });
        return;
      case "place":
        this.mine("gadget.place", { at });
        return;
      case "detonate":
      case "postToggle":
        this.mine("gun.mode", { at });
        return;
      case "pickUpGadget":
      case "pickup":
        this.mine("gadget.pickup", { at });
        return;
      case "drop":
      case "plant":
        this.mine("gadget.place", { at });
        if (e.kind === "plant") this.engine.playBuffer("defuser", this.synth.chirp, "world", { at: at + 0.25, gainDb: -10 });
        return;
      case "disable":
        this.engine.playBuffer("defuser", this.synth.chirp, "world", { at, gainDb: -8, rate: 0.75 });
        return;
      case "prod":
        this.mine("emp.zap", { at, gainDb: -8 });
        return;
      case "ping":
        this.engine.playBuffer("ping", this.synth.chirp, "own", { at, gainDb: -18, rate: 1.4 });
        return;
      case "rappelBreach":
        this.mine("body.vault", { at, gainDb: 4 });
        return;
      case "death":
        this.mine("body.fall", { at });
        return;
      default:
        return;
    }
  }

  /** What follows a shot: the pump racked, the case hitting the floor (your own: `pos` null). */
  private afterShot(w: ResolvedWeapon, pump: boolean, pos: Vec3 | null, at: number): void {
    const play = (id: string, delay: number, db: number) => (pos ? this.at(id, pos, db, { at: at + delay }) : this.mine(id, { at: at + delay, gainDb: db }));
    if (pump) play("gun.pump", 0.3, -2);
    const shotgun = w.class === "shotgun" || w.class === "slug_shotgun";
    // Cases land a little after the shot (a pump's when it's racked); the floor's own is played by the surface it's on.
    if (!pos) play(shotgun ? "gun.casing.shell" : "gun.casing.brass", (pump ? 0.6 : 0.35) + Math.random() * 0.15, 0);
  }

  // ------------------------------------------------------------------ what fxBus draws (AudioSink)

  /** Someone else's shot, now on screen from where its muzzle is drawn. */
  shot(pawnId: number, slot: number, suppressed: boolean, from: Vec3): void {
    this.impactsThisShot.set(pawnId, 0);
    if (this.isOwn(pawnId)) return;
    const w = this.weaponOf(pawnId, slot);
    if (!w) return;
    const v = this.voiceOf(w);
    if (suppressed) {
      this.at(this.suppressedOf(w), from, 0, { rate: v.pitch });
      return;
    }
    // Close and far takes crossfaded by how far the shot went to you (straight, or round by the openings).
    const close = this.heardFar(`gun.${v.voice}.close`, from);
    const far = this.heardFar(`gun.${v.voice}.far`, from);
    const d = (close ?? far)?.d ?? Infinity;
    const k = Math.max(0, Math.min(1, (FAR_M - d) / (FAR_M - CLOSE_M)));
    if (close && k > 0.01) this.engine.play(`gun.${v.voice}.close`, { ...close.o, gain: Math.sqrt(k), rate: v.pitch });
    if (far && k < 0.99) this.engine.play(`gun.${v.voice}.far`, { ...far.o, gain: Math.sqrt(1 - k), rate: v.pitch });
    if (v.pump) this.at("gun.pump", from, -2, { at: this.engine.now + 0.3 });
  }

  /** A pellet ended at `end` going along `dir`: on the level (`hit`, its mark) or in a body. */
  impact(pawnId: number, end: Vec3, dir: Vec3, hit: LevelHit | null): void {
    const n = this.impactsThisShot.get(pawnId) ?? 0;
    if (n >= IMPACTS_PER_SHOT) return;
    this.impactsThisShot.set(pawnId, n + 1);
    if (!hit) {
      if (this.bodyNear(end, pawnId)) this.at("impact.flesh", end, -2);
      return;
    }
    let kind: string;
    if (hit.panel) {
      const e = hit.panel.entry;
      const layer = hit.panel.crossing.layer;
      kind = e.info.surface === "WINDOW" ? "glass" : layer === L_STEEL || (layer === L_CORE && e.panel.coreMetal) ? "metal" : "wood";
    } else {
      const info = this.solidAt(end, dir);
      kind = info ? IMPACT_OF[this.surfaces.floorAt(end[0], end[1], end[2], info.id, info.surface)] : "concrete";
    }
    this.at(`impact.${kind}`, end);
  }

  /** A gadget went off where it was: its blast, flash, burst or cloud. */
  blast(kind: number, pos: Vec3): void {
    const id = kindId(kind) ?? "";
    const sim = this.host.sim;
    const d = sim.data.gadgets.get(id);
    const blast = d?.blast ?? (id === "gas_pipe" ? sim.data.gadgetRules.ingredients.gas_pipe.blast : undefined);
    if (blast) {
      const [sound, db] = BLASTS[id] ?? (blast.damage.fullM >= 1.5 ? ["boom.grenade", 0] : ["boom.small", 0]);
      this.at(sound, pos, db);
      if (sound !== "boom.small") this.at("boom.debris", pos, db - 2, { at: this.engine.now + 0.12 });
    } else if (d?.ringer) {
      this.at("boom.small", pos, -4);
      this.startLoop(`fire:${pos.join(",")}`, "fire.loop", pos, d.ringer.fire.seconds * 1000);
    } else if (d?.stun) this.at("boom.stun", pos);
    else if (d?.emp || id === "metal_detector") this.at("emp.zap", pos);
    else if (id === "fire_extinguisher") this.at("smoke.burst", pos, 2);
    else if (d?.cloud) {
      this.at("smoke.burst", pos);
      this.startLoop(`smoke:${pos.join(",")}`, "smoke.hiss", pos, d.cloud.seconds * 1000);
    } else if (d) this.at("boom.small", pos, -6);
  }

  /** An EMP burst (a camera's dart). */
  emp(pos: Vec3): void {
    this.at("emp.zap", pos);
  }

  /** A round from someone else's gadget in hand (Ohm's pistol), from where it's drawn. */
  round(pawnId: number, from: Vec3): void {
    if (!this.isOwn(pawnId)) this.at("gun.suppressed.pistol", from, -2, { rate: 1.15 });
  }

  // ------------------------------------------------------------------ the server's events

  server(events: readonly GameEvent[]): void {
    for (const e of events) {
      switch (e.kind) {
        case "hitConfirm":
          this.engine.play(e.killed || e.downed ? "ui.kill" : "ui.hit");
          break;
        case "damageTaken":
          if (this.host.ownPawns().includes(e.pawnId)) this.mine("impact.flesh", { gainDb: -6 });
          break;
        case "stunned":
          if (e.ring) this.stun(e.seconds);
          break;
        case "alarm": {
          const key = `alarm:${e.gadget}:${e.pos.join(",")}`;
          // On until the server says it's off (a safety limit past any real one: an off missed while joining).
          if (e.on) this.startLoop(key, null, e.pos, 180000, this.synth.alarm);
          else this.stopLoop(key);
          break;
        }
        case "ringer":
          // Your phone ringing (stage 3) until it's done or cut; a done upload rings its target's phone, where it is.
          if (e.stage === 3) this.startLoop("phone", "phone.ring", null, (e.ticks / TICK_HZ) * 1000);
          else if (e.stage === 1 || e.stage === 2) this.stopLoop("phone");
          if (e.stage === 0) this.engine.playBuffer("tablet", this.synth.chirp, "own", { gainDb: -14 });
          break;
        case "hack":
          if (e.stage !== 2) this.engine.playBuffer("tablet", this.synth.chirp, "own", { gainDb: -14, rate: e.stage === 1 ? 1.25 : 1 });
          break;
        case "droneDestroyed": {
          const s = this.host.drawn(e.pawnId);
          if (s) this.at("gadget.break", [s.x, s.y + 0.1, s.z]);
          break;
        }
        default:
          break;
      }
    }
  }

  /** Your ears after a stun: a ringing over everything muffled, fading as it wears off. */
  private stun(seconds: number): void {
    const s = Math.min(6, Math.max(0.5, seconds));
    // In your head: past the dulled ears and past the HUD's own volume.
    this.engine.playBuffer("tinnitus", toBuffer(this.engine.ctx, [tinnitus(this.engine.ctx.sampleRate, s + 0.5)]), "head", { gainDb: -12 });
    this.engine.deafen(s);
  }

  // ------------------------------------------------------------------ panels breaking and going up

  panels(ops: readonly IndexedOp[], changes: readonly PanelChange[]): void {
    const done = new Set<string>();
    ops.forEach(({ panel, op }, k) => {
      const e = this.host.sim.level.panels.list[panel];
      if (!e) return;
      const c = changes[k];
      const pos: Vec3 = [e.frame.center[0], e.frame.center[1], e.frame.center[2]];
      const once = (key: string, id: string, db = 0) => {
        if (done.has(`${panel}:${key}`)) return;
        done.add(`${panel}:${key}`);
        this.at(id, pos, db);
      };
      const surface = e.info.surface;
      switch (op.kind) {
        case "reinforce":
          once("reinforce", "reinforce.slam");
          break;
        case "barricade":
          once("barricade", op.up ? "barricade.up" : "break.wood", op.up ? 0 : -3);
          break;
        case "damage":
          if (c.broke) once("broke", surface === "WINDOW" ? "break.glass" : "break.wood");
          else if (surface !== "WINDOW") once("hit", "hit.wood", -2);
          break;
        case "cut": {
          const cells = c.removed.reduce((a, l) => a + l.length, 0);
          // A bullet's hole is its impact's (fxBus marks it); a blow's or a blast's a chunk of the wall going.
          if (cells < 6) break;
          if (op.layer === L_STEEL || (op.layer === L_CORE && e.panel.coreMetal)) once("steel", "hit.steel");
          else once("wall", surface === "WINDOW" ? "break.glass" : surface === "BARRICADE" ? "break.wood" : "break.wall", cells < 40 ? -6 : 0);
          break;
        }
      }
    });
  }

  // ------------------------------------------------------------------ every frame

  /**
   * Once a frame, after the bodies are drawn: where you hear from, and what the drawn bodies, drones and gadgets did
   * since the last frame. `now`: the frame's time (ms).
   */
  frame(now: number, camera: THREE.Camera): void {
    const dt = this.frameTime ? Math.min(0.25, Math.max(0, (now - this.frameTime) / 1000)) : 0;
    this.frameTime = now;
    const p = camera.position;
    this.listener = [p.x, p.y, p.z];
    this.pathCache.clear();
    const q = camera.quaternion;
    // The camera looks along −z, with +y up, turned by its quaternion.
    const fwd = rotate([0, 0, -1], q);
    const up = rotate([0, 1, 0], q);
    this.engine.setListener(this.listener, fwd, up);
    const inside = insideAny(this.building, p.x, p.y - 1.5, p.z) ? 1 : 0;
    this.indoor += (inside - this.indoor) * Math.min(1, dt * 2);
    this.engine.setRoom(this.indoor);
    this.beds();
    if (dt > 0) {
      for (const pawn of this.host.sim.pawns.values()) this.body(pawn, now, dt);
      for (const [id, w] of this.walkers)
        if (w.seen !== now) {
          this.walkers.delete(id);
          this.stopLoop(`drone:${id}`); // a drone gone (destroyed, picked up, not drawn) stops
        }
      this.gadgets();
    }
    this.tickLoops(now);
    this.engine.prune();
  }

  /** What one body (or drone) did since the last frame: steps, landings, rungs, rope, stance, aim, a reload's moments. */
  private body(pawn: Pawn, now: number, dt: number): void {
    const s = this.host.drawn(pawn.id);
    if (!s) return;
    const own = this.isOwn(pawn.id);
    const feet: Vec3 = [s.x, s.y + 0.05, s.z];
    if (pawn.kind === PawnKind.Drone) {
      this.drone(pawn, s, own, dt);
      return;
    }
    let w = this.walkers.get(pawn.id);
    if (!w) {
      w = { x: s.x, y: s.y, z: s.z, acc: 0, climb: 0, rope: 0, grounded: s.grounded, fall: 0, mode: s.mode, stance: s.stance, ads: !!(s.prevButtons & Btn.Ads), hand: s.hand, leaning: Math.abs(s.lean) > 0.5, meleeTicks: s.meleeTicks, reload: null, speed: 0, seen: now };
      this.walkers.set(pawn.id, w);
      return;
    }
    w.seen = now;
    const dx = s.x - w.x;
    const dy = s.y - w.y;
    const dz = s.z - w.z;
    const moved = Math.hypot(dx, dz);
    // A body this page simulates has its velocity (yours predicted; a lab's own); one between snapshots only its moves.
    const speed = pawn.proxy ? moved / dt : Math.hypot(s.vx, s.vz);
    // A jump to a new place (a respawn, a teleport, a correction's glide) isn't walking.
    if (moved > 3 || moved / dt > MAX_RUN_SPEED) w.acc = 0;
    else {
      // (Others' smoothed over a third of a second or so: a step is about that long.)
      w.speed = pawn.proxy ? w.speed + (speed - w.speed) * Math.min(1, dt * 3) : speed;
      const play = (id: string, db: number) => (own ? this.mine(id, { gainDb: db - 4, reverb: REVERB.steps }) : this.at(id, feet, db));
      if (s.mode === PawnMode.Walk && s.grounded) {
        if (!w.grounded && w.fall >= LAND_SPEED) {
          play("body.land", Math.min(6, (w.fall - LAND_SPEED) * 2));
          play(`step.${this.floorUnder(s)}`, 2);
          w.acc = 0;
        } else if (w.speed >= STEP_MIN_SPEED && s.stance !== Stance.Prone) {
          w.acc += moved;
          if (w.acc >= strideM(w.speed, s.stance)) {
            w.acc = 0;
            play(`step.${this.floorUnder(s)}`, stepDb(w.speed, s.stance, s.sprinting));
          }
        } else if (s.stance === Stance.Prone && w.speed >= 0.3) {
          w.acc += moved;
          if (w.acc >= 0.6) {
            w.acc = 0;
            play("body.cloth", -2);
          }
        }
      }
      if (s.grounded) w.fall = 0;
      else if (dy < 0) w.fall = Math.max(w.fall, -dy / dt);
      if (s.mode === PawnMode.Ladder) {
        w.climb += Math.abs(dy);
        if (w.climb >= RUNG_M) {
          w.climb = 0;
          play("ladder.rung", 0);
        }
      }
      if (s.mode === PawnMode.Rappel) {
        w.rope += Math.hypot(dx, dy, dz);
        if (w.rope >= ROPE_M) {
          w.rope = 0;
          play("rope.slide", 0);
        }
      }
      if (s.mode !== w.mode) {
        if (s.mode === PawnMode.Vault) play("body.vault", 0);
        else if (s.mode === PawnMode.Rappel) play("rope.hook", 0);
        else if (s.mode === PawnMode.Ladder) play("ladder.rung", 2);
        else if ((s.mode === PawnMode.Downed || s.mode === PawnMode.Dead) && w.mode !== PawnMode.Downed && !own) play("body.fall", 0);
      }
      if (s.stance !== w.stance) play("body.cloth", s.stance === Stance.Prone || w.stance === Stance.Prone ? 0 : -4);
      const leaning = Math.abs(s.lean) > 0.5;
      if (leaning !== w.leaning) play("body.cloth", -8);
      const ads = !!(s.prevButtons & Btn.Ads);
      if (ads && !w.ads && s.hand === Hand.Weapon) play("gun.aim", 0);
      // A gadget comes out: a grenade's pin, a device's latch; the weapon back: its swap.
      if (s.hand !== w.hand) play(s.hand === Hand.Weapon ? "gun.swap" : this.isThrowable(pawn, s.hand) ? "gadget.pin" : "gun.swap", -2);
      // Others' knives (your own swing is your prediction's meleeImpact).
      if (!own && s.meleeTicks > 0 && w.meleeTicks === 0) play("melee.swing", 0);
      w.leaning = leaning;
      w.ads = ads;
    }
    this.reload(pawn, s, w, own, feet, now);
    w.x = s.x;
    w.y = s.y;
    w.z = s.z;
    w.grounded = s.grounded;
    w.mode = s.mode;
    w.stance = s.stance;
    w.hand = s.hand;
    w.meleeTicks = s.meleeTicks;
  }

  /**
   * A reload's sounds at its moments: yours by its own clock (how far it is, the kind it is), others' from when they
   * were first seen reloading (their snapshots say only that they are), the bolt played if it's still going on past a
   * tactical reload's end (it was from empty).
   */
  private reload(pawn: Pawn, s: PawnState, w: Walker, own: boolean, feet: Vec3, now: number): void {
    if (s.wAct !== WeaponAct.Reload || s.mode === PawnMode.Dead) {
      w.reload = null;
      return;
    }
    const weapon = pawn.loadout?.weapons[s.slot];
    if (!weapon) return;
    if (!w.reload || w.reload.slot !== s.slot) w.reload = { from: own ? now - (s.actTicks / TICK_HZ) * 1000 : now, slot: s.slot, empty: own ? s.reloadKind === ReloadKind.Empty : null, played: 0, shells: 0 };
    const r = w.reload;
    const t = own ? s.actTicks / TICK_HZ : (now - r.from) / 1000;
    const v = this.voiceOf(weapon);
    const fam = v.reload;
    const play = (id: string) => (own ? this.mine(id, { gainDb: -2 }) : this.at(id, [feet[0], feet[1] + 1.1, feet[2]], 0));
    const rr = weapon.reload;
    if (rr.kind === "magazine") {
      // Others: tactical timings until it outlasts a tactical reload (then it was from empty).
      const empty = r.empty ?? t > rr.tacticalTicks * DT;
      const m = reloadMoments(rr, empty);
      if (!m) return;
      if (r.played === 0 && t >= m.out) (r.played = 1), play(`reload.${fam}.out`);
      if (r.played === 1 && t >= m.in) (r.played = 2), play(`reload.${fam}.in`);
      const boltAt = m.bolt ?? (r.empty === null ? rr.tacticalTicks * DT : Infinity);
      if (r.played === 2 && (empty || r.empty === null) && t >= boltAt && (r.empty !== null || t > rr.tacticalTicks * DT))
        (r.played = 3), play(fam === "pistol" ? "reload.pistol.slide" : `reload.${fam}.bolt`);
    } else if (rr.kind === "per_shell") {
      const extra = (own ? s.reloadKind === ReloadKind.Empty : false) ? rr.emptyExtraTicks * DT : 0;
      if (extra > 0 && r.played === 0 && t >= extra * 0.85) (r.played = 1), play("gun.pump");
      const shells = Math.floor(Math.max(0, t - extra) / (rr.perShellTicks * DT));
      while (r.shells < shells) (r.shells++, play("reload.shell"));
    }
  }

  /** A drone: its motor, pitched and as loud as it's going fast; yours not placed and louder. */
  private drone(pawn: Pawn, s: PawnState, own: boolean, dt: number): void {
    const key = `drone:${pawn.id}`;
    let w = this.walkers.get(pawn.id);
    if (!w) {
      w = { x: s.x, y: s.y, z: s.z, acc: 0, climb: 0, rope: 0, grounded: s.grounded, fall: 0, mode: s.mode, stance: s.stance, ads: false, hand: 0, leaning: false, meleeTicks: 0, reload: null, speed: 0, seen: this.frameTime };
      this.walkers.set(pawn.id, w);
    }
    w.seen = this.frameTime;
    const speed = Math.hypot(s.x - w.x, s.z - w.z) / Math.max(1e-3, dt);
    w.speed += (Math.min(6, speed) - w.speed) * Math.min(1, dt * 6);
    w.x = s.x;
    w.y = s.y;
    w.z = s.z;
    const held = s.mode === PawnMode.Held || s.mode === PawnMode.Dead;
    const k = Math.min(1, w.speed / 4);
    const pos: Vec3 = [s.x, s.y + 0.1, s.z];
    if (held) return this.stopLoop(key);
    const extraDb = -14 + 14 * k + (own ? 4 : 0);
    const rate = 0.75 + 0.6 * k;
    let loop = this.loops.get(key);
    // Driven (yours, not placed) or left where it is (placed): when that changes, it starts again as it is now.
    if (loop && (loop.voice.ended || !!loop.voice.panner === own)) {
      this.stopLoop(key);
      loop = undefined;
    }
    if (!loop) this.startLoop(key, "drone.motor", own ? null : pos, Infinity, undefined, extraDb, rate);
    else {
      loop.pos = pos;
      loop.extraDb = extraDb;
      loop.voice.set({ rate });
    }
  }

  /** The gadget table as drawn: a new throw's flight bounces, a placed device's click, a jammer's hum, a burn frame's fire. */
  private gadgets(): void {
    const sim = this.host.sim;
    const { render, now } = this.host.ticks();
    const me = this.host.me();
    const seen = new Set<number>();
    for (const g of sim.gadgets.list) {
      seen.add(g.id);
      const d = sim.data.gadgets.get(kindId(g.kind) ?? "");
      const was = this.known.get(g.id);
      const pos: Vec3 = [g.pos[0], g.pos[1], g.pos[2]];
      if (!was && this.primed && g.owner !== me && d && !d.dropped) this.at(isFlying(g) ? "gadget.throw" : "gadget.place", pos, -2);
      if (was && isFlying(was) && !isFlying(g)) this.at(d?.use.kind === "throw" ? "gadget.bounce" : "gadget.place", pos, -2);
      if (isFlying(g) && d?.use.kind === "throw") this.flightBounces(g, d, (g.owner === me ? now : render) - g.launchTick);
      // A device burning (a burn frame), or a jammer humming while it's on.
      const burning = (g.flags & GFlag.Active) !== 0 && !(g.flags & GFlag.Off) && kindId(g.kind) === "burn_frame";
      const humming = !!d?.jammer && !isFlying(g) && !(g.flags & GFlag.Off);
      this.keepLoop(`burn:${g.id}`, burning, "thermite.loop", pos);
      this.keepLoop(`hum:${g.id}`, humming, "jammer.hum", pos);
      if (was && !(was.flags & GFlag.Off) && g.flags & GFlag.Off) this.at("emp.zap", pos, -6);
      this.known.set(g.id, { ...g, pos });
    }
    for (const id of [...this.known.keys()])
      if (!seen.has(id)) {
        this.known.delete(id);
        this.flown.delete(id);
        this.stopLoop(`burn:${id}`);
        this.stopLoop(`hum:${id}`);
      }
    this.flights.prune((id) => seen.has(id));
    this.primed = true;
  }

  /** A thrown gadget's bounces so far: each sharp turn in its flight's path a clink where it was. */
  private flightBounces(g: Gadget, d: GadgetData, after: number): void {
    if (d.use.kind !== "throw" || after < 0) return;
    const f = this.flights.at(g, d.use, Math.ceil(after) + 1);
    const upTo = Math.min(f.path.length - 1, Math.floor(after));
    let from = this.flown.get(g.id) ?? 1;
    for (let i = Math.max(2, from); i <= upTo; i++) {
      const a = f.path[i - 2];
      const b = f.path[i - 1];
      const c = f.path[i];
      const v1: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const v2: Vec3 = [c[0] - b[0], c[1] - b[1], c[2] - b[2]];
      const s1 = Math.hypot(...v1);
      const s2 = Math.hypot(...v2);
      // A turn of over ~50° at speed (a bounce), not gravity's gentle curve.
      if (s1 * TICK_HZ > 1.2 && (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) < 0.65 * s1 * s2) this.at("gadget.bounce", b, Math.min(0, -12 + s1 * TICK_HZ * 1.5));
      from = i + 1;
    }
    this.flown.set(g.id, from);
  }

  /** The beds: outside's (birds, wind) and a room's tone, crossfaded as you go in and out; one not heard isn't played. */
  private beds(): void {
    const inside = this.indoor;
    const set = (v: Voice | null, id: string, gain: number, lowpass: number): Voice | null => {
      if (gain < 0.02) {
        v?.stop(0.2);
        return null;
      }
      const voice = v && !v.ended ? v : this.engine.play(id, { gain: 0 });
      voice?.set({ gain, lowpassHz: lowpass });
      return voice;
    };
    this.amb.out = set(this.amb.out, "amb.outdoor", 0.25 + 0.75 * (1 - inside), 1500 + 18500 * (1 - inside));
    this.amb.in = set(this.amb.in, "amb.indoor", inside, 20000);
  }

  // ------------------------------------------------------------------ loops

  /**
   * A loop that plays until stopped or for `ms` (placed at `pos`, or yours if null): an audio.json sound, or a
   * buffer made in code.
   */
  private startLoop(key: string, id: string | null, pos: Vec3 | null, ms: number, buffer?: AudioBuffer, extraDb = 0, rate = 1): void {
    const had = this.loops.get(key);
    // (One whose voice the engine let go, past a limit, is started again.)
    if (had && !had.voice.ended) {
      had.until = this.frameTime + ms;
      return;
    }
    this.loops.delete(key);
    // (A buffer made in code falls off with distance as a phone's ring does.)
    const def = id ?? "phone.ring";
    const h = pos ? this.heard(def, pos, extraDb) : { gainDb: extraDb };
    const o: PlayOptions = { ...(h ?? { pos, gainDb: -80 }), rate };
    const voice = buffer ? this.engine.playBuffer(key, buffer, pos ? "world" : "own", { ...o, loop: true }) : id ? this.engine.play(id, o) : null;
    if (voice) this.loops.set(key, { voice, id: def, pos: pos ?? this.listener, until: this.frameTime + ms, extraDb, next: this.frameTime + LOOP_PATHS_MS });
  }

  private stopLoop(key: string): void {
    const l = this.loops.get(key);
    if (!l) return;
    l.voice.stop(0.25);
    this.loops.delete(key);
  }

  private keepLoop(key: string, on: boolean, id: string, pos: Vec3): void {
    const l = this.loops.get(key);
    if (on && (!l || l.voice.ended)) this.startLoop(key, id, pos, Infinity);
    else if (!on && l) this.stopLoop(key);
  }

  /** Each placed loop's level and place again (you moved, it moved, a wall went); the timed ones stopped when due. */
  private tickLoops(now: number): void {
    for (const [key, l] of this.loops) {
      if (now >= l.until) {
        this.stopLoop(key);
        continue;
      }
      if (!l.voice.panner) {
        l.voice.set({ gainDb: l.extraDb });
        continue;
      }
      if (now < l.next) continue;
      l.next = now + LOOP_PATHS_MS;
      const h = this.heard(l.id, l.pos, l.extraDb);
      l.voice.set(h ? { pos: h.pos ?? l.pos, gainDb: h.gainDb, lowpassHz: h.lowpassHz } : { gainDb: -90 });
    }
  }

  // ------------------------------------------------------------------ what's where

  /** The floor under a body's feet, as a step's surface. */
  private floorUnder(s: PawnState): string {
    const sim = this.host.sim;
    const hit = raycastLevel(sim, [s.x, s.y + 0.3, s.z], [0, -1, 0], 1.2);
    if (!hit) return this.surfaces.floorAt(s.x, s.y, s.z);
    if (hit.panel) {
      const e = hit.panel.entry;
      return this.surfaces.floorAt(s.x, s.y, s.z, e.info.id, e.info.surface);
    }
    const info = this.solidAt([s.x, s.y + 0.3, s.z], [0, -1, 0]);
    return this.surfaces.floorAt(s.x, s.y, s.z, info?.id ?? null, info?.surface ?? null);
  }

  /** The level solid a short ray from `p` along `dir` meets first (its id and surface), or null. */
  private solidAt(p: Vec3, dir: Vec3): { id: string; surface: Surface } | null {
    const sim = this.host.sim;
    const back: Vec3 = [p[0] - dir[0] * 0.15, p[1] - dir[1] * 0.15, p[2] - dir[2] * 0.15];
    const ray = new sim.R.Ray({ x: back[0], y: back[1], z: back[2] }, { x: dir[0], y: dir[1], z: dir[2] });
    const hit = sim.world.castRay(ray, 1.5, true, undefined, QUERY_SOUND);
    const info = hit ? sim.level.solids.get(hit.collider.handle) : undefined;
    return info ? { id: info.id, surface: info.surface } : null;
  }

  /** A living body (not `except`) whose middle is near `p`. */
  private bodyNear(p: Vec3, except: number): boolean {
    for (const pawn of this.host.sim.pawns.values()) {
      if (pawn.id === except || pawn.kind !== PawnKind.Body) continue;
      const s = this.host.drawn(pawn.id);
      if (!s || s.mode === PawnMode.Dead) continue;
      if (Math.hypot(s.x - p[0], s.z - p[2]) < BODY_HIT_M && p[1] > s.y - 0.1 && p[1] < s.y + 2) return true;
    }
    return false;
  }

  /** The first other body along a short reach (the knife's), as drawn. */
  private bodyAlong(o: Vec3, dir: Vec3, reach: number, except: number): boolean {
    for (let t = 0.2; t <= reach; t += 0.2) if (this.bodyNear([o[0] + dir[0] * t, o[1] + dir[1] * t, o[2] + dir[2] * t], except)) return true;
    return false;
  }

  private isThrowable(pawn: Pawn, hand: number): boolean {
    const slot = handSlot(hand);
    if (slot === 0 || !pawn.loadout) return false;
    const g = slotGadget(this.host.sim.data, pawn.loadout, slot);
    return g?.use.kind === "throw";
  }

  /** What's playing, for the lab's stats and the e2e checks. */
  get stats() {
    return { ...this.engine.stats, active: this.engine.active, loops: [...this.loops.keys()], indoor: Math.round(this.indoor * 100) / 100, bank: this.engine.bank.stats };
  }

  /** Stop everything (the page is leaving). */
  dispose(): void {
    this.engine.stopAll();
    this.loops.clear();
  }

  /** (For the e2e checks: the gain a placed sound would have from `pos` where you are now, dB, or null if inaudible.) */
  levelAt(id: string, pos: Vec3): number | null {
    return this.heard(id, pos)?.gainDb ?? null;
  }
}

/** A vector turned by a quaternion. */
function rotate(v: Vec3, q: { x: number; y: number; z: number; w: number }): Vec3 {
  const { x, y, z, w } = q;
  const ix = w * v[0] + y * v[2] - z * v[1];
  const iy = w * v[1] + z * v[0] - x * v[2];
  const iz = w * v[2] + x * v[1] - y * v[0];
  const iw = -x * v[0] - y * v[1] - z * v[2];
  return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x];
}

