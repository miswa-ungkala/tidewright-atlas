// The whole game state and rules, with no drawing and no DOM: the same step()
// drives the live game, the screenshot scenes, and the headless playtest.
// Twist: the coast redraws itself at dawn, so both you and rival cartographer
// Mira race to ink the seven beacons onto the atlas before dusk. She reads
// your route: chart the west first and she cuts east, and her panel says so.
import { BEACONS, BEACONS_TO_WIN, DAY_SECONDS, RIVAL_START, RIVAL_TO_WIN, SHOP, START, VILLAGES, WORLD } from './world-data.js';

export const CHART_SECONDS = 2.2;
export const CHART_RADIUS = 95;
const FOOT_SPEED = 225;
const CART_SPEED = 345;
const RIVAL_SPEED = 185;

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function newGame(seed = 7) {
  const rnd = seededRandom(seed);
  const pickups = [];
  const kinds = ['ink', 'fuel', 'rations', 'coin', 'coin'];
  for (let i = 0; i < 90; i++) {
    pickups.push({
      kind: kinds[i % kinds.length],
      x: 120 + rnd() * (WORLD.width - 240),
      y: 120 + rnd() * (WORLD.height - 460),
      taken: false,
    });
  }
  const trees = [];
  for (let i = 0; i < 260; i++) {
    trees.push({ x: rnd() * WORLD.width, y: rnd() * (WORLD.height - 260), r: 14 + rnd() * 20, pine: rnd() < 0.5 });
  }
  return {
    time: 0, over: false, won: false, reason: '',
    player: { x: START.x, y: START.y, dir: 1, moving: false, mounted: false, channel: 0, channelId: null },
    cart: { x: START.cartX, y: START.cartY },
    rival: { x: RIVAL_START.x, y: RIVAL_START.y, targetId: null, channel: 0, charted: 0, read: 'Mira watches your first move…' },
    beacons: BEACONS.map((b) => ({ ...b, owner: null })),
    pickups, trees,
    ink: 8, fuel: 70, rations: 100, coins: 40,
    upgrades: { sail: false, lantern: false },
    waypoint: null,
    storm: { x: 2600, y: 1500, r: 330, vx: -26, vy: 14 },
    sprites: [0, 1, 2].map((i) => ({ x: 2900 + i * 160, y: 1600 + i * 90, homeX: 2900 + i * 160, homeY: 1600 + i * 90, phase: i * 2.1 })),
    log: ['Dawn. The coast has redrawn itself again.', 'Ink 7 beacons before Mira inks 4 — or before dusk.'],
    charted: 0, score: 0,
  };
}

function say(state, line) {
  state.log.push(line);
  if (state.log.length > 4) state.log.shift();
}

function nearestUncharted(state, from, preferEast) {
  let best = null, bestScore = Infinity;
  for (const b of state.beacons) {
    if (b.owner) continue;
    let d = dist(from, b);
    if (preferEast) d -= (b.x / WORLD.width) * 900; // she cuts east when you start west
    if (d < bestScore) { bestScore = d; best = b; }
  }
  return best;
}

export function rivalIntent(state) {
  const target = state.beacons.find((b) => b.id === state.rival.targetId) || nearestUncharted(state, state.rival, true);
  if (!target) return { target: null, eta: 0, winChance: 0 };
  const eta = Math.max(0, (dist(state.rival, target) - CHART_RADIUS) / RIVAL_SPEED) + CHART_SECONDS;
  const mine = state.charted / BEACONS_TO_WIN;
  const hers = state.rival.charted / RIVAL_TO_WIN;
  const winChance = clamp(Math.round(50 + (mine - hers) * 70 + (state.ink >= 7 - state.charted ? 8 : -14)), 4, 96);
  return { target, eta, winChance };
}

function finish(state, won, reason) {
  state.over = true; state.won = won; state.reason = reason;
  state.score = state.charted * 1000 + state.coins * 10 + (won ? Math.round(DAY_SECONDS - state.time) * 5 : 0);
  say(state, reason);
}

