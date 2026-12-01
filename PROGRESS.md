# PROGRESS.md

Status per phase (PLAN.md §17). Newest phase on top. Each phase lists what's done, how to test it,
known issues, and what's next.

---

## Phase 11 — Sound · 🚧 in review (branch `claude/phase-11-audio`, on top of Project Redmond; D-204–D-206)

### What's done
- **Real sounds, all CC0** (D-204): the gunshots are studio recordings of real guns (The Free Firearm Sound Library),
  everything else real recordings from Freesound and Kenney's packs: explosions with debris, a real flashbang, full
  reloads, glass and wood breaking, a sledgehammer on drywall, footsteps, bodies falling, rope, an electric motor for the
  drones. 110 sounds, 3.1 MB; every source credited in `ASSET_SOURCES.md`.
- **Every weapon sounds like its kind**:
  - ten gun voices by calibre and class, each weapon pitched a little;
  - your own gun up close in stereo; others' close or far by how far away they are (the far ones with the bullet's
    crack before the boom);
  - suppressors, pump actions, your cases hitting the floor;
  - dry fire; reloads with the magazine out, in and the bolt, at the reload's own moments; swaps and the fire-mode switch.
- **Explosions, destruction and impacts**: each gadget's blast (breach charges, heavy charges, grenades, claymores,
  Hail's cluster, Rivet's studs, the flashbang with ringing ears and the world gone dull for a few seconds, EMPs, smoke,
  fire), debris after the big ones, glass, barricades, walls breaking, reinforcements slamming up, bullets meeting
  concrete, wood, metal, glass and bodies where their marks go.
- **Footsteps by the floor's look** (wood, concrete, carpet, tile, metal, gravel, grass) and by how you move: sprinting
  louder, slow or aimed walking quieter, crouched quieter still, standing still silent. Also landings, ladders, ropes,
  vaults, stance and lean changes, knives, bodies falling.
- **Gadgets and devices**: a grenade's pin, the throw, a clink at each bounce, devices placed, drones' motors following
  their speed, the jammer's hum, burn frames sizzling, alarms, your phone ringing under Relay's payload, a defuser's
  chirps.
- **Heard through walls** (D-206):
  - through a wall a sound is quieter and muffled; round by an open door it's clearer and seems to come from the door;
  - footsteps upstairs come through a wooden floor muffled but clear, straight overhead;
  - a concrete floor lets little through;
  - a breach opens a way at once.
- **In time with what you see** (D-205): your shots sound the frame they're fired, a burst keeping its rhythm at any
  frame rate; others' shots with their muzzle flash; blasts with their fireball; breaks with their debris.
- **3D sound**: placed all round you for headphones (HRTF), or plain panning for speakers; a room's reverb indoors;
  birds and wind outside, a room's tone inside.
- **Settings** (pause menu, Sound): volume, the hit-tick volume, headphones (HRTF) on or off.

### How to test
1. `npm run dev` and open any lab (or a match). Click once: a browser starts a page's sound only after a click or a key.
2. **Range Lab**: fire each weapon (each kind sounds different; a suppressor quieter and duller); fire at the wall
   ahead and listen for the impact; empty a magazine (dry click) and reload (out, in, the bolt). Walk, crouch-walk, slow
   walk (Alt) and sprint: the steps change. Walk into the close-quarters room and back.
3. **Gadget Lab**: throw a frag (the pin, the throw, its bounces, the blast and debris); a stun (ringing, everything
   muffled for a moment); smoke (it hisses while it lasts).
4. **Destruction Lab**: reinforce a wall (the slam), break a barricade and a window, blow a breach.
5. **Millrace, two players online** (the done-when, PLAN §17): one walks upstairs while the other stands below; the
   steps come through the wooden floors from overhead, muffled. Then stand in a room next to theirs: through the wall
   they're muffled; with the door open you hear them clearer, from the door. Shots across the building are heard from
   where they are, quieter through more walls.
6. The pause menu's Sound section: try the headphones setting both ways, and the volumes.

### Known issues
- Bots still hear by their old placeholder distances (bots/perceive.ts); the new acoustics are shared, so they can hear
  through walls the same way in a later change.
