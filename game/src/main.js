// Boot, keyboard/mouse input, the frame loop, and the staged screenshot
// scenes (?shot=cover|marsh|end). Shot scenes set up real game states through
// the same sim the player uses, so every screenshot is the game itself.
import { VIEW } from './world-data.js';
import { newGame, step } from './sim.js';
import { cameraFor, draw } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
let state = newGame(seed);
const keys = new Set();
let mountPressed = false;
let shopPressed = false;
let pendingWaypoint = null;

function stageCover(s) {
  // Mid-race: three western beacons inked, riding the cart into Salt Flats,
  // Mira cutting east exactly as her panel predicts.
  s.beacons[0].owner = 'you'; s.beacons[1].owner = 'you'; s.beacons[5].owner = 'you';
  s.charted = 3;
  s.rival.charted = 1;
  s.beacons[3].owner = null;
  s.time = 118;
  s.ink = 5; s.fuel = 62; s.rations = 84; s.coins = 115;
  s.player.x = 1640; s.player.y = 1400; s.player.mounted = true; s.player.dir = 1;
  s.cart.x = 1640; s.cart.y = 1426;
  s.rival.x = 2250; s.rival.y = 1020; s.rival.targetId = 'ember';
  s.rival.read = 'READS YOU: west inked, so Mira cuts east.';
  s.storm.x = 2250; s.storm.y = 1650;
  s.log = ['Charted Coral Steps (3/7) +25 coins.', 'Mira inked nothing yet — she is racing east.', 'Saltglass Tower ahead: stand in the ring to ink it.'];
  s.score = 3 * 1000 + 115 * 10;
  return s;
}
function stageMarsh(s) {
  s.beacons[0].owner = 'you'; s.beacons[1].owner = 'you'; s.beacons[2].owner = 'you'; s.beacons[5].owner = 'you';
  s.charted = 4;
  s.beacons[3].owner = 'mira'; s.rival.charted = 2;
  s.time = 205;
  s.ink = 3; s.fuel = 34; s.rations = 57; s.coins = 160;
  s.upgrades.lantern = true;
  s.player.x = 2920; s.player.y = 1830; s.player.mounted = false;
  s.cart.x = 2820; s.cart.y = 1900;
  s.rival.x = 3200; s.rival.y = 900; s.rival.targetId = 'crown';
  s.rival.read = 'READS YOU: west inked, so Mira cuts east.';
  s.storm.x = 3050; s.storm.y = 1500;
  s.log = ['Misthaven: bought Marsh Lantern for 50c.', 'Thorn sprites guard the Mistmarsh Lantern.', 'Storm overhead — rations draining slowly.'];
  s.score = 4 * 1000 + 160 * 10;
  return s;
}
function stageEnd(s) {
  s = stageMarsh(s);
  for (const b of s.beacons) b.owner = 'you'; // including over-inking Mira's
  s.charted = 7; s.time = 268; s.coins = 235;
  s.over = true; s.won = true;
  s.reason = 'All 7 beacons inked. Your atlas is the coast now.';
  s.score = 7 * 1000 + 235 * 10 + Math.round(330 - 268) * 5;
  s.log = ['Charted Dawn Crown (7/7) +25 coins.', s.reason];
  return s;
}

const shot = params.get('shot');
if (shot === 'cover') state = stageCover(state);
else if (shot === 'marsh') state = stageMarsh(state);
else if (shot === 'end') state = stageEnd(state);

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'e') mountPressed = true;
  if (k === 'b') shopPressed = true;
  if (k === 'r') state = newGame(seed);
  keys.add(k);
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const vx = ((e.clientX - rect.left) / rect.width) * VIEW.width;
  const vy = ((e.clientY - rect.top) / rect.height) * VIEW.height;
  const cam = cameraFor(state);
  pendingWaypoint = { x: cam.x + vx, y: cam.y + vy };
});

function readInput() {
  const x = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  const y = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
  const input = { x, y, mount: mountPressed, shop: shopPressed, chart: keys.has(' '), waypoint: pendingWaypoint };
  mountPressed = false; shopPressed = false; pendingWaypoint = null;
  return input;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) step(state, readInput(), dt);
  draw(ctx, state);
  requestAnimationFrame(frame);
}
draw(ctx, state);
requestAnimationFrame(frame);