function stepRival(state, dt) {
  const r = state.rival;
  let target = state.beacons.find((b) => b.id === r.targetId && !b.owner);
  if (!target) {
    const westFirst = state.beacons.some((b) => b.owner === 'you' && b.x < WORLD.width / 2);
    target = nearestUncharted(state, r, westFirst);
    r.targetId = target ? target.id : null;
    r.channel = 0;
    if (target) {
      r.read = westFirst
        ? 'READS YOU: west inked, so Mira cuts east.'
        : `Mira heads for ${target.name}.`;
    }
  }
  if (!target) return;
  const d = dist(r, target);
  if (d > CHART_RADIUS * 0.8) {
    r.x += ((target.x - r.x) / d) * RIVAL_SPEED * dt;
    r.y += ((target.y - r.y) / d) * RIVAL_SPEED * dt;
    r.channel = 0;
  } else {
    r.channel += dt;
    if (r.channel >= CHART_SECONDS + 2.6) {
      target.owner = 'mira';
      r.charted += 1;
      r.targetId = null;
      r.channel = 0;
      say(state, `Mira inked ${target.name} (${r.charted}/${RIVAL_TO_WIN}).`);
      if (r.charted >= RIVAL_TO_WIN) finish(state, false, 'Mira finished her atlas first. The coast keeps her map.');
    }
  }
}

function stepStormAndSprites(state, dt) {
  const s = state.storm;
  s.x += s.vx * dt; s.y += s.vy * dt;
  if (s.x < 500 || s.x > WORLD.width - 400) s.vx *= -1;
  if (s.y < 400 || s.y > WORLD.height - 500) s.vy *= -1;
  const p = state.player;
  const inStorm = dist(p, s) < s.r;
  if (inStorm) {
    state.rations -= dt * (state.upgrades.lantern ? 0.55 : 1.15);
  }
  for (const sp of state.sprites) {
    sp.phase += dt * 2;
    const d = dist(p, sp);
    const home = Math.hypot(sp.x - sp.homeX, sp.y - sp.homeY);
    if (d < 380 && d > 52 && home < 520) {
      sp.x += ((p.x - sp.x) / d) * 105 * dt;
      sp.y += ((p.y - sp.y) / d) * 105 * dt;
    } else if (home > 60) {
      sp.x += ((sp.homeX - sp.x) / home) * 90 * dt;
      sp.y += ((sp.homeY - sp.y) / home) * 90 * dt;
    } else {
      sp.x += Math.cos(sp.phase) * 26 * dt;
      sp.y += Math.sin(sp.phase * 1.3) * 26 * dt;
    }
    if (d <= 52) state.rations -= dt * 0.85;
  }
  return inStorm;
}

