// room-art-seasons.js — one room, painted four ways.
// Turning the season wheel repaints the SAME room: palette, window view, tree,
// light shaft, particles, frost, vines. Every lock and clue is drawn BIG with a
// numbered label, so the room reads at contact-sheet size.

export const W = 1280, H = 720;
export const TOP_BAR = 58;
export const INV_TOP = 612;

export const REGION = {
  window: { x: 355, y: 92, w: 290, h: 313 },
  tally:  { x: 668, y: 100, w: 160, h: 192 },
  chart:  { x: 28,  y: 118, w: 190, h: 220 },
  safe:   { x: 830, y: 298, w: 188, h: 174 },
  door:   { x: 1058, y: 78, w: 182, h: 512 },
  keypad: { x: 1108, y: 168, w: 96, h: 150 },
  vine:   { x: 1092, y: 348, w: 128, h: 128 },
  pot:    { x: 592, y: 372, w: 140, h: 140 },
  can:    { x: 492, y: 428, w: 86, h: 66 },
  wheel:  { x: 38,  y: 340, w: 220, h: 232 },
};

const PALETTE = {
  spring: { wall: '#f6e3c2', wallHi: '#fff3da', side: '#e9cf9f', floor: '#96683c', floorHi: '#b98a52',
            skyA: '#8fd8ff', skyB: '#ffe0ef', hill: '#7ecb6f', tree: '#ff9ec7', treeB: '#ffc7dd',
            shaft: 'rgba(255,214,235,0.20)', accent: '#e75480', rug: '#c94f6d' },
  summer: { wall: '#f9e7ae', wallHi: '#fff6cf', side: '#ecd28a', floor: '#a06a34', floorHi: '#c2904e',
            skyA: '#4fc3ff', skyB: '#fff0a8', hill: '#58b368', tree: '#2e9e4f', treeB: '#57c46a',
            shaft: 'rgba(255,236,150,0.28)', accent: '#f2a007', rug: '#1f8a8a' },
  autumn: { wall: '#eebd8a', wallHi: '#ffdcae', side: '#d99e63', floor: '#7d4f28', floorHi: '#9c6a38',
            skyA: '#ff9d4d', skyB: '#ffe3ae', hill: '#c97b3d', tree: '#d94f26', treeB: '#f28c28',
            shaft: 'rgba(255,180,90,0.24)', accent: '#c1440e', rug: '#8e3b1f' },
  winter: { wall: '#c7d5ea', wallHi: '#e6eefb', side: '#a9bede', floor: '#6b563e', floorHi: '#87704f',
            skyA: '#7fa8d9', skyB: '#eef6ff', hill: '#ffffff', tree: '#5a4632', treeB: '#eaf3ff',
            shaft: 'rgba(190,220,255,0.20)', accent: '#2f6fb4', rug: '#33506e' },
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function labelPill(ctx, cx, y, text, accent = '#2b1c10') {
  ctx.font = '800 21px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = 'rgba(30,18,8,0.88)';
  rr(ctx, cx - w / 2, y, w, 32, 16); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff7e8';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, y + 17);
}

function badge(ctx, x, y, n, color) {
  ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#fff7e8'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '900 22px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(n), x, y + 1);
}

// deterministic pseudo-random from an index, for stable particles
function rnd(i, salt = 0) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function drawRoom(ctx, s, t, hoverId) {
  const p = PALETTE[s.season];
  // ---- walls & floor (one-point perspective) ----
  let g = ctx.createLinearGradient(0, TOP_BAR, 0, 472);
  g.addColorStop(0, p.wallHi); g.addColorStop(1, p.wall);
  ctx.fillStyle = g; ctx.fillRect(250, TOP_BAR, 780, 414);
  poly(ctx, [[0, TOP_BAR], [250, TOP_BAR], [250, 472], [0, INV_TOP]], p.side);
  poly(ctx, [[1030, TOP_BAR], [1280, TOP_BAR], [1280, INV_TOP], [1030, 472]], p.side);
  g = ctx.createLinearGradient(0, 472, 0, INV_TOP);
  g.addColorStop(0, p.floorHi); g.addColorStop(1, p.floor);
  poly(ctx, [[0, INV_TOP], [250, 472], [1030, 472], [1280, INV_TOP]], g);
  // floorboards converging
  ctx.strokeStyle = 'rgba(60,35,15,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(250 + i * 78, 472);
    ctx.lineTo(i * 128, INV_TOP);
    ctx.stroke();
  }
  for (const y of [500, 535, 575]) {
    ctx.beginPath(); ctx.moveTo(0, y + 30); ctx.lineTo(1280, y + 30); ctx.stroke();
  }
  // skirting + picture rail
  ctx.fillStyle = 'rgba(70,45,20,0.55)';
  ctx.fillRect(250, 456, 780, 16);
  ctx.fillRect(250, 76, 780, 6);
  // rug
  ctx.beginPath(); ctx.ellipse(660, 572, 310, 40, 0, 0, Math.PI * 2);
  ctx.fillStyle = p.rug; ctx.fill();
  ctx.beginPath(); ctx.ellipse(660, 572, 262, 30, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,240,210,0.7)'; ctx.lineWidth = 4; ctx.stroke();

  drawBunting(ctx, s, p);
  drawWindow(ctx, s, t, p);
  drawLightShaft(ctx, s, p);
  drawChart(ctx, s, p);
  drawTallyBoard(ctx, s, p);
  drawCrates(ctx, s, p);
  drawSafe(ctx, s, t, p);
  drawDoor(ctx, s, t, p);
  drawTableAndPot(ctx, s, t, p);
  drawSeasonParticles(ctx, s, t, p);

  if (hoverId && REGION[hoverId]) {
    const r = REGION[hoverId];
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 4;
    ctx.setLineDash([10, 7]);
    rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14); ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawBunting(ctx, s, p) {
  // seasonal bunting strung across the back wall
  const cols = {
    spring: ['#ff8fb8', '#ffd7e8', '#7ecb6f', '#fff3b0'],
    summer: ['#ffd23e', '#57c46a', '#4fc3ff', '#ff8fb8'],
    autumn: ['#f28c28', '#d94f26', '#e8b07d', '#8e3b1f'],
    winter: ['#a8d4f0', '#ffffff', '#4a7fb4', '#dff0ff'],
  }[s.season];
  ctx.strokeStyle = 'rgba(70,45,20,0.7)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(252, 66);
  ctx.quadraticCurveTo(640, 118, 1028, 66); ctx.stroke();
  for (let i = 0; i < 15; i++) {
    const u = (i + 0.5) / 15;
    const bx = 252 + u * 776;
    const by = 66 + Math.sin(u * Math.PI) * 40;
    ctx.fillStyle = cols[i % 4];
    poly(ctx, [[bx - 17, by], [bx + 17, by], [bx, by + 34]], cols[i % 4]);
  }
}

function drawLightShaft(ctx, s, p) {
  const lean = { spring: 150, summer: 60, autumn: 230, winter: 300 }[s.season];
  const g = ctx.createLinearGradient(500, 120, 500 + lean, 600);
  g.addColorStop(0, p.shaft); g.addColorStop(1, 'rgba(255,255,255,0)');
  poly(ctx, [[380, 130], [625, 130], [625 + lean, 600], [380 + lean, 600]], g);
  if (s.escaped) { // door light flooding the floor
    const g2 = ctx.createLinearGradient(1150, 300, 500, 612);
    g2.addColorStop(0, 'rgba(255,246,200,0.55)'); g2.addColorStop(1, 'rgba(255,246,200,0)');
    poly(ctx, [[1075, 120], [1230, 100], [1230, 590], [430, 612]], g2);
  }
}

function drawWindow(ctx, s, t, p) {
  const { x, y, w, h } = REGION.window;
  // frame + arch
  ctx.fillStyle = '#5d3d1e';
  rr(ctx, x - 14, y - 14, w + 28, h + 28, 90); ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, 80); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, p.skyA); g.addColorStop(1, p.skyB);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  // sun / moon
  const sunPos = { spring: [x + 215, y + 70, 34, '#fff3b0'], summer: [x + 150, y + 55, 42, '#ffe14d'],
                   autumn: [x + 80, y + 95, 36, '#ff9d2e'], winter: [x + 225, y + 60, 28, '#f4f9ff'] }[s.season];
  const sg = ctx.createRadialGradient(sunPos[0], sunPos[1], 4, sunPos[0], sunPos[1], sunPos[2] * 2.4);
  sg.addColorStop(0, sunPos[3]); sg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(sunPos[0], sunPos[1], sunPos[2] * 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = sunPos[3];
  ctx.beginPath(); ctx.arc(sunPos[0], sunPos[1], sunPos[2], 0, Math.PI * 2); ctx.fill();
  // hills
  ctx.fillStyle = p.hill;
  ctx.beginPath(); ctx.ellipse(x + 60, y + h + 30, 220, 95, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + w - 40, y + h + 40, 200, 80, 0, Math.PI, Math.PI * 2); ctx.fill();
  drawSeasonTree(ctx, s, x + 145, y + h - 8, p, t);
  // muntins
  ctx.strokeStyle = '#5d3d1e'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + h * 0.45); ctx.lineTo(x + w, y + h * 0.45); ctx.stroke();
  if (s.season === 'winter') drawFrostCode(ctx, x, y, w, h, t);
  ctx.restore();
  // sill + icicles
  ctx.fillStyle = '#6e4a24';
  rr(ctx, x - 24, y + h + 10, w + 48, 18, 6); ctx.fill();
  if (s.season === 'winter') {
    for (let i = 0; i < 7; i++) {
      const ix = x + 18 + i * 42, len = 34 + rnd(i, 3) * 40;
      const big = i === 3 && !s.icicleTaken;
      poly(ctx, [[ix, y + 2], [ix + (big ? 26 : 16), y + 2], [ix + (big ? 13 : 8), y + 2 + (big ? 86 : len)]],
           big ? 'rgba(190,235,255,0.98)' : 'rgba(205,235,255,0.85)');
      if (big) {
        ctx.strokeStyle = '#7fd4ff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(ix + 13, y + 46, 30 + Math.sin(t / 300) * 3, 0, Math.PI * 2); ctx.stroke();
      }
    }
    if (!s.icicleTaken) labelPill(ctx, x + w / 2, 60, 'ICICLE — CLICK TO SNAP', '#2f6fb4');
  }
}

