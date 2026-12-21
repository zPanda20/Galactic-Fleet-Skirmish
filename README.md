# Galactic Fleet Skirmish (Fleet alpha 2.14)

An Expanse-style space fleet combat game in the browser, built with Three.js r128 (loaded from jsDelivr).

Open `index.html` through any static host (GitHub Pages works as is). There's no build step.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | Page markup: canvases, HUD panels, menus, war map and result screens |
| `css/base.css` | Colours, fonts and base page rules |
| `css/hud.css` | The six faction HUD skins |
| `css/screens.css` | Menus, dock, touch controls |
| `css/map.css` | War map and Shipyard |
| `js/core.js` | Helpers, renderer, starfield, moon |
| `js/data.js` | Ship models, factions, ship classes, weapons, skirmish waves |
| `js/designs.js` | Per-faction ship designs for every class and the player flagship |
| `js/death.js` | Ship deaths: death throes, hit-stop, black-and-white impact frames, pulsing fireballs, shockwaves, embers, faction flavours |
| `js/sound.js` | Modern-retro sound engine: layered synth sounds with a voice per faction (no audio files) |
| `js/fx.js` | Particles, beams, wreckage, debris belt, sound |
| `js/arena.js` | Per-world battle arenas: planet/moon size, look, sky body and debris field |
| `js/battle.js` | Ships, physics, weapons, AI, BUZZSAW, waves, input, camera, overlay |
| `js/modes.js` | Ranks and Gunner mode: autopilot, manned turrets, prompts |
| `js/fleet.js` | Your squadron and Admiral mode: orders, tactical view, taking command |
| `js/hud.js` | Faction HUD skins and reticles |
| `js/campaign.js` | Fleet war: worlds, orbiting lanes, travel times, fleets, economy, wreck fields, BUZZSAW on the map, Kronos contracts, faction AI, auto-resolve, battle bridge, saving |
| `js/map.js` | War map screen (including wreck fields, BUZZSAW and Kronos contracts), refit and result screens, title buttons, Shipyard viewer |
| `js/main.js` | Main loop and start-up |

The scripts are plain classic scripts that share globals, so keep them in this load order.
Campaigns save in the browser's localStorage under `fleetCampaign2` (fleet war; older saves are not loaded).
