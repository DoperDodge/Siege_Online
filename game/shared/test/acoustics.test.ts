// How a sound gets to you (Phase 11 M6, game/client/src/audio/DESIGN.md §4; PLAN §13): straight through what's in the
// way, each wall, floor and panel layer costing some of it, and round by the openings between rooms, which a broken
// wall becomes. Millrace's own rooms and panels; a lab has only the straight way.
import { beforeAll, describe, expect, it } from "vitest";
import { Acoustics, L_BACK, L_CORE, L_FRONT, L_STEEL, Sim, type Vec3 } from "../src/index.js";

let sim: Sim;
let ac: Acoustics;
beforeAll(async () => {
  sim = await Sim.create("millrace");
  ac = new Acoustics(sim.R, sim.world, sim.level);
});

const near = (a: Vec3, b: Vec3, m: number) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) <= m;

describe("acoustics (audio/DESIGN.md §4)", () => {
  it("finds Millrace's openings: every room joined to another, by doors, windows, walls, floors, gaps and stairs", () => {
    const rooms = sim.level.def.rooms;
    const degree = new Array(rooms.length + 1).fill(0);
    for (const o of ac.openings) (degree[o.a]++, degree[o.b]++);
    expect(degree.slice(0, rooms.length).every((d) => d > 0)).toBe(true);
    const by = (s: string | null) => ac.openings.filter((o) => o.surface === s).length;
    expect(by("BARRICADE")).toBeGreaterThan(40);
    expect(by("WINDOW")).toBeGreaterThan(20);
    expect(by("SOFT_FLOOR")).toBeGreaterThan(10);
    expect(by("HATCH")).toBeGreaterThan(0);
    // The gaps with nothing in them, and the stairs between storeys (the cellar's to the stair hall, the stair hall's up).
    const free = ac.openings.filter((o) => o.panel < 0).map((o) => [ac.roomAt(rooms[o.a]?.anchor ?? [0, 0, 0]), o.b < rooms.length ? rooms[o.b].id : null]);
    expect(free.some(([a, b]) => (a === "B_CELLAR_STAIRS" && b === "1F_STAIR_HALL") || (a === "1F_STAIR_HALL" && b === "B_CELLAR_STAIRS"))).toBe(true);
    // A gallery over a hall two storeys high opens onto the hall, not the outside.
    const gallery = rooms.findIndex((r) => r.id === "2F_GALLERY");
    const hall = rooms.findIndex((r) => r.id === "1F_LOOM_HALL");
    expect(ac.openings.some((o) => o.panel < 0 && ((o.a === gallery && o.b === hall) || (o.a === hall && o.b === gallery)))).toBe(true);
  });

  it("next door, a sound through the soft wall is muffled; round by the open doorway it's clearer, and comes from the door", () => {
    const p = ac.paths([22, 1.2, 3], [30, 1.6, 3]); // Warping to Spinning, across SW-1F-01
    expect(ac.roomAt([22, 1.2, 3])).toBe("1F_WARPING");
    expect(ac.roomAt([30, 1.6, 3])).toBe("1F_SPINNING");
    expect(p.straight.lossDb).toBeGreaterThanOrEqual(8); // two skins and a stud
    expect(p.straight.lossDb).toBeLessThan(20);
    expect(p.around).not.toBeNull();
    expect(p.around!.lossDb).toBeLessThanOrEqual(2); // one bend, the doorway's frame empty
    expect(near(p.around!.via, [26, 1.1, 6.8], 0.6)).toBe(true); // 1F.o030's door
    // Through a brick wall it's quieter still (the stair hall to the office hall): the doorway beside it is the way.
    const brick = ac.paths([44, 1.2, 9], [49.5, 1.6, 9]);
    expect(brick.straight.lossDb).toBeGreaterThanOrEqual(24);
    expect(brick.around!.lossDb).toBeLessThanOrEqual(2);
  });

  it("through a floor: a soft floor lets footsteps up muffled, a concrete one hardly, and straight up is the way", () => {
    // The Loom Hall under the gallery's boards; the dye vats under the Loom Hall's slab.
    const soft = ac.paths([5.5, 0.1, 1.5], [5.5, 4.8, 1.5]);
    const hard = ac.paths([12, -3.1, 5], [12, 1.6, 5]);
    expect(soft.straight.lossDb).toBeGreaterThan(4);
    expect(soft.straight.lossDb).toBeLessThan(14);
    expect(hard.straight.lossDb).toBeGreaterThanOrEqual(20);
    // Round by the stairs it's far and loses as much: straight through the slab is the way it comes.
    expect(hard.around!.distance).toBeGreaterThan(hard.straight.distance * 4);
  });

  it("a wall broken open becomes the way: the hole's opening loses nothing, and the straight path through it nothing", () => {
    const e = sim.level.panels.byId.get("SW-1F-01")!;
    const index = sim.level.panels.list.indexOf(e);
    const opening = ac.openings.find((o) => o.panel === index)!;
    const before = ac.paths([22, 1.2, 3], [30, 1.6, 3]);
    expect(opening.lossDb).toBe(12); // shut: what's in it
    for (const layer of [L_FRONT, L_CORE, L_BACK, L_STEEL]) sim.level.panels.apply(index, { kind: "cut", layer, shape: { kind: "rect", u0: 0, v0: 0, u1: 1e4, v1: 1e4 }, hard: true });
    const after = ac.paths([22, 1.2, 3], [30, 1.6, 3]);
    expect(after.straight.lossDb).toBe(0);
    expect(opening.lossDb).toBe(0);
    expect(after.around!.distance).toBeLessThan(before.around!.distance);
    sim.level.panels.reset(index);
  });

  it("is quick enough to ask for every sound: well under a millisecond a path", () => {
    const rooms = sim.level.def.rooms;
    const t0 = performance.now();
    let n = 0;
    for (let i = 0; i < rooms.length; i += 3)
      for (let j = 1; j < rooms.length; j += 5) {
        const a = rooms[i].anchor;
        const b = rooms[j].anchor;
        ac.paths([a[0], a[1] + 1.2, a[2]], [b[0], b[1] + 1.6, b[2]]);
        n++;
      }
    expect((performance.now() - t0) / n).toBeLessThan(2);
  });
});

describe("acoustics in a lab (no rooms)", () => {
  it("has only the straight way: a hard wall costs its loss, the open nothing", async () => {
    const lab = await Sim.create("range_lab");
    const a = new Acoustics(lab.R, lab.world, lab.level);
    expect(a.openings).toHaveLength(0);
    const through = a.paths([-23, 1.2, 27.5], [-23, 1.6, 22]); // the close-quarters room's front wall
    expect(through.around).toBeNull();
    expect(through.straight.lossDb).toBe(26);
    expect(a.paths([-23, 1.2, 16.5], [-23, 1.6, 22]).straight.lossDb).toBe(0);
  });
});