- No voice chat (PLAN §13: optional), no music.
- A browser without Web Audio is silent (it's in every current browser).

### Next
Your test of the sound, then the bots hearing by the same acoustics. After that Phase 12, per PLAN §17.

---

## Project Redmond: making the game its own · 🚧 in progress (branch `claude/project-redmond`; D-183)

The game as it was before this is kept, untouched, on the `siege_online_classic` branch.

### Done so far (R1: who's who)
- **The twelve operators have new names** (their abilities work as before):

  | Attack | Ability | Defence | Ability |
  |---|---|---|---|
  | Cleave | Breaching Maul | Lull | Damper |
  | Kiln | Burn Frame | Murmur | Blood Oxygen Sensor |
  | Hail | Hailstone Drill (and the Ballistic Shield) | Vista | Blind Pane |
  | Patch | Crossover Drone | Twain | Proxy Frames |
  | Relay | Ringer | Thistle | Burr Mines |
  | Pointman | any two gadgets | Picket | any two gadgets |

  The general gadgets named after the old game are now the Heavy Breach Charge, the Remote Charge, the Feed Blocker and
  the Armoured Camera.
- **New looks for all twelve**: Cleave in a yellow hard hat and a hi-vis vest, Kiln in soot grey with a beanie and
  goggles, Hail in sand and olive with a cap, Patch in plum with grey hair and goggles, Relay in dark teal, Pointman in
  plain grey, Lull all in black, Murmur in burgundy and white, Vista in glass grey, Twain's frames dark green with a
  yellow visor, Thistle in forest green with a wide-brimmed hat, Picket in sand. (A hard hat and a wide-brimmed hat are
  new things a body can wear.)
- **Three designs that copied the old game's are replaced by our own**:
  - the **Ballistic Shield**: a tan plate the same width top to bottom, well-rounded corners, a narrow viewport slit;
  - **Twain's frame barrier**: a straight armoured front with a band of bulletproof glass at the frame's eyes and a
    short angled plate at each end, open at the sides (the same footprint as before, so the bots still get round it);
  - **Murmur's Blood Oxygen Sensor** (it reads the vibrations of lungs and blood): a slim handheld in his right hand
    with blue lights and a small readout screen; the view tints blue while it's up, and each person it picks up through
    walls shows as a glowing blue dot with rings rippling out from it, where they are, bigger the closer. Same range,
    same forward fan, a ping still shares a reading with the team.

### How to test
1. `npm run build && npm start`, http://localhost:8080 → the Gadget Lab: pick each operator (Esc) and look at them with
   the free camera, or play a match against bots.
2. **Murmur**: Z raises the Blood Oxygen Sensor; look toward the attacker dummy (through a wall too).
3. **Hail**: pick the Ballistic Shield as his primary; **Twain**: her idle frame behind its new barrier.

### In progress (R2: Millrace, our own map)
- **The map** (data/maps/millrace, its DESIGN.md): a closed textile mill by a river: the mill block over a basement,
  the office wing, the boiler house joined to the cellars by a tunnel, the yard, and the dry millrace along the west.
  Four sites (Boiler Room / Coal Store, Spinning / Mending, Dispatch / Bale Store, Drafting / Payroll), three attacker
  spawns. Version 2 (after Ulo's walk): smaller rooms and corridors instead of the big open halls, nothing in front of
  the doors and windows, spawns tucked out of sight lines.
- **Bots on Millrace**: every staircase now works both ways for them. On Millrace none could be climbed; Oregon's
  worked only because their flights had an open side. Two flights started against a wall and now have room at the
  bottom, and the map generator refuses a staircase without room to step on and off (D-184). The bot soak plays a
  round on each of the four sites with no bot stuck. Fixes it took on the way: attackers no longer change their guess
  at the site back and forth, drones route only where a drone can drive, and a bot back from its drone sets off
  straight away.
- **Matches and Bot Training are on Millrace now**: Play → Play vs bots (offline), a drill, or a match on the server.
  The greybox lab opens Millrace too (Oregon's still there as the menu's Oregon cards until it's taken off).
- **How to test now**: Play → **Play vs bots**, pick a site in the lobby and play a round; or the main menu's
  **Millrace** card (the greybox lab: Go to, the free camera, the plan view), or **Millrace online** with a friend.

- **More for Millrace**: drone holes (nine slots at floor level: into the building and between rooms on every storey)
  and a second hatch into the boiler site (from the Engine Room down into the Coal Store).
- **Millrace's own look, finished** (R2.3): its cover props are now the mill's machines and fittings, not plain boxes:
  five looms, a spinning frame, a carding engine, square dye vats, a boiler in its brickwork, the water wheel in its
  pit, a sluice gate and a heap of debris in the dry race, the plank footbridge, bales, racks of cloth bolts, a clerk's
  desk, a plan chest under a drawing board, a mending table. Outside: the yard's bales, the loading dock, the brick
  walls. Every room is dressed for a mill: notice boards, clocks, posters, shelves, pegboards of tools, rugs in the
  offices, crates and buckets on the working floors. The metal machines are drawn closed, as bullets stop at them.

### In progress (R3: eight new operators)
The plan: game/shared/src/gadgets/R3_OPERATORS.md (Ulo's calls, D-188): each keeps the role he asked for, with our
names, looks and models and his tweaks to how it works. Rivet, Ohm, Dowser and Hull attacking; Shunt, Bailiff, Latch
and Tonic defending. One at a time, each complete.
- **Ohm** (attacker; health and speed 2 / 2; AK-12 or M870, GSh-18 or PMM, a frag, smoke or breach charge): his
  **Brownout Pistol** in slot 2 (Z): a big-slide pistol with a coil shroud and a curved red-dot-style sight. Seven
  rounds, one a magazine, the magazine changed in 1.9 s like the 5.7's (you see the empty one come out of the grip and
  the next go in). A round stops at the first wall, floor, body or shield within 40 m and bursts there: every defender's
  electronic device and body within 1.5 m, through walls and floors, is off for 10 s. Aiming (right mouse) brings the
  sight to your eye: its lens is tinted blue, and in it (only in it) a blue dot sits on every device a round could
  knock out, through walls (dots, not outlines: outlines are Dowser's). His look: a dark blue work jacket with copper trim, a grey beanie, a battery pack on his back. A bot
  playing Ohm shoots the devices behind the plan's first hard breach wall before the charge goes on.
- **How to test Ohm**: the Gadget Lab or the greybox lab, pick Ohm (Esc), Z, hold right mouse to look through the
  sight; put a Damper down as a defender behind a wall first to see its dot and then knock it out. In Play vs bots,
  attack the Mill with an Ohm bot on your team.
- **Tonic** (defender, the medic; health and speed 3 / 1; UMP45 or M590A1, P229 or USP40, an armoured camera or barbed
  wire): **Second Wind**, the medic's updated version you pointed at. Every teammate wears a patch. Z raises his wrist
  monitor: it lists Auto, you and your teammates with their health (or DOWN); the mouse wheel picks, Fire sets that
  one's patch off from anywhere. On someone standing it heals 45 over 6 s; on someone down it stops the bleeding and
  gets them up 2.5 s later with 25. One teammate's patch at a time, but his own any time, and when he's down Z gets
  him back up. Five patches a round. An EMP on him stops the monitor; on a patched teammate it stops the patch. A
  patched player's health bar turns teal with SECOND WIND on it. His look: white and teal, a cap, a sling bag with a
  teal plus. A bot playing Tonic gets a downed teammate up (and heals the badly hurt) wherever they are.
- **How to test Tonic**: the Gadget Lab, pick Tonic, Z: the lab's defender dummies are his teammates on the list. In
  Play vs bots, defending with a Tonic bot: go down near your teammates and watch him bring you back.
- **Bots don't freeze or block each other in a doorway any more** (found while adding Tonic): a bot that had once
  stalled could give up on every goal after it and stand still for the rest of the round, and two teammates could wedge
  each other where only one fits. Every map's soak runs clean again.
- **Shunt** (defender, against hard breaches; health and speed 2 / 2; MP5K or M1014, P226 or Q-929, barbed wire or a
  Nitro Cell): four **Arc Packs** in slot 2 (Z), put down on the floor (0.8 s); aimed at the floor up to a metre short
  of a reinforced wall or a barricade, a pack goes against its foot. A pack there makes it live: it flickers blue and crackles on both sides, for everyone to see (barbed wire and
  shields of his side's by it too). An attacker's charge on a live surface can't be set off and is burnt out half a
  second after it's on it, whether it went on while the surface was live or was there already when the pack went live.
  So **tricking works**: pick the pack up (hold F on it), let the attacker see the wall go quiet and put his charge on,
  and put the pack back before he sets it off. Once a charge is set off (burning, drilling) it's too late. An attacker
  knifing a live surface takes 10 and is thrown back, and does nothing to it; a drone by a pack is jammed. An EMP (Ohm's
  pistol) turns a pack off for its seconds; one bullet destroys it. His look: steel blue shirt, a hi-vis vest, a cap and
  safety glasses, amber gloves, a cable reel on his back. A bot playing Shunt puts his packs at the foot of the walls
  his team reinforces, once they're reinforced.
- **Latch** (defender, the trapper; health and speed 2 / 2; Vector or SIX12 SD, C75 or SMG-12, a Nitro Cell or a
  proximity alarm): four **Snare Latches** in slot 2 (Z). Look at a door's or window's opening and hold left mouse
  (1.2 s): the latch goes on the nearer side of the frame at shin height (a window's: on its sill) and 1.5 s later a thin
  grey wire runs across the opening. The first attacker through it is caught by the leg: 35 at once and 5 a second, slowed
  to 0.7 and no sprinting, until he holds F for 1.5 s to pull it off (or goes down). The snap is loud: the defenders see
  where he is for 3 s. Drones pass under it and defenders walk through it; it's mechanical, so an EMP doesn't stop it
  and Ohm's sight doesn't show it; one bullet breaks it; Latch can take his own back (F) before it's sprung. His look:
  rust brown, a dark hood and goggles, a satchel with spare latches. A bot playing Latch traps the site's doors in prep,
  and attacking bots pull a latch off their leg when nothing's in sight.
- **Bailiff** (defender, shield and prod; health and speed 3 / 1; the **Bailiff Shield** with an SMG-11 or P229,
  barbed wire or an impact grenade): a dark slate shield from the floor to over her head, wrapping round her sides and
  over the top, so nothing of her shows past it (feet included), held with her sidearm (aim to fire it). With the
  shield up and not aiming, **click Fire to switch its prod on** (click again to switch it off): it jolts the nearest
  attacker within 4 m in front of you every third of a second: 4 damage, and he's slowed to 0.6 with no sprinting or
  vaulting for 1.2 s. The prod has 8 s of charge (on the shield line) that comes back once it's been off a second.
  **Z** takes out its set-down: hold Fire and the shield goes down on the floor as solid cover with its viewport, and
  you have your sidearm alone; hold F on it to pick it back up. **Set down, Z switches the shield's own shock on and
  off**: it jolts any attacker who comes in front of it the same way (on its own charge; an EMP switches it off). **The twist**: an EMP that reaches her while she holds the shield up shocks her: 1.5 s she
  can't move, shoot or use anything, and the prod stays off for the EMP's time (set down, it doesn't). Her look: black
  with white piping, a helmet with a face shield. A bot playing Bailiff prods attackers who come close.
- **Rivet** (attacker, the remote hard breacher; health and speed 2 / 2; UMP45 or Commando 9, P229 or USP40, a stun,
  claymore or breach charge): the **Stud Driver** in slot 2 (Z), a stubby launcher with a drum. **Your design: his hard
  breaches come in a circle, a vertical line and an X, and each is a hole you can get through.** Fire lays a salvo of
  explosive studs where you aim, on a wall, floor or hatch (soft or reinforced) up to 25 m away; **R picks the shape**
  while it's out (the HUD says which, and green dots show where the studs will go): the **Ring** (a round hole 1.4 m
  across), the **Spine** (a slot 0.8 m wide and 2 m tall) or the **Cross** (an X with a round middle). On a wall the
  salvo lines itself up whatever height you aim at: the Ring's and the Cross's bottom edge goes 0.45 m over the floor, a
  ledge you vault through (Space), and the Spine runs up from the floor, a slot you walk through. Three salvos a round,
  all three can wait at once; Z gives the detonator and **one press sets them all off together**, each cutting its
  shape through every layer, steel included (a hatch goes whole). A Damper in reach of one salvo keeps that one from
  going (the others do); a live Arc Pack burns one out; a bullet into one of its studs destroys it. His look: slate
  overalls, an orange hood, a dark visor, a drum of spare studs on his back. A bot playing Rivet lays a Spine on the
  plan's hard breach wall and sets it off from cover.
- **Dowser** (attacker, the electronics scout; health and speed 1 / 3; L85A2 or T-5 SMG, C75 Auto or P226, a smoke,
  claymore or breach charge): the **Divining Coil** in slot 2 (Z), a brass search coil on a short handle held out ahead.
  While it's up, every electronic device of the defenders' within 18 m in a 100° fan ahead of him (Arc Packs, Dampers,
  armoured cameras, alarms, Nitro Cells, the level's cameras, Twain's idle frame) shows as an amber outline, through
  walls and floors, for him alone; the gadget line says how many it reads. **Ping (T) while it's up marks the one nearest
  your crosshair for your team.** Mechanical things never show (Latch's snares, barbed wire). No weapon while it's up;
  an EMP on him empties it (NO SIGNAL). His look: field green, a wide-brimmed hat, a slim pack with a whip aerial. A bot
  playing Dowser raises the coil now and then on his way in and pings each device it finds.
- **Hull** (attacker, the full-body shield; health and speed 3 / 1; the **Hull Plate** with a P229 or 5.7 USG, a smoke,
  Impact EMP or Heavy Breach Charge): a heavy plate from the floor to just under his eyes, 0.7 m across; he looks over it
  and fires his pistol from the hip (it's never aimed). **Z braces it**: over 0.4 s its sides and top slide out until
  it covers him from the floor to over his head, a metre across, with a viewport at eye height. Braced he walks at 0.55
  (no sprint) with no weapon (his knife is the plate's shove), and a blast in front reaches him only a tenth through it
  and never knocks it aside; Z again folds it in 0.3 s. His look: dark grey, a heavy plate carrier, a helmet with a
  face shield. A bot playing Hull braces when the enemy's far off and steps in, then folds it to fight up close.
- **How to test Hull**: the Gadget Lab, pick Hull; shoot from the hip, then Z to brace and walk at the attacker dummy;
  switch to a defender and throw a grenade at his plate, braced and folded.
- **How to test Dowser**: the Gadget Lab, pick Mute and put a Damper down behind a soft wall; pick Dowser, stand in front
  of the wall, Z: its outline shows through the wall; press T to mark it. Turn round to see the lab's camera outlined.
- **Found by the soak**: a Brava bot's Kludge drone could hover at the foot of a stair for the rest of the round when a
  device it wanted to hack flickered in and out of its sights at the edge of its reach: it let go of Fire each time
  (so the hack never finished) and counted each glimpse as getting on. It now holds Fire through the whole hack once one
  starts, and leaves a device it has tried twice.
- **How to test Rivet**: the Gadget Lab, pick Rivet, Z, aim at the soft walls and press left mouse (R between presses
  for the other shapes), then Z and left mouse to set them all off; walk up to the Ring or the Cross and press Space to
  vault through, or walk through the Spine. Try one on the Reinforced wall too.
- **How to test Bailiff**: the Gadget Lab, pick Bailiff; walk up to the attacker dummy and click left mouse; Z and hold
  left mouse to set the shield down, then Z to switch its shock on. Then switch to Ohm and shoot an EMP round at her with the shield up.
- **How to test Latch**: the Gadget Lab, pick Latch, Z, look at the empty door frame and hold left mouse; switch to an
  attacker and walk through it.
- **How to test Shunt**: the Gadget Lab, pick Shunt, Z, look at the floor just in front of the Reinforced wall and hold
  left mouse (the pack goes to the wall and the section of it the pack is by lights up); switch to Thermite and put his charge on it. For tricking: put the charge on with the pack picked up, then put it back.

- **The eight against each other** (R3_OPERATORS §3): each interaction has a test in its operator's file (Ohm's round on
  Shunt's pack, Bailiff and her set-down, Latch's snare and Rivet's salvo; the packs against every attacker charge;
  Dowser's coil on the R3 devices and Twain's idle frame; Hull braced through Latch's snare; Tonic's patch and a revive
  by hand). They found nothing wrong. A browser check runs each of the eight through the Gadget Lab's own keys and HUD
  (tools/e2e/r3-lab.mjs, in CI).
- **Found by CI** (D-197): when a player's inputs ran late past the room's hold (a lag spike, or a slow computer), the
  room's copy of their body let go of the sights and straightened its lean, so the next shot took the hip's spread. It
  now keeps both as the player held them.
- **The review** (D-198): a code review across the eight found ten faults, each now fixed with a test. The ones you'd
  notice: an Arc Pack lights up only the section of a reinforced wall it stands by (it lit the whole wall); a Hailstone
  Drill on a live deployable shield is burnt out; a knockdown folds Hull's plate and switches Bailiff's prod off;
  others see Hull's plate braced; clicking the prod or switching Ohm's pistol away and back can't beat their timers; a
  drone that touches a pack can drive off again; the prod and the pack's shock respect the attacker safeguard and the
  team damage rules.

### Done (R4: cleanup)
- **Oregon is gone from the game and its tools**: the menu's Oregon cards, its data and research, the tools that
  traced it from floor plans, its furniture and outside models. The map page is Millrace's alone (main menu →
  Millrace). Everything that ran on Oregon now runs on Millrace or in a lab: the map generator's checks, the browser
  tests of the map page and of its frame budget and art, the bench (`npm run bench:map`), netsim and the bot soak.
- **A Rappel Lab** (main menu → Rappel Lab): a yard of practice buildings with every kind of wall a rope hangs on: a
  three-storey tower with a stepped gable, a house whose upper storey stands back behind a narrow ledge, walls a few
  centimetres apart, a balcony behind a railing, a roof hanging over its wall, windows to swing
  into or climb out of, a barricaded door. The rappel rules' tests play there now.
- **The code says the game's names**: operator and gadget ids, their files and the code built round them are Cleave,
  Kiln, Hail, Patch, Relay, Pointman, Lull, Murmur, Vista, Twain, Thistle and Picket, the Breaching Maul, the Burn
  Frame, the Hailstone Drill and so on. An old link (`?op=sledge`) or a saved loadout under an old name just falls back
  to the default, and Bot Training's stats per operator start afresh.
- **The docs say what the game is now**: the README, an amendment at the top of the plan, notes in the design docs.
- **The Destruction and Gadget Labs' back row** keeps its walls (1.7 m with one section, 4.1 m with three or two,
  3.3 m and 3.7 m with two), named by their width.
- **Found on the way**: the Gadget Lab's browser test pressed Fire while a gadget was still coming out on a slow machine
  (CI caught it); it now waits until the gadget is ready.

### How to test (R4)
1. Main menu: no Oregon cards; **Millrace** opens the map page (Go to, the free camera, the plan view), and **Rappel
   Lab** opens the yard: Go to → each building, then hold Space at a wall's foot or a roof edge.
2. Play vs bots on Millrace as before: everything should look and play the same, with the new names everywhere.

### Next
- The R4 review, then this pull request is ready for your look (R1–R4).

---

## Your requests after Phase 10 · ✅ done (PR #14, squash-merged into `main`; D-182)

### What's done
- **Pulse's sensor, looked through**: held up, it comes close to his face and you look **through** its screen: the
  world grey behind it, a red band sweeping across, and every heartbeat it picks up (10.5 m, in front of him, through
  walls and floors) **lights up as the band passes over it**: a ring round a red dot where that person is (the dot
  bigger the closer they are), fading until the next sweep. No numbers, no crosshair, no hands in the way. The green
  radar fan under the view is gone. An EMP stops it (NO SIGNAL); pinging with it up still shares a heartbeat with
  your team.
- **Dokkaebi picks her target**: with her tablet up it lists the defenders your team has identified (drone, camera,
  ping or scan: their operator and player, how long they stay identified, and a called one's cooldown) and the dead
  defenders' phones she can still hack. The **mouse wheel** moves the pick; **Fire** sends the Jegeo Payload to the
  picked defender wherever she's looking, or hacks the picked phone (his team's cameras for 20 s).
- **The called defender has to turn the phone off**: his phone rings; holding **Interact** takes it out (his gun goes,
  the phone is in his hands) and after 1.5 s it's off and the payload is cancelled. Let go too soon and it goes back in
  his pocket still ringing. Not off within the 7 s: it explodes (40 damage and a pool of fire for 5 s where he stood),
  and he can't use cameras for the rest of the round.
- **Ambient occlusion**: Settings → Graphics → Ambient occlusion (off by default, takes effect at once): corners,
  creases and contact shadows darker where surfaces meet. It costs frame rate.
- **The stairs and hatches you couldn't see through**: that was the ground beyond the map lying under the whole map,
  fixed with Phase 10 (#13). Looking down the stairwells shows the stairs now.

### How to test
1. `npm run build && npm start`, http://localhost:8080 → the Gadget Lab.
2. **Pulse**: pick Pulse, Z to raise the sensor, look at the attacker dummy (or a friend in a second window): the
   band sweeps across the grey screen and lights its heartbeat where it stands, through a wall too.
3. **Dokkaebi**: pick Dokkaebi, ping a defender (or drone him), Z for the tablet: he's on the list; the wheel picks,
   Fire sends. In a second window as that defender: hold F when it rings to take the phone out and turn it off, or don't
   and watch it blow.
4. **Ambient occlusion**: Esc → Settings → Graphics → tick Ambient occlusion; corners and creases darken.

### Next
Phase 11 — Audio, unless you want more changes here first.

---

## Phase 10 — Art pass · ✅ complete (PR #13, squash-merged into `main`)

The plan: game/client/src/render/DESIGN.md (D-170). Everything you see is built in code when the page loads, from the
level and the art data (data/presentation/, data/maps/oregon/art.json); the only art files are 28 CC0 photo-texture
sets and one CC0 sky, each listed in ASSET_SOURCES.md. The art is looks only: what you bump into, stand on and shoot through is exactly what it
was, and the tests hold every model to the box it stands for (a chair isn't drawn where a bullet would pass, nothing
hangs in a doorway).

| M | What | State |
|---|---|---|
| M1 | The pipeline, the textures, Settings → Graphics, the budgets on F8 | ✅ (D-170, D-171) |
| M2 | The level's materials: each room's walls, floors, ceilings and trims; the panels | ✅ (D-172) |
| M3 | Light: the sky and sun, light bounced round the rooms (baked in your browser, again round a hole), lamps, exposure | ✅ (D-173; no ambient occlusion, see Known issues) |
| M4 | Door and window frames, glass, hatches, lamp fittings | ✅ (D-174) |
| M5 | The outside: vehicles, sheds, silos, fences, the ground, woods and hills past the bounds | ✅ (D-175) |
| M6 | Furniture for the cover, each room's dressing, the cameras, the ingredients | ✅ (D-176) |
| M7 | Every weapon its own look with sights that work, the gadgets, the drone | ✅ (D-177) |
| M8 | Operators: bodies, each one's gear, every pose in third person, ragdolls | ✅ (D-179) |
| M9 | First person: your arms and hands, reloads on each weapon's timings, gadgets in hand | ✅ (D-180) |
| M10 | Performance, the review, the checks, this report | ✅ (D-181) |

Between M7 and M8: your report that Medium and High wouldn't load on any of your devices (D-178).

### M1–M2: the textures and the materials (D-170 to D-172)
- **Settings → Graphics**: Auto (High on a desktop, Low on a phone), High, Medium, Low, Greybox. A change takes effect
  when the page loads again. F8 shows the preset, the textures' size and memory, and the probes' bake.
- **28 CC0 texture sets** (Poly Haven, ambientCG): plaster, beadboard, brick, concrete, tiles, wood, checkered and
  concrete floors, carpet, linoleum, siding, barn boards, shingles, corrugated metal, grass, dirt, gravel, asphalt,
  studs, steel, fabrics…, fetched and packed by `npm run art:textures`.
- **Each room has a style**: its walls, floor and ceiling, and inside walls get a baseboard, a wainscot and a crown
  moulding. A wall's two faces wear the two rooms they face. Walls you can destroy show plasterboard over studs, steel
  on a reinforced one, planks on a barricade.

### M3: light (D-173)
- A real sky (a CC0 photo of one) with the sun where the greybox had it, haze to the horizon.
- **Light that bounces**: about 96,000 light probes over Oregon are baked in your browser when it loads (in the
  background, about 15 s here; faster on a real PC). Rooms are lit by what they can see: windows, doors, the sun on
  the floor, their lamps; a closed room is dark and a basement is dim. Open a wall and the light comes in: the probes
  round a change are baked again.
- Your eyes adapt: a dark room brightens over half a second, the yard dims.

### M4–M6: the building, the outside and the rooms (D-174 to D-176)
- **Every door and window has its frame** (casings, linings, sills), glass with glazing bars, hatches their tops, lamps
  their fittings.
- **The outside**: picket fences, sheds, the booth, silos and tanks, trailers, the container, the bus wreck, vans,
  the box truck, cars, wrecks, the excavator, the generator, cable reels, lumber, tyre stacks, garden beds, the
  greenhouse; grass, dirt, gravel and the street's asphalt; pine woods and a ring of hills past the map's edge.
- **Furniture** for the 29 cover props (tables, pews, sofas, the kitchen counters and island, bookcases, washers,
  freezers, beds and bunks…), each the size of the cover it stands for (within 3 cm). **Dressing**: pictures, posters,
  shelves, clocks, rugs and low clutter by room, never in a doorway, on a wall you can destroy, or in front of
  furniture.
- The cameras and the defuser's ingredients are modelled.

### M7: weapons, gadgets, the drone (D-177)
- **Every weapon has its own look**, one of 13 kinds built in code (rifles, an AK, bullpups, SMGs, machine pistols,
  pump, semi, revolver and double shotguns, pistols, LMGs…), with its own barrel, stock, handguard and magazine, and
  every attachment (sights, muzzles, grips, the laser). **The sights work as sights**: the iron sights' post and ring
  sit exactly on the line you aim along, and a red dot's window is clear.
- **Every gadget** (22 kinds) and both drones are modelled at the size they're hit by; a big placed gadget is carried
  packed (a rolled charge, a folded shield, coiled wire), and the drone's wheels turn as it drives.

### Between: Medium and High not loading (your report, D-178)
- The level's shader used 19 textures; real graphics cards (and Windows' Direct3D) allow 16, the software renderer
  here allows 32, so it only failed on real devices. Now 11 at High. A browser test holds every shader to what every
  graphics card must allow, and a preset that still can't load falls back to Low and says so.

### M8: operators (D-179)
- **Bodies built round the hitboxes**, so what you see is what you hit: a head, a chest, arms and legs that bend with
  every stance, crouch, prone and lean. Each of the 12 operators has their own colours and gear: helmets, caps and
  hoods, goggles and gas masks, vests, pads, and what they carry on their backs.
- **Every pose from the game's state**: the gun shouldered and pointed exactly where they look, aimed down the
  sights, sprinting, swapping, reloading on the weapon's timings, the knife; gadgets carried, thrown, placed, held up,
  the hammer swung; walking and running in any direction without feet sliding; ladders, the rope, knocked down,
  reviving, reinforcing, planting. **Dying**: a ragdoll falls from the pose they died in.

### M9: first person (D-180)
- **Your own arms and gloved hands**, dressed as your operator: the right on the grip, the left under the handguard
  (or on a front grip). **Reloads on each weapon's timings**: the gun comes up and over, your hand takes the magazine
  out and brings the next, and slaps the bolt release from empty; shotguns are fed a shell at a time. The knife in
  your fist; gadgets in your palm, held up in both hands, or the hammer swung.

### M10: performance, the review, the checks (D-181)
- **A depth pre-pass** (Medium and High): the walls, floors and furniture are drawn once into the depth buffer before
  the full picture, so the expensive lighting is worked out once a pixel rather than once for every wall behind it.
  In the software renderer here it takes 15–20 % off High's frame in the busy rooms. It costs 40–60 % more draw
  calls (more of your CPU's time each frame), so it's yours to compare on your PC: add `?prepass=0` to the
  Oregon lab's link (and `?aa=0` for antialiasing off).
- **The numbers** at High in six views of Oregon: 139–872 draw calls (the budget is 1,500), about 650k triangles
  (3 M), 448 MB of textures (600 MB); at Low at most 622 draws, about 300k triangles, 112 MB. The art's browser test
  now fails if a preset goes over. **F8** also shows how much of the page's work each frame is drawing.
- **No LODs**: the triangles are a fifth of the budget and aren't what costs; a body is 5.5–7.4k triangles.
- **Blowing a hole relights faster**: the rebake no longer copies all the light data (73 MB) on the page's thread,
  only what changed.
- **The review** (a reviewer for each area; every finding fixed but the small ones under Known issues):
  - Light: falling back to Low frees High's shadow map; a graphics context lost while the art loads is waited out
    and the art loaded again (it was taken for a card that can't do High); anything failing part way undoes the
    whole load; the sky's reflections come back after the context is restored (they went black); a failed texture
    or light-baking worker stops the load and says why instead of waiting for ever; the eye adapts only to the room
    you're in.
  - Bodies: **other players now stride, aim, reload and knife** as yours does (two spare bits in the snapshot say
    when someone is reloading or knifing); a ragdoll no longer leaps out of a floor, a body first seen dead lies still
    at once and falls again if the floor under it is blown away; no sliding feet strafing; hands and feet go rung to
    rung on a ladder.
  - Weapons and first person: shotguns no longer pull a hidden tube out of the gun: shells go in at the loading
    port (the BOSG's into its breech, the SIX12's into its cylinder); your hand takes a magazine by its side, not from
    inside it; front grips (the MP5K's, the Scorpion's, the Vector's magazine, a fitted vertical grip) get your hand;
    reloads ease in and out, and aiming during one keeps the gun straight; no gun in your hands on a ladder or while
    reinforcing, reviving, barricading or planting (you can't shoot then); a gadget rests in your palm instead of
    floating over it.
  - Level models: the ground past the map no longer covers the stairwells, the bunker's outside stairs and broken
    hatches into the basement (you saw a floor there); vehicles, fences, tyres, lumber and the cable reels are closed
    down to the ground where they stop bullets and drones (no more seeing feet under a car you can't shoot under);
    lamp fittings hang on the real ceiling and go when the ceiling over them is blown; glazing bars go with the glass;
    no hatch border is left over a blown floor; cameras hide with their storey in the Oregon lab's views; a fallback to
    Low no longer draws the picture twice.
- **Not done**: ambient occlusion on High (the extra darkening where surfaces meet). The frame is already limited by
  lighting the pixels; it can come in Phase 12 if your frame rate leaves room.

### How to test (needs Node 22.12+)
1. `npm ci`, then `npm run build && npm start`.
2. **The done-when, on your PC at 1080p**: open http://localhost:8080/labs/oregon.html full screen, Settings →
   Graphics → High (Auto picks High on a desktop), reload, and press F8. Wait for "probes: 2 passes" on F8 (a few
   seconds), then look at the FPS (target ≥ 120) and the work line in the worst views: the yard looking at the
   building, the dining and meeting halls, the dorms. Then the same with `?prepass=0` and with `?aa=0` on the link,
   and tell me which is faster.
3. **Medium and High on your other devices** (your report): each should load; if a device can't, the page falls back
   to Low and F8 says why.
4. **The looks**: walk Oregon at High (rooms, frames, furniture, the outside, the lamps' light, a hole blown in a
   wall letting light in); the Range and Gadget labs for every weapon and gadget in your hands (reloads, shotguns'
   shells, gadgets in your palm); a match against bots (*Play vs bots (offline)*) for other operators' bodies: watch
   them walk, aim, reload, knife and fall.
5. `npx vitest run`, and after a build `node tools/e2e/oregon-art.mjs` (every preset's shaders within what every
   graphics card allows, the budgets, the fallback, screenshots in builds/e2e/).

### Known issues
- The 120 FPS done-when can only be read on your PC: here the graphics are drawn in software (a High frame takes
  seconds).
- No ambient occlusion; no 2048 px textures for close-up surfaces (High uses 1024 px like Medium).
- Fingers don't move (a hand changes pose between holds), a pistol's slide and a rifle's bolt don't cycle.
- Drawn elbows, knees and a stride's feet can go a little outside the straight arm and leg hitboxes (the trunk and
  head stay inside theirs, tested); limbs are hit where the hitboxes are. **Your call:** should the limb hitboxes bend
  with the drawn limbs? That changes what gets hit (a rule, not the art), so I haven't.
- A body on screen makes about 20 KB of garbage a frame, and the light lookup a couple of hundred small objects (more
  for the browser to collect; no leak).
- Above half a metre a car's collision box stands over its hood, and the excavator's over its arm: shots there stop
  in the air. The boxes are coarser than the shapes; fixing that means changing the boxes (a rule, not the art).
- In the Oregon lab's storey views (H, M), placed gadgets and the gas pipes and extinguishers still show over a
  cut-away storey.
- The light probes take about 15 s to bake here when a level loads (less on a real PC); until the first pass the
  rooms use the simpler storey light.

### Next
Phase 11 — Audio (PLAN §17): materials, sound travelling through the building and blocked by it, every cue; done
when you can locate an enemy by sound through a floor.

---

## Your requests after Phase 9 · ✅ done (PR #12, squash-merged into `main`; D-169)

### What's done
- **Fuze's shield, copied from your reference pictures**: the narrower top part with rounded corners round the window
  (now at eye height, taller), stepping out at rounded shoulders to the wider body below, which is flat across the
  middle and curves back round his sides; two bolts low down; 1.1 m tall, 0.62 m across the body, 0.41 m across the
  top.
- **Held flush, arms crossed on its grips**: the plate is close in front of him (0.30 m from his middle, was 0.45) with
  his hands crossed on the grips behind it. His arms no longer stick out past the plate, so a knife or a bullet can't
  reach them through it (it could have, with the plate this close).
- **Aiming swings it sideways**: it goes across to his left, turned back round his side and a little lower, quick in
  the middle of the aim's half second; his right hand comes out with the pistol past its right edge. It used to drop
  straight down.
- **Leaning tilts it with you, no stretch**: the whole plate turns with your upper body and still covers it. It used to
  be skewed, the top sliding over while the bottom stayed.
- **Skopós's other shell as a camera**: looking round through it turns the view only; the shell and its barrier stay
  as they stand. Waking it (F) turns it to where you're looking.
- Hitboxes follow the plate as drawn (the server's and every page's), and the tests check each of these.

### What's done (your second look)
- **Skopós's shell view looks round again**: like a Bulletproof Camera, the mouse turns the view and the shell stays
  as it stands. (The page kept pulling your view back to the shell's facing, which no longer turns: it now follows your
  view there.) The Gadget Lab browser test checks it with the real mouse.
- **Crouched, the shoulders are covered**: crouched, the shield is held 5 cm higher over the eyes (the window stays
  where it is on the plate) and his shoulders hunch a little behind it, below its top part's shoulders.
- **Leaning crouched no longer bares the head**: the shield turns with the upper body as before, and is now also
  carried across with the head, so the window stays in front of the eyes at any lean, crouched or standing; the hips
  stay covered too.

### How to test
1. `npm run build && npm start`, http://localhost:8080 → the Gadget Lab: Fuze with the Ballistic Shield (loadout);
   look at it from a second window, aim (right mouse) and lean (Q / E) in the first.
2. As Skopós: Z (or the cameras' list) onto her other shell, look round; the shell and barrier stay put (watch from a
   second window).

---

## Phase 9 — Bot Training · ✅ complete (PR #11, squash-merged into `main`)

The plan: game/shared/src/bots/DESIGN.md (D-158). Bots are players without a connection: the room asks each bot's
brain for its keys and mouse every tick and plays them exactly as a player's, so they move, shoot, reinforce and
breach by the same rules, and they know only what their team could know (what they see, hear and are told).

| M | What | State |
|---|---|---|
| M1 | Bots in rooms, the Bot Training format, lobby controls, backfill, offline matches | ✅ |
| M2 | Navigation on Oregon (grid, vaults, ladders, drops), rebuilt as walls and floors open | ✅ |
| M3 | Sight, hearing (placeholder sounds until Phase 11), team intel; aim and gunfights; difficulty levels | ✅ |
| M4 | Defending bots: reinforce, holes, barricades, gadgets, anchors, roamers, rotations, retakes | ✅ (gadgets with M7) |
| M5 | Attacking bots: drones in prep, routes, breaches, vertical play, rappel, the plant | ✅ (breaches and vertical with M7; rappel not yet) |
| M6 | The team planner and every site's plan (data/maps/oregon/bot_strats.json); orders from you on the comm wheel | ✅ |
| M7 | All twelve operators' abilities, the generic gadgets, Fuze's shield | ✅ |
| M8 | Bot Training setup and the drills | ✅ |
| M9 | Training feedback after each round: report, killcam, stats | ✅ |
| M10 | Soak tests, the tick budget, browser test, review, report | ✅ (D-168) |

### M1: bots in rooms (D-159)
- **Play page → Bot Training → "Play vs bots (offline)"**: a match on Oregon in your browser, no server. Bots fill
  every empty place on both teams (BOT and a callsign, their difficulty beside the name).
- **The lobby's Bot Training settings** (you're the host): your side (attack and defense alternating every round, the
  default; attack only; defense only), each team's size (1–5, uneven allowed: people and bots together), each team's
  difficulty (Recruit, Normal, Hard, Elite), the site (the defenders' vote, or a fixed one), and how bots pick
  operators. ✕ on a bot removes it (one fewer on that team). Everything else (rounds, timers…) is Custom's.
- **Online**: create a Bot Training match on the Play page and send the code; each friend who joins takes a bot's
  place. In Quick Match, Unranked and 1v1 the host can tick "Fill empty slots with bots" (Ranked can't).
- **What the bots do so far**: the planning screen like a player (an operator: on your team once you've picked, or
  5 s before the timer ends; the defenders' bots agree on a site; the attackers' choose spawns), and in the round
  they stand where they spawn and look about. They can't move or fight yet (M2, M3), so rounds end on time.
- How it works: a bot is a room member with no connection; each tick its brain sends the same input a player's
  client would, and the room plays it by the same rules (game/shared/src/bots/DESIGN.md §1).
- Tests: game/shared/test/botMatch.test.ts (the lobby filling and shrinking, people taking bots' places, a whole
  match with bots, the fixed site, backfill and Ranked refusing bots), the lobby messages' wire test.
- Known: a person can't join a match under way when bots have every place (in the lobby they can).

### M2: navigation (D-160)
- **Bots walk Oregon by their own keys**: stairs, the 2F Tower ladder to the Cat Walk, vaults, drops through holes,
  and barricaded doors and windows, which they knife down (a different part of the barricade each swing) before
  walking or vaulting through. In a Bot Training match they now walk about: defenders round their site, attackers
  into the building (toward the site once they know it). They still don't see or shoot anyone (M3).
- **They follow the walls as they change**: break a hatch, cut a hole in a wall or knock a barricade down and the
  bots' map of where they can go is rebuilt there within a tick or two; they use the new way at once.
- **See it: the Oregon page, F6** draws the bots' map round you: a dot wherever a body can stand (green; yellow where
  only crouched; blue on the stairs' ramps) and lines for vaults (orange), the ladder (purple), drops (red) and
  barricades to break (brown). It takes about a second to appear the first time.
- How it works: a grid of 25 cm columns read from the same collision boxes bodies move against, cut into 4 m chunks;
  routes are found over the chunks' regions, then the next few metres are worked out step by step as the bot walks
  (bots/DESIGN.md §3).
- Tests: game/shared/test/botNav.test.ts (every room reachable; the outside reaches the inside through barricades; a
  bot walking from the basement to 2F, up the ladder, out through a barricaded window, down an opened hatch, and
  through a new hole in a wall).
- Known: rebuilding the map where a wall changed costs the room 6–15 ms that tick (a few times a round); it will be
  spread over several ticks in M10.

### M3: senses and gunfights (D-161)
- **Bots fight now.** In a Bot Training match they notice you, aim, shoot, finish you when you're down, hold the
  angle you just left, go and look where they heard you, revive their teammates, and reload when it's quiet. A full
  bot-against-bot match plays out with rounds won by eliminations.
- **They know only what their team could**: what they see (their view cone; walls and soft walls block it, holes
  don't; smoke and deployable shields block it; the more of you shows, the nearer and more central you are and the
  more you move, the sooner they notice), what they hear (your gunshots, your footsteps by how fast you move: sprinting
  carries about 20 m, walking 10, crouch-walking 4, half that through a floor; these sounds are placeholders until the
  audio phase), being hit (they turn to where it came from), their team's pings and red marks, and what their bot
  teammates saw, passed on a moment later (voice comms).
- **Difficulty** (data/bots/difficulty.json, set per team in the lobby): Recruit, Normal, Hard, Elite differ in how
  fast they notice and react, aim error and how fast it settles, how they follow a moving target, how fast they turn,
  how much recoil they pull down, how often they go for the head, how much they strafe and crouch in a fight, and how
  much they trust their ears and share with teammates. An Elite bot beats a Recruit in most duels.
- Try it: Play → Bot Training → Play vs bots (offline). Set Orange's bots to Recruit for an easier time.
- Tests: game/shared/test/botFight.test.ts (nobody known through a wall until they sprint; noticed, shot and finished in
  the open; a teammate told after the comms delay; Elite against Recruit duels).
- Known: they don't play the objective yet (reinforce, plant, defuse: M4, M5), and use no gadgets (M7).

### M4: defending bots, and every site's plan (D-162)
- **Defending bots set the site up in prep, the way the plan for that site says** (data/maps/oregon/bot_strats.json,
  made from the Oregon research's four site write-ups): they reinforce the plan's walls and hatches in order while the
  team's reinforcements last (a hatch from the room above), knife the rotation holes through the walls the plan
  leaves soft, and in the last seconds of prep barricade the doors between the site's rooms and the rest, from inside.
- **Then they take roles**: three anchors hold spots in the site's rooms (each spot chosen from where it sees the
  room's doors, soft walls and hatches from a fair distance), two roamers walk the rooms the plan gives them and come
  back to the site for the last minute. Anchors don't leave their spot to chase a far-off sound. Roamers do the jobs
  outside the site (a hatch from the floor above), so anchors aren't shut outside when the doors are barricaded.
- **After a plant** they all go for the defuser, and the first there disables it.
- Try it: Bot Training offline, set your side to **Attack only**, and drone or walk into the site (the bots only
  defend for now; attacking comes in M5). The Laundry's Freezer and Bunker walls go steel, the doors are barricaded,
  the Laundry–Supply walls get holes.
- Tests: game/shared/test/botDefense.test.ts (prep at each of the four sites: the plan's first walls reinforced, doors
  barricaded, a rotation hole, three anchors in the site at their spots; a plant in the Kitchen disabled by them),
  botStrats.test.ts (every room, wall, hatch and spawn the plans name is the level's).
- Known: no gadgets yet (M7); the plans are the research's derivations, not observed play (marked DER).

### M5: attacking bots (D-163)
- **In prep the attacking bots drone**: each drives its drone from its spawn toward a bomb of one of the four sites
  (spread over them; all to the defended one once it's found), under door barricades and down drops, and pings any
  defender it sees for its team.
- **In action they come in** by the plan's way in for their spawn (half the team its main route, the rest its other
  routes), breaking barricades in doors and windows on the way, fighting what they meet. The defuser's carrier plants
  as soon as it's in one of the site's rooms (clear of the edges); if it dies, the nearest picks the defuser up. After
  the plant they hold spots round it that see it.
- **Whole rounds play bot against bot**: wins by elimination, on time, and by plants (tests and full matches).
- Try it: Bot Training offline, **Defense only**, and defend the site against five attackers.
- Tests: game/shared/test/botAttack.test.ts (they find the site and beat a lone defender; with nobody in the way the
  carrier plants and the fuse runs out).
- Known: attackers don't breach walls or play vertically yet (that needs their gadgets: M7), and don't rappel.

### M7: every operator's ability and the gadgets (D-164)
- **Bots use their gadgets the way you do**: the gadget's key, the equip time, the view on the spot, Fire held to
  place it (Ads to lob, Fire to throw, Fire held to swing), and a remote charge set off from cover with its detonator.
  Throws are aimed along the arc that lands them where the bot means (speed, lift, gravity).
- **Defenders set up in prep** where the site's plan puts each operator's device, after the plan's first two walls
  have steel: **Mute** his jammers by the reinforced walls and hatches and in the corridor; **Mira** her mirrors in
  the plan's walls from the site's side, once those walls are reinforced; **Lesion** Gu mines in the stairs and rooms
  round the site (and in action, one at a way into his room whenever one comes back); **Sentry** wire on the stairs and
  his shield in the site; **Skopós** walks her other shell into the plan's other room and comes back to the first;
  impact grenades blow the plan's rotation holes. Everyone's spare gadget (wire, a shield, a camera, an observation
  blocker, an alarm) goes at the site's doors. In action **Pulse** roams the rooms above or below the site (the plan's)
  and puts his sensor up every so often: a heartbeat he finds is known to him and his team and pinged for everyone.
  **Skopós** swaps shells when hers is hurt, or when the attackers are heard by the other one and far from this one.
  A defender with a **Nitro Cell** throws it where an attacker was just heard close by and sets it off when one comes by.
- **Attackers breach on their way in**, each breach of the plan to the first of its operators on the team:
  **Thermite** his Exothermic Charge on the reinforced wall, set off from cover; **Striker** an EMP at the wall first,
  then her Hard Breach Charge, waited out from cover; **Fuze** a Cluster Charge on the hatch over the site (or a Hard
  Breach Charge on a wall); **Sledge** opens the hatch from above with his hammer (two blows low and high on a soft
  wall); anyone with breach charges (**Dokkaebi**) takes a soft breach no one else has. **Brava** throws a Kludge
  ahead of the team toward the breach's far side and hacks the jammers and cameras it sees, then goes back to her body.
  **Dokkaebi** sends her payload to a spotted defender. A **frag** goes into the site's room (or down the hatch just
  opened) before going in; a **smoke** goes on a teammate planting; a **claymore** goes down behind a bot once it's in
  the site or holding a spot after the plant.
- **Fuze sometimes takes his Ballistic Shield** (a quarter of the time, data/bots/picks.json) and fights with it.
- What each bot carries is in data/bots/picks.json (the research's roles: Striker and Sentry's default kits, and so
  on), which also holds Bot Training's "counter my pick" table for M8.
- Try it: Bot Training offline. Defend, and watch the walls the bots breach; attack, and drone the site in prep to see
  their setup (F6 on the Oregon page still shows their map).
- Tests: game/shared/test/botGadgets.test.ts (the Laundry's defenders set up in prep; the Laundry's attackers breach
  with Thermite, Striker, Fuze, Dokkaebi and Brava, and Dokkaebi calls a spotted defender; Sledge opens the hatch;
  Pulse scans and pings, Skopós swaps when hurt; a Nitro Cell thrown at a heard attacker and set off by him, Lesion's
  mines in action; Sledge's frag, Thermite's smoke on a planter, Brava's claymore; a shield Fuze wins his duels).
- Known: bots don't rappel or use the drones' cameras for intel beyond pinging; Skopós doesn't fight from her shell's
  barrier; Brava's Kludge only hacks (no drone scans); Pulse's scans are on a timer, not on sounds.

### M6: orders to your bot teammates (D-165)
- **The comm wheel (hold the ping key) has five orders now**: **Go here** (the nearest bot teammate goes to where you
  last pinged and holds there, looking on past it), **Hold here** (holds that spot, longer), **Breach this** (ping a
  wall or hatch first: the nearest teammate that can open it does, with whatever it has: Thermite's charge, Striker's
  EMP and charge, Sledge's hammer, a breach or Cluster Charge, an impact grenade, or the knife on a soft wall or a
  barricade), **Follow me** (one keeps near you), **Regroup** (all of them come to you and stay with you a while).
- **Some old callouts mean something to bots too**: **Help** (the nearest comes to you), **Push** (attacking bots
  drop their breaches and other jobs and go in now), **Rotate** (defending roamers come back to the site).
- An order lasts until it's done, a fight takes over, you give another, or its time runs out (25–75 s); then the bot
  goes back to the team's plan. With no ping in the last 30 s, "here" is where you stand.
- Try it: Bot Training offline with your team's size at 5 (you and four bots). Ping a spot, then the wheel.
- Tests: game/shared/test/botOrders.test.ts (the wheel's orders; Go here, Follow me, Regroup; Breach this on a soft
  wall; Push and Rotate).

### M8: the drills, and "counter my pick" (D-166)
- **Play page → Bot Training → Drills**: six offline setups, each a Bot Training preset you can still change in the
  lobby (sizes, difficulty, site…):
  - **1v1 Aim Duel**: you and one bot either side of a doorway (Oregon's inside doors in turn, 4 m each side), straight
    into a 60 s round, no defuser, sides swapping every round, first to 5.
  - **Retake**: the round starts with the defuser already planted in the site and its fuse running, you near it, three
    defender bots in the rooms about the site coming to disable it (swap sides in the lobby to retake it yourself).
  - **Site Hold**: you defend a site alone against five attacking bots, prep included.
  - **Clear a Floor**: five defender bots spread over the first floor, a room each, holding an angle; no defuser: kill
    them all before the time's up.
  - **Drone and Call**: prep only. Drone the house and ping every defender you find; the round ends with prep, won if
    you found them all ("Every defender found").
  - **Custom Scenario**: Bot Training starting straight in action (the drill block in the lobby's rules says how rounds
    start: prep, action, or planted).
- **"Counter your pick"** (the lobby's Bots' operators): the other side's bots wait for your pick and answer it from
  data/bots/picks.json (Mute, Mira and Lesion against Thermite; Brava, Striker and Fuze against Mute; and so on).
- Drills aren't in the New match menu (they have their own buttons); a drill that starts in action or planted has only
  a 3 s prep, and no drones.
- Tests: game/shared/test/botDrills.test.ts (each drill sets up and ends as it says; counter my pick); a browser check
  of the Play page and an offline duel.
- Known: the drills' own scores (time to kill, defenders found…) are in the round results only as wins until M9's
  training feedback.

### M9: training feedback (D-167)
- **Your round, at its end** (under the round banner, in every match format): where you died, how far into the round,
  to whom and with what (a headshot?); **who saw you first**, when and from where, and how far off (the bots log who
  noticed you); damage you dealt and took, by whom; your kills; when you planted or how long your disable took after
  the plant; the gadgets you used; and the drill's numbers (the duel's time to kill, defenders found of how many, the
  time to clear a floor, how long the retake took).
- **Killcam**: eliminated by someone, you see your last 4 seconds again from their eye (everyone as they were then,
  "KILLCAM · their name" over it), then your teammates as before. It's replayed from what your browser already had;
  nothing extra is sent.
- **Your training stats** on the Play page (kept in this browser, Clear to start again): per drill and per operator,
  rounds, wins, kills/deaths, damage a round, your best (quickest duel kill, fastest clear, most defenders found,
  quickest retake) and your last ten rounds as W/L.
- Tests: game/shared/test/botReport.test.ts (the report's wire format; a duel lost to the bot: killer, weapon, first
  seen, damage, no time to kill); a browser check of the killcam, the report and the stats.
- Known: the report and stats come from the server's view of the round (a Bot Training or drill match; in other formats
  you get the report too).

### M10: the checks — soak, tick budget, browser test (D-168)
- **Bots get unstuck, and don't walk into what no body could**: bots that couldn't get somewhere used to push at it
  for good. Now a bot that isn't getting on taps vault, then searches again and wriggles (crouched, stepping to either
  side), then gives up and does something else; a drop, vault or window it can't take is crossed off for the round, for
  every bot. In prep, defenders no longer try to cut through the outside (the red walls keep them in: they used to
  stand at a 2F window trying to vault out); a barred window level with the floor (the attic's) is no longer taken for
  a doorway; low openings are crouched through; a defender who hears you through a barricaded door knifes it down
  instead of starting over each time you make a sound; a spot it can't reach is held from where it is; a droning
  attacker's body stays at the spawn.
- **The Play page's "Play vs bots (offline)" button** had your training stats drawn over its label (M9): fixed.
- **Soak** (`npm run soak`, tools/soak): five bots against five on every site, a watching client connected as you
  would be: no crash, no desync (its walls and gadgets never disagree with the server's), no bot stuck more than 10 s.
  Two rounds a site: the Laundry, Dining and Meeting clean; the Dorms clean but for one Skopós boxed in by a teammate
  and a gadget for a while. One round each of the Laundry and the Dorms runs with the unit tests.
- **Tick budget** (`npm run bench:bots`: one silent person and nine bots, two rounds): the room's step takes
  0.84 ms at the median, 2.4 ms at the 95th percentile and 4.4 ms at the 99th, against PLAN §18's 5 ms; 0.8 % of ticks
  go over, nearly all in prep (the bots' first thoughts as it starts; a reinforced wall's part of their map rebuilt),
  the worst 56 ms in prep and 20 ms in action (the map rebuilt after a breach). Before M10 the worst prep tick was
  337 ms and a rebuild 50–150 ms.
- **Browser test** (tools/e2e/bot-training.mjs): an offline solo match in Chromium: the lobby with you and nine bots,
  your picks, attack (through your drone in prep) then defense, the bots getting about and fighting, your report each
  round, the summary, and both rounds in your training stats (14 checks).
- **Review**: two reviewers were set to read the phase (the room, network and browser side; the bots' brains and
  map), but the session's usage limit stopped both before they'd read anything, so the full review didn't happen. I
  checked by hand what a hostile browser could send that's new in this phase (the lobby's bot settings, removing bots,
  a drill's rules, orders off the comm wheel): each is checked when it's read or by the rules' schema, and unknown ids
  (a site, a door, a storey) are ignored. A full review can still be run on `main` if you want one.
- **CI**: the whole-match bot test now has 120 s (a runner took longer than the default 20 s), and the match
  test's spectating check waits on a timer for 20 s with the dead view counted from the death itself (a slow runner's
  page draws about a frame a second; reproduced with the page's CPU throttled 12 and 40 times).

### How to test (needs Node 22.12+)
1. `npm ci`, then `npm run build && npm start`, and open http://localhost:8080 → *Play a match* → **Play vs bots
   (offline)**. In the lobby: your side (attack and defense alternating is the default), sizes, difficulty, site, how
   bots pick; *Start the match*.
2. Attack: in prep drive your drone and watch the defenders reinforce and barricade the site; in action follow your
   bot teammates in (or lead them: ping, then the comm wheel's Go here / Breach this / Follow me / Regroup).
3. Defend: help reinforce in prep; your anchors take spots in the site, roamers walk the rooms round it.
4. After each round: your report under the banner (where you died, who saw you first, damage, utility); killed by
   someone, the killcam first. Your stats on the Play page.
5. The drills: Play page → Bot Training → Drills (1v1 Aim Duel, Retake, Site Hold, Clear a Floor, Drone and Call,
   Custom Scenario).
6. `npx vitest run` (1,148 tests), `npm run soak`, `npm run bench:bots`, `node tools/e2e/bot-training.mjs` (after a
   build).

### Known issues
- Bots don't rappel, and Skopós doesn't fight from her shell's barrier.
- A bot can be boxed in for a while by a teammate's body and a gadget in a narrow spot (the soak's Dorms case); a
  stuck bot gives up after about 5 s and tries something else, so it's rarely more than that.
- Spikes over the 5 ms budget in prep (above): a tick or two of hitch, a few times a round; to be spread further.
- Bot sounds (footsteps, gunshots) are placeholders until the audio phase; bots hear by our numbers, not Siege's.

### Next
Your requests from before this phase's end: Fuze's shield to the reference pictures (its width and the curve round
its sides, held flush with crossed arms on its grips), aiming swinging it aside quickly, leaning tilting it with you
(no stretch), and Skopós's other shell staying still when you look round through it.

---

## Your requests after Phase 8 · ✅ done (PR #10, squash-merged into `main`; D-155 to D-157)

On top of `main` (Phase 8 merged, PR #9): the camera requests you asked to have done once Phase 8 was, then your look at
the shields and the bash.

### What's done (the cameras, D-155)
- **Each camera keeps where you left it looking.** Turn a camera, flip to another (Q / E) and back, and it still
  looks where you turned it. The views are yours alone (a camera's view is each viewer's own, D-134), for the round.
- **The cameras open on the last one you watched.** Close them (5) and open them again: you're back on that camera,
  looking where you left it. The first time it's the first camera; if yours broke since, the next working one.
- **Skopós's other shell is one of her cameras.** 5 opens the cameras for her too, and her other shell is in the list
  (last, `SH` in the row over the view), so Q / E go round the cameras and her shell; on her shell, F swaps into it
  as before. Her own shell's barrier camera (the one her teammates watch) isn't in her list twice. In a lab, with no
  cameras, 5 opens her shell alone. Z still goes straight to her shell (from a camera too) and back.
- **On mobile, one button:** playing Skopós there's no Ability button any more; Observe does it all.
- Switching cameras no longer turns the new one a little (about 1°) toward where the last one looked.

### What's done (the shields and the bash, D-156, D-157)
Researched from the game's own renders (Fuze's operator renders; the Pantheon Shells' artist's renders and the Twin
Shells key art) and the wiki.
- **The shield bash knocks people down.** Fuze's melee with his shield up, on someone on their feet, knocks them over
  onto their back: they turn to face him, are shoved back about a metre as they fall, lie there, and get up again,
  about 2 s in all, and **none of their keys or mouse do anything until they're up** (their view goes over with them,
  looking up at the ceiling). On a raised shield it still only knocks the shield aside. Knocked into a wall, they
  slump against it instead of lying flat. No damage (as the game since Y9S4).
- **Sledge's hammer on Fuze's raised shield knocks Fuze to the ground** the same way (the research's Y10S2 row: "the
  shield aside and the operator to the ground"); before, only the shield went down.
- **Fuze's shield is the game's:** a green, all but flat plate, about 0.58 × 1.1 m, its top corners cut, a dark rim,
  a framed viewport of bulletproof glass across its upper part at eye level, bolts across where the handle is, its
  inside dark (what you see in first person, looking out through the viewport). It covers head and torso; standing,
  your legs are out under it, crouched it covers you nearly to the floor. Aiming slides it down; crouched it comes to
  rest on the floor and you aim over it.
- **Skopós's barrier is the game's:** a flat front of armour panels (yellow stripe down the seams) with a wing either
  side angled back (the slight curve), up to the crouched shell's chest, and over it a **see-through canopy of tinted
  bulletproof glass** at its head (front leaning back, side panes, a roof), with lights at the corners. Its sides and
  back are open: shoot the shell from beside or behind, or blow the barrier away. (This replaces the 220° wrap from
  your first look, D-153.)

### How to test (needs Node 22.12+)
1. `npm ci`, then `npm run build && npm start`, and open http://localhost:8080 → *Play a match*: *Create* a Custom (or
   Practice) match on Oregon and defend.
2. 5 opens the cameras: turn one, E to the next, Q back: it looks where you left it. 5 closes them; 5 again: the
   same camera, the same view.
3. As Skopós: 5, then Q from the first camera: her shell (`SH` lit); F swaps into it. From any camera, Z goes to her
   shell; Z again, back to your body. In the Gadget Lab (no cameras), 5 opens her shell.
4. On a phone or tablet (or the browser's device toolbar), play Skopós: no Ability button; Observe opens her shell.
5. The Gadget Lab online (two windows): Fuze with the Ballistic Shield (loadout), the other window right in front of
   him; his knife key with the shield up knocks the other one down. Walk round Skopós's idle shell to see its barrier.
6. `npx vitest run`; `tools/e2e/gadget-lab.mjs` now also knocks the other page down (22 checks);
   `tools/e2e/match.mjs` reopens the cameras on the last feed and, as Skopós, presses E and Q on her shell view (41).

### Known issues
- Shoved into a breakable wall, a knocked-down body doesn't break it (the game's does, +5 damage).
- Skopós's barrier's glass doesn't crack under fire yet (the game's can be shattered).
- Knocked down, Fuze's shield comes back up with him (in the game he re-equips it himself).
- Phase 8's still stand (below).

### Next
Phase 9 — Bot Training (PLAN §17): navmesh, perception, a team planner and every operator played by bots; done when
you can play a full solo match against five Normal bots on attack and defense.

---

## Phase 8 — Operators · ✅ complete (PR #9, squash-merged into `main`)

**Done when (PLAN §17):** every row of research/interactions.csv (343) has a passing test. The design is
`game/shared/src/gadgets/DESIGN.md` (D-140). Phases 6 and 7 are merged into `main` (PRs #7 and #8), so this PR
targets `main`.

| Milestone | Status |
|---|---|
| M1 The framework: gadget data, the hands and keys, the gadget table (protocol 15), throws, placing, detonators, picking up; the Bulletproof Camera moved onto it; the Gadget Lab; the interactions harness | ✅ (D-141) |
| M2 Blasts and the lethal generics (frag, impact grenade, Breach and Hard Breach Charges, Nitro Cell, Claymore) | ✅ (D-142) |
| M3 The other generics (stun, smoke, Impact EMP, barbed wire, deployable shield, proximity alarm, observation blocker), pinging gadgets, ingredients | ✅ (D-143) |
| M4 Sledge; Striker and Sentry | ✅ (D-144; Striker's and Sentry's kits were M1's) |
| M5 Thermite; Fuze's Cluster Charge | ✅ (D-145) |
| M6 Mute; Pulse | ✅ (D-146) |
| M7 Mira | ✅ (D-147) |
| M8 Brava | ✅ (D-148) |
| M9 Dokkaebi | ✅ (D-149) |
| M10 Skopós's remaining rules; Lesion | ✅ (D-151) |
| M11 The Ballistic Shield | ✅ (D-152) |
| M12 Every CSV row passing; netsim, browser tests, review, docs, report | ✅ (D-154) all 343 rows pass; the gadgets netsim; 21 + 40 + 27 browser checks; a review of the phase (19 findings fixed) |

### What's done (M12: every row, the checks and the review)
- **Every row of research/interactions.csv has a passing test (343 of 343).** The last 11 were Phase 7's tools seen
  through the CSV: the Bulletproof Camera's dart (fired from the camera with 3) jams a drone, turns a Claymore and a
  Breach Charge off, stops Fuze setting his charge off and leaves a Hard Breach Charge's fuse alone; drones, the
  level's camera and Bulletproof Cameras spot what they scan; a bullet or a knife destroys a drone, a bullet the
  level's camera.
- **The netsim with gadgets:** `npm run netsim -- --gadgets` puts two lines of every operator on the Gadget Lab, each
  taking out its gadget or ability every few seconds and throwing, placing, swinging or holding it up over a 100 ms
  round trip with jitter, stalls and clock drift. Every client ends with the server's gadget table and no
  misprediction (also over 60 s, and at 200 ms with more stalls). Its 20 s run is a unit test.
- **Browser tests:** the Gadget Lab test checks Fuze's shield too, offline and online (21 checks); the match test
  (40) and the online lab (27) pass on this build.
- **CI:** GitHub's default runner moved to Ubuntu 26.04, where the browser tests' Chromium can't be installed; CI now
  runs on Ubuntu 24.04.
- **Review (D-154):** two reviewers read the phase (the shared code, the client). Of 21 findings, 19 held up and are
  fixed, most with a test that fails without the fix; one (a grenade's 5 hp direct hit) stays a known issue. The ones
  you'd notice:
  - Dokkaebi's 7 s call finished early whenever another player's connection hiccuped, and one held click could hack
    two phones.
  - Sledge's hammer missed a body he saw it hit if the body had just stepped away on the server; a blow on a drone
    cost 2 charges (now 1).
  - Reinforcing one section of a wall broke cameras on the other section and made a live frag or a smoke cloud at its
    foot vanish.
  - Skopós had a full set of gadgets in each shell: it's one set now, in the shell she's in.
  - Holding F to dismiss Dokkaebi's call also started reinforcing the wall in front of you.
  - Placing a Bulletproof Camera switched anyone watching Skopós's shell camera onto the new camera.
  - With a charge's detonator out, pressing 1 brought out the next charge instead of the weapon.
  - With Fuze's shield, 2 or the mouse wheel left a stuck request that put a gadget away the moment it came out.
  - Dokkaebi's phone blast and its fire were invisible (you burned in an unseen fire); they're drawn now.
  - No prompt said you could take your own gadget back (F held).
  - Dead, you could still see the suppression blur, the placing bar or the Gu needle's green edges.
  - Brava's scan gauge filled while she hacked; "EMP dart ready" showed on cameras that couldn't fire one; Pulse's
    sensor stayed on screen over the cameras; a corpse kept the gadget it held; Fuze's shield lagged a little
    behind the view when turning; the shield's and the barrier's shadows were left behind on the floor; gadget
    models leaked memory over a long match.

### What's done (your test of M11, 2026-11-01; D-153)
- **Shooting Fuze's shield no longer drops the shooter.** The server's reply to a shot lists the hitboxes of the body
  it met, and the shield's weren't something the page could read, so the shooter got "the server sent something this
  page can't read". Skopós's barrier and the deployable shield were fine (checked in the browser).
- **Brava's hacked cameras:** on a camera she hacked, Q / E now go on to her next hacked camera, and past the last one
  back to her drone (and round again); Observe goes back to her body. Before, Q / E did nothing on a camera.
- **The Ballistic Shield, reshaped:** a wider plate that curves round Fuze, from his shins to over his head, with a
  small window of bulletproof glass to look through (that's your view with it up). It moves with you when you lean,
  and slides down smoothly as you aim (your pistol comes up over it). Hold left mouse with it up to look round
  (free look) without turning the shield; let go and the view comes back.
- **Skopós's barrier curves round her idle shell** (front and sides, open at the back). Put the shell in a corner and
  it can only be shot by walking up to the barrier and shooting down over it.
- **Pulse's Cardiac Sensor** comes up to your face like a scope when you take it out (Dokkaebi's tablet too).
- **Gas pipes** stand upright, from the floor to the ceiling.

### What's done (M11: the Ballistic Shield)
- **Fuze's Ballistic Shield:** pick it as his primary in the loadout. He holds it in front with his pistol, and
  bullets stop at it (his shins show standing, his head when he aims). Right mouse raises the pistol (0.5 s), and only
  then does left mouse fire it: no hip fire. He's 10% slower with it.
- **What gets through:** 5 bullets on the shield in a short time suppress him (the edges of the view blur, no
  sprinting) until 7 s pass without one. A blast in front of it does a third of its damage; one of 30 or more, a knife
  on the shield or a stun knocks it aside for a second; Sledge's hammer knocks it down for 2.5 s. He's hurt by none of
  these blows.
- **What it does:** his melee with it up is a bash: no damage, it shoves the other player back (and knocks a shield
  aside). Sprinting into a barricade breaks through only once it's been damaged (a bash or a knife first).
- **On his back:** it goes there while he holds a gadget or a detonator, plants, pulls a Gu needle, rappels, climbs a
  ladder or lies prone, and covers his back. Others see it on him; in first person it's see-through.
- **Two research rows corrected:** the bash does no damage (the official Y9S4 page; the CSV had Y9S1's 65), and
  suppression starts at 5 hits, not 10.
- **The interaction tests:** 8 more rows pass (331 of 343).

### What's done (M10: Lesion and Skopós)
- **Your rule for Thermite and Fuze (D-150):** one charge at a time. Once one is on, Z gives only its detonator (or
  puts it away) until it's set off; then the next comes out. Placing never sets one off any more.
- **Lesion's Gu mines:** Z throws one (1 to start, one more every 25 s, 8 in all); it settles on the floor and anyone
  can see it. An attacker walking within 1 m sets it off: 3 damage, then 12 every 2 s, no sprinting, and no planting
  or dropping the defuser, until he stands and holds F for 2 s to pull the needle (or goes down). A second mine while
  needled: its 3 and a bite at once. A downed attacker sets one off but isn't needled; defenders and drones never set
  one off. A knife or Sledge's hammer on one sets it off on you; a bullet or a blast destroys it; reinforcing over it
  crushes it. EMPs, jammers, Brava and Dokkaebi don't touch them. Lesion picks his own back up (F).
- **Skopós's idle shell:** it crouches behind a barrier: bulletproof (its window too), but a blast or the hammer breaks
  it, and a blast reaches the shell through it. The idle shell is a camera for the defence (in the camera list after
  the Bulletproof Cameras: "SH"), off while an EMP has it, and the attackers see it too on a phone Dokkaebi hacked.
  Teammates can reinforce right beside it.
- **Skopós's knife:** a bigger hole than anyone's, through the studs, and a barricade or a hatch in one hit.
- **The interaction tests:** 34 more rows pass (323 of 343). Lesion's needle against the Ballistic Shield comes with
  M11.

### What's done (M9: Dokkaebi)
- **Spotting with a ping:** ping (T) an enemy you can see (from your body, a drone or a camera) and he's spotted, a
  red mark for your team (he's told), as a drone's scan does. It used to drop a yellow ping behind him.
- **Dokkaebi's tablet:** Z takes it out (no shooting while it's up). Aim near a spotted defender (through walls) and
  press left mouse: his phone rings, and after 7 s it explodes in his hands for 40 damage, sets a small fire where he
  stood for 5 s (it hurts anyone, attackers too), and he has no cameras for the rest of the round (Skopós can't swap
  shells or look through her other one). She needs to keep the tablet up the whole time; her going down, a Mute
  jammer by either of them, an EMP on either (an Impact EMP, a Bulletproof Camera's dart) or him holding F for 1.5 s
  cuts the call and nothing happens. A defender standing in a jammer can't be called; the same one can't be called
  again for 14 s. 1 charge to start, +1 every 25 s (5 at most). His jammers, sensor, mirrors and Nitro Cell work on.
- **Phones:** a dead defender drops his phone where he fell (Skopós: his circuit board), a small blue-screened box on
  the floor. With nobody to call in her aim, her left mouse hacks one from anywhere: for 20 s the attackers watch the
  defenders' cameras (Observe), to look only (no dart). Each phone once, 2 a round. Shoot, knife or blow up a dead
  teammate's phone to stop her; observation blockers hide from her on their cameras.
- **A lag spike no longer restarts a gadget you're placing:** the server now holds the placing where it was until
  your input arrives again, as it does for reinforcing (on a slow connection Mira's 5 s mirror could fail to go in).
- **The interaction tests:** 19 more rows pass (289 of 343). Her hack of Skopós's idle shell's feed comes with M10,
  where the idle shell becomes a camera.

### What's done (M8: Brava)
- **Brava's Kludge drones:** her two Kludge drones come with her body (in a match, from the action phase; in prep she
  has her two drones). Z throws one out and you drive it like a drone (it's bigger and green).
- **Hacking:** driving one, hold left mouse on a defenders' device within 10 m: after 3 s it's hacked (3 hacks per
  Kludge, spent only when one finishes). Let go, drive out of range, get jammed or EMP'd, and the hack stops. Cameras
  (the level's and Bulletproof ones), proximity alarms, observation blockers and Mute's jammers switch sides: hacked
  cameras are the attackers' to watch (Observe, or lean past your last drone), and a hacked jammer jams the defenders.
  A Nitro Cell fizzles out 2 s later. Skopós's idle shell overheats and burns out 8 s later unless she swaps into it.
  Mirrors, Gu mines, shields, wire and Pulse's sensor can't be hacked.
- **The interaction tests:** 30 more rows pass (271 of 343). The Gadget Lab's browser test throws a Kludge and drives
  it.

### What's done (M7: Mira)
- **Mira's Black Mirror:** Z, then left mouse held 5 s at a reinforceable wall (reinforced or not; on steel only from
  the side it went up from), standing or crouched (not prone). It cuts a window through the wall at your head height
  and fills it with glass you see through from your side only (black from the other). Bulletproof and blast-proof
  both ways; a knife (or Sledge's hammer) shatters it so nobody sees through. Its red canister sits under the glass
  on your side: shoot, knife or blow it up and the glass pops out 4 s later, leaving an open hole. It falls if the
  wall around it is blown away (a breach on a soft wall, Thermite's or a Hard Breach Charge over its frame). 2 a
  round; a wall with one can't be reinforced afterwards.
- **The interaction tests:** 23 more rows pass (241 of 343). The Gadget Lab's browser test puts one in and looks at
  it from both sides.

### What's done (M6: Mute and Pulse)
- **Mute's Signal Disruptor:** Z, then left mouse held 3 s at the floor puts one down (4 a round; hold F on it to
  take it back). Within 2.6 m (through floors too), attackers can't set off their charges (Breach, Exothermic,
  Cluster), nor can an attacker standing inside one; an attacker's drone inside one stops answering (static), and
  shows lighter static within 4.875 m. Hard Breach Charges, Claymores, grenades, the hammer and sights don't mind it,
  nor do the defenders' own gadgets. Any damage destroys it; an Impact EMP turns it off for 9 s; reinforcing the
  wall it stands against crushes it. Its reach shows for 2.5 s when it lands.
- **Pulse's Cardiac Sensor:** Z holds it up (no shooting meanwhile): a fan at the bottom of the screen shows the
  attackers' heartbeats within 10.5 m in front of him, through walls and floors (downed attackers too, never drones
  or defenders). Ping (T) while it's up to mark the heartbeat you're looking at for your team. An Impact EMP freezes
  it.
- **The interaction tests:** 32 more rows pass (218 of 343). The Gadget Lab's browser test puts a jammer down and
  sees the attacker dummy's heartbeat.

### What's done (M5: Thermite and Fuze)
- **Thermite's Exothermic Charge:** Z takes it out, left mouse held for 3 s puts it on any breakable surface,
  reinforced walls and hatches included (not hard walls); on a wall it stands on the floor, wherever you look. Left mouse again sets it off: it burns for 3 s with sparks
  on both sides of the wall, then blows a large hole (1.5 × 2.0 m) through every layer, steel too; a reinforced hatch
  opens whole, and walls or hatches right next to it are cut as well. 220 damage on the far side, falling off to
  nothing at 3.5 m; on Thermite's own side only point blank. 3 a round.
- **Fuze's Cluster Charge:** Z, then 2 s held, on soft or reinforced walls, floors, hatches, barricades, or a
  deployable shield's front. Set off, it goes through soft surfaces at once and drills steel or a shield for 1.75 s
  (the shield's glass shatters); then 5 grenades come out on the far side one after another, left to right, each
  bouncing and going off a second later (lethal within 1.2 m). Only one can wait at a time (since M10, Ulo's rule for
  both Thermite and Fuze: once it's placed, Z gives only its detonator until it's set off). While it drills, defenders can shoot or blow up its tube on their side, but at least one grenade always
  comes out. 4 a round.
- **What stops them:** an EMP (the Impact EMP, a Bulletproof Camera's dart) on the charge or on its owner stops the
  detonator; once set off nothing stops it but destroying it (any damage does). Their blasts destroy gadgets, and
  drones of both teams.
- **The interaction tests:** 40 more rows pass (186 of 343). The Gadget Lab's browser test drills and burns
  through the reinforced wall.

### What's done (M4: Sledge's hammer)
- **Z takes out Sledge's hammer**, left mouse swings it (held: one swing after another, 0.8 s each). 25 charges: a
  swing that meets something spends one, a kill two; a swing at the air spends none.
- **Close to a soft wall** (within 1 m) a swing breaks both faces and the wooden studs, a hole to crouch or vault
  through; a second swing lower or higher makes it one to walk through. Further away only the near face breaks.
  Soft floors get see-through holes, barricades and unreinforced hatches break, steel and hard walls take nothing
  (the swing is still spent).
- **It kills** whoever it hits, destroys defender gadgets (wire, shield, cameras, alarms, blockers, Nitro Cells) and
  sets off the gas pipe. It works on a rope, and an EMP on Sledge doesn't stop it.
- **The interaction tests:** 17 more rows pass (146 of 343).

### What's done (M3: the other generics and the ingredients)
- **Stun:** blinds whoever faces it (fully within 11 m) for 5 s, and rings ears within 8 m; it flashes through a
  deployable shield's slits; cameras and drones (and whoever's watching them) aren't affected.
- **Smoke:** a cloud 5 m across for 10 s. Cameras, drones and pings can't see through it (a ping lands on the
  cloud); a Bulletproof Camera can.
- **Impact EMP:** within 2 m the defenders' electronics (Bulletproof Cameras, alarms, Nitro Cells, blockers, the
  level's cameras, the metal detector) are off for 9 s, and a defender in it loses his sights' zoom, cameras,
  drones and detonator. Skopós can't swap into an EMP'd shell. A Bulletproof Camera's dart is now the same EMP
  (0.75 m).
- **Barbed wire:** an attacker in it walks at half speed, can't sprint and loses 5 a second while he moves; drones
  slow a little, defenders not at all; two knife hits destroy it.
- **Deployable shield:** solid. Bullets, blasts, bodies and drones stop at it (attackers vault it); any blast close
  by destroys it; a knife hit makes its glass opaque and then it can't be picked up.
- **Proximity alarm:** sounds for everyone while an attacker is within 3 m (he's told he set it off); drones don't
  set it off. In a match's prep one that lands outdoors is destroyed.
- **Observation blocker:** the attackers' drones can't see through its barrier (up to 5 m wide); players and the
  defenders' cameras can.
- **Pinging a gadget:** a ping on an enemy gadget marks it, with its name.
- **Ingredients:** the fire extinguisher (shot, knifed or in a blast) bursts into smoke and concusses those close
  by; the gas pipe (shot or in a blast) throws a flame jet for 15 s, then goes off and burns the floor under it;
  the metal detector beeps while someone walks through it, and an EMP turns it off. They're live on Oregon too.
- **The Gadget Lab** has a fire extinguisher, a gas pipe and a metal detector (and a camera for the tests).
- **The interaction tests:** 51 more rows pass (129 of 343).

### What's done (M2: blasts and the lethal generics)
- **Every explosive goes off:** the frag at its fuse, the impact grenade on the first body or surface it hits, the
  Breach Charge and the Nitro Cell when you press their detonator, the Hard Breach Charge 4 s after it's on, the
  Claymore when a defender crosses one of its lasers.
- **Damage:** full close by, less further out, none past its edge; 70 % of it gets through each soft wall on the way
  (the Nitro Cell's all of it); steel and the level stop it. The frag does 150 (to 3.6 m), the Claymore 155 (in front,
  to 6 m), the Nitro Cell 171 (to 6 m), the impact grenade 40 (to 2 m); the Breach Charge is lethal close behind its
  wall and does up to 50 on your side of it; the Hard Breach Charge does 5 right at it. Your own blasts hurt you,
  teammates by the friendly-fire rules, and the kill feed names the gadget.
- **Destruction:** the Breach Charge opens a walk-through hole in a soft wall (studs too); the Hard Breach Charge a
  small square through anything breakable, steel included; grenades cut the soft walls close by. Hatches open, soft
  floors get holes you can see and shoot through (never fall through), barricades break, and gadgets close by are
  destroyed (a Bulletproof Camera's glass breaks).
- **The Claymore:** armed 1 s after it's down; three 2 m lasers (ahead and 30° either side) that pass under
  barricades and through holes; attackers walk through them; Skopós's idle shell doesn't set it off until she wakes
  that shell.
- **Shooting gadgets:** one bullet or a knife hit destroys a charge, a Claymore, a Nitro Cell, an alarm or a blocker,
  without a blast. Barbed wire, and anything in flight, can't be shot.
- **Everyone sees and hears it:** a fireball, smoke, a flash of light and a bang.
- **The Gadget Lab has dummies:** behind the plain soft wall, behind the steel, behind the barricaded door, and one of
  each team in the open.
- **The interaction tests:** 69 more rows of research/interactions.csv pass (78 of 343).

### What's done (M1: the framework)
- **Every gadget in both pools has its data:** data/gadgets/<id>.json (count, side, electronic, how it's thrown or
  placed, its size) and data/gadgets.json (taking one out, throws, picking up). Most numbers are placeholders, listed
  in research/OPEN_QUESTIONS.md ("Placeholders added while building Phase 8").
- **Your gadgets in your hands:** 3 takes your gadget out (Z: Striker's and Sentry's second one) and puts it away; 1 or 2
  brings a weapon back. Left mouse throws it (right mouse lobs it) or, held, places it where a green outline shows.
  With a charge out, the detonator is in your hand: left mouse sets the oldest off (3 takes out the next charge). Hold
  F on one of yours (wire, shield, alarm, blocker) to take it back. Others see what you hold.
- **Throws fly:** grenades bounce and roll to rest, impact grenades go off where they hit (or after 20 m), the Nitro
  Cell and the proximity alarm stick. A frag's fuse runs 4 s, cut to 2 s at its first bounce. Your own throw shows at
  once; everyone else sees it a moment later, on the same path.
- **They don't do anything yet:** a frag disappears at its fuse, a charge when you set it off. Blasts, smoke, stuns
  and EMPs come with M2 and M3.
- **Online:** every gadget is in one table the server sends with each snapshot; every player ends with exactly the
  server's (a checksum makes sure).
- **The Bulletproof Camera** works as before, but placing it is now 3, then left mouse held (it was a 1 s hold of 3).
  Sentry takes it out with Z when it's his second gadget.
- **Pick your gadget:** the loadout (Play page, planning screen, the labs' pause menu) has your gadget, or your two
  (Striker, Sentry: two different ones).
- **The Gadget Lab** (start page): the Destruction Lab's walls to try every operator's gadgets on, offline or online.
  Refill ammo also gives your gadgets back; Clear gadgets empties the room.

### How to test (needs Node 22.12+)
```
npm install
npm run build
npm start
```
1. Open http://localhost:8080 → **Gadget Lab**. Esc → pick Sledge: 3, then left mouse throws a frag; right mouse lobs
   the second. Pick Fuze (Breach Charge): go to *Soft walls*, 3, hold left mouse at the wall until it's on it, then
   left mouse sets it off. Pick Sentry: his gadgets are two selects in the loadout; Z takes out the second.
2. **Gadget Lab online** → *Copy invite link* in the pause menu, open it in a second window: what one throws, the
   other sees.
3. **Blasts (M2):** as Sledge, throw a frag at the defender dummy in the open: it's down, and the kill feed names the
   frag. As Fuze, a Breach Charge on the plain soft wall: the dummy behind it is down and the wall has a door-sized
   hole. As Mute, throw the Nitro Cell, walk well away and press left mouse.
4. **The Claymore:** as Striker (Claymore in his kit) or Brava, put one down, switch to the defenders in the pause
   menu and walk into a laser. As Fuze with the Hard Breach Charge, put it on the reinforced wall and wait 4 s.
5. **M3:** as Sledge, throw a stun at your feet (white for 5 s), and online with a friend as Mute, an Impact EMP at
   his Bulletproof Camera. As Thermite, a smoke grenade. As Sentry, lay barbed wire, then switch teams in the pause
   menu and walk through it. Shoot the fire extinguisher and the gas pipe by the doors, and walk through the metal
   detector.
6. **M4:** as Sledge, Z takes out the hammer: swing at the soft walls (close and from further away), the hatch from
   the platform, the barricaded door, and a dummy.
13. **M11:** as Fuze, pick the Ballistic Shield as his primary (Esc → loadout). Look through its window; hold left
    mouse to look round (the shield stays put); hold right mouse and it slides down, then fire; lean with Q / E. Online with a friend as Mute: he shoots your shield (no damage; 5 hits and you can't
    sprint), knifes it (it swings aside), throws a Nitro Cell at it; as Sledge, he hits it with the hammer. Sprint into
    the barricaded door: it holds; bash it once (your melee) and sprint again: you go through.
12. **M10:** as Lesion, Z and throw a mine at your feet, then switch to the attackers (pause menu) and walk onto it:
    the screen goes green at its edges, you can't sprint, and standing still holding F for 2 s pulls the needle. As
    Thermite or Fuze, put a charge on: Z now only gives its detonator until you set it off. As Skopós, look at your idle
    shell's barrier (shoot it: nothing; a frag next to it: gone), and knife a soft wall or the barricaded door.
11. **M9:** as Dokkaebi, ping (T) the defender dummy in the open: a red mark. Z, aim near it, left mouse: 7 s later
    it takes 40 and burns. Shoot it dead and press left mouse again: its phone is hacked (in a match, Observe then
    shows the defenders' cameras for 20 s). Online with a friend as Mute: let her call you, hold F to dismiss it, or
    let it go off and try your cameras.
10. **M8:** as Brava, Z throws a Kludge drone: drive it with WASD. In a match, hold left mouse on a defenders' camera,
    alarm, jammer or Nitro Cell for 3 s; then lean past your last drone to watch a camera you hacked.
9. **M7:** as Mira, go to *Reinforceable walls*, Z and hold left mouse at the wall for 5 s: look through it, then
   walk round to the other side (black). Shoot its red canister from your side and watch the glass go.
8. **M6:** as Mute, Z and hold left mouse at the floor; switch to the attackers (pause menu) and drive a drone at it,
   or put a Breach Charge near it and try the detonator. As Pulse, Z and face the attacker dummy in the open.
7. **M5:** as Thermite, Z, hold left mouse at the reinforced wall for 3 s, step back and press left mouse: sparks,
   then a hole you can walk through, and the dummy behind it is down. As Fuze, Z at the same wall (or a soft one, or
   the hatch from the platform): it drills, then its grenades come out on the far side. One at a time: once it's on,
   Z gives its detonator until it's set off.

The automated checks: `npm run typecheck`, `npm test` (the interactions test lists every CSV row: built ones pass,
the rest are todos), `npm run build`, `node tools/e2e/gadget-lab.mjs`.

### Known issues
- No sounds yet (Phase 11): the stun's ringing, the alarm's beeping, the wire's rustle are silent. A blast doesn't
  shake the view.
- Direct hits by a thrown grenade (5 hp) aren't in. Standing on a deployable shield doesn't destroy it.
- The impact grenade's hole is never big enough to walk through (our size, research/OPEN_QUESTIONS.md).
- Fuze's grenades also destroy his own waiting charges close to them (ours).
- Every gadget is a greybox in its kind's colour; the gadget in your hands is a box.
- You can't watch a Bulletproof Camera in a lab (cameras are a match's), so Dokkaebi's phone hack shows nothing there.

### Next
Your camera requests from before (each camera keeps where you turned it; the cameras reopen on the last one you watched;
on mobile, one Observe button with Skopós's shell as one of the cameras): done after the merge (above, D-155). Then
Phase 9 — Bot Training (PLAN §17).

---

## Phase 7 — Intel · ✅ complete (merged into `main`, PR #8)

**Done when (PLAN §17):** prep-phase droning and watching the cameras work online. The design is
`game/shared/src/intel/DESIGN.md` (D-134). It builds on Phase 6 (PR #7), which waits for your test.

| Milestone | Status |
|---|---|
| M1 Drones in the simulation and rooms: drive, jump, boost, drone holes; throw, drive, leave, pick up; prep in drone 1; shots destroy drones; protocol 13 | ✅ drones are pawns of their attacker (predicted like walking), two a round, data/intel.json; through drone holes and under door barricades; a shot destroys one (no death); protocol 13 |
| M2 Drones in the browser: the drone view and HUD, drawing drones, keys; dead attackers drive their drones | ✅ 6 throws, 5 enters and leaves (two keys since your test), Q / E switch, Space jumps, Shift boosts; the drone's camera and overlay; greybox drones; prep in your first drone; the match browser test drives one online |
| M3 Default cameras: viewing within limits, shooting them, broken state, dead defenders on cameras | ✅ 5 opens Oregon's eight cameras (defenders, alive or dead), Q / E go round them; each viewer turns their own view within the camera's limits; any shot breaks one for the round; the match browser test watches them online |
| M4 Pings, scans and the comm wheel | ✅ T pings where you look (from a drone or a camera too) for your team, through walls; a double tap is a danger ping; hold T for the comm wheel; Fire held 1 s on a drone or a camera spots enemies for your team; the match browser test pings online |
| M5 Bulletproof Camera and its EMP dart | ✅ hold 3 (ours) at a wall or the floor to place it; it joins the cameras after the level's (thermal: bodies glow); its front is bulletproof, its sides and back aren't; outdoors its signal goes after 10 s; its EMP dart jams drones for 6 s; protocol 14; the match browser test places and watches one |
| M6 The feed list across everything, spectating; checks, docs, review, report | ✅ attackers' feed list: their drones, then their teammates' (watched); a row of feeds over the view; watched cameras lit (blue to defenders, red to attackers); spectating when dead covers cameras, drones and teammates' eyes; the netsim measures prep droning (454 m over 10 preps, no misprediction); a review |

### What's done (your test, 2026-10-30; D-139)
- **Skopós's inactive shell no longer ends the round.** From the moment she starts a transfer, the shell she's leaving
  crouches and stands still, so it looks like her inactive shell, but it still counted as her body: killing it ended
  the round. Now a shell killed while she transfers out of it is her inactive one: she lands in the other at once.
  (Killing her idle shell at any other time already didn't eliminate her; that is now tested with real shots.)
- **Drones go up the stairs.** They drive up a staircase like bodies walk up it (its invisible ramp), at full speed;
  they still roll under railings.
- **Two drone keys:** 6 throws a drone you have in hand and drives it; 5 goes to a drone you have out (or a
  teammate's) and back to your body, and opens the cameras for defenders. Touch screens have a Throw button.
- **The planning screen on a touch screen in prep:** it now has a *Drive your drone* button, a tap outside it puts it
  away too, and the *Plan* button (top right) brings it back. With a mouse, Esc still does.

### What's done (M6: the feed list, spectating, checks)
- **The feed list (D-137):** on a drone, Q / E go round your drones out and then your teammates' out. On a
  teammate's drone you watch: your mouse turns your own view, its driver drives it. In prep (you are your first
  drone), Q / E go from it to your teammates' drones and back. 5 takes you back to your body.
- **The row of feeds** over a drone's or a camera's view: every one in the list (camera numbers, BP for a
  Bulletproof Camera, D1 / D2 for your drones, a teammate's name for theirs), the one you're on lit, broken ones
  struck out, teammates' drones in italics.
- **Lit cameras:** a camera someone watches shows a light by its lens, blue to defenders and red to attackers
  (Siege's colours since Y6S4).
- **Spectating when dead** (§7): dead defenders watch the cameras, dead attackers their drones and their teammates',
  and both can follow a living teammate's eyes (Phase 6).
- **Checks:** the match netsim now measures prep droning. In the 10-round match the attackers' drones covered 454 m
  over the 10 preps with no misprediction (`npm run netsim -- --match`); its 4-round unit test checks the same. The
  match browser test has an attacker go from their own drone to a teammate's in the 2v3 (38 checks in all), and there
  are 679 unit tests.
- **Review (D-138):** two reviewers read the phase (the shared code, the client); fourteen findings held up and all
  are fixed, each with a test where one can be written. The ones you'd notice: an outdoor Bulletproof Camera's lost
  signal and its dart's timer were wrong online; a ping key held down spammed danger pings; Q / E or C on a drone or
  a camera left your body leaning or crouched when you came back (the touch Lean buttons now switch feeds); a
  teammate's jammed drone never said so; on a camera, the storey and the where line followed your body; dead on a
  camera, the death message stayed over the feed; picking up a drone whose boost was recharging cost a correction;
  drones were covered by Quick Match's Attacker Safeguard.

### What's done (M5: the Bulletproof Camera)
- **Placing it:** a defender who took it (Mute by default, Sentry's default kit, Lesion's second gadget) holds 3 (ours)
  for 1 s looking at a wall or the floor within 2 m: on a wall it faces out of it, on the floor the way you face. One a
  round. The HUD says how many you have left.
- **Watching it:** 5 opens the cameras; it comes after the level's eight (Q from the first). Its view is thermal:
  bodies glow white in a green world. On a wall it turns 80° either way, on the floor all the way round.
- **Its EMP dart:** watching it, 3 fires the dart where you look. It bursts on the first drone on its way (or a wall)
  and jams every drone within 0.75 m for 6 s: it won't drive, and its feed shows static. Ready again 10 s later,
  whoever fires it; the dead watch but can't fire.
- **Breaking it:** its front is bulletproof (a bullet within 50° of straight on); a shot from the side or the back, a
  knife, or steel going up on its wall breaks it. Placed outdoors it loses its signal after 10 s.
- Protocol 14. D-136 has the details; every number but the dart's 0.75 m and the 10 s outdoors is ours (open
  questions, Phase 7).

### What's done (M4: pings, scans and the comm wheel)
- **Ping (T, ours):** a tap pings the spot you look at, from your body, a drone or a camera: a yellow mark for your
  team only, seen through walls and held at the screen's edge when it's off screen, with whose it is and how far, for
  5 s. Two quick taps make it a danger ping (orange). One each at a time: a new ping replaces yours.
- **Comm wheel:** hold T a quarter of a second and the wheel opens; point the mouse at a callout (Breach, Area clear,
  Help, Danger, Thanks, Defuser, Rotate, Push) and let go: your team's feed shows it. Let go in the middle to cancel.
- **Scan:** on a drone or a camera, hold Fire for 1 s (a gauge under the crosshair fills): every enemy within 10° of
  the crosshair and in sight is marked red over their head for your team for 5 s, and they're told they've been
  spotted. Let go of Fire before the next scan.
- Touch screens have Observe and Ping buttons. Pings and the wheel work in the labs' rooms too, for the players on
  your operator's side. D-135 has the details.

### What's done (M3: default cameras)
- **Watching (defenders, in prep and action, dead too):** 5 opens the first of Oregon's eight cameras; Q / E go to the
  previous / next working one; 5 again takes you back to your body (it stands still meanwhile). Down, you can't.
- **The view:** from the camera's lens, 70° wide; the mouse turns it up to 60° either side of where the camera faces and
  tilts it from 60° down to 10° up, the camera following at 60°/s. Each viewer has their own view (D-134): two
  defenders on one camera don't fight over it. The overlay says which camera, its room and how many are broken.
- **Breaking them:** any bullet through one breaks it for the round, from either side (shooting your own costs nothing
  yet); everyone sees it dark and askew, and defenders skip it (one broken while watched hands over to the next).
- In a match the cameras are drawn as small boxes with a lens (greybox).

### What's done (M1–M2: drones)
- **Two drones each attacker, every round (D-134).** In a match's prep you start in your first drone, out at the spawn
  you chose; your second is in hand. When action starts you stand at the spawn and the first drone stays where you
  left it. With the mouse free (Esc) the planning screen is up, as before; click the view to drive again.
- **Driving:** W/A/S/D at 4 m/s in every direction, the mouse turns and tilts the camera, Space jumps (1 m, once
  every 3 s), Shift boosts (6 m/s for 2 s, then 10 s to recharge). It fits through Oregon's drone holes and under a
  door barricade, not through walls; a fall doesn't hurt it. Its camera sits low and wide (90°).
- **Keys:** 6 (ours) throws the drone in your hand and drives it; 5 goes to one you have out, and 5 again goes back to
  your body (it stands still meanwhile). On a drone, Q / E go to your previous / next one out. F next to one of your
  own drones picks it up. Dead, 5 still drives the drones you have out. Down, you can't.
- **Shooting a drone:** any hit destroys it (defenders can, in prep too); it isn't a kill or anyone's death.
- **Online:** driving a drone is predicted like walking (no corrections in the tests); others see it as a small box on
  wheels; one in hand isn't sent to anyone. Protocol 13.
- Every number the research couldn't confirm is a placeholder in data/intel.json (open questions, Phase 7).

### How to test (needs Node 22.12+)
1. `npm ci`, then `npm run build && npm start`, and open http://localhost:8080 → *Play a match*. *Create* a Custom (or
   Practice) match and join it from a second window (or a friend).
2. Prep, as an attacker: you're in your first drone at your spawn. Click the view and drive it (W/A/S/D, the mouse,
   Space to jump, Shift to boost); drive through a drone hole: the basement corridor's to the Freezer hall, the
   Kitchen corridor's to the Meeting Hall, the Game Room's to the Master Bedroom, and up a staircase. Esc brings the
   planning screen back (on a touch screen, its Drive your drone button puts it away and Plan brings it back).
3. Action: you're at the spawn. 6 throws your second drone; 5 takes you back, and 5 again goes to a drone out; Q / E
   (on a drone) switch between them. Walk up to one and press F to pick it up.
   As Skopós, start a transfer (Z, then F) and have someone shoot the shell you're leaving: you land in the other.
4. As a defender, shoot a drone: one hit.
5. As a defender: 5 opens the cameras, Q / E go round them, the mouse turns the view; shoot one (outside, at the
   Construction site or the Junkyard) and it's skipped from then on. Dead, 5 still opens them.
6. Pings (with a teammate in a second window): tap T at a wall; your teammate sees the mark through walls, at the edge
   of the screen when it's behind them. Tap twice quickly for a danger ping. Hold T, point the mouse at a callout and
   let go: it's in your teammate's feed. On a drone or a camera, hold the left mouse button on an enemy for a second:
   they're marked red for your team, and their screen says they've been spotted.
7. Bulletproof Camera: pick Mute and, in prep, hold 3 looking at a wall. 5, then Q, watches it. With an attacker's
   drone in front of it, press 3: the drone is jammed for 6 s. Shoot it from the front (nothing), then the side.
8. With two attackers (a third window): on a drone, Q / E go on past your drones to your teammate's, which you watch
   while they drive it. When a defender watches a camera, the attackers see a red light by its lens.
9. Checks: `npm run typecheck`, `npm test`, `npm run netsim -- --match` (prep droning: metres driven, no
   misprediction), `npm run build && node tools/e2e/match.mjs` (prep droning, the cameras, a ping, a Bulletproof
   Camera and a teammate's drone, online).

### Known issues
- Drones pass through operators (they only hit the level, walls, props and the stairs' ramps), and away from the
  stairs climb only 5 cm without a jump (open questions, Phase 7).
- At the Kitchen's drone hole to the Security corridor (1F.dt4) a prop stands 0.3 m behind it on the Kitchen side, so a
  drone can't get through from there (our placeholder props, Phase 5's open questions 26–31).
- Each camera's wall and facing are placeholders (r6calls' icons, Phase 5's open questions); a camera doesn't stop the
  bullet that breaks it; attackers don't see a light on a watched camera yet; no sounds (Phase 11), no static near
  jammers (Mute, Phase 8).
- Pinging an enemy's gadget or a camera doesn't mark it with its icon yet (gadgets are Phase 8); pings show the
  pinger's name, not a number.
- The Bulletproof Camera doesn't stop the bullet that hits its plate, a knife breaks it outright (Siege's knife only
  breaks the glass), and it can't be picked up again. The gadget key does nothing else until Phase 8.
- Drones in use show no light yet, and a camera's light is on whenever anyone watches it (whether a passive viewer
  lights it in Siege is an open question). A teammate's drone is seen about 100 ms late, like every other player.

---

## Phase 6 — Match flow + lobby · ✅ complete (merged into `main`, PR #7)

**Done when (PLAN §17):** full 1v1 and 2v3 matches play start to finish. The design is
`game/shared/src/match/DESIGN.md` (D-118 to D-124).

| Milestone | Status |
|---|---|
| M1 Format presets (Quick Match, Unranked, Ranked, 1v1, Custom, Practice) and the match logic, tested on its own | ✅ six formats in `data/modes`, the match logic in `game/shared/src/match/` (sides, overtime, bans, votes, picks, attrition, pools, rating, the nine win conditions) |
| M2 Match rooms on the server: lobby, rounds with spawns, red walls, run-outs, elimination and time wins | ✅ a room runs a match: lobby, bodies only in prep and action, defenders at the site behind red walls (predicted), attackers at their spawn, run-outs, the kill plane, leavers; protocol 11 and the room list; tested with a 1v1 and a 2v3 through the real messages |
| M3 The defuser: carry, drop, pick up, plant, disable, every win condition | ✅ hold F to plant (7 s, predicted) or disable (7 s), F to pick up, G to drop, dropped where the carrier goes down, a plant under way past the timer, a hatch broken under it, the last attacker downed after the plant; finding the site by sight |
| M4 In the browser: Play page, lobby, ban and planning screen, HUD, scoreboard, round and match summaries | ✅ the Play page (create in any format, join by code, the open matches, your loadouts); the match page: lobby, ban vote, planning (operator, weapons and attachments, site vote or spawn, the defuser), HUD and markers, Tab scoreboard, round banner, summary; with no body the camera circles the map, waits at an attacker's spawn in prep, or follows a teammate after you die; browser test of a 1v1 and a 2v3 |
| M5 Each format's details: Quick Match, Ranked rating, 1v1 attrition, Custom, Practice | ✅ Quick Match's pre-setups and attacker safeguard; Ranked's local rating with our tiers; 1v1's attrition on the planning screen; Custom's every rule (who attacks first too); Practice ended by its host; protocol 12 |
| M6 Checks: a 10-round netsim match, browser tests of a 1v1 and a 2v3 match, docs, report | ✅ a whole 10-round match in the netsim, ten clients, no desyncs; the browser tests of a 1v1 and a 2v3; a review of the phase (ten problems, all fixed, each with a test); this report |

### What's done (M6: checks and the review)
- **A whole match in the netsim (D-132):** `npm run netsim -- --match` plays a 10-round Custom match on Oregon with
  ten clients over a simulated bad network (100 ms round trip, jitter, stalls, clock drift): the lobby, a ban vote
  every round, operator picks (two players taking the same operator: the second is refused), site votes and spawns,
  prep behind red walls with the pre-setups, action with everyone moving and shooting, and the sides swapping every
  round. The harness ends each round a different way (eliminations, on time, a plant that goes off, one disabled),
  so each team wins five. At every round's end no client may need a correction, and every client's walls and view of
  the match must be the server's. Three seeds: no desyncs, about 12 kbps down per player, the server's tick 0.5 ms on
  average and 2.5 ms at the 99th percentile. A 4-round version with four clients runs with `npm test`.
- **The review (D-133):** a review of the whole phase found ten problems. All are fixed, each with a test that fails
  without its fix:
  - picking a second operator on the planning screen could be undone by the server's answer to the first (over a
    slow link the two kept swapping);
  - a player who left couldn't get back into a full match, and elsewhere came back as a new player: now, back with the
    room code under the same name, you get your slot, team and stats again;
  - back in the lobby, players who had left during the match still held their slots;
  - a defuser dropped off a rope or a ladder (or by a carrier killed in the air) hung where they were, out of reach:
    it now falls to the floor under them;
  - in prep, a defender held back by the red walls in mid-air kept gathering fall speed;
  - the carrier could plant in a site the attackers hadn't found yet (Ranked, Unranked, Custom), and their own screen
    didn't show the plant: an attacker who walks into the site now finds it;
  - a player who had just gone down and then left (or fell out of the map) didn't die for it;
  - smaller ones: the round history sent in a long Practice, the lobby's "first to N", a misplaced code comment.

### What's done (M5: each format's details)
- **Quick Match's pre-setups (D-128):** as prep starts, the site has two walls (or a wall and a hatch) reinforced and
  its rotation holes cut, on top of the defenders' pool: Laundry/Supply the Laundry–Freezer and Supply–Bunker walls, a
  vault hole Supply Closet–Laundry and a crouch hole Supply–Laundry; Kitchen/Dining the Kitchen–Meeting and
  Dining–Small Tower walls, a vault hole Kitchen–Dining; Meeting/Kitchen the Stage's wall to the 1F Tower and hatch H5;
  Kids'/Dorms the Kids'–Low Attic and Game Room–Walk-In walls, a vault hole Kids'–Dorms. They are the research's top
  two reinforcements and its rotation holes per site (our derivation: open question 9). A vault hole is vaulted
  through (Space), a crouch hole walked through crouched. Custom and Practice can switch pre-setups on.
- **Quick Match's attacker safeguard (D-129):** for the first 10 s of action an attacker takes no damage from bullets
  or the knife until they go into the building. The attackers' HUD counts their own down; the defenders' says how long
  the attackers are safeguarded.
- **Ranked's local rating (D-130):** your browser keeps your rating (1000 to start) and sends it in the lobby; at the
  end everyone who played is rated (a win against an equal team is worth 16) and the summary shows each change. Our
  own tiers, from Cadet to Colonel, show in the lobby, the summary and on the Play page next to Ranked.
- **1v1's attrition:** on the planning screen the operator you won the last round with is greyed out ("won you the
  last round").
- **Custom (D-131):** the host also sets who attacks first (drawn, Blue or Orange), how the site is chosen and when
  attackers learn it, overtime, bans, pre-setups, the attacker safeguard, red walls into action, friendly fire and
  reverse friendly fire. Practice has the same settings without rounds and overtime.
- **Practice:** its host ends it with *End practice* (on the planning screen, or in the pause menu): the summary, then
  *Back to the lobby*.
- **The match browser test on CI:** its 2v3 teamkill fired from the hip, and most such shots at 3.6 m miss; on a slow
  runner the tries ran out. It aims down the sights now, and the first shot kills.

### What's done (your requests, 2026-10-29)
- **Planting crouches you:** a standing planter crouches for the 7 s plant and stands back up after it (prone stays
  prone). It's in the shared simulation, so it's predicted and everyone sees it. Disabling doesn't crouch (yet): say
  if it should (one switch in data/objective.json).
- **Your loadouts:** the Play page has *Loadouts*: pick an operator and set both weapons and every attachment (sight,
  barrel, grip, laser), with the numbers the game uses. The planning screen has the same rows for the operator you
  pick, and the labs' pause menu too. Each operator keeps what you set, in this browser, and carries it into every
  match and lab (D-126).
- **Drones and default cameras** come with Phase 7 (Intel), after this phase: drones, the default cameras, the
  bulletproof camera, pinging, spectating and the comm wheel.
- **A crash the browser test found:** Skopós defending the Meeting Hall could stop the whole server (her second
  shell's spot was inside a wall). The shell now stands on whichever side has room and never past a wall. A test
  puts her at every spawn of every map. A room that hits a bug now closes on its own instead of stopping the
  server (D-127).

### What's done (M4: matches in the browser)
- **Play** (home page → *Play a match*): your name, *Create* a match in any of the six formats, *Join* by code,
  and the open matches (the server's list, every 3 s; private rooms aren't in it).
- **Lobby:** Blue and Orange, 1–5 each (uneven is fine), ready marks, the host's star. Join a team, ready up; the
  host moves (⇄) and kicks (✕) players, swaps the teams, picks the format, sets the bans and reinforcements (and
  in Custom the rounds and every timer), makes the room private, and starts once everyone is ready.
- **Ban** (Unranked, Ranked, Custom with bans): vote for one of the other side's operators; your team bans the
  most-voted one.
- **Planning** (one screen, one timer, D-118): your operator (banned and taken ones greyed out), your weapons, the
  site vote (defenders) or your spawn (attackers), and an attacker takes the defuser. Attackers keep the screen in
  prep, over their spawn's view (click the view to look around; Esc brings the screen back).
- **The round:** the top bar has both scores with each team's side, the phase and its clock (the fuse once
  planted), the round and overtime. Under it: the site (attackers: once found), who has the defuser (G drops it),
  run-outs detected, the reinforcements left in prep, the red walls. Plant and disable show on the hold gauge; the
  defuser, its carrier and detected defenders are marked in the world. F plants, disables and picks up.
- **Tab:** the scoreboard (operator, K/A/D, alive, dead or left). **Dead:** after 3 s you look through a living
  teammate's eyes (click for the next).
- **Round end:** a banner with the winner and how. **Match end:** the score, every round and how it ended, each
  player's K/A/D, the MVP, and the host's *Back to the lobby* (same teams).
- In a match there are no lab tools, Go to, free camera, storey views, third person or hitboxes, and none of the
  lab's labels, spawn discs or camera cones (the bombs stay) (D-125).

### How to test (needs Node 22.12+)
1. `npm ci`, then `npm run build && npm start`, and open http://localhost:8080 → *Play a match*. (Or `npm run dev`
   with the server in a second terminal, as in Phase 5, and open http://localhost:5173.)
2. *Create* a match in any format and send its code or invite link. Every browser window is a player, so a second
   window lets you try it alone; friends need the server where they can reach it (your Railway deployment).
3. Your loadouts: on the Play page, *Loadouts*: pick an operator, change a weapon or an attachment, and reload
   the page: it stays. In a match the planning screen has the same rows for the operator you pick.
4. Planting: as an attacker, take the defuser on the planning screen, find the site in action and hold F inside
   it: you crouch for the 7 s and stand back up after.
5. Quick Match (M5): create one with a friend (or a second window). As prep starts, the site's two walls (or a wall
   and the hatch) already have steel and its rotation holes are open: at the Laundry, vault through the Supply
   Closet's hole and walk crouched through the Supply's. In action an attacker can't be hurt for 10 s unless they go
   in (the HUD counts it down for both sides).
6. Ranked: the lobby shows each player's tier and rating; play it to the end and the summary shows each change (a
   win against an equal team: +16). Your rating is kept in this browser; the Play page shows it next to Ranked.
7. 1v1: win a round, and the next planning screen greys out the operator you won it with.
8. Custom: in the lobby, the host picks who attacks first, the site, overtime, bans, pre-setups, the safeguard and
   friendly fire, as well as the rounds and timers. Practice: play a few rounds alone or with a side empty, then *End
   practice* (planning screen or pause menu).
9. Coming back (M6): in a 1v1 with a friend (or a second window), close one window mid-match, then join again with
   the room code under the same name: you're back on your team, with your kills and deaths, from the next round.
10. The defuser off a rope (M6): as the carrier, hook onto an outside wall (rappel), climb a few metres and press G:
    it lands at the wall's foot, where a teammate picks it up (F).
11. Finding the site (M6): in Unranked (or Custom), walk into the site with your back to its bombs: the HUD names the
    site at once, and holding F there plants.
12. Checks: `npm run typecheck`, `npm test`, `npm run netsim -- --match` (the 10-round match, about 30 s), and
    `npm run build && node tools/e2e/match.mjs` (a 1v1 and a 2v3 played in browsers from start to finish, about
    6 minutes). `npm run check` runs everything but the netsim.

### Known issues
- Every Phase 6 timing and rule we couldn't confirm is a placeholder: the planning screen's one timer, the round-end
  banner, 1v1's side swap, overtime sides, Quick Match's reveal and safeguard, the defuser's reach and keys, finding
  the site by sight (25 m, 45°), what happens to a leaver's operator, the pre-setups (research/OPEN_QUESTIONS.md,
  "Placeholders added while building Phase 6", 1–9).
- Coming back is by name (there are no accounts): whoever joins a match under way with the name of a player who left
  takes their slot. Your body isn't kept while you're away: you die where you left and play again from the next round
  (D-123).
- Your ranked rating lives in your browser, so it's only as honest as your friends (D-124).
- With nobody's pick to go on, the defuser goes to the first attacker in slot order (Siege's "defuser priority" is
  unknown), and an attacker idle all prep keeps it: dropping it at action start needs bodies in prep (drones,
  Phase 7).
- Until drones and cameras (Phase 7), attackers find the site only with their own eyes or by walking into it, and in
  prep they wait at their spawn's view.
- While playing, clients are still corrected now and then where bodies touch or brush a wall (sub-millimetre
  differences, Phase 2's known issue); the netsim finds none from the match itself.
- Everything from Phase 5's list below still holds (Oregon's sizes and markers are placeholders until your walks).

### Next: Phase 7 — Intel
Once you've played matches and signed off: drones (prep-phase droning, the drone holes), the default cameras and the
bulletproof camera, pinging, spectating and the comm wheel (PLAN §17); done when prep-phase droning and watching the
cameras work online.

---

## Phase 5 — Oregon greybox · ✅ complete (PR #6)

**Done when (PLAN §17):** you walk it and sign off on layout accuracy: ✅ signed off 2026-10-29, after rappel (M8),
which came before the Phase 5 report (D-080). The design, with the review's amendments, is `tools/mapgen/DESIGN.md`.

| Milestone | Status |
|---|---|
| M1 Oregon 1F walkable, offline and online (generator, wall extraction, engine prep) | ✅ 1F built from the floor plans; batched drawing and a stats overlay (F8); browser test |
| M2 All storeys stacked: B, 2F, Cat Walk; rooms and callouts; ceilings, soft floors, hatches, drone holes; storey views | ✅ four storeys, 49 rooms, 12 soft floors, 6 hatches; hide-above, plan view, HUD line; browser test |
| M3 Stairs and the ladder (grab it from the top too) | ✅ every staircase inside the building, the ladder both ways, the walk graph: every room reachable; browser test |
| M4 Roofs, the outside and the three attacker spawns; free camera | ✅ roofs on every part of the building, the outside blockout with the Bunker and Tower outside stairs, five attackers at each insertion point, a free camera in every lab; browser test |
| M5 Sites, defender spawns, cameras, ingredients, zones, cover props | ✅ the four bomb sites with Go to by site, five defenders at each, eight cameras, nine ingredients, 29 cover props (bullets go through the wooden and soft ones), the building, spawn-peek, run-out and rappel zones, every marker drawn; browser test |
| M6 Walk-ready: every check, performance on Oregon, your walk #1 | ✅ every structural check, the generator's report, the blueprint check, Oregon's performance measured (server, client, browser); your walk #1: "really accurate" |
| M7 Your corrections, round by round, to sign-off | ✅ walk #1's fixes in: the Attic's hall a vault over the Low Attic (after your screenshot), vaulting through holes in walls, no page zoom on phones; your sign-off on 2026-10-29 |
| M8 Rappel | ✅ on every outside wall: hold Space to hook on (at a wall's foot, upside down over a roof edge, or out of a window), climb (over the eaves too), move along, turn over, shoot and knife; swing into a window or breach it with Space; predicted online with no mispredictions; browser test and a netsim run; three rounds of your corrections; ✅ your test online at +100 ms passed (2026-10-29) |

### What's done (M8: rappel, round 3 after your second test)
- **Over the eaves:** where a roof hangs over the wall, climbing up stopped with your head under it. Climbing into
  it now takes you over the edge onto the roof's slope, as at a bare edge (D-117). 20 of the 55 rope faces had the
  problem: the Dorms' south wall from your screenshot, the other 6.2 m roofs' eaves, and the Big Tower's and Cat
  Walk's 9.2 m ones.
- **Not through walls:** climbing over the top went through the Big Tower's gable end into its closed roof space,
  and from the Kitchen's north wall through the Kids' Dorms' wall (set back from the edge) or its barricaded window
  into the room. Over the top now needs nothing behind the edge taller than a vault, and room for a tucked body,
  as a vault does; those spots stop under the edge.
- **The rope drawn:** near an inside corner the rope was drawn slanting to the next wall's rope; it now hangs from
  your own.
- F stays the key to let go.

### What's done (M8: rappel, round 2 after your test)
You found it clunky and not like the game; each thing you asked for is in (D-116):
- **The key:** hold Space (the vault button on touch) to hook on; F lets go. Where you could also vault, a quick
  tap still vaults (as you let go of Space).
- **Out of windows:** inside, at an open window with nothing to vault onto outside (the Big Tower's 2F window), hold
  Space: you climb out over the sill onto the rope.
- **Animations:** hooking on moves you onto the rope instead of snapping there (0.6 s from a wall's foot; 1 s over
  a roof edge, turning upside down on the way, or out of a window, ducking over the sill or the railing), turning you
  to face the wall. C turns you over in half a second (you hang still meanwhile). Others see all of it.
- **Swinging:** Space at a window swings you out about 0.9 m and back in (0.8 s): in through an open window, or
  into its glass and barricade (the rappel breach). A barricade that holds bounces you off, out and back again
  (0.4 s). The rope is drawn to where it's fixed, so it angles out with you.
- **The view:** at most 90° either side of the wall; it holds still while you move onto the rope or swing.
- **The knife** works on the rope.
- **Fast descent:** Shift with S drops you twice as fast (5 m/s).
- **The Balcony:** climbing its wall takes you over the railing onto it; from the Balcony, facing out over the
  railing, hold Space to go over it onto the rope.
- **Skopós:** her shell's camera works on the rope; swapping to her other shell doesn't while she hangs there.
- **From the reviews of round 1:** walls a few centimetres apart one over the other (the Garage's east wall) no
  longer stop the climb halfway; at the bottom of a rope over a ledge narrower than you (the Kids' Dorms' north
  wall) S puts you on the ledge; on the Garage's south wall Space no longer offers a swing onto its roof (W climbs
  over); the crouch toggle no longer leaves you crouched after the rope; the free camera or Skopós' camera no
  longer turns you back over; in third person and the plan view the mouse isn't reversed upside down; the speed
  readout works on the rope.

### What's done (M8: rappel)
Rappel (D-114, D-116), on Oregon's 55 rappel faces (the orange zones, O):
- **Hooking on:** hold Space (0.5 s, a gauge shows it) at the foot of an outside wall facing it, at a roof edge
  facing out over the drop (you go over upside down), or inside at an open window (you climb out). Faces one over
  another in a plane are one rope, so the Big Tower's north wall is one rope from the ground to the top of its
  wall (9.2 m). Attackers only in a match; anyone in a lab room. In a lab, where you could also reinforce or
  barricade (F), the prompt shows an attacker the rope first and a defender the panel.
- **On the rope:** W climbs, S descends (Shift: fast), A and D move along the wall (Shift faster); C turns you
  upside down and back. You can lean, aim, fire, reload and knife, looking at most 90° either side of the wall;
  lethal damage kills outright. At the top you climb over onto the roof where you can stand (over a railing, or
  from under an eave), else stop under the edge (a gable end, a wall set back from the edge); at the bottom you
  land, and F lets go anywhere.
- **Windows:** right side up, Space swings you into the window in front: in through it when it's open; at glass
  or a barricade (the Siege X rappel breach) the glass breaks, and a fresh barricade bounces you off with a kick
  that wears it; the next swing goes through it. A barricade already worn (a knife hit, a few bullets) gives way
  on the first swing.
- **Online:** predicted like the ladder. The online tests at 94 ms each way (hooking on, climbing, moving, turning
  over, coming down, the breach), each with a lag spike longer than the server waits (mid-hold, mid-turn, upside
  down, mid-swing), have no mispredictions; the netsim's rappel run (ten bots on ten walls, 100 ms round trip with
  jitter, 400 ms stalls and clock drift; they knife and swing too) has none.
- **Not in v1:** going around a corner from one wall to the next (Siege X) moves to Phase 8 (D-115).

### What's done (M7: your walk #1)
You walked it and found it "really accurate", with two issues, and a bug on phones (research/oregon/walkthrough.md
logs all three):
- **The Attic's ledge:** first built as the hall 0.2 m lower than the rest of 2F; on your screenshot of that you
  said the part that is down needs to be raised to about vault height. The Attic's hall now stands 0.9 m over the
  Low Attic (our window sills' height): facing it from the Low Attic, Space vaults you up; walking south you drop
  back down. A room's floor can now be raised or dropped (`floorShifts` in layout.json): a raised one is solid
  down to the storey's slab, its hatch and soft floor on top over a shaft to the room below; the hall's part of
  the Attic roof has no ceiling, so you stand under the slopes; its drone hole sits on its floor. The walk graph
  now counts a ledge you can vault onto as a way between rooms. I couldn't find an in-game picture of the Low Attic
  looking into the hall, so the height, and which side is up, are my reading of your note (open question 33).
- **Vaulting through holes:** a hole in a soft or reinforceable wall can be vaulted through when it's low and big
  enough, by the vault's own rules: its bottom 0.3–1.1 m up, about 1 m of room above that, and the body's width
  (open question 34).
- **Phones and tablets:** tapping fast no longer zooms the page in. iOS ignores the page's "no zoom" setting, so
  the lab pages now cancel pinch gestures and a second tap within 0.35 s themselves.

### What's done (M6)
- **Your walk's checklist:** `research/oregon/walkthrough.md` has the route, the ten questions to settle on the
  walk, and every room's list as we built it, read off the built level so each thing is in the rooms it really
  joins: soft walls with their reinforcements, doors, windows and open passages with the side they are on and
  where they lead, stairs, the ladder, hatches, drone holes, soft floors and ceilings, bombs, defender spawns,
  cameras, extinguishers, gas pipes and furniture. Outside: the spawns, the outside cameras and stairs, every roof
  with its shape, the ways onto the roofs, and the fences by height. `npm run mapgen` keeps it up to date (a ticked
  line stays ticked). Each mismatch you find goes into its table.
- **Every check of the design (DESIGN §9.2):** new: every drone hole of the research is built or left out with a
  reason (the tunnel along the basement Supply Room's south-east strip is left out: where it comes out is open);
  two faces of different colours never lie in one plane (they would flicker); level.json stays under 500 KB (it's
  150 KB); two copies of Oregon given the same damage end identical.
- **The generator's report:** `npm run mapgen` writes `builds/mapgen/report.md`: what it built, against the budgets
  the engine was sized for (977 of 2,500 solids, 179 of 300 panels), every value still a placeholder (553 in
  297 records), and how far the wall files sit from the floor-plan extraction (at most 0.26 u).
- **Against Ubisoft's blueprint:** `python3 -I tools/mapgen/extract/bpcheck.py` measures our walls on the
  official blueprints: 93% of the basement's hard walls by length agree within 0.23 m, 99.6% of 1F's, 99% of
  2F's, 100% of the Cat Walk's, and no door or window stands where the blueprint draws solid wall (question 32
  has the few that don't agree). The overlay page can show the research's room boxes too.
- **Performance on Oregon (D-108, D-109):**
  - The server, 10 bots walking and firing: a step takes 1.3 ms on average, 3.0–3.4 ms at the 99th percentile
    (the bar: 4 ms). Fighting across the Kitchen's soft wall (523 cuts in 20 s): 4.2–5.4 ms, from 5.8 ms
    before I made the walls' damage update local (the same result, a fraction of the work).
  - The client: a bullet hole redraws its panel in 0.2–0.6 ms (the budget is 1 ms), so the soft floors stay
    in 4 m tiles.
  - In the browser: flying through every room, the page's own work is 3.5 ms a frame (9 ms at the 95th
    percentile), with up to 492 draw calls; an explosive's redraw is 0.4 ms typical and up to 2 ms on this
    machine.
  - Your PC's frame rate is still the real test (F8).

### What's done (M5)
- **The four bomb sites (D-103):** Kids' Dorms / Dorms Main Hall (2F), Kitchen / Dining Hall and Meeting Hall /
  Kitchen (1F), and Laundry / Supply (B), each bomb where r6calls draws it, A and B as r6calls letters them. The
  pause menu's Go to lists them first, under "Bomb sites": each puts you at the site's first defender spawn.
- **Defenders (D-103):** five at each site, three in its A room and two in its B room, facing between the bombs.
- **Cameras and ingredients (D-103):** r6calls' eight cameras, each on the nearest wall of its room under the
  ceiling, looking down at the room's middle (the three outside on 3 m posts, looking at the building), and its
  seven extinguishers and two gas pipes on the nearest wall.
- **Cover props (D-104):** 29 pieces of furniture from r6calls' floor images: the tables, counters and the Kitchen
  island, the beds and the Dorms' bunks and wardrobe, the Laundry washers, the chest freezers, the Game Room's
  table and sofa.
  Low ones (up to 1.1 m) can be vaulted. **Bullets go through the wooden and soft ones** at ×0.7 each, counting
  toward the two walls a bullet can go through; the metal ones (washers, freezers, bunks) stop them (D-102). No
  prop blocks a doorway, a hatch or the stairs, and every room is still reachable.
- **Zones (D-105):** the building on each storey (inside the walls; the roofs and the Balcony are outside), the
  spawn-peek spots and run-outs of the research at the doors and windows they name, and rappel faces on every
  outside wall above ground. Press O to see them: rappel faces orange, spawn peeks green, run-outs red.
- **Markers (D-106):** the bombs (red cases), the cameras (with a cone the way each looks), the extinguishers
  (red), the gas pipes (yellow) and every spawn (a disc and an arrow: attackers orange, defenders blue) are drawn
  with their names, and hide with their storey.
- **Checks:** every bomb in its room, every camera and ingredient against a wall of its room, the defenders on
  their site's floor, each prop clear of doorways, hatches and stairs, a bullet through the Kitchen island and
  stopped by a freezer, each storey's building zone holding its rooms, the peeks inside and the run-outs outside
  their openings, a rappel face outside every outside door and window. The browser test goes to each site from
  Go to, counts the markers and switches the zones view.
- **Review (D-107):** two reviewers read the M5 changes; seven findings held up, and all are fixed, each with a
  test. The ones you'd notice: a Dorms bed stood through the wall, mostly in the Game Room, and what I'd traced as
  the Game Room's pool table was its rug (now its table and sofa); an extinguisher outside could be put inside;
  a prop could stand in an open passage. The build now also fails if a prop goes into a wall, and the walk graph
  sees the props again.

### What's done (M4)
- **Roofs on the whole building (D-097):** 17 roofs with the research's names. Pitched where the roof renders
  show a ridge (the Tower, the Tower's two west parts, the brown cross roof over Dorms, Armory, Attic and Master,
  the Small Tower, the Meeting roof west of the Attic), flat where they don't (the Dining roof, the Kids roof, the
  Meeting roof east of the Attic, the Balcony, the Garage strip, the corners round the cross). Every flat roof and
  slope is walkable; the gable ends are closed. The 2F rooms have a ceiling at 6.0 m, the Meeting Hall and
  Kitchen Corridor look up into their roof. Onto the roofs: the Office's north window and the Dorms' big window
  onto the Dining roof, the Master's door onto the Balcony, the Armory Corridor's and 2F Tower's windows onto the
  Meeting roof. The build now fails if a room has nothing over it or a roof stands on nothing.
- **Free camera (D-098):** press N in any lab and fly (WASD along the view, Space up, C down, Shift faster)
  while your body stays put; N goes back to it, F puts it on the floor under the camera. Also in the pause
  menu's Lab tools.
- **The outside (D-099):** 79 items read off the r6calls background: the greenhouse, sheds, silos and tanks,
  the garden, the Junkyard's trailers and tyre walls, the bus, vans and cars, fences and low walls (1.0 m, you
  vault them), and the construction site (the house's shell, the excavator, the generator, lumber). The
  **Bunker stairs** go down from the ground east of the building, in a sunken passage, to the Bunker
  Entrance's east door. The **Tower's outside stairs** go up from beside the 1F Tower's east door to the
  Meeting roof east of the Attic. The **Balcony** has its railing.
- **Attacker spawns (D-100):** five at each insertion point (Junkyard, Street, Construction), facing the
  building. Go to takes you to each.
- **Checks:** every room has something over it, every eave rests on a wall, no roof covers a window's sill;
  the three spawn groups, the Bunker passage and the Meeting roof are one walkable piece of outside; a body
  walking at the play area's edge stops there; the browser test visits each spawn and drops you on the
  Dining roof from the free camera.
- **Review (D-101):** two reviewers read the M4 changes; eight findings held up, and all are fixed, each with a
  test. The ones you'd notice: F, leaving the free camera, also pressed "use" for your body (it grabbed the
  ladder if one was in reach); a weapon key pressed while flying switched weapons when you came back; F with the
  camera inside a wall put you in the wall (now the camera stays, with a message); a cable reel stood half inside
  the Meeting Hall (it's 6 m further east on the background); and a slot from the Kitchen Corridor ran into the
  Tower's west roof space. The build now fails if anything outside stands in a room.

### What's done since M3: your stairs walk (D-095)
- **The White Stairs** now go up east, both flights, one over the other, and each fills the stairwell wall to
  wall. From the basement you arrive on the 1F landing by the Security Corridor door. The flight to 2F starts in
  the Security Corridor's south-west corner, so from that landing you go round through the corridor, and it
  arrives by the 2F door.
- **The Armory Stairs** now go up north, both flights, wall to wall. From the basement's south landing (by its
  door) you arrive on the 1F north landing (by the Lobby door). The flight to 2F starts at the 1F south end,
  open to the Lobby, and arrives at the south end of the Armory Corridor. The 2F "Armory Stairs" callout now
  covers the top of the stairs.
- **The Small Stairs** (after your second look, D-096) go the first way round again, now wall to wall: up north
  through the passage beside the Small Tower's corner, a landing in the corner, then east along its north wall
  onto the 2F walkway to the Office, 2.1 m wide. The two 2F walls of that corner now stand on the 1F walls under
  them (the 2F image draws them on the same spot).
- **The Tower Stairs** keep their width: the 2F image has floor beside them, where the Cat Walk ladder stands.
  Their landing now meets the north walls.
- **The basement's frame:** to stack full-width flights, the basement's stairwells have to sit under the 1F
  ones, and the basement image does that only when drawn 2.4% larger, as 2F is. That frame also puts hatches H2
  and H3 well inside their rooms. H1 then sat over a wall, so it moved 1.07 m east inside the Meeting Hall.
- **Checks:** every run walks up and down; every flight can be climbed hugging its open sides; the walk graph
  still reaches all 49 rooms; the browser test walks the Armory Stairs up north now.

### What's done (M3)
- **Stairs (D-091):** all seven runs of the four staircases inside the building. The Tower Stairs (S1), the
  White Stairs (S2) and the Armory Stairs (S3) go from the basement to 2F; the Small Stairs (S4) go from 1F to
  2F.
  - Each run is built from its stairwell: straight, a switchback with a landing, or an L (the Small Stairs).
  - The flights are open underneath, so one can stand over another: the Armory Stairs are two flights, one
    over the other, as you described.
  - The floor above opens where your head would meet it, with a rail round the hole wherever there's no wall.
  - Every step is 0.2 m high (16 to a storey).
- **The ladder (D-092):** from the 2F Tower up to the Cat Walk. You can now get on it from the top too: stand at
  the gap in the well's rail, face the drop and press F; S climbs down, W back up.
- **The walk graph (D-093):** a map of everywhere a body can stand and walk, read from the game's own
  collision. From the Junkyard spawn, with every barricade broken and nothing breached, it reaches all 49
  rooms on every storey.
  - It found the 2F Office shut off: my first guess at the Small Stairs put their stairwell across the only
    walkway to the Office door.
  - They're now an L that arrives on that walkway.
- **Plans:** the stairs are on the plans in red, darker as they climb, with an arrow pointing up. Landings and
  the ladder are drawn too, and the comparison page has a stairs layer.
- **The Oregon page:** the help explains the stairs and the ladder.
- **Checks:**
  - A body walks up and down every run, between the rooms the research names.
  - A body climbs the ladder and comes back down from the top.
  - The browser test walks the Armory Stairs from the basement to 1F and back, and takes the ladder both ways.
- **Review (D-094):** two reviewers read the M3 changes. Seven findings held up, and all are fixed, each with a
  test. The ones you'd notice:
  - Walking up a staircase hugging an open side, you stopped dead a third of the way up, your head against
    the floor above. Those sides now have a handrail, with an invisible guard up to the floor above.
  - Holding Space at the top of the ladder grabbed it, so climbing with Space held could loop at the top.
    Now only F grabs it from the top, on your feet, and never through a wall.

### What's done (M2)
- **Every storey stacked:** B, 1F, 2F and the Cat Walk (3F), each from its own wall file and placed through its
  frame (P2: B as drawn, 3F scaled onto the tower's walls). Floors at −3.2, 0, 3.2 and 6.2 m. The basement is
  underground, so its walls stop under the 1F slab. All 32 soft walls are in (7 on B, 17 on 1F, 8 on 2F), with
  every storey's doors, windows and drone holes.
- **Rooms and callouts (D-085):** the 49 rooms of the research, each with its callout. The generator floods each
  storey's plan (5 cm cells) from the compiled walls; 11 splits divide spaces the plans draw as one (a hall and
  its stairs). Each room becomes floor rectangles (what the HUD looks up) and an anchor 0.45 m clear of the
  walls (Go to and its label). The checks fail on two rooms in one space, a seed on a wall, or an anchor where a
  body doesn't fit, and report any enclosed space bigger than 2 m² that has no room.
- **Floors and ceilings (D-086):** each storey's floor covers its footprint and is the ceiling of the one below;
  the ground is the play area, less the hatches.
  - 12 soft floors (SF-2F-01 to 11 on 2F, SF-3F-01 on the Cat Walk) cover the rooms the research names, to
    their walls. They're cut into tiles of at most 4 m in 0.4 m joist spacings, and a bullet that crosses a
    seam goes into one surface, not two (D-088).
  - 6 hatches (H1–H6): r6calls' squares, clipped to the room above, breakable and reinforceable from the top.
  - The Cat Walk's centre is an open well over the 2F tower, inside a 1.0 m rail you can vault.
- **Where the sources disagree (D-087):** we follow Ubisoft's blueprint. SF-2F-10 and SF-2F-11 are soft, and five
  soft floors use Ubisoft's bigger extents. The Game Room's south window and the 2F Small Tower's south opening,
  which only r6calls 2026 draws, are built as wall. Each choice is one field in `layout.json`.
- **The Oregon page:**
  - H hides the storeys above yours. M opens the plan view: your storey from above, north up, centred on you;
    the wheel zooms and you can keep walking. P switches between the surface colours and one light grey.
  - Room callouts float over your storey. The line at the bottom left gives the room, the storey and your
    position in the plan's units (u), in the world frame and in your storey's own drawing.
  - Go to lists every room by storey.
  - Each storey has its own light, darker below ground.
- **Plans and tools:**
  - `research/oregon/compare/{B,1F,2F,3F}.svg` draw every storey with its floors (soft yellow, hatches
    green), rails and callouts.
  - `npm run mapgen -- --where x,y,floor` gives a position in every floor's frame and the room there.
  - `npm run mapgen` builds B both ways (as drawn, and 2.4% larger) and prints where each basement hatch lands.
- **Checks:**
  - Leak and shell checks run on every storey. Research tests cover the rooms, soft floors and hatches.
  - A bullet goes up through each soft floor, and a body dropped through each hatch lands in the room the
    research names.
  - The browser test shoots up through the Kids' Dorms floor from the 1F Kitchen, then knifes H4 open from
    above and lands in the Kitchen.
- **Review (D-089):** two reviewers read the M2 changes; nine findings held up and all are fixed, each with a
  test. The ones you'd notice: six rooms had strips of floor in no room (the HUD said "outside" in the Lobby),
  bullet marks and other players floated in view when their storey was hidden, and the gun in hand stayed
  daylight-bright in the basement.
- **Smaller fixes:** the Destruction Lab's walls no longer name their sections twice; Go to uses the rooms'
  anchors instead of hand-picked centres.
- **After your walk (D-090):** the few-pixel gap you saw at some soft floors' sides was a strip of hard ceiling,
  5–15 cm wide and up to 6.9 m long, where a 2F wall overhangs the 1F wall under it. Soft floors now run on to
  the walls of the room below; the longest hard strip left is 0.4 m, at a corner.

### What's done (M1)
- **Walls from the floor plans (D-071):** `tools/mapgen/extract` reads r6calls' Oregon map (the floor images and
  their soft-wall, hatch and drone-hole overlays) and checks it against Ubisoft's official blueprint. It finds
  every wall, door, window, soft wall and drone hole on B, 1F, 2F and the Cat Walk (285 wall pieces, 69
  openings, all 32 soft walls), and writes only numbers to `data/maps/oregon/extracted.json`. Those became one
  file per floor (`walls_<floor>.json`): wall lines with their soft sections, doors, windows, passages and drone
  holes, each tied to the research row it answers to. The 2F image is drawn 2.4% larger than 1F, so each floor
  has its own frame (D-072).
- **The generator (D-070):** `npm run mapgen` compiles `data/maps/oregon/layout.json` and its parts into
  `level.json`, the level the game loads: hard walls, the 17 soft walls of 1F as reinforceable panels with
  their research section counts, door and window frames (exterior ones barricaded, inside doorways empty, glass
  on windows; D-074), drone-hole slots, the ground, the play area's edge and the spawns. Hard geometry never
  overlaps a soft wall (D-075). Only 1F is compiled so far.
- **Checks:** level.json must equal what the layout compiles to; the compiled walls must close every room the
  plan draws (no slot between rooms or to the outside); the wall files must still match the extraction, and
  every extracted item is used or listed as dropped with a reason; every 1F soft wall, door, exterior opening
  and passage in the research must be there with the research's type and its door-or-window guess.
- **Engine:** a faster physics refresh (D-073: room step p99 7.6 → 3.8 ms on an Oregon-sized level, movement
  identical), map data in the level format (spawn sides, invisible blockers, bounds, storeys, rooms, sites,
  cameras, zones; D-076), and a kill plane: fall out of the map and you're back at the start.
- **The Oregon page**, offline and online, with Go to for the main rooms and the three attacker spawns; the
  destruction tools work there as in the Destruction Lab.
- **Our 1F plan** is in `research/oregon/compare/1F.svg` (open it in a browser). The overlay page puts it over
  the official blueprint and the r6calls image on your PC (the images stay out of the repo, D-079).
- **Review fixes:** a review of M1 found 11 problems, and a second check of the fixes found that some had gone
  wrong or fell short. All are fixed now:
  - Walls: the Big Tower's east wall is no longer merged into the facade, and its corner block sits flush.
    Corners are settled in pairs: a door or soft wall at a corner gets a post, and a wall ending on a soft wall
    meets its face. Wall heights change where a wall goes from outside to inside, so the facade stays at full
    height at every corner.
  - Checks: tests now catch gaps between rooms, 5 cm slots, and a building shell that isn't closed at the top
    of the outer walls. They also catch a deleted soft wall on any floor.
  - The image check reads what git stages, including large-file storage. It catches archives, image bytes and
    base64 images anywhere, plan SVGs that link a picture, and odd file names.
  - Kill credit survives the kill plane: a body brought back keeps nobody's old credit, a bleed-out on that
    very step still credits whoever downed it, and a shot can't land on the new life.
  - The physics guard test now runs Rapier's own step and checks every collider.
  - Shadows come back after the graphics card resets.
  - The stats overlay shows the page's work a frame: its own code plus the messages it handled.
- **Drawing a whole map (D-077):** level boxes are drawn in batches (one instanced mesh per material and
  storey), the floors carry a 1 m grid to judge distances by, soft walls show their section seams and a
  "N sections" label, and shadows are redrawn only when a wall changes (players and guns cast none now). A
  stats overlay in every lab (F8, or `?stats` in the address) shows FPS, frame time, the 1% low, the work
  time a frame and draw calls against the target: 120 FPS on average and 90 at the 1% lows, at 1080p on High.

### How to test (needs Node 22.12+)
1. `npm ci`, then `npm run dev` and, in a second terminal, `npm run build -w @redmond/server && npm start`.
2. Open http://localhost:5173/labs/oregon.html (offline) or `?online` (a room on your local server; send the
   invite link to play together). You start outside the Main Entrance.
3. Go to (Esc, then a room) takes you to any room on B, 1F, 2F or the Cat Walk. Its callout floats over the
   floor, and the line at the bottom left names the room you're in. Walk each storey against the blueprint and
   note anything out of place with that line (it gives your position in the plan's units).
4. Stairs: walk from the basement up to 2F on each staircase. Go to puts you at the foot of each one.
   - The Tower Stairs: B → Tower Stairs.
   - The White Stairs: B → Freezer Stairs; the flight on to 2F starts in the 1F Security Corridor's south-west
     corner.
   - The Armory Stairs: B → Laundry Stairs; the flight on to 2F starts at the 1F south end, by the Lobby.
   - The Small Stairs go from 1F to 2F: 1F → Small Tower, then north up the passage on the west side.
   - The Bunker stairs go from the ground east of the building down a sunken passage to the basement's east
     door; the Tower's outside stairs, beside the 1F Tower's east door, go up onto the Meeting roof.
5. The ladder: Go to 2F → Tower. The ladder stands under the north edge of the Cat Walk's well. Face it, press F,
   then hold W up to the Cat Walk. To come down, stand at the gap in the rail at the top, face the drop, press F,
   then hold S.
6. Press H to hide the storeys above you, M for the plan view (the wheel zooms; M again to go back), and P to
   switch to plain grey.
7. The outside: Go to → Attacker spawn A Junkyard, B Street or C Construction puts you at that insertion point,
   facing the building (four more spawns stand beside it); walk to the building from each.
8. The sites: Go to → Bomb sites → each site puts you at its first defender spawn, facing between its bombs.
   Check each site's rooms, its two bombs (red cases), the cameras (dark boxes with a cone) and the extinguishers
   and gas pipes against the game. Press O to see the rappel faces, spawn peeks and run-outs.
9. The props: Go to 1F → Kitchen and shoot through the island; a chest freezer in the basement stops bullets.
10. The roofs: Go to 2F → Office and vault out of its north window onto the Dining roof (from the 2F Small Tower,
   its east door leads into the Office; the Small Tower's own south opening is built as wall, D-087), or
   2F → Master and step out of its south door onto the Balcony. Press N for the free camera and fly over every roof (WASD along
   the view, Space up, C down, Shift faster); F puts you on the floor under the camera, N takes you back.
11. Soft floors: Go to 1F Kitchen, look straight up and fire. The yellow floor above (the Kids' Dorms, SF-2F-01)
   takes holes; every soft floor works the same way from the room below.
12. Hatches: Go to 2F Kids' Dorms and stand on the green square (H4). Crouch (C), look down and knife it (V)
   until it breaks, and you drop into the 1F Kitchen. H1–H3 go from 1F to the basement, H5 and H6 from 2F to 1F.
13. Press F8 and read the overlay on your PC: average FPS and the 1% low (target 120 and 90 at 1080p High).
   The browser draws no faster than your display refreshes, and a missed refresh counts as a whole extra one,
   so read the FPS on a display faster than 120 Hz (144 Hz or more). At 120 Hz or less, read the work instead:
   the page's own work each frame on the main thread, 8.3 ms on average and 11.1 ms for the slowest 1% leaving
   room for 120 and 90 FPS. It doesn't include the graphics card's time.
14. The plans: open `research/oregon/compare/B.svg`, `1F.svg`, `2F.svg` and `3F.svg`. To see them over the
   official blueprint: `npm run mapgen:refs` (downloads the blueprint and r6calls' map into a gitignored
   folder), then `npm run mapgen:compare`, and open `builds/mapgen/compare/index.html`.
15. Your walk: follow `research/oregon/walkthrough.md` (the route, the questions, a checklist per room and
   outside). `npm run mapgen` rewrites the checklist from the built level; `npm run mapgen -- --check` fails if it
   is out of date.
16. The generator's report: `npm run mapgen`, then open `builds/mapgen/report.md` (counts, budgets, every
   placeholder, the drift from the extraction).
17. The blueprint check: `npm run mapgen:refs` once (downloads into a gitignored folder), then
   `python3 -I tools/mapgen/extract/bpcheck.py` (needs Python 3 with numpy and Pillow); detail in
   `builds/mapgen/bpcheck.json`. The overlay page's "research rooms" box draws the research's room boxes.
18. Performance: `npm run netsim -- --level oregon` (10 bots crowding in the street; add `--combat --walls` for
   the fight across the Kitchen's soft wall), `npm run bench:oregon` (loading, damage, redraw; writes
   `builds/bench/oregon.json`), and after `npm run build`, `node tools/e2e/oregon-perf.mjs` (the browser capture;
   writes `builds/e2e/oregon-perf.json`).
19. Checks: `npm run check` runs them all: `npm run typecheck`, `npm test` (547 tests), `npm run build && npm run
   test:e2e` (`oregon.mjs` shoots through a soft floor, drops through a hatch, walks the Armory Stairs, takes the
   ladder both ways, rappels up the Big Tower and down, breaches into the Kids' Dorms from its roof edge, stands
   at each attacker spawn, drops onto the Dining roof from the free camera, goes to each bomb site and switches
   the zones view; `oregon-perf.mjs` flies through every room and sets off 44 explosives). Also
   `npm run mapgen -- --check`, and `npm run netsim -- --level oregon --rappel` for ten bots on ropes.
20. Walk #1's fixes:
   - The Attic's ledge: Go to → 2F → Low Attic, then walk north: the hall stands 0.9 m up; face it and press
     Space to vault up, then walk south to drop back down.
   - Vaulting through a hole: in the Destruction Lab (or Oregon), press T until the Breach Charge, aim at a soft
     wall about chest high and press G. The hole's bottom is then off the floor: face it and hold Space.
   - On a phone or tablet: open the Oregon page and tap quickly anywhere; the page keeps its size.
21. Rappel (M8's done-when is the first two, online at +100 ms: open `?online&lag=100`, or the deployed site):
   - Down the Big Tower: Go to → Attacker spawn C Construction, walk to the Big Tower (the tallest part of the
     building) and face its north wall: "Hold Space to rappel". Hold Space: you move onto the rope. W climbs to
     about 8 m, under the roof's edge (the roof is a steep gable, nothing to climb onto). On the way, C turns you
     upside down and back, A and D move along the wall (Shift faster), you can aim, shoot and knife, and you look
     at most 90° either side; S brings you down (Shift with S faster).
   - Into a Dorms window: the Dorms' big window (the Dorms Main Hall's west wall) from the Dining roof under it.
     Get onto the Dining roof (N, fly over it, F; or knife open the 2F Office's north window and vault out), face
     the Dorms' wall under the big window, hold Space, then press Space: you swing out and into it; the first swing
     breaks the glass and bounces off the barricade, the second goes through it. Or from above: at the Kids' Dorms'
     roof edge over its north window, face out and hold Space (you go over upside down, turning to face the wall),
     C to turn right side up, S down until "Space to breach" shows (the sill between your knees and hips), and
     Space twice.
   - From the ground into the Big Tower's 2F north window (the one east of the middle): hook on below it, climb
     until "Space to breach" shows, and Space twice the same way.
   - Out of a window: inside that window in the 2F Tower, once its glass and barricade are gone (shoot the glass,
     knife the barricade), face it and hold Space: you climb out onto the rope. Where you could also vault (the
     Dorms' big window opened, from inside), a quick tap still vaults.
   - The Balcony: from the ground under it, hook on and climb: you go over the railing onto it. From the Balcony,
     face out over the railing and hold Space.
   - Over an eave: the wall from your screenshot (the HUD's world u about 205, 257). Press N, fly down to the ground
     in front of that wall and press F, then face the wall, hold Space and climb with W: you go over the eave onto
     the roof.

### Known issues
- Rappel: every timing, speed, distance and angle is a placeholder (open question 35): the hold and the tap, the
  moves onto the rope, the turn, the swing and the bounce, the speeds, the 90° view, how far from a wall or back
  from a roof edge you can hook on, how much a swing wears a barricade. You can't swing in or breach upside down,
  and you stop at a wall's end (corners are Phase 8, D-115). Where a storey's wall stands out from the one above by
  more than 10 cm (the Kitchen's north wall under the Kids' Dorms', 0.3 m), they're separate ropes, so from the
  ground you stop at the ledge between them. With hold-to-crouch, you hang upside down only while you hold C (each
  change of the key turns you over). Where a rope is offered too, a vault comes as you let go of Space, a moment
  later than elsewhere. The body is the greybox shape: the moves, the turn and the swing move and roll it, with no
  climbing or swinging pose of the limbs (Phase 10's art); the rope is a thin line.
- The Attic's hall stands 0.9 m over the Low Attic and the Tower, our reading of your note with no in-game picture
  to check it; its west window opens at its floor, and its drone hole sits 0.9 m over the Meeting roof outside
  (open question 33).
- Some small holes the research says you can vault or crouch through aren't vaultable with the vault's own room
  (an Impact Grenade's 1 m disc, a Hard Breach Charge's 0.8 m square: open question 34).
- The stairs follow your walk now (open question 20).
- On 2F, the floor inside the Small Tower's L-shaped wall is cut off by the Small Stairs' opening, and Go to's
  spot for the 2F Small Tower is on it. Both images show that spot open to the workshop below (open question 22).
- In the basement, the White Stairs stand 0.15–0.3 m off their stairwell's walls, and the Tower Stairs 0.95 m off
  the east one (open question 23b). On 2F, the floor over the Armory Stairs' foot is cut off by the hole (23a).
- Ubisoft's 2F blueprint seems to show the 1F workshop through the floor inside the 2F Small Tower's L-shaped
  wall. We build a floor and a full wall there (open question 22).
- Every roof's shape and pitch is our reading of the roof renders (open question 24), and every outside item is
  read off the background, ±0.75 m (open question 25): where the Tower's outside stairs lead is a guess.
- The basement's frame is still an assumption (P2, open question 10), now the 2.4% perspective step; hatch H1
  moved 1.07 m east to land inside B Electric under it (open question 15).
- Behind the 1F White Stairs, a sealed 3.6 m² strip has no room (open question 19b).
- Room callouts show for your storey only.
- Every size is a placeholder until you've walked it: 1 u of the plans = 0.15 m, walls 3 m, doors 2.1 m
  (research/OPEN_QUESTIONS.md, "Placeholders added while building Phase 5").
- You no longer see your own shadow (shadows are drawn once for the level, D-077).
- Every marker is a placeholder from r6calls' icons: which wall a camera is on and which way it looks, the
  ingredients' heights, where defenders spawn, every prop's height and class, and which doors and windows are
  spawn-peek spots (open questions 26–31).
- Three spawn-peek candidates of the research aren't built: the Meeting Hall's east windows aren't drawn as
  openings, there's no west window in Kids' Dorms or the 2F Small Tower, and the Classroom's one outside window
  looks into the recessed yard, not at the Street (D-105).
- The basement drone tunnel along the Supply Room's south-east strip isn't built: where it comes out is open
  (layout_notes question 9).
- An explosive's redraw takes up to 2 ms at the 95th percentile on this machine, over the 1 ms budget: drawing big
  panels in pieces comes before Phase 8 (DESIGN E6), with explosive holes that carry on across a soft floor's
  tile seams (they stop at the seam now).
- A fight across a soft wall still takes the server 4.2–5.4 ms a step at the 99th percentile (PLAN §18's ceiling
  is 5 ms): three quarters of it is moving the bodies, as in the lab.
- A player joining after heavy destruction is sent about 65 KB of wall state at once; compressing it is planned
  (Phase 6 or 12).

### Next: Phase 6 — Match flow + lobby
You signed off on the layout (2026-10-29), after M8's test passed. Phase 6 (PLAN §17): every format, any team size
1–5 (uneven too), operator select, preparation and action phases, plant and defuse, rounds, the side swap, bans and
the scoreboard; done when full 1v1 and 2v3 matches play start to finish. The layout's open questions (20–35) stay in
`research/OPEN_QUESTIONS.md` for later polish; anything you find on Oregon from now on goes into
`research/oregon/walkthrough.md` as before.

---

## Phase 4 — Destruction v1 · ✅ complete (PR #5)

**Done when (PLAN §17):** wallbangs, punch holes and reinforcing are all synced across clients.

Built in milestones; each keeps the tests, the browser tests and the netsim green, and the game playable.

| Milestone | Status |
|---|---|
| M1 Destruction data (constructions, bullet tiers, tools, reinforcement, barricades, hatches) | ✅ data/destruction.json, validated; 8 new open questions |
| M2 Panel model: a cell grid per surface (skins, studs, steel), holes, falling pieces | ✅ pure model + 13 tests (D-062) |
| M3 Panels in the simulation (movement through holes) and on screen | ✅ intact panels collide exactly as before; breaches let bodies through; rays see holes; drawn from cells (D-064) |
| M4 Bullets and the knife through panels (wallbangs, holes, rewound holes) | ✅ on the server: wallbangs at 70 %, holes, studs, steel, two-wall limit, knife holes, panels as the shooter had them (D-065) |
| M5 Destruction over the network, and for players who join late | ✅ ops to everyone with each snapshot, with a hash check; full state on joining; netsim and browser test agree (D-066) |
| M6 Reinforcement, barricades and hatches | ✅ hold F to reinforce (4.5 s, team pool, from your side, hatches from above), barricade (2 s) or pry one off (1 s); Destruction Lab level (D-067) |
| M7 Destruction Lab (explosive tools, every surface, Oregon wall samples) | ✅ page offline and online; T/G explosives (shapes only), Reset walls; five Oregon walls; browser test (D-068) |
| M8 Browser and netsim tests, review, docs | ✅ six browser tests, the netsim's fight across walls, a three-reviewer pass and its fixes |

### What's done
- **Destruction data (M1):** `data/destruction.json` holds the rules. Every destructible surface is a panel
  built from a *construction*: two skins and a core (wooden studs in walls, metal joists in floors, beams in
  hatches) on a grid of 5 cm cells, plus door and window barricades and glass. Bullets follow each weapon's
  destruction tier (from its weapon file, or its class where the file has none; the XK23's "medium" is the
  official one): hole size, whether it cuts studs (buckshot only within 5 m), and how much it wears down a
  hatch or barricade (a DMR opens a hatch in 9 shots, a slug in 3, two buckshot blasts; a barricade takes 3
  knife hits or about 20 rifle bullets). Wallbangs lose 30 % per wall, through at most 2. The knife punches a
  25 cm hole. The Destruction Lab's explosives (Breach Charge, Impact and Frag Grenades, Nitro Cell, Exothermic
  and Hard Breach Charges) cut their shapes; only the last two cut steel. Reinforcing takes 4.5 s from a team
  pool of 10 (lab rooms let both sides reinforce and barricade); a reinforced hatch has a 1,000,000 HP pool.
  Everything not verified is listed in research/OPEN_QUESTIONS.md ("Placeholders added while building Phase
  4", 8 questions). The movement lab's floor hatch sample is now thick enough to be a real panel, and sits on the floor (it was sunk into it, out of reach of bullets, the knife and reinforcing).
- **The panel model (M2, D-062):** each destructible surface is a grid of 5 cm cells in layers (two skins, a core
  of studs, joists or beams, and steel once reinforced). A bullet removes the cells within its hole's radius
  (always the one it hit), the knife a 25 cm disc, a breach a rectangle; whatever nothing holds then falls (a
  piece of skin cut free of the frame and the studs, a stud cut at both ends, a reinforcement cut along a full
  line at the top and the bottom). Hatches, barricades and glass break whole once worn down; a reinforced
  hatch takes only hard damage. Bodies collide with 10 cm cells, so bullet holes never open a gap, only a real
  breach does; floors never open. A panel's state is run-length coded (about 1–2 KB for a wall shot to pieces)
  and hashed, for players who join later and to check clients agree.
- **Panels in the game (M3, D-064):** the labs' destructible surfaces are now panels. Bodies collide with a
  panel's solid 10 cm cells (an intact wall is exactly the box it was), so an opening a body fits through lets
  it walk through; a soft floor never opens; a broken hatch drops whoever stands on it. Bullets, the knife's
  reach, laser dots and bullet marks see every hole. Panels are drawn from their cells (skins in the surface's
  colour, wooden or metal studs, steel plates on the side they went up from) and redrawn when they change.
  Nothing in the game damages them yet: bullets and the knife start making holes in M4.
- **Wallbangs and holes (M4, D-065):** on the server, a bullet now goes through what it can break, making a hole
  in every layer it passes, and stops at steel, metal supports and studs its gun can't cut (buckshot cuts them
  within 5 m). A body behind a wall takes 70 % per wall; a bullet goes through at most two walls. Hatches,
  barricades and glass wear down per bullet (a DMR opens a hatch in 9 shots spread over it; ten knife hits
  do it too). The knife punches a 25 cm hole through both skins of a wall. Shots are judged against the walls
  as the shooter's screen had them. Players see the holes from M5 (until then only the server has them).
- **Holes for everyone (M5, D-066):** new holes go to every player with each snapshot (a few bytes each) with
  a checksum of all the walls; a player whose walls ever disagree gets them again, and one who joins mid-game
  gets them all at once. Broken pieces throw a few chunks of debris. Tested in the netsim (ten bots fighting
  across the sample walls: 401 changes in 30 s, every client ends with the server's walls, 27–32 kbps each)
  and in a browser test (`tools/e2e/online-walls.mjs`: a wallbang hit at +100 ms, a sprayed wall and a
  knifed hole, a watcher and a late joiner with exactly the server's walls).
- **Reinforcing, barricades and hatches (M6, D-067):** hold F at a wall section for 4.5 s to put steel up on
  your side (one of the team's 10 reinforcements; a hatch only from above); hold F for 2 s to barricade an
  empty door or window, or 1 s to pry a barricade off. You stand still meanwhile, and the bar shows the time
  left. Defenders only, except in lab rooms. Three knife hits break a barricade; a broken hatch drops whoever
  stands on it. The new Destruction Lab level has every kind of wall, door, window, hatch and floor (its
  page comes in M7).
- **The Destruction Lab (M7, D-068):** `/labs/destruction_lab.html` (offline, or `?online` to share a room):
  soft walls with wooden studs, without and with metal studs; reinforceable walls of two and three sections
  and one already reinforced; a barricaded door, an empty door and a window; a platform with a hatch and a
  soft floor; and five of Oregon's soft walls at their researched sizes. T picks an explosive and G sets it
  off where you look (Breach Charge, Impact and Frag Grenades, Nitro Cell, Exothermic and Hard Breach
  Charges: only their cuts for now). Reset walls in the pause menu puts everything back. A browser test
  (`tools/e2e/destruction-lab.mjs`) checks the reinforce prompt and gauge, steel on your side, a Breach
  Charge, Reset walls, and two players online with identical steel and knife holes.
- **Checks and review fixes (M8):** shot-up walls redraw in about 0.6 ms (a 4.5 × 3 m wall with 300 shots'
  holes). A review found, and these are now fixed: you could shoot, aim and knife while reinforcing (your
  hands are busy now, as when reviving); a hole made between two snapshots counted as not there for your
  next shot even though you saw it (holes now travel with the snapshot that covers them); a shot along a
  wall from its end went through 3 m of it untouched, and two walls overlapping at a corner counted as four;
  free-standing walls looked hollow from their ends and top (they are drawn closed now); marks on steel hid
  inside the plate; the Movement Lab hatch was sunk into the floor; a barricade took 21 rifle bullets
  instead of 20; four data values (reinforcing a damaged wall, reinforcing again, standing still while
  reinforcing, when a worn barricade lets bodies through) were read by nothing; and a malformed explosive
  name from a client could drop every player in a lab room.

### How to test (needs Node 22.12+)
```
npm install
npm run build
npm start
```
1. **Offline:** open http://localhost:8080 → **Destruction Lab**. Shoot the soft walls: each bullet leaves a
   hole in every layer it passes; wooden studs stop most guns (a shotgun cuts them up close), metal studs
   stop everything, and a body behind a wall takes 70 %. Hold **F** at a reinforceable wall section for
   4.5 s, then shoot it from the other side. Knife the barricaded door three times; hold **F** at the empty
   door to barricade it (2 s), or at a standing one to pry it off (1 s). **T** picks an explosive and **G**
   sets it off. `Esc` → *Go to* → *Platform* to reinforce the hatch from above, or *Under the platform* to
   shoot it from below; `Esc` → *Reset walls* puts everything back.
2. **Online at 100 ms:** **Destruction Lab online** → *Create a room*; `Esc` → *Copy invite link* and open it
   in a second window (or on a second PC). In both pause menus set **Simulated extra latency → +100 ms
   round trip**. Shoot, knife and reinforce in one window and watch the other; open the link in a third
   window later: it gets the walls as they are.
3. **Range Lab:** the *Behind the wall* dummy can now be shot through the soft wall.

The automated checks: `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e` (all six browser
tests), and `npm run netsim -- --combat --walls`.

Things to judge, at +100 ms:
- Wallbangs: do they hit where your screen says, and do the holes appear where you shot?
- Reinforcing and barricading: the prompt, the bar, steel on your side; does the other window see it too?
- Do the walls look right (holes, studs, steel, debris, broken barricades and hatches)?

### Known issues
- Every number beyond the researched ones is a placeholder, listed in research/OPEN_QUESTIONS.md (Phase 4
  placeholders, 8 questions), the stud layout among them.
- Holes another player makes appear about 0.1 s before you see their shot (the server sends a hole at once;
  the shooter is drawn a little in the past, D-032).
- Only the destructible surfaces break: everything else (hard walls, the floor) stops bullets.
- No reinforcement animation or sound yet: the bar and the steel only.
- The lab's explosives cut their shapes only: no throwing, fuses or damage to players until the gadgets
  (Phase 8).
- A bullet that runs along a wall from its end makes one hole where it goes in and carries on through that
  skin, at 70 %; a shot into a wall's end goes into the gap between the skins up to the first stud.
- An 8-pellet shotgun blast takes about 2.7 ms to apply (on the server and on every client): fine for now,
  to watch in full rooms.

### Next: Phase 5 — Oregon greybox
Oregon's layout.json, the generator and the full greybox with correct surface tagging, sites, spawns and
cameras. **Done when:** you walk it and sign off on the layout's accuracy.

---

## Phase 3 — Gunplay · ✅ complete (merged, PR #4; Ulo tested it at +100 ms on 2026-10-08: headshots land)

**Done when (PLAN §17):** headshots and hit registration feel right at 100 ms.

Built in milestones; each one keeps the tests, both e2e scripts and the netsim green, and the game playable.

| Milestone | Status |
|---|---|
| M1 Weapon, gunplay, combat and lab-rules data | ✅ 40 weapon files + rule files, validated, CSV-agreement tests |
| M0 Hit-registration measurement harness | ✅ server agrees with every shot as drawn (netsim); rewind cap 250 ms (D-045, your call) |
| M2 Damage maths and loadout resolution | ✅ pure functions + tests (the simulation uses them from M3, the server's damage from M6) |
| M3 Weapon state in the simulation (fire, ammo, reload, swap, modes) | ✅ predicted exactly online; ammo HUD; Fire/R/1/2/wheel/B |
| M4 Loadout pick online, data hash check | ✅ pause-menu loadouts (offline and online), stale tabs told to refresh |
| M5 ADS, recoil, spread | ✅ recoil predicted exactly online; server-only spread; zoom and spread crosshair |
| M6 Hit registration, damage, death | ✅ every pellet judged on the server; kills, hit markers, kill feed; no new mispredictions |
| M7 DBNO and revive | ✅ down, crawl and bleed; hold F for 4 s to revive; predicted with no mispredictions |
| M8 Melee | ✅ V swings the knife: kills standing or downed, judged with lag compensation |
| M9 Client presentation (viewmodel, HUD, hit markers) | ✅ a gun in your hands, sights, flashes, tracers and bullet marks; ADS sensitivity per zoom |
| M10 Range Lab (dummies) | ✅ targets out to 50 m, offline in its own room or online; F2 overlay, damage against the data |
| M11 End-to-end tests, netsim gates, docs | ✅ a fight in the netsim, two Range Lab browser tests, hit-reg gates (D-060) |

### What's done
- **Weapon data (M1, D-039):** `data/weapons/<id>.json` for all 40 roster weapons, generated once from
  `research/weapons.csv`. Damage and falloff, fire rate and modes, magazine and +1, total ammo, reload times
  (with the community-measured ammo-refill points), ADS time, attachments (including the per-operator ones:
  Dokkaebi's Mk 14 telescopic sight and muzzle brake, Brava's CAMRS grips, the 5.7 USG muzzle brake),
  extended-barrel damage, and the two official recoil facts (Mk 14 first-shot ×3.5, Reaper MK2 stages).
  `data/gunplay.json` holds class, sight, attachment and handling rules; `data/combat.json` damage zones,
  penetration, DBNO, revive and melee; `data/modes/lab.json` the lab mode preset (friendly-fire settings). Every
  invented value is in its file's `_unverified` list and in research/OPEN_QUESTIONS.md ("Placeholders added
  while building Phase 3", 34 questions).
- **Checks:** schemas reject impossible weapons (damage rising with range, a barrel offered without its
  numbers, more than one shot per tick, and more), cross-file checks catch loadouts naming a missing weapon,
  and a test compares every number and UNVERIFIED mark with the CSV and the class rules
  (weapons_notes.md §4). The Ballistic Shield and GONNE-6 are in the data but can't be picked until Phase 8
  (D-054).
- **Loadouts and damage maths (M2):** a loadout pick (operator, two weapons with sight, barrel, grip and laser,
  gadgets) is checked against the data (who can carry what, per-operator attachments, the shield and GONNE-6
  not pickable yet) and an invalid one quietly becomes the default loadout. It resolves into the numbers the
  simulation will use, all in 64 Hz ticks: ADS time with sight and laser bonuses, reload times with the angled
  grip, refill points (estimated from similar guns where nobody measured them), swap time, move speed, recoil
  with barrels and grips, extended-barrel damage. Damage: falloff by distance, head/neck/limb zones, buckshot
  pellets ×1.5 to the head, Skopós's idle-shell headshot rule, and limb penetration (none / simple / full).
- **Hit-registration harness (M0, D-045):** a shot now claims the frame that was on screen when you clicked,
  and the server rewinds using only the snapshots that client actually received. `npm run netsim -- --hitreg`
  runs a still shooter aiming at the heads it draws while four targets strafe, sprint, spam lean and crouch,
  crawl and vault, at 100 ms round trip: the server agrees with every shot (also with 10 ms jitter); with
  rewinding switched off, only 9 % hit the head. 11 % of shots needed more than 200 ms of rewind, so the cap
  is now 250 ms. The online lab's pause menu also simulates jitter and packet loss now (or
  `?lag=100&jitter=20&loss=1`, PLAN §16.9).
- **Weapons in the simulation (M3, D-040, D-055):** every operator now carries their real primary and
  secondary (picking another loadout came with M4). Hold the left mouse to fire (automatic weapons
  keep firing at their real rate; semi-auto ones fire per click), **R** reloads (tactical gives 31, empty 30
  on a 30-round rifle; interrupting after the magazine is out leaves just the chambered round), **1 / 2 / the
  wheel** switch weapons (0.6 s placeholder), **B** cycles fire modes where the gun has them. Sprinting
  cancels a reload, and a shot from a sprint waits out the 0.25 s sprint exit. Skopós's two shells each keep
  their own ammo. The HUD shows weapon, rounds and fire mode, with a placeholder muzzle flash. Online, all of
  it is predicted: the netsim's bots fire, reload and swap at 100 ms with jitter and stalls and get exactly one
  correction each (the join).
- **Loadouts (M4, D-042):** the pause menu has a Loadout section: each weapon your operator carries, with
  the sights, barrels, grips and laser it can take (per operator too: only Dokkaebi's Mk 14 gets the telescopic
  sight, only Thermite's and Pulse's 5.7 USG the muzzle brake). Under each weapon are the numbers the game
  uses (damage, fire rate, magazine, ADS and reload times with your attachments, speed), with a **?** on any
  that is still a placeholder. The Ballistic Shield and the GONNE-6 are listed but greyed out until Phase 8.
  Online, the server spawns the new body and everyone sees what you carry; the team switch lives there too.
  The loadout is part of the link, e.g. `?op=brava&primary=para_308.magnified..angled`. A browser tab left
  open across an update is now told to refresh (the game data is checked when you connect).
- **Aiming, recoil and spread (M5, D-041):** hold the right mouse to aim: the sights come up over the
  weapon's ADS time (faster with a laser or a better sight, 10 % slower straight out of a sprint), and a
  magnified sight zooms in. Long drops (over 1 m, placeholder) take the sights down. Spraying kicks the view up
  and sideways in stages by bullet (the Reaper MK2's official stages at bullets 3, 10 and 25), never past
  the pitch limit, and lying against a wall the sideways kick can't swing your body into it. Hip-fire spreads
  bullets inside a cone that four ticks around the dot show; aiming down sights closes it (to nothing for
  bullets, to a tighter cone for buckshot) and moving widens buckshot. Online, recoil is predicted exactly (no
  corrections) and only the server knows where each pellet goes. All numbers are placeholders.
- **Damage and death (M6, D-043, D-044, D-046, D-051):** shots now hurt. The server judges every pellet
  against everyone as the shooter saw them, then applies the tick's damage in a fixed order: bullet and slug
  headshots kill, buckshot does ×1.5 per pellet to the head, limbs take less, and rifles' penetration follows
  the weapon. Two players who shoot each other in the same tick both die; the dead can't fire; friendly fire
  is on in lab rooms. You get a hit marker (red on a kill) with the damage and the zone, a red edge and an arc
  pointing where damage came from, and a kill feed top right; dying shows who killed you and with what.
  Other players' shots show a muzzle flash and tracers when they happen on your screen. Skopós's idle shell
  can be destroyed without eliminating her (she just can't swap any more). Bullets go through the invisible
  ramp over the stairs but stop at walls. The pause menu has **Refill ammo** and **Take 30 damage**. Online,
  a hit costs the victim one correction from the server and never a misprediction: the netsim's spread-out
  bots shoot and kill each other with 0 mispredictions, and its hit-registration run confirms every shot's
  damage exactly as the shooter's own view predicts it (kills included).
- **Down but not out (M7, D-048, D-049):** at 0 HP you go down instead of dying (not on a headshot, the knife,
  a fall, a second down or a shot more than 20 past 0, and never as Skopós). Down, the view darkens and blurs,
  you lie down (crouched where there's no room), crawl slowly and bleed out of a 20 HP pool in 60 s, or 30 s
  while crawling; the HUD shows the pool. A teammate holds **F** beside you, facing you, for 4 s to pick you
  up with 20 HP (a gauge shows their progress; you stop bleeding meanwhile). Whoever downed you gets the kill
  if you die. **Down me** in the pause menu tries it alone. Online it is all predicted: the browser test
  downs and revives a player with every correction coming from the server and none from a misprediction.
- **The knife (M8, D-050):** **V** (or the Knife button on touch) swings; it lands 0.2 s later and kills anyone
  standing or down within reach in front of you, judged by the server against what you saw (at 100 ms round
  trip a test knifes a sprinting target where the attacker saw it, and misses it with rewinding off). It ends a
  sprint, cancels a reload and holds fire.
- **What you see (M9, D-055, D-059):** a placeholder gun in your hands, built from boxes for each weapon type
  with the sight, barrel, grip and laser you picked; it bobs as you walk, lowers when you sprint, comes up on
  a swap, dips for a reload (the magazine comes out) and kicks when you fire, and the knife swipes across. Down
  the sights you look through the sight: a red dot or a cross on the non-magnifying sights, a scope view on
  2.5× and 3.5×, with the zoom from M5. Muzzle flashes light the room, tracers and bullet marks show where shots
  went (nothing from others with a suppressor), lasers put a red dot on the walls, and you see your own
  shadow. The pause menu sets ADS sensitivity separately for 1×, 2.5× and 3.5× sights (your old single setting
  carries over). The HUD pieces are now separate modules the Range Lab will reuse.
- **The Range Lab (M10, D-052):** Home page → *Range Lab*. A shooting range with 18 targets: a dummy every 5
  to 10 m down a 50 m lane (posts at 13, 18 and 28 m, where falloff starts and ends for many guns), a row
  standing, crouched, prone and leaning, one strafing back and forth, one leaning out from behind a post, one
  through a doorway, a downed teammate on a revive pad, and one behind a soft wall (bullets stop there until
  Phase 4). Dummies come back 3 s after they die; *Reset dummies* (pause menu) brings them all back. A panel on
  the left reads out your last shot: who and where you hit, at what range, the damage the server dealt and what
  the weapon data says for that range and body part (at 40 m a rifle's 28 is the data's 28). Damage numbers
  float over whoever you hit. **F2** shows what the server judged: every pellet as it drew them, the target
  where the server had it (green) and where you saw it (blue). Offline the page runs a room of its own (no
  server; the latency settings still work); `?online` plays it with friends on the server.
- **Shared lab code:** both labs are now one page (`labs/common/lab.ts`) with their own level, go-to spots, help
  and extras. Dead bodies are drawn lying on the floor under them (they were left standing, or in mid-air).
- **Sights you can see through:** aiming down iron sights now looks through a rear notch at the front post (the
  first version's solid rear sight covered the middle of the screen), a red dot through an open frame, and a
  scope through an open tube.
- **A first-shot stall, found and fixed:** the first shot used to compile its effects' shaders mid-frame,
  which froze software-rendered pages for ~300 ms and delayed that shot's input past the 250 ms rewind cap,
  so the browser test's moving-target shot missed. Every effect shader is now drawn once at load, and the
  effects are pooled (they never allocate during a fight).
- **Frame rate (software rendering, so CPU-bound; real GPUs are measured on your PC, PLAN §18):** the Movement
  Lab at 1280×720 draws 13.5 fps against 15.7 before M9 (the gun pass costs about 1 fps, the flash light
  0.5); the two online test pages at 480×270 sharing one CPU draw 13 fps each.
- **Movement fix (D-057):** sprinting diagonally into a wall could, rarely, drop you 0.29 m into the floor in
  one tick. Fixed, with a regression test.
- **Checks for "done when" (M11, D-060):**
  - **A fight in the netsim** (`npm run netsim -- --combat`): two teams of five, 8 m apart at 100 ms round trip,
    spray at each other in bursts, knife up close, revive downed teammates and respawn a second after dying. In
    30 s: 24 downs, 3 revives started, 72 kills (31 with the knife), no desyncs (the two bots who end it
    pressed together get a few sub-millimetre corrections at rest, D-033 addendum), 33–38 kbps down per
    player, server tick 3 ms at p99 (budget 5). It runs in the unit tests for 20 s.
  - **Hit registration** (`--hitreg`, also in the unit tests) now also requires that every head the shooter hits
    on screen is a headshot on the server: 69 of 69, with and without 10 ms of jitter.
  - **A stall while spraying:** a 300 ms network stall while holding Fire costs no misprediction.
  - **Browser test of the Range Lab offline** (`tools/e2e/range-lab.mjs`): its own room with every dummy; a
    headshot kills; torso damage at 10 m and at 40 m (falloff) is exactly the data's 47 and 28; a leg takes
    less; a downed dummy can be finished; a tactical reload gives 31 (30 + 1 in the chamber) and an empty one 30;
    fire modes and weapon swaps work; a headshot while leaning leaves from the leaned eye; a 2.5× sight narrows
    the view to 31.3°.
  - **Browser test of the Range Lab online** (`tools/e2e/online-range.mjs`, two pages at +100 ms): a still
    dummy's head kills; on the strafing dummy, a click claims the frame on screen, the server never rewinds
    further back than that, and the target where the server rewound it is exactly where the shooter's page
    draws that moment (0.00 cm apart); the damage arc points at the attacker (−90° expected, −90° shown); A
    downs B, both kill feeds say so and B sees the down screen; A revives B with 20 HP; no mispredictions.
- **Review (D-061):** three reviewers read all of Phase 3 and found 20 problems; 19 are fixed, each with a
  test where one can be written. The worst two were on the page: changing your loadout with the pause menu
  open froze it, and joining a room while someone was shooting could hang on "Connecting…". In the game: a
  reviver who stalled (or Skopós opening her camera) froze the revive and stopped the downed body bleeding; a
  downed player trickling inputs could slow their bleed-out; a weapon key pressed while down fired after the
  revive. One is left for later (below).
- **Low graphics:** add `lowgfx` to the address (`range_lab.html?lowgfx`, or `?online&lowgfx`) to turn off
  shadows and anti-aliasing on a slow device; it doubles the frame rate of the software-rendered test pages.
- **Two page bugs the new browser test found:** a page that took seconds to start (the second page joining a
  busy room) got a first frame stamped from before its start, which stopped its clock for as long as the
  start-up took (no input reached the server, then its own 5 s silence check disconnected it). Time no longer
  runs backwards, and the silence check doesn't count time the page itself was too busy to read messages.
- 286 unit tests (33 of them for the page: settings, controls, HUD maths, guns and effects, the offline room).

### How to test (needs Node 22.12+)
```
npm install
npm run build
npm start
```
1. **Offline:** open http://localhost:8080 → **Range Lab**. Shoot the dummies down the lane and check the
   panel on the left (the damage dealt against what the data says at that range). **F2** shows where the
   server had the target (green) against where you saw it (blue). `Esc` → *Loadout* swaps guns and
   attachments; the *Downed teammate* on the revive pad takes a hold of **F**; **V** is the knife.
2. **Online at 100 ms:** **Range Lab online** (or **Movement Lab online**) → *Create a room*; `Esc` → *Copy
   invite link* and open it in a second window (or on a second PC, as in Phase 2). In both pause menus set
   **Simulated extra latency → +100 ms round trip**. Shoot the strafing dummy and each other, down and revive
   each other, try the knife. On a slow device (a tablet), add `&lowgfx` to the address.
3. **Over the internet:** your Railway link redeploys from `main` once this phase is merged. While the server
   is in Singapore, a US round trip (230–250 ms) plus the drawing delay is past the 250 ms rewind cap, so
   moving targets will be hard to hit; switch the region to US West or US East first (Settings → Deploy →
   Regions, keep 1 instance).

The automated checks: `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e` (all four browser
tests), and `npm run netsim -- --hitreg` / `-- --combat` / `-- --spread`.

Things to judge, at +100 ms:
- Headshots on the strafing dummy and on another player: do they land where your screen says they should?
- Does the F2 overlay's green box sit where you saw the target (blue) when you clicked?
- Recoil, aiming down sights (the sight pictures and zoom) and the HUD: do they feel like Siege?
- Going down, crawling, bleeding out and reviving; the knife.

### Known issues
- **Every wall stops bullets** in Phase 3, soft walls included (the *Behind the wall* dummy can't be shot yet):
  wallbangs come with destruction in Phase 4 (D-046).
- All numbers beyond the official ones are placeholders, each listed in research/OPEN_QUESTIONS.md (Phase 3
  placeholders, 34 questions); the guns and bodies are placeholder boxes and capsules.
- The rewind cap is 250 ms (D-045, your call): beyond about 150 ms of ping, or below about 30 fps (when other
  players are drawn up to 150 ms in the past, D-032), some shots at moving targets are judged against a later
  moment than the one you saw.
- A body standing still pressed against others can get a correction now and then (sub-millimetre, faded out;
  D-033 addendum).
- A reviver who lets go and holds **F** again within about a round trip gets one small correction (D-061).
- The dummies don't shoot back; the Ballistic Shield and GONNE-6 can't be picked until Phase 8 (D-054), nor
  Skopós's idle-shell barrier (D-058).
- Frame rate is measured with software rendering only (5–15 fps for two test pages sharing a CPU); real GPUs are
  measured on your PC (PLAN §18).

### Next: Phase 4 — Destruction v1
Soft walls, floors, barricades, reinforcement, hatches, bullet penetration, networked destruction with late
join, and a destruction_lab page. **Done when:** wallbangs, punch holes and reinforcing are all synced across
clients.

---

## Phase 2 — Netcode core · ✅ merged and live on Railway (2026-10-01); waiting for your two-PC test

**Done when (PLAN §17):** two PCs play smoothly at 100 ms simulated latency. Before sign-off PLAN §3 also
asks for a real Railway deploy (latency from your location, WebSocket stability).

### What's done
- **Game server** (`game/server`): match rooms over a WebSocket at `/ws`, on the same port as the page.
  - Create a room, or join one with its 5-character code (no look-alike characters).
  - Limits: 10 players a room, rate limits per connection and per address (against one script taking every
    room or guessing codes), and bad messages disconnect.
  - When Railway restarts the server, players are told it's restarting.
  - `/stats` shows rooms, players and tick time. Decisions D-034 and D-036.
- **Server authority with client prediction** (D-029, D-030):
  - The server runs the same shared simulation at 64 Hz.
  - Your page predicts your own movement, so it responds instantly, and only gets corrected when the server
    disagrees.
  - Other players are drawn smoothly between server snapshots, a little in the past (D-032).
  - Your clock adjusts itself so your inputs reach the server just in time.
  - If your inputs are late, the server holds your body still (up to 250 ms) instead of guessing.
- **Lag compensation framework** (D-031): a shot rides on your input, and the server rewinds everyone else to
  what you were seeing when you fired, up to 200 ms. Phase 2 has a test shot (left click); weapons use it from
  Phase 3.
- **Players block each other** (D-033). Small corrections when you bump into someone fade out over 0.1 s.
- **Online Movement Lab** (D-035):
  - Home page → *Movement Lab online*: create a room; the address bar is the invite link.
  - Other players are orange with name tags.
  - Pause menu: simulated extra latency, invite link, leave.
  - Net stats line under the fps: ping, interpolation delay, corrections, kbps.
- **netsim harness** (`npm run netsim`, PLAN §19): 10 headless clients over a simulated network (100 ms round
  trip, jitter, TCP stalls, clock drift). Results for 30 s:
  - Desyncs: none. Dropped inputs: none.
  - Bandwidth per player: about 14–17 kbps down and 13 kbps up.
  - Server tick: 0.7 ms on average, 2.3 ms at p99. The budget is 5 ms.
  - Corrections: about one per player in 30 s when spread out (the spawn), and about 1.5 per second when
    constantly bumping into each other.
- **Tests:**
  - 127 unit tests, including the protocol, snapshots, lag compensation, player collision, the lobby and its
    limits, room behaviour (respawn, operator picks, stalls, shots, resyncs), and the netsim as a regression test.
  - Two headless-browser tests. The new one runs two browsers at +100 ms: they join by code, see each other
    move, one hits the other mid-stride with a test shot, one respawns, then one leaves and the server restarts.
- **Review:** one reviewer read all the Phase 2 changes and found 12 problems, including one that let anyone
  crash the server and one that froze the online lab on respawn. All 12 were fixed. A second round (verifiers on
  each fix, fresh reviewers on the fix commits, a skeptic on every new claim) found 13 more gaps, all fixed. The
  biggest was a physics-library quirk that briefly hid the floor after a player left or respawned (D-037). Each
  fix has a test that fails without it where one could be written.

### How to test (needs Node 22.12+)
```
npm install
npm run build
npm start
```
1. **One PC, two windows:** open http://localhost:8080 → **Movement Lab online** → *Create a room*. Press
   `Esc` → *Copy invite link* and open it in a second browser window (or a private window, to use another
   name). In both pause menus set **Simulated extra latency → +100 ms round trip**.
2. **Two PCs on the same network:** on the second PC open `http://<first PC's IP>:8080` and join with the
   code. Windows asks whether Node may use the network the first time; allow private networks. (`ipconfig`
   shows the IP, usually 192.168.x.x.)
3. **Over the internet:** open your Railway link (the `@redmond/server` service's domain) on both PCs, or
   send it to a friend. Railway redeploys automatically whenever `main` changes.

Things to judge, at +100 ms:
- Does your own movement feel as responsive as offline?
- Does the other player move smoothly (no stutter or teleporting)?
- Bump into each other: is it acceptable?
- Left-click at the other player while they strafe. The red line is your shot. The green outline is where the
  server judged them to be. Does that match where you saw them?

### Known issues
- Below ~30 fps, other players are drawn up to 150 ms in the past instead of ~65 ms (D-032).
- Bumping into another player causes small corrections (smoothed). Standing on someone's head slides you off;
  whether Siege lets you stand there is an open question (research/OPEN_QUESTIONS.md, Phase 2 placeholders).
- Rarely, a 0.1 mm disagreement at wall corners causes a correction (absorbed, invisible).
- **Deployed** on Railway as one service (settings in `.railway/railway.ts`, D-036). Two test clients on the live
  server: join by code, no corrections while walking, no resyncs, server tick 0.5 ms. The server currently runs
  in **Singapore**: about 230–250 ms round trip from a US test machine. For US players, switch the region to US
  West or US East (Settings → Deploy → Regions, keep 1 instance).

### Next: Phase 3 — Gunplay
The weapon data system, recoil, ADS, attachments, hit registration on the rewind framework (with lean and stance
hitboxes), DBNO and revive, plus melee (deferred from Phase 1, D-024). **Done when:** headshots and hit
registration feel right at 100 ms.

---

## Phase 1 — Skeleton + movement · ✅ complete (Ulo tested it on 2026-09-30: "all looking good")

**Done when (PLAN §17):** it feels like Siege movement to you, offline.

### What's done
- **npm workspace** (PLAN §4): `game/shared` (simulation used by both browser and server), `game/client` (Vite +
  Three.js), `game/server` (serves the built client; Railway-ready).
- **Data-driven movement** in `data/movement.json`: per-rating walk and sprint speeds, crouch, prone, ADS and
  slow-walk speeds, stance heights and transition times, lean, vault, ladder, fall damage. Health comes from
  `data/operators/*.json` (all 12 operators). Placeholders are listed in `_unverified`.
- **Movement:**
  - Stances: stand, crouch and prone with timed transitions; you can't stand or crouch without headroom.
  - Prone: turn speed and aim arc are limited, and you can't go prone or turn where your body wouldn't fit.
    The lying body follows the ground (ramps and stairs in any direction) and stops at walls, so the camera
    and hitboxes never end up inside them.
  - Lean: toggle or hold, in any stance, with camera roll; your head stops at walls.
  - Sprint: forward only, not while aiming, cancels lean, and stands you up.
  - Vaulting/mantling: over, onto, and through open windows; tagged objects only. Works standing still — a
    "Space to mantle" prompt shows whenever you face something you can mantle (your feedback).
  - Ladders: climb, slide down (hold or toggle crouch), dismount at the top, let go. Grab them standing.
  - Stairs and ramps: speed holds on slopes, and 55° is too steep.
  - Fall damage.
- **Player/pawn separation:** Skopós owns two shells. `Z` opens the other shell's camera; `F` there transfers
  (1.3 s + 1.3 s, then 0.5 s cooldown), per your feedback. The idle shell stays crouched.
- **Hitboxes** follow stance and lean (F3 shows them). They're ready for lag compensation in Phase 2/3.
- **Movement Lab** page:
  - Views: first person and third person (F4).
  - Settings: sensitivity, ADS sensitivity, vertical FOV with its horizontal equivalent, raw input, invert Y,
    and separate toggle/hold modes for crouch, prone, lean and ADS.
  - Tools: operator picker, "Go to" menu, HUD, help (F1).
  - Touch controls for tablets.
- **Tests:**
  - 71 unit tests, including a determinism test: two independent simulations fed the same inputs end identical.
  - A headless-browser test that plays through every mechanic.
  - CI on every PR.

### How to test (on your PC, needs Node 22.12+)
```
npm install
npm run build
npm start
```
Then open http://localhost:8080 → **Movement Lab**. Click to lock the mouse; `Esc` pauses (settings, operator,
"Go to" menu). `F1` lists the keys and what to try. Things to judge:
1. Walk and sprint speeds for a 1-, 2- and 3-speed operator (Fuze, Sledge, Brava). Do they *feel* like Siege?
2. Crouch and prone transition times; the lean amount and speed.
3. Vault heights and timing (vault course, window); ladder speed; the 3 m and 6.5 m drops.
4. Anything that feels floaty, sticky, or wrong — tell me and I'll tune `data/movement.json`.

For development there's also `npm run dev` (hot reload at http://localhost:5173/labs/movement_lab.html).

### Known issues
- The numbers are placeholders from research until you measure them (research/OPEN_QUESTIONS.md, core mechanics).
- Simplifications and deferrals are listed in DECISIONS D-023 and D-024 (e.g. rappel moves to Phase 5, melee to
  Phase 3). Prone, you can't crawl off a drop taller than a step or climb a curb head-first yet (D-023a).
- Nothing is on Railway yet, so it can't be opened from an iPad until Phase 2 deploys it.

### Next: Phase 2 — Netcode core
WebSocket match rooms on the Node server, room codes, client prediction + server reconciliation (the shared
simulation is already deterministic), interpolation of other players, the lag-compensation framework, a headless
multi-client test harness, and the first Railway deploy.

---

## Phase 0 — Research · ✅ complete, ⏳ waiting for your SUMMARY skim (2026-09-29)

**Done when (PLAN §17):** `research/` complete, SUMMARY.md, OPEN_QUESTIONS.md, screenshot checklist
sent → you skim it and answer the open questions you can.

### What's done
- **All research files from PLAN §2.1/§2.2**, verified against **Y11S3 incl. Y11S3.1**:
  - `research/core_mechanics.md`, `destruction.md`, `round_flow.md`, `intel.md`, `gadgets.md`
  - `research/operators/*.md` — all 12 (Lesion confirmed as "Legion")
  - `research/weapons.csv` (40 rows) + `weapons_notes.md`
  - `research/interactions.csv` (343 rows) + `interactions_notes.md`
  - `research/oregon/`: `version.md`, `layout_notes.md`, `surfaces.md`, `map_features.md`,
    `common_setups.md`, `SCREENSHOT_CHECKLIST.md`, `refs/SOURCES.md`
  - `research/SUMMARY.md` (one-page digest) and `research/OPEN_QUESTIONS.md` (259 questions; top 3 answered)
- **Stack switched to the browser** (your call): TypeScript + Three.js + Rapier + a Node WebSocket server on
  Railway. PLAN.md §3/§4/§5/§18 rewritten. The desktop Godot spike was retired.
- **§3 tech spike for the web stack: passed** (`tools/spike/web_stack/`, DECISIONS D-020). Browser prediction
  matches the server bit-for-bit, and the server tick is 0.54 ms p99 with 10 players (budget 5 ms).
- **Your decisions applied:** browser + Railway (D-019), Lesion (D-011), reinforcements `max(6, …)` (D-015),
  Pick & Ban in Unranked (D-014), Quick Match format, no 3v3 (D-017).

### How to test / review
1. **Run the spike** (2 minutes, needs Node 22+):
   ```
   cd tools/spike/web_stack
   npm install
   npm run build
   npm start
   ```
   Open http://localhost:8080 in Chrome/Edge (WASD + drag mouse). Open a second tab to see a second player.
   The HUD's "max prediction error" should stay at 0.
2. Skim **`research/SUMMARY.md`** (one page).
3. When you have time: the rest of `research/OPEN_QUESTIONS.md` (reply in chat, or write `> Ulo: …`
   under a question) and the **30-minute minimum screenshot set** in `research/oregon/SCREENSHOT_CHECKLIST.md`.
   The repo is **public**; consider making it private before adding screenshots.

### Known issues
- **Weakest data:** movement speeds, stance heights, hole sizes, drone and camera numbers, and camera facings.
  Ubisoft doesn't publish these, so they're `UNVERIFIED` placeholders until you measure them in-game.
- `oregon/common_setups.md` (what the bots will use) is mostly inferred (tagged `DER`).
- Nothing is deployed to Railway yet. That's Phase 2, and I'll confirm with you before creating anything in
  your Railway account.
- Several agents' web requests briefly carried your GitHub handle (and once your email) in a User-Agent header.
  This was caught and forbidden; nothing personal is in the repo.

### Next: Phase 1 — Skeleton + movement
TypeScript workspace (`game/shared`, `game/server`, `game/client`), data loaders for `data/*.json`,
player/pawn separation (Skopós-ready), stand/crouch/prone, lean (toggle/hold), sprint, vault, ladders,
and a `movement_lab` test page. **Done when:** it feels like Siege movement to you, offline in the browser.
