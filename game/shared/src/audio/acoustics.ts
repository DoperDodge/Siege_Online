// How a sound gets from where it's made to where it's heard (Phase 11 M6, game/client/src/audio/DESIGN.md §4; PLAN
// §13): straight through whatever is in the way, each wall, floor and panel layer costing some of it, and round by
// the openings, a map's rooms joined by their doorways, windows, stairs and holes. A sound through an open door
// round the corner is louder than the same sound through the wall beside it, and seems to come from the door; one
// through a floor seems to come from above or below, muffled.
//
// The rooms are the map's (level.json `rooms`, floor rectangles per storey); the outside is one more room. Openings
// are found once from the geometry: every destructible panel between two rooms (a door's barricade frame, a window,
// a hatch, a soft wall or floor, whose loss follows what's left of it as it's broken), the gaps in the walls between
// rooms where nothing stands (archways, open doorways), and every staircase between storeys. A lab has no rooms:
// only the straight path counts there.
//
// Pure and deterministic over the simulation's level (the server's bots may hear by it as the clients do).
import type { Vec3 } from "../core/math.js";
import { DEG, forwardXZ } from "../core/math.js";
import { L_CORE, L_STEEL } from "../destruction/panel.js";
import type { PanelEntry } from "../destruction/panels.js";
import type { BuiltLevel } from "../level/builder.js";
import { QUERY_SOUND, type Rapier, type World } from "../physics/rapier.js";
import type { Surface } from "../data/schemas.js";
import { insideAny, zoneBoxes, type ZoneBox } from "../level/zones.js";

/** What a straight path loses going through a piece of the level (dB): a static solid by its surface, once. */
export const SOLID_LOSS_DB: Partial<Record<Surface, number>> = {
  HARD_WALL: 26,
  HARD_FLOOR: 24,
  REINFORCED_WALL: 24,
  PROP: 3,
  INGREDIENT: 2,
};
/** …and each panel layer with material where the path crosses it (dB): a skin (drywall, boards), the core (studs or joists), steel. */
export const LAYER_LOSS_DB = { skin: 4, coreWood: 3, coreMetal: 6, steel: 10, glass: 5, barricade: 2 } as const;
/** The most a straight path loses (dB): past this it's gone anyway. */
export const MAX_LOSS_DB = 60;
/** A panel between rooms, closed, as an opening (dB): what's in the way; broken, less (holeLossDb). */
const PANEL_CLOSED_DB: Partial<Record<Surface, number>> = { BARRICADE: 4, WINDOW: 7, HATCH: 16, SOFT_WALL: 12, REINFORCEABLE: 12, SOFT_FLOOR: 12 };
/** Going round an opening (diffraction) costs this much, and counts as this many metres in the search. */
const BEND_DB = 2;
/** In the search, a dB of loss weighs as much as this many metres of path. */
const DB_AS_M = 1.5;
/** How far into each room the openings between them are tested from (m). */
const PROBE_M = 0.35;
/** How far past a room's edge its neighbour is looked for (m): walls are thinner than this. */
const REACH_M = 0.75;
/** The step along a room's edge at which gaps are tested (m). */
const STEP_M = 0.25;
/** Heights above a storey's floor at which a gap must be clear (m): a doorway is open at both. */
const GAP_HEIGHTS = [1.0, 1.7];

export interface StraightPath {
  /** Metres, straight. */
  distance: number;
  /** What it lost on the way (dB, 0 in the open). */
  lossDb: number;
}

export interface AroundPath {
  /** Metres, by the openings. */
  distance: number;
  /** What it lost at the openings (dB): what's left in each, and the bends. */
  lossDb: number;
  /** The last opening before the listener: where it seems to come from. */
  via: Vec3;
  /** How many openings it went through. */
  openings: number;
}

export interface SoundPaths {
  straight: StraightPath;
  /** Round by the openings, if the rooms are joined and it's a different room (null in a lab, or the same room). */
  around: AroundPath | null;
}

interface Room {
  id: string;
  storey: number;
  rects: [number, number, number, number][];
}

interface Opening {
  a: number;
  b: number;
  pos: Vec3;
  /** A panel's index (its loss follows its state), or -1: always open. */
  panel: number;
  surface: Surface | null;
  /** Its loss now (dB; Infinity: shut). */
  lossDb: number;
  /** The panel's version the loss was worked out at. */
  version: number;
}

export class Acoustics {
  private readonly rooms: Room[] = [];
  /** The outside's node (after the rooms). */
  private readonly out: number;
  private readonly floors: number[];
  /** The building's boxes: an edge open onto nothing inside it is over a lower room (a gallery's), not the outside. */
  private readonly building: ZoneBox[];
  readonly openings: Opening[] = [];
  /** Each node's openings (indices into `openings`). */
  private readonly byNode: number[][];

