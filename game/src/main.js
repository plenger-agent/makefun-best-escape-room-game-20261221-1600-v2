// main.js — FOUR SEASONS IN ONE ROOM.
// One room, one season wheel, three chained locks. Click objects, turn the
// year, grow the key. Keyboard: 1-6 inventory, digits keypad, arrows dials,
// Q/E seasons, H hint (after a stall), R restart, M mute, Esc close zoom.

import { createGameState, elapsedSeconds, formatClock, hasItem, SEASONS } from './game-state.js';
import {
  turnSeasonTo, tryOpenSafe, takeSeedFromSafe, takeWateringCan, takeIcicle,
  plantSeedInPot, meltIcicleIntoCan, waterTheSprout, pickKeyFlower,
  submitKeypad, unlockVineLock, nextHint,
} from './clue-chain.js';
import { drawRoom, drawTopBar, drawEscapeBanner, REGION } from './room-art-seasons.js';
import { drawSeasonWheel, seasonAtPoint, nextSeason } from './season-wheel.js';
import { drawInventoryBar, slotAtPoint } from './inventory-bar.js';
import { drawSafeZoom, safeZoomHit, inRect } from './locks-dial-safe.js';
import { drawKeypadZoom, keypadZoomHit } from './locks-keypad-door.js';
import { createStallTracker, noteProgress, noteFailure, hintUnlocked, secondsUntilHint } from './hint-after-stall.js';
import { playSound, setMuted } from './audio-synth.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let s = createGameState();
let stall = createStallTracker();
let hoverId = null;
let wheelSpin = 0, wheelSpinVel = 0;
let lastClick = { x: 640, y: 360 };

function say(msg) {
  s.message = msg;
  s.messageAt = performance.now();
  statusEl.textContent = msg;
}

function sparkle(x, y, n = 16, color = '#ffd23e') {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 0.6 + Math.random() * 2.2;
    s.sparkles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2,
      born: performance.now(), life: 550 + Math.random() * 450, color,
    });
  }
}

// Single funnel for every action result: message, sound, stall tracking, shake.
function applyResult(result, shakeWhat = '') {
  say(result.msg);
  playSound(result.sound);
  if (result.ok) {
    noteProgress(stall);
    s.hintShown = '';
    sparkle(lastClick.x, lastClick.y);
  } else if (result.sound === 'buzz') {
    noteFailure(stall);
    if (shakeWhat) { s.shakeWhat = shakeWhat; s.shakeUntil = performance.now() + 420; }
  }
  return result;
}

function setSeason(season) {
  const before = s.season;
  const r = applyResult(turnSeasonTo(s, season));
  if (r.ok && before !== s.season) {
    wheelSpinVel = 0.16; // a satisfying quarter-turn wobble, labels stay put
    sparkle(148, 458, 26, '#ffe9b8');
  }
  return r;
}

function selectedId() { return s.inventory[s.selected] || null; }

function clickPot() {
  if (s.bloomed && !s.flowerTaken) return applyResult(pickKeyFlower(s));
  const sel = selectedId();
  if (sel === 'seed') return applyResult(plantSeedInPot(s));
  if (sel === 'canFull') return applyResult(waterTheSprout(s));
  if (hasItem(s, 'seed')) { say('Select the SUN SEED first (click it below), then click the pot.'); playSound('click'); return; }
  if (hasItem(s, 'canFull')) { say('Select the FULL CAN first, then click the sprout.'); playSound('click'); return; }
  return applyResult(plantSeedInPot(s));
}

function clickVine() {
  if (selectedId() === 'flower') return applyResult(unlockVineLock(s), 'keypad');
  if (hasItem(s, 'flower')) { say('Select the KEY-FLOWER below, then click the vine lock.'); playSound('click'); return; }
  return applyResult(unlockVineLock(s));
}

function clickSlot(i) {
  const id = s.inventory[i];
  if (!id) { say('Empty slot. The room is full of useful weather.'); playSound('click'); return; }
  // icicle selected + click the can = melt it in
  if (selectedId() === 'icicle' && (id === 'can' || id === 'canFull')) {
    return applyResult(meltIcicleIntoCan(s));
  }
  s.selected = i;
  playSound('click');
  const use = {
    seed: 'SUN SEED selected — click the pot in SPRING.',
    can: 'WATERING CAN selected — melt an icicle into it in SUMMER.',
    canFull: 'FULL CAN selected — click the sprout in SUMMER.',
    icicle: 'ICICLE selected — in SUMMER, click the can to melt it.',
    flower: 'KEY-FLOWER selected — click the vine lock on the door.',
  }[id];
  say(use);
}

