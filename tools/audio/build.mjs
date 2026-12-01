// Build the game's sound files from CC0 recordings (Phase 11, game/client/src/audio/DESIGN.md §2, data/presentation/audio.json).
//
//   npm --prefix tools/audio install       (once: fflate)
//   npm run audio:build [-- id id …]        (no ids: every sound, and stale files removed)
//
// Needs ffmpeg with libmp3lame on the PATH, and for the firearm library's .7z archive 7z/7za (p7zip) or Python's py7zr.
// Each source is fetched once into builds/audio-cache/: the archive (checked against its sha256) and unpacked; a Kenney
// pack (its page hands out a signed download link; if that fails, save the pack's zip there by hand as
// kenney-<pack>.zip); a Freesound preview (a CC0 sound's high-quality preview needs no login). Each sound's takes are
// cut, kept stereo or made mono (mixed, or one channel: a spaced pair's channels comb when mixed), started at their
// first transient (`align`), faded out (`fadeOut`), or made a seamless loop (`loop`: the take's tail crossfaded into
// its head, written with a margin of the loop on both sides so that any window of `loop` seconds in the decoded file
// loops cleanly whatever padding a decoder adds), peak-normalised and encoded to MP3: game/client/public/audio/
// <id>.<n>.mp3, with manifest.json (each sound's takes: seconds and bytes; a loop's window). The outputs are committed
// (plain git, .gitattributes); the cache isn't.
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { unzipSync } from "fflate";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const DATA = JSON.parse(readFileSync(join(ROOT, "data/presentation/audio.json"), "utf8"));
const OUT = join(ROOT, "game/client/public/audio");
const CACHE = join(ROOT, "builds/audio-cache");
const RATE = DATA.format.rate;
const PEAK = 10 ** (DATA.format.peakDb / 20);
/** A loop's file holds this much of the loop again before and after it (s): more than any MP3 decoder's padding. */
export const LOOP_MARGIN_S = 0.08;
/** An aligned take starts this long before its first transient (s), faded in over the first half of it. */
const PREROLL_S = 0.004;
/** The first transient: the first sample above this fraction of the take's peak. */
const ONSET_FRACTION = 0.03;
/** Some hosts turn away clients that don't look like a browser; this one just says what it is. */
const UA = "Mozilla/5.0 (compatible; redmond-audio-build/1.0)";

const args = process.argv.slice(2);
const only = new Set(args.filter((a) => !a.startsWith("--")));
mkdirSync(OUT, { recursive: true });
mkdirSync(CACHE, { recursive: true });

