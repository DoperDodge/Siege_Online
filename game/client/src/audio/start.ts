// Sound for a page (Phase 11, audio/DESIGN.md §3): the context, the sound files loading in the background, and the
// game's sounds over them. A browser starts a page's sound only after a click or a key, so the first one resumes it,
// and the files load from then (decoding is work a page starting up shouldn't do for sound it can't play yet; the
// guns come first, in well under a second); a browser with no Web Audio plays nothing (the page carries on).
import { loadArtData, loadAudioData } from "@redmond/shared";
import { SoundBank } from "./bank.js";
import { AudioEngine } from "./engine.js";
import { GameAudio, type AudioHost } from "./gameAudio.js";
import { Surfaces } from "./surfaces.js";

export interface SoundSettings {
  masterVolume: number;
  uiVolume: number;
  hrtf: boolean;
}

export function startAudio(host: AudioHost, settings: SoundSettings): GameAudio | null {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  let ctx: AudioContext;
  try {
    ctx = new AC({ latencyHint: "interactive" });
  } catch {
    return null;
  }
  const data = loadAudioData();
  const fetchBytes = async (url: string) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
    return r.arrayBuffer();
  };
  const bank = new SoundBank(ctx, data, fetchBytes, `${import.meta.env.BASE_URL}audio/`);
  const engine = new AudioEngine(ctx, data, bank);
  const audio = new GameAudio(engine, data, host, new Surfaces(host.sim.level, loadArtData(), data));
  applySound(audio, settings);
  const load = () => {
    if (ctx.state === "running") void bank.load();
  };
  ctx.addEventListener("statechange", load);
  load();
  // Kept for the page's life, not just the first click: a browser can stop a page's sound later (iOS for a call), and
  // the next touch has to start it again.
  const unlock = () => {
    if (ctx.state !== "running") void ctx.resume();
  };
  for (const ev of ["pointerdown", "keydown", "touchend"]) addEventListener(ev, unlock, { capture: true });
  // Leaving the page: its sound stops; let go for good unless the page may come back (the back button's cache).
  addEventListener("pagehide", (e) => {
    audio.dispose();
    if (e.persisted) void ctx.suspend();
    else void ctx.close();
  });
  addEventListener("pageshow", (e) => {
    if (e.persisted) unlock();
  });
  return audio;
}

/** The settings' volumes and panning, now. */
export function applySound(audio: GameAudio | null, s: SoundSettings): void {
  if (!audio) return;
  audio.engine.setVolumes(s.masterVolume, s.uiVolume);
  audio.engine.hrtf = s.hrtf;
}
