# Galactic Fleet Skirmish: notes for Claude

Luke's Expanse-style space fleet combat game for the browser. The live build is at **Alpha 2.14**: an arcade-feel 3D fleet battle (captain, gunner and admiral modes) inside a turn-based fleet war for the solar system. Read this whole file before changing anything.

## How Luke works

- **Work in small steps.** Each change should leave the game playable. Build one thing, test it, then move on. Don't bundle several features into one change.
- **Test before you commit.** Serve the folder locally (`python3 -m http.server 8000`), load the page, and check the browser console for errors. Play the part you changed, or drive it through the debug hooks below. If you can't test something, say so. Don't claim it works.
- **Versions.** Every shipped change gets the next alpha number. Commit messages follow `Alpha X.Y: short plain summary of what changed` (see `git log`). Bump the minor number for each step. A new major number means a big milestone, and Luke decides when that happens.
- **The repo is the source of truth.** The game is also mirrored as the claude.ai artifact "Fleet alpha: moon skirmish", which holds the same files minus `portraits/originals/`. Luke wants new versions pushed here. The artifact mirror gets updated from claude.ai chat when he asks.
- **Ask before big design calls.** Anything listed under Open questions, or any change to the canon below, is Luke's decision. Make the engineering decisions yourself and tell him what you chose.
- **Write in plain, British English.** That means in-game text, comments and commit messages: colour, defence, armour, centre. Keep UI text short and readable.

## Tech rules

- Three.js **r128** from jsDelivr, with EffectComposer and UnrealBloomPass from the r128 `examples/js` folder. Don't upgrade Three.js or switch to ES modules without asking: r128 globals are used everywhere.
- **No build step, no frameworks, no npm.** Plain HTML, CSS and classic scripts, hosted on GitHub Pages as is.
- Scripts are **classic scripts that share globals** (`S` is game state, `CAMP` is the campaign, plus `FACTIONS`, `CLS`, `MODELS`, `NODES` and others). They must load in the order in `index.html`: core → data → designs → sound → fx → arena → battle → modes → fleet → death → hud → campaign → map → main. A new file goes in the right place in that order, and in the README file table too.
- Match the existing code style: compact, dense JavaScript with short names, `'use strict'`, and comment headers like `/* ---------- section ---------- */`. Don't reformat files you aren't otherwise changing.
- **No audio or image files for effects.** Sound is synthesised in `sound.js`. Ship models are built from part lists in `data.js` and `designs.js`. The only image assets are the portraits.
- Must work with mouse and keyboard and with touch (see the touch controls in `css/screens.css`).
- `window.__fleet` exposes the main functions and state (`S`, `CAMP`, `newCampaign`, `startFleetBattle`, `openMap`, `endTurn`, `spawnShip`, `kill`, `step` and more) for testing from the console or a headless browser. Keep it up to date when you add systems worth testing.

### Saves and localStorage

| Key | Holds |
| --- | --- |
| `fleetCampaign2` | The campaign save (`SAVE_KEY` in `campaign.js`). `loadCampaign` only accepts `c.v===2` |
| `fleetAlphaFaction` | Faction picked on the title screen |
| `fleetAlphaBest` | Best skirmish wave reached |
| `fleetAssistTips` | How many battles have shown the orbit-assist tip |
| `fleetMapHelp3` | War map first-visit help seen (`HELP_KEY` in map.js) |

If a change alters the shape of the campaign save, bump the save version and key together (`fleetCampaign3`, `v:3`), and tell Luke that old saves won't load. Never let an old save crash the game.

## Files

The README has the file-by-file table. Keep it current, including the version number in its title.

## Portraits

- Game files: `portraits/<id>.webp`, 512 × 512. A `.png` of the same name is the fallback. Full-size originals go in `portraits/originals/` and are never loaded by the game.
- Ids: `ga_<faction>` (Grand Admirals), `adm_<faction>_<1|2>` (named successors), `gen_adm_<faction>_<NN>` (generic fleet admirals), `gen_cap_<faction>_<NN>` (generic captains). Faction ids: terran, ares, jovian, kronos, morningstar, belt.
- Luke makes the portraits himself in another image generator, using the claude.ai doc "Galactic Fleet Skirmish: portrait art bible". When he drops in new originals, convert them to 512 px WebP with the same name.
- A missing file shows a faction-coloured silhouette. Keep that fallback working, because portraits arrive a few at a time.
- Generic portrait names are matched to their faces, and fleets avoid repeating faces. Keep both true when adding to the bank.

## Design canon

The full design lives in the claude.ai doc "Space Fleet Game — Design Plan". This is the part the code depends on.

**Pitch.** Huge warships, massive guns, enormous missiles and big explosions in a solar-system-wide war. It has the look and physics of *The Expanse* (momentum, orbits, flip-and-burn) and plays close to arcade, not as a slow tactics game. Grounded near future: no aliens, no magic.

**Lore.** The Solar Accord kept the peace for a century with capped fleets, enforced by Kronos. Callisto Station was destroyed, and the sensor logs showed Earth, Mars and Venus missile signatures. The Jovians declared war and the Accord collapsed. In truth, the Morningstar Network's secret Shroud programme faked it, and that comes out mid-campaign. BUZZSAW ("the Saw") is a rogue Ares warship AI that roams the debris fields assimilating wrecks. It is a hazard and a boss, not a faction.

