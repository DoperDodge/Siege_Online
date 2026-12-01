// End-to-end check of the sound (Phase 11, game/client/src/audio/DESIGN.md §8), in a real browser. The Range Lab
// offline (its room runs in a Web Worker, so shots come back as the server's shotFx, as online).
// Checks: every sound file loads and decodes; a shot of yours sounds at once (scheduled within three ticks of the
// frame it was fired in), from your own gun's near take, and its pellet's impact sounds where the mark goes; an empty
// magazine's dry click; a reload's sounds come at its moments (the magazine out before it's in, the bolt last, the
// whole within the reload's time); footsteps while walking, quieter crouched, none standing still; a sound placed
// through a wall is quieter and more muffled than the same in the open; no page errors.
// Screenshots go to builds/e2e/ (gitignored). Requires `npm run build` first.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const PORT = 19700 + Math.floor(Math.random() * 400);
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = fileURLToPath(new URL("../../builds/e2e/", import.meta.url));
const SERVER = fileURLToPath(new URL("../../game/server/dist/main.js", import.meta.url));
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const server = spawn(process.execPath, [SERVER], { env: { ...process.env, PORT: String(PORT) }, stdio: ["ignore", "ignore", "inherit"] });
const result = { checks: {} };
let ok = false;
let browser;

