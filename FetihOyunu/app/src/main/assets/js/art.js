/* ==========================================================
   FETİH — Mürekkep çizim kitaplığı
   Asker, at, makine, ceset, ağaç, çadır, kule, sur ve tarla çizimleri.
   ========================================================== */
'use strict';

const FS = 0.56, GRAV = 620;
const INK = '#2b2018';
const HAT_ALIAS = { sarik: 'akSarik', kalpak: 'siyahKalpak', sarikH: 'hintSarik', tolga: 'sorguc', hasir: 'uzakDogu', tuy: 'maya', kurk: 'kazak' };
const WALL_LV = {
  1: { name: 'Çit', cost: 2, hp: 4, men: false, icon: '🚧' },
  2: { name: 'Ahşap Sur', cost: 6, hp: 10, men: true, icon: '🪵' },
  3: { name: 'Taş Sur', cost: 15, hp: 25, men: true, icon: '🧱' }
};
const TOWER_COST = 180, TOWER_MEN = 2;
function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hashStr(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function segLen(w) { return Math.hypot(w.x2 - w.x1, w.y2 - w.y1); }
function distToSeg(px, py, w) {
  const dx = w.x2 - w.x1, dy = w.y2 - w.y1, L2 = dx * dx + dy * dy || 1;
  const t = clamp(((px - w.x1) * dx + (py - w.y1) * dy) / L2, 0, 1);
  return Math.hypot(px - (w.x1 + dx * t), py - (w.y1 + dy * t));
}
function segCross(ax, ay, bx, by, w) {
  const d = (bx - ax) * (w.y2 - w.y1) - (by - ay) * (w.x2 - w.x1);
  if (Math.abs(d) < 1e-9) return false;
  const u = ((w.x1 - ax) * (w.y2 - w.y1) - (w.y1 - ay) * (w.x2 - w.x1)) / d;
  const v = ((w.x1 - ax) * (by - ay) - (w.y1 - ay) * (bx - ax)) / d;
  return u >= 0 && u <= 1 && v >= 0 && v <= 1;
}

const Art = {
  t: 0, flagColor: '#c0392b',
  hill(x, hx, hy, r) {
    x.strokeStyle = 'rgba(43,32,24,0.75)'; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(hx - r, hy); x.bezierCurveTo(hx - r * 0.6, hy - r * 0.55, hx + r * 0.4, hy - r * 0.6, hx + r, hy); x.stroke();
    x.lineWidth = 0.8; x.strokeStyle = 'rgba(43,32,24,0.4)';
    for (let i = 0; i < r / 6; i++) { const t = rand(0.45, 0.95), px = hx - r + 2 * r * t, py = hy - Math.sin(t * Math.PI) * r * 0.42; x.beginPath(); x.moveTo(px, py + 3); x.lineTo(px + 4, py + 12); x.stroke(); }
  },
  pine(x, px, py, s) {
    x.fillStyle = 'rgba(0,0,0,0.12)'; x.beginPath(); x.ellipse(px + 3, py + 1, s * 0.4, s * 0.12, 0, 0, 7); x.fill();
    x.strokeStyle = INK; x.lineWidth = 1; x.fillStyle = '#9aa58a';
    x.beginPath(); x.moveTo(px, py - s * 1.6); x.lineTo(px - s * 0.42, py - s * 0.2); x.lineTo(px + s * 0.42, py - s * 0.2); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); for (let i = 1; i < 5; i++) { const yy = py - s * 1.6 + i * s * 0.3; x.moveTo(px - i * 0.09 * s, yy); x.lineTo(px - i * 0.11 * s - 3, yy + 3); x.moveTo(px + i * 0.09 * s, yy); x.lineTo(px + i * 0.11 * s + 3, yy + 3); } x.stroke();
    x.beginPath(); x.moveTo(px, py - s * 0.2); x.lineTo(px, py); x.stroke();
  },
  // İklime göre ağaçlar: 0 yapraklı, 1 çam, 2 palmiye, 3 akasya, 4 ölü ağaç, 5 karlı çam, 6 cangıl ağacı, 7 söğüt
  treeT(x, r) {
    const t = r.tt || 0, px = r.x, py = r.y, s = r.s;
    if (t === 1) return this.pine(x, px, py, s);
    if (t === 0) return this.tree(x, px, py, s * 0.8);
    x.fillStyle = 'rgba(0,0,0,0.12)'; x.beginPath(); x.ellipse(px + 3, py + 1, s * 0.6, s * 0.17, 0, 0, 7); x.fill();
    x.strokeStyle = INK; x.lineWidth = 1.1;
    if (t === 2) {
      const lean = ((r.id || 0) % 5 - 2) * 0.08 * s;
      x.strokeStyle = INK; x.lineWidth = 2.6; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + lean, py - s * 0.9, px + lean * 2, py - s * 1.7); x.stroke();
      x.strokeStyle = '#9b7a52'; x.lineWidth = 1.4; x.stroke();
      const tx = px + lean * 2, ty = py - s * 1.7; x.fillStyle = '#6f9a4a'; x.strokeStyle = INK; x.lineWidth = 0.9;
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.62; x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(tx + Math.cos(a) * s * 0.6, ty + Math.sin(a) * s * 0.5 - s * 0.15, tx + Math.cos(a) * s * 0.95, ty + Math.sin(a) * s * 0.35 + s * 0.25); x.quadraticCurveTo(tx + Math.cos(a) * s * 0.5, ty + Math.sin(a) * s * 0.3, tx, ty); x.fill(); x.stroke(); }
      x.fillStyle = '#7a5233'; x.beginPath(); x.arc(tx - 2, ty + 3, 2, 0, 7); x.arc(tx + 2, ty + 3, 2, 0, 7); x.fill();
    } else if (t === 3) {
      x.lineWidth = 1.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - s * 0.8); x.lineTo(px - s * 0.4, py - s * 1.2); x.moveTo(px, py - s * 0.8); x.lineTo(px + s * 0.45, py - s * 1.25); x.stroke();
      x.fillStyle = '#a3a35a'; x.lineWidth = 1; x.beginPath(); x.ellipse(px, py - s * 1.32, s * 0.95, s * 0.22, 0, 0, 7); x.fill(); x.stroke();
    } else if (t === 4) {
      x.strokeStyle = '#3a2e26'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 1, py - s * 1.2); x.moveTo(px + 0.5, py - s * 0.6); x.lineTo(px - s * 0.45, py - s * 1.0); x.lineTo(px - s * 0.55, py - s * 1.25); x.moveTo(px + 1, py - s * 0.85); x.lineTo(px + s * 0.4, py - s * 1.15); x.moveTo(px + 1, py - s * 1.2); x.lineTo(px + s * 0.2, py - s * 1.45); x.stroke();
    } else if (t === 5) {
      this.pine(x, px, py, s);
      x.fillStyle = '#f7f5ef'; x.strokeStyle = INK; x.lineWidth = 0.8; x.beginPath(); x.moveTo(px, py - s * 1.6); x.lineTo(px - s * 0.2, py - s * 1.05); x.lineTo(px - s * 0.05, py - s * 1.15); x.lineTo(px + s * 0.18, py - s * 1.02); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.ellipse(px - s * 0.25, py - s * 0.6, s * 0.14, s * 0.05, 0, 0, 7); x.ellipse(px + s * 0.25, py - s * 0.45, s * 0.14, s * 0.05, 0, 0, 7); x.fill();
    } else if (t === 6) {
      x.lineWidth = 1.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - s * 1.1); x.stroke();
      x.fillStyle = '#4f7a3a';
      for (const [ox, oy, rr] of [[0, -1.55, 0.6], [-0.55, -1.2, 0.5], [0.55, -1.2, 0.5], [-0.3, -1.85, 0.4], [0.35, -1.8, 0.42]]) { x.beginPath(); x.arc(px + ox * s, py + oy * s, rr * s, 0, 7); x.fill(); x.stroke(); }
      x.strokeStyle = '#3f6a2a'; x.lineWidth = 1; x.beginPath(); x.moveTo(px - s * 0.5, py - s * 1.1); x.quadraticCurveTo(px - s * 0.55, py - s * 0.6, px - s * 0.45, py - s * 0.3); x.stroke();
    } else if (t === 7) {
      x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - s * 1.0); x.stroke();
      x.fillStyle = '#8fa070'; x.beginPath(); x.ellipse(px, py - s * 1.2, s * 0.75, s * 0.42, 0, 0, 7); x.fill(); x.stroke();
      x.strokeStyle = '#6f8050'; x.lineWidth = 1; x.beginPath(); for (let i = -3; i <= 3; i++) { x.moveTo(px + i * s * 0.2, py - s * 1.0); x.quadraticCurveTo(px + i * s * 0.24, py - s * 0.7, px + i * s * 0.26, py - s * 0.45); } x.stroke();
    }
  },
  tree(x, px, py, s) {
    x.fillStyle = 'rgba(0,0,0,0.12)'; x.beginPath(); x.ellipse(px + 3, py + 1, s * 0.7, s * 0.2, 0, 0, 7); x.fill();
    x.strokeStyle = INK; x.lineWidth = 1.1; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - s * 0.8); x.stroke();
    x.fillStyle = '#b5b28c';
    for (const [ox, oy, r] of [[0, -1.3, 0.62], [-0.45, -0.95, 0.48], [0.45, -0.95, 0.48]]) { x.beginPath(); x.arc(px + ox * s, py + oy * s, r * s, 0, 7); x.fill(); x.stroke(); }
  },
  drawCrew(x, f, front) {
    const spots = f.type === 'sahi' ? [[-80, -6, 0], [-52, 14, 1], [-20, 18, 1], [30, 16, 1]] : f.type === 'cannon' ? [[-58, -6, 0], [-34, 14, 1], [22, 16, 1]] : [[-60, -8, 0], [52, -6, 0], [-14, 18, 1]];
    spots.forEach(([cx, cy, fr], i) => {
      if (fr !== front) return;
      const busy = f.atkT > 0 || ((this.t * 1.3 + i) % 3) < 1;
      const c = { id: f.id + i, type: 'inf', team: f.team, dir: f.dir, color: f.color, hat: f.hat || 'yok', armorTier: 0, stuck: [], ph: busy ? this.t * 6 + i : 0.4, atkT: busy ? 0.15 : 0 };
      x.save(); x.translate(cx * (f.dir || 1), cy); this.drawBody(x, c); x.restore();
    });
  },
  stuckArrow(x, px, py, s) {
    const ang = s.a, dx = s.tx * Math.cos(ang), dy = -Math.sin(ang);
    x.strokeStyle = INK; x.lineWidth = 1.3;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + dx * 13, py + dy * 13); x.stroke();
    const ex = px + dx * 13, ey = py + dy * 13;
    x.lineWidth = 1;
    x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex + dx * 3 - dy * 3, ey + dy * 3 + dx * 3); x.moveTo(ex, ey); x.lineTo(ex + dx * 3 + dy * 3, ey + dy * 3 - dx * 3); x.stroke();
  },
  drawArrows(x, f, neckY, headY, which) {
    if (!f.stuck || !f.stuck.length) return;
    for (const s of f.stuck) {
      const part = s.p || (s.h ? 'head' : 'body');
      if (part === 'head') { if (which !== 'body' && which !== 'torso') this.stuckArrow(x, 2 + s.o * 3, headY - 1 + s.o * 2, s); continue; }
      if (which === 'head') continue;
      if (part === 'body') this.stuckArrow(x, 0.6, neckY + 6 + (s.o + 1) * 5, s);
      else if (part === 'arm') this.stuckArrow(x, 5 + s.o * 2, neckY + 8, s);
      else if (which !== 'torso') this.stuckArrow(x, 2 + s.o * 3, -8 + s.o * 2, s);
    }
  },
  drawBody(x, f) {
    const swing = f.atkT > 0 ? Math.sin((0.3 - f.atkT) / 0.3 * Math.PI) : 0;
    const walk = Math.sin(f.ph || 0);
    x.save(); x.scale(f.dir || 1, 1);
    x.lineCap = 'round'; x.lineJoin = 'round';
    let hipY = -20;
    if (f.type === 'cav') { this.drawHorse(x, f); hipY = -34; }
    if (f.type === 'elephant') { this.drawElephant(x, f); x.restore(); return; }
    const cmd = f.isCmd;
    if (cmd) x.scale(1.15, 1.15);
    if (cmd) {
      const cape = f.outfit ? f.outfit.cape : f.color;
      if (cape && cape !== 'none') { x.fillStyle = cape; x.strokeStyle = INK; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-1, hipY - 17); x.quadraticCurveTo(-12 - walk * 2, hipY - 4, -13, hipY + 8); x.lineTo(-4, hipY + 4); x.closePath(); x.fill(); x.stroke(); }
    }
    x.strokeStyle = INK; x.lineWidth = 2.6;
    if (f.type === 'cleric') { x.fillStyle = f.robe; x.beginPath(); x.moveTo(-2, hipY - 16); x.lineTo(-9, 0); x.lineTo(9, 0); x.lineTo(2, hipY - 16); x.closePath(); x.fill(); x.lineWidth = 1.5; x.stroke(); x.lineWidth = 2.6; }
    else if (f.type !== 'cav' && f.legHurt) { const w2 = Math.abs(walk) * 4; x.beginPath(); x.moveTo(0, hipY); x.lineTo(w2, 0); x.moveTo(0, hipY); x.lineTo(-3, -6); x.lineTo(-4, 0); x.stroke(); }
    else if (f.type !== 'cav') { const air = f.acro && f.acro.k === 'jump'; x.beginPath(); x.moveTo(0, hipY); x.lineTo(air ? 8 : walk * 7, air ? -6 : 0); x.moveTo(0, hipY); x.lineTo(air ? -7 : -walk * 7, air ? -4 : 0); x.stroke(); }
    else { x.beginPath(); x.moveTo(0, hipY); x.lineTo(5, hipY + 10); x.stroke(); }
    const neckY = hipY - 18;
    const robe = cmd && f.outfit && f.outfit.robe && f.outfit.robe !== 'yok' ? OUTFIT.robe.find(r => r.id === f.outfit.robe) : null;
    if (robe) {
      // Kral kaftanı: omuzdan dize uzun, kenarı işlemeli
      x.fillStyle = robe.c1; x.strokeStyle = INK; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(-3, neckY + 2); x.lineTo(-10, hipY + 14); x.lineTo(10, hipY + 14); x.lineTo(4, neckY + 2); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = robe.c2; x.lineWidth = 1.6; x.beginPath(); x.moveTo(0.5, neckY + 3); x.lineTo(0.5, hipY + 13); x.moveTo(-10, hipY + 13); x.lineTo(10, hipY + 13); x.stroke();
      if (robe.fur) { x.fillStyle = '#f4efe2'; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.ellipse(0.5, neckY + 3, 6, 2.6, 0, 0, 7); x.fill(); x.stroke(); }
    }
    this.drawTorso(x, f, hipY, neckY, swing, walk);
    const headY = neckY - 7;
    this.drawHead(x, f, 2, headY);
    this.drawArrows(x, f, neckY, headY);
    x.restore();
  },
  drawTorso(x, f, hipY, neckY, swing, walk) {
    const cmd = f.isCmd;
    x.strokeStyle = INK; x.lineWidth = 2.6;
    x.beginPath(); x.moveTo(0, hipY); x.lineTo(1, neckY); x.stroke();
    x.strokeStyle = cmd && f.outfit ? f.outfit.body : f.color; x.lineWidth = 3.4;
    x.beginPath(); x.moveTo(0.3, hipY - 3); x.lineTo(0.9, neckY + 3); x.stroke();
    const tier = cmd && f.outfit ? ({ yok: 0, deri: 1, kaftan: 1, zincir: 2, plaka: 3 }[f.outfit.armor] || 0) : (f.armorTier || 0);
    if (tier > 0) { x.fillStyle = tier === 1 ? '#8b5e3c' : tier === 2 ? '#a7adb4' : '#d6dde3'; rrect(x, -3, neckY + 2, 8, 11, 2.5); x.fill(); x.strokeStyle = INK; x.lineWidth = 1; x.stroke(); }
    x.strokeStyle = INK; x.lineWidth = 2.4;
    const guard = f.st && f.st.k === 'guard' && !f.downed;
    const armA = guard ? -1.9 : -0.6 + swing * 2.2;
    const hx = 1 + Math.cos(armA) * 13, hy = neckY + 3 + Math.sin(armA) * 13 + 6;
    x.beginPath(); x.moveTo(1, neckY + 3); x.lineTo(hx, hy); x.stroke();
    x.beginPath(); x.moveTo(1, neckY + 3); x.lineTo(-6, neckY + 13 - walk * 2); x.stroke();
    this.drawWeapon(x, f, hx, hy, armA, swing);
    const sh = cmd && f.outfit ? f.outfit.shield : f.type === 'guard' ? 'kalkan' : (f.type === 'spear' || (f.type === 'inf' && f.id % 2) ? 'yuvarlak' : 'yok');
    if (sh !== 'yok' && !RANGED[f.type] && f.type !== 'cleric') {
      if (guard) x.translate(5, -5);
      x.fillStyle = '#efe2c4'; x.strokeStyle = INK; x.lineWidth = 1.3;
      if (sh === 'kalkan') { rrect(x, -12, neckY + 2, 8, 16, 3); x.fill(); x.stroke(); }
      else { x.beginPath(); x.arc(-7, neckY + 12, 6, 0, 7); x.fill(); x.stroke(); x.fillStyle = f.color; x.beginPath(); x.arc(-7, neckY + 12, 2.2, 0, 7); x.fill(); }
    }
  },
  drawHead(x, f, hx, headY, dead) {
    const cmd = f.isCmd || (f.cmd && true);
    const outfit = f.outfit || (f.cmd && f.cmd.outfit);
    x.fillStyle = f.burnt ? '#555' : f.skin || '#f6ecd4'; x.strokeStyle = INK; x.lineWidth = 1.8;
    x.beginPath(); x.arc(hx, headY, 6.5, 0, 7); x.fill(); x.stroke();
    if (dead) { x.lineWidth = 1.1; x.beginPath(); x.moveTo(hx + 1, headY - 2); x.lineTo(hx + 4, headY + 1); x.moveTo(hx + 4, headY - 2); x.lineTo(hx + 1, headY + 1); x.stroke(); }
    else { x.fillStyle = INK; x.beginPath(); x.arc(hx + 2.6, headY - 0.5, 1, 0, 7); x.fill(); }
    const beard = cmd && outfit ? outfit.beard : ((f.id || 0) % 3 === 0 ? 'kisa' : 'yok');
    if (beard === 'kisa') { x.fillStyle = INK; x.beginPath(); x.arc(hx + 0.5, headY + 3, 4, 0.1, Math.PI - 0.1); x.fill(); }
    else if (beard === 'uzun') { x.fillStyle = INK; x.beginPath(); x.moveTo(hx - 4, headY + 2); x.quadraticCurveTo(hx, headY + 14, hx + 5, headY + 2); x.fill(); }
    else if (beard === 'biyik') { x.lineWidth = 1.6; x.beginPath(); x.moveTo(hx - 1, headY + 2.5); x.quadraticCurveTo(hx + 3, headY + 1.5, hx + 7, headY + 4.5); x.stroke(); }
    let hat = cmd && outfit ? outfit.helmet : f.type === 'cleric' ? 'cleric' : f.hat;
    hat = HAT_ALIAS[hat] || hat;
    this.drawHelmet(x, hat, hx, headY, f.color, f.isCmd ? f : (f.cmd || f));
  },
  drawHelmet(x, hat, hx, hy, col, f) {
    if (hat === 'kavuk' || hat === 'kavukSorguc') {
      // Padişah kavuğu: büyük beyaz kavuk, altın şerit; sorguçlusunda mücevher ve tüy
      x.strokeStyle = INK; x.lineWidth = 1.2; x.fillStyle = '#f6f2e8';
      x.beginPath(); x.ellipse(hx, hy - 10, 8.5, 11, 0, 0, 7); x.fill(); x.stroke();
      x.strokeStyle = '#c9a227'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(hx - 7, hy - 4); x.lineTo(hx + 6, hy - 17); x.stroke();
      x.strokeStyle = 'rgba(43,32,24,0.4)'; x.lineWidth = 0.7; for (let i = -6; i <= 6; i += 3) { x.beginPath(); x.moveTo(hx - 8, hy - 10 + i); x.quadraticCurveTo(hx, hy - 13 + i, hx + 8, hy - 9 + i); x.stroke(); }
      if (hat === 'kavukSorguc') { x.fillStyle = '#c0281e'; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.arc(hx, hy - 12, 2.2, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#1a1a1a'; x.beginPath(); x.ellipse(hx + 1, hy - 25, 1.8, 7, 0.25, 0, 7); x.fill(); }
      return;
    }
    if (hat === 'tacMucevher' || hat === 'tacSivri' || hat === 'migferAltin') {
      x.strokeStyle = INK; x.lineWidth = 1.2; x.fillStyle = '#e8b923';
      if (hat === 'migferAltin') { x.beginPath(); x.moveTo(hx - 7, hy - 1); x.quadraticCurveTo(hx - 6.5, hy - 9, hx, hy - 17); x.quadraticCurveTo(hx + 6.5, hy - 9, hx + 7, hy - 1); x.closePath(); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,0.45)'; x.fillRect(hx - 4, hy - 9, 1.6, 6); return; }
      if (hat === 'tacSivri') { x.beginPath(); x.moveTo(hx - 6, hy - 4); x.lineTo(hx - 5, hy - 12); x.lineTo(hx - 2, hy - 9); x.lineTo(hx, hy - 19); x.lineTo(hx + 2, hy - 9); x.lineTo(hx + 5, hy - 12); x.lineTo(hx + 6, hy - 4); x.closePath(); x.fill(); x.stroke(); return; }
      x.beginPath(); x.moveTo(hx - 7, hy - 4); x.lineTo(hx - 7, hy - 13); x.lineTo(hx - 3.5, hy - 9); x.lineTo(hx, hy - 15); x.lineTo(hx + 3.5, hy - 9); x.lineTo(hx + 7, hy - 13); x.lineTo(hx + 7, hy - 4); x.closePath(); x.fill(); x.stroke();
      for (const [gx, c] of [[-4, '#c0281e'], [0, '#2a6fb0'], [4, '#2e9e6b']]) { x.fillStyle = c; x.beginPath(); x.arc(hx + gx, hy - 6.5, 1.3, 0, 7); x.fill(); }
      return;
    }
    if (hat === 'tac') {
      x.fillStyle = '#e8b923'; x.strokeStyle = INK; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(hx - 6, hy - 5); x.lineTo(hx - 6, hy - 12); x.lineTo(hx - 3, hy - 8); x.lineTo(hx, hy - 13); x.lineTo(hx + 3, hy - 8); x.lineTo(hx + 6, hy - 12); x.lineTo(hx + 6, hy - 5); x.closePath(); x.fill(); x.stroke();
      return;
    }
    if (hat === 'cleric') { x.fillStyle = f && f.robe ? f.robe : '#fff'; x.strokeStyle = INK; x.lineWidth = 1.2; x.beginPath(); x.ellipse(hx, hy - 6, 7.5, 5, 0, 0, 7); x.fill(); x.stroke(); return; }
    if (HEADGEARS[hat] && hat !== 'yok') { Hats.draw(x, hat, hx, hy, col); return; }
    if (!f || !f.isCmd) { x.fillStyle = col; x.beginPath(); x.arc(hx, hy - 2, 6.6, Math.PI * 1.05, -0.05); x.fill(); }
  },
  drawWeapon(x, f, hx, hy, armA, swing) {
    let w = { spear: 'mizrak', archer: 'yay', cleric: 'asa', pike: 'karg', guard: 'uzunMizrak', axe: 'balta', xbow: 'arbalet' }[f.type] || 'kilic';
    if (f.isCmd && f.outfit) w = f.outfit.weapon;
    if (f.tool) w = f.tool;
    x.save(); x.translate(hx, hy);
    if (w === 'yay') {
      x.rotate(-0.1); x.strokeStyle = '#5a3d22'; x.lineWidth = 2;
      x.beginPath(); x.arc(0, 0, 11, -1.3, 1.3); x.stroke();
      x.strokeStyle = INK; x.lineWidth = 0.7; x.beginPath(); x.moveTo(Math.cos(-1.3) * 11, Math.sin(-1.3) * 11); x.lineTo(swing > 0 ? -6 : 0, 0); x.lineTo(Math.cos(1.3) * 11, Math.sin(1.3) * 11); x.stroke();
    } else if (w === 'mizrak') {
      x.rotate(armA * 0.4 - 0.9); x.strokeStyle = INK; x.lineWidth = 1.8;
      x.beginPath(); x.moveTo(-14, 0); x.lineTo(30, 0); x.stroke();
      x.fillStyle = INK; x.beginPath(); x.moveTo(30, -2.5); x.lineTo(37, 0); x.lineTo(30, 2.5); x.closePath(); x.fill();
    } else if (w === 'karg' || w === 'uzunMizrak') {
      const L = w === 'karg' ? 62 : 50;
      x.rotate(armA * 0.35 - 0.75); x.strokeStyle = INK; x.lineWidth = 1.7;
      x.beginPath(); x.moveTo(-16, 0); x.lineTo(L, 0); x.stroke();
      x.fillStyle = INK; x.beginPath(); x.moveTo(L, -3); x.lineTo(L + 9, 0); x.lineTo(L, 3); x.closePath(); x.fill();
      if (w === 'karg') { x.beginPath(); x.moveTo(L - 4, -5); x.lineTo(L - 1, 0); x.lineTo(L - 4, 5); x.stroke(); }
    } else if (w === 'arbalet') {
      x.rotate(-0.25); x.strokeStyle = '#5a3d22'; x.lineWidth = 2.4;
      x.beginPath(); x.moveTo(-6, 0); x.lineTo(14, 0); x.stroke();
      x.strokeStyle = INK; x.lineWidth = 1.8; x.beginPath(); x.moveTo(12, -8); x.quadraticCurveTo(16, 0, 12, 8); x.stroke();
      x.lineWidth = 0.7; x.beginPath(); x.moveTo(12, -8); x.lineTo(swing > 0 ? 8 : 2, 0); x.lineTo(12, 8); x.stroke();
    } else if (w === 'asa') {
      x.strokeStyle = '#5a3d22'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 14); x.lineTo(0, -22); x.stroke();
    } else {
      x.rotate(armA - 1.2);
      const len = w === 'katana' ? 22 : w === 'pala' ? 17 : 15;
      x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.moveTo(-3, 0); x.lineTo(3, 0); x.stroke();
      if (w === 'balta') { x.beginPath(); x.moveTo(0, 2); x.lineTo(0, -18); x.stroke(); x.fillStyle = '#c9c9c9'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, -18); x.quadraticCurveTo(10, -16, 8, -8); x.lineTo(0, -11); x.closePath(); x.fill(); x.stroke(); }
      else if (w === 'cekic') { x.lineWidth = 1.6; x.strokeStyle = '#6b4a2b'; x.beginPath(); x.moveTo(0, 2); x.lineTo(0, -13); x.stroke(); x.fillStyle = '#7d8288'; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.rect(-4.5, -17, 9, 5); x.fill(); x.stroke(); }
      else if (w === 'gurz') { x.beginPath(); x.moveTo(0, 2); x.lineTo(0, -15); x.stroke(); x.fillStyle = '#8a8f96'; x.lineWidth = 1; x.beginPath(); x.arc(0, -18, 4.5, 0, 7); x.fill(); x.stroke(); }
      else { x.lineWidth = 1.8; x.beginPath(); x.moveTo(0, -1); if (w === 'pala') x.quadraticCurveTo(5, -len * 0.6, 1, -len); else x.lineTo(0, -len); x.stroke(); }
      if (swing > 0.3) { x.strokeStyle = 'rgba(43,32,24,0.4)'; x.lineWidth = 1.2; x.beginPath(); x.arc(0, 0, len, -2.2, -0.6); x.stroke(); }
    }
    x.restore();
  },
  drawHorse(x, f) {
    x.strokeStyle = INK; x.lineWidth = 2;
    for (const [lx, ph] of [[-11, 0], [-6, 2], [9, 1], [14, 3]]) { const s = Math.sin(f.ph + ph) * 5; x.beginPath(); x.moveTo(lx, -16); x.lineTo(lx + s, 0); x.stroke(); }
    x.fillStyle = f.camel ? '#d9b97a' : f.isCmd ? '#f1ece0' : '#c8b28c'; x.lineWidth = 1.6;
    x.beginPath(); x.ellipse(1, -21, 17, 7, 0, 0, 7); x.fill(); x.stroke();
    if (f.camel) {
      x.beginPath(); x.ellipse(-3, -28, 8, 6, 0, Math.PI, 0); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(13, -22); x.quadraticCurveTo(24, -26, 22, -40); x.lineTo(30, -40); x.lineTo(30, -36); x.lineTo(26, -35); x.quadraticCurveTo(26, -22, 17, -17); x.closePath(); x.fill(); x.stroke();
    } else { x.beginPath(); x.moveTo(14, -24); x.lineTo(21, -36); x.lineTo(28, -33); x.lineTo(23, -24); x.closePath(); x.fill(); x.stroke(); }
    if (f.isCmd) { x.fillStyle = f.color; x.beginPath(); x.moveTo(-12, -26); x.lineTo(10, -26); x.lineTo(12, -12); x.lineTo(-14, -12); x.closePath(); x.fill(); x.stroke(); x.strokeStyle = '#e8b923'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(-14, -13); x.lineTo(12, -13); x.stroke(); x.strokeStyle = INK; }
    x.lineWidth = 2; x.beginPath(); x.moveTo(-16, -22); x.quadraticCurveTo(-22, -18, -20, -10); x.stroke();
    x.fillStyle = f.color; x.fillRect(-6, -28, 12, 4);
  },
  drawElephant(x, f) {
    x.strokeStyle = INK; x.lineWidth = 2; x.fillStyle = '#bdb6a8';
    for (const lx of [-14, -4, 8, 16]) { x.fillRect(lx - 4, -16, 8, 16); x.strokeRect(lx - 4, -16, 8, 16); }
    x.beginPath(); x.ellipse(0, -30, 26, 17, 0, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.arc(24, -36, 12, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(32, -32); x.quadraticCurveTo(40 + Math.sin(f.ph || 0) * 3, -18, 34, -6); x.stroke();
    x.fillStyle = '#f4efe2'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(30, -28); x.quadraticCurveTo(40, -26, 44, -34); x.lineTo(42, -30); x.quadraticCurveTo(38, -24, 30, -25); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = INK; x.beginPath(); x.arc(28, -39, 1.3, 0, 7); x.fill();
    x.fillStyle = '#a8a092'; x.beginPath(); x.ellipse(18, -36, 6, 9, 0.2, 0, 7); x.fill(); x.stroke();
    // süslü örtü ve kule (hevdah)
    x.fillStyle = f.color; x.beginPath(); x.moveTo(-18, -44); x.lineTo(14, -44); x.lineTo(12, -24); x.lineTo(-16, -24); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = '#e8b923'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-16, -26); x.lineTo(12, -26); x.stroke(); x.strokeStyle = INK; x.lineWidth = 1.4;
    x.fillStyle = '#c9a877'; rrect(x, -14, -60, 24, 15, 2); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(-15, -60); x.quadraticCurveTo(-2, -74, 11, -60); x.closePath(); x.fillStyle = '#e8b923'; x.fill(); x.stroke();
    // sürücü (mahut) ve okçu
    x.fillStyle = '#f6ecd4'; x.beginPath(); x.arc(20, -52, 4.5, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#f4efe2'; x.beginPath(); x.ellipse(20, -56, 5, 2.6, 0, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(20, -48); x.lineTo(19, -42); x.stroke();
    x.fillStyle = '#f6ecd4'; x.beginPath(); x.arc(-2, -64, 4, 0, 7); x.fill(); x.stroke();
    const sw = f.atkT > 0 ? -0.5 : 0.3; x.lineWidth = 1.8; x.beginPath(); x.moveTo(0, -62); x.lineTo(10 + Math.cos(sw) * 14, -62 + Math.sin(sw) * 14); x.stroke();
  },
  drawMachineShape(x, f) {
    x.save(); x.scale(f.dir || 1, 1);
    x.strokeStyle = INK; x.lineWidth = 1.6; x.lineJoin = 'round';
    if (f.type === 'catapult') {
      x.fillStyle = '#c9a877'; x.fillRect(-22, -10, 44, 7); x.strokeRect(-22, -10, 44, 7);
      for (const wx of [-15, 15]) { x.fillStyle = '#efe2c4'; x.beginPath(); x.arc(wx, -3, 5, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(wx - 5, -3); x.lineTo(wx + 5, -3); x.moveTo(wx, -8); x.lineTo(wx, 2); x.stroke(); }
      x.beginPath(); x.moveTo(-6, -10); x.lineTo(0, -28); x.lineTo(6, -10); x.stroke();
      const a = f.atkT > 0 ? -0.3 + (0.6 - f.atkT) * 2 : -0.9;
      x.save(); x.translate(0, -26); x.rotate(a); x.lineWidth = 3; x.beginPath(); x.moveTo(-26, 0); x.lineTo(12, 0); x.stroke();
      if (f.atkT <= 0) { x.fillStyle = '#9a8b70'; x.lineWidth = 1.2; x.beginPath(); x.arc(-26, -4, 5, 0, 7); x.fill(); x.stroke(); }
      x.restore();
    } else if (f.type === 'sahi') {
      // Şahi topu: dev tunç namlu, iri tekerlekler
      x.fillStyle = '#8b6a46'; x.fillRect(-34, -12, 50, 6); x.strokeRect(-34, -12, 50, 6);
      for (const wx of [-22, 6]) { x.fillStyle = '#efe2c4'; x.beginPath(); x.arc(wx, -6, 10, 0, 7); x.fill(); x.stroke(); x.beginPath(); for (let a = 0; a < 6; a++) { x.moveTo(wx, -6); x.lineTo(wx + Math.cos(a) * 10, -6 + Math.sin(a) * 10); } x.stroke(); }
      const rec = f.atkT > 0 ? -f.atkT * 10 : 0;
      x.fillStyle = '#b8862b'; x.beginPath(); x.moveTo(-36 + rec, -30); x.lineTo(40 + rec, -25); x.lineTo(40 + rec, -13); x.lineTo(-36 + rec, -12); x.quadraticCurveTo(-44 + rec, -21, -36 + rec, -30); x.closePath(); x.fill(); x.stroke();
      x.lineWidth = 1.2; for (const bx of [-24, -6, 14, 34]) { x.beginPath(); x.moveTo(bx + rec, -29 + (bx + 36) * 0.06); x.lineTo(bx + rec, -12); x.stroke(); }
      x.fillStyle = '#2b2018'; x.beginPath(); x.ellipse(40 + rec, -19, 2.4, 5.5, 0, 0, 7); x.fill();
      if (f.atkT > 0.15) { x.fillStyle = 'rgba(232,140,40,0.8)'; x.beginPath(); x.arc(48, -19, 8 * f.atkT * 3, 0, 7); x.fill(); }
    } else if (f.type === 'cannon') {
      x.fillStyle = '#efe2c4'; x.beginPath(); x.arc(-8, -7, 8, 0, 7); x.fill(); x.stroke();
      const rec = f.atkT > 0 ? -f.atkT * 7 : 0;
      x.fillStyle = '#5b5f63'; rrect(x, -15 + rec, -19, 34, 10, 4); x.fill(); x.stroke();
    } else if (f.type === 'tower') {
      x.fillStyle = '#c9a877'; x.fillRect(-16, -110, 32, 102); x.strokeRect(-16, -110, 32, 102);
      x.lineWidth = 0.8; for (let yy = -100; yy < -10; yy += 14) { x.beginPath(); x.moveTo(-16, yy); x.lineTo(16, yy + 14); x.stroke(); }
      x.lineWidth = 1.6; x.fillStyle = f.color; x.beginPath(); x.moveTo(-19, -110); x.lineTo(0, -124); x.lineTo(19, -110); x.closePath(); x.fill(); x.stroke();
      for (const wx of [-10, 10]) { x.fillStyle = '#efe2c4'; x.beginPath(); x.arc(wx, -5, 6, 0, 7); x.fill(); x.stroke(); }
    }
    x.restore();
  },
  drawCorpse(x, c) {
    x.save(); x.translate(c.x, c.y - c.z * 0.6);
    if (c.part === 'wreck') {
      x.rotate(c.rot); x.strokeStyle = INK; x.lineWidth = 1.4;
      for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-14 + i * 6, -4 + (i % 2) * 6); x.lineTo(-6 + i * 6, 4 - (i % 2) * 5); x.stroke(); }
      x.restore(); return;
    }
    // yere devrilerek düşer (yarım saniyede), altında koyu bir leke kalır
    const k = c.t0 === undefined ? 1 : clamp((this.t - c.t0) / 0.5, 0, 1), e = 1 - (1 - k) * (1 - k);
    if (k >= 1 && (c.part === 'whole' || c.part === 'headless')) { x.fillStyle = 'rgba(110,30,20,0.16)'; x.beginPath(); x.ellipse(Math.sign(c.rot) * 12, -1, 13, 3.4, 0, 0, 7); x.fill(); }
    x.rotate(c.rot * e); x.scale(FS * (c.dir || 1), FS);
    x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 2.4;
    const p = c.part;
    if (c.type === 'animal') {
      // devrilmiş koyun/keçi/sığır: yan yatmış gövde, havada bacaklar
      const big = c.herd === 'inek' || c.sz > 1.6;
      if (c.sz && c.sz !== 1) x.scale(Math.min(c.sz, 3) / (big ? 1.7 : 1), Math.min(c.sz, 3) / (big ? 1.7 : 1));
      x.fillStyle = c.col || (big ? '#8b5a2b' : c.herd === 'keci' ? '#3a302a' : '#fbf7ec'); x.lineWidth = 1.2;
      x.beginPath(); x.ellipse(0, -5, big ? 14 : 8, big ? 6 : 4, 0, 0, 7); x.fill(); x.stroke();
      x.beginPath(); x.ellipse(big ? 15 : 9, -3, 3, 2.2, 0, 0, 7); x.fill(); x.stroke();
      x.lineWidth = 1.4; x.beginPath(); for (const lx of big ? [-8, -3, 5, 9] : [-4, -1, 3, 6]) { x.moveTo(lx, -9); x.lineTo(lx + 2, -14); } x.stroke();
      x.restore(); return;
    }
    if ((c.type === 'cav' || c.type === 'elephant') && p !== 'head' && p !== 'upper' && p !== 'torso') {
      x.fillStyle = c.type === 'cav' ? '#c8b28c' : '#bdb6a8'; x.lineWidth = 1.6;
      x.beginPath(); x.ellipse(0, -8, c.type === 'cav' ? 17 : 26, 7, 0, 0, 7); x.fill(); x.stroke();
      x.lineWidth = 2; for (const lx of [-10, -4, 8, 13]) { x.beginPath(); x.moveTo(lx, -3); x.lineTo(lx + 3, 6); x.stroke(); }
      x.lineWidth = 2.4;
    }
    if (p === 'head') {
      this.drawHead(x, c, 0, 0, true);
      this.drawArrows(x, c, 0, 0, 'head');
      x.restore(); return;
    }
    if (p === 'whole' || p === 'headless' || p === 'lower') {
      x.strokeStyle = INK; x.lineWidth = 2.6;
      x.beginPath(); x.moveTo(0, -20); x.lineTo(5, 0); x.moveTo(0, -20); x.lineTo(-5, 0); x.stroke();
      if (p === 'lower') { x.lineWidth = 2.6; x.beginPath(); x.moveTo(0, -20); x.lineTo(0, -24); x.stroke(); x.lineWidth = 1; x.beginPath(); x.moveTo(-3, -25); x.lineTo(-1, -23); x.lineTo(1, -26); x.lineTo(3, -24); x.stroke(); }
    }
    if (p === 'whole' || p === 'headless' || p === 'upper' || p === 'torso') {
      if (p === 'upper' || p === 'torso') x.translate(0, 18);
      this.drawTorso(x, c, -20, -38, 0, 0.3);
      if (p === 'upper' || p === 'torso') { x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.moveTo(-3, -19); x.lineTo(-1, -21); x.lineTo(1, -18); x.lineTo(3, -20); x.stroke(); }
      if (p === 'whole' || p === 'upper') this.drawHead(x, c, 2, -45, true);
      else { x.strokeStyle = INK; x.lineWidth = 2.6; x.beginPath(); x.moveTo(1, -38); x.lineTo(1.4, -41); x.stroke(); x.lineWidth = 1; x.beginPath(); x.moveTo(-1.5, -42); x.lineTo(0.5, -40.5); x.lineTo(2.5, -42.5); x.lineTo(4, -41); x.stroke(); }
      this.drawArrows(x, c, -38, -45, p === 'torso' ? 'torso' : p === 'headless' ? 'body' : undefined);
    }
    x.restore();
  },
  wallItems(x, walls, list) {
    walls.forEach((w, wi) => {
      const len = segLen(w), n = Math.max(1, Math.round(len / 14));
      const r = w.maxhp ? w.hp / w.maxhp : 1;
      for (let k = 0; k < n; k++) {
        const a = k / n, b = (k + 1) / n;
        const p = { x1: lerp(w.x1, w.x2, a), y1: lerp(w.y1, w.y2, a), x2: lerp(w.x1, w.x2, b), y2: lerp(w.y1, w.y2, b) };
        const h = ((wi * 31 + k * 17) % 97) / 97;
        const broken = w.hp <= 0 || (r < 0.6 && h > r / 0.6);
        const draw = () => this.drawWallPiece(x, p, w.lvl, broken, k);
        if (list) list.push({ y: Math.max(p.y1, p.y2), d: draw }); else draw();
      }
    });
  },
  drawWallPiece(x, p, lvl, broken, k) {
    x.strokeStyle = INK; x.lineJoin = 'round'; x.lineCap = 'round';
    if (broken) {
      x.fillStyle = lvl === 3 ? '#c8bca2' : '#9b7a52'; x.lineWidth = 1;
      const mx = (p.x1 + p.x2) / 2, my = (p.y1 + p.y2) / 2;
      if (lvl === 3) for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(mx - 5 + i * 5, my - (i % 2) * 3, 3 + (i % 2), 0, 7); x.fill(); x.stroke(); }
      else { x.save(); x.translate(mx, my); x.rotate(0.6 + (k % 3)); x.fillRect(-7, -1.5, 14, 3); x.strokeRect(-7, -1.5, 14, 3); x.restore(); }
      return;
    }
    if (lvl === 1) {
      x.lineWidth = 1.3;
      x.beginPath(); x.moveTo(p.x1, p.y1); x.lineTo(p.x1, p.y1 - 11); x.stroke();
      x.lineWidth = 1.1; x.beginPath(); x.moveTo(p.x1, p.y1 - 4); x.lineTo(p.x2, p.y2 - 4); x.moveTo(p.x1, p.y1 - 9); x.lineTo(p.x2, p.y2 - 9); x.stroke();
    } else if (lvl === 2) {
      // Geniş ahşap sur: arkada ve önde iki sıra kazık, aradaki tahta yürüme yolu
      const D = 12, stake = (ox, oy, h) => { x.beginPath(); x.moveTo(ox - 3, oy); x.lineTo(ox - 3, oy - h); x.lineTo(ox, oy - h - 4); x.lineTo(ox + 3, oy - h); x.lineTo(ox + 3, oy); x.closePath(); x.fill(); x.stroke(); };
      x.fillStyle = '#a07c52'; x.lineWidth = 1;
      for (let i = 0; i < 2; i++) { const t = i / 2 + 0.25, sx = lerp(p.x1, p.x2, t), sy = lerp(p.y1, p.y2, t); stake(sx, sy - D, 26 + ((k + i) % 3)); }
      x.fillStyle = '#c9a877'; x.beginPath(); x.moveTo(p.x1, p.y1 - 20); x.lineTo(p.x2, p.y2 - 20); x.lineTo(p.x2, p.y2 - 20 - D); x.lineTo(p.x1, p.y1 - 20 - D); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#b38d60';
      for (let i = 0; i < 2; i++) { const t = i / 2, sx = lerp(p.x1, p.x2, t), sy = lerp(p.y1, p.y2, t); stake(sx, sy, 22 + ((k + i) % 3)); }
      x.strokeStyle = 'rgba(43,32,24,0.6)'; x.beginPath(); x.moveTo(p.x1, p.y1 - 8); x.lineTo(p.x2, p.y2 - 8); x.stroke();
    } else {
      // Geniş taş sur: yüksek ön yüz, üstte geniş seğirdim yolu, iki yanda mazgallar
      const H = 32, D = 16;
      x.lineWidth = 1.2; x.fillStyle = '#d8ccb0';
      x.beginPath(); x.moveTo(p.x1, p.y1); x.lineTo(p.x2, p.y2); x.lineTo(p.x2, p.y2 - H); x.lineTo(p.x1, p.y1 - H); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#e8dfca'; x.beginPath(); x.moveTo(p.x1, p.y1 - H); x.lineTo(p.x2, p.y2 - H); x.lineTo(p.x2, p.y2 - H - D); x.lineTo(p.x1, p.y1 - H - D); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(43,32,24,0.3)'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(p.x1, p.y1 - H - D / 2); x.lineTo(p.x2, p.y2 - H - D / 2); x.stroke(); x.strokeStyle = INK;
      if (k % 2) { x.lineWidth = 1; x.fillStyle = '#e8dfca'; x.beginPath(); x.rect((p.x1 + p.x2) / 2 - 3, (p.y1 + p.y2) / 2 - H - D - 6, 6, 6); x.fill(); x.stroke(); }
      x.strokeStyle = 'rgba(43,32,24,0.45)'; x.lineWidth = 0.7;
      for (let yy = 7; yy < H; yy += 7) { x.beginPath(); x.moveTo(p.x1, p.y1 - yy); x.lineTo(p.x2, p.y2 - yy); x.stroke(); }
      const mx = (p.x1 + p.x2) / 2 + (k % 2 ? 3 : -3), my = (p.y1 + p.y2) / 2;
      x.beginPath(); x.moveTo(mx, my - 7); x.lineTo(mx, my - 14); x.moveTo(mx, my - 21); x.lineTo(mx, my - H); x.stroke();
      if (k % 2 === 0) { x.strokeStyle = INK; x.lineWidth = 1; x.fillStyle = '#e8dfca'; x.beginPath(); x.rect((p.x1 + p.x2) / 2 - 3, (p.y1 + p.y2) / 2 - H - 6, 6, 6); x.fill(); x.stroke(); }
    }
  },
  drawTower(x, tx, ty, stone) {
    x.strokeStyle = INK; x.lineWidth = 1.5;
    if (stone) {
      x.fillStyle = '#d8ccb0'; x.beginPath(); x.rect(tx - 15, ty - 62, 30, 62); x.fill(); x.stroke();
      x.lineWidth = 0.7; for (let yy = 8; yy < 60; yy += 8) { x.beginPath(); x.moveTo(tx - 15, ty - yy); x.lineTo(tx + 15, ty - yy); x.stroke(); }
      x.lineWidth = 1.3; x.fillStyle = '#e8dfca'; x.fillRect(tx - 18, ty - 70, 36, 8); x.strokeRect(tx - 18, ty - 70, 36, 8);
      for (let i = -18; i < 18; i += 8) { x.fillRect(i + tx, ty - 76, 5, 6); x.strokeRect(i + tx, ty - 76, 5, 6); }
      x.fillStyle = '#2b2018'; x.fillRect(tx - 2, ty - 44, 4, 10);
      return;
    }
    x.fillStyle = '#b38d60';
    x.beginPath(); x.moveTo(tx - 11, ty); x.lineTo(tx - 8, ty - 46); x.moveTo(tx + 11, ty); x.lineTo(tx + 8, ty - 46); x.moveTo(tx - 10, ty - 8); x.lineTo(tx + 9, ty - 30); x.moveTo(tx + 10, ty - 8); x.lineTo(tx - 9, ty - 30); x.stroke();
    x.lineWidth = 1; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(tx + 12, ty - i * 9); x.lineTo(tx + 17, ty - i * 9 - 3); x.stroke(); }
    x.beginPath(); x.moveTo(tx + 12, ty); x.lineTo(tx + 14, ty - 44); x.moveTo(tx + 16, ty); x.lineTo(tx + 18, ty - 44); x.stroke();
    x.lineWidth = 1.4; x.fillRect(tx - 13, ty - 56, 26, 10); x.strokeRect(tx - 13, ty - 56, 26, 10);
    x.fillStyle = '#9b7a52'; x.beginPath(); x.moveTo(tx - 16, ty - 66); x.lineTo(tx, ty - 78); x.lineTo(tx + 16, ty - 66); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(tx - 12, ty - 66); x.lineTo(tx - 12, ty - 56); x.moveTo(tx + 12, ty - 66); x.lineTo(tx + 12, ty - 56); x.stroke();
  },
  drawTent(x, tx, ty, w, h, big) {
    x.strokeStyle = INK; x.lineWidth = 1.4;
    x.fillStyle = 'rgba(43,32,24,0.18)'; x.beginPath(); x.ellipse(tx + 4, ty + 2, w * 0.6, w * 0.16, 0, 0, 7); x.fill();
    x.fillStyle = '#efe5cf';
    x.beginPath(); x.moveTo(tx - w / 2, ty); x.lineTo(tx - w * 0.25, ty - h); x.lineTo(tx + w * 0.3, ty - h * 1.02); x.lineTo(tx + w / 2, ty - 2); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#ddd0b4'; x.beginPath(); x.moveTo(tx + w * 0.3, ty - h * 1.02); x.lineTo(tx + w / 2, ty - 2); x.lineTo(tx + w * 0.6, ty - h * 0.3); x.closePath(); x.fill(); x.stroke();
    x.lineWidth = 0.7; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(tx - w / 2 + i * w / 5, ty); x.lineTo(tx - w * 0.25 + i * w * 0.11, ty - h); x.stroke(); }
    x.lineWidth = 1.2; x.fillStyle = '#5a4430'; x.beginPath(); x.moveTo(tx - 4, ty); x.lineTo(tx, ty - h * 0.55); x.lineTo(tx + 4, ty); x.closePath(); x.fill(); x.stroke();
    if (big) { x.beginPath(); x.moveTo(tx, ty - h); x.lineTo(tx, ty - h - 22); x.stroke(); x.fillStyle = Art.flagColor; x.beginPath(); x.moveTo(tx, ty - h - 22); x.lineTo(tx + 14, ty - h - 18); x.lineTo(tx, ty - h - 14); x.closePath(); x.fill(); x.stroke(); }
  },
  drawField(x, fx, fy) {
    x.save(); x.translate(fx, fy);
    x.strokeStyle = INK; x.lineWidth = 1.2; x.fillStyle = '#d9c48c';
    x.beginPath(); x.moveTo(-48, -16); x.lineTo(40, -22); x.lineTo(52, 16); x.lineTo(-38, 22); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = '#4f6b3a'; x.lineWidth = 1;
    for (let r = -10; r <= 14; r += 6) for (let c = -40; c <= 42; c += 7) { const px = c + r * 0.3, py = r - c * 0.08; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 2, py - 5); x.moveTo(px, py); x.lineTo(px + 2, py - 5); x.stroke(); }
    x.restore();
  },
  drawProp(x, o, out) {
    const ox = o.x, oy = o.y;
    x.strokeStyle = INK; x.lineWidth = 1.4;
    if (o.type === 'fire') {
      x.fillStyle = '#8b6a46';
      for (let i = 0; i < 5; i++) { x.save(); x.translate(ox, oy); x.rotate(i * 1.25); x.fillRect(-14, -2.5, 28, 5); x.strokeRect(-14, -2.5, 28, 5); x.restore(); }
      if (!out) { for (let i = 0; i < 4; i++) { const f = Math.sin(this.t * 9 + i * 2) * 3; x.fillStyle = i % 2 ? '#ffb347' : '#ff7b1c'; x.beginPath(); x.moveTo(ox - 9 + i * 5, oy - 2); x.quadraticCurveTo(ox - 6 + i * 4 + f, oy - 18 - i * 3, ox - 3 + i * 4, oy - 26 - (i % 2) * 6 + f); x.quadraticCurveTo(ox + i * 3, oy - 10, ox + 2 + i * 3, oy - 2); x.closePath(); x.fill(); } this.smoke(x, ox, oy - 28); }
    } else if (o.type === 'well') {
      x.fillStyle = '#d8ccb0'; x.beginPath(); x.ellipse(ox, oy, 18, 8, 0, 0, 7); x.fill(); x.stroke();
      x.beginPath(); x.rect(ox - 18, oy - 12, 36, 12); x.fill(); x.stroke();
      x.lineWidth = 1.6; x.beginPath(); x.moveTo(ox - 16, oy - 10); x.lineTo(ox - 10, oy - 48); x.moveTo(ox + 16, oy - 10); x.lineTo(ox + 10, oy - 48); x.moveTo(ox - 13, oy - 46); x.lineTo(ox + 13, oy - 46); x.stroke();
      x.lineWidth = 1; x.beginPath(); x.moveTo(ox, oy - 46); x.lineTo(ox, oy - 26); x.stroke(); x.fillStyle = '#9b7a52'; x.fillRect(ox - 4, oy - 26, 8, 7); x.strokeRect(ox - 4, oy - 26, 8, 7);
    } else if (o.type === 'logs') {
      x.fillStyle = '#b38d60';
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const lx = ox - 20 + i * 12 + r * 6, ly = oy - r * 9; x.beginPath(); x.ellipse(lx, ly, 6, 5, 0, 0, 7); x.fill(); x.stroke(); }
    } else if (o.type === 'pen') {
      x.lineWidth = 1.2; x.beginPath();
      for (const [a, b] of [[[-55, -22], [55, -28]], [[55, -28], [61, 20]], [[61, 20], [-48, 26]], [[-48, 26], [-55, -22]]]) { x.moveTo(a[0] + ox, a[1] + oy); x.lineTo(b[0] + ox, b[1] + oy); x.moveTo(a[0] + ox, a[1] + oy - 6); x.lineTo(b[0] + ox, b[1] + oy - 6); }
      x.stroke();
      for (const [hx, hy, d] of [[-20, -2, 1], [18, 6, -1]]) this.horse(x, ox + hx, oy + hy, d);
    } else if (o.type === 'crates') {
      x.fillStyle = '#c9a877';
      for (const [a, b] of [[-14, 0], [2, 2], [-6, -10], [16, -4]]) { x.fillRect(ox + a - 7, oy + b - 7, 14, 12); x.strokeRect(ox + a - 7, oy + b - 7, 14, 12); }
    }
  },
  horse(x, hx, hy, d) {
    x.save(); x.translate(hx, hy); x.scale(d * 0.9, 0.9);
    x.strokeStyle = INK; x.lineWidth = 1.6; x.fillStyle = '#8f7457';
    for (const lx of [-9, -5, 7, 11]) { x.beginPath(); x.moveTo(lx, -10); x.lineTo(lx, 0); x.stroke(); }
    x.beginPath(); x.ellipse(1, -14, 13, 6, 0, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(11, -17); x.lineTo(17, -27); x.lineTo(22, -24); x.lineTo(16, -15); x.closePath(); x.fill(); x.stroke();
    x.restore();
  },
  smoke(x, sx, sy) {
    for (let i = 0; i < 6; i++) { const k = ((this.t * 0.4 + i / 6) % 1); x.fillStyle = `rgba(110,100,90,${0.35 * (1 - k)})`; x.beginPath(); x.arc(sx + Math.sin(k * 6 + i) * 6 + k * 20, sy - k * 110, 6 + k * 16, 0, 7); x.fill(); }
  }
};