**Factions** (ids as in `data.js`):

| Id | Name | Home | How it fights | Promotion culture |
| --- | --- | --- | --- | --- |
| `terran` | Terran Commonwealth | Earth | Armoured brawlers that close fast and ram | Seniority |
| `ares` | Ares Hegemony | Mars | Lean railgun spears, long range | Kills and combat merit |
| `jovian` | Jovian 4 Federation | Galilean moons | Missile swarms from launch-cell hulls | Winning fronts |
| `morningstar` | Morningstar Network | Venus (Cloudreach), hidden yards at Miranda and Triton | Cold-running stealth ambushers | Clean victories, trust |
| `kronos` | Kronos Defence Group | Saturn (Titan) | Mercenaries, PDCs on every hull, may break contract | Results and scrap |
| `belt` | Belt Free Clans | Ceres, Vesta, Pallas | Fast salvage raiders with mass drivers | Reputation, big kills |

The railgun (Ares), missile-swarm (Jovian) and brawler (Terran) doctrines form a rock-paper-scissors triangle. Keep that balance when tuning. Each faction has its own HUD skin (`hud.js` and `css/hud.css`), matching the six skins on the "Space Fleet — Faction Ship Styles" design canvas, its own paint palette (`PAL`) and its own sound voice.

**Ship style.** Every faction's hull sits on one lean-to-chunky spectrum: Ares leanest, then Morningstar (flat and faceted), Kronos (the Accord standard), Jovian (broad), Terran (chunky brick) and Belt (chunkiest, irregular). Hulls are short and deep, never long and skinny.

**Control modes and ranks** (`modes.js`, `fleet.js`):
- Captain (fly one ship, the core of the game), Gunner (man the railgun or PDCs while the AI flies; also prompted at big moments) and Admiral (command your fleet in battle, and later on the war map).
- In the campaign, modes unlock by rank: Captain → Gunner → Admiral (own fleet) → Cruisers for your fleet → Grand Admiral (run the whole war). Rank names differ by faction. Merit is one score, weighted by each faction's culture.
- Roles can be earned by promotion or chosen at the start.

**Campaign** (`campaign.js`, `map.js`). Modelled on the original *Star Wars Battlefront II* Galactic Conquest:
- A flat top-down war map of the solar system: 20 real places, with planets orbiting the Sun and moons orbiting their planets, one step per turn. Lanes are recomputed every turn, so routes change as orbits move.
- Simultaneous turns. Every faction gives orders, then all move at once. Moves inside one planet's system arrive the same turn. Moves between planets take turns by distance, so waiting for a better alignment can be faster.
- Every faction has several fleets that it can build and upgrade with credits earned from its worlds. Fleets that end a turn at the same world fight, and several factions there make a multi-way battle. Battles can be auto-resolved.
- Hold 14 worlds to win. Saved in the browser.
- BUZZSAW roams the war map (Luke's calls, Alpha 2.13): it wakes in the Callisto debris, hunts wreck fields and eats them to grow, and attacks every fleet at the world it sits on, whoever they fly for. It never takes or damages worlds. Its strength grows from wrecks; no ships visibly join it. Broken, it goes dark for a few turns and rises again from the biggest wreck field.
- Kronos contracts (Luke's calls, Alpha 2.14): any faction can hire a Kronos fleet, the AI included; you hire only as Grand Admiral, from the treasury. A contract costs about 25 credits per point of fleet strength for 5 turns and can be extended. The hired fleet fights for its employer and takes their orders, never attacks Kronos, and cannot sail to Kronos worlds. A world it takes with none of the employer's own ships there goes to Kronos. Kronos keeps Titan, Enceladus and Rhea, and rents out at most half its fleets. If a client's own fleets meet Kronos at a world, Kronos tears up all that client's contracts. Playing as Kronos changes nothing. Betrayal (only at the end of a turn, after being outbid or when the employer is clearly losing, with a one-turn warning) is planned for Alpha 2.15.
- Each faction has a fixed, named Grand Admiral with a portrait, and two named successors. If the Grand Admiral dies in combat, the next successor takes over. Fleets of three ships or fewer are led by captains.

**Flagships (planned):** Phobos Lance (Ares), Everest (Terran), Callisto (Jovian), Lucifer (Morningstar), Enceladus Yard (Kronos), Old Iron (Belt), and the Saw Core (BUZZSAW boss, already in).

**Still to build** (roughly, after the war map): the flagships, defection (rank drop, bounty hunters, turncoat reputation, steal-your-ship breakout), story beats (the Callisto reveal, Kronos betrayals, BUZZSAW rampages) and an endless sandbox mode.

## Open questions (Luke decides)

- The game's final name (Galactic Fleet Skirmish is the working title).
- The full list of story beats beyond the Callisto reveal.
- A second signature ship for each faction, if any.
- Music direction.
- Final faction colour schemes.

## Wreckline (sister game)

Wreckline, the squad shooter in Luke's Esports Extraction Sim, is a prequel set in this universe, during the late Accord years before Callisto. Places, factions and names follow this game's design plan. If a change here renames a faction, place or person, flag it to Luke, because Wreckline uses them too.
