// game-state.js — the whole escape room in one plain object.
// One room, one season wheel, three chained locks:
//   1 DIAL SAFE    code counted off the autumn harvest tally board
//   2 KEYPAD DOOR  code written in frost on the window, winter only
//   3 VINE LOCK    opened by a key-flower grown through the seasons

export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
export const SEASON_LABEL = { spring: 'SPRING', summer: 'SUMMER', autumn: 'AUTUMN', winter: 'WINTER' };

// Harvest tally (autumn board): 4 apples, 7 pumpkins, 2 wheat sheaves.
export const DIAL_CODE = [4, 7, 2];
// Frost numerals on the winter window.
export const KEYPAD_CODE = '8319';

export const ITEMS = {
  seed:    { name: 'SUN SEED', short: 'SEED',     blurb: 'Warm to the touch. Plant it in spring.' },
  can:     { name: 'WATERING CAN', short: 'CAN', blurb: 'Empty. It wants melted winter.' },
  canFull: { name: 'FULL CAN', short: 'FULL CAN',     blurb: 'Melted icicle water. Pour in summer.' },
  icicle:  { name: 'ICICLE', short: 'ICICLE',       blurb: 'Winter, bottled. Summer will melt it.' },
  flower:  { name: 'KEY-FLOWER', short: 'KEY-FLOWER',   blurb: 'Its petals are teeth. Fit the vine lock.' },
};

export function createGameState() {
  return {
    season: 'spring',
    seasonTurns: 0,
    // lock 1: brass dial safe
    dials: [0, 0, 0],
    dialFocus: 0,
    safeOpen: false,
    seedTaken: false,
    // lock 2: keypad door
    keypadEntry: '',
    keypadOpen: false,      // bolt retracted
    frostSeen: false,
    // lock 3: vine lock + the flower that opens it
    planted: false,         // seed in the pot (spring)
    sprouted: false,
    bloomed: false,         // watered in summer -> key-flower
    flowerTaken: false,
    vineOpen: false,
    doorOpen: 0,            // 0..1 animation
    escaped: false,
    // world pickups
    canTaken: false,
    icicleTaken: false,
    // inventory: array of item ids, selected index or -1
    inventory: [],
    selected: -1,
    // ui
    zoom: null,             // 'safe' | 'keypad' | null
    message: 'Turn the season wheel. Every lock answers to a different season.',
    messageAt: 0,
    clicks: 0,
    startedAt: performance.now(),
    finishedAt: 0,
    muted: false,
    shakeUntil: 0,
    shakeWhat: '',
    sparkles: [],
    hintShown: '',
  };
}

export function locksDone(s) {
  return [s.safeOpen, s.keypadOpen, s.vineOpen].filter(Boolean).length;
}

export function hasItem(s, id) { return s.inventory.includes(id); }

export function giveItem(s, id) {
  if (!hasItem(s, id)) s.inventory.push(id);
  s.selected = s.inventory.indexOf(id);
}

export function removeItem(s, id) {
  const i = s.inventory.indexOf(id);
  if (i >= 0) s.inventory.splice(i, 1);
  if (s.selected >= s.inventory.length) s.selected = s.inventory.length - 1;
}

export function elapsedSeconds(s, now) {
  const end = s.finishedAt || now;
  return Math.max(0, Math.floor((end - s.startedAt) / 1000));
}

export function formatClock(sec) {
  const m = Math.floor(sec / 60), r = sec % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}
