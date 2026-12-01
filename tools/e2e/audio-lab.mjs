// End-to-end check of the sound (Phase 11, game/client/src/audio/DESIGN.md §8), in a real browser. The Range Lab
// offline (its room runs in a Web Worker, so shots come back as the server's shotFx, as online).
// Checks: every sound file loads and decodes; a shot of yours sounds at once (scheduled within three ticks of the
// frame it was fired in), from your own gun's near take, and its pellet's impact sounds where the mark goes; an empty
// magazine's dry click; a reload's sounds come at its moments (the magazine out before it's in, the bolt last, the
// whole within the reload's time); footsteps while walking, quieter crouched, none standing still; a sound placed
// through a wall is quieter and more muffled than the same in the open. A frag's pin, throw, bounces where it bounced
// and blast where it lay (the Gadget Lab); a reinforcement's slam and a breach charge's blast with the wall going (the
// Destruction Lab: the lab's breach tool cuts the wall without a blast, so the wall's breaking alone); online,
// another player's shots heard from where they stand. No page errors.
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
  // Walked a distance, not for a time: a page on a slow machine plays fewer ticks a second than real time (CI's: a 2 s
  // walk went 2.5 m there).
  const walk = async (cmd, metres) => {
    await page.evaluate(() => window.__lab.teleport(0, 0, 14, 0)); // off the firing line's painted strip
    await input(null);
    await sleep(400);
    const t = await time();
    await input(cmd);
    if (metres > 0) await page.waitForFunction((m) => window.__lab.net.own.z <= 14 - m, metres, { timeout: 30000, polling: 50 }).catch(() => {});
    else await sleep(1500);
    await input(null);
    const end = await time();
    // Your own steps are the ones not placed (a strafing dummy's are placed, on its track).
    return (await since(t, "step.")).filter((v) => v.pos === null && v.made <= end + 0.05);
  };
  const walking = await walk({ forward: 1 }, 5);
  const crouched = await walk({ forward: 1, stance: 1 }, 3);
  const still = await walk({}, 0);
  const mean = (vs) => vs.reduce((a, v) => a + v.gainDb, 0) / Math.max(1, vs.length);
  result.steps = { walking: walking.length, crouched: crouched.length, still: still.length, walkingDb: +mean(walking).toFixed(1), crouchedDb: +mean(crouched).toFixed(1), surface: walking[0]?.id };
  // 5 m at a walk's stride (about 1.1 m) is four or five steps; 3 m crouched (0.6 m) four or five.
  result.checks.stepsWhileWalking = walking.length >= 3 && walking.length <= 8 && walking.every((v) => v.id === "step.concrete");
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
  await page.close();

  /** A page of a lab, its sound on and loaded. */
  const openLab = async (url) => {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await p.goto(url);
    await p.waitForFunction(() => window.__lab?.net?.ready, null, { timeout: 30000 });
    await p.mouse.click(320, 180);
    await p.waitForFunction(() => {
      const b = window.__lab.audio?.stats.bank;
      return b && b.loaded + b.failed === b.files;
    }, null, { timeout: 60000 });
    return p;
  };
  const logOf = async (p, t0, prefix) => (await p.evaluate(() => window.__lab.audio.log)).filter((v) => v.made >= t0 && v.id.startsWith(prefix));
  const within = (a, b, m) => !!a && !!b && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) <= m;

  // A frag (the Gadget Lab, Cleave's): the pin as it comes out, the throw, a clink at each bounce where it bounced,
  // and its blast where it came to rest, with the debris after.
  {
    const g = await openLab(`${BASE}/labs/gadget_lab.html?autotest=1&lowgfx&op=cleave&gadgets=frag`);
    await g.evaluate(() => window.__lab.teleport(0, 0, 8, 0));
    await sleep(600);
    const t0 = await g.evaluate(() => window.__lab.audio.time);
    await g.keyboard.press("Digit3");
    await g.waitForFunction(() => window.__lab.net.hand === 1 && window.__lab.net.gAct === 0, null, { timeout: 30000 });
    await g.evaluate(() => (window.__lab.input = { buttons: 64, pitch: -0.15 }));
    await g.waitForFunction(() => window.__lab.net.table.some((x) => x.kind === "frag"), null, { timeout: 30000 });
    await g.evaluate(() => (window.__lab.input = { pitch: -0.15 }));
    await g.waitForFunction(() => window.__lab.net.table.some((x) => x.kind === "frag" && !(x.flags & 1)), null, { timeout: 30000 });
    const rest = (await g.evaluate(() => window.__lab.net.table.find((x) => x.kind === "frag"))).pos;
    await g.waitForFunction(() => !window.__lab.net.table.some((x) => x.kind === "frag"), null, { timeout: 30000 });
    await sleep(800);
    const pin = await logOf(g, t0, "gadget.pin");
    const thrown = await logOf(g, t0, "gadget.throw");
    const bounces = await logOf(g, t0, "gadget.bounce");
    const boom = await logOf(g, t0, "boom.grenade");
    const debris = await logOf(g, t0, "boom.debris");
    result.frag = { rest, pin: pin.length, thrown: thrown.length, bounces: bounces.map((b) => b.pos?.map((c) => +c.toFixed(1))), boom: boom[0]?.pos, debrisAfterS: debris[0] && boom[0] ? +(debris[0].at - boom[0].at).toFixed(3) : null };
    result.checks.fragPinAndThrow = pin.length >= 1 && thrown.length === 1 && thrown[0].pos === null && pin[0].made <= thrown[0].made;
    result.checks.fragBouncesOnItsWay = bounces.length >= 1 && bounces.every((b) => b.pos !== null && b.made >= thrown[0].made);
    result.checks.fragBlastWhereItLay = boom.length === 1 && within(boom[0].pos, rest, 0.6) && debris.length === 1 && debris[0].at > boom[0].at;
    await g.close();
  }

  // The Destruction Lab (Lull's): a reinforcement slams up on its wall; the lab's breach tool, and the wall going.
  {
    const d = await openLab(`${BASE}/labs/destruction_lab.html?autotest=1&lowgfx&op=lull`);
    await d.evaluate(() => window.__lab.teleport(2.2, 0, -5.0, 0));
    await sleep(800);
    let t0 = await d.evaluate(() => window.__lab.audio.time);
    await d.evaluate(() => (window.__lab.input = { buttons: 4 /* Interact */ }));
    await d.waitForFunction(() => window.__lab.panel("reinforce_2").reinforced !== 0, null, { timeout: 60000, polling: 200 });
    await d.evaluate(() => (window.__lab.input = null));
    await sleep(500);
    const slam = await logOf(d, t0, "reinforce.slam");
    result.reinforce = slam.map((v) => v.pos?.map((c) => +c.toFixed(1)));
    result.checks.reinforcementSlams = slam.length === 1 && slam[0].pos !== null && Math.abs(slam[0].pos[2] - -5.9) < 1.5;
    await d.evaluate(() => window.__lab.teleport(-12, 0, -4.6, 0));
    await sleep(600);
    t0 = await d.evaluate(() => window.__lab.audio.time);
    await d.keyboard.press("KeyG");
    await d.waitForFunction(() => window.__lab.panel("soft_studs").modified, null, { timeout: 10000, polling: 200 });
    await sleep(600);
    const breach = await logOf(d, t0, "boom.");
    const wall = await logOf(d, t0, "break.wall");
    result.breach = { booms: breach.map((v) => v.id), wall: wall.length };
    // (The lab's G cuts the charge's hole itself, no gadget going off: the wall's breaking is heard, no blast, as no
    // fireball is drawn. A real charge's blast is the frag's path above: fxBus's blast, as it's drawn.)
    result.checks.labBreachTheWallGoes = wall.length >= 1 && wall[0].pos !== null && breach.length === 0;
    await d.close();
  }

  // Online, two pages: B's shots are heard on A from where B is (placed, the close or the far take by the distance).
  {
    const a = await openLab(`${BASE}/labs/range_lab.html?online&autotest=1&lowgfx`);
    const room = (await a.evaluate(() => window.__lab.net)).room;
    const b = await openLab(`${BASE}/labs/range_lab.html?room=${room}&autotest=1&lowgfx`);
    await a.waitForFunction(() => window.__lab.net.players.length === 2, null, { timeout: 15000 });
    await a.evaluate(() => window.__lab.teleport(-4, 0, 20, 0));
    await b.evaluate(() => window.__lab.teleport(4, 0, 20, 0));
    await sleep(1500);
    const t0 = await a.evaluate(() => window.__lab.audio.time);
    for (let i = 0; i < 3; i++) {
      await b.evaluate(() => window.__lab.fire());
      await sleep(400);
    }
    await sleep(800);
    const heard = (await logOf(a, t0, "gun.")).filter((v) => /\.(close|far)$/.test(v.id));
    result.remote = heard.map((v) => ({ id: v.id, pos: v.pos?.map((c) => +c.toFixed(1)), gainDb: +v.gainDb.toFixed(1) }));
    result.checks.othersShotsPlacedWhereTheyAre = heard.length >= 3 && heard.every((v) => v.pos !== null && Math.abs(v.pos[0] - 4) < 1.5 && Math.abs(v.pos[2] - 20) < 1.5);
    await a.close();
    await b.close();
  }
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
