// What a floor sounds like underfoot (Phase 11 M5, audio/DESIGN.md §6), and so what a bullet meeting it sounds like:
// the texture set the art pass dresses it in (a box's own style, its room's style, the outside's zones and ground
// layers; data/maps/<map>/art.json) by audio.json `steps`. Worked out from the data, not from what's drawn, so it holds
// on any graphics preset (the art's textures may never load). A lab, which has no art file, is drawn in concrete but
// built of what the level says: a soft floor or a hatch is boards, a barricade wood, a reinforced wall steel.
import { GROUND, type ArtData, type AudioData, type BuiltLevel, type MapArt, type StepSurface, type Surface } from "@redmond/shared";

const LAB_SURFACES: Partial<Record<Surface, StepSurface>> = { SOFT_FLOOR: "wood", HATCH: "wood", BARRICADE: "wood", WINDOW: "wood", PROP: "wood", REINFORCED_WALL: "metal" };
/** The look of a lab's floors (render/levelArt.ts LAB_STYLE). */
const LAB_FLOOR = "floor_concrete";

/** What a bullet sounds like meeting each surface (impact.<kind>). */
export const IMPACT_OF: Record<StepSurface, "wood" | "concrete" | "metal" | "soft"> = {
  wood: "wood",
  concrete: "concrete",
  tile: "concrete",
  gravel: "concrete",
  metal: "metal",
  carpet: "soft",
  grass: "soft",
};

interface RoomRects {
  id: string;
  storey: number;
  rects: [number, number, number, number][];
}

export class Surfaces {
  private readonly map: MapArt | null;
  private readonly items: { re: RegExp; style: string }[] = [];
  private readonly rooms: RoomRects[] = [];
  private readonly floors: number[];
  private readonly props = new Map<string, string>();

  constructor(
    private readonly level: BuiltLevel,
    private readonly art: ArtData,
    private readonly audio: AudioData,
  ) {
    this.map = art.maps.get(level.def.id) ?? null;
    if (this.map) for (const it of this.map.items) this.items.push({ re: new RegExp(it.match), style: it.style });
    const storeys = level.def.storeys.map((s) => s.id);
    this.floors = level.def.storeys.map((s) => s.floorY);
    for (const r of level.def.rooms) {
      this.rooms.push({ id: r.id, storey: Math.max(0, storeys.indexOf(r.storey)), rects: r.rects.map(([x0, z0, x1, z1]) => [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]) });
    }
    for (const s of level.def.solids) if (s.prop) this.props.set(s.id, s.prop);
  }

  /**
   * The surface of a floor's top at (x, y, z) (y: the floor's height), given the solid it is (its id and the level's
   * surface for it, from a ray down) when known.
   */
  floorAt(x: number, y: number, z: number, solidId: string | null = null, surface: Surface | null = null): StepSurface {
    const map = this.map;
    if (!map) return (surface && LAB_SURFACES[surface]) ?? this.setStep(LAB_FLOOR);
    // A box with a style of its own (stairs, roofs, outside items), or a prop's by its class.
    if (solidId) {
      for (const it of this.items) if (it.re.test(solidId)) return this.styleStep(it.style, x, z);
      const prop = this.props.get(solidId);
      const ps = prop !== undefined ? map.props[prop] : undefined;
      if (ps) return this.styleStep(ps, x, z);
    }
    const s = this.storeyAt(y + 0.05);
    const room = this.roomAt(x, z, s);
    if (room) return this.styleStep(map.rooms[room.id] ?? map.default, x, z);
    // Outside: the first zone that takes it (near its rooms, or on its storey), else the outside's style.
    const storeyId = this.level.def.storeys[s]?.id;
    for (const zone of map.zones) {
      if (zone.storeys?.includes(storeyId ?? "")) return this.styleStep(zone.style, x, z);
      if (zone.rooms) {
        const pad = zone.padM ?? 0;
        if (this.rooms.some((r) => r.storey === s && zone.rooms!.includes(r.id) && r.rects.some(([x0, z0, x1, z1]) => x >= x0 - pad && x <= x1 + pad && z >= z0 - pad && z <= z1 + pad)))
          return this.styleStep(zone.style, x, z);
      }
    }
    return this.styleStep(map.outside, x, z);
  }

  private storeyAt(y: number): number {
    let s = 0;
    for (let i = 0; i < this.floors.length; i++) if (this.floors[i] - 0.1 <= y) s = i;
    return s;
  }

  private roomAt(x: number, z: number, storey: number): RoomRects | null {
    for (const r of this.rooms) if (r.storey === storey && r.rects.some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1)) return r;
    return null;
  }

  /** A style's floor, as a step: a floor of "ground" is the ground's topmost layer there (its base elsewhere). */
  private styleStep(styleId: string, x: number, z: number): StepSurface {
    const style = this.map?.styles[styleId];
    if (!style) return this.setStep(LAB_FLOOR);
    let material = style.floor;
    if (material === GROUND && this.map?.ground) {
      material = this.map.ground.base;
      for (const l of this.map.ground.layers) if (l.rects.some(([x0, z0, x1, z1]) => x >= Math.min(x0, x1) && x <= Math.max(x0, x1) && z >= Math.min(z0, z1) && z <= Math.max(z0, z1))) material = l.material;
    }
    return this.setStep(material);
  }

  /** A material's texture set, as a step (concrete if it's unknown). */
  private setStep(material: string): StepSurface {
    const set = this.art.materials[material]?.set;
    return (set ? this.audio.steps[set] : undefined) ?? "concrete";
  }
}