function regionAt(x, y) {
  // smallest / most specific first
  for (const id of ['keypad', 'vine', 'can', 'pot', 'safe', 'tally', 'window', 'chart', 'door']) {
    if (inRect(x, y, REGION[id])) return id;
  }
  if (seasonAtPoint(x, y)) return 'wheel';
  return null;
}

function handleClick(x, y) {
  lastClick = { x, y };
  s.clicks++;

  if (s.zoom === 'safe') {
    const hit = safeZoomHit(x, y);
    if (!hit || hit.kind === 'close') { s.zoom = null; playSound('click'); return; }
    if (hit.kind === 'dial') {
      s.dialFocus = hit.index;
      s.dials[hit.index] = (s.dials[hit.index] + hit.delta + 10) % 10;
      playSound('dial');
      say(`Dial ${hit.index + 1} → ${s.dials[hit.index]}. Code so far: ${s.dials.join(' · ')}`);
      return;
    }
    if (hit.kind === 'open') {
      if (s.safeOpen && !s.seedTaken) { applyResult(takeSeedFromSafe(s)); s.zoom = null; return; }
      const r = applyResult(tryOpenSafe(s), 'safe');
      if (r.ok) { /* stay open so the seed can be taken */ }
      return;
    }
    return;
  }
  if (s.zoom === 'keypad') {
    const hit = keypadZoomHit(x, y);
    if (!hit || hit.kind === 'close') { s.zoom = null; playSound('click'); return; }
    if (hit.kind === 'key') return pressKey(hit.key);
    return;
  }

  const slot = slotAtPoint(x, y);
  if (slot >= 0) return clickSlot(slot);

  const region = regionAt(x, y);
  switch (region) {
    case 'wheel': {
      const target = seasonAtPoint(x, y);
      return setSeason(target === 'next' ? nextSeason(s.season) : target);
    }
    case 'safe':
      if (s.safeOpen && !s.seedTaken) return applyResult(takeSeedFromSafe(s));
      s.zoom = 'safe'; playSound('click');
      say(s.safeOpen ? 'The safe stands open and empty.' : 'Three brass dials. The autumn tally knows the counts.');
      return;
    case 'keypad':
    case 'door':
      if (s.escaped) { say('Out. The weather is yours now. Press R to play again.'); playSound('chime'); return; }
      s.zoom = 'keypad'; playSound('click');
      say(s.keypadOpen ? 'Bolt drawn — but the vine lock still holds.' : 'Four digits. Something cold wrote them down.');
      return;
    case 'vine': return clickVine();
    case 'pot': return clickPot();
    case 'can':
      if (selectedId() === 'icicle') return applyResult(meltIcicleIntoCan(s));
      return applyResult(takeWateringCan(s));
    case 'window':
      if (s.season === 'winter' && !s.icicleTaken) return applyResult(takeIcicle(s));
      if (s.season === 'winter') { say('Frost numerals: 8 · 3 · 1 · 9. The keypad wants those.'); playSound('click'); return; }
      say({
        spring: 'Blossom against the glass. Soil-soft weather.',
        summer: 'Hard gold sun. Ice would not last a minute.',
        autumn: 'Red leaves falling. Harvest weather — check the tally board.',
      }[s.season]);
      playSound('click');
      return;
    case 'tally':
      say(s.season === 'autumn'
        ? 'HARVEST TALLY: 🍎 ×4 · 🎃 ×7 · 🌾 ×2. Three counts, three dials.'
        : 'The tally is covered. It is only readable in AUTUMN.');
      playSound('click');
      return;
    case 'chart':
      say('PLANTING CHART: plant in SPRING, water in SUMMER, key-flower opens the vine lock.');
      playSound('click');
      return;
    default:
      say('One room, four seasons. Turn the wheel; every lock answers to a season.');
      playSound('click');
  }
}

