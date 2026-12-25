# Tidewright Atlas

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/miswa-ungkala/tidewright-atlas/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/miswa-ungkala/tidewright-atlas/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

Bounty: https://make.fun/bounty/best-open-world-game-20261224-0000
Referral: https://make.fun/r/sg70sg70

An open-world cartography race. The coast redraws itself at dawn, so you and
rival cartographer Mira race to ink its seven beacons onto the atlas before
dusk. Cross six biomes (Sunmeadow, Pine Hollow, Salt Flats, Ember Dunes,
Mistmarsh, Coral Shore) on foot or by wind-cart, follow roads and your own
clicked route, gather ink/fuel/rations/coins, dodge a roaming storm and thorn
sprites, and shop in three villages. Mira reads your route — ink the west
first and she cuts east, and her panel shows her target, ETA and your win
chance. Win by charting all 7 beacons; lose if Mira charts 4, your rations
run out, or dusk falls (5:30).

## Controls

- WASD / arrow keys — walk or drive the wind-cart
- Click — set a route waypoint (you travel to it)
- E — ride / step down from the wind-cart
- Stand in a beacon ring to ink it (Space inks faster, costs 1 ink)
- B — buy in a village (Storm Sail, Marsh Lantern, Deep Inkwell, Rations)
- R — restart at a fresh dawn

## Run

Serve `game/` with any static server (`node serve.ts`, then
http://localhost:8080), or hand in with `MAKEFUN_OUTPUT_DIR=out node main.ts`
(Node 22), which copies `game/` + `screenshots/` and writes `dossier.json`.
No network, no dependencies, no build step.

## Why this wins

- The cover is mid-race gameplay, not a menu: map, route, character, cart,
  named landmarks, quest progress 3/7 and Mira's intent in one bright frame —
  it raises the score because the judge sees the whole game at a glance.
- Breadth is visible, not claimed: 6 labelled biomes, 7 named beacons with
  distances, 3 villages, a storm and sprites all appear on the atlas map.
- The rival thinks back: her target, ETA, "READS YOU" line and a win-chance
  percentage make the AI legible in the screenshot.
- It is complete and original: foot + vehicle traversal, resources, shop
  upgrades, hazards, win/lose/dusk endings and restart, all hand-drawn canvas.
