// inventory-bar.js — the always-visible shelf at the bottom of the screen.
// Big distinct item icons with names, number-key hints, and the message line
// that narrates every click. Selected item glows gold.

import { ITEMS } from './game-state.js';
import { W, INV_TOP, rr, drawWateringCan, drawKeyFlower } from './room-art-seasons.js';

export const SLOT = { x0: 322, y: 646, size: 66, gap: 12, count: 6 };

export function slotAtPoint(x, y) {
  for (let i = 0; i < SLOT.count; i++) {
    const sx = SLOT.x0 + i * (SLOT.size + SLOT.gap);
    if (x >= sx && x <= sx + SLOT.size && y >= SLOT.y && y <= SLOT.y + SLOT.size) return i;
  }
  return -1;
}

export function drawItemIcon(ctx, id, cx, cy, t) {
  if (id === 'seed') {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 30);
    g.addColorStop(0, 'rgba(255,220,90,0.9)'); g.addColorStop(1, 'rgba(255,220,90,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffcf3e';
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, 15, 22, 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b97e10'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#2e9e4f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + 6, cy - 14); ctx.quadraticCurveTo(cx + 14, cy - 26, cx + 24, cy - 24); ctx.stroke();
  } else if (id === 'can') {
    drawWateringCan(ctx, cx + 8, cy + 6, 0.6, false);
  } else if (id === 'canFull') {
    drawWateringCan(ctx, cx + 8, cy + 6, 0.6, true);
    ctx.fillStyle = '#7fd4ff'; ctx.font = '20px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('💧', cx - 22, cy - 14);
  } else if (id === 'icicle') {
    ctx.fillStyle = 'rgba(190,235,255,0.98)';
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 26); ctx.lineTo(cx + 13, cy - 26); ctx.lineTo(cx, cy + 28);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7fb8d9'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 5, cy - 20); ctx.lineTo(cx - 1, cy + 14); ctx.stroke();
  } else if (id === 'flower') {
    drawKeyFlower(ctx, cx, cy - 2, t, 0.62);
  }
}

export function drawInventoryBar(ctx, s, t) {
  // wooden shelf
  const g = ctx.createLinearGradient(0, INV_TOP, 0, 720);
  g.addColorStop(0, '#4a3220'); g.addColorStop(1, '#33220f');
  ctx.fillStyle = g; ctx.fillRect(0, INV_TOP, W, 720 - INV_TOP);
  ctx.fillStyle = '#ffd23e'; ctx.fillRect(0, INV_TOP, W, 3);

  // message line — narrates the last action, always readable
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillStyle = '#fff3da';
  ctx.fillText(s.hintShown || s.message, W / 2, INV_TOP + 19);

  ctx.textAlign = 'left';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillStyle = '#e8c877';
  ctx.fillText('🎒 INVENTORY', 22, SLOT.y + 16);
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillStyle = '#c9b48c';
  ctx.fillText('click item, then click', 22, SLOT.y + 40);
  ctx.fillText('where to use it · keys 1-6', 22, SLOT.y + 59);

  for (let i = 0; i < SLOT.count; i++) {
    const sx = SLOT.x0 + i * (SLOT.size + SLOT.gap);
    const id = s.inventory[i];
    const selected = i === s.selected && id;
    ctx.fillStyle = selected ? '#6b4d16' : 'rgba(255,243,218,0.10)';
    rr(ctx, sx, SLOT.y, SLOT.size, SLOT.size, 12); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd23e' : 'rgba(232,200,119,0.45)';
    ctx.lineWidth = selected ? 4 : 2; ctx.stroke();
    ctx.fillStyle = '#c9b48c'; ctx.font = '800 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), sx + 7, SLOT.y + 13);
    if (id) {
      drawItemIcon(ctx, id, sx + SLOT.size / 2, SLOT.y + SLOT.size / 2 - 4, t);
      ctx.font = '800 11.5px system-ui, sans-serif';
      ctx.fillStyle = selected ? '#ffd23e' : '#fff3da';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].short, sx + SLOT.size / 2, SLOT.y + SLOT.size - 9);
    }
  }

  // selected item blurb / season reminder, right side
  const sel = s.inventory[s.selected];
  ctx.textAlign = 'left';
  ctx.font = '800 18px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(sel ? ITEMS[sel].name : 'NOTHING SELECTED', 832, SLOT.y + 16);
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillStyle = '#e8d9bd';
  wrapText(ctx, sel ? ITEMS[sel].blurb : 'Pick up the seed, the can, the icicle — grow the key.',
           832, SLOT.y + 40, 420, 20);
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) {
      ctx.fillText(line.trim(), x, yy); line = ''; yy += lh;
    }
    line += word + ' ';
  }
  ctx.fillText(line.trim(), x, yy);
}