function pressKey(k) {
  if (k === 'C') { s.keypadEntry = ''; playSound('key'); say('Keypad cleared.'); return; }
  if (k === '⏎') {
    const r = applyResult(submitKeypad(s), 'keypad');
    if (r.ok) s.zoom = null;
    return;
  }
  if (s.keypadEntry.length >= 4) { say('Four digits is enough. Press ⏎.'); playSound('buzz'); return; }
  s.keypadEntry += k;
  playSound('key');
  say(`Keypad: ${s.keypadEntry.padEnd(4, '·')}`);
}

function requestHint() {
  if (hintUnlocked(stall)) {
    stall.hintsUsed++;
    s.hintShown = '💡 ' + nextHint(s);
    say(s.hintShown);
    playSound('chime');
  } else {
    say(`No hint yet — struggle a little. Hint unlocks in ${secondsUntilHint(stall)}s or after 3 failed tries.`);
    playSound('click');
  }
}

function restart() {
  const muted = s.muted;
  s = createGameState();
  s.muted = muted;
  stall = createStallTracker();
  say('A new year in the same room. Turn the season wheel.');
  playSound('season');
}

// ---- pointer input, mapped into 1280x720 room coordinates ----
function toRoom(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) / rect.width * 1280,
    y: (e.clientY - rect.top) / rect.height * 720,
  };
}
canvas.addEventListener('pointerdown', (e) => {
  const { x, y } = toRoom(e);
  handleClick(x, y);
});
canvas.addEventListener('pointermove', (e) => {
  const { x, y } = toRoom(e);
  hoverId = s.zoom ? null : regionAt(x, y);
});

window.addEventListener('keydown', (e) => {
  const k = e.key;
  if (k === 'r' || k === 'R') return restart();
  if (k === 'm' || k === 'M') {
    s.muted = !s.muted; setMuted(s.muted);
    say(s.muted ? 'Muted.' : 'Sound on.');
    return;
  }
  if (k === 'h' || k === 'H') return requestHint();
  if (k === 'Escape') { s.zoom = null; return; }
  if (k === 'q' || k === 'Q') return setSeason(SEASONS[(SEASONS.indexOf(s.season) + 3) % 4]);
  if (k === 'e' || k === 'E' || k === 's' || k === 'S') return setSeason(nextSeason(s.season));
  if (/^[1-6]$/.test(k)) return clickSlot(Number(k) - 1);
  if (/^[0-9]$/.test(k)) { s.zoom = 'keypad'; return pressKey(k); }
  if (k === 'Enter' && s.zoom === 'keypad') return pressKey('⏎');
  if (k === 'Backspace' && s.zoom === 'keypad') { e.preventDefault(); return pressKey('C'); }
  if (k.startsWith('Arrow')) {
    e.preventDefault();
    s.zoom = 'safe';
    if (k === 'ArrowLeft') s.dialFocus = (s.dialFocus + 2) % 3;
    if (k === 'ArrowRight') s.dialFocus = (s.dialFocus + 1) % 3;
    if (k === 'ArrowUp') s.dials[s.dialFocus] = (s.dials[s.dialFocus] + 1) % 10;
    if (k === 'ArrowDown') s.dials[s.dialFocus] = (s.dials[s.dialFocus] + 9) % 10;
    playSound('dial');
    say(`Dial ${s.dialFocus + 1} → ${s.dials[s.dialFocus]}. Code: ${s.dials.join(' · ')} — Enter/click OPEN when ready.`);
    return;
  }
  if (k === 'Enter' && s.zoom === 'safe') {
    if (s.safeOpen && !s.seedTaken) { applyResult(takeSeedFromSafe(s)); s.zoom = null; }
    else applyResult(tryOpenSafe(s), 'safe');
  }
});