  constructor(
    private readonly R: Rapier,
    private readonly world: World,
    private readonly level: BuiltLevel,
  ) {
    const def = level.def;
    const storeys = def.storeys.map((s) => s.id);
    this.floors = def.storeys.map((s) => s.floorY);
    this.building = zoneBoxes(def, "building");
    for (const r of def.rooms) {
      const storey = storeys.indexOf(r.storey);
      if (storey < 0) continue;
      this.rooms.push({ id: r.id, storey, rects: r.rects.map(([x0, z0, x1, z1]) => [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]) });
    }
    this.out = this.rooms.length;
    this.byNode = Array.from({ length: this.rooms.length + 1 }, () => []);
    if (this.rooms.length) {
      this.findPanels();
      this.findGaps();
      this.findStairs();
    }
  }

  /** The node a point is in: a room's index, or the outside's (always the outside in a lab). */
  nodeAt(p: Vec3): number {
    if (!this.rooms.length) return this.out;
    const s = this.storeyAt(p[1]);
    for (let i = 0; i < this.rooms.length; i++) {
      const r = this.rooms[i];
      if (r.storey !== s) continue;
      for (const [x0, z0, x1, z1] of r.rects) if (p[0] >= x0 && p[0] <= x1 && p[2] >= z0 && p[2] <= z1) return i;
    }
    return this.out;
  }

  /** The room's id at a point, or null outside (or in a lab). */
  roomAt(p: Vec3): string | null {
    const n = this.nodeAt(p);
    return n === this.out ? null : this.rooms[n].id;
  }

  private storeyAt(y: number): number {
    let s = 0;
    for (let i = 0; i < this.floors.length; i++) if (this.floors[i] - 0.3 <= y) s = i;
    return s;
  }

  /** Both ways a sound gets from `from` to `to`. */
  paths(from: Vec3, to: Vec3): SoundPaths {
    const straight = this.straight(from, to);
    const a = this.nodeAt(from);
    const b = this.nodeAt(to);
    return { straight, around: a === b || !this.rooms.length ? null : this.around(from, a, to, b) };
  }

  /** Straight from `from` to `to`: every static solid and every panel layer with material on the way. */
  straight(from: Vec3, to: Vec3): StraightPath {
    const d: Vec3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
    const distance = Math.hypot(d[0], d[1], d[2]);
    if (distance < 1e-3) return { distance, lossDb: 0 };
    const dir: Vec3 = [d[0] / distance, d[1] / distance, d[2] / distance];
    let loss = 0;
    const ray = new this.R.Ray({ x: from[0], y: from[1], z: from[2] }, { x: dir[0], y: dir[1], z: dir[2] });
    this.world.intersectionsWithRay(
      ray,
      distance,
      true,
      (hit) => {
        const info = this.level.solids.get(hit.collider.handle);
        if (info && !info.stair) loss += SOLID_LOSS_DB[info.surface] ?? 0;
        return loss < MAX_LOSS_DB;
      },
      undefined,
      QUERY_SOUND,
    );
    if (loss < MAX_LOSS_DB)
      for (const { entry, crossing } of this.level.panels.crossings(from, dir, distance)) {
        if (!crossing.solid) continue;
        loss += layerLoss(entry, crossing.layer);
        if (loss >= MAX_LOSS_DB) break;
      }
    return { distance, lossDb: Math.min(MAX_LOSS_DB, loss) };
  }

  /** Round by the openings from node a to node b (Dijkstra over the openings), or null if nothing joins them. */
  private around(from: Vec3, a: number, to: Vec3, b: number): AroundPath | null {
    this.refresh();
    const n = this.openings.length;
    const cost = new Float64Array(n).fill(Infinity);
    const prev = new Int32Array(n).fill(-1);
    const done = new Uint8Array(n);
    // Out of the source's room through each of its openings.
    for (const i of this.byNode[a]) {
      const o = this.openings[i];
      if (o.lossDb === Infinity) continue;
      cost[i] = dist(from, o.pos) + (o.lossDb + BEND_DB) * DB_AS_M;
    }
    let best = Infinity;
    let last = -1;
    for (;;) {
      let i = -1;
      for (let k = 0; k < n; k++) if (!done[k] && cost[k] < (i < 0 ? Infinity : cost[i])) i = k;
      if (i < 0 || cost[i] >= best) break;
      done[i] = 1;
      const o = this.openings[i];
      // Into the listener's room: on to the listener.
      if (o.a === b || o.b === b) {
        const c = cost[i] + dist(o.pos, to);
        if (c < best) [best, last] = [c, i];
      }
      for (const node of [o.a, o.b])
        for (const j of this.byNode[node]) {
          const q = this.openings[j];
          if (done[j] || q.lossDb === Infinity) continue;
          const c = cost[i] + dist(o.pos, q.pos) + (q.lossDb + BEND_DB) * DB_AS_M;
          if (c < cost[j]) [cost[j], prev[j]] = [c, i];
        }
    }
    if (last < 0) return null;
    // Walk it back: its length and loss, and the opening nearest the listener.
    let distance = dist(this.openings[last].pos, to);
    let lossDb = 0;
    let openings = 0;
    for (let i = last; i >= 0; i = prev[i]) {
      const o = this.openings[i];
      lossDb += o.lossDb + BEND_DB;
      openings++;
      distance += prev[i] >= 0 ? dist(o.pos, this.openings[prev[i]].pos) : dist(from, o.pos);
    }
    return { distance, lossDb, via: [...this.openings[last].pos] as Vec3, openings };
  }

