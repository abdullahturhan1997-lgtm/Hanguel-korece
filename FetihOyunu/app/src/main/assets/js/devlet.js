/* ==========================================================
   FETİH — Büyük devletler, köyler, Boğaziçi şehri, eşkıyalar,
   kervanlar, koyun/çoban, göçebe aileleri, bitişik buğday tarlaları
   ========================================================== */
'use strict';

Object.assign(RUT, {
  kervan:     { name: 'Kervan', cost: { food: 60, gold: 20 }, hp: 420, dmg: 0, range: 0, cd: 9, speed: 46, t: 1.2, from: 'kervansaray', civil: 1, mount: 1 },
  koyun:      { name: 'Koyun', cost: { food: 30 }, hp: 30, dmg: 0, range: 0, cd: 9, speed: 36, t: 0.5, from: 'agil', citizen: 1, myth: 'herd', animal: 1 },
  coban:      { name: 'Çoban', cost: { food: 40 }, hp: 60, dmg: 3, range: 14, cd: 1.2, speed: 52, t: 0.6, from: 'agil', civil: 1 },
  eskiya:     { name: 'Eşkıya', cost: {}, hp: 130, dmg: 18, range: 24, cd: 1.0, speed: 64, t: 1, from: null, wild: 1, art: { tool: 'pala', hat: 'eskiya' } },
  eskiyaAtli: { name: 'Atlı Eşkıya', cost: {}, hp: 190, dmg: 20, range: 26, cd: 1.1, speed: 118, t: 1, from: null, wild: 1, mount: 1, art: { body: 'cav', tool: 'pala', hat: 'eskiya' } },
  eskiyaOk:   { name: 'Eşkıya Okçu', cost: {}, hp: 90, dmg: 12, range: 700, cd: 1.9, speed: 60, t: 1, from: null, wild: 1, ranged: 1, art: { type: 'archer', hat: 'eskiya' } },
  eskiyaBasi: { name: 'Eşkıya Başı', cost: {}, hp: 900, dmg: 40, range: 26, cd: 1.0, speed: 112, t: 1, from: null, wild: 1, mount: 1, art: { body: 'cav', tool: 'kilic', hat: 'kask', armor: 2 } }
});
Object.assign(RBT, {
  cami:        { name: 'İbadethane', cost: { wood: 200, gold: 150 }, hp: 1800, w: 100, h: 74, bt: 14, age: 2 },
  pazar:       { name: 'Pazar', cost: { wood: 150, gold: 50 }, hp: 900, w: 104, h: 66, bt: 10, age: 2 },
  kervansaray: { name: 'Kervansaray', cost: { wood: 220, gold: 80 }, hp: 1600, w: 124, h: 86, bt: 14, trains: ['kervan'], civ: 1, pop: 20, age: 2 },
  demirci:     { name: 'Demirci', cost: { wood: 140, gold: 60 }, hp: 900, w: 86, h: 62, bt: 10, age: 3 },
  agil:        { name: 'Ağıl', cost: { wood: 90 }, hp: 600, w: 112, h: 72, bt: 7, trains: ['koyun'], civ: 1 },
  koy:         { name: 'Köy Meydanı', cost: {}, hp: 3200, w: 110, h: 78, pop: 60, drop: ['wood', 'gold', 'food'], trains: ['koylu'], civ: 1, nobuild: 1 },
  ocak:        { name: 'Maden Ocağı', cost: {}, hp: 5200, w: 280, h: 170, pop: 40, drop: ['gold', 'wood', 'food'], trains: ['koylu'], civ: 1, nobuild: 1 },
  kuyu:        { name: 'Maden Kuyusu', cost: {}, hp: 2200, w: 150, h: 130, drop: ['gold'], nobuild: 1 },
  izabe:       { name: 'Ergitme Ocağı', cost: {}, hp: 2600, w: 170, h: 130, nobuild: 1 },
  eskiyaIn:    { name: 'Eşkıya İni', cost: {}, hp: 2600, w: 130, h: 80, myth: 1, spawn: 1 }
});
Object.defineProperty(RBT.cami, 'name', { get() { const P = typeof RTS !== 'undefined' && RTS.players && (RTS.selB && RTS.selB.type === 'cami' ? RTS.players[RTS.selB.p] : RTS.players[0]); return typeof RELIGIONS !== 'undefined' ? RELIGIONS[relOf(P)].bld : 'İbadethane'; } });
// Kıtayı paylaşan on büyük devlet
const STATES = [
  { name: 'Akhisar Sultanlığı', cap: 'Akhisar', culture: 'Türk', color: '#c71585', icon: '☪' },
  { name: 'Karadağ Krallığı', cap: 'Karadağ', culture: 'Slav', color: '#2c3e50', icon: '🦅' },
  { name: 'Gökbayrak Hanlığı', cap: 'Gökordu', culture: 'Moğol', color: '#2e86c1', icon: '🏹' },
  { name: 'Altınova Emirliği', cap: 'Altınova', culture: 'Arap', color: '#d4ac0d', icon: '🌙' },
  { name: 'Kızılkaya Krallığı', cap: 'Kızılkaya', culture: 'Frank', color: '#784212', icon: '⚜' },
  { name: 'Yeşilyurt Prensliği', cap: 'Yeşilyurt', culture: 'Latin', color: '#1e8449', icon: '🌿' },
  { name: 'Mavisu Dükalığı', cap: 'Mavisu', culture: 'İber', color: '#5dade2', icon: '⚓' },
  { name: 'Tunçdağ İmparatorluğu', cap: 'Tunçdağ', culture: 'Rum', color: '#7b7d7d', icon: '👑' },
  { name: 'Simurg Şahlığı', cap: 'Simurgabad', culture: 'Fars', color: '#117a65', icon: '🦚' },
  { name: 'Ejder Hanedanı', cap: 'Ejderkent', culture: 'Çin', color: '#d35400', icon: '🐲' }
];
const VNAME_A = ['Kara', 'Ak', 'Göl', 'Taş', 'Çam', 'Kuzu', 'Ilgaz', 'Sarı', 'Yayla', 'Değirmen', 'Kavak', 'Söğüt', 'Pınar', 'Bağ', 'Elma', 'Kaya', 'Gedik', 'Ova', 'Dere', 'Bey', 'Ceviz', 'Gümüş', 'Tuz', 'Kırk', 'Yel', 'Ardıç', 'Kızıl', 'Yeşil', 'Mavi', 'Eski'];
const VNAME_B = ['köy', 'dere', 'pınar', 'yurt', 'ova', 'hisar', 'tepe', 'bük', 'gözü', 'alan', 'kaya', 'yazı', 'bel', 'çay', 'liman'];
const UPG = { dmg: { name: '⚔ Keskin Kılıç', desc: 'vuruş +%10', max: 5 }, hp: { name: '🛡 Sağlam Zırh', desc: 'can +%10', max: 5 }, arm: { name: '⛓ Demir Zırh', desc: 'zırh +1', max: 3 } };
const isMil = u => u.alive && !u.naval && !u.aboard && u.type !== 'koylu' && !civil(u) && !u.citizen && !u.nc;