// ---- screenshot presets: genuinely reachable mid-game states ----
function applyShotPreset(name) {
  const now = performance.now();
  const base = () => { s = createGameState(); stall = createStallTracker(now - 999999); };
  if (name === 'cover') {
    base();
    s.season = 'spring';
    s.dials = [4, 7, 2]; s.safeOpen = true; s.seedTaken = true;
    s.canTaken = true; s.icicleTaken = true; s.frostSeen = true;
    s.inventory = ['seed', 'can', 'icicle']; s.selected = 0;
    s.clicks = 14; s.startedAt = now - 95000;
    say('SPRING — plant the SUN SEED in the pot. Summer water grows the key.');
  } else if (name === 'winter') {
    base();
    s.season = 'winter'; s.frostSeen = true;
    s.dials = [4, 7, 2]; s.safeOpen = true; s.seedTaken = true;
    s.planted = true; s.sprouted = true; s.canTaken = true;
    s.inventory = ['can']; s.selected = 0;
    s.zoom = 'keypad'; s.keypadEntry = '83';
    s.clicks = 31; s.startedAt = now - 168000;
    say('WINTER — frost wrote 8 · 3 · 1 · 9 on the window. Type it on the keypad.');
  } else if (name === 'autumn') {
    base();
    s.season = 'autumn';
    s.dials = [4, 7, 0]; s.dialFocus = 2;
    s.canTaken = true; s.inventory = ['can']; s.selected = 0;
    s.zoom = 'safe';
    s.clicks = 9; s.startedAt = now - 64000;
    say('AUTUMN — harvest tally: 🍎 ×4 · 🎃 ×7 · 🌾 ×2. Set the three dials.');
  } else if (name === 'escape') {
    base();
    s.season = 'summer';
    s.dials = [4, 7, 2]; s.safeOpen = true; s.seedTaken = true;
    s.planted = true; s.sprouted = true; s.bloomed = true; s.flowerTaken = true;
    s.canTaken = true; s.icicleTaken = true; s.keypadOpen = true;
    s.vineOpen = true; s.escaped = true; s.doorOpen = 1;
    s.inventory = ['can']; s.selected = 0;
    s.clicks = 47; s.startedAt = now - 222000; s.finishedAt = now;
    say('The key-flower turns. Vines sigh open. YOU ESCAPE THE FOUR SEASONS!');
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShotPreset(shot);

// ---- debug handle for scripted playthrough validation ----
window.__fourSeasons = {
  state: () => s,
  click: (x, y) => handleClick(x, y),
  act(name, arg) {
    lastClick = { x: 640, y: 360 };
    switch (name) {
      case 'season': return setSeason(arg);
      case 'dials': s.dials = [...arg]; return { ok: true };
      case 'openSafe': return applyResult(tryOpenSafe(s), 'safe');
      case 'takeSeed': return applyResult(takeSeedFromSafe(s));
      case 'takeCan': return applyResult(takeWateringCan(s));
      case 'takeIcicle': return applyResult(takeIcicle(s));
      case 'plant':
        s.selected = s.inventory.indexOf('seed');
        return applyResult(plantSeedInPot(s));
      case 'melt': return applyResult(meltIcicleIntoCan(s));
      case 'water':
        s.selected = s.inventory.indexOf('canFull');
        return applyResult(waterTheSprout(s));
      case 'pick': return applyResult(pickKeyFlower(s));
      case 'keypad':
        s.keypadEntry = String(arg);
        return applyResult(submitKeypad(s), 'keypad');
      case 'vine':
        s.selected = s.inventory.indexOf('flower');
        return applyResult(unlockVineLock(s));
      case 'hint': return nextHint(s);
      default: return { ok: false, msg: 'unknown act ' + name };
    }
  },
};

// ---- render loop ----
function frame(t) {
  // wheel wobble spring
  wheelSpin += wheelSpinVel;
  wheelSpinVel += (-wheelSpin * 0.08) - wheelSpinVel * 0.12;
  if (Math.abs(wheelSpin) < 0.0005 && Math.abs(wheelSpinVel) < 0.0005) { wheelSpin = 0; wheelSpinVel = 0; }
  // door swing
  const doorTarget = s.escaped ? 1 : 0;
  s.doorOpen += (doorTarget - s.doorOpen) * 0.045;
  if (Math.abs(doorTarget - s.doorOpen) < 0.002) s.doorOpen = doorTarget;

  const clock = formatClock(elapsedSeconds(s, performance.now()));
  drawRoom(ctx, s, t, hoverId);
  drawSeasonWheel(ctx, s, t, wheelSpin);
  drawTopBar(ctx, s, clock, hintUnlocked(stall));
  drawEscapeBanner(ctx, s, clock);
  if (s.zoom === 'safe') drawSafeZoom(ctx, s, t);
  if (s.zoom === 'keypad') drawKeypadZoom(ctx, s, t);
  drawInventoryBar(ctx, s, t);

  // sparkles
  const now = performance.now();
  s.sparkles = s.sparkles.filter((p) => now - p.born < p.life);
  for (const p of s.sparkles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.05;
    const a = 1 - (now - p.born) / p.life;
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
say(s.message);