try {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(`${BASE}/health`)).ok) break;
    } catch {}
    await sleep(100);
  }
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    // A page's sound starts on a click; here it may start at once (the click below is there too).
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"],
  });
  const page = await browser.newPage({ viewport: { width: 800, height: 450 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`${BASE}/labs/range_lab.html?autotest=1`);
  await page.waitForFunction(() => window.__lab?.net?.ready, null, { timeout: 30000 });
  await page.mouse.click(400, 225);
  // Every file loaded and decoded.
  await page.waitForFunction(() => {
    const b = window.__lab.audio?.stats.bank;
    return b && b.loaded + b.failed === b.files;
  }, null, { timeout: 60000 });
  const stats = () => page.evaluate(() => window.__lab.audio.stats);
  const s0 = await stats();
  result.bank = s0.bank;
  result.state = await page.evaluate(() => window.__lab.audio.state);
  result.checks.allFilesDecoded = s0.bank.failed === 0 && s0.bank.loaded === s0.bank.files && s0.bank.files > 300;
  result.checks.contextRunning = result.state === "running";

  const net = () => page.evaluate(() => window.__lab.net);
  const input = (v) => page.evaluate((v) => (window.__lab.input = v), v);
  const time = () => page.evaluate(() => window.__lab.audio.time);
  /** The voices started since context time `t0` (whose id starts with `prefix`). */
  const since = async (t0, prefix = "") => (await page.evaluate(() => window.__lab.audio.log)).filter((v) => v.made >= t0 && v.id.startsWith(prefix));
  const weapon = (await net()).weapon;
  result.weapon = weapon.id;

  // A shot: your own gun's near take, asked for the frame it was fired in and starting within two ticks of then; its
  // pellet's impact on the wall ahead when the server's echo of it is drawn.
  await page.evaluate(() => window.__lab.teleport(-23, 0, 22, 180)); // facing the close-quarters room's wall, 3 m off
  await input({ buttons: 8 /* Ads */ });
  await sleep(900);
  let t0 = await time();
  await page.evaluate(() => window.__lab.fire());
  await sleep(1200);
  const shotVoices = await since(t0, "gun.");
  const near = shotVoices.find((v) => /^gun\.[a-z0-9_]+\.near$/.test(v.id));
  const casing = shotVoices.find((v) => v.id === "gun.casing.brass");
  const impacts = await since(t0, "impact.");
  result.shot = { near, lagS: near ? +(near.at - near.made).toFixed(4) : null, casing: casing && +(casing.at - near.at).toFixed(3), impact: impacts[0]?.id ?? null };
  // (Placed back on its moment in the frame's ticks, plus a lead of a frame: three ticks at most, audio/gameAudio.ts ownLead.)
  result.checks.ownShotNearTakeAtOnce = !!near && near.pos === null && near.at - near.made <= 3 / 64 + 1e-6 && near.at - near.made >= 0;
  result.checks.casingAfterShot = !!casing && casing.at > near.at + 0.2 && casing.at < near.at + 0.8;
  result.checks.impactWhereMarked = impacts.length > 0 && impacts[0].id === "impact.concrete" && impacts[0].pos !== null && impacts[0].pos[2] > 24 && impacts[0].pos[2] < 25.5;

  // Empty the magazine, then a dry click; then the empty reload's sounds in order, within its time.
  await input({ buttons: 8 | 64 });
  await page.waitForFunction(() => window.__lab.net.weapon.loaded === 0, null, { timeout: 8000 }).catch(() => {});
  await input({ buttons: 8 });
  await sleep(300);
  t0 = await time();
  await page.evaluate(() => window.__lab.fire());
  await sleep(500);
  result.checks.dryClick = (await since(t0, "gun.dry")).length === 1;
  t0 = await time();
  await page.keyboard.press("KeyR");
  await page.waitForFunction(() => window.__lab.net.weapon.loaded === 30, null, { timeout: 8000 }).catch(() => {});
  await sleep(600);
  const reload = (await since(t0, "reload.")).map((v) => ({ id: v.id, at: +(v.at - t0).toFixed(3) }));
  result.reload = reload;
  const ids = reload.map((v) => v.id.split(".").pop());
  result.checks.reloadInOrder = ids.join(",") === "out,in,bolt" && reload[2].at - reload[0].at > 0.8 && reload[2].at < 6;

  // Footsteps: walking forward, a step every so often; crouched, quieter; standing still, none. And others' steps are
  // placed where they walk: the Range Lab's strafing dummy's on its wooden track.
  const walk = async (cmd, ms) => {
    await page.evaluate(() => window.__lab.teleport(0, 0, 14, 0)); // off the firing line's painted strip
    await input(null);
    await sleep(400);
    const t = await time();
    await input(cmd);
    await sleep(ms);
    await input(null);
    // Your own steps are the ones not placed (a strafing dummy's are placed, on its track).
    return (await since(t, "step.")).filter((v) => v.pos === null && v.at <= t + ms / 1000 + 0.05);
  };
  const walking = await walk({ forward: 1 }, 2000);
  const crouched = await walk({ forward: 1, stance: 1 }, 2000);
  const still = await walk({}, 1500);
  const mean = (vs) => vs.reduce((a, v) => a + v.gainDb, 0) / Math.max(1, vs.length);
  result.steps = { walking: walking.length, crouched: crouched.length, still: still.length, walkingDb: +mean(walking).toFixed(1), crouchedDb: +mean(crouched).toFixed(1), surface: walking[0]?.id };
  result.checks.stepsWhileWalking = walking.length >= 4 && walking.length <= 12 && walking.every((v) => v.id === "step.concrete");
  result.checks.crouchQuieter = crouched.length >= 2 && mean(crouched) < mean(walking) - 3;
  result.checks.noStepsStill = still.length === 0;
  const dummySteps = (await since(0, "step.")).filter((v) => v.pos !== null);
  result.steps.dummy = dummySteps.length ? { n: dummySteps.length, id: dummySteps[0].id, pos: dummySteps[0].pos.map((c) => +c.toFixed(1)) } : null;
  result.checks.othersStepsPlaced = dummySteps.length > 0 && dummySteps.every((v) => v.id === "step.wood" && Math.abs(v.pos[2] - 5) < 1.5);

  // Through a wall: a sound behind the close-quarters room's wall is quieter and muffled against one as far off in the open.
  await page.evaluate(() => window.__lab.teleport(-23, 0, 22, 0));
  await sleep(500);
  const behind = await page.evaluate(() => window.__lab.audio.levelAt("step.concrete", [-23, 0.1, 27.5]));
  const open = await page.evaluate(() => window.__lab.audio.levelAt("step.concrete", [-23, 0.1, 16.5]));
  result.wall = { behind, open };
  result.checks.quieterThroughAWall = open !== null && (behind === null || behind < open - 15);
  await page.screenshot({ path: join(OUT, "audio-lab.png") });
  ok = Object.values(result.checks).every(Boolean) && errors.length === 0;
  result.errors = errors.slice(0, 5);
} catch (e) {
  result.error = String(e?.stack ?? e);
} finally {
  await browser?.close();
  server.kill();
  console.log(JSON.stringify(result, null, 1));
  process.exit(ok ? 0 : 1);
}
