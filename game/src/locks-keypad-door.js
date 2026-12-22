// locks-keypad-door.js — LOCK 2 close-up: the door keypad, big enough to read
// across the room. Four digits, written in frost on the winter window.
// Click keys or type digits; ⏎ / Enter submits, C / Backspace clears.

import { rr, labelPill } from './room-art-seasons.js';
import { drawCloseButton, inRect } from './locks-dial-safe.js';

export const KEYPAD_ZOOM = { x: 700, y: 104, w: 376, h: 420 };
export const KEYPAD_CLOSE = { x: 1026, y: 116, w: 46, h: 46 };
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];

export function keyRect(i) {
  return {
    x: KEYPAD_ZOOM.x + 36 + (i % 3) * 106,
    y: KEYPAD_ZOOM.y + 168 + Math.floor(i / 3) * 62,
    w: 92, h: 52,
  };
}

export function keypadZoomHit(x, y) {
  if (inRect(x, y, KEYPAD_CLOSE)) return { kind: 'close' };
  for (let i = 0; i < KEYS.length; i++) {
    if (inRect(x, y, keyRect(i))) return { kind: 'key', key: KEYS[i] };
  }
  return inRect(x, y, KEYPAD_ZOOM) ? { kind: 'panel' } : null;
}

export function drawKeypadZoom(ctx, s, t) {
  const { x, y, w, h } = KEYPAD_ZOOM;
  ctx.fillStyle = 'rgba(10,16,28,0.36)';
  ctx.fillRect(0, 58, 1280, 554);
  const shake = s.shakeWhat === 'keypad' && performance.now() < s.shakeUntil
    ? Math.sin(performance.now() / 26) * 6 : 0;
  ctx.save(); ctx.translate(shake, 0);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#2e3542'); g.addColorStop(1, '#171c26');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = s.keypadOpen ? '#37d67a' : '#8fa3b8'; ctx.lineWidth = 6; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#eaf2ff'; ctx.font = '900 33px system-ui, sans-serif';
  ctx.fillText('2 · KEYPAD DOOR', x + w / 2, y + 40);
  ctx.font = '700 20px system-ui, sans-serif'; ctx.fillStyle = '#a8c4e0';
  ctx.fillText(s.frostSeen || s.keypadOpen
    ? '❄ read the frost on the window ❄'
    : 'the code is written somewhere cold…', x + w / 2, y + 72);

  // display
  ctx.fillStyle = '#0d2b1a'; rr(ctx, x + 36, y + 92, w - 72, 58, 10); ctx.fill();
  ctx.strokeStyle = '#37d67a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#5dff9d'; ctx.font = '900 42px monospace';
  const blink = Math.floor(t / 500) % 2 === 0 ? '▌' : ' ';
  ctx.fillText(s.keypadOpen ? 'OPEN ✓' : (s.keypadEntry + blink).padEnd(5, '·'), x + w / 2, y + 122);

  KEYS.forEach((k, i) => {
    const r = keyRect(i);
    ctx.fillStyle = k === '⏎' ? '#1f7fc4' : k === 'C' ? '#8e3b1f' : '#3a4250';
    rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(234,242,255,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 30px system-ui, sans-serif';
    ctx.fillText(k, r.x + r.w / 2, r.y + r.h / 2 + 1);
  });
  ctx.restore();

  drawCloseButton(ctx, KEYPAD_CLOSE);
  labelPill(ctx, 888, 536, 'type digits · Enter = ⏎ · Backspace clears', '#1f7fc4');
}