  /** The panels' openings' losses as they are now (only the panels that changed are looked at again). */
  private refresh(): void {
    for (const o of this.openings) {
      if (o.panel < 0) continue;
      const e = this.level.panels.list[o.panel];
      if (!e || e.panel.version === o.version) continue;
      o.version = e.panel.version;
      o.lossDb = panelOpeningLoss(e, o.surface);
    }
  }

  private add(a: number, b: number, pos: Vec3, panel: number, surface: Surface | null): void {
    if (a === b) return;
    const o: Opening = { a, b, pos, panel, surface, lossDb: 0, version: -1 };
    if (panel >= 0) {
      const e = this.level.panels.list[panel];
      o.version = e.panel.version;
      o.lossDb = panelOpeningLoss(e, surface);
    }
    this.byNode[a].push(this.openings.length);
    this.byNode[b].push(this.openings.length);
    this.openings.push(o);
  }

  /** Every panel with a room on one side and another room (or the outside) on the other. */
  private findPanels(): void {
    this.level.panels.list.forEach((e, i) => {
      const { center: c, n, t } = e.frame;
      const k = t / 2 + 0.45;
      const front: Vec3 = [c[0] - n[0] * k, c[1] - n[1] * k, c[2] - n[2] * k];
      const back: Vec3 = [c[0] + n[0] * k, c[1] + n[1] * k, c[2] + n[2] * k];
      // A wall (or a window, or a door's frame) belongs to the storey its foot stands on: tested at chest height on it.
      if (Math.abs(n[1]) < 0.5 && this.floors.length) front[1] = back[1] = this.floors[this.storeyAt(c[1] - e.frame.h / 2 + 0.1)] + 1.2;
      const a = this.nodeAt(front);
      const b = this.nodeAt(back);
      if (a !== b) this.add(a, b, [c[0], c[1], c[2]], i, e.info.surface);
    });
  }

  /** The gaps in the walls between rooms (and to the outside) where nothing stands: tested along every room edge. */
  private findGaps(): void {
    const seen = new Set<string>();
    this.rooms.forEach((r, ri) => {
      const y0 = this.floors[r.storey];
      for (const [x0, z0, x1, z1] of r.rects) {
        // Each edge: where it runs, and which way is out of the room.
        const edges: { p: (s: number) => [number, number]; len: number; out: [number, number] }[] = [
          { p: (s) => [x0 + s, z0], len: x1 - x0, out: [0, -1] },
          { p: (s) => [x0 + s, z1], len: x1 - x0, out: [0, 1] },
          { p: (s) => [x0, z0 + s], len: z1 - z0, out: [-1, 0] },
          { p: (s) => [x1, z0 + s], len: z1 - z0, out: [1, 0] },
        ];
        for (const e of edges) {
          let run: { other: number; s0: number; s1: number } | null = null;
          const close = () => {
            if (!run) return;
            const mid = (run.s0 + run.s1) / 2;
            const [x, z] = e.p(mid);
            const key = [Math.min(ri, run.other), Math.max(ri, run.other), Math.round(x * 2), Math.round(z * 2)].join(",");
            if (!seen.has(key)) {
              seen.add(key);
              this.add(ri, run.other, [x + e.out[0] * 0.1, y0 + 1.2, z + e.out[1] * 0.1], -1, null);
            }
            run = null;
          };
          for (let s = STEP_M / 2; s < e.len; s += STEP_M) {
            const [x, z] = e.p(s);
            const inside: Vec3 = [x - e.out[0] * PROBE_M, y0 + 1, z - e.out[1] * PROBE_M];
            const beyond: Vec3 = [x + e.out[0] * REACH_M, y0 + 1, z + e.out[1] * REACH_M];
            const other = this.beyond(beyond, r.storey);
            const open = other !== ri && GAP_HEIGHTS.every((h) => this.clear([inside[0], y0 + h, inside[2]], [beyond[0], y0 + h, beyond[2]]));
            if (open && run && run.other === other) run.s1 = s;
            else {
              close();
              if (open) run = { other, s0: s, s1: s };
            }
          }
          close();
        }
      }
    });
  }

