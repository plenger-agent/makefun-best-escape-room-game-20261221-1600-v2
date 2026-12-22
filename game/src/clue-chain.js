// clue-chain.js — every lock answers to a season, and each answer feeds the next.
// autumn tally -> dial safe -> sun seed -> plant in spring -> winter icicle ->
// melt + water in summer -> key-flower -> vine lock. Winter frost -> keypad.
// Each action returns { ok, msg, sound } and mutates state only on success.

import { DIAL_CODE, KEYPAD_CODE, giveItem, removeItem, hasItem } from './game-state.js';

const no = (msg, sound = 'buzz') => ({ ok: false, msg, sound });
const yes = (msg, sound = 'chime') => ({ ok: true, msg, sound });

export function turnSeasonTo(s, season) {
  if (s.season === season) return no(`It is already ${season}.`, 'click');
  s.season = season;
  s.seasonTurns++;
  if (season === 'winter' && !s.keypadOpen) s.frostSeen = true;
  const mood = {
    spring: 'SPRING — blossom on the glass, soil soft and ready.',
    summer: 'SUMMER — hard gold light. Ice cannot survive this.',
    autumn: 'AUTUMN — the harvest tally is legible at last.',
    winter: 'WINTER — frost is writing on the window…',
  }[season];
  return yes(mood, 'season');
}

export function tryOpenSafe(s) {
  if (s.safeOpen) return no('The safe already stands open.', 'click');
  const right = s.dials.every((d, i) => d === DIAL_CODE[i]);
  if (!right) return no('The dials clunk and refuse. Count the autumn harvest again.', 'buzz');
  s.safeOpen = true;
  return yes('CLUNK — the brass safe swings open. A SUN SEED glows inside!', 'unlock');
}

export function takeSeedFromSafe(s) {
  if (!s.safeOpen) return no('Locked. Three brass dials, three harvest counts.', 'click');
  if (s.seedTaken) return no('The safe is empty now.', 'click');
  s.seedTaken = true;
  giveItem(s, 'seed');
  return yes('Took the SUN SEED. The planting chart says: spring soil, summer water.', 'pickup');
}

export function takeWateringCan(s) {
  if (s.canTaken) return no('You already carry the can.', 'click');
  s.canTaken = true;
  giveItem(s, 'can');
  return yes('Took the WATERING CAN. It is bone dry.', 'pickup');
}

export function takeIcicle(s) {
  if (s.season !== 'winter') return no('No icicles in ' + s.season + '. Winter grows them on the window frame.', 'click');
  if (s.icicleTaken) return no('You already snapped the big icicle.', 'click');
  s.icicleTaken = true;
  giveItem(s, 'icicle');
  return yes('Snapped off a fat ICICLE. Portable winter.', 'pickup');
}

export function plantSeedInPot(s) {
  if (s.planted) return no(s.bloomed ? 'The key-flower is in full bloom.' : 'A green sprout is already reaching up.', 'click');
  if (!hasItem(s, 'seed')) return no('The pot is empty. Something must be planted here — in spring.', 'click');
  if (s.season !== 'spring') return no(`The soil is ${s.season}-hard. Seeds wake in SPRING.`, 'buzz');
  removeItem(s, 'seed');
  s.planted = true;
  s.sprouted = true;
  return yes('Planted! A sprout uncurls. Now it thirsts for summer water.', 'bloom');
}

export function meltIcicleIntoCan(s) {
  if (!hasItem(s, 'icicle')) return no('Nothing frozen to melt.', 'click');
  if (!hasItem(s, 'can')) return no('Melt it into what? Find the watering can first.', 'buzz');
  if (s.season !== 'summer') return no('Too cold to melt. Summer sun does this job.', 'buzz');
  removeItem(s, 'icicle');
  removeItem(s, 'can');
  giveItem(s, 'canFull');
  return yes('The icicle slumps into the can — FULL CAN of meltwater.', 'water');
}

export function waterTheSprout(s) {
  if (!s.planted) return no('Nothing planted yet. Spring first, seed first.', 'click');
  if (s.bloomed) return no('It has already bloomed into a key.', 'click');
  if (!hasItem(s, 'canFull')) return no('It needs water — melted winter, carried in the can.', 'buzz');
  if (s.season !== 'summer') return no('It only drinks under SUMMER sun.', 'buzz');
  removeItem(s, 'canFull');
  giveItem(s, 'can');
  s.bloomed = true;
  return yes('It drinks, stretches, BLOOMS — a KEY-FLOWER, petals like key teeth!', 'bloom');
}

export function pickKeyFlower(s) {
  if (!s.bloomed) return no('No flower yet. Grow one through the seasons.', 'click');
  if (s.flowerTaken) return no('Already picked.', 'click');
  s.flowerTaken = true;
  giveItem(s, 'flower');
  return yes('Picked the KEY-FLOWER. The vine lock on the door is shaped for it.', 'pickup');
}

export function submitKeypad(s) {
  if (s.keypadOpen) return no('The bolt is already drawn.', 'click');
  if (s.keypadEntry.length < 4) return no('Four digits. The frost wrote four digits.', 'buzz');
  if (s.keypadEntry !== KEYPAD_CODE) {
    s.keypadEntry = '';
    return no('Wrong code — the keypad spits it out. Read the winter window.', 'buzz');
  }
  s.keypadOpen = true;
  s.keypadEntry = '';
  return yes('BEEP-BEEP-CLACK — the door bolt retracts! But vines still hold it shut.', 'unlock');
}

export function unlockVineLock(s) {
  if (s.vineOpen) return no('The vines have already let go.', 'click');
  if (!hasItem(s, 'flower')) return no('A living lock. It wants a flower shaped like a key.', 'buzz');
  if (!s.keypadOpen) return no('The flower turns… but the keypad bolt still bars the door.', 'buzz');
  removeItem(s, 'flower');
  s.vineOpen = true;
  s.escaped = true;
  s.finishedAt = performance.now();
  return yes('The key-flower turns. Vines sigh open. YOU ESCAPE THE FOUR SEASONS!', 'win');
}

// The one contextual nudge the hint system may reveal after a stall.
export function nextHint(s) {
  if (!s.safeOpen) return 'Turn to AUTUMN and count the harvest tally: apples, pumpkins, wheat. Those counts are the dial code.';
  if (!s.seedTaken) return 'The safe is open — take the SUN SEED.';
  if (!s.planted) return 'Turn to SPRING, select the SUN SEED, click the pot.';
  if (!s.canTaken) return 'Take the WATERING CAN from the table.';
  if (!s.icicleTaken && !hasItem(s, 'canFull') && !s.bloomed) return 'Turn to WINTER and snap the ICICLE off the window frame.';
  if (!s.bloomed && !hasItem(s, 'canFull')) return 'Turn to SUMMER, select the ICICLE, click the can to melt it.';
  if (!s.bloomed) return 'In SUMMER, select the FULL CAN and click the sprout.';
  if (!s.flowerTaken) return 'Pick the KEY-FLOWER from the pot.';
  if (!s.keypadOpen) return 'Turn to WINTER: frost numerals on the window are the keypad code.';
  if (!s.vineOpen) return 'Select the KEY-FLOWER and click the vine lock on the door.';
  return 'Walk out. You earned the weather.';
}