function run(cmd, argv, input) {
  const r = spawnSync(cmd, argv, { input, maxBuffer: 1 << 30 });
  if (r.error) throw new Error(`${cmd}: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`${cmd} ${argv.join(" ")}: exit ${r.status}\n${r.stderr?.toString().slice(-2000)}`);
  return r.stdout;
}
const has = (cmd) => !spawnSync(cmd, ["--help"]).error;

async function download(url, path, headers = {}) {
  const r = await fetch(url, { headers: { "user-agent": UA, ...headers } });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, buf);
  return buf;
}

/** The local file of `file` in source `key` (fetched and unpacked into the cache the first time). */
const ready = new Map();
async function sourceFile(key, file) {
  const s = DATA.sources[key];
  if (!s) throw new Error(`no source "${key}"`);
  if (!ready.has(key)) ready.set(key, prepare(key, s));
  const dir = await ready.get(key);
  const path = s.kind === "freesound" ? dir : join(dir, file);
  if (!existsSync(path)) throw new Error(`${key}: no "${file}" in it`);
  return path;
}

async function prepare(key, s) {
  if (s.kind === "freesound") {
    const path = join(CACHE, `freesound-${s.id}${s.preview.slice(s.preview.lastIndexOf("."))}`);
    if (!existsSync(path) || statSync(path).size === 0) await download(s.preview, path);
    return path;
  }
  if (s.kind === "kenney") {
    const zip = join(CACHE, `kenney-${s.pack}.zip`);
    const dir = join(CACHE, `kenney-${s.pack}`);
    if (!existsSync(zip)) {
      const id = Buffer.from(`assets/${s.pack}`).toString("hex");
      const r = await fetch(`https://kenney.nl/download-link/${id}`, { headers: { "user-agent": UA, referer: s.page } });
      const link = r.ok ? (await r.json()).url : null;
      if (!link) throw new Error(`${s.page}: no download link (HTTP ${r.status}); save the pack's zip as ${zip}`);
      await download(link, zip, { referer: s.page });
    }
    if (!existsSync(dir)) {
      for (const [name, bytes] of Object.entries(unzipSync(readFileSync(zip)))) {
        if (name.endsWith("/")) continue;
        mkdirSync(dirname(join(dir, name)), { recursive: true });
        writeFileSync(join(dir, name), bytes);
      }
    }
    return dir;
  }
  if (s.kind === "archive") {
    const arc = join(CACHE, `${key}${s.url.slice(s.url.lastIndexOf("."))}`);
    const dir = join(CACHE, key);
    if (!existsSync(arc)) await download(s.url, arc);
    const sum = createHash("sha256").update(readFileSync(arc)).digest("hex");
    if (sum !== s.sha256) throw new Error(`${s.url}: sha256 ${sum}, expected ${s.sha256}`);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
      if (has("7z")) run("7z", ["x", "-y", `-o${dir}`, arc]);
      else if (has("7za")) run("7za", ["x", "-y", `-o${dir}`, arc]);
      else run("python3", ["-I", "-c", "import py7zr,sys; py7zr.SevenZipFile(sys.argv[1]).extractall(sys.argv[2])", arc, dir]);
    }
    return dir;
  }
  throw new Error(`source "${key}": unknown kind ${s.kind}`);
}

/** A take decoded to float samples at RATE (interleaved when stereo). */
function decode(path, take, channels, sound) {
  const filters = [`highpass=f=${sound.highpass ?? 20}`];
  if (sound.lowpass) filters.push(`lowpass=f=${sound.lowpass}`);
  if (channels === 1) filters.unshift(take.channel === "left" ? "pan=mono|c0=c0" : take.channel === "right" ? "pan=mono|c0=c1" : "pan=mono|c0=0.5*c0+0.5*c1");
  const raw = run("ffmpeg", ["-v", "error", "-ss", String(take.at), "-t", String(take.dur), "-i", path, "-af", filters.join(","), "-ac", String(channels), "-ar", String(RATE), "-f", "f32le", "-"]);
  return new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4).slice();
}

