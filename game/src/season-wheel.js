// season-wheel.js — the big brass wheel that turns the year.
// Four labelled quadrants; click one to jump to that season, click the hub to
// advance one season. The wheel itself rotates to point at the current season.

import { SEASONS, SEASON_LABEL } from './game-state.js';
import { labelPill } from './room-art-seasons.js';

export const WHEEL = { cx: 148, cy: 458, r: 100 };

const QUAD = {
  spring: { color: '#ff8fb8', dark: '#c94f7d', icon: '🌸' },
  summer: { color: '#ffd23e', dark: '#d99400', icon: '☀️' },
  autumn: { color: '#f28c28', dark: '#b4551d', icon: '🍂' },
  winter: { color: '#a8d4f0', dark: '#4a7fb4', icon: '❄️' },
};

// quadrant i spans angles [i*90-135, i*90-45] degrees: spring top-left,
// summer top-right, autumn bottom-right, winter bottom-left.
export function seasonAtPoint(x, y) {
  const dx = x - WHEEL.cx, dy = y - WHEEL.cy;
  const dist = Math.hypot(dx, dy);
  if (dist > WHEEL.r + 6) return null;
  if (dist < 30) return 'next';
  let deg = Math.atan2(dy, dx) * 180 / Math.PI; // -180..180
  if (deg < -135 || deg >= 135) return 'winter';
  if (deg < -45) return 'spring';
  if (deg < 45) return 'summer';
  return 'autumn';
}

export function nextSeason(current) {
  return SEASONS[(SEASONS.indexOf(current) + 1) % SEASONS.length];
}

export function drawSeasonWheel(ctx, s, t, spin) {
  const { cx, cy, r } = WHEEL;
  // stand
  ctx.fillStyle = '#4a3220';
  polyStand(ctx, cx, cy, r);
  // outer brass ring
  ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(cx - 40, cy - 40, 20, cx, cy, r + 12);
  g.addColorStop(0, '#e8c877'); g.addColorStop(1, '#8a6420');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#5d4212'; ctx.lineWidth = 4; ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(spin);
  SEASONS.forEach((season, i) => {
    const a0 = (i * 90 - 135) * Math.PI / 180;
    const a1 = (i * 90 - 45) * Math.PI / 180;
    const active = s.season === season;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, a0, a1);
    ctx.closePath();
    ctx.fillStyle = active ? QUAD[season].color : QUAD[season].dark;
    ctx.globalAlpha = active ? 1 : 0.55;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#5d4212'; ctx.lineWidth = 4; ctx.stroke();
    if (active) {
      ctx.beginPath(); ctx.arc(0, 0, r - 4, a0 + 0.04, a1 - 0.04);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.stroke();
    }
    const mid = (a0 + a1) / 2;
    const lx = Math.cos(mid) * (r - 34), ly = Math.sin(mid) * (r - 34);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(-spin); // keep labels upright while the wheel turns
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillText(QUAD[season].icon, 0, -13);
    ctx.font = '900 17px system-ui, sans-serif';
    ctx.fillStyle = active ? '#2b1c10' : '#fff7e8';
    ctx.fillText(SEASON_LABEL[season], 0, 14);
    ctx.restore();
  });
  ctx.restore();

  // hub + pointer at top
  ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2);
  ctx.fillStyle = '#5d4212'; ctx.fill();
  ctx.strokeStyle = '#e8c877'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#ffd23e'; ctx.font = '900 15px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('TURN', cx, cy - 8);
  ctx.fillText('▶', cx, cy + 11);

  labelPill(ctx, cx, cy + r + 16, `SEASON WHEEL · ${SEASON_LABEL[s.season]}`, '#8a6420');
}

function polyStand(ctx, cx, cy, r) {
  ctx.beginPath();
  ctx.moveTo(cx - 16, cy + r - 6);
  ctx.lineTo(cx + 16, cy + r - 6);
  ctx.lineTo(cx + 52, cy + r + 44);
  ctx.lineTo(cx - 52, cy + r + 44);
  ctx.closePath();
  ctx.fill();
}