Object.assign(RTS, {
  // Sur ızgarası: yürüyen birim sadece yakınındaki sur parçalarına bakar
  wallsNear(x, y) {
    if (this.wgSrc !== this.walls || this.wgN !== this.walls.length) {
      const G = new Map(), C = 400;
      for (const w of this.walls) {
        for (let gx = ((Math.min(w.x1, w.x2) - 40) / C) | 0; gx <= ((Math.max(w.x1, w.x2) + 40) / C) | 0; gx++)
          for (let gy = ((Math.min(w.y1, w.y2) - 40) / C) | 0; gy <= ((Math.max(w.y1, w.y2) + 40) / C) | 0; gy++) { const k = gx * 100000 + gy; let l = G.get(k); if (!l) G.set(k, l = []); l.push(w); }
      }
      this.wg = G; this.wgSrc = this.walls; this.wgN = this.walls.length;
    }
    return this.wg.get(((x / 400) | 0) * 100000 + ((y / 400) | 0));
  },
  /* ================== HARİTA: maden bölgeleri, ayrılmış yerler ================== */
  reserved(x, y) {
    const M = KITA_MASK, tc = this.MW / M.w;
    if (M.mines) for (const [cx, cy, r] of M.mines) if (Math.hypot((cx + 0.5) * tc - x, (cy + 0.5) * tc - y) < r * tc + 1800) return true;
    if (M.strait) { const sx = (M.strait[0] + M.strait[1]) / 2 * tc, sy = (M.strait[4] + M.strait[5]) / 2 * tc; if (Math.hypot(sx - x, sy - y) < 4800) return true; }
    return false;
  },
  spawnMines() {
    const M = KITA_MASK.mines; if (!M) return;
    const tc = this.tc; this.mineZ = [];
    for (const [cx, cy, r] of M) {
      const X = (cx + 0.5) * tc, Y = (cy + 0.5) * tc, R = r * tc, put = [];
      this.mineZ.push([X, Y, R]);
      for (const q of this.nearRes(X, Y, R + 250)) if (q.kind !== 'gold' && Math.hypot(q.x - X, q.y - Y) < R + 250) q.del = 1;
      for (let k = 0; k < 1500 && put.length < 70; k++) {
        const a = rand(0, 6.283), d = Math.sqrt(Math.random()) * R * 0.92, x = X + Math.cos(a) * d, y = Y + Math.sin(a) * d;
        const t = this.terr(x, y); if (t >= 4 || this.hiAt(x, y)) continue;
        if (put.some(p => Math.abs(p[0] - x) < 170 && Math.abs(p[1] - y) < 120)) continue;
        put.push([x, y]); this.addRes('gold', x, y, 18000);
      }
    }
    this.res = this.res.filter(q => !q.del); this.rebuildResGrid();
  },

  // Maden ocağı kasabası: açık ocak çukuru, kuyular, ergitme ocakları, raylar ve vagonlar; madenciler ve muhafızlar. Ele geçiren altın kazanır.
  buildMineTowns(mk) {
    if (!this.mineZ) return;
    const NM = [['Kuzey Maden Loncası', 'Demirocak'], ['Güney Maden Loncası', 'Altınocak']];
    this.mineZ.forEach(([X, Y, R], i) => {
      const P = mk({ wild: 'state', state: true, mineGuild: true, name: NM[i % 2][0], icon: '⛏', color: ['#8a6a1a', '#6e4a2a'][i % 2], team: 520 + i, age: 3, culture: 'Türk', hat: CULTURE_HAT['Türk'] || 'fes', regen: 4 });
      P.home = [X, Y]; P.R = 1700; P.blds = []; P.pit = [X, Y, 640, 430];
      const ok = (x, y) => this.terr(x, y) < 4 && !this.hiAt(x, y);
      const spot = (x, y) => { for (let k = 0; k < 30; k++) { const px = x + (k ? rand(-160, 160) : 0), py = y + (k ? rand(-120, 120) : 0); if (ok(px, py) && !P.blds.some(b => Math.abs(b.x - px) < (b.w + 100) / 2 + 20 && Math.abs(b.y - py) < (b.h + 90) / 2 + 20)) return [px, py]; } return null; };
      const add = (t, x, y) => { const q = spot(x, y); if (!q) return null; for (const r of this.nearRes(q[0], q[1], 220)) r.del = 1; const b = this.addBld(P.id, t, q[0], q[1], true); b.known = 1; P.blds.push(b); return b; };
      for (const r of this.nearRes(X, Y, 900)) if (((r.x - X) / 760) ** 2 + ((r.y - Y) / 540) ** 2 < 1) r.del = 1;
      const c = add('ocak', X, Y + 640);
      const sh = [[-1180, -260], [1180, -200], [-560, -980], [620, -940]].map(([dx, dy]) => add('kuyu', X + dx, Y + dy)).filter(Boolean);
      const sm = [[-860, 760], [880, 780]].map(([dx, dy]) => add('izabe', X + dx, Y + dy)).filter(Boolean);
      const dm = add('demirci', X + 420, Y + 1060);
      const hs = [];
      for (let k = 0; k < 9; k++) { const h = add('ev', X - 1100 + k * 270 + rand(-40, 40), Y + 1300 + (k % 2) * 140); if (h) hs.push(h); }
      this.res = this.res.filter(r => !r.del); this.rebuildResGrid();
      // raylar: çukurun kenarından her kuyuya ve ergitme ocağına
      P.rails = [];
      for (const b of sh.concat(sm, [c])) {
        const a = Math.atan2((b.y - Y) / 430, (b.x - X) / 640), ex = X + Math.cos(a) * 640, ey = Y + Math.sin(a) * 430;
        P.rails.push([[ex, ey], [(ex + b.x) / 2 + rand(-60, 60), (ey + b.y) / 2 + rand(-40, 40)], [b.x, b.y + b.h / 2 + 10]]);
      }
      P.heaps = []; for (let k = 0; k < 14; k++) { const a = rand(0, 6.283), d = rand(820, 1500); P.heaps.push([X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.8, rand(40, 90)]); }
      const s = { id: this.seats.length, p: P.id, st: P.id, x: c.x, y: c.y, R: 1700, cap: false, mine: true, name: NM[i % 2][1], blds: P.blds.slice(), c, port: false, sea: null, capT: 0 };
      this.seats.push(s);
      const walk = sh.concat(sm).map(b => [b.x, b.y + b.h / 2 + 16]).concat([[X - 300, Y + 470], [X + 300, Y + 470], [c.x, c.y + 70]], hs.map(h => [h.x, h.y + h.h / 2 + 12]));
      for (let k = 0; k < 20; k++) {
        const r = { type: 'halk', pos: pick(walk), walk, seat: s }; P.roster.push(r);
        const u = r.u = this.spawnWild(P, 'halk', r.pos[0] + rand(-30, 30), r.pos[1] + rand(-10, 10));
        u.walk = walk; u.nc = true; u.skin = SKIN[randi(0, 3)]; u.robe = pick(['#6b4a2b', '#5a4430', '#7a5233', '#4a3a2a']); u.scarf = '#e8b923';
      }
      const gh = [X, Y + 300, 1700];
      ['spear', 'archer', 'inf', 'spear', 'archer', 'axe', 'inf', 'archer', 'spear', 'axe', 'archer', 'inf', 'spear', 'archer'].forEach((t, k) => {
        const a = k / 14 * 6.283, pos = [X + Math.cos(a) * 980, Y + 200 + Math.sin(a) * 760];
        const r = { type: t, pos, gh, seat: s }; P.roster.push(r);
        const u = r.u = this.spawnWild(P, t, pos[0], pos[1], pos); u.ghome = gh;
      });
    });
  },
  mineGround(x, P, v, over) {
    const [X, Y, rx, ry] = P.pit, [vx0, vy0, vx1, vy1] = v;
    if (X + 1800 < vx0 || X - 1800 > vx1 || Y + 1700 < vy0 || Y - 1400 > vy1) return;
    x.save();
    x.fillStyle = 'rgba(176,146,98,0.28)'; x.beginPath(); x.ellipse(X, Y + 250, 1650, 1300, 0, 0, 7); x.fill();
    // moloz yığınları
    for (const [hx, hy, r] of P.heaps) { x.fillStyle = '#a49686'; x.strokeStyle = INK; x.lineWidth = 1.2; x.beginPath(); x.moveTo(hx - r, hy); x.quadraticCurveTo(hx - r * 0.4, hy - r * 0.75, hx, hy - r * 0.62); x.quadraticCurveTo(hx + r * 0.5, hy - r * 0.6, hx + r, hy); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#7d7062'; for (let k = 0; k < 4; k++) x.fillRect(hx - r * 0.5 + k * r * 0.3, hy - r * 0.18 - (k % 2) * 8, 5, 4); }
    // basamaklı açık ocak
    const C = ['#d2b07a', '#c49d66', '#b18a55', '#9b7546', '#835f38', '#6a4a2c'];
    for (let k = 0; k < 6; k++) {
      const f = 1 - k * 0.15, oy = k * 16;
      x.fillStyle = C[k]; x.beginPath(); x.ellipse(X, Y + oy, rx * f, ry * f, 0, 0, 7); x.fill();
      x.strokeStyle = 'rgba(43,32,24,0.55)'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(X, Y + oy, rx * f, ry * f, 0, 0, 7); x.stroke();
      x.strokeStyle = 'rgba(43,32,24,0.22)'; x.lineWidth = 1; x.beginPath(); for (let a = 0.3; a < 3.0; a += 0.22) { const px = X + Math.cos(a) * rx * f, py = Y + oy + Math.sin(a) * ry * f; x.moveTo(px, py); x.lineTo(px, py + 12); } x.stroke();
      if (k < 5) { x.fillStyle = '#e8b923'; for (let a = 0.4 + k; a < 6.2 + k; a += 1.1) { const px = X + Math.cos(a) * rx * f * 0.93, py = Y + oy + Math.sin(a) * ry * f * 0.93; x.beginPath(); x.arc(px, py, 4, 0, 7); x.fill(); } }
    }
    x.fillStyle = '#2f4a52'; x.beginPath(); x.ellipse(X, Y + 96, rx * 0.12, ry * 0.1, 0, 0, 7); x.fill();
    // inen yol
    x.strokeStyle = '#e2cc98'; x.lineWidth = 14; x.beginPath();
    for (let a = 0; a <= 9.4; a += 0.2) { const f = 1 - a / 9.4 * 0.8, px = X + Math.cos(a + 1.2) * rx * f * 0.97, py = Y + a / 9.4 * 90 + Math.sin(a + 1.2) * ry * f * 0.97; a ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.stroke();
    // raylar ve vagonlar
    const t = this.t || 0;
    P.rails.forEach((L, i) => {
      x.strokeStyle = '#6b4a2b'; x.lineWidth = 2;
      const seg = [];
      for (let j = 0; j < L.length - 1; j++) { const [ax, ay] = L[j], [bx, by] = L[j + 1], d = Math.hypot(bx - ax, by - ay); seg.push([ax, ay, bx, by, d]); }
      for (const [ax, ay, bx, by, d] of seg) { const nx = -(by - ay) / d * 7, ny = (bx - ax) / d * 7; x.beginPath(); for (let q = 0; q < d; q += 22) { const px = ax + (bx - ax) * q / d, py = ay + (by - ay) * q / d; x.moveTo(px - nx * 1.4, py - ny * 1.4); x.lineTo(px + nx * 1.4, py + ny * 1.4); } x.stroke(); }
      x.strokeStyle = '#4a4f55'; x.lineWidth = 1.6; x.beginPath();
      for (const s of [-1, 1]) { for (let j = 0; j < seg.length; j++) { const [ax, ay, bx, by, d] = seg[j], nx = -(by - ay) / d * 7 * s, ny = (bx - ax) / d * 7 * s; if (!j) x.moveTo(ax + nx, ay + ny); x.lineTo(bx + nx, by + ny); } }
      x.stroke();
      const tot = seg.reduce((a, q) => a + q[4], 0), ph = (Math.sin(t * 0.25 + i * 1.7) + 1) / 2; let dd = ph * tot;
      for (const [ax, ay, bx, by, d] of seg) { if (dd > d) { dd -= d; continue; } const px = ax + (bx - ax) * dd / d, py = ay + (by - ay) * dd / d; x.fillStyle = '#5b5f63'; x.strokeStyle = INK; x.lineWidth = 1.2; x.beginPath(); x.rect(px - 14, py - 16, 28, 14); x.fill(); x.stroke(); x.fillStyle = '#2b2018'; x.beginPath(); x.arc(px - 8, py - 1, 3.5, 0, 7); x.arc(px + 8, py - 1, 3.5, 0, 7); x.fill(); if (Math.cos(t * 0.25 + i * 1.7) < 0) { x.fillStyle = '#e8b923'; x.beginPath(); x.ellipse(px, py - 17, 12, 5, 0, Math.PI, 0); x.fill(); x.stroke(); } break; }
    });
    x.restore();
  },

  /* ================== ON BÜYÜK DEVLET ================== */
  spawnStates(mk, taken) {
    this.seats = [];
    const bases = this.players.filter(p => p.base && !p.wild).map(p => p.base);
    const Z = taken.map(t => [t[0], t[1], t[2] + 900]);
    for (const P of this.realms) { if (!P.home || P.tribe || P.fauna) continue; Z.push([P.home[0], P.home[1], (P.S ? P.S * 1.6 : P.R) + 600]); }
    for (const m of this.mineZ || []) Z.push([m[0], m[1], m[2] + 700]);
    if (this.straitP) Z.push([this.straitP.home[0], this.straitP.home[1], 3700]);
    this.exZ = Z;
    const inZ = (x, y, pad = 0) => Z.some(z => (x - z[0]) ** 2 + (y - z[1]) ** 2 < (z[2] + pad) ** 2);
    const dry = (cx, cy, r, step) => { for (let y = cy - r; y <= cy + r; y += step) for (let x = cx - r; x <= cx + r; x += step) { if (x < 400 || y < 400 || x > this.MW - 400 || y > this.MH - 400) return false; const t = this.terr(x, y); if (t === 4 || t === 5 || this.hiAt(x, y)) return false; } return true; };
    // Başkentler: üslerden ve birbirinden en uzak, geniş kuru düzlükler
    const PW = this.PTW, PH = this.PTH, ptc = this.ptc, cand = [];
    for (let cy = 4; cy < PH - 4; cy += 4) for (let cx = 4; cx < PW - 4; cx += 4) {
      const j = cy * PW + cx, v = this.PT[j]; if (v === 2 || v >= 4 || !this.bigComps.has(this.comp[j])) continue;
      const x = (cx + 0.5) * ptc, y = (cy + 0.5) * ptc; if (inZ(x, y, 1200)) continue;
      const bv = this.bio(x, y); if (bv === 1 || bv === 7) continue;
      if (bases.some(b => Math.hypot(b[0] - x, b[1] - y) < 5000)) continue;
      cand.push([x, y]);
    }
    const md = new Float64Array(cand.length);
    for (let i = 0; i < cand.length; i++) { let d = 1e12; for (const b of bases) d = Math.min(d, Math.hypot(b[0] - cand[i][0], b[1] - cand[i][1]) * 1.6); md[i] = d; }
    const caps = [];
    for (let g = 0; g < 600 && caps.length < STATES.length; g++) {
      let bi = -1, bd = 0; for (let i = 0; i < cand.length; i++) if (md[i] > bd) { bd = md[i]; bi = i; }
      if (bi < 0) break;
      const c = cand[bi]; md[bi] = -1;
      if (!dry(c[0], c[1], 1150, 160)) continue;
      caps.push(c);
      for (let i = 0; i < cand.length; i++) if (md[i] > 0) md[i] = Math.min(md[i], Math.hypot(cand[i][0] - c[0], cand[i][1] - c[1]));
    }
    // Toprak paylaşımı: başkentlerden karada eşit hızla yayılan bölgeler (diyarlar, korsanlar, madenler, boğaz dışarıda)
    const TG = 160, gw = Math.ceil(this.MW / TG), gh = Math.ceil(this.MH / TG), N = gw * gh;
    const land = new Uint8Array(N);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const t = this.terr((i + 0.5) * TG, (j + 0.5) * TG); if (t !== 4 && t !== 5) land[j * gw + i] = 1; }
    for (const z of Z) { const r = Math.ceil(z[2] / TG), gx = (z[0] / TG) | 0, gy = (z[1] / TG) | 0; for (let j = Math.max(0, gy - r); j <= Math.min(gh - 1, gy + r); j++) for (let i = Math.max(0, gx - r); i <= Math.min(gw - 1, gx + r); i++) if (((i + 0.5) * TG - z[0]) ** 2 + ((j + 0.5) * TG - z[1]) ** 2 < z[2] * z[2]) land[j * gw + i] = 0; }
    const reg = new Int16Array(N).fill(-1), q = new Int32Array(N);
    const bfs = (lab, ok) => { let qh = 0, qt = 0; for (let k = 0; k < N; k++) if (lab[k] >= 0) q[qt++] = k; while (qh < qt) { const k = q[qh++], i = k % gw, r = lab[k]; for (const m of [i > 0 ? k - 1 : -1, i < gw - 1 ? k + 1 : -1, k - gw, k + gw]) if (m >= 0 && m < N && lab[m] < 0 && ok(m, k)) { lab[m] = r; q[qt++] = m; } } };
    caps.forEach((c, si) => { const k = ((c[1] / TG) | 0) * gw + ((c[0] / TG) | 0); reg[k] = si; land[k] = 1; });
    bfs(reg, m => land[m] === 1);
    // Köy yerleri: her devletin topraklarında, başkentten ve birbirinden uzak; bir ikisi kıyıda (liman köyü)
    const used = new Set(), vname = () => { for (let k = 0; k < 50; k++) { const n = pick(VNAME_A) + pick(VNAME_B); if (!used.has(n)) { used.add(n); return n; } } return 'Köy ' + used.size; };
    const sites = caps.map((cap, si) => {
      const C = [];
      for (let j = 5; j < gh; j += 10) for (let i = 5; i < gw; i += 10) {
        const k = j * gw + i; if (reg[k] !== si || !land[k]) continue;
        const x = (i + 0.5) * TG, y = (j + 0.5) * TG;
        if (Math.hypot(x - cap[0], y - cap[1]) < 3200 || this.hiAt(x, y)) continue;
        if (bases.some(b => Math.hypot(b[0] - x, b[1] - y) < 1700)) continue;
        let coast = false; for (let a = 0; a < 8 && !coast; a++) if (this.terr(x + Math.cos(a * 0.785) * 650, y + Math.sin(a * 0.785) * 650) === 4) coast = true;
        C.push([x, y, coast]);
      }
      const picked = [];
      const take = (list, n) => {
        const d = list.map(c => Math.min(Math.hypot(c[0] - cap[0], c[1] - cap[1]), ...picked.map(p => Math.hypot(c[0] - p[0], c[1] - p[1]))));
        for (let g = 0; g < 80 && n > 0; g++) {
          let bi = -1, bd = 2200; for (let i = 0; i < list.length; i++) if (d[i] > bd) { bd = d[i]; bi = i; }
          if (bi < 0) break;
          const c = list[bi]; d[bi] = -1;
          if (!dry(c[0], c[1], 380, 127)) continue;
          picked.push(c); n--;
          for (let i = 0; i < list.length; i++) if (d[i] > 0) d[i] = Math.min(d[i], Math.hypot(list[i][0] - c[0], list[i][1] - c[1]));
        }
      };
      take(C.filter(c => c[2]), 3); take(C, 11 - picked.length);
      return picked;
    });
    // Oyuncuların (özellikle senin) başlangıç yerinin yakınında mutlaka köy olsun
    this.players.filter(p => p.base && !p.wild).forEach(pl => {
      const b = pl.base, want = pl.id === 0 ? 3 : 1;
      for (let n = 0; n < want; n++) {
        if (sites.flat().filter(c => Math.hypot(c[0] - b[0], c[1] - b[1]) < 3600).length >= want) break;
        let best = null;
        for (let k = 0; k < 600 && !best; k++) {
          const a = rand(0, 6.283), d = rand(1800, 3300), x = b[0] + Math.cos(a) * d, y = b[1] + Math.sin(a) * d;
          if (x < 600 || y < 600 || x > this.MW - 600 || y > this.MH - 600) continue;
          const gi = ((y / TG) | 0) * gw + ((x / TG) | 0); if (reg[gi] < 0 || !land[gi] || this.hiAt(x, y)) continue;
          if (bases.some(q => Math.hypot(q[0] - x, q[1] - y) < 1600) || caps.some(q => Math.hypot(q[0] - x, q[1] - y) < 3000)) continue;
          if (sites.flat().some(c => Math.hypot(c[0] - x, c[1] - y) < 1700) || !dry(x, y, 380, 127)) continue;
          best = [x, y, false, reg[gi]];
        }
        if (best) sites[best[3]].push([best[0], best[1], false]);
      }
    });
    // Ağaçları temizle (başkent ve köyler)
    caps.forEach((c, si) => {
      for (const r of this.nearRes(c[0], c[1], 1500)) if (Math.abs(r.x - c[0]) < 1150 && Math.abs(r.y - c[1]) < 1150) r.del = 1;
      for (const v of sites[si]) for (const r of this.nearRes(v[0], v[1], 540)) r.del = 1;
    });
    this.res = this.res.filter(r => !r.del); this.rebuildResGrid();
    // Devletleri kur
    caps.forEach((c, si) => {
      const D = STATES[si];
      const P = mk({ wild: 'state', city: true, state: true, name: D.name, icon: D.icon, color: D.color, team: 500 + si, age: 3, culture: D.culture, hat: CULTURE_HAT[D.culture] || 'fes', regen: 3, hpMul: 1.6, dmgMul: 1.3, capName: D.cap });
      this.buildCity(P, c[0], c[1], 780, { mult: 0.3, halk: 30 });
      for (const b of P.blds) b.known = 1;
      const cs = { id: this.seats.length, p: P.id, st: P.id, x: c[0], y: c[1], R: P.R, S: P.S, cap: true, name: D.cap, blds: P.blds.slice(), c: P.blds.find(b => b.type === 'merkez'), capT: 0 };
      this.seats.push(cs);
      for (const r of P.roster) r.seat = cs;
      for (const v of sites[si]) this.buildVillage(P, v[0], v[1], v[2], vname());
    });
    // Her köyün kendi toprağı (devlet sınırı içinde en yakın yerleşime bağlı)
    const seatTG = new Int16Array(N).fill(-1);
    this.seats.forEach((s, si) => { const k = ((s.y / TG) | 0) * gw + ((s.x / TG) | 0); if (reg[k] >= 0) seatTG[k] = si; });
    bfs(seatTG, (m, k) => reg[m] >= 0 && reg[m] === reg[k]);
    this.seatTG = seatTG;
    this.buildMineTowns(mk);
    this.startHerds();
  },
  // Köy: köy meydanı, ahşap evler, bitişik tarlalar, kıyıdaysa iskele; köylüler ve muhafızlar
  buildVillage(P, x, y, coast, name) {
    const blds = [], add = (t, bx, by) => { const b = this.addBld(P.id, t, bx, by, true); b.age = 2; b.known = 1; P.blds.push(b); blds.push(b); return b; };
    const c = add('koy', x, y);
    const houses = [];
    for (let k = 0; k < 8; k++) for (let tr = 0; tr < 8; tr++) {
      const a = k / 8 * 6.283 + rand(-0.3, 0.3), d = rand(170, 310), hx = x + Math.cos(a) * d, hy = y + Math.sin(a) * d * 0.8;
      if (this.canPlace('ev', hx, hy)) { houses.push(add('ev', hx, hy)); break; }
    }
    const fields = [];
    for (let tr = 0; tr < 10 && !fields.length; tr++) {
      const a = rand(0, 6.283), fx = x + Math.cos(a) * 420, fy = y + Math.sin(a) * 340;
      if (!this.canPlace('tarla', fx, fy)) continue;
      fields.push(add('tarla', fx, fy));
      for (const dx of [RBT.tarla.w, -RBT.tarla.w, 2 * RBT.tarla.w]) if (fields.length < 3 && this.canPlace('tarla', fx + dx, fy)) fields.push(add('tarla', fx + dx, fy));
    }
    let sea = null;
    if (coast) {
      sea = this.nearestSea(x, y, 1500);
      if (sea) {
        const L = Math.hypot(x - sea[0], y - sea[1]) || 1, ux = (x - sea[0]) / L, uy = (y - sea[1]) / L;
        for (let d = 40; d < 700; d += 30) { const px = sea[0] + ux * d, py = sea[1] + uy * d; if (this.canPlace('iskele', px, py)) { add('iskele', px, py); break; } }
      }
    }
    const s = { id: this.seats.length, p: P.id, st: P.id, x, y, R: 950, cap: false, name, blds, c, port: !!sea, sea, capT: 0 };
    this.seats.push(s);
    const walk = houses.map(b => [b.x, b.y + b.h / 2 + 14]).concat(fields.map(b => [b.x, b.y]), [[x, y + 60]]);
    const role = (type, pos, extra) => { const r = Object.assign({ type, pos, seat: s }, extra || {}); P.roster.push(r); return r; };
    for (const t of ['kadin', 'cocuk', 'halk', 'halk', 'yasli', 'kadin']) {
      const r = role(t, pick(walk), { walk });
      const u = r.u = this.spawnWild(P, t, r.pos[0] + rand(-20, 20), r.pos[1] + rand(-10, 10));
      u.walk = walk; u.nc = true; u.skin = SKIN[randi(0, 3)]; u.robe = pick(['#b03a2e', '#2e6f9e', '#7d3c98', '#3f7f4f', '#8b5a2b']); u.scarf = pick(['#c0281e', '#f4efe2', '#e8b923']);
    }
    const gh = [x, y, 950];
    ['spear', 'archer', 'inf', 'spear', 'archer'].forEach((t, i) => {
      const a = i / 5 * 6.283 + 0.3, pos = [x + Math.cos(a) * 150, y + 70 + Math.sin(a) * 90];
      const r = role(t, pos, { gh });
      const u = r.u = this.spawnWild(P, t, pos[0], pos[1], pos); u.ghome = gh;
    });
    return s;
  },
  seatsOf(p) { return this.seats ? this.seats.filter(s => s.p === p).length : 0; },
  // Her saniye: savunansız kalan ve düşman birliklerinin tuttuğu yerleşim ele geçer; köyler gelir getirir, binalar onarılır
  updSeats(st) {
    for (const s of this.seats) {
      const O = this.players[s.p], foe = {};
      let own = 0, nf = 0;
      for (const u of this.unitsNear(s.x, s.y, s.R)) {
        if (!u.alive || u.aboard || u.naval || u.citizen || u.nc || civil(u) || u.type === 'koylu') continue;
        if ((u.x - s.x) ** 2 + (u.y - s.y) ** 2 > s.R * s.R) continue;
        if (u.p === s.p) { own++; continue; }
        const Q = this.players[u.p]; if (Q.wild && !Q.state) continue;
        if (!this.hostile(u.p, s.p)) continue;
        foe[u.p] = (foe[u.p] || 0) + 1; nf++;
      }
      s.threat = nf > 0;
      if (nf && s.p === 0 && this.t - (s.warnT || -99) > 30) { s.warnT = this.t; toast(`⚠ ${s.name} saldırı altında!`, 'bad'); }
      if (!own && nf) {
        let np = -1, bn = 0; for (const k in foe) if (foe[k] > bn) { bn = foe[k]; np = +k; }
        s.capT = (s.capT || 0) + st;
        const need = s.cap ? 10 : s.mine ? 8 : 5;
        if (np === 0 || s.p === 0) this.fx.push({ x: s.x, y: s.y - 150, text: `🏴 ${s.name} %${Math.min(100, Math.round(s.capT / need * 100))}`, life: 1.1 });
        if (s.capT >= need) this.transferSeat(s, np);
      } else s.capT = Math.max(0, (s.capT || 0) - st);
      if (!nf) for (const b of s.blds) if (b.alive && b.p === s.p && b.hp < b.maxhp && b.prog >= 1) b.hp = Math.min(b.maxhp, b.hp + b.maxhp * 0.01 * st);
      if (!O.wild && !s.threat && !s.cap) { O.food += 2 * st; O.wood += 1 * st; O.gold += (s.mine ? 8 : 1.5) * st; }
    }
  },
  transferSeat(s, np) {
    const op = s.p, A = this.players[op], B = this.players[np];
    for (const b of s.blds) {
      if (!b.alive || b.p !== op) continue;
      if (b.prog >= 1) { const pp = RBT[b.type].pop || 0; A.cap = Math.max(0, A.cap - pp); B.cap = Math.min(MAXPOP, B.cap + pp); }
      b.p = np; b.queue = []; b.age = b.age || A.age || 2; b.rally = null;
    }
    if (s.cap && A.walls) for (const w of A.walls) if (Math.abs(w.x1 - s.x) < s.S + 200 && Math.abs(w.y1 - s.y) < s.S + 200) w.p = np;
    for (const u of this.unitsNear(s.x, s.y, s.R)) if (u.alive && u.p === op && u.citizen && !RUT[u.type].animal) { if (!u.nopop) A.pop--; u.nopop = true; u.p = np; u.color = B.color; u.post = null; }
    s.p = np; s.capT = 0;
    if (this.selB && this.selB.p !== 0) this.selB = null;
    this.terrT = -1e9;
    if (np === 0) { toast(s.mine ? `⛏ ${s.name} maden ocağı senin! Artık saniyede +8 altın akıyor.` : `🏴 ${s.name} ${s.cap ? 'başkenti' : 'köyü'} ele geçirildi! Sınırların genişledi.`, 'good'); SFX.horn(); }
    else if (op === 0) { toast(`💔 ${s.name} ${B.name} eline geçti!`, 'bad'); SFX.horn(); }
    else if (s.cap) toast(`🏰 ${B.name}, ${A.name} başkenti ${s.name}'i aldı.`);
    if (A.state && !this.seats.some(q => q.p === op) && !A.fallen) { A.fallen = true; toast(`🏳 ${A.name} yıkıldı: bütün toprakları elden çıktı!`, np === 0 ? 'good' : undefined); }
    if (this.selB) this.panel();
  },
  // Yapay zekâ: ordusunu en yakın devlet köyüne (ya da savaşta olduğu rakibin köyüne) yollar
  aiSeatTarget(P, home) {
    if (!this.seats || !P.base) return null;
    let best = null, bd = 32000;
    for (const s of this.seats) {
      const O = this.players[s.p]; if (s.p === P.id || O.team === P.team) continue;
      if (!(O.state || (!O.wild && this.hostile(P.id, s.p)))) continue;
      if (this.compAt(s.x, s.y) !== home) continue;
      const d = Math.hypot(s.x - P.base[0], s.y - P.base[1]) * (s.cap ? 1.8 : 1);
      if (d < bd) { bd = d; best = s; }
    }
    return best ? { x: best.x, y: best.y + (best.cap ? 0 : 60), p: best.p, name: best.name } : null;
  },
  aiExtraBuild(P, has, vills) {
    const n = vills.length;
    if (n > 18 && !has('agil')) return this.aiBuild(P, 'agil');
    if (n > 20 && !has('kervansaray')) return this.aiBuild(P, 'kervansaray');
    if (n > 24 && !has('pazar')) return this.aiBuild(P, 'pazar');
    if (n > 28 && !has('demirci')) return this.aiBuild(P, 'demirci');
    if (n > 30 && !has('cami')) return this.aiBuild(P, 'cami');
    return false;
  },

  /* ================== BOĞAZİÇİ ŞEHİR DEVLETİ ================== */
  buildStrait(P) {
    const M = KITA_MASK.strait, tc = this.tc, cX0 = M[0] * tc, cX1 = M[1] * tc, cy = (M[4] + M[5]) / 2 * tc, HY = 1150, W = 1940, D = 120;
    this.straitP = P;
    Object.assign(P, { home: [(cX0 + cX1) / 2, cy], R: 3000, blds: [], walls: [], gates: [], halves: [], walk: [], hpMul: 2.4, dmgMul: 1.7, br: [cX0 - 60, cX1 + 60, M[4] * tc, M[5] * tc] });
    const add = (t, x, y) => { const b = this.addBld(P.id, t, x, y, true); P.blds.push(b); return b; };
    const role = (type, pos, extra) => { const r = Object.assign({ type, pos }, extra || {}); P.roster.push(r); return r; };
    const wallLine = (ax, ay, bx, by, nx, ny, gaps, H, ring) => {
      const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
      let parts = [[0, L]];
      for (const g of gaps) { const t = (g[0] - ax) * ux + (g[1] - ay) * uy, hw = g[2] || 80; parts = parts.flatMap(([a, b]) => t - hw > a && t + hw < b ? [[a, t - hw], [t + hw, b]] : [[a, b]]); }
      for (const [a, b] of parts) {
        const n = Math.max(1, Math.ceil((b - a) / 200));
        for (let k = 0; k < n; k++) {
          const t0 = a + (b - a) * k / n, t1 = a + (b - a) * (k + 1) / n;
          const w = { p: P.id, x1: ax + ux * t0, y1: ay + uy * t0, x2: ax + ux * t1, y2: ay + uy * t1, lvl: 3, nx, ny, ring };
          w.maxhp = w.hp = Math.round(segLen(w) * RWALL.tsur.hp * 3.5); this.walls.push(w); P.walls.push(w); H.walls.push(w);
        }
      }
    };
    const specials = [['merkez', 'kervansaray', 'pazar', 'kisla', 'okcu', 'degirmen', 'kisla', 'cami'], ['cami', 'pazar', 'ahir', 'tophane', 'kisla', 'okcu', 'kervansaray', 'degirmen']];
    for (const sd of [-1, 1]) {
      const x0 = sd < 0 ? cX0 - 60 - W : cX1 + 60, x1 = x0 + W, y0 = cy - HY, y1 = cy + HY, mx = (x0 + x1) / 2;
      const inner = sd < 0 ? x1 : x0, outer = sd < 0 ? x0 : x1, outer2 = outer + sd * D;
      const H = { x0, x1, y0, y1, sd, mx, cy, gates: [], walls: [], walk: [] };
      P.halves.push(H);
      const G = (x, y, nx, ny, dbl) => { const g = { x, y, nx, ny, ux: -ny, uy: nx, ix: x + nx * 110, iy: y + ny * 110, ox: x - nx * (dbl ? D + 140 : 140), oy: y - ny * (dbl ? D + 140 : 140), br: !dbl }; H.gates.push(g); P.gates.push(g); return g; };
      const gO = G(outer, cy, -sd, 0, true), gB = G(inner, cy, sd, 0, false), gN = G(mx, y0, 0, 1, true), gS = G(mx, y1, 0, -1, true);
      // İç sur (dört yan) ve dış sur (karaya bakan üç yan): kalın, çift sıra taş sur
      const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
      wallLine(xa, y0, xb, y0, 0, 1, [[mx, y0]], H, 1);
      wallLine(xa, y1, xb, y1, 0, -1, [[mx, y1]], H, 1);
      wallLine(outer, y0, outer, y1, -sd, 0, [[outer, cy]], H, 1);
      wallLine(inner, y0 - D, inner, y1 + D, sd, 0, [[inner, cy, 150]], H, 1);
      const xo0 = Math.min(outer2, inner), xo1 = Math.max(outer2, inner);
      wallLine(xo0, y0 - D, xo1, y0 - D, 0, 1, [[mx, y0 - D]], H, 2);
      wallLine(xo0, y1 + D, xo1, y1 + D, 0, -1, [[mx, y1 + D]], H, 2);
      wallLine(outer2, y0 - D, outer2, y1 + D, -sd, 0, [[outer2, cy]], H, 2);
      // Kuleler: köşeler ve kapı yanları
      for (const [tx, ty] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [outer2, y0 - D], [outer2, y1 + D]]) add('kule', tx + Math.sign(mx - tx) * 30, ty + Math.sign(cy - ty) * 30);
      for (const g of [gO, gB, gN, gS]) for (const s2 of [-1, 1]) add('kule', g.x + g.ux * s2 * (g.br ? 190 : 110) + g.nx * 30, g.y + g.uy * s2 * (g.br ? 190 : 110) + g.ny * 30);
      // Caddeler ve mahalleler
      H.streets = [[x0, cy - 80, W, 160], [mx - 60, y0, 120, 2 * HY], [x0, y0, W, 90], [x0, y1 - 90, W, 90], [xa, y0, 90, 2 * HY], [xb - 90, y0, 90, 2 * HY]];
      const slots = [];
      for (let yy = y0 + 200; yy < y1 - 150; yy += 235) for (let xx = x0 + 190; xx < x1 - 150; xx += 232) { if (Math.abs(yy - cy) < 150 || Math.abs(xx - mx) < 130) continue; slots.push([xx, yy]); }
      slots.sort((a, b) => Math.hypot(a[0] - mx, a[1] - cy) - Math.hypot(b[0] - mx, b[1] - cy));
      const sp = specials[sd < 0 ? 0 : 1];
      slots.forEach((s, i) => {
        if (i < sp.length) { const b = add(sp[i], s[0], s[1]); if (sp[i] === 'merkez') b.maxhp = b.hp = b.maxhp * 3; return; }
        for (const ox of [-52, 52]) add('ev', s[0] + ox, s[1] + rand(-8, 8));
      });
      for (let xx = x0 + 120; xx < x1 - 80; xx += 160) H.walk.push([xx, cy + rand(-40, 40)], [xx, y0 + 50], [xx, y1 - 50]);
      for (let yy = y0 + 120; yy < y1 - 80; yy += 180) H.walk.push([mx + rand(-30, 30), yy]);
      P.walk.push(...H.walk);
      // Ordu: surda okçular, kapılarda kalkanlılar, meydanda bölükler, toplar
      let wi = 0;
      for (const w of H.walls) { const L = segLen(w), st = w.ring === 1 ? 170 : 340; for (let d = 40; d < L - 20; d += st) { const x = lerp(w.x1, w.x2, d / L), y = lerp(w.y1, w.y2, d / L); role(wi++ % 5 < 3 ? 'archer' : 'xbow', [x + w.nx * 22, y + w.ny * 22], { wall: { x, y, ax: x + w.nx * 22, ay: y + w.ny * 22, elev: this.wallH(w), w, face: Math.sign(-w.nx) || (wi % 2 ? 1 : -1) } }); } }
      for (const g of [gO, gB, gN, gS]) for (let q2 = 0; q2 < 6; q2++) { const s2 = q2 % 2 ? 1 : -1, row = q2 >> 1; role('guard', [g.ix + g.ux * s2 * (50 + row * 18) + g.nx * row * 16, g.iy + g.uy * s2 * (50 + row * 18) + g.ny * row * 16]); }
      const sq = (type, n, x0q, y0q, cols) => { for (let q2 = 0; q2 < n; q2++) role(type, [x0q + (q2 % cols - (cols - 1) / 2) * 22, y0q + Math.floor(q2 / cols) * 22]); };
      sq('pike', 14, mx - 320, cy - 330, 7); sq('guard', 14, mx + 320, cy - 330, 7); sq('inf', 10, mx - 320, cy + 230, 5); sq('axe', 8, mx + 320, cy + 230, 4); sq('cav', 10, mx, cy + 400, 5);
      for (const [ox, oy] of [[-260, -170], [260, -170], [0, 170]]) role('cannon', [mx + ox, cy + oy]);
      for (let q2 = 0; q2 < 30; q2++) role('halk', pick(H.walk), { walk: H.walk });
      if (sd < 0) { const pal = P.blds.find(b => b.type === 'merkez'); if (pal) role('kral', [pal.x, pal.y + pal.h / 2 + 50], { boss: 1 }); }
    }
    // Ağaçları temizle
    for (const H of P.halves) for (const r of this.nearRes((H.x0 + H.x1) / 2, H.cy, 2200)) if (r.x > H.x0 - 450 && r.x < H.x1 + 450 && r.y > H.y0 - 450 && r.y < H.y1 + 450) r.del = 1;
    this.res = this.res.filter(r => !r.del); this.rebuildResGrid();
    for (const r of P.roster) {
      const at = r.wall ? [r.wall.ax, r.wall.ay] : r.pos;
      const u = r.u = this.spawnWild(P, r.type, at[0] + rand(-4, 4), at[1] + rand(-4, 4), r.wall || RUT[r.type].citizen ? null : r.pos);
      if (r.wall) u.order = Object.assign({ k: 'post' }, r.wall);
      if (r.walk) u.walk = r.walk;
    }
  },
  // Boğaz şehrinde yürüyüş: sur kapılarından ve köprüden geçerek
  straitRoute(P, u, tx, ty) {
    const hin = (x, y) => P.halves.find(H => x > H.x0 - 10 && x < H.x1 + 10 && y > H.y0 - 10 && y < H.y1 + 10) || null;
    const a = hin(u.x, u.y), b = hin(tx, ty);
    if (a === b) { u.ap = null; return; }
    const near = (H, x, y) => H.gates.slice().sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0];
    const path = [];
    if (a) { const g = near(a, b ? b.mx : tx, b ? b.cy : ty); path.push([g.ix, g.iy], [g.x, g.y], [g.ox, g.oy]); }
    if (b) { const g = near(b, a ? a.mx : u.x, a ? a.cy : u.y); path.push([g.ox, g.oy], [g.x, g.y], [g.ix, g.iy]); }
    u.ap = { tx, ty, path, pi: 0 };
  },
  straitGround(x, P, v, over) {
    const [vx0, vy0, vx1, vy1] = v, H0 = P.halves[0], H1 = P.halves[1];
    if (H1.x1 + 400 < vx0 || H0.x0 - 400 > vx1 || H0.y1 + 400 < vy0 || H0.y0 - 400 > vy1) return;
    const [bx0, bx1, by0, by1] = P.br;
    for (const H of P.halves) {
      const xa = Math.min(H.x0, H.x1), w = Math.abs(H.x1 - H.x0);
      if (over) { x.strokeStyle = P.color; x.lineWidth = 3 * over; x.strokeRect(xa, H.y0, w, H.y1 - H.y0); continue; }
      x.fillStyle = '#e2d5ae'; x.fillRect(xa - 150, H.y0 - 150, w + 300, H.y1 - H.y0 + 300);
      x.fillStyle = '#cfbc90'; for (const r of H.streets) x.fillRect(r[0], r[1], r[2], r[3]);
      x.strokeStyle = 'rgba(43,32,24,0.2)'; x.lineWidth = 1.2; x.beginPath(); for (const r of H.streets) x.rect(r[0], r[1], r[2], r[3]); x.stroke();
    }
    if (over) { x.fillStyle = P.color; x.fillRect(bx0, by0, bx1 - bx0, by1 - by0); return; }
    // Taş köprü: kemerler, korkuluklar, döşeme taşları
    x.fillStyle = 'rgba(20,40,60,0.25)'; for (let xx = bx0 + 90; xx < bx1 - 60; xx += 150) { x.beginPath(); x.ellipse(xx + 40, by1 + 26, 46, 14, 0, 0, 7); x.fill(); }
    x.fillStyle = '#cdbb94'; x.strokeStyle = INK; x.lineWidth = 2; x.fillRect(bx0, by0, bx1 - bx0, by1 - by0); x.strokeRect(bx0, by0, bx1 - bx0, by1 - by0);
    x.fillStyle = '#b8a47a'; x.beginPath(); for (let xx = bx0 + 90; xx < bx1 - 60; xx += 150) { x.moveTo(xx, by1); x.lineTo(xx, by1 + 22); x.arc(xx + 40, by1 + 22, 40, Math.PI, 0, true); x.lineTo(xx + 80, by1); } x.fill();
    x.lineWidth = 1.3; x.beginPath(); for (let xx = bx0 + 90; xx < bx1 - 60; xx += 150) { x.moveTo(xx, by1 + 22); x.arc(xx + 40, by1 + 22, 40, Math.PI, 0, true); } x.stroke();
    x.strokeStyle = 'rgba(43,32,24,0.25)'; x.lineWidth = 1; x.beginPath(); for (let yy = by0 + 24; yy < by1 - 10; yy += 18) { x.moveTo(bx0, yy); x.lineTo(bx1, yy); } for (let xx = bx0; xx < bx1; xx += 30) { x.moveTo(xx, by0 + 14); x.lineTo(xx, by1 - 14); } x.stroke();
    x.fillStyle = '#e3d6b8'; x.strokeStyle = INK; x.lineWidth = 1.4; for (const yy of [by0, by1 - 14]) { x.fillRect(bx0, yy, bx1 - bx0, 14); x.strokeRect(bx0, yy, bx1 - bx0, 14); }
    x.beginPath(); for (let xx = bx0 + 20; xx < bx1; xx += 60) for (const yy of [by0, by1 - 14]) { x.moveTo(xx, yy); x.lineTo(xx, yy - 10); } x.stroke();
  },
  // Köprü haracı: kervandan yükün %15'i, askerden 4, köylüden 1 altın. Şehirle savaştaysan haraç yok, kılıç konuşur.
  payToll(u) {
    const P = this.straitP; if (!P || u.naval) return true;
    if (u.p === P.id) return true;
    const O = this.players[u.p]; if (!O || O.wild) return true;
    if (this.hostile(u.p, P.id)) return true;
    if (u.tollT && this.t - u.tollT < 120) return true;
    if (!P.blds.some(b => b.alive && b.p === P.id && b.type === 'merkez')) return true;
    let fee;
    if (u.type === 'kervan' && u.kv) { fee = Math.ceil((u.kv.cargo || 0) * 0.15); u.kv.cargo -= fee; u.kv.value = Math.max(0, (u.kv.value || 0) - fee); }
    else {
      fee = u.type === 'koylu' || civil(u) ? 1 : 4;
      if (O.gold < fee) { if (u.p === 0 && this.t - (this.tollWarn || -99) > 10) { this.tollWarn = this.t; toast(`🌉 Boğaziçi köprüsü: geçmek için ${fee} altın haraç gerek (asker 4, köylü 1). Altının yetmiyor!`, 'bad'); } return false; }
      O.gold -= fee;
    }
    P.gold += fee; u.tollT = this.t;
    if (u.p === 0) { this.tollSum = (this.tollSum || 0) + fee; if (this.t - (this.tollToast || -99) > 12) { this.tollToast = this.t; toast(`🌉 Boğaziçi Şehir Devleti köprü haracı aldı: ${Math.round(this.tollSum)} altın (asker 4, köylü 1, kervan yükün %15'i).`); this.tollSum = 0; } }
    return true;
  },

  /* ================== KORSAN BASKINLARI ================== */
  updPirateRaid(P) {
    const R = P.raid;
    // Korsanlar adalarında yeni tayfa yetiştirir
    if ((P.crewT = (P.crewT || 0) + 1) >= 6 && P.blds.some(b => b.alive && b.type === 'korsanKale')) {
      P.crewT = 0;
      const s = P.ships.find(s => s.alive && s.p === P.id && !s.raidHold && Math.hypot(s.x - s.home[0], s.y - s.home[1]) < 1600 && s.deck.filter(c => c && c.p === P.id).length < 8);
      if (s) { const i = s.deck.indexOf(null); if (i >= 0) { const c = this.spawnWild(P, Math.random() < 0.3 ? 'korsanTufek' : 'korsan', s.x, s.y); c.skin = SKIN[randi(0, 4)]; s.deck[i] = c; c.aboard = s; c.order = { k: 'aboard' }; } }
    }
    if (!R) {
      if (!this.seats) return;
      P.raidT = (P.raidT === undefined ? rand(120, 300) : P.raidT) - 1;
      if (P.raidT > 0) return;
      P.raidT = rand(240, 420);
      const ship = P.ships.find(s => s.alive && s.p === P.id && !s.raidHold && s.order.k !== 'attack' && s.deck.filter(c => c && c.p === P.id).length >= 4);
      if (!ship) return;
      const sc = this.shipComp(ship);
      const ports = this.seats.filter(s => s.port && s.sea && !this.players[s.p].pirate && this.ncomp[this.pidx(s.sea[0], s.sea[1])] === sc && Math.hypot(s.x - P.home[0], s.y - P.home[1]) < 26000)
        .sort((a, b) => Math.hypot(a.x - P.home[0], a.y - P.home[1]) - Math.hypot(b.x - P.home[0], b.y - P.home[1])).slice(0, 3);
      if (!ports.length) return;
      const seat = pick(ports), O = this.players[seat.p], key = this.wkey(P.team, O.team), added = !this.war.has(key);
      this.war.add(key);
      ship.raidHold = true; ship.ap = null; ship.order = { k: 'unload', x: seat.x, y: seat.y, sx: seat.sea[0], sy: seat.sea[1] };
      P.raid = { ship, seat, ph: 'sail', t: 0, key, added, crew: ship.deck.filter(c => c && c.p === P.id), loot: 0 };
      if (seat.p === 0) { toast(`🏴 ${P.name} gemisi ${seat.name} limanına doğru yelken açtı!`, 'bad'); SFX.horn(); }
      return;
    }
    R.t++;
    const end = () => { R.ship.raidHold = false; if (R.added) this.war.delete(R.key); P.raid = null; if (R.seat.p === 0 && R.loot > 0) toast(`🏴 Korsanlar ${R.seat.name}'i yağmalayıp kaçtı: ${Math.round(R.loot)} altın ve yiyecek gitti.`, 'bad'); };
    if (!R.ship.alive || R.ship.p !== P.id) { if (R.added) this.war.delete(R.key); P.raid = null; return; }
    const alive = R.crew.filter(c => c.alive && c.p === P.id);
    if (R.ph === 'sail') {
      if (R.ship.order.k !== 'unload') { R.ph = 'land'; R.t = 0; if (R.seat.p === 0) toast(`🏴 Korsanlar ${R.seat.name} kıyısına çıktı!`, 'bad'); }
      else if (R.t > 420) { R.ship.order = { k: 'move', x: R.ship.home[0], y: R.ship.home[1] }; R.ph = 'back'; }
    } else if (R.ph === 'land') {
      const O = this.players[R.seat.p];
      if (!O.wild && alive.some(c => Math.hypot(c.x - R.seat.x, c.y - R.seat.y) < 650)) { const g = Math.min(O.gold, 4), f = Math.min(O.food, 4); O.gold -= g; O.food -= f; R.loot += g + f; }
      if (R.t > 45 || alive.length < Math.max(1, R.crew.length / 2)) { for (const c of alive) if (!c.aboard) { c.order = { k: 'board', s: R.ship }; c.ap = null; } R.ph = 'board'; R.t = 0; }
      else if (R.t % 8 === 0) for (const c of alive) if (!c.aboard && c.order.k === 'idle') c.order = { k: 'amove', x: R.seat.x + rand(-250, 250), y: R.seat.y + rand(-200, 200) };
    } else if (R.ph === 'board') {
      if (R.t % 5 === 0) for (const c of alive) if (!c.aboard && c.order.k !== 'board') c.order = { k: 'board', s: R.ship };
      if (alive.every(c => c.aboard === R.ship) || R.t > 40) { R.ship.order = { k: 'move', x: R.ship.home[0], y: R.ship.home[1] }; R.ship.ap = null; R.ph = 'back'; R.t = 0; }
    } else if (R.ph === 'back') {
      if (R.ship.order.k === 'idle' || Math.hypot(R.ship.x - R.ship.home[0], R.ship.y - R.ship.home[1]) < 500 || R.t > 400) end();
    }
  },

  /* ================== EŞKIYALAR ================== */
  spawnBandits(mk) {
    const NAMES = ['Kara Murat Çetesi', 'Dağ Kurtları', 'Kanlı Pala Eşkıyaları', 'Gece Baykuşları', 'Çakal Çetesi', 'Demir Yumruk Haydutları', 'Yol Kesenler', 'Kör Ali Çetesi', 'Kuzgunlar', 'Deli Hasan Haydutları', 'Boz Atlılar', 'Kanlı Dere Çetesi', 'Sırtlanlar', 'Tilki Osman Eşkıyaları'];
    const me = this.players[0].base;
    const bases = this.players.filter(p => p.base && !p.wild).map(p => p.base), Z = this.exZ || [], homes = [];
    NAMES.forEach((nm, i) => {
      let st = null;
      let near = i < 2 && !!me; // ilk iki çete senin yakınında: oyunun başında karşına çıkar
      for (let k = 0; k < 4000 && !st; k++) {
        if (near && k > 2500) near = false;
        let x = rand(3000, this.MW - 3000), y = rand(3000, this.MH - 3000);
        if (near) { const a = rand(0, 6.283), d = rand(4200, 6800) + i * 1500; x = me[0] + Math.cos(a) * d; y = me[1] + Math.sin(a) * d; }
        if (!this.bigLand(x, y) || this.terr(x, y) >= 4 || this.hiAt(x, y) || this.wet(x, y, 140) || this.bio(x, y) === 7) continue;
        if (Z.some(z => Math.hypot(z[0] - x, z[1] - y) < z[2] + 500) || bases.some(b => Math.hypot(b[0] - x, b[1] - y) < (near ? 4000 : 5500))) continue;
        if ((this.seats || []).some(s => Math.hypot(s.x - x, s.y - y) < (s.cap ? 3800 : 2300)) || homes.some(h => Math.hypot(h[0] - x, h[1] - y) < (near ? 3500 : 9000))) continue;
        st = [x, y];
      }
      if (!st) return;
      homes.push(st);
      const P = mk({ wild: 'bandit', bandit: true, outlaw: true, name: nm, icon: '🗡', color: ['#4a3a2a', '#3a2a2a', '#2a2a3a', '#4a4a2a'][i % 4], team: 600 + i, hat: 'eskiya', R: 800, regen: 25 });
      P.home = st; P.blds = [this.addBld(P.id, 'eskiyaIn', st[0], st[1], true)];
      P.types = ['eskiyaBasi', 'eskiyaAtli', 'eskiyaAtli', 'eskiya', 'eskiya', 'eskiya', 'eskiya', 'eskiya', 'eskiyaOk', 'eskiyaOk', 'eskiyaOk'];
      P.size = P.types.length; P.mode = 'rest'; P.modeT = near ? rand(70, 110) + i * 60 : rand(40, 160); P.blds[0].known = 1; P.nearMe = near;
      for (const r of this.nearRes(st[0], st[1], 300)) r.del = 1;
      for (const t of P.types) { const u = this.spawnWild(P, t, st[0] + rand(-150, 150), st[1] + 90 + rand(0, 90)); u.skin = SKIN[randi(0, 4)]; }
    });
    this.res = this.res.filter(r => !r.del); this.rebuildResGrid();
  },
  // Çete: inde dinlenir, sonra kervan avına, köy yağmasına ya da yoldaki askerlere saldırmaya çıkar
  updBandit(P) {
    const gang = (this.byP[P.id] || []).filter(u => u.alive && !u.aboard);
    const hide = P.blds.find(b => b.alive && b.p === P.id);
    if (hide && gang.length < P.size && (P.regT = (P.regT || 0) + 1) >= 25) { P.regT = 0; const u = this.spawnWild(P, pick(P.types.slice(3)), hide.x + rand(-60, 60), hide.y + hide.h / 2 + 30); u.skin = SKIN[randi(0, 4)]; }
    if (!gang.length) return;
    if (!P.spotted && this.t - (this.spotT || -99) > 40 && gang.some(u => this.isVis(u.x, u.y))) { P.spotted = true; this.spotT = this.t; toast(`🗡 ${P.name} görüldü! Eşkıyalar kervanlara, köylere ve yoldaki askerlere saldırır.`, 'bad'); }
    let cx = 0, cy = 0; for (const u of gang) { cx += u.x; cy += u.y; } cx /= gang.length; cy /= gang.length;
    const hx = P.home[0], hy = P.home[1], go = (x, y, all) => { for (const u of gang) if (all || u.order.k === 'idle' || u.order.k === 'amove' || u.order.k === 'move') { u.order = { k: 'amove', x: x + rand(-90, 90), y: y + rand(-70, 70) }; } };
    P.modeT--;
    if (P.mode === 'rest') {
      if (P.modeT > 0) return;
      if (P.nearMe && !P.hitMe) { // yakındaki çete ilk akınını sana yapar
        let t = null, bd2 = 9000; for (const u of this.byP[0] || []) if (u.alive && !u.naval && !u.aboard && !u.nopop) { const d = Math.hypot(u.x - hx, u.y - hy); if (d < bd2) { bd2 = d; t = u; } }
        if (t) { P.hitMe = true; P.mode = 'hunt'; P.tgt = t; P.modeT = 150; toast(`🗡 ${P.name} obana doğru geliyor! Askerlerini hazırla.`, 'bad'); SFX.horn(); return; }
      }
      let kv = null, bd = 8000;
      for (const u of this.units) if (u.alive && u.type === 'kervan' && !this.players[u.p].wild) { const d = Math.hypot(u.x - hx, u.y - hy); if (d < bd) { bd = d; kv = u; } }
      if (kv) { P.mode = 'hunt'; P.tgt = kv; P.modeT = 120; if (kv.p === 0) toast(`🗡 ${P.name} kervanının peşine düştü! Kervana asker ver.`, 'bad'); return; }
      const vs = (this.seats || []).filter(s => !s.cap && Math.hypot(s.x - hx, s.y - hy) < 9500 && !this.players[s.p].pirate);
      if (vs.length && Math.random() < 0.7) { const s = pick(vs); P.mode = 'raid'; P.tgt = s; P.modeT = 50; P.loot = 0; if (s.p === 0) toast(`🗡 ${P.name} ${s.name} köyüne baskın yapıyor!`, 'bad'); return; }
      const e = this.nearestEnemyUnit(hx, hy, P.id, 8000, e => !this.players[e.p].wild && !e.naval && !e.citizen);
      if (e) { P.mode = 'hunt'; P.tgt = e; P.modeT = 90; return; }
      P.modeT = rand(40, 90);
      return;
    }
    if (P.mode === 'hunt') {
      const t = P.tgt;
      if (!t || !t.alive || Math.hypot(t.x - hx, t.y - hy) > 12000 || P.modeT <= 0) { P.mode = 'home'; go(hx, hy + 120, true); return; }
      if (P.modeT % 2 === 0) go(t.x, t.y);
      return;
    }
    if (P.mode === 'raid') {
      const s = P.tgt, O = this.players[s.p];
      if (gang.some(u => Math.hypot(u.x - s.x, u.y - s.y) < 600) && !O.wild) { const g = Math.min(O.gold, 3), f = Math.min(O.food, 3); O.gold -= g; O.food -= f; P.loot += g + f; }
      if (P.modeT <= 0 || gang.length < P.size / 3) { if (s.p === 0 && P.loot > 0) toast(`🗡 Eşkıyalar ${s.name}'den ${Math.round(P.loot)} kaynak yağmalayıp çekildi.`, 'bad'); P.mode = 'home'; go(hx, hy + 120, true); return; }
      if (P.modeT % 3 === 0) go(s.x, s.y + 40);
      return;
    }
    if (P.mode === 'home') {
      if (Math.hypot(cx - hx, cy - hy) < 500 || P.modeT < -150) { P.mode = 'rest'; P.modeT = rand(60, 150); for (const u of gang) if (u.order.k !== 'attack') u.order = { k: 'idle' }; }
      else if (P.modeT % 6 === 0) go(hx, hy + 120);
    }
  },

  /* ================== KERVANLAR ================== */
  kvHome(u) {
    let best = null, bd = 1e12;
    for (const b of this.blds) { if (!b.alive || b.p !== u.p || b.prog < 1) continue; const w = b.type === 'kervansaray' ? 1 : b.type === 'merkez' || b.type === 'koy' ? 3 : 0; if (!w) continue; const d = Math.hypot(b.x - u.x, b.y - u.y) * w; if (d < bd) { bd = d; best = b; } }
    return best;
  },
  kvDests(p, home) {
    const out = [], hc = this.compAt(home.x, home.y);
    const ok = (x, y) => this.compAt(x, y) === hc && Math.hypot(x - home.x, y - home.y) > 2500;
    for (const s of this.seats || []) { const O = this.players[s.p]; if (O.outlaw || O.pirate || (s.p !== p && this.hostile(p, s.p))) continue; const x = s.x, y = s.cap ? s.y + s.S + 240 : s.y + 130; if (ok(x, y)) out.push({ x, y, name: s.name, p: s.p }); }
    for (const b of this.blds) { if (!b.alive || b.type !== 'merkez' || b.prog < 1) continue; const O = this.players[b.p]; if (O.wild || (b.p !== p && this.hostile(p, b.p)) || b === home) continue; const x = b.x, y = b.y + b.h / 2 + 70; if (ok(x, y)) out.push({ x, y, name: b.p === p ? 'kendi şehrin' : O.name, p: b.p }); }
    const S = this.straitP; if (S && !this.hostile(p, S.id)) for (const H of S.halves) { const g = H.gates.find(g => !g.br && g.ny === 0); if (g && ok(g.ox - g.nx * 80, g.oy)) out.push({ x: g.ox - g.nx * 80, y: g.oy, name: 'Boğaziçi', p: S.id }); }
    return out.sort((a, b) => Math.hypot(a.x - home.x, a.y - home.y) - Math.hypot(b.x - home.x, b.y - home.y)).filter(d => Math.hypot(d.x - home.x, d.y - home.y) < 42000).slice(0, 5);
  },
  sendKervan(u, home) {
    u.kv = u.kv || {}; u.kv.home = home; u.kv.t = 0;
    const ds = home ? this.kvDests(u.p, home) : [];
    if (!ds.length) { u.kv.ph = 'idle'; return; }
    const d = pick(ds), dist = Math.hypot(d.x - home.x, d.y - home.y), P = this.players[u.p];
    let value = 40 + dist / 120; if (d.p !== u.p) value *= 1.3; if (this.blds.some(b => b.alive && b.p === u.p && b.type === 'pazar' && b.prog >= 1)) value *= 1.25;
    Object.assign(u.kv, { dest: d, ph: 'out', value: Math.round(value), cargo: Math.round(value * 0.5), lim: dist / u.speed * 3 + 90 });
    u.order = { k: 'kv' };
    const path = this.findPath(u.x, u.y, d.x, d.y);
    u.ap = path && path.length ? { tx: d.x, ty: d.y, path, pi: 0 } : null;
    if (!P.ai && u.p === 0 && !this.kvTold) { this.kvTold = true; toast(`🐫 Kervan ${d.name} seferine çıktı. Yolda eşkıyalar saldırabilir: askerleri seçip kervana dokun, muhafız olsunlar.`); }
  },
  updKervan(u, dt, o) {
    if (!u.kv) { this.sendKervan(u, this.kvHome(u)); return; }
    const kv = u.kv;
    if (o.k === 'move' || o.k === 'amove') { if (this.moveTo(u, o.x, o.y, dt) || (u.blk || 0) > 3) u.order = { k: 'kv' }; return; }
    if (o.k !== 'kv') u.order = { k: 'kv' };
    if (!kv.home || !kv.home.alive || kv.home.p !== u.p) kv.home = this.kvHome(u);
    kv.t = (kv.t || 0) + dt;
    if (kv.ph === 'idle') { if (kv.t > 8) this.sendKervan(u, kv.home); return; }
    if (kv.ph === 'out') {
      const d = kv.dest;
      if (this.moveTo(u, d.x, d.y, dt) || Math.hypot(d.x - u.x, d.y - u.y) < 90) { kv.ph = 'trade'; kv.t = 0; }
      else if (kv.t > kv.lim) { kv.ph = 'back'; kv.t = 0; kv.cargo = Math.round(kv.cargo * 0.5); u.ap = null; }
      return;
    }
    if (kv.ph === 'trade') { if (kv.t > 6) { kv.ph = 'back'; kv.t = 0; kv.cargo = kv.value; if (kv.home) { const p = this.findPath(u.x, u.y, kv.home.x, kv.home.y + kv.home.h / 2 + 40); u.ap = p && p.length ? { tx: kv.home.x, ty: kv.home.y + kv.home.h / 2 + 40, path: p, pi: 0 } : null; } } return; }
    if (kv.ph === 'back') {
      const h = kv.home; if (!h) { kv.ph = 'idle'; return; }
      const tx = h.x, ty = h.y + h.h / 2 + 40;
      if (this.moveTo(u, tx, ty, dt) || Math.hypot(tx - u.x, ty - u.y) < 80 || kv.t > kv.lim * 1.5) {
        const P = this.players[u.p], g = Math.max(0, Math.round(kv.cargo)), f = Math.round(g * 0.25);
        P.gold += g; P.food += f;
        if (u.p === 0) { this.fx.push({ x: u.x, y: u.y - 40, text: `+${g} 💰`, life: 2 }); toast(`🐫 Kervan ${kv.dest.name} seferinden döndü: +${g} 💰 +${f} 🍖`, 'good'); SFX.coin(); }
        kv.ph = 'idle'; kv.t = 0; kv.cargo = 0;
      }
    }
  },
  robKervan(u, src) {
    const kv = u.kv, n = kv ? Math.round(kv.cargo || 0) : 0;
    const q = src && src.p !== undefined ? src.p : null;
    if (q !== null && q !== u.p && n > 0) {
      const Q = this.players[q]; if (!Q.fauna) Q.gold += n;
      if (q === 0) { toast(`💰 Kervan yağmalandı: +${n} altın!`, 'good'); this.fx.push({ x: u.x, y: u.y - 40, text: `+${n} 💰`, life: 2 }); }
    }
    if (u.p === 0 && q !== null && this.players[q].fauna) { toast(`🐺 Kervanını vahşi hayvanlar parçaladı${n ? ': ' + n + ' altınlık yük kayboldu' : ''}!`, 'bad'); return; }
    if (u.p === 0) toast(`🐫 Kervanın ${q !== null ? (this.players[q].name || 'düşman') + ' tarafından ' : ''}yağmalandı${n ? ': ' + n + ' altınlık yük gitti' : ''}!`, 'bad');
  },
  updEscort(u, dt, o) {
    const t = o.t;
    if (!t || !t.alive || t.p !== u.p) { u.order = { k: 'idle' }; return; }
    u.thinkT -= dt;
    if (u.thinkT <= 0) {
      u.thinkT = 0.4 + Math.random() * 0.3;
      const e = this.nearestEnemyUnit(t.x, t.y, u.p, 450, u.ranged ? null : landOnly);
      if (e) { u.prevOrder = o; u.order = { k: 'attack', t: e, isB: false }; return; }
    }
    const a = (u.eo || 0) * 2.4, r = 50 + ((u.eo || 0) % 3) * 22, px = t.x - (t.dir || 1) * 20 + Math.cos(a) * r, py = t.y + Math.sin(a) * r * 0.6;
    const d = Math.hypot(px - u.x, py - u.y);
    if (d > 24) this.moveTo(u, px, py, dt, Math.max(u.speed, t.speed * 1.15) * (d > 300 ? 1.2 : 1));
  },
  assignEscort(list, kv) {
    const old = this.units.filter(u => u.alive && u.order.k === 'escort' && u.order.t === kv).length;
    list.forEach((u, i) => { u.order = { k: 'escort', t: kv }; u.eo = old + i; u.ap = null; u.prevOrder = null; });
  },
  escortNear(kv, n) {
    if (!kv || !kv.alive) return;
    const l = (this.byP[0] || []).filter(u => isMil(u) && !u.king && !u.post && u.order.k !== 'escort' && u.order.k !== 'post' && Math.hypot(u.x - kv.x, u.y - kv.y) < 2600)
      .sort((a, b) => Math.hypot(a.x - kv.x, a.y - kv.y) - Math.hypot(b.x - kv.x, b.y - kv.y)).slice(0, n);
    if (!l.length) { toast('Kervanın yakınında boşta asker yok.', 'bad'); return; }
    this.assignEscort(l, kv); toast(`🛡 ${l.length} asker kervana muhafız oldu.`); this.panel();
  },
  escortClear(kv) { for (const u of this.units) if (u.alive && u.order.k === 'escort' && u.order.t === kv) u.order = { k: 'idle' }; toast('Muhafızlar kervandan ayrıldı.'); this.panel(); },
  escortAll(b) { const kvs = (this.byP[0] || []).filter(u => u.type === 'kervan' && u.kv && u.kv.home === b); if (!kvs.length) { toast('Seferde kervan yok.', 'bad'); return; } for (const k of kvs) this.escortNear(k, 4); },
  kvAuto(b) { b.auto = b.auto === false; toast(b.auto ? '🐫 Otomatik sefer açık.' : '🐫 Otomatik sefer kapalı: kervanları elle üret.'); this.panel(); },

  /* ================== KOYUN, ÇOBAN, AİLELER ================== */
  nearestOwn(u, type, R) { let best = null, bd = R; for (const e of this.unitsNear(u.x, u.y, R)) if (e.alive && e.p === u.p && e.type === type) { const d = Math.hypot(e.x - u.x, e.y - u.y); if (d < bd) { bd = d; best = e; } } return best; },
  nearestShep(u, R) { let best = null, bd = R; for (const e of this.unitsNear(u.x, u.y, R)) if (e.alive && e.p === u.p && (e.herding || e.type === 'coban')) { const d = Math.hypot(e.x - u.x, e.y - u.y); if (d < bd) { bd = d; best = e; } } return best; },
  // Köylüyü çoban yap: sürüyü otlatır (çoban ayrı birim değil, köylüdür)
  makeShep(u, fold) { u.herding = true; u.tool = 'asa'; u.resume = null; u.ap = null; u.fold = fold || u.fold; u.pas = fold ? [fold.x + rand(-160, 160), fold.y + fold.h / 2 + rand(150, 260)] : [u.x, u.y]; u.order = { k: 'idle', w: 1 }; },
  shepNear(p, x, y, fold) { let best = null, bd = 1e12; for (const u of this.byP[p] || []) { if (!u.alive || u.type !== 'koylu' || u.herding || u.aboard || u.order.k === 'build') continue; const d = Math.hypot(u.x - x, u.y - y) * (u.order.k === 'idle' ? 0.3 : 1); if (d < bd) { bd = d; best = u; } } if (best) this.makeShep(best, fold); return best; },
  shepSel() { const v = this.sel.filter(u => u.type === 'koylu' && u.p === 0); if (!v.length) return; const f = this.nearestOwnB(v[0], ['agil'], 8000); for (const u of v) this.makeShep(u, f); toast(`🐑 ${v.length} köylü çoban oldu: sürüyü otlatır. Onu bir yere götürürsen koyunlar peşinden gelir.`); this.panel(); },
  shepStop() { for (const u of this.sel) if (u.herding) { u.herding = false; u.tool = null; u.order = { k: 'idle' }; } toast('Çobanlık bırakıldı.'); this.panel(); },
  nearestOwnB(u, types, R) { let best = null, bd = R; for (const b of this.blds) if (b.alive && b.p === u.p && types.includes(b.type)) { const d = Math.hypot(b.x - u.x, b.y - u.y); if (d < bd) { bd = d; best = b; } } return best; },
  updSheep(u, dt, o) {
    if (!u.herd) { u.herd = 'koyun'; u.nc = true; u.off = rand(0, 6.283); u.offR = rand(40, 110); }
    u.thinkT -= dt;
    if (u.thinkT <= 0) {
      u.thinkT = 1 + Math.random() * 0.5;
      if (!u.shep || !u.shep.alive || u.shep.p !== u.p || Math.hypot(u.shep.x - u.x, u.shep.y - u.y) > 700) u.shep = this.nearestShep(u, 650);
      if (u.shep) this.players[u.p].food += 0.3; // otlayan koyun süt, yün, yiyecek verir
      else if (!u.fold || !u.fold.alive || u.fold.p !== u.p) u.fold = this.nearestOwnB(u, ['agil', 'merkez', 'koy'], 6000);
    }
    if (o.k === 'move' || o.k === 'amove') { if (this.moveTo(u, o.x, o.y, dt) || (u.blk || 0) > 2) u.order = { k: 'idle' }; return; }
    const c = u.shep ? [u.shep.x, u.shep.y] : u.fold ? [u.fold.x, u.fold.y + u.fold.h / 2 + 60] : null;
    if (!c) return;
    const tx = c[0] + Math.cos(u.off) * u.offR, ty = c[1] + Math.sin(u.off) * u.offR * 0.6, d = Math.hypot(tx - u.x, ty - u.y);
    if (d > (u.shep ? 50 : 110)) this.moveTo(u, tx, ty, dt, d > 300 ? u.speed * 1.7 : u.speed);
    else if (Math.random() < dt * 0.12) { u.off += rand(-0.9, 0.9); u.offR = rand(40, u.shep ? 120 : 170); }
  },
  updCoban(u, dt, o) {
    if (o.k === 'attack') o = u.order = { k: 'move', x: o.t.x, y: o.t.y };
    if (u.type === 'koylu') u.tool = 'asa';
    if (o.k === 'move' || o.k === 'amove') { if (this.moveTo(u, o.x, o.y, dt, u.speed * 0.8) || (u.blk || 0) > 2) { u.pas = [u.x, u.y]; u.order = { k: 'idle', w: rand(20, 40) }; } return; }
    if (o.k === 'graze') { if (this.moveTo(u, o.x, o.y, dt, u.speed * 0.45) || (u.blk || 0) > 2) u.order = { k: 'idle', w: rand(12, 26) }; return; }
    if (!u.pas && (!u.fold || !u.fold.alive || u.fold.p !== u.p)) u.fold = this.nearestOwnB(u, ['agil', 'merkez', 'koy'], 8000);
    o.w = (o.w === undefined ? rand(3, 8) : o.w) - dt;
    if (o.w > 0) return;
    const c = u.pas || (u.fold ? [u.fold.x, u.fold.y] : [u.x, u.y]);
    for (let k = 0; k < 6; k++) { const a = rand(0, 6.283), d = rand(150, 520), x = c[0] + Math.cos(a) * d, y = c[1] + Math.sin(a) * d * 0.7; if (!this.wet(x, y, 20) && !this.inBld(x, y, 12)) { u.order = { k: 'graze', x, y }; return; } }
    o.w = 5;
  },
  spawnFamily(b) {
    const P = this.players[b.p], lim = b.p === 0 ? 120 : this.players.length > 14 ? 3 : 12;
    P.famN = P.famN || 0; if (P.famN >= lim) return;
    const walk = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; walk.push([b.x + Math.cos(a) * rand(60, 150), b.y + b.h / 2 + Math.sin(a) * rand(30, 80)]); }
    for (const t of ['kadin', 'cocuk', Math.random() < 0.5 ? 'yasli' : 'cocuk']) {
      const u = this.spawnUnit(b.p, t, b.x + rand(-8, 8), b.y + b.h / 2 + 6);
      P.pop--; u.nopop = true; u.nc = true; u.walk = walk; u.skin = SKIN[randi(0, 3)];
      u.robe = pick(['#b03a2e', '#2e6f9e', '#7d3c98', '#3f7f4f', '#8b5a2b', '#c9a877']); u.scarf = pick(['#c0281e', '#f4efe2', '#e8b923', '#2e6f9e']);
      u.order = { k: 'idle', w: rand(0, 3) }; P.famN++;
    }
  },
  startHerds() {
    for (const P of this.players) {
      if (P.wild || !P.base) continue;
      for (const b of this.blds) if (b.alive && b.p === P.id && b.type === 'ev') this.spawnFamily(b);
      if (P.id !== 0 && this.players.length > 40) continue;
      const [bx, by] = P.base;
      const c = this.spawnUnit(P.id, 'koylu', bx - 220, by + 170); this.makeShep(c, null); c.pas = [bx - 260, by + 230];
      for (let i = 0; i < 4; i++) this.spawnUnit(P.id, 'koyun', bx - 220 + rand(-50, 50), by + 200 + rand(-30, 30));
    }
  },
  onBuilt(b) {
    const P = this.players[b.p]; if (!P || P.wild) return;
    if (b.type === 'ev') this.spawnFamily(b);
    if (b.type === 'agil' && !(this.byP[b.p] || []).some(u => u.herding)) this.shepNear(b.p, b.x, b.y, b);
    if (b.p !== 0) return;
    if (b.type === 'agil') toast('🐑 Ağıl kuruldu: koyun yetiştir. Bir köylü çobanlığa geçti; sürüyü o otlatır, çobanın yanındaki koyunlar yiyecek verir. Köylüleri seçip koyuna ya da ağıla dokunursan onlar da çoban olur.', 'good');
    if (b.type === 'kervansaray') toast('🐫 Kervansaray kuruldu: kervanlar kendiliğinden köy ve şehirlere sefere çıkar, dönünce altın getirir. Askerleri seçip kervana dokun: muhafız olurlar.', 'good');
    if (b.type === 'cami') { const R = RELIGIONS[relOf(P)]; toast(`${R.icon} ${R.bld} kuruldu: çevresindeki askerlerinin yarası sarılır.`, 'good'); }
    if (b.type === 'pazar') toast('⚖ Pazar kuruldu: altın getirir, kaynak takası yapılır, kervan kazancı %25 artar.', 'good');
    if (b.type === 'demirci') toast('⚒ Demirci kuruldu: askerlerinin kılıcını ve zırhını güçlendir.', 'good');
  },

  /* ================== YÜKSELTMELER, PAZAR ================== */
  applyUp(u, P) { const U = P.up; if (U.dmg) u.dmg *= 1 + 0.1 * U.dmg; if (U.hp) { u.maxhp = Math.round(u.maxhp * (1 + 0.1 * U.hp)); u.hp = u.maxhp; } if (U.arm) u.armorTier = Math.min(3, (u.armorTier || 0) + U.arm); },
  upCost(P, k) { const lv = (P.up && P.up[k]) || 0; return { gold: 120 * (lv + 1), wood: 80 * (lv + 1) }; },
  upgrade(k, p = 0) {
    const P = this.players[p]; P.up = P.up || { dmg: 0, hp: 0, arm: 0 };
    if (P.up[k] >= UPG[k].max) return false;
    const cost = this.upCost(P, k);
    if (!this.afford(p, cost)) { if (p === 0) toast('Yeterli kaynak yok.', 'bad'); return false; }
    this.pay(p, cost); P.up[k]++;
    for (const u of this.byP[p] || []) if (isMil(u)) {
      if (k === 'dmg') u.dmg *= (1 + 0.1 * P.up.dmg) / (1 + 0.1 * (P.up.dmg - 1));
      else if (k === 'hp') { const f = (1 + 0.1 * P.up.hp) / (1 + 0.1 * (P.up.hp - 1)); u.maxhp = Math.round(u.maxhp * f); u.hp *= f; }
      else u.armorTier = Math.min(3, (u.armorTier || 0) + 1);
    }
    if (p === 0) { toast(`⚒ ${UPG[k].name} ${P.up[k]}. seviye: bütün askerlerinde ${UPG[k].desc}.`, 'good'); SFX.coin(); this.panel(); }
    return true;
  },
  trade(from, to, n) {
    const P = this.players[0];
    if (P[from] < n) { toast('Yeterli kaynak yok.', 'bad'); return; }
    const rate = { gold: { food: 1.4, wood: 1.4 }, food: { gold: 0.6, wood: 0.9 }, wood: { gold: 0.6, food: 0.9 } }[from][to], g = Math.round(n * rate);
    P[from] -= n; P[to] += g; toast(`⚖ Pazar: ${n} ${RICON[from]} → ${g} ${RICON[to]}`); SFX.coin(); this.hud();
  },

  /* ================== HER SANİYE ================== */
  updExtra(dt) {
    this.exT = (this.exT || 0) + dt; if (this.exT < 1) return;
    const st = this.exT; this.exT = 0;
    if (this.seats) this.updSeats(st);
    for (const b of this.blds) {
      if (!b.alive || b.prog < 1) continue;
      const t = b.type; if (t !== 'cami' && t !== 'pazar' && t !== 'kervansaray' && t !== 'agil' && t !== 'demirci') continue;
      const P = this.players[b.p];
      if (t === 'cami') { for (const u of this.unitsNear(b.x, b.y, 600)) if (u.alive && u.p === b.p && u.hp < u.maxhp && !u.naval && !u.machine) u.hp = Math.min(u.maxhp, u.hp + u.maxhp * 0.02 * st); continue; }
      if (P.wild) continue;
      if (t === 'pazar') P.gold += 1 * st;
      else if (t === 'kervansaray') {
        b.kvT = (b.kvT === undefined ? rand(2, 6) : b.kvT) - st;
        if (b.kvT > 0) continue;
        b.kvT = 10;
        if (b.auto === false) continue;
        const act = (this.byP[b.p] || []).filter(u => u.type === 'kervan' && u.kv && u.kv.home === b).length;
        if (act < 2 && P.pop < P.cap && this.afford(b.p, RUT.kervan.cost)) {
          this.pay(b.p, RUT.kervan.cost);
          const u = this.spawnUnit(b.p, 'kervan', b.x + rand(-30, 30), b.y + b.h / 2 + 24);
          this.sendKervan(u, b);
        }
      } else if (t === 'agil' && P.ai && !b.queue.length) {
        const mine = this.byP[b.p] || [];
        if (!mine.some(u => u.herding)) this.shepNear(b.p, b.x, b.y, b);
        else if (mine.filter(u => u.type === 'koyun').length < 6 && P.food > 250) this.train(b, 'koyun', 1);
      } else if (t === 'demirci' && P.ai && P.gold > 800 && Math.random() < 0.03) this.upgrade(pick(['dmg', 'hp', 'arm']), b.p);
    }
  },

  /* ================== TARLA: bitişik buğday ================== */
  fieldNb(b) {
    const nb = [0, 0, 0, 0], C = 160, gx = (b.x / C) | 0, gy = (b.y / C) | 0;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const l = this.bgrid && this.bgrid.get((gx + i) * 10000 + gy + j); if (!l) continue;
      for (const o of l) {
        if (o === b || !o.alive || o.type !== 'tarla') continue;
        const dx = o.x - b.x, dy = o.y - b.y;
        if (Math.abs(dy) < 4) { if (Math.abs(dx + (b.w + o.w) / 2) < 5) nb[0] = 1; if (Math.abs(dx - (b.w + o.w) / 2) < 5) nb[1] = 1; }
        if (Math.abs(dx) < 4) { if (Math.abs(dy + (b.h + o.h) / 2) < 5) nb[2] = 1; if (Math.abs(dy - (b.h + o.h) / 2) < 5) nb[3] = 1; }
      }
    }
    return nb;
  },
  snapField(x, y) {
    const W = RBT.tarla.w, H = RBT.tarla.h, C = 160, gx = (x / C) | 0, gy = (y / C) | 0, seen = new Set();
    let best = null, bd = 110;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const l = this.bgrid && this.bgrid.get((gx + i) * 10000 + gy + j); if (!l) continue;
      for (const b of l) {
        if (seen.has(b) || !b.alive || b.type !== 'tarla' || b.p !== 0) continue; seen.add(b);
        for (const [dx, dy] of [[W, 0], [-W, 0], [0, H], [0, -H]]) { const sx = b.x + dx, sy = b.y + dy, d = Math.hypot(sx - x, sy - y); if (d < bd && this.canPlace('tarla', sx, sy)) { bd = d; best = [sx, sy]; } }
      }
    }
    return best || [x, y];
  },
  drawWheat(x, b) {
    if (b.id) { if (!b.nb || this.t - (b.nbT || -9) > 2 || this.t < b.nbT) { b.nb = this.fieldNb(b); b.nbT = this.t; } } else b.nb = this.fieldNb(b);
    const nb = b.nb, x0 = b.x - b.w / 2, y0 = b.y - b.h / 2, x1 = x0 + b.w, y1 = y0 + b.h, young = b.prog < 1;
    x.fillStyle = young ? '#b9a06a' : '#e0b94a'; x.fillRect(x0 - (nb[0] ? 1 : 0), y0 - (nb[2] ? 1 : 0), b.w + (nb[0] ? 1 : 0) + (nb[1] ? 1 : 0), b.h + (nb[2] ? 1 : 0) + (nb[3] ? 1 : 0));
    // Dünya ızgarasına hizalı başak sıraları: yan yana tarlalar tek tarla gibi görünür
    const t = this.t || 0, st = x.strokeStyle;
    x.strokeStyle = young ? '#8f7a48' : '#b08422'; x.lineWidth = 1.1; x.beginPath();
    const heads = [];
    for (let yy = Math.ceil((y0 + 6) / 8) * 8; yy < y1 - 1; yy += 8) {
      const row = Math.round(yy / 8), off = (row % 2) * 3;
      for (let xx = Math.ceil((x0 + 3 - off) / 6) * 6 + off; xx < x1 - 2; xx += 6) { const sw = Math.sin(t * 1.6 + xx * 0.04 + yy * 0.02) * 1.3; x.moveTo(xx, yy + 3); x.lineTo(xx + sw, yy - 4); if (!young) heads.push(xx + sw, yy - 5); }
    }
    x.stroke();
    if (heads.length) { x.fillStyle = '#c8961e'; x.beginPath(); for (let i = 0; i < heads.length; i += 2) { x.moveTo(heads[i] + 1.4, heads[i + 1]); x.ellipse(heads[i], heads[i + 1], 1.4, 2.6, 0, 0, 7); } x.fill(); }
    // Kenarlar: sadece komşu tarlası olmayan yanlarda çit/sınır
    x.strokeStyle = INK; x.lineWidth = 1.5; x.beginPath();
    if (!nb[0]) { x.moveTo(x0, y0); x.lineTo(x0, y1); }
    if (!nb[1]) { x.moveTo(x1, y0); x.lineTo(x1, y1); }
    if (!nb[2]) { x.moveTo(x0, y0); x.lineTo(x1, y0); }
    if (!nb[3]) { x.moveTo(x0, y1); x.lineTo(x1, y1); }
    x.stroke();
    x.strokeStyle = 'rgba(122,82,51,0.55)'; x.lineWidth = 2; x.beginPath();
    if (!nb[3]) { x.moveTo(x0 + 2, y1 + 2); x.lineTo(x1 - 2, y1 + 2); }
    x.stroke(); x.strokeStyle = st;
  },

  /* ================== ÇİZİM ================== */
  drawNew(x, b, P) {
    if ((b.type === 'ocak' || b.type === 'kuyu' || b.type === 'izabe') && !b.big) { const by = b.y + b.h / 2; x.save(); x.translate(b.x, by); x.scale(1.65, 1.65); x.translate(-b.x, -by); const r = this.drawNew(x, Object.assign({}, b, { big: 1, h: 0, y: by }), P); x.restore(); return r; }
    const bx = b.x, by = b.y + b.h / 2, col = P ? P.color : '#c0392b';
    switch (b.type) {
      case 'cami': Mabet.draw(x, bx, by, relOf(P), col); return true;
      case 'pazar':
        Town.draw(x, 'pazar', bx - 28, by - 6, 1.9); Town.draw(x, 'pazar', bx + 26, by + 2, 1.9, 0, 'islam', 3);
        BA.sack(x, bx - 50, by + 2); BA.sack(x, bx + 52, by - 2); BA.goldPile(x, bx, by - 2);
        BA.flag(x, bx - 6, by - 36, 20, col);
        return true;
      case 'kervansaray':
        Town.draw(x, 'kervan', bx - 8, by, 3.3);
        BA.flag(x, bx - 60, by - 56, 18, col);
        x.save(); x.translate(bx + 50, by + 2); x.scale(0.75, 0.75); Myth.pack(x, { ph: 0.5, camel: true, color: col }); x.restore();
        return true;
      case 'demirci':
        Town.draw(x, 'demirci', bx - 8, by, 2.7);
        BA.lw(x, 1.2); x.beginPath(); x.rect(bx + 22, by - 12, 16, 7); BA.fl(x, '#5b5f63'); x.beginPath(); x.rect(bx + 27, by - 5, 6, 5); BA.fl(x, '#5b5f63');
        BA.rack(x, bx - 40, by);
        return true;
      case 'agil': {
        const cx = bx + 8, cy = by - 22;
        BA.timber(x, bx - 38, by - 30, 34, 16, col, { roofH: 16, win: 0, door: true });
        for (const [sx, sy] of [[cx - 18, cy + 4], [cx + 6, cy - 6], [cx + 22, cy + 8], [cx - 2, cy + 12]]) Myth.sheep(x, sx, sy);
        BA.lw(x, 1.3); x.beginPath();
        for (let a = 0; a < 6.283; a += 0.42) { const px = cx + Math.cos(a) * 48, py = cy + Math.sin(a) * 22; x.moveTo(px, py + 4); x.lineTo(px, py - 8); }
        x.stroke(); x.beginPath(); x.ellipse(cx, cy - 4, 48, 22, 0, 0, 7); x.stroke(); x.beginPath(); x.ellipse(cx, cy + 1, 48, 22, 0, 0, 7); x.stroke();
        return true;
      }
      case 'ocak': {
        const t = this.t || 0;
        // kayalık tepe ve galeri ağzı
        x.strokeStyle = INK; x.lineWidth = 1.6; x.fillStyle = '#9d8f7c';
        x.beginPath(); x.moveTo(bx - 92, by); x.lineTo(bx - 78, by - 52); x.lineTo(bx - 40, by - 86); x.lineTo(bx - 6, by - 74); x.lineTo(bx + 22, by - 98); x.lineTo(bx + 58, by - 66); x.lineTo(bx + 90, by); x.closePath(); x.fill(); x.stroke();
        x.strokeStyle = 'rgba(43,32,24,0.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(bx - 60, by - 56); x.lineTo(bx - 44, by - 40); x.moveTo(bx + 30, by - 80); x.lineTo(bx + 44, by - 58); x.moveTo(bx - 20, by - 70); x.lineTo(bx - 28, by - 56); x.stroke();
        x.fillStyle = '#1b1410'; x.beginPath(); x.moveTo(bx - 30, by); x.lineTo(bx - 30, by - 36); x.quadraticCurveTo(bx, by - 52, bx + 30, by - 36); x.lineTo(bx + 30, by); x.closePath(); x.fill();
        BA.lw(x, 1.4); x.fillStyle = '#8a5a2b';
        for (const s of [-1, 1]) { x.beginPath(); x.rect(bx + s * 33 - 4, by - 44, 8, 44); x.fill(); x.stroke(); }
        x.beginPath(); x.rect(bx - 40, by - 50, 80, 9); x.fill(); x.stroke();
        x.fillStyle = '#ffd36b'; x.beginPath(); x.arc(bx - 22, by - 30, 3, 0, 7); x.fill(); x.beginPath(); x.arc(bx + 22, by - 30, 3, 0, 7); x.fill();
        // kuyu kulesi ve dönen çark
        const hx = bx + 60, hy = by - 2; x.strokeStyle = INK; x.lineWidth = 2.2;
        x.beginPath(); x.moveTo(hx - 18, hy); x.lineTo(hx, hy - 112); x.lineTo(hx + 18, hy); x.moveTo(hx - 12, hy - 36); x.lineTo(hx + 12, hy - 36); x.moveTo(hx - 7, hy - 72); x.lineTo(hx + 7, hy - 72); x.moveTo(hx, hy - 112); x.lineTo(hx - 30, hy - 30); x.stroke();
        x.lineWidth = 1.6; x.fillStyle = '#c9a877'; x.beginPath(); x.arc(hx, hy - 112, 13, 0, 7); x.fill(); x.stroke();
        x.beginPath(); for (let k = 0; k < 4; k++) { const a = t * 1.6 + k * 0.785; x.moveTo(hx - Math.cos(a) * 13, hy - 112 - Math.sin(a) * 13); x.lineTo(hx + Math.cos(a) * 13, hy - 112 + Math.sin(a) * 13); } x.stroke();
        x.lineWidth = 0.8; x.beginPath(); x.moveTo(hx + 13, hy - 112); x.lineTo(hx + 13, hy - 30 - Math.sin(t * 0.8) * 20); x.stroke();
        // vagon, altın yığını, bayrak
        x.fillStyle = '#5b5f63'; x.lineWidth = 1.2; x.beginPath(); x.rect(bx - 74, by - 18, 30, 14); x.fill(); x.stroke(); x.fillStyle = '#2b2018'; x.beginPath(); x.arc(bx - 66, by - 3, 3.5, 0, 7); x.arc(bx - 52, by - 3, 3.5, 0, 7); x.fill();
        x.fillStyle = '#e8b923'; x.beginPath(); x.ellipse(bx - 59, by - 19, 13, 6, 0, Math.PI, 0); x.fill(); x.stroke();
        BA.goldPile(x, bx - 6, by + 8); BA.goldPile(x, bx + 16, by + 10);
        BA.flag(x, bx - 40, by - 86, 34, col, true);
        return true;
      }
      case 'kuyu': {
        const t = this.t || 0;
        x.fillStyle = '#a49686'; x.strokeStyle = INK; x.lineWidth = 1.2; x.beginPath(); x.moveTo(bx - 46, by); x.quadraticCurveTo(bx - 10, by - 26, bx + 46, by); x.closePath(); x.fill(); x.stroke();
        x.fillStyle = '#1b1410'; x.beginPath(); x.ellipse(bx, by - 6, 16, 6, 0, 0, 7); x.fill();
        x.lineWidth = 2.2; x.beginPath(); x.moveTo(bx - 26, by - 2); x.lineTo(bx - 4, by - 86); x.lineTo(bx + 4, by - 86); x.lineTo(bx + 26, by - 2); x.moveTo(bx - 19, by - 30); x.lineTo(bx + 19, by - 30); x.moveTo(bx - 12, by - 58); x.lineTo(bx + 12, by - 58); x.moveTo(bx - 19, by - 30); x.lineTo(bx + 12, by - 58); x.stroke();
        x.lineWidth = 1.5; x.fillStyle = '#c9a877'; x.beginPath(); x.arc(bx, by - 90, 11, 0, 7); x.fill(); x.stroke();
        x.beginPath(); for (let k = 0; k < 3; k++) { const a = t * 2 + k * 1.05; x.moveTo(bx - Math.cos(a) * 11, by - 90 - Math.sin(a) * 11); x.lineTo(bx + Math.cos(a) * 11, by - 90 + Math.sin(a) * 11); } x.stroke();
        const ky = by - 50 + Math.sin(t * 0.9) * 34; x.lineWidth = 0.8; x.beginPath(); x.moveTo(bx + 11, by - 90); x.lineTo(bx + 11, ky); x.stroke();
        x.fillStyle = '#6b4a2b'; x.lineWidth = 1; x.beginPath(); x.rect(bx + 6, ky, 10, 8); x.fill(); x.stroke();
        BA.goldPile(x, bx + 34, by + 4);
        return true;
      }
      case 'izabe': {
        const t = this.t || 0;
        BA.wall(x, bx - 50, by - 30, 40, 30);
        x.strokeStyle = INK; x.lineWidth = 1.6; x.fillStyle = '#b8a48a';
        x.beginPath(); x.moveTo(bx - 8, by); x.lineTo(bx - 2, by - 64); x.lineTo(bx + 30, by - 64); x.lineTo(bx + 38, by); x.closePath(); x.fill(); x.stroke();
        x.beginPath(); x.rect(bx + 6, by - 98, 16, 34); x.fill(); x.stroke();
        x.strokeStyle = 'rgba(43,32,24,0.35)'; x.lineWidth = 0.8; x.beginPath(); for (let yy = by - 56; yy < by; yy += 10) { x.moveTo(bx - 4, yy); x.lineTo(bx + 34, yy); } x.stroke();
        const g = 0.6 + Math.sin(t * 6 + b.id) * 0.25; x.fillStyle = `rgba(255,${Math.round(120 + 60 * g)},40,${0.85})`; x.beginPath(); x.moveTo(bx + 4, by); x.quadraticCurveTo(bx + 15, by - 26, bx + 26, by); x.closePath(); x.fill();
        x.fillStyle = 'rgba(255,160,60,0.25)'; x.beginPath(); x.ellipse(bx + 15, by + 2, 30, 8, 0, 0, 7); x.fill();
        x.fillStyle = 'rgba(90,86,84,0.35)'; for (let k = 0; k < 4; k++) { const q = (t * 0.35 + k / 4) % 1; x.beginPath(); x.arc(bx + 14 + Math.sin(q * 5 + k) * 8 + q * 22, by - 104 - q * 70, 7 + q * 14, 0, 7); x.fill(); }
        x.fillStyle = '#e8b923'; x.strokeStyle = INK; x.lineWidth = 1; for (let k = 0; k < 3; k++) { x.beginPath(); x.rect(bx + 44 + k * 4, by - 6 - k * 5, 16, 5); x.fill(); x.stroke(); }
        return true;
      }
      case 'koy':
        BA.timber(x, bx - 8, by - 8, 72, 32, col, { roofH: 30, win: 3, smoke: true });
        BA.lw(x, 1.3); x.beginPath(); x.ellipse(bx + 44, by - 4, 10, 5, 0, 0, 7); BA.fl(x, '#9a8b70'); x.beginPath(); x.moveTo(bx + 36, by - 4); x.lineTo(bx + 36, by - 22); x.lineTo(bx + 52, by - 22); x.lineTo(bx + 52, by - 4); x.stroke();
        BA.flag(x, bx - 50, by - 4, 52, col);
        return true;
    }
    return false;
  },
  drawHideout(x, b) {
    const bx = b.x, by = b.y + b.h / 2;
    x.strokeStyle = INK; x.lineWidth = 1.4; x.fillStyle = '#9a8b70';
    x.beginPath(); x.moveTo(bx - 66, by - 4); x.lineTo(bx - 52, by - 48); x.lineTo(bx - 22, by - 66); x.lineTo(bx + 6, by - 52); x.lineTo(bx + 22, by - 28); x.lineTo(bx + 24, by - 4); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(43,32,24,0.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(bx - 44, by - 40); x.lineTo(bx - 30, by - 30); x.moveTo(bx - 4, by - 46); x.lineTo(bx + 8, by - 30); x.stroke();
    x.fillStyle = '#2b2018'; x.beginPath(); x.ellipse(bx - 22, by - 4, 15, 20, 0, Math.PI, 0); x.fill();
    BA.tent(x, bx + 46, by - 2, 46, 30, '#5a4a3a');
    Myth.deco(x, { k: 'fire', x: bx + 6, y: by + 12, s: 0.9 });
    x.strokeStyle = INK; x.lineWidth = 1.6; x.beginPath(); x.moveTo(bx + 76, by + 6); x.lineTo(bx + 76, by - 38); x.stroke(); Myth.skull(x, bx + 76, by - 42, 1);
    x.lineWidth = 1.5; x.beginPath(); x.moveTo(bx - 22, by - 66); x.lineTo(bx - 22, by - 100); x.stroke();
    x.fillStyle = '#1e1a18'; x.beginPath(); x.moveTo(bx - 22, by - 100); x.lineTo(bx + 2, by - 93); x.lineTo(bx - 22, by - 85); x.closePath(); x.fill(); x.stroke();
  },
  drawKervan(x, u) {
    const d = u.dir || 1;
    x.save(); x.scale(d, 1);
    x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.moveTo(20, -26); x.lineTo(-30, -26); x.lineTo(-76, -26); x.stroke();
    for (let i = 2; i >= 0; i--) { x.save(); x.translate(-i * 48 - 8, (i % 2) * 2); Myth.pack(x, { ph: (u.ph || 0) + i * 1.3, camel: true, color: u.color, robe: ['#b03a2e', '#2e6f9e', '#7d3c98'][(i + u.id) % 3] }); x.restore(); }
    x.save(); x.translate(30, 0); Myth.person(x, { type: 'halk', id: u.id * 2 + 1, ph: u.ph, skin: '#d6ab7c', robe: '#7a5233', hat: u.hat, color: u.color }, Math.sin(u.ph || 0)); x.restore();
    x.lineWidth = 1.4; x.beginPath(); x.moveTo(-14, -44); x.lineTo(-14, -78); x.stroke();
    x.fillStyle = u.color; x.beginPath(); x.moveTo(-14, -78); x.lineTo(4, -72); x.lineTo(-14, -66); x.closePath(); x.fill(); x.stroke();
    x.restore();
  },
  drawSeatNames(x, a) {
    if (!this.seats || a <= 0) return;
    const k = this.dpr; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = a;
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    for (const s of this.seats) {
      const [sx, sy] = this.toScreen(s.x, s.y - (s.cap ? s.S + 170 : s.mine ? 330 : 200)); if (sx < -120 || sy < -30 || sx > this.W + 120 || sy > this.H + 30) continue;
      const O = this.players[s.p], nm = (s.cap ? '★ ' : s.mine ? '⛏ ' : s.port ? '⚓ ' : '⌂ ') + s.name;
      x.font = `${s.cap || s.mine ? 'bold ' : ''}italic ${Math.round((s.cap ? 14 : s.mine ? 13 : 11) * k)}px Georgia, serif`;
      x.strokeStyle = 'rgba(244,234,208,0.92)'; x.lineWidth = 4 * k; x.strokeText(nm, sx, sy);
      x.fillStyle = INK; x.fillText(nm, sx, sy);
      const w = x.measureText(nm).width / 2; x.strokeStyle = O.color; x.lineWidth = 2.2 * k; x.beginPath(); x.moveTo(sx - w, sy + 8 * k); x.lineTo(sx + w, sy + 8 * k); x.stroke();
      if (s.capT > 0) { const need = s.cap ? 10 : s.mine ? 8 : 5; x.fillStyle = 'rgba(43,32,24,0.5)'; x.fillRect(sx - 30 * k, sy + 12 * k, 60 * k, 4 * k); x.fillStyle = '#c0281e'; x.fillRect(sx - 30 * k, sy + 12 * k, 60 * k * Math.min(1, s.capT / need), 4 * k); }
    }
    for (const m of this.mineZ || []) {
      const [sx, sy] = this.toScreen(m[0], m[1] - m[2] * 0.62); if (sx < -150 || sy < -30 || sx > this.W + 150 || sy > this.H + 30) continue;
      x.font = `bold italic ${Math.round(13 * k)}px Georgia, serif`; const nm = '⛏ BÜYÜK MADEN BÖLGESİ';
      x.strokeStyle = 'rgba(244,234,208,0.92)'; x.lineWidth = 4 * k; x.strokeText(nm, sx, sy); x.fillStyle = '#7a5a12'; x.fillText(nm, sx, sy);
    }
    x.restore();
  },
  panelExtra() {
    const b = this.selB, P = this.players[0];
    if (b && b.alive && b.p === 0 && b.prog >= 1) {
      const seat = this.seats && this.seats.find(s => s.c === b || (s.cap && s.blds.includes(b) && b.type === 'merkez'));
      let h = seat ? `<div class="rp-row"><small>${seat.cap ? '★ Başkent' : seat.mine ? '⛏ Maden ocağı' : '⌂ Köy'}: <b>${esc(seat.name)}</b>${seat.cap ? '' : seat.mine ? ' · saniyede +8💰 +2🍖 +1🪵 getirir' : ' · saniyede +2🍖 +1🪵 +1.5💰 getirir'}</small></div>` : '';
      if (b.type === 'kervansaray') {
        const act = (this.byP[0] || []).filter(u => u.type === 'kervan' && u.kv && u.kv.home === b);
        h += `<div class="rp-row"><small>🐫 Seferdeki kervan: <b>${act.length}</b>/2. Kervanlar kendiliğinden köy ve şehirlere sefere çıkar; dönünce altın getirir. Saldırıya uğrarsa yükü saldıranın olur.</small><button onclick="RTS.kvAuto(RTS.selB)">${b.auto === false ? '☐' : '☑'} Otomatik sefer</button><button onclick="RTS.escortAll(RTS.selB)">🛡 Her kervana 4 asker</button></div>`;
      } else if (b.type === 'pazar') {
        h += `<div class="rp-row"><small>⚖ Takas (pazar ayrıca saniyede +1 💰 verir, kervan kazancı +%25):</small>` + [['food', 'gold'], ['wood', 'gold'], ['gold', 'food'], ['gold', 'wood'], ['wood', 'food'], ['food', 'wood']].map(([a, c]) => `<button onclick="RTS.trade('${a}','${c}',100)">100${RICON[a]}→${RICON[c]}</button>`).join('') + `</div>`;
      } else if (b.type === 'demirci') {
        P.up = P.up || { dmg: 0, hp: 0, arm: 0 };
        h += `<div class="rp-row">` + Object.keys(UPG).map(k => P.up[k] >= UPG[k].max ? `<small>${UPG[k].name}: en üst seviye</small>` : `<button onclick="RTS.upgrade('${k}')">${UPG[k].name} ${P.up[k] + 1}. sv<br><small>${UPG[k].desc} · ${this.costTxt(this.upCost(P, k))}</small></button>`).join('') + `</div>`;
      } else if (b.type === 'cami') h += `<div class="rp-row"><small>${RELIGIONS[relOf(P)].icon} ${RELIGIONS[relOf(P)].bld} (${relOf(P)}): çevresindeki (600 adım) askerlerinin yarası her saniye sarılır.</small></div>`;
      else if (b.type === 'agil') { const m = this.byP[0] || []; h += `<div class="rp-row"><small>🐑 Koyun: <b>${m.filter(u => u.type === 'koyun').length}</b> · Çoban köylü: <b>${m.filter(u => u.herding).length}</b>. Çobanın yanındaki her koyun yiyecek verir; çobanı otlağa götür, sürü peşinden gelir.</small><button onclick="RTS.shepNear(0,RTS.selB.x,RTS.selB.y,RTS.selB);RTS.panel()">🧑‍🌾 Bir köylüyü çoban yap</button></div>`; }
      return h;
    }
    if (!b && this.sel.length) {
      let h = '';
      const kvs = this.sel.filter(u => u.type === 'kervan');
      if (kvs.length) {
        const u = kvs[0], kv = u.kv || {}, esc2 = this.units.filter(e => e.alive && e.order.k === 'escort' && e.order.t === u).length;
        const ph = { out: `${esc(kv.dest ? kv.dest.name : '')} yolunda`, trade: 'ticaret yapıyor', back: 'eve dönüyor', idle: 'bekliyor' }[kv.ph] || 'bekliyor';
        h += `<div class="rp-row"><small>🐫 Kervan ${ph} · yük ${Math.round(kv.cargo || 0)} 💰 · muhafız ${esc2}</small><button onclick="RTS.escortNear(RTS.sel.find(u=>u.type==='kervan'),6)">🛡 Yakındaki 6 askeri ver</button>${esc2 ? `<button onclick="RTS.escortClear(RTS.sel.find(u=>u.type==='kervan'))">Muhafızları çek</button>` : ''}</div>`;
      }
      if (this.sel.some(u => u.herding)) h += `<div class="rp-row"><small>🐑 Çobanı otlağa götür: koyunlar peşinden gelir, otladıkça yiyecek verir.</small><button onclick="RTS.shepStop()">Çobanlığı bırak</button></div>`;
      else if (this.sel.some(u => u.type === 'koylu') && (this.byP[0] || []).some(u => u.type === 'koyun')) h += `<div class="rp-row"><button onclick="RTS.shepSel()">🐑 Seçili köylüleri çoban yap</button></div>`;
      if (this.sel.some(isMil) && (this.byP[0] || []).some(u => u.type === 'kervan')) h += `<div class="rp-row"><small>🛡 Kervanına dokun: seçili askerler ona muhafız olur.</small></div>`;
      return h;
    }
    return '';
  }
});

