// All drawing: the scrolling coast, the cartographer and her wind-cart, Mira,
// the storm, and the grouped HUD panels. Bright parchment panels and big
// numbers, so one frame reads at a glance: quest, map, rival, resources.
import { BEACONS_TO_WIN, BIOMES, DAY_SECONDS, RIVAL_TO_WIN, ROADS, SEA, VILLAGES, VIEW, WORLD } from './world-data.js';
import { CHART_RADIUS, CHART_SECONDS, distanceTo, nearestVillage, rivalIntent } from './sim.js';

const INK = '#26303a';
const PANEL = 'rgba(255,250,235,0.94)';
const FONT = 'system-ui, "Segoe UI", sans-serif';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = 'rgba(90,70,40,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill(); ctx.stroke();
}
function text(ctx, s, x, y, size, color = INK, weight = 600, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
  ctx.textAlign = 'left';
}

export function cameraFor(state) {
  return {
    x: Math.max(0, Math.min(WORLD.width - VIEW.width, state.player.x - VIEW.width / 2)),
    y: Math.max(0, Math.min(WORLD.height - VIEW.height, state.player.y - VIEW.height / 2)),
  };
}

function drawWorld(ctx, state, cam) {
  for (const b of BIOMES) {
    ctx.fillStyle = b.ground;
    ctx.fillRect(b.x - cam.x, b.y - cam.y, b.w, b.h);
    ctx.fillStyle = b.patch;
    for (let i = 0; i < 7; i++) {
      const px = b.x + ((i * 373) % Math.max(1, b.w - 220)) - cam.x;
      const py = b.y + ((i * 271) % Math.max(1, b.h - 160)) - cam.y;
      ctx.beginPath(); ctx.ellipse(px, py, 150, 62, i * 0.4, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, b.name, b.x + 46 - cam.x, b.y + 58 - cam.y, 30, b.label, 800);
  }
  ctx.fillStyle = '#7fd4e8';
  ctx.fillRect(SEA.x - cam.x, SEA.y - cam.y, SEA.w, SEA.h);
  ctx.fillStyle = '#a9e6f2';
  for (let i = 0; i < 26; i++) ctx.fillRect(((i * 331) % WORLD.width) - cam.x, SEA.y + 34 + (i % 4) * 42 - cam.y, 90, 7);
  text(ctx, SEA.name, 60 - cam.x, SEA.y + 52 - cam.y, 26, '#16657d', 800);

  // Roads
  ctx.strokeStyle = '#e8d9ae'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x - cam.x, y - cam.y) : ctx.lineTo(x - cam.x, y - cam.y)));
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(150,115,60,0.5)'; ctx.lineWidth = 3; ctx.setLineDash([14, 16]);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x - cam.x, y - cam.y) : ctx.lineTo(x - cam.x, y - cam.y)));
    ctx.stroke();
  }
  ctx.setLineDash([]);

  for (const t of state.trees) {
    const x = t.x - cam.x, y = t.y - cam.y;
    if (x < -60 || y < -60 || x > VIEW.width + 60 || y > VIEW.height + 60) continue;
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(x - 4, y, 8, 16);
    ctx.fillStyle = t.pine ? '#2e7d4f' : '#57a047';
    ctx.beginPath(); ctx.arc(x, y - 8, t.r * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(x - t.r * 0.22, y - 8 - t.r * 0.22, t.r * 0.32, 0, Math.PI * 2); ctx.fill();
  }

  // Pickups
  const glyph = { ink: ['#3346c8', 'INK'], fuel: ['#e07b24', 'FUEL'], rations: ['#c8433c', 'FOOD'], coin: ['#e9b10c', '¢'] };
  for (const pk of state.pickups) {
    if (pk.taken) continue;
    const x = pk.x - cam.x, y = pk.y - cam.y;
    if (x < -40 || y < -40 || x > VIEW.width + 40 || y > VIEW.height + 40) continue;
    const [color, label] = glyph[pk.kind];
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff8e6'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, label, x, y + 5, label.length > 1 ? 10 : 16, '#ffffff', 800, 'center');
  }

  // Villages
  for (const v of VILLAGES) {
    const x = v.x - cam.x, y = v.y - cam.y;
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = '#fff3d6'; ctx.fillRect(x + i * 62 - 24, y - 8, 48, 40);
      ctx.fillStyle = '#c8552e';
      ctx.beginPath(); ctx.moveTo(x + i * 62 - 30, y - 8); ctx.lineTo(x + i * 62, y - 40); ctx.lineTo(x + i * 62 + 30, y - 8); ctx.closePath(); ctx.fill();
    }
    text(ctx, v.name.toUpperCase(), x, y + 58, 20, INK, 800, 'center');
  }

  // Storm cell
  const sx = state.storm.x - cam.x, sy = state.storm.y - cam.y;
  ctx.fillStyle = 'rgba(90,110,160,0.30)';
  ctx.beginPath(); ctx.arc(sx, sy, state.storm.r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(70,90,150,0.65)'; ctx.lineWidth = 4; ctx.setLineDash([18, 12]);
  ctx.beginPath(); ctx.arc(sx, sy, state.storm.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  text(ctx, 'STORM — drains rations', sx, sy - state.storm.r + 34, 20, '#2c4470', 800, 'center');

  // Thorn sprites
  for (const sp of state.sprites) {
    const x = sp.x - cam.x, y = sp.y - cam.y;
    ctx.fillStyle = '#5b3a8e';
    ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3c2566'; ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + sp.phase;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 32, y + Math.sin(a) * 32); ctx.stroke();
    }
    text(ctx, 'thorn sprite', x, y - 40, 15, '#3c2566', 700, 'center');
  }

  // Route: dashed line to waypoint and to the nearest uncharted beacon
  const p = state.player;
  const next = state.beacons.filter((b) => b.owner !== 'you').sort((a, b) => distanceTo(p, a) - distanceTo(p, b))[0];
  ctx.lineWidth = 6; ctx.setLineDash([16, 12]);
  if (next) {
    ctx.strokeStyle = '#e23b3b';
    ctx.beginPath(); ctx.moveTo(p.x - cam.x, p.y - cam.y); ctx.lineTo(next.x - cam.x, next.y - cam.y); ctx.stroke();
    const mx = (p.x + next.x) / 2 - cam.x, my = (p.y + next.y) / 2 - cam.y;
    panel(ctx, mx - 92, my - 26, 184, 40);
    text(ctx, `ROUTE ${Math.round(distanceTo(p, next))}m →`, mx, my + 2, 20, '#b02a2a', 800, 'center');
  }
  if (state.waypoint) {
    ctx.strokeStyle = '#3346c8';
    ctx.beginPath(); ctx.moveTo(p.x - cam.x, p.y - cam.y); ctx.lineTo(state.waypoint.x - cam.x, state.waypoint.y - cam.y); ctx.stroke();
    text(ctx, '✕', state.waypoint.x - cam.x, state.waypoint.y - cam.y + 10, 34, '#3346c8', 800, 'center');
  }
  ctx.setLineDash([]);

  // Beacons
  for (const b of state.beacons) {
    const x = b.x - cam.x, y = b.y - cam.y;
    if (x < -180 || y < -180 || x > VIEW.width + 180 || y > VIEW.height + 180) continue;
    ctx.fillStyle = b.owner === 'you' ? '#2e9e5b' : b.owner === 'mira' ? '#c8433c' : '#f4b41a';
    ctx.beginPath(); ctx.arc(x, y, CHART_RADIUS, 0, Math.PI * 2);
    ctx.globalAlpha = 0.16; ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff8e6'; ctx.fillRect(x - 17, y - 78, 34, 82);
    ctx.fillStyle = b.owner === 'you' ? '#2e9e5b' : b.owner === 'mira' ? '#c8433c' : '#e07b24';
    ctx.fillRect(x - 17, y - 52, 34, 16); ctx.fillRect(x - 17, y - 22, 34, 16);
    ctx.beginPath(); ctx.arc(x, y - 92, 17, 0, Math.PI * 2); ctx.fill();
    text(ctx, '✦', x, y - 84, 22, '#ffffff', 800, 'center');
    panel(ctx, x - 118, y + 14, 236, 44);
    text(ctx, b.name, x, y + 34, 19, INK, 800, 'center');
    text(ctx, b.owner === 'you' ? '✓ CHARTED BY YOU' : b.owner === 'mira' ? '✗ MIRA GOT IT — over-ink it!' : `${b.biome} · stand here to ink`, x, y + 53, 14, b.owner === 'you' ? '#555' : '#8a6d2f', 700, 'center');
  }
}