  /**
   * The node past a room's edge: the room or outside there, or, where that's open air inside the building (a
   * gallery's rail over a hall two storeys high), the room below it.
   */
  private beyond(p: Vec3, storey: number): number {
    const n = this.nodeAt(p);
    if (n !== this.out || !insideAny(this.building, p[0], p[1], p[2])) return n;
    for (let s = storey - 1; s >= 0; s--) {
      const below = this.nodeAt([p[0], this.floors[s] + 1, p[2]]);
      if (below !== this.out) return below;
    }
    return n;
  }

  /** Nothing at all between two points: no static solid, no prop, no panel's box (a panel is an opening of its own). */
  private clear(a: Vec3, b: Vec3): boolean {
    const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const len = Math.hypot(d[0], d[1], d[2]);
    const dir: Vec3 = [d[0] / len, d[1] / len, d[2] / len];
    let hit = false;
    const ray = new this.R.Ray({ x: a[0], y: a[1], z: a[2] }, { x: dir[0], y: dir[1], z: dir[2] });
    this.world.intersectionsWithRay(
      ray,
      len,
      true,
      () => {
        hit = true;
        return false;
      },
      undefined,
      QUERY_SOUND,
    );
    if (hit) return false;
    for (const e of this.level.panels.list) if (rayMeetsBox(a, dir, len, e.min, e.max)) return false;
    return true;
  }

  /** Every staircase whose foot and head are in different rooms (storeys): an opening halfway up it. */
  private findStairs(): void {
    for (const st of this.level.def.stairs) {
      const [fx, fz] = forwardXZ(st.yawDeg * DEG);
      const run = st.run * st.steps;
      const rise = st.rise * st.steps;
      const foot: Vec3 = [st.start[0] - fx * 0.3, st.start[1] + 0.1, st.start[2] - fz * 0.3];
      const head: Vec3 = [st.start[0] + fx * (run + 0.3), st.start[1] + rise + 0.1, st.start[2] + fz * (run + 0.3)];
      const a = this.nodeAt(foot);
      const b = this.nodeAt(head);
      if (a !== b) this.add(a, b, [st.start[0] + fx * run * 0.5, st.start[1] + rise * 0.5 + 1.2, st.start[2] + fz * run * 0.5], -1, null);
    }
  }
}

const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** What one panel layer with material costs a straight path (dB). */
export function layerLoss(e: PanelEntry, layer: number): number {
  const s = e.info.surface;
  if (s === "WINDOW") return LAYER_LOSS_DB.glass;
  if (s === "BARRICADE") return LAYER_LOSS_DB.barricade;
  if (layer === L_STEEL) return LAYER_LOSS_DB.steel;
  if (layer === L_CORE) return e.panel.coreMetal ? LAYER_LOSS_DB.coreMetal : LAYER_LOSS_DB.coreWood;
  return LAYER_LOSS_DB.skin;
}

/**
 * A panel as an opening (dB): shut, what's in it (a barricade or a pane lets a lot by; a reinforced wall nothing:
 * Infinity, the straight path is all); broken, by how much of it is open right through (every layer gone).
 */
export function panelOpeningLoss(e: PanelEntry, surface: Surface | null): number {
  const p = e.panel;
  const cells = p.layers[0]?.length ?? 0;
  let open = 0;
  let steel = 0;
  for (let i = 0; i < cells; i++) {
    let solid = false;
    for (const l of p.layers) if (l && l[i]) solid = true;
    if (!solid) open++;
    if (p.layers[L_STEEL]?.[i]) steel++;
  }
  const f = cells ? open / cells : 0;
  const hole = f > 0 ? Math.max(0, -10 * Math.log10(f)) : Infinity;
  // Reinforced (steel over most of it) and not broken through: shut.
  const closed = steel > cells * 0.25 ? Infinity : (surface && PANEL_CLOSED_DB[surface]) ?? Infinity;
  return Math.min(closed, hole);
}

/** A ray from `o` along unit `d` meets the box within `len`. */
function rayMeetsBox(o: Vec3, d: Vec3, len: number, min: Vec3, max: Vec3): boolean {
  let t0 = 0;
  let t1 = len;
  for (let k = 0; k < 3; k++) {
    if (Math.abs(d[k]) < 1e-9) {
      if (o[k] < min[k] || o[k] > max[k]) return false;
      continue;
    }
    let a = (min[k] - o[k]) / d[k];
    let b = (max[k] - o[k]) / d[k];
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a);
    t1 = Math.min(t1, b);
    if (t0 > t1) return false;
  }
  return true;
}
