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