/** input: {x,y} move vector, mount/shop/chart booleans, waypoint {x,y}|null */
export function step(state, input, dt) {
  if (state.over) return state;
  state.time += dt;
  const p = state.player;

  if (input.waypoint) state.waypoint = input.waypoint;
  if (input.mount) {
    if (p.mounted) { p.mounted = false; say(state, 'You step down from the wind-cart.'); }
    else if (dist(p, state.cart) < 110) { p.mounted = true; say(state, 'Aboard the wind-cart. Fuel burns as you roll.'); }
    else say(state, 'The wind-cart is too far. Walk to it, then press E.');
  }
  if (input.shop) buyNext(state);

  let mx = input.x || 0, my = input.y || 0;
  if ((mx === 0 && my === 0) && state.waypoint) {
    const d = dist(p, state.waypoint);
    if (d < 26) state.waypoint = null;
    else { mx = (state.waypoint.x - p.x) / d; my = (state.waypoint.y - p.y) / d; }
  }
  const len = Math.hypot(mx, my);
  p.moving = len > 0.01;
  const inStorm = stepStormAndSprites(state, dt);
  if (p.moving) {
    let speed = p.mounted ? CART_SPEED * (state.upgrades.sail ? 1.25 : 1) : FOOT_SPEED;
    if (inStorm) speed *= 0.62;
    if (p.mounted) {
      if (state.fuel > 0) state.fuel = Math.max(0, state.fuel - dt * 2.2);
      else speed = FOOT_SPEED * 0.8;
    } else {
      state.rations -= dt * 0.55;
    }
    p.x = clamp(p.x + (mx / len) * speed * dt, 40, WORLD.width - 40);
    p.y = clamp(p.y + (my / len) * speed * dt, 40, WORLD.height - 240);
    if (mx !== 0) p.dir = Math.sign(mx);
    p.channel = 0; p.channelId = null;
    if (p.mounted) { state.cart.x = p.x; state.cart.y = p.y + 26; }
  }

  // Pickups
  for (const pk of state.pickups) {
    if (pk.taken || dist(p, pk) > 52) continue;
    pk.taken = true;
    if (pk.kind === 'ink') { state.ink += 2; say(state, '+2 ink.'); }
    if (pk.kind === 'fuel') { state.fuel = Math.min(100, state.fuel + 35); say(state, '+35 fuel.'); }
    if (pk.kind === 'rations') { state.rations = Math.min(120, state.rations + 30); say(state, '+30 rations.'); }
    if (pk.kind === 'coin') { state.coins += 15; say(state, '+15 coins.'); }
  }

  // Charting: stand by a beacon and hold still (Space speeds it up).
  // Mira's ink can be over-inked: her beacons stay chartable, so a steal
  // slows you down but never makes the atlas unwinnable.
  const near = state.beacons.find((b) => b.owner !== 'you' && dist(p, b) < CHART_RADIUS);
  if (near && !p.moving) {
    if (state.ink < 1) {
      if (p.channelId !== near.id) { say(state, 'Out of ink! Find ink pots or buy a Deep Inkwell (B in a village).'); p.channelId = near.id; }
    } else {
      p.channelId = near.id;
      p.channel += dt * (input.chart ? 1.6 : 1);
      if (p.channel >= CHART_SECONDS) {
        near.owner = 'you';
        state.charted += 1;
        state.ink -= 1;
        state.coins += 25;
        p.channel = 0; p.channelId = null;
        say(state, `Charted ${near.name} (${state.charted}/${BEACONS_TO_WIN}) +25 coins.`);
        if (state.charted >= BEACONS_TO_WIN) finish(state, true, 'All 7 beacons inked. Your atlas is the coast now.');
      }
    }
  } else if (!near) { p.channel = 0; p.channelId = null; }

  stepRival(state, dt);
  state.score = state.charted * 1000 + state.coins * 10;

  if (!state.over && state.rations <= 0) finish(state, false, 'Out of rations. The marsh keeps your pencil.');
  if (!state.over && state.time >= DAY_SECONDS) finish(state, false, 'Dusk. The uncharted coast redraws itself without you.');
  return state;
}

function buyNext(state) {
  const village = VILLAGES.find((v) => dist(state.player, v) < 170);
  if (!village) { say(state, 'Shops live in villages: Bellwick, Saltmere, Misthaven.'); return; }
  for (const item of SHOP) {
    if ((item.key === 'sail' && state.upgrades.sail) || (item.key === 'lantern' && state.upgrades.lantern)) continue;
    if (state.coins < item.price) continue;
    state.coins -= item.price;
    if (item.key === 'sail') state.upgrades.sail = true;
    if (item.key === 'lantern') state.upgrades.lantern = true;
    if (item.key === 'inkwell') state.ink += 6;
    if (item.key === 'rations') state.rations = Math.min(120, state.rations + 40);
    say(state, `${village.name}: bought ${item.name} for ${item.price}c (${item.desc}).`);
    return;
  }
  say(state, `${village.name}: nothing affordable. Chart beacons for coins.`);
}

export function nearestVillage(state) {
  return VILLAGES.find((v) => dist(state.player, v) < 220) || null;
}
export function distanceTo(a, b) { return dist(a, b); }