function drawSeasonTree(ctx, s, cx, baseY, p, t) {
  ctx.strokeStyle = '#4a3220'; ctx.lineCap = 'round';
  ctx.lineWidth = 20;
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx - 8, baseY - 90, cx + 4, baseY - 150); ctx.stroke();
  ctx.lineWidth = 11;
  for (const [dx, dy] of [[-72, -205], [66, -215], [-30, -245], [38, -252], [0, -275]]) {
    ctx.beginPath(); ctx.moveTo(cx + 4, baseY - 140);
    ctx.quadraticCurveTo(cx + dx * 0.5, baseY - 185, cx + dx, baseY + dy + 55); ctx.stroke();
  }
  if (s.season === 'winter') {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5;
    for (const [dx, dy] of [[-72, -150], [66, -160], [-30, -190], [38, -197], [0, -220]]) {
      ctx.beginPath(); ctx.moveTo(cx + dx - 22, baseY + dy); ctx.lineTo(cx + dx + 22, baseY + dy - 6); ctx.stroke();
    }
    return;
  }
  // canopy blobs
  for (let i = 0; i < 26; i++) {
    const a = rnd(i, 7) * Math.PI * 2, rad = 26 + rnd(i, 8) * 82;
    const bx = cx + Math.cos(a) * rad * 1.15, by = baseY - 225 + Math.sin(a) * rad * 0.72;
    ctx.fillStyle = i % 3 ? p.tree : p.treeB;
    ctx.globalAlpha = 0.92;
    ctx.beginPath(); ctx.arc(bx, by, 24 + rnd(i, 9) * 26, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (s.season === 'autumn') { // a few apples still hanging
    ctx.fillStyle = '#e63946';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(cx - 90 + rnd(i, 11) * 180, baseY - 260 + rnd(i, 12) * 110, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawFrostCode(ctx, x, y, w, h, t) {
  // frost creeping from the corners
  for (let i = 0; i < 40; i++) {
    const fx = x + rnd(i, 21) * w, fy = y + rnd(i, 22) * h;
    const edge = Math.min(fx - x, x + w - fx, fy - y, y + h - fy);
    if (edge > 74) continue;
    ctx.fillStyle = `rgba(240,250,255,${0.75 - edge / 110})`;
    ctx.beginPath(); ctx.arc(fx, fy, 16 + rnd(i, 23) * 30, 0, Math.PI * 2); ctx.fill();
  }
  const glow = 0.75 + Math.sin(t / 420) * 0.25;
  ctx.save();
  ctx.shadowColor = `rgba(140,220,255,${glow})`; ctx.shadowBlur = 26;
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 118px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('8 3', x + w / 2, y + 118);
  ctx.fillText('1 9', x + w / 2, y + 238);
  ctx.restore();
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillStyle = '#dff3ff';
  ctx.textAlign = 'center';
  ctx.fillText('❄ FROST CODE ❄', x + w / 2, y + h - 26);
}

function drawChart(ctx, s, p) {
  const { x, y, w, h } = REGION.chart;
  poly(ctx, [[x, y + 14], [x + w, y], [x + w, y + h - 14], [x, y + h]], '#fff8e6');
  ctx.strokeStyle = '#7a5a2e'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y + 14); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h - 14); ctx.lineTo(x, y + h); ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = '#5d3d1e'; ctx.textAlign = 'center';
  ctx.font = '900 25px system-ui, sans-serif';
  ctx.fillText('PLANTING', x + w / 2, y + 42);
  ctx.fillText('CHART', x + w / 2, y + 70);
  const rows = [
    ['🌱', 'PLANT·SPRING', '#2e9e4f'],
    ['💧', 'WATER·SUMMER', '#1f7fc4'],
    ['🌼', 'KEY-FLOWER', '#d99400'],
    ['🔓', '→ VINE LOCK', '#8e3b1f'],
  ];
  ctx.font = '800 18px system-ui, sans-serif';
  rows.forEach(([icon, text, col], i) => {
    const ry = y + 104 + i * 30;
    ctx.textAlign = 'left'; ctx.fillStyle = '#333';
    ctx.fillText(icon, x + 14, ry);
    ctx.fillStyle = col;
    ctx.fillText(text, x + 44, ry);
  });
  ctx.textAlign = 'center';
}

function drawTallyBoard(ctx, s, p) {
  const { x, y, w, h } = REGION.tally;
  ctx.fillStyle = '#6e4a24'; rr(ctx, x - 8, y - 8, w + 16, h + 16, 10); ctx.fill();
  ctx.fillStyle = '#274435'; rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.textAlign = 'center';
  if (s.season === 'autumn') {
    ctx.fillStyle = '#ffe9b8'; ctx.font = '900 23px system-ui, sans-serif';
    ctx.fillText('HARVEST', x + w / 2, y + 34);
    ctx.fillText('TALLY', x + w / 2, y + 60);
    const rows = [['🍎', '× 4'], ['🎃', '× 7'], ['🌾', '× 2']];
    ctx.font = '900 34px system-ui, sans-serif';
    rows.forEach(([icon, n], i) => {
      const ry = y + 102 + i * 42;
      ctx.textAlign = 'left'; ctx.fillText(icon, x + 22, ry);
      ctx.fillStyle = '#ffffff'; ctx.fillText(n, x + 78, ry);
      ctx.fillStyle = '#ffe9b8';
    });
    ctx.textAlign = 'center';
  } else {
    // covered: vines / glare / frost hide the chalk until autumn
    for (let i = 0; i < 16; i++) {
      const vx = x + 12 + rnd(i, 31) * (w - 24), vy = y + 14 + rnd(i, 32) * (h - 60);
      ctx.fillStyle = s.season === 'winter' ? 'rgba(230,244,255,0.9)'
        : s.season === 'spring' ? (i % 3 ? '#3f9e4d' : '#ff9ec7') : '#57c46a';
      ctx.beginPath(); ctx.arc(vx, vy, 13 + rnd(i, 33) * 15, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(20,30,20,0.82)';
    rr(ctx, x + 8, y + h - 52, w - 16, 42, 8); ctx.fill();
    ctx.fillStyle = '#ffe9b8'; ctx.font = '800 19px system-ui, sans-serif';
    ctx.fillText('READABLE IN', x + w / 2, y + h - 36);
    ctx.fillText('🍂 AUTUMN', x + w / 2, y + h - 15);
  }
}

function drawCrates(ctx, s, p) {
  // harvest crates under the chart, left back corner
  const crate = (x, y, w, h, fill) => {
    ctx.fillStyle = '#8a5f33'; rr(ctx, x, y, w, h, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(60,38,16,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
    ctx.fillStyle = fill;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(x + 16 + i * (w - 32) / 3, y + 2, 13, 0, Math.PI * 2); ctx.fill();
    }
  };
  crate(266, 398, 92, 66, '#e63946');
  crate(266, 332, 92, 60, '#f28c28');
  // potted plant by the window, seasonal
  ctx.fillStyle = '#b4552d';
  poly(ctx, [[300, 472], [348, 472], [340, 428], [308, 428]], '#b4552d');
  const leaf = s.season === 'winter' ? '#9db8a4' : s.season === 'autumn' ? '#d97b2e' : '#2e9e4f';
  ctx.strokeStyle = leaf; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const dx of [-26, -10, 6, 24]) {
    ctx.beginPath(); ctx.moveTo(324, 430);
    ctx.quadraticCurveTo(324 + dx, 396, 324 + dx * 1.5, 378 + Math.abs(dx)); ctx.stroke();
  }
}

function drawSafe(ctx, s, t, p) {
  const { x, y, w, h } = REGION.safe;
  const shake = s.shakeWhat === 'safe' && performance.now() < s.shakeUntil
    ? Math.sin(performance.now() / 28) * 5 : 0;
  ctx.save(); ctx.translate(shake, 0);
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#c9973f'); g.addColorStop(0.5, '#a87c2a'); g.addColorStop(1, '#7d5a1c');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#5d4212'; ctx.lineWidth = 5; ctx.stroke();
  // rivets
  ctx.fillStyle = '#5d4212';
  for (const [rx, ry] of [[x + 16, y + 16], [x + w - 16, y + 16], [x + 16, y + h - 16], [x + w - 16, y + h - 16]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 6, 0, Math.PI * 2); ctx.fill();
  }
  if (s.safeOpen) {
    ctx.fillStyle = '#241806'; rr(ctx, x + 22, y + 22, w - 70, h - 44, 10); ctx.fill();
    if (!s.seedTaken) {
      const pulse = 1 + Math.sin(t / 260) * 0.12;
      ctx.save(); ctx.translate(x + 78, y + h / 2); ctx.scale(pulse, pulse);
      const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, 52);
      sg.addColorStop(0, 'rgba(255,220,90,0.95)'); sg.addColorStop(1, 'rgba(255,220,90,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffcf3e';
      ctx.beginPath(); ctx.ellipse(0, 0, 17, 26, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b97e10'; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
    }
    // door swung to the right, its three dials still showing the code
    poly(ctx, [[x + w - 48, y + 14], [x + w + 40, y + 36], [x + w + 40, y + h - 22], [x + w - 48, y + h - 14]], '#8a6420');
    s.dials.forEach((d, i) => {
      const cx = x + w - 6, cy = y + 52 + i * 46;
      ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2);
      ctx.fillStyle = '#2b1c08'; ctx.fill();
      ctx.strokeStyle = '#e8c877'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#ffe9b8'; ctx.font = '900 24px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(d), cx, cy + 1);
    });
  } else {
    // three dial windows
    s.dials.forEach((d, i) => {
      const cx = x + 42 + i * 52, cy = y + 62;
      ctx.beginPath(); ctx.arc(cx, cy, 25, 0, Math.PI * 2);
      ctx.fillStyle = '#2b1c08'; ctx.fill();
      ctx.strokeStyle = i === s.dialFocus ? '#ffd23e' : '#e8c877'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#ffe9b8'; ctx.font = '900 34px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(d), cx, cy + 2);
    });
    // handle wheel
    ctx.strokeStyle = '#5d4212'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 128, 27, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3 + 0.5;
      ctx.beginPath(); ctx.moveTo(x + w / 2, y + 128);
      ctx.lineTo(x + w / 2 + Math.cos(a) * 27, y + 128 + Math.sin(a) * 27); ctx.stroke();
    }
  }
  ctx.restore();
  badge(ctx, x + 6, y - 4, 1, '#a87c2a');
  labelPill(ctx, x + w / 2, y + h + 6, s.safeOpen ? '1 · DIAL SAFE — OPEN ✓' : '1 · DIAL SAFE', '#a87c2a');
}

function drawDoor(ctx, s, t, p) {
  const open = s.doorOpen; // 0..1
  // doorway glow behind an opening door
  if (open > 0.02) {
    const g = ctx.createLinearGradient(0, 76, 0, 590);
    g.addColorStop(0, '#7fd4ff'); g.addColorStop(0.55, '#fff3b0'); g.addColorStop(1, '#7ecb6f');
    poly(ctx, [[1062, 96], [1238, 76], [1238, 590], [1062, 502]], g);
    ctx.fillStyle = '#ffe14d';
    ctx.beginPath(); ctx.arc(1185, 165, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#58b368';
    ctx.beginPath(); ctx.ellipse(1150, 590, 130, 90, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8d9a8';
    poly(ctx, [[1128, 590], [1172, 590], [1158, 430], [1142, 430]], '#e8d9a8');
  }
  // door slab, skewing open around its left edge
  const squeeze = 1 - open * 0.82;
  const dx = (px) => 1062 + (px - 1062) * squeeze;
  const g = ctx.createLinearGradient(1062, 0, 1238, 0);
  g.addColorStop(0, '#7a4a22'); g.addColorStop(1, '#5d3717');
  poly(ctx, [[dx(1062), 96], [dx(1238), 76 + open * 30], [dx(1238), 590 - open * 40], [dx(1062), 502]], g);
  ctx.strokeStyle = 'rgba(40,22,8,0.8)'; ctx.lineWidth = 4;
  for (let i = 1; i < 4; i++) {
    const px = 1062 + i * 44;
    ctx.beginPath(); ctx.moveTo(dx(px), 96 - i * 5); ctx.lineTo(dx(px), 502 + i * 22); ctx.stroke();
  }
  if (open < 0.5) {
    drawKeypadOnDoor(ctx, s, t);
    if (!s.vineOpen) drawVineLock(ctx, s, t);
    else drawLooseVines(ctx);
  }
  if (!s.escaped) badge(ctx, 1066, 92, 2, '#1f7fc4');
  if (s.escaped) labelPill(ctx, 1118, 562, 'DOOR OPEN — ESCAPED! ✓', '#2e9e4f');
}

function drawKeypadOnDoor(ctx, s, t) {
  const { x, y, w, h } = REGION.keypad;
  const shake = s.shakeWhat === 'keypad' && performance.now() < s.shakeUntil
    ? Math.sin(performance.now() / 26) * 5 : 0;
  ctx.save(); ctx.translate(shake, 0);
  ctx.fillStyle = '#22262e'; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = s.keypadOpen ? '#37d67a' : '#8fa3b8'; ctx.lineWidth = 4; ctx.stroke();
  // display
  ctx.fillStyle = s.keypadOpen ? '#123d24' : '#0d2b1a';
  rr(ctx, x + 10, y + 10, w - 20, 34, 6); ctx.fill();
  ctx.fillStyle = '#5dff9d'; ctx.font = '900 26px monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(s.keypadOpen ? 'OPEN' : (s.keypadEntry.padEnd(4, '·')), x + w / 2, y + 28);
  // keys
  ctx.font = '800 19px system-ui, sans-serif';
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  keys.forEach((k, i) => {
    const kx = x + 10 + (i % 3) * 27, ky = y + 54 + Math.floor(i / 3) * 24;
    ctx.fillStyle = k === '⏎' ? '#1f7fc4' : '#3a4250';
    rr(ctx, kx, ky, 23, 20, 4); ctx.fill();
    ctx.fillStyle = '#eaf2ff';
    ctx.fillText(k, kx + 11, ky + 11);
  });
  ctx.restore();
  labelPill(ctx, x + w / 2, y - 40, s.keypadOpen ? '2 · KEYPAD ✓' : '2 · KEYPAD DOOR', '#1f7fc4');
}

function drawVineLock(ctx, s, t) {
  const cx = 1156, cy = 412;
  ctx.strokeStyle = '#2e7d3b'; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    ctx.lineWidth = 9 - i;
    ctx.beginPath();
    ctx.moveTo(1070, 356 + i * 30);
    ctx.bezierCurveTo(1110, 330 + i * 42, 1200, 470 - i * 26, 1236, 372 + i * 34);
    ctx.stroke();
  }
  // leaves
  for (let i = 0; i < 18; i++) {
    const lx = 1082 + rnd(i, 41) * 146, ly = 348 + rnd(i, 42) * 130;
    ctx.fillStyle = i % 3 ? '#3f9e4d' : '#57c46a';
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(rnd(i, 43) * 3);
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // the flower-shaped lock itself
  const pulse = 1 + Math.sin(t / 340) * 0.05;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(pulse, pulse);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    ctx.fillStyle = '#e75480';
    ctx.save(); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0, -34, 17, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2);
  ctx.fillStyle = '#ffcf3e'; ctx.fill();
  ctx.strokeStyle = '#b97e10'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#5d3d1e';
  ctx.beginPath(); ctx.arc(0, -6, 8, 0, Math.PI * 2); ctx.fill();
  poly(ctx, [[-6, -2], [6, -2], [9, 18], [-9, 18]], '#5d3d1e');
  ctx.restore();
  badge(ctx, 1096, 356, 3, '#e75480');
  labelPill(ctx, cx, 492, '3 · VINE LOCK', '#e75480');
}

function drawLooseVines(ctx) {
  ctx.strokeStyle = '#2e7d3b'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const x0 of [1085, 1225]) {
    ctx.beginPath(); ctx.moveTo(x0, 340);
    ctx.quadraticCurveTo(x0 + (x0 < 1150 ? -16 : 16), 430, x0, 505); ctx.stroke();
  }
}

function drawTableAndPot(ctx, s, t, p) {
  // table
  poly(ctx, [[462, 500], [858, 500], [884, 528], [436, 528]], '#7a4f28');
  ctx.fillStyle = '#5d3d1e';
  ctx.fillRect(472, 528, 20, 76); ctx.fillRect(828, 528, 20, 76);
  // watering can waiting on the table
  if (!s.canTaken) drawWateringCan(ctx, 535, 472, 1);
  // books + a mug, lived-in table dressing
  ctx.fillStyle = '#8e3b1f'; rr(ctx, 742, 466, 66, 14, 3); ctx.fill();
  ctx.fillStyle = '#1f7fc4'; rr(ctx, 750, 452, 52, 14, 3); ctx.fill();
  ctx.fillStyle = '#e75480'; rr(ctx, 757, 439, 40, 13, 3); ctx.fill();
  ctx.fillStyle = '#fff3da'; rr(ctx, 492, 472, 30, 28, 5); ctx.fill();
  ctx.strokeStyle = '#c9b48c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(528, 486, 10, -1.2, 1.2); ctx.stroke();
  // the pot, centre stage
  const cx = 662;
  if (s.bloomed && !s.flowerTaken) drawKeyFlower(ctx, cx, 408, t, 1.15);
  else if (s.sprouted && !s.bloomed) {
    ctx.strokeStyle = '#2e9e4f'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, 452); ctx.quadraticCurveTo(cx + 4, 414, cx, 392); ctx.stroke();
    ctx.fillStyle = '#3f9e4d';
    for (const dir of [-1, 1]) {
      ctx.save(); ctx.translate(cx, 398); ctx.rotate(dir * 0.7);
      ctx.beginPath(); ctx.ellipse(dir * 24, 0, 27, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#ffcf3e';
    ctx.beginPath(); ctx.arc(cx, 386, 11, 0, Math.PI * 2); ctx.fill();
  }
  poly(ctx, [[cx - 62, 452], [cx + 62, 452], [cx + 46, 512], [cx - 46, 512]], '#b4552d');
  ctx.fillStyle = '#8e3f1f'; rr(ctx, cx - 70, 438, 140, 24, 8); ctx.fill();
  ctx.fillStyle = '#4a3220'; rr(ctx, cx - 62, 440, 124, 12, 6); ctx.fill();
  labelPill(ctx, cx, 518, s.bloomed && !s.flowerTaken ? 'KEY-FLOWER — PICK IT!' : 'SUN-FLOWER POT', '#b4552d');
}

export function drawKeyFlower(ctx, cx, cy, t, scale = 1) {
  const sway = Math.sin(t / 600) * 0.05;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(sway); ctx.scale(scale, scale);
  ctx.strokeStyle = '#2e7d3b'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 52); ctx.quadraticCurveTo(6, 20, 0, -6); ctx.stroke();
  // key teeth on the stem — it IS a key
  ctx.fillStyle = '#d99400';
  ctx.fillRect(2, 30, 20, 9); ctx.fillRect(2, 44, 14, 9);
  for (let i = 0; i < 8; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 4);
    const g = ctx.createLinearGradient(0, 0, 0, -58);
    g.addColorStop(0, '#ffb703'); g.addColorStop(1, '#ffe14d');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, -38, 18, 32, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, -6, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#e75480'; ctx.fill();
  ctx.strokeStyle = '#b23a5e'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(-7, -13, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawWateringCan(ctx, cx, cy, scale = 1, full = false) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  ctx.fillStyle = '#1f7fc4';
  rr(ctx, -30, -18, 58, 44, 9); ctx.fill();
  ctx.strokeStyle = '#155a8a'; ctx.lineWidth = 4; ctx.stroke();
  // spout + rose
  poly(ctx, [[-28, -6], [-58, -30], [-50, -40], [-24, -20]], '#1f7fc4');
  ctx.beginPath(); ctx.arc(-56, -38, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#155a8a'; ctx.fill();
  // handle
  ctx.strokeStyle = '#155a8a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(30, 2, 20, -1.2, 1.2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16, -18); ctx.quadraticCurveTo(0, -42, 22, -18); ctx.stroke();
  if (full) {
    ctx.fillStyle = '#7fd4ff';
    rr(ctx, -24, -12, 46, 12, 5); ctx.fill();
  }
  ctx.restore();
}

function drawSeasonParticles(ctx, s, t, p) {
  const kinds = {
    spring: ['#ffb7d5', '#ffd7e8', 26, 7],
    summer: ['#ffe98a', '#fff6c9', 22, 4],
    autumn: ['#e86a2a', '#d94f26', 30, 9],
    winter: ['#ffffff', '#dff0ff', 42, 5],
  }[s.season];
  for (let i = 0; i < kinds[2]; i++) {
    const speed = 0.012 + rnd(i, 51) * 0.02;
    const px = (rnd(i, 52) * 1280 + Math.sin(t / 900 + i) * 26 + 1280) % 1280;
    const py = TOP_BAR + ((rnd(i, 53) * 560 + t * speed) % 554);
    ctx.fillStyle = i % 2 ? kinds[0] : kinds[1];
    ctx.globalAlpha = 0.75;
    ctx.save(); ctx.translate(px, py); ctx.rotate(t / 700 + i);
    ctx.beginPath(); ctx.ellipse(0, 0, kinds[3], kinds[3] * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

export function drawTopBar(ctx, s, clockText, hintReady) {
  ctx.fillStyle = '#2b1c10'; ctx.fillRect(0, 0, W, TOP_BAR);
  ctx.fillStyle = '#ffd23e';
  ctx.font = '900 31px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('🌸☀️🍂❄️ FOUR SEASONS IN ONE ROOM', 18, TOP_BAR / 2 + 1);
  // lock pips + clock + clicks, right side
  const labels = ['SAFE', 'DOOR', 'VINE'];
  const done = [s.safeOpen, s.keypadOpen, s.vineOpen];
  labels.forEach((lb, i) => {
    const cx = 872 + i * 64;
    ctx.beginPath(); ctx.arc(cx, 22, 13, 0, Math.PI * 2);
    ctx.fillStyle = done[i] ? '#37d67a' : '#57452c'; ctx.fill();
    ctx.strokeStyle = '#e8d9bd'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = done[i] ? '#0d2b1a' : '#e8d9bd';
    ctx.font = '900 15px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(done[i] ? '✓' : String(i + 1), cx, 23);
    ctx.fillStyle = '#c9b48c'; ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillText(lb, cx, 46);
  });
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff7e8'; ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText(`⏱ ${clockText}   🖱 ${s.clicks}`, 1264, 22);
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillStyle = hintReady ? '#ffd23e' : '#8a7757';
  ctx.fillText(hintReady ? '💡 HINT READY — press H' : 'R restart · M mute · H hint', 1264, 46);
  ctx.textAlign = 'left';
}

export function drawEscapeBanner(ctx, s, clockText) {
  if (!s.escaped) return;
  ctx.fillStyle = 'rgba(20,60,30,0.92)';
  rr(ctx, 340, 68, 600, 54, 27); ctx.fill();
  ctx.strokeStyle = '#37d67a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#eafff0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillText(`🎉 ESCAPED in ${clockText} · ${s.clicks} clicks · press R`, 640, 96);
}
