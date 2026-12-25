// The fixed geography of the Tidewright coast: six biomes, seven beacons to
// chart, three villages, and the roads between them. Everything is placed by
// hand so the map reads like a place, not noise; only pickups and trees are
// scattered, from a fixed seed, in sim.js.

export const WORLD = { width: 3600, height: 2400 };
export const VIEW = { width: 1280, height: 720 };
export const DAY_SECONDS = 330; // dawn to dusk: the whole run
export const BEACONS_TO_WIN = 7;
export const RIVAL_TO_WIN = 4;

export const BIOMES = [
  { name: 'SUNMEADOW', x: 0, y: 900, w: 1300, h: 1500, ground: '#a8dd7e', patch: '#97d16e', label: '#3d6b24' },
  { name: 'PINE HOLLOW', x: 0, y: 0, w: 1500, h: 950, ground: '#7fc98a', patch: '#6db87a', label: '#245c38' },
  { name: 'SALT FLATS', x: 1250, y: 800, w: 1250, h: 900, ground: '#f6ecd2', patch: '#eee0bc', label: '#8a6d2f' },
  { name: 'EMBER DUNES', x: 2450, y: 0, w: 1150, h: 1150, ground: '#f7cf8b', patch: '#f0bd72', label: '#96551c' },
  { name: 'MISTMARSH', x: 2450, y: 1100, w: 1150, h: 1300, ground: '#9fd8c9', patch: '#8acbb8', label: '#1f6355' },
  { name: 'CORAL SHORE', x: 1100, y: 1650, w: 1400, h: 750, ground: '#ffe3c2', patch: '#ffd3a8', label: '#9c5a24' },
];

export const SEA = { x: 0, y: 2180, w: 3600, h: 220, name: 'THE GLASS SEA' };

export const BEACONS = [
  { id: 'meadow', name: 'Meadow Bell', biome: 'Sunmeadow', x: 520, y: 1500 },
  { id: 'pine', name: 'Pinewatch Spire', biome: 'Pine Hollow', x: 700, y: 420 },
  { id: 'salt', name: 'Saltglass Tower', biome: 'Salt Flats', x: 1850, y: 1150 },
  { id: 'ember', name: 'Ember Dune Beacon', biome: 'Ember Dunes', x: 3050, y: 480 },
  { id: 'mist', name: 'Mistmarsh Lantern', biome: 'Mistmarsh', x: 3050, y: 1750 },
  { id: 'coral', name: 'Coral Steps', biome: 'Coral Shore', x: 1750, y: 1980 },
  { id: 'crown', name: 'Dawn Crown', biome: 'Ember Dunes', x: 3300, y: 210 },
];

export const VILLAGES = [
  { name: 'Bellwick', x: 980, y: 1650, keeper: 'Old Tam', line: 'Chart the Bell first, love. Ink is cheap, dusk is not.' },
  { name: 'Saltmere', x: 2150, y: 1450, keeper: 'Widow Pell', line: 'Mira cut east at dawn. Beat her to the Saltglass!' },
  { name: 'Misthaven', x: 2720, y: 2050, keeper: 'Ferryman Rho', line: 'Storm eats rations. Buy a lantern before the marsh.' },
];

export const ROADS = [
  [[520, 1500], [980, 1650], [1500, 1500], [1850, 1150], [2150, 1450], [2720, 2050], [3050, 1750]],
  [[520, 1500], [640, 950], [700, 420]],
  [[1850, 1150], [2400, 800], [3050, 480], [3300, 210]],
  [[980, 1650], [1400, 1900], [1750, 1980], [2720, 2050]],
  [[700, 420], [1500, 380], [2400, 420], [3050, 480]],
];

export const SHOP = [
  { key: 'sail', name: 'Storm Sail', price: 60, desc: 'cart +25% speed' },
  { key: 'lantern', name: 'Marsh Lantern', price: 50, desc: 'storm drains half' },
  { key: 'inkwell', name: 'Deep Inkwell', price: 40, desc: '+6 ink now' },
  { key: 'rations', name: 'Trail Rations', price: 30, desc: '+40 rations' },
];

export const START = { x: 820, y: 1580, cartX: 900, cartY: 1580 };
export const RIVAL_START = { x: 2500, y: 900 };