const peakOf = (x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

/** From PREROLL_S before the first transient (the first sample above ONSET_FRACTION of the peak), faded in. */
function align(x, ch) {
  const limit = peakOf(x) * ONSET_FRACTION;
  let i = 0;
  while (i < x.length && Math.abs(x[i]) <= limit) i++;
  const start = Math.max(0, Math.floor(i / ch) - Math.round(PREROLL_S * RATE)) * ch;
  const y = x.slice(start);
  const fade = Math.round((PREROLL_S / 2) * RATE);
  for (let f = 0; f < fade; f++) for (let c = 0; c < ch; c++) y[f * ch + c] *= f / fade;
  return y;
}

/** A cosine fade over the last `seconds`. */
function fadeOut(x, ch, seconds) {
  const frames = x.length / ch;
  const n = Math.min(frames, Math.round(seconds * RATE));
  for (let f = 0; f < n; f++) {
    const g = 0.5 + 0.5 * Math.cos((Math.PI * (f + 1)) / n);
    for (let c = 0; c < ch; c++) x[(frames - n + f) * ch + c] *= g;
  }
  return x;
}

/**
 * A seamless loop `period` s long from a take at least that long: the take's tail past the period is crossfaded (equal
 * power) into its head, so the loop's end runs on into its start; written as [margin of the loop's end][the loop][margin
 * of its start], periodic throughout.
 */
function loop(x, ch, period) {
  const P = Math.round(period * RATE);
  const frames = x.length / ch;
  const X = Math.min(frames - P, Math.round(Math.min(0.5, period / 4) * RATE));
  if (X < Math.round(0.02 * RATE)) throw new Error(`a loop of ${period} s needs a take at least 20 ms longer`);
  const body = new Float32Array(P * ch);
  for (let f = 0; f < P; f++)
    for (let c = 0; c < ch; c++) {
      if (f < X) {
        const a = (Math.PI / 2) * (f / X);
        body[f * ch + c] = x[f * ch + c] * Math.sin(a) + x[(P + f) * ch + c] * Math.cos(a);
      } else body[f * ch + c] = x[f * ch + c];
    }
  const M = Math.round(LOOP_MARGIN_S * RATE);
  const out = new Float32Array((P + 2 * M) * ch);
  for (let f = 0; f < P + 2 * M; f++) for (let c = 0; c < ch; c++) out[f * ch + c] = body[(((f - M) % P) + P) % P * ch + c];
  return out;
}

function encode(x, ch, path) {
  const q = ch === 2 ? DATA.format.stereoQuality : DATA.format.monoQuality;
  const pcm = Buffer.from(x.buffer, x.byteOffset, x.byteLength);
  run("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(RATE), "-ac", String(ch), "-i", "-", "-c:a", "libmp3lame", "-q:a", String(q), "-map_metadata", "-1", path], pcm);
  return statSync(path).size;
}

const manifestPath = join(OUT, "manifest.json");
const old = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : { sounds: {} };
const sounds = { ...old.sounds };
let built = 0;
for (const [id, sound] of Object.entries(DATA.sounds)) {
  if (only.size && !only.has(id)) continue;
  const ch = sound.channels ?? 1;
  const takes = [];
  for (const [n, take] of sound.takes.entries()) {
    let x = decode(await sourceFile(take.src, take.file), take, ch, sound);
    if (x.length === 0) throw new Error(`${id} take ${n}: nothing at ${take.at} s`);
    if (sound.loop) x = loop(x, ch, sound.loop);
    else {
      if (sound.align !== false) x = align(x, ch);
      x = fadeOut(x, ch, sound.fadeOut ?? Math.min(0.25, x.length / ch / RATE / 4));
    }
    const peak = peakOf(x);
    if (peak < 1e-4) throw new Error(`${id} take ${n}: silent`);
    for (let i = 0; i < x.length; i++) x[i] *= PEAK / peak;
    const file = `${id}.${n}.mp3`;
    const bytes = encode(x, ch, join(OUT, file));
    takes.push({ file, seconds: Math.round((x.length / ch / RATE) * 1000) / 1000, bytes });
    built++;
  }
  sounds[id] = { channels: ch, takes, ...(sound.loop ? { loop: { start: LOOP_MARGIN_S, period: sound.loop } } : {}) };
  console.log(`${id}: ${takes.length} take(s), ${takes.reduce((a, t) => a + t.bytes, 0)} bytes`);
}
// Every sound the data no longer has, and every file no sound names, goes (a full build only).
if (!only.size) {
  for (const id of Object.keys(sounds)) if (!DATA.sounds[id]) delete sounds[id];
  const keep = new Set(Object.values(sounds).flatMap((s) => s.takes.map((t) => t.file)));
  for (const f of readdirSync(OUT)) if (f.endsWith(".mp3") && !keep.has(f)) unlinkSync(join(OUT, f));
}
const ordered = Object.fromEntries(Object.keys(DATA.sounds).filter((id) => sounds[id]).map((id) => [id, sounds[id]]));
const bytes = Object.values(ordered).reduce((a, s) => a + s.takes.reduce((b, t) => b + t.bytes, 0), 0);
writeFileSync(manifestPath, JSON.stringify({ _doc: "Built by tools/audio/build.mjs from data/presentation/audio.json: each sound's takes (seconds, bytes) and a loop's window in its file (s). Don't edit by hand.", rate: RATE, bytes, sounds: ordered }, null, 1) + "\n");
console.log(`${built} take(s) built; ${Object.keys(ordered).length} sounds, ${(bytes / 1e6).toFixed(2)} MB in all`);