// Mevcut motor işlevlerine eklemeler
(() => {
  const _start = RTS.start, _tap = RTS.tap, _panel = RTS.panel, _cr = RTS.cityRoute, _rg = RTS.realmGround, _mb = Myth.bld;
  RTS.start = function (o) {
    this.seats = null; this.seatTG = null; this.straitP = null; this.mineZ = null; this.exZ = null; this.exT = 0; this.tollSum = 0; this.kvTold = false;
    _start.call(this, o);
    const P0 = this.players[0]; P0.flagURL = P0.flag && typeof Flag !== 'undefined' ? Flag.url(P0.flag, 60, 40) : null;
    for (const p of this.players) if (!p.religion && !p.fauna) p.religion = CUL_REL[p.culture] || 'İslam';
    if (this.kita && this.seats) {
      const me = this.players[0].base, near = me && this.seats.filter(s => !s.cap && !s.mine).sort((a, b) => Math.hypot(a.x - me[0], a.y - me[1]) - Math.hypot(b.x - me[0], b.y - me[1]))[0];
      if (near) { const dx = near.x - me[0], dy = near.y - me[1], DIR = ['doğusunda', 'güneydoğusunda', 'güneyinde', 'güneybatısında', 'batısında', 'kuzeybatısında', 'kuzeyinde', 'kuzeydoğusunda'], k = ((Math.round(Math.atan2(dy, dx) / 0.785) % 8) + 8) % 8;
        setTimeout(() => toast(`⌂ En yakın köy ${near.name} (${this.players[near.p].name}): obanın ${DIR[k]}, ~${Math.round(Math.hypot(dx, dy) / 100) * 100} adım. Sağ alttaki haritada köyler nokta ★ başkentler, ◆ madenler, ✕ eşkıya inleri.`), 7000); }
      setTimeout(() => toast('🏰 Kıta 10 büyük devlete bölünmüş: her birinin surlu başkenti ve köyleri var. Sen göçebesin: savaş açıp köy ve şehirleri ele geçirdikçe sınırların büyür (savunanları yen, birliklerin meydanda kalsın).'), 14000);
      setTimeout(() => toast('🐫 Kervansaray kur, kervanlar sefere çıksın. 🗡 Yollarda eşkıyalar var: kervana asker ver. 🌉 Boğaziçi köprüsünden geçene haraç alınır. ⛏ İki büyük maden bölgesi altın dolu.'), 20000);
    }
  };
  RTS.tap = function (wx, wy, right) {
    if (!this.tool && !right && this.sel.length && !this.rallyMode && !this.migrateB) {
      const h = this.pickAt(wx, wy);
      const sv = this.sel.filter(u => u.type === 'koylu' && u.p === 0);
      if (sv.length && sv.length === this.sel.length && ((h.u && h.u.type === 'koyun' && h.u.p === 0) || (h.b && h.b.type === 'agil' && h.b.p === 0 && h.b.prog >= 1))) { const f = h.b || this.nearestOwnB(h.u, ['agil'], 8000); for (const u of sv) this.makeShep(u, f); if (h.u) for (const u of sv) u.pas = [h.u.x, h.u.y]; toast(`🐑 ${sv.length} köylü çoban oldu.`); SFX.click(); this.panel(); return; }
      if (h.u && h.u.type === 'kervan' && h.u.p === 0) {
        const army = this.sel.filter(u => isMil(u) && u.p === 0);
        if (army.length) { this.assignEscort(army, h.u); toast(`🛡 ${army.length} asker kervana muhafız oldu.`); SFX.click(); this.panel(); return; }
      }
    }
    return _tap.call(this, wx, wy, right);
  };
  RTS.panel = function () {
    _panel.call(this);
    const ex = this.panelExtra(); if (!ex) return;
    const el = document.getElementById('rpanel'); if (el) el.insertAdjacentHTML('beforeend', ex);
  };
  RTS.cityRoute = function (P, u, tx, ty) { if (P && P.strait) return this.straitRoute(P, u, tx, ty); return _cr.call(this, P, u, tx, ty); };
  RTS.realmGround = function (x, P, v, over) { if (P.strait && P.halves) return this.straitGround(x, P, v, over); if (P.mineGuild) return this.mineGround(x, P, v, over); return _rg.call(this, x, P, v, over); };
  // Köyler, başkentler, maden ocakları ve eşkıya inleri haritada bilinir: sis altında da görünür, küçük haritada işaretlidir
  const _sb = RTS.seenB, _mm = RTS.drawMinimap;
  RTS.seenB = function (b) { return b.known === 1 || _sb.call(this, b); };
  RTS.drawMinimap = function () {
    _mm.call(this);
    const m = document.getElementById('rmm'); if (!m || !this.seats || !this.mmBase) return;
    const x = m.getContext('2d'), sx = m.width / this.MW, sy = m.height / this.MH;
    x.lineWidth = 1;
    for (const s of this.seats) {
      const px = s.x * sx, py = s.y * sy, O = this.players[s.p]; x.fillStyle = O.color; x.strokeStyle = s.p === 0 ? '#fff' : '#2b2018';
      x.beginPath();
      if (s.cap) { for (let k = 0; k < 10; k++) { const r = k % 2 ? 2.4 : 5.5, a = k * 0.628 - 1.571; k ? x.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r) : x.moveTo(px + Math.cos(a) * r, py + Math.sin(a) * r); } x.closePath(); }
      else if (s.mine) { x.fillStyle = '#e8b923'; x.moveTo(px, py - 5); x.lineTo(px + 5, py); x.lineTo(px, py + 5); x.lineTo(px - 5, py); x.closePath(); }
      else x.arc(px, py, 2.6, 0, 7);
      x.fill(); x.stroke();
    }
    x.strokeStyle = '#b01e1e'; x.lineWidth = 1.6;
    for (const P of this.realms) if (P.bandit && P.blds[0] && P.blds[0].alive) { const px = P.home[0] * sx, py = P.home[1] * sy; x.beginPath(); x.moveTo(px - 3, py - 3); x.lineTo(px + 3, py + 3); x.moveTo(px + 3, py - 3); x.lineTo(px - 3, py + 3); x.stroke(); }
  };
  // Uzaktaki sakin birimler (halk, hayvanlar, nöbetteki muhafızlar) dört karede bir güncellenir
  const _uu = RTS.updUnit, _up = RTS.update;
  RTS.update = function (dt) { this.frameN = (this.frameN || 0) + 1; const c = this.cam, z = c.z || 1; this.lodW = this.W / z / 2 + 1600; this.lodH = this.H / z / 2 + 1600; return _up.call(this, dt); };
  RTS.updUnit = function (u, dt) {
    if ((u.citizen || u.beast || (u.post && u.order.k === 'idle')) && this.lodW) {
      if (Math.abs(u.x - this.cam.x) > this.lodW || Math.abs(u.y - this.cam.y) > this.lodH) { u.lod = (u.lod || 0) + dt; if (((u.id + this.frameN) & 3) !== 0) return; dt = Math.min(u.lod, 0.25); }
      else if (u.lod) dt += Math.min(u.lod, 0.2);
      u.lod = 0;
    }
    return _uu.call(this, u, dt);
  };
  // Oyuncunun tasarladığı bayrak: binalarda, bayraktarlarda ve üst çubukta
  const _bf = BA.flag, _of = RTS.drawOfficer, _db = RTS.drawBld;
  BA.flag = function (x, px, py, h, col, big) {
    const P0 = RTS.players && RTS.players[0];
    if (!P0 || !P0.flag || col !== P0.color || typeof Flag === 'undefined') return _bf.call(this, x, px, py, h, col, big);
    const w = big ? 30 : 20;
    this.lw(x, big ? 1.8 : 1.4); x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - h); x.stroke();
    Flag.cloth(x, px, py - h, w, w * 0.66, P0.flag, Art.t || 0);
    x.beginPath(); x.arc(px, py - h - 2, big ? 2.6 : 1.8, 0, 7); this.fl(x, '#e8b923');
  };
  RTS.drawOfficer = function (x, u) {
    const P = this.players[u.p];
    if (u.rank !== 'flag' || !P.flag || typeof Flag === 'undefined') return _of.call(this, x, u);
    x.save(); x.scale(u.dir || 1, 1);
    x.strokeStyle = '#5a3d22'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(-7, 2); x.lineTo(-7, -104); x.stroke();
    Flag.cloth(x, -7, -102, 36, 24, P.flag, this.t + u.id * 0.3);
    x.fillStyle = '#e8b923'; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.arc(-7, -106, 2.6, 0, 7); x.fill(); x.stroke();
    x.restore();
  };
  // Barut ve İmparatorluk çağı süsleri: toplar, altın alemler ve sancaklar
  RTS.drawBld = function (x, b) {
    _db.call(this, x, b);
    const P = this.players[b.p];
    if (!P || P.wild || (P.age || 1) < 4 || b.prog < 1 || !b.alive) return;
    const bx = b.x, by = b.y + b.h / 2;
    if (b.type === 'merkez' || b.type === 'kule' || b.type === 'kisla') {
      x.save(); x.translate(bx + b.w * 0.42, by - 2); x.scale(0.8, 0.8); Art.drawMachineShape(x, { type: 'cannon', dir: 1, atkT: 0, color: P.color }); x.restore();
    }
    if (P.age >= 5 && (b.type === 'merkez' || b.type === 'cami')) {
      const ty = by - b.h * (b.type === 'merkez' ? 1.25 : 1.3);
      x.save(); x.strokeStyle = INK; x.lineWidth = 1.2; x.fillStyle = '#e8b923';
      x.beginPath(); x.moveTo(bx, ty + 14); x.lineTo(bx, ty - 6); x.stroke();
      x.beginPath(); x.arc(bx, ty - 9, 4, 0, 7); x.fill(); x.stroke();
      x.restore();
      if (b.type === 'merkez') { BA.flag(x, bx - b.w * 0.45, by - 6, 60, P.color, true); BA.flag(x, bx + b.w * 0.45, by - 6, 60, P.color, true); }
    }
  };
  Myth.bld = function (x, b, col) { if (b.type === 'eskiyaIn') return RTS.drawHideout(x, b, col); return _mb.call(this, x, b, col); };
})();
