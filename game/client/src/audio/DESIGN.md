# Sound (Phase 11)

PLAN §13: audio is gameplay-critical. You should hear roughly where someone is and what room they're in, through
walls and floors, and everything you hear should happen when you see it happen. Every sound is a real recording
(CC0), apart from the few things that really are tones (a device's beep, the ringing in your ears after a stun) and the
rooms' reverb. This document is how it's built; DECISIONS D-204 to D-206 record the choices.

| File | What |
|---|---|
| `data/presentation/audio.json` | every sound: its source recordings, the cuts that make its takes, its mix; each weapon's gun voice; what each floor sounds like |
| `tools/audio/build.mjs` | fetches the recordings and builds `game/client/public/audio/<id>.<take>.mp3` and its `manifest.json` |
| `game/shared/src/audio/acoustics.ts` | how a sound gets from one place to another: straight through the level, and round by its openings |
| `audio/engine.ts` | Web Audio: buses, voices, panning, reverb, the limiter |
| `audio/bank.ts` | fetching and decoding the takes |
| `audio/gameAudio.ts` | what makes each sound, when, and how loud it is where you are |
| `audio/surfaces.ts` | what a floor sounds like underfoot (from the art's data) |
| `audio/synth.ts` | the sounds made in code |
| `audio/start.ts` | a page's sound: the context, unlocking on the first click, the settings |

## 1. What you hear

- **Guns**: each weapon has a gun voice (audio.json `weapons`, else its class's). There are ten voices, recorded from real
  guns of the same kind (§2): a 5.56 rifle, a 7.62×39 rifle, a .30-06/7.62×54 rifle, a 9 mm and a fast SMG, a 9 mm, a .45 and
  a .380 pistol, a revolver, and a 12-gauge shotgun. Each weapon is pitched a little against its voice (a bigger round lower).
  - Your own shots are the near take in stereo, not placed.
  - Everyone else's are placed, a close take within 12 m and a far one (recorded at mid distance, the bullet's crack before
    the boom) from 45 m, crossfaded between.
  - A suppressor has takes of its own (a suppressed P226's for pistols and SMGs; a suppressed rifle's for the rest).
  - Pump guns rack after each shot. Your cases land on the floor half a second later.
- **Reloads**: by family (rifle, SMG, pistol): the magazine out, the magazine in, and from empty the bolt (a pistol's
  slide); a shotgun's shells one at a time. Each sounds at the moment the weapon's own reload says (§5).
- **Dry fire**, **the fire-mode switch**, **a swap**, **aiming** (a rustle).
- **Explosions**, by gadget:
  - small breach charges: a real charge going off, with debris;
  - heavy charges and the remote charge: 4 kg of TNT;
  - grenades and the claymore: a grenade;
  - Hail's cluster and Rivet's studs: a firecracker-sized crack;
  - stuns: a CTS 7290 flashbang. Your ears ring, and the world goes dull and quiet and comes back over the stun's seconds.
  - Every big blast is followed by its debris. EMPs zap; smoke bursts and hisses for its cloud's seconds; Relay's
    payload pops and then burns.
- **Destruction**: a window's glass; a barricade's wood, hit or broken; a soft wall or floor broken by a blow or a blast
  (a sledgehammer on drywall, a brick wall coming down); a reinforcement slamming up; steel struck. A bullet's own hole
  is its impact's (below), not a break.
- **Bullets** meeting things, where their marks go: concrete and brick, wood, metal (with ricochets), glass, soft
  things, and bodies.
- **Bodies**:
  - footsteps by the floor's look (wood, concrete, carpet, tile, metal, gravel, grass, §6) and by how the body moves,
    louder the faster it goes (not in steps: others' speed is read off their drawn moves): a sprint 3 dB over a walk, a
    slow walk 7 under, an aimed walk between, a crouched walk 9 under, a slow crouch 14;
  - prone, a crawl's rustle; landings from a fall; a ladder's rungs; a rope's slide every metre on it, and its hook;
    vaults; stance and lean changes; knives; bodies falling.
- **Gadgets**: the pin as a grenade comes out, the throw, a clink at each bounce where it bounced, a placed device's
  latch. Drones run on an electric motor whose pitch and level follow their speed (yours unplaced and louder). Jammers
  hum while on, burn frames sizzle while burning, a proximity alarm's piezo sounds while it's set off, your phone rings
  while Relay's payload rings it, and a defuser chirps as it's planted.
- **The HUD**: a tick for a hit and a heavier one for a kill or a down.
- **Beds**: birds and a light wind outside, a room's tone inside, crossfaded as you go in and out (outside's muffled
  indoors).

## 2. The sounds and where they come from

All CC0, every source credited in `ASSET_SOURCES.md` (75 of them), their URLs, authors and cut points in audio.json
`sources` and `sounds`.

- **The Free Firearm Sound Library** (a crowdfunded 2013 library, CC0, OpenGameArt): studio recordings at 96 kHz/24-bit
  of 23 guns, each at near and mid distance. The gunshots are cut from these.
- **Freesound**, CC0 only, each page's licence checked by the build's list: explosions (Nox_Sound's charges with debris,
  sidohzen's 4 kg TNT, qubodup's from public-domain government footage, a vintage film library's grenade), the CTS 7290
  flashbang, full reload sequences (an M16's, an Uzi's, a 1911's), a shotgun's rack and shells, glass and wood breaking,
  a sledgehammer on drywall, footsteps on tile, metal and gravel, bodies falling, rope, an electric scooter's motor (the
  drones), a neon lamp's 50 Hz hum (the jammer), fire, a sparkler (the burn frame), a phone, ambience.
- **Kenney's packs** (Impact Sounds, RPG Audio, Interface Sounds; CC0): footsteps on wood, concrete, carpet and grass;
  impacts on wood, metal, glass and soft things; cloth, latches and clicks; the HUD's ticks.

Not used: Sonniss's GDC bundles (PLAN §13 named them). They may be used in a game but not redistributed as files, and
this repository is public.

**The build** (`npm run audio:build`; ffmpeg, and 7z or py7zr for the library's archive):
1. Each source is fetched once into `builds/audio-cache/` (the archive checked against its sha256).
2. Each sound's takes are cut, kept stereo (your own guns' near takes) or made mono. A spaced pair's left channel is
   used alone, since the two channels comb when mixed.
3. A one-shot is started at its first transient, 4 ms in, faded in over 2 ms, and faded out at its end.
4. A loop's tail is crossfaded into its head (equal power), and the loop is written with 80 ms of itself on either side,
   so that any window of its period in the decoded file loops cleanly, whatever padding a decoder adds.
5. Everything is peak-normalised to −1 dBFS and encoded as MP3 (48 kHz; VBR, quality 4 stereo and 5 mono). MP3 is the
   one format every browser's `decodeAudioData` takes.

315 takes of 110 sounds, 3.1 MB in all (budget 6 MB; the art's 15 MB is separate). The outputs are committed in plain
git (`.gitattributes`); the cache isn't. Seams were measured clean with and without a decoder's padding; cuts were
checked by their waveforms and spectrograms.

## 3. The engine

```
voice:  buffer source → lowpass → gain → panner → bus
                                   └→ send → reverb (indoor 0.75 s / outdoor 1.6 s, crossfaded)
buses:  world, own, ambience → ears (a stun's dulling) ─┐
        ui (HUD ticks, the ringing) ────────────────────┴→ master volume → limiter → speakers
```

- **Levels and places are the caller's.** The panners only place a voice (their distance model is off), so a sound
  heard round a door can come from the door while being as quiet as the whole way round makes it (§4). A placed voice
  is panned by HRTF (headphones), or equal-power for speakers (the setting).
- **Voices**: each sound has its own limit (`voices`; the oldest gives way); the engine's is 56, past which the oldest
  placed voice gives way. A sound that hasn't loaded is skipped, never queued (late is worse than missing).
- **The bank** decodes every take once the page's sound is unlocked (§3: the first click or key), a few at a time,
  guns, steps and blasts first and the beds last. A page starting up doesn't decode sound it can't play yet; on CI a
  page decoding at its start ran slow enough to miss a scripted 200 ms click. It trims each one-shot's start to its
  first transient, so a decoder's padding (some keep the encoder's delay) never delays a shot.
- **A browser starts a page's sound only after a click or a key**: the first one resumes it. A browser without Web
  Audio is silent and nothing else changes.
- **Settings**: volume, the HUD's ticks, HRTF (pause menu, Sound).
- **Made in code** (`synth.ts`): device beeps (a tone and its odd harmonics), the proximity alarm's piezo, the defuser's
  chirp, the tinnitus after a stun (a high tone over hiss), and the two rooms' impulse responses (early reflections, then
  noise falling 60 dB over the room's time, darker as it goes). All are deterministic.

## 4. Heard through walls (shared/src/audio/acoustics.ts)

Every placed sound's level at the listener comes from two paths:

- **Straight**: every static solid on the line costs its loss once (a hard wall 26 dB, a hard floor 24, a reinforced
  wall 24, a prop 3), and every panel layer with material where the line crosses it costs its own (a skin 4, a wooden core
  3, a metal one 6, steel 10, glass 5, a barricade 2). A hole is where the cells are gone, so a bullet hole lets a little
  through and a breach lets everything through. What it lost also muffles it: a lowpass from 20 kHz at 0 dB, about 2.8 kHz
  at 12, and down to 240 Hz.
- **Around**: the map's rooms (level.json `rooms`) and the outside are joined by openings, found once from the geometry:
  - every panel with a room on each side (a door's barricade frame, a window, a hatch, a soft wall or floor);
  - every gap in the walls between rooms where nothing stands (sampled along every room edge, at two heights);
  - every staircase between storeys;
  - a gallery's edge over a hall two storeys high (joined to the hall, not the outside).

  A panel's loss as an opening follows what's left of it: shut, what's in it (an empty frame 0, a barricade 4, glass 7, a
  soft wall or floor 12, a hatch 16, a reinforced wall closed); broken, by how much of it is open right through. The path
  is found by Dijkstra over the openings, each costing its loss and a bend's 2 dB. The sound seems to come from the last
  opening before you, a little muffled for each.
- The two paths' powers add. Distance is inverse (−6 dB a doubling) past the sound's `refM`, fading to nothing by its
  `maxM`. The air takes the top off far away. Indoors, the room's reverb joins in.

Millrace has 201 openings (187 panels, 14 gaps and stairs); every room is joined. A path takes about 0.6 ms, the graph
70 ms to find. Measured, from the tests:
- Warping to Spinning through their soft wall: 14 dB straight; round by the door beside it 2 dB, from the door.
- The stair hall to the office hall through brick: 26 dB straight; 2 dB round by the door.
- Up through the gallery's wooden floor: 8 dB; through the cellar's concrete slab, 24 dB.

So footsteps upstairs are heard muffled but clear, straight overhead (the done-when, PLAN §17).

A lab has no rooms: only the straight path counts there.

## 5. In time

- **Your own body** (shots, dry fire, knives, hammers, throws, placing, detonators, pings, your fall):
  - Played from your prediction's events (fresh ticks only, never a correction's replay), as its muzzle flash is.
  - A frame runs its ticks in a burst, so each event goes back to the moment it happened: the frame's last tick ended
    `acc` ago, and a shot's `frac` says where in its tick it fell. A lead is added on top: a frame's length, at least a
    tick and at most three.
  - So a burst keeps its cadence at any frame rate. A slow page's three-tick frames used to collapse it, which the unit
    test caught. About 20 ms of lead at 60 fps.
- **Everyone else's shots** sound when the frame on screen reaches their tick, with their flash and tracer:
  `render/fxBus.ts` holds them until then and tells the audio as it draws. Their pellets' impacts sound where the marks go.
- **Blasts, EMP bursts, broken panels** sound as they're drawn.
- **Bodies**: from the states as drawn this frame (yours predicted, others between their snapshots):
  - footsteps by the distance walked (a few steps a second at any speed); a body this page simulates by its velocity,
    one between snapshots by its moves (a correction's glide or a teleport doesn't walk);
  - landings, rungs, rope, vaults, stance, lean, knives, aiming, a gadget coming out.
- **Reloads**:
  - yours at the weapon's own moments (`magOut…Ticks`, `refill…Ticks`, the bolt between the refill and the end; a
    shotgun's shell each `perShellTicks`);
  - others' from when they're first seen reloading, since a snapshot says only that they are: tactical timings, with
    the bolt if it's still going past a tactical reload's end (it was from empty).
- **Gadgets**: from the gadget table as drawn. A thrown one's flight is stepped as the models step it, and each sharp
  turn in its path is a bounce, played where it happened.

## 6. Floors (audio/surfaces.ts)

What a floor sounds like is what it looks like, from the art's data rather than what's drawn, so it holds on any
graphics preset:
- a box's own style (stairs, roofs, outside items), a prop's by its class;
- the room's style;
- outside, the zones round the rooms or the storey, and the ground's layers (grass, gravel, dirt, asphalt).

The style's floor material's texture set gives the surface (audio.json `steps`), and a bullet meeting it sounds of the
same: wood, concrete (tile and gravel too), metal, soft (carpet and grass).

A lab has no art file: it's drawn in concrete, but a soft floor or a hatch is boards, a barricade wood, a prop wood and
a reinforced wall steel, as the level builds them.

## 7. Testing

- `game/client/test/audio.test.ts`:
  - the data is whole: every source known and CC0, every voice with its three layers, every texture set with a surface,
    every weapon with a voice;
  - it's built: every take's file there and the manifest matching, under budget;
  - the engine on a fake Web Audio: the transient trim, placed and unplaced, HRTF or equal-power, each sound's limit and
    the engine's, a loop's window, a stun;
  - the levels: distance, power sum, muffling, strides and step levels, a reload's moments, Millrace's floors;
  - the timing: three-tick frames keep a burst's spacing exactly, never in the past;
  - the sounds made in code.
- `game/shared/test/acoustics.test.ts`: Millrace's openings, every room joined, the gallery; a soft wall's door; brick;
  soft and concrete floors; a wall broken open becoming the way; a path's time; a lab's straight path only.
- `tools/e2e/audio-lab.mjs` (in `npm run test:e2e`), in Chromium, 18 checks:
  - every file decodes, and the context runs;
  - a shot is your near take within three ticks, its case after it, and its impact on concrete where its mark is;
  - a dry click; an empty reload's out, in and bolt in order;
  - steps while walking only, quieter crouched; a strafing dummy's steps placed on its wooden track; 26 dB less through
    a wall;
  - a frag's pin, throw, a bounce where it bounced, and its blast where it lay with the debris after;
  - a reinforcement's slam at its wall; the lab's breach tool's wall going;
  - online, another player's shots heard from where they stand.

## 8. Milestones

| | | |
|---|---|---|
| M1 | The sounds: sources, the build, the data | ✅ |
| M2 | The engine: buses, voices, panning, reverb, settings | ✅ |
| M3 | Guns: voices, suppressors, pumps, cases, dry fire, reloads, swaps | ✅ |
| M4 | Explosions, destruction, bullets meeting things | ✅ |
| M5 | Bodies: footsteps by floor and movement, ladders, ropes, vaults, stance, falls | ✅ |
| M6 | Through walls: the straight path and the openings, destruction-aware | ✅ |
| M7 | Gadgets, devices, the HUD, the beds | ✅ |
| M8 | Tests, the browser check, docs | ✅ |

Later:
- **Bots hearing by the same paths.** `bots/perceive.ts` still hears by placeholder distances (a floor halves them); the
  acoustics are shared so the server's bots can use them.
- **Voice chat** (PLAN §13: optional; WebRTC needs a TURN relay).
- **Music.**
