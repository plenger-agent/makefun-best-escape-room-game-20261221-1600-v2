// locks-dial-safe.js — LOCK 1 close-up: three big brass dials.
// Click a dial's top half to spin +1, bottom half for -1 (or ←/→ + ↑/↓),
// then pull OPEN. The code is counted off the autumn harvest tally board.

import { rr, labelPill } from './room-art-seasons.js';

export const SAFE_ZOOM = { x: 238, y: 128, w: 422, h: 356 };
export const SAFE_OPEN_BTN = { x: 321, y: 392, w: 256, h: 58 };
export const ZOOM_CLOSE = { x: 602, y: 140, w: 46, h: 46 };

export function dialCenter(i) {
  return { cx: SAFE_ZOOM.x + 94 + i * 117, cy: SAFE_ZOOM.y + 172, r: 52 };
}

export function safeZoomHit(x, y) {
  if (inRect(x, y, ZOOM_CLOSE)) return { kind: 'close' };
  if (inRect(x, y, SAFE_OPEN_BTN)) return { kind: 'open' };
  for (let i = 0; i < 3; i++) {
    const { cx, cy, r } = dialCenter(i);
    if (Math.hypot(x - cx, y - cy) <= r + 8) {
      return { kind: 'dial', index: i, delta: y < cy ? 1 : -1 };
    }
  }
  return inRect(x, y, SAFE_ZOOM) ? { kind: 'panel' } : null;
}

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function drawSafeZoom(ctx, s, t) {
  const { x, y, w, h } = SAFE_ZOOM;
  ctx.fillStyle = 'rgba(20,12,4,0.36)';
  ctx.fillRect(0, 58, 1280, 554);
  const shake = s.shakeWhat === 'safe' && performance.now() < s.shakeUntil
    ? Math.sin(performance.now() / 28) * 6 : 0;
  ctx.save(); ctx.translate(shake, 0);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#c9973f'); g.addColorStop(1, '#7d5a1c');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = '#5d4212'; ctx.lineWidth = 6; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2b1c08'; ctx.font = '900 31px system-ui, sans-serif';
  ctx.fillText('1 · BRASS DIAL SAFE', x + w / 2, y + 42);
  ctx.font = '700 20px system-ui, sans-serif'; ctx.fillStyle = '#4a3608';
  ctx.fillText('🍎 apples · 🎃 pumpkins · 🌾 wheat', x + w / 2, y + 74);

  const icons = ['🍎', '🎃', '🌾'];
  for (let i = 0; i < 3; i++) {
    const { cx, cy, r } = dialCenter(i);
    ctx.font = '30px system-ui, sans-serif';
    ctx.fillText(icons[i], cx, cy - r - 24);
    const dg = ctx.createRadialGradient(cx - 18, cy - 18, 8, cx, cy, r);
    dg.addColorStop(0, '#4a3608'); dg.addColorStop(1, '#1c1204');
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = dg; ctx.fill();
    ctx.strokeStyle = i === s.dialFocus ? '#ffd23e' : '#e8c877';
    ctx.lineWidth = i === s.dialFocus ? 7 : 4; ctx.stroke();
    // tick marks
    ctx.strokeStyle = 'rgba(232,200,119,0.7)'; ctx.lineWidth = 3;
    for (let k = 0; k < 10; k++) {
      const a = k * Math.PI / 5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10));
      ctx.lineTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3));
      ctx.stroke();
    }
    ctx.fillStyle = '#ffe9b8'; ctx.font = '900 56px system-ui, sans-serif';
    ctx.fillText(String(s.dials[i]), cx, cy + 3);
    ctx.fillStyle = '#ffd23e'; ctx.font = '900 26px system-ui, sans-serif';
    ctx.fillText('▲', cx, cy - r + 16);
    ctx.fillText('▼', cx, cy + r - 14);
  }

  // OPEN button
  const b = SAFE_OPEN_BTN;
  ctx.fillStyle = s.safeOpen ? '#37d67a' : '#e63946';
  rr(ctx, b.x, b.y, b.w, b.h, 16); ctx.fill();
  ctx.strokeStyle = '#fff7e8'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText(s.safeOpen ? 'OPEN ✓ — TAKE SEED' : 'PULL TO OPEN', b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.restore();

  drawCloseButton(ctx);
  labelPill(ctx, 449, 496, 'click dial top/bottom · ←→ choose · ↑↓ spin', '#5d4212');
}

export function drawCloseButton(ctx, rect = ZOOM_CLOSE) {
  const c = rect;
  ctx.fillStyle = '#2b1c10'; rr(ctx, c.x, c.y, c.w, c.h, 12); ctx.fill();
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd23e'; ctx.font = '900 26px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('✕', c.x + c.w / 2, c.y + c.h / 2 + 1);
}