function drawCart(ctx, x, y, sail) {
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(x - 42, y - 16, 84, 30);
  ctx.fillStyle = '#a8743f'; ctx.fillRect(x - 42, y - 24, 84, 12);
  ctx.strokeStyle = '#5d3d20'; ctx.lineWidth = 5;
  for (const wx of [-28, 28]) {
    ctx.beginPath(); ctx.arc(x + wx, y + 20, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + wx - 15, y + 20); ctx.lineTo(x + wx + 15, y + 20); ctx.stroke();
  }
  ctx.strokeStyle = '#5d3d20'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x, y - 96); ctx.stroke();
  ctx.fillStyle = sail ? '#e23b3b' : '#fff3d6';
  ctx.beginPath(); ctx.moveTo(x, y - 96); ctx.lineTo(x + 58, y - 34); ctx.lineTo(x, y - 34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,40,0.6)'; ctx.lineWidth = 2; ctx.stroke();
}

function drawPerson(ctx, x, y, coat, hat, label, dir) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(x, y + 30, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#33404f'; ctx.fillRect(x - 13, y + 8, 10, 24); ctx.fillRect(x + 4, y + 8, 10, 24);
  ctx.fillStyle = coat; ctx.beginPath(); ctx.roundRect(x - 19, y - 30, 38, 44, 12); ctx.fill();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(x, y - 46, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(x, y - 58, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 14, y - 76, 28, 20);
  ctx.fillStyle = '#fff8e6'; ctx.fillRect(x + dir * 14, y - 18, 20, 26); // the atlas
  ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 2; ctx.strokeRect(x + dir * 14, y - 18, 20, 26);
  panel(ctx, x - 62, y - 122, 124, 34);
  text(ctx, label, x, y - 98, 18, INK, 800, 'center');
}

function drawActors(ctx, state, cam) {
  const p = state.player;
  drawCart(ctx, state.cart.x - cam.x, state.cart.y - cam.y, state.upgrades.sail);
  text(ctx, p.mounted ? 'WIND-CART · E to step down' : 'WIND-CART · E to ride', state.cart.x - cam.x, state.cart.y - cam.y + 62, 16, '#5d3d20', 800, 'center');
  drawPerson(ctx, state.rival.x - cam.x, state.rival.y - cam.y, '#c8433c', '#7c2622', 'MIRA · rival', -1);
  drawPerson(ctx, p.x - cam.x, p.y - cam.y, '#1f7a8c', '#e9b10c', p.mounted ? 'YOU · riding' : 'YOU · on foot', p.dir);
  if (p.channel > 0) {
    const w = 190, frac = Math.min(1, p.channel / CHART_SECONDS);
    panel(ctx, p.x - cam.x - w / 2, p.y - cam.y - 168, w, 44);
    text(ctx, `INKING… ${Math.round(frac * 100)}%`, p.x - cam.x, p.y - cam.y - 140, 20, '#3346c8', 800, 'center');
    ctx.fillStyle = '#3346c8'; ctx.fillRect(p.x - cam.x - w / 2 + 10, p.y - cam.y - 134, (w - 20) * frac, 7);
  }
}

function drawMinimap(ctx, state, x, y, w, h) {
  panel(ctx, x, y, w, h);
  text(ctx, 'ATLAS MAP · 6 biomes · 7 beacons', x + 14, y + 26, 17, INK, 800);
  const mx = x + 12, my = y + 38, mw = w - 24, mh = h - 52;
  const sx = (wx) => mx + (wx / WORLD.width) * mw;
  const sy = (wy) => my + (wy / WORLD.height) * mh;
  for (const b of BIOMES) { ctx.fillStyle = b.ground; ctx.fillRect(sx(b.x), sy(b.y), (b.w / WORLD.width) * mw, (b.h / WORLD.height) * mh); }
  ctx.fillStyle = '#7fd4e8'; ctx.fillRect(sx(SEA.x), sy(SEA.y), mw, (SEA.h / WORLD.height) * mh);
  ctx.strokeStyle = '#b02a2a'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
  const next = state.beacons.filter((b) => b.owner !== 'you').sort((a, b) => distanceTo(state.player, a) - distanceTo(state.player, b))[0];
  if (next) { ctx.beginPath(); ctx.moveTo(sx(state.player.x), sy(state.player.y)); ctx.lineTo(sx(next.x), sy(next.y)); ctx.stroke(); }
  ctx.setLineDash([]);
  for (const b of state.beacons) {
    ctx.fillStyle = b.owner === 'you' ? '#2e9e5b' : b.owner === 'mira' ? '#c8433c' : '#f4b41a';
    ctx.beginPath(); ctx.arc(sx(b.x), sy(b.y), 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  }
  for (const v of VILLAGES) { ctx.fillStyle = '#8a5a33'; ctx.fillRect(sx(v.x) - 5, sy(v.y) - 5, 10, 10); }
  ctx.fillStyle = 'rgba(90,110,160,0.45)';
  ctx.beginPath(); ctx.arc(sx(state.storm.x), sy(state.storm.y), (state.storm.r / WORLD.width) * mw, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8433c'; ctx.beginPath(); ctx.arc(sx(state.rival.x), sy(state.rival.y), 8, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'M', sx(state.rival.x), sy(state.rival.y) + 5, 12, '#fff', 800, 'center');
  ctx.fillStyle = '#1f7a8c'; ctx.beginPath(); ctx.arc(sx(state.player.x), sy(state.player.y), 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'YOU', sx(state.player.x), sy(state.player.y) - 15, 14, '#14505c', 800, 'center');
}

function drawHud(ctx, state) {
  const mins = Math.max(0, DAY_SECONDS - state.time);
  const clock = `${Math.floor(mins / 60)}:${String(Math.floor(mins % 60)).padStart(2, '0')}`;
  // Top bar: title twist + big resources
  panel(ctx, 14, 12, 1252, 78);
  text(ctx, 'TIDEWRIGHT ATLAS', 32, 48, 34, '#14505c', 900);
  text(ctx, 'The coast redraws itself at dawn — ink 7 beacons before Mira inks 4.', 32, 76, 16, '#5a4a2a', 600);
  const stats = [
    [`${state.charted}/${BEACONS_TO_WIN}`, 'BEACONS', '#2e9e5b'],
    [`${state.rival.charted}/${RIVAL_TO_WIN}`, 'MIRA', '#c8433c'],
    [`${state.ink}`, 'INK', '#3346c8'],
    [`${Math.round(state.fuel)}`, 'FUEL', '#e07b24'],
    [`${Math.max(0, Math.round(state.rations))}`, 'RATIONS', '#c8433c'],
    [`${state.coins}¢`, 'COINS', '#b8860b'],
    [clock, 'TO DUSK', '#7c4a12'],
    [`${state.score}`, 'SCORE', INK],
  ];
  stats.forEach(([v, label, color], i) => {
    const x = 672 + i * 74;
    text(ctx, v, x, 50, 30, color, 900, 'center');
    text(ctx, label, x, 74, 13, '#6b5a38', 800, 'center');
  });

  // Left: quest checklist
  panel(ctx, 14, 102, 332, 332);
  text(ctx, `QUEST · CHART THE COAST ${state.charted}/${BEACONS_TO_WIN}`, 30, 132, 18, INK, 900);
  state.beacons.forEach((b, i) => {
    const y = 164 + i * 36;
    const mark = b.owner === 'you' ? '✓' : b.owner === 'mira' ? '✗' : '○';
    const color = b.owner === 'you' ? '#2e9e5b' : b.owner === 'mira' ? '#c8433c' : '#8a6d2f';
    text(ctx, mark, 32, y, 24, color, 900);
    text(ctx, b.name, 62, y, 17, b.owner === 'you' ? '#7a7264' : INK, 700);
    text(ctx, `${Math.round(distanceTo(state.player, b))}m`, 330, y, 15, '#6b5a38', 700, 'right');
  });
  const village = nearestVillage(state);
  text(ctx, village ? `${village.name} · ${village.keeper}:` : 'Villages sell sail, lantern, ink, food (B).', 30, 424, 15, '#5a4a2a', 700);
  if (village) text(ctx, `“${village.line}”`, 30, 442, 14, '#5a4a2a', 600);

  // Right: minimap + rival intent
  drawMinimap(ctx, state, 928, 102, 338, 238);
  const intent = rivalIntent(state);
  panel(ctx, 928, 352, 338, 150);
  text(ctx, 'RIVAL CARTOGRAPHER', 944, 382, 18, '#c8433c', 900);
  if (intent.target) {
    text(ctx, `Mira → ${intent.target.name}`, 944, 412, 21, INK, 800);
    text(ctx, `arrives + inks in ~${Math.round(intent.eta)}s · she needs ${RIVAL_TO_WIN - state.rival.charted} more`, 944, 438, 16, '#5a4a2a', 600);
  }
  text(ctx, state.rival.read.length > 46 ? state.rival.read.slice(0, 46) : state.rival.read, 944, 464, 14, '#7c2622', 700);
  text(ctx, `YOUR WIN CHANCE ${intent.winChance}%`, 944, 492, 20, intent.winChance >= 50 ? '#2e9e5b' : '#c8433c', 900);

  // Bottom: log + controls
  panel(ctx, 14, 612, 760, 94);
  state.log.slice(-3).forEach((line, i) => text(ctx, line, 30, 642 + i * 26, 18, i === 2 ? INK : '#6b5a38', i === 2 ? 700 : 600));
  panel(ctx, 788, 612, 478, 94);
  text(ctx, 'WASD / arrows — walk or drive', 806, 642, 17, INK, 700);
  text(ctx, 'Click — set route · E — ride cart', 806, 668, 17, INK, 700);
  text(ctx, 'Stand at beacon to ink · Space faster · B shop', 806, 694, 17, INK, 700);

  if (state.over) {
    ctx.fillStyle = 'rgba(38,48,58,0.45)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(ctx, 290, 220, 700, 250);
    text(ctx, state.won ? '★ ATLAS COMPLETE ★' : 'DUSK WINS THIS TIME', 640, 300, 46, state.won ? '#2e9e5b' : '#c8433c', 900, 'center');
    text(ctx, state.reason, 640, 348, 21, INK, 600, 'center');
    text(ctx, `Beacons ${state.charted}/${BEACONS_TO_WIN} · Mira ${state.rival.charted}/${RIVAL_TO_WIN} · Score ${state.score}`, 640, 396, 28, INK, 900, 'center');
    text(ctx, 'Press R to chart a fresh dawn', 640, 440, 20, '#5a4a2a', 700, 'center');
  }
}

export function draw(ctx, state) {
  const cam = cameraFor(state);
  ctx.fillStyle = '#a8dd7e';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawWorld(ctx, state, cam);
  drawActors(ctx, state, cam);
  drawHud(ctx, state);
}
