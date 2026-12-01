# ASSET_SOURCES.md

Every third-party asset that ships in the game (models, textures, audio, fonts, animations) must be
listed here with its license. Allowed: CC0, or CC-BY with the credit below. Nothing ripped, extracted,
or decompiled from Rainbow Six Siege, and no Ubisoft artwork (PLAN.md §1.1).

Procedurally generated assets (Blender scripts in `tools/blender/`, synthesized audio) don't need an
entry, but their generator script should be named in the asset's folder README. The game's sounds (Phase 11, D-204) are cut from the
CC0 recordings below by `tools/audio/build.mjs` from the list in `data/presentation/audio.json` (which also names each
recording's source, author and the cut points); the few made in code at run time (devices' beeps and alarms, the ringing
in your ears after a stun, the rooms' reverb) are `game/client/src/audio/synth.ts`. Texture sets are fetched and packed
by `tools/art/textures.mjs` from the list in `data/presentation/textures.json` (Phase 10, D-170): each set's colour,
normal and ORM maps are resized WebP copies of the CC0 source's maps.

| Asset / path | Source URL | Author | License | Credit line (if CC-BY) | Added (date, phase) |
|---|---|---|---|---|---|
| `game/client/public/art/textures/plaster.*` (polyhaven `painted_plaster_wall`) | https://polyhaven.com/a/painted_plaster_wall | Amal Kumar | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/beadboard.*` (polyhaven `white_planks_clean`) | https://polyhaven.com/a/white_planks_clean | Rob Tuytel | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/planks_raw.*` (polyhaven `raw_plank_wall`) | https://polyhaven.com/a/raw_plank_wall | Dimitrios Savva | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/concrete_wall.*` (polyhaven `concrete_wall_007`) | https://polyhaven.com/a/concrete_wall_007 | Dario Barresi, Rico Cilliers, Charlotte Baglioni | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/tiles_white.*` (polyhaven `long_white_tiles`) | https://polyhaven.com/a/long_white_tiles | Jenelle van Heerden, Sergej Majboroda | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/brick.*` (polyhaven `red_brick`) | https://polyhaven.com/a/red_brick | Rob Tuytel | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/floor_wood.*` (polyhaven `wood_floor_worn`) | https://polyhaven.com/a/wood_floor_worn | Dimitrios Savva | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/floor_wood_dark.*` (polyhaven `old_wood_floor`) | https://polyhaven.com/a/old_wood_floor | Guillaume Monsergent | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/floor_checker.*` (polyhaven `floor_tiles_06`) | https://polyhaven.com/a/floor_tiles_06 | Rob Tuytel | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/floor_concrete.*` (polyhaven `concrete_floor_worn_001`) | https://polyhaven.com/a/concrete_floor_worn_001 | Dimitrios Savva, Rico Cilliers | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/carpet.*` (polyhaven `dirty_carpet`) | https://polyhaven.com/a/dirty_carpet | Rohit Seervi | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/linoleum.*` (polyhaven `linoleum_brown`) | https://polyhaven.com/a/linoleum_brown | Rob Tuytel | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/siding.*` (ambientcg `WoodSiding013`) | https://ambientcg.com/view?id=WoodSiding013 | ambientCG (Lennart Demes) | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/barn_boards.*` (ambientcg `PaintedWood003`) | https://ambientcg.com/view?id=PaintedWood003 | ambientCG (Lennart Demes) | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/shingles.*` (ambientcg `RoofingTiles003`) | https://ambientcg.com/view?id=RoofingTiles003 | ambientCG (Lennart Demes) | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/corrugated.*` (ambientcg `CorrugatedSteel005`) | https://ambientcg.com/view?id=CorrugatedSteel005 | ambientCG (Lennart Demes) | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/corrugated_rust.*` (polyhaven `rusty_corrugated_iron`) | https://polyhaven.com/a/rusty_corrugated_iron | Charlotte Baglioni | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/ground_grass.*` (ambientcg `Grass004`) | https://ambientcg.com/view?id=Grass004 | ambientCG (Lennart Demes) | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/ground_dirt.*` (polyhaven `brown_mud_dry`) | https://polyhaven.com/a/brown_mud_dry | Rob Tuytel | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/ground_gravel.*` (polyhaven `gravel_floor`) | https://polyhaven.com/a/gravel_floor | Jenelle van Heerden, Matterfield | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/asphalt.*` (polyhaven `asphalt_02`) | https://polyhaven.com/a/asphalt_02 | Rob Tuytel | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/barricade.*` (polyhaven `weathered_brown_planks`) | https://polyhaven.com/a/weathered_brown_planks | Dimitrios Savva, Rico Cilliers | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/studs.*` (polyhaven `rough_wood`) | https://polyhaven.com/a/rough_wood | Rob Tuytel | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/steel.*` (polyhaven `metal_plate_02`) | https://polyhaven.com/a/metal_plate_02 | Rob Tuytel | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/plaid.*` (polyhaven `curly_teddy_checkered`) | https://polyhaven.com/a/curly_teddy_checkered | colormass, Rico Cilliers | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/check.*` (polyhaven `fabric_pattern_07`) | https://polyhaven.com/a/fabric_pattern_07 | Rob Tuytel | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/fabric.*` (polyhaven `poly_wool_herringbone`) | https://polyhaven.com/a/poly_wool_herringbone | colormass, Rico Cilliers | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/wood_fine.*` (polyhaven `oak_veneer_01`) | https://polyhaven.com/a/oak_veneer_01 | Jenelle van Heerden | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/art/textures/sky.*` (polyhaven HDRI `kloofendal_38d_partly_cloudy_puresky`: the sky backdrop and its light, by `tools/art/sky.mjs`) | https://polyhaven.com/a/kloofendal_38d_partly_cloudy_puresky | Greg Zaal, Jarod Guest | CC0 1.0 | — (CC0: no credit needed) | 2026-11-08, Phase 10 |
| `game/client/public/audio/` — The Free Firearm Sound Library (Prepared SFX Library): the gunshots (`gun.*.near`, `.close`, `.far`) | https://opengameart.org/content/the-free-firearm-sound-library | The Free Firearm Sound Library team (Kickstarter-funded, 2013) | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Kenney Impact Sounds (pack): `hit.wood`, `hit.steel`, `barricade.up`, `impact.concrete`, `impact.wood`, `impact.metal`, `impact.glass`, `impact.soft`, `step.wood`, `step.concrete`, `step.carpet`, `step.grass`, `step.gravel`, `body.land`, `body.vault`, `gadget.bounce`, `gadget.break`, `shield.hit` | https://kenney.nl/assets/impact-sounds | Kenney | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Kenney RPG Audio (pack): `gun.swap`, `gun.mode`, `gun.aim`, `body.cloth`, `body.vault`, `rope.hook`, `gadget.place`, `gadget.pickup` | https://kenney.nl/assets/rpg-audio | Kenney | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Kenney Interface Sounds (pack): `ui.hit`, `ui.kill`, `ui.click` | https://kenney.nl/assets/interface-sounds | Kenney | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 828790 “SIG Sauer P226 (Suppressed)”: `gun.suppressed.pistol` | https://freesound.org/s/828790/ | areniporgen | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 182815 “Silenced Sniper Rifle.flac”: `gun.suppressed.rifle` | https://freesound.org/s/182815/ | qubodup | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 560510 “Explosion_Debris_Short_Stereo.wav”: `boom.breach` | https://freesound.org/s/560510/ | Nox_Sound | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 182429 “Explosion”: `boom.heavy` | https://freesound.org/s/182429/ | qubodup | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 165808 “Explosion with debris - authentic. 4kg TNT”: `boom.heavy` | https://freesound.org/s/165808/ | sidohzen | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 516914 “Explosion, Medium Blast”: `boom.grenade` | https://freesound.org/s/516914/ | Kinoton | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 609588 “Firecracker Explosion”: `boom.small` | https://freesound.org/s/609588/ | unfa | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 693421 “CTS 7290.wav”: `boom.stun` | https://freesound.org/s/693421/ | areniporgen | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 674892 “S16-28 Grenade explodes.wav”: `boom.grenade` | https://freesound.org/s/674892/ | craigsmith | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 752628 “Flashbang Open Field High Quality”: `boom.stun` | https://freesound.org/s/752628/ | modusmogulus | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 462162 “Rubble shifting.wav”: `boom.debris` | https://freesound.org/s/462162/ | Briarheart02 | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 725397 “An M16 Rifle being reloaded while empty; full sequence”: `reload.rifle.out`, `reload.rifle.in`, `reload.rifle.bolt` | https://freesound.org/s/725397/ | serøutōnin--deprivəd | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 677160 “Uzi submachine gun being reloaded while empty. Full sequence”: `reload.smg.out`, `reload.smg.in`, `reload.smg.bolt` | https://freesound.org/s/677160/ | serøutōnin--deprivəd | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 456195 “Handgun / Pistol Removing Mag and Inserting Mag Foley”: `reload.pistol.out`, `reload.pistol.in` | https://freesound.org/s/456195/ | e9118586020 | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 396331 “1911 Reload”: `reload.pistol.slide` | https://freesound.org/s/396331/ | nioczkus | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 405538 “Pistol Cock.wav”: `reload.pistol.slide` | https://freesound.org/s/405538/ | nebulasnails | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 449614 “SXP_SHOTGUN_RACK_01”: `gun.pump` | https://freesound.org/s/449614/ | dasBUTCHER84 | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 370344 “Pump Action Shotgun Cycle”: `gun.pump` | https://freesound.org/s/370344/ | Zott820 | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 108793 “shell load.ogg”: `reload.shell` | https://freesound.org/s/108793/ | CeebFrack | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 673317 “Loading Shotgun.wav”: `reload.shell` | https://freesound.org/s/673317/ | Dentrabert | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 171211 “Dry Fire”: `gun.dry` | https://freesound.org/s/171211/ | brianhanson2nd | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 210102 “Brass bullet shell casing drop onto concrete, multiple takes”: `gun.casing.brass` | https://freesound.org/s/210102/ | GrayJoy | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 318964 “Bouncing Shell Casings (Various Sizes)”: `gun.casing.brass` | https://freesound.org/s/318964/ | GryffDavid | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 620929 “empty shotgun shells/casings hitting ground bouncing”: `gun.casing.shell` | https://freesound.org/s/620929/ | Metrolynn | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 683101 “quick woosh”: `melee.swing`, `gadget.throw` | https://freesound.org/s/683101/ | florianreichelt | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 19312 “classic double swwosh .wav”: `melee.swing` | https://freesound.org/s/19312/ | martian | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 179222 “Knife Stab.wav”: `melee.flesh` | https://freesound.org/s/179222/ | Mixedupmoviestuff | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 827432 “DESTRCrsh_ sledgehammer hitting drywall stonewall variation construction debris hard continous_GABR_FCS2”: `melee.wall`, `break.wall` | https://freesound.org/s/827432/ | jerry.berumen | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 706979 “Hitting a brick with a sledgehammer. OWI.wav”: `melee.brick` | https://freesound.org/s/706979/ | JesterWhoo | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 829103 “Smashed/demolished brick wall crumbling/caving in”: `boom.debris`, `break.wall` | https://freesound.org/s/829103/ | Squirrel_404 | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 536777 “Smash.ogg”: `break.wood` | https://freesound.org/s/536777/ | egomassive | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 66780 “Crate Break 4.wav”: `break.wood` | https://freesound.org/s/66780/ | kevinkace | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 434146 “Table Smash”: `break.wood` | https://freesound.org/s/434146/ | NeoSpica | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 241601 “Smashing a Wooden Container”: `break.wood` | https://freesound.org/s/241601/ | Kreastricon62 | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 221528 “Glass Break”: `break.glass` | https://freesound.org/s/221528/ | unfa | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 244238 “Glass Smash.wav”: `break.glass` | https://freesound.org/s/244238/ | chewiesmissus | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 141563 “Glass Break”: `break.glass` | https://freesound.org/s/141563/ | avrahamy | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 112213 “Window breaking.MP3”: `break.glass` | https://freesound.org/s/112213/ | m1a2t3z4 | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 48980 “Metal Door Slam_SoundSmith.wav”: `reinforce.slam` | https://freesound.org/s/48980/ | Lunardrive | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 406197 “door metal big heavy close kinda slam thud echo offmic.wav”: `reinforce.slam` | https://freesound.org/s/406197/ | kyles | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 423301 “VisceralBulletImpacts.wav”: `impact.flesh` | https://freesound.org/s/423301/ | u1769092 | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 855248 “Real Bullet Flyby Sound”: `bullet.flyby` | https://freesound.org/s/855248/ | qubodup | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 30932 “bullet ricochet.wav”: `impact.metal` | https://freesound.org/s/30932/ | aust_paul | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 148840 “ricochet.mp3”: `impact.metal` | https://freesound.org/s/148840/ | cedarstudios | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 321477 “Concrete Hit”: `impact.concrete` | https://freesound.org/s/321477/ | dslrguide | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 321478 “Concrete Hit 2”: `impact.concrete` | https://freesound.org/s/321478/ | dslrguide | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 50725 “Footsteps on Tiles.wav”: `step.tile` | https://freesound.org/s/50725/ | RutgerMuller | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 208101 “Metal Steps”: `step.metal` | https://freesound.org/s/208101/ | Phil25 | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 353799 “Footsteps_6_Dirt_shoe.wav”: `step.gravel` | https://freesound.org/s/353799/ | monte32 | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 417994 “Body fall.wav”: `body.fall` | https://freesound.org/s/417994/ | DylanTheFish | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 82027 “Body Fall Over.wav”: `body.fall` | https://freesound.org/s/82027/ | raubana | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 128103 “Wooden Floor Body Slams”: `body.fall` | https://freesound.org/s/128103/ | Project_Trident | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 624488 “Rope - leash - slide - tie - swoosh - movement - handle.wav”: `rope.slide` | https://freesound.org/s/624488/ | ValentinPetiteau | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 693244 “steps on squeeky wooden attic ladder.wav”: `ladder.rung` | https://freesound.org/s/693244/ | pointnemoprod | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 351430 “Neon Lamp, Switch On, Hum”: `jammer.hum` | https://freesound.org/s/351430/ | Kinoton | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 556717 “Electricity Sound”: `device.buzz` | https://freesound.org/s/556717/ | NachtmahrTV | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 512471 “Electric zap.wav”: `emp.zap` | https://freesound.org/s/512471/ | michael_grinnell | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 396470 “Electric Sparks.wav”: `emp.zap` | https://freesound.org/s/396470/ | kev_durr | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 398274 “Electricity”: `emp.zap` | https://freesound.org/s/398274/ | FlashTrauma | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 60013 “Whoosh”: `melee.swing`, `gadget.throw` | https://freesound.org/s/60013/ | qubodup | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 876008 “Grenade with Pin Handling”: `gadget.pin` | https://freesound.org/s/876008/ | loganzsound | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 551429 “Gas Grenade.wav”: `smoke.burst` | https://freesound.org/s/551429/ | Themiwa100 | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 406089 “Hissing Sound.wav”: `smoke.hiss` | https://freesound.org/s/406089/ | Yin_Yang_Jake007 | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 181563 “Fire Crackling 01.wav”: `fire.loop` | https://freesound.org/s/181563/ | kingsrow | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 8320 “Sparkler.aif”: `thermite.loop` | https://freesound.org/s/8320/ | Ned Bouhalassa | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 316682 “sparkler_fuse_nm.wav”: `fuse.light` | https://freesound.org/s/316682/ | Alex_hears_things | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 344365 “Cellphone ringing”: `phone.ring` | https://freesound.org/s/344365/ | jourblue | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 515295 “Phone vibration”: `phone.buzz` | https://freesound.org/s/515295/ | Breviceps | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 50619 “morning_birds_ambience.wav”: `amb.outdoor` | https://freesound.org/s/50619/ | vibe_crc | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 641306 “House Room Tone”: `amb.indoor` | https://freesound.org/s/641306/ | aleclubin | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |
| `game/client/public/audio/` — Freesound 697379 “Electric Scooter”: `drone.motor` | https://freesound.org/s/697379/ | IENBA | CC0 1.0 | — (CC0: no credit needed) | 2026-12-01, Phase 11 |

## Research references (NOT shipped, NOT assets)
Reference images and callout maps were used to study the original game's map (Oregon) before Project Redmond
replaced it with Millrace, our own. They were personal reference only, never committed to this (public) repo, and
never used as in-game textures; that research and its source list were removed with Oregon (R4). The same rule holds
for any reference gathered from now on.
