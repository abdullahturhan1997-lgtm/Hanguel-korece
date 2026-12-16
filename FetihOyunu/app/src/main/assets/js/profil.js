/* ==========================================================
   FETİH — Oyuncu profili: ülke, hükümdar, milliyet, din,
   bayrak tasarımı, kıyafet; dinlere göre ibadethaneler
   ========================================================== */
'use strict';

// Dinler ve ibadethaneleri
const RELIGIONS = {
  'İslam':           { bld: 'Cami', icon: '🕌', em: 'hilal' },
  'Hristiyanlık':    { bld: 'Kilise', icon: '⛪', em: 'hac' },
  'Yahudilik':       { bld: 'Sinagog', icon: '🕍', em: 'davud' },
  'Budizm':          { bld: 'Budist Tapınağı', icon: '☸', em: 'cark' },
  'Hinduizm':        { bld: 'Hindu Tapınağı', icon: '🛕', em: 'gunes' },
  'Şintoizm':        { bld: 'Şinto Tapınağı', icon: '⛩', em: 'torii' },
  'Gök Tanrı':       { bld: 'Tengri Mabedi', icon: '☀', em: 'tamga' },
  'Zerdüştlük':      { bld: 'Ateşgede', icon: '🔥', em: 'ates' },
  'Kuzey Tanrıları': { bld: 'Hof Tapınağı', icon: 'ᚱ', em: 'kurt' },
  'Güneş Kültü':     { bld: 'Güneş Piramidi', icon: '🌞', em: 'gunes' }
};
// Milletin varsayılan dini (oyuncu dilediğini seçer)
const CUL_REL = {
  'Türk': 'İslam', 'Arap': 'İslam', 'Fars': 'İslam', 'Afrika': 'İslam', 'Hint': 'Hinduizm',
  'Rum': 'Hristiyanlık', 'Frank': 'Hristiyanlık', 'İber': 'Hristiyanlık', 'Slav': 'Hristiyanlık', 'Latin': 'Hristiyanlık',
  'Moğol': 'Gök Tanrı', 'Çin': 'Budizm', 'Japon': 'Şintoizm', 'Viking': 'Kuzey Tanrıları', 'Aztek': 'Güneş Kültü', 'İnka': 'Güneş Kültü'
};
const relOf = P => (P && (P.religion || CUL_REL[P.culture])) || 'İslam';

/* ---------------- Bayrak ---------------- */
const FLAG_PATS = [['duz', 'Düz'], ['yatay2', 'İki yatay'], ['yatay3', 'Üç yatay'], ['dikey3', 'Üç dikey'], ['direk', 'Direk şeridi'], ['capraz', 'Çapraz'], ['iskandinav', 'Haç şerit'], ['carpi', 'Çarpı'], ['kenar', 'Kenarlı'], ['ucgen', 'Üçgen']];
const FLAG_EMS = [['yok', 'Yok'], ['hilal', 'Ay yıldız'], ['ay', 'Hilal'], ['yildiz', 'Yıldız'], ['hac', 'Haç'], ['davud', 'Davud yıldızı'], ['gunes', 'Güneş'], ['cark', 'Çark'], ['torii', 'Torii'], ['ates', 'Ateş'], ['tamga', 'Kayı tamgası'], ['kurt', 'Bozkurt'], ['kilic', 'Kılıçlar'], ['tug', 'Tuğ'], ['tac', 'Taç']];
const PALETTE = ['#c0281e', '#e30a17', '#7b241c', '#f4efe2', '#ffffff', '#1a1a1a', '#e8b923', '#f4a261', '#1e6b42', '#2a9d8f', '#3a86ff', '#1d3557', '#6a4c93', '#ff6b9a', '#8b5a2b', '#5dade2'];

const Flag = {
  draw(x, w, h, F) {
    F = F || {}; const c1 = F.c1 || '#c0281e', c2 = F.c2 || '#f4efe2', c3 = F.c3 || '#1a1a1a';
    x.save();
    x.beginPath(); x.rect(0, 0, w, h); x.clip();
    const R = (c, a, b, cw, ch) => { x.fillStyle = c; x.fillRect(a, b, cw, ch); };
    switch (F.pat) {
      case 'yatay2': R(c1, 0, 0, w, h / 2); R(c2, 0, h / 2, w, h / 2); break;
      case 'yatay3': R(c1, 0, 0, w, h / 3 + 0.5); R(c2, 0, h / 3, w, h / 3 + 0.5); R(c3, 0, h * 2 / 3, w, h / 3 + 0.5); break;
      case 'dikey3': R(c1, 0, 0, w / 3 + 0.5, h); R(c2, w / 3, 0, w / 3 + 0.5, h); R(c3, w * 2 / 3, 0, w / 3 + 0.5, h); break;
      case 'direk': R(c1, 0, 0, w, h); R(c2, 0, 0, w * 0.26, h); break;
      case 'capraz': R(c1, 0, 0, w, h); x.fillStyle = c2; x.beginPath(); x.moveTo(w, 0); x.lineTo(w, h); x.lineTo(0, h); x.closePath(); x.fill(); break;
      case 'iskandinav': R(c1, 0, 0, w, h); R(c2, w * 0.28, 0, h * 0.2, h); R(c2, 0, h * 0.4, w, h * 0.2); break;
      case 'carpi': R(c1, 0, 0, w, h); x.strokeStyle = c2; x.lineWidth = h * 0.18; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); x.stroke(); break;
      case 'kenar': R(c2, 0, 0, w, h); R(c1, h * 0.12, h * 0.12, w - h * 0.24, h * 0.76); break;
      case 'ucgen': R(c1, 0, 0, w, h); x.fillStyle = c2; x.beginPath(); x.moveTo(0, 0); x.lineTo(w * 0.42, h / 2); x.lineTo(0, h); x.closePath(); x.fill(); break;
      default: R(c1, 0, 0, w, h);
    }
    if (F.em && F.em !== 'yok') {
      const cx = F.pat === 'direk' || F.pat === 'ucgen' ? w * 0.56 : F.pat === 'iskandinav' ? w * 0.62 : w * 0.46;
      this.emblem(x, F.em, cx, h / 2, h * 0.36, F.ec || '#f4efe2');
    }
    x.restore();
  },
  star(x, cx, cy, r, n = 5, k = 0.45, rot = -Math.PI / 2) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, rr = i % 2 ? r * k : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); },
  crescent(x, cx, cy, R) {
    const d = R * 0.32, r = R * 0.82, xi = (d * d + R * R - r * r) / (2 * d), yi = Math.sqrt(Math.max(0, R * R - xi * xi));
    const th = Math.atan2(yi, xi), ph = Math.atan2(yi, xi - d);
    x.beginPath(); x.arc(cx, cy, R, -th, th, true); x.arc(cx + d, cy, r, ph, -ph, false); x.closePath(); x.fill();
  },
  emblem(x, em, cx, cy, s, c) {
    x.save(); x.fillStyle = c; x.strokeStyle = c; x.lineCap = 'round'; x.lineJoin = 'round';
    switch (em) {
      case 'hilal': this.crescent(x, cx - s * 0.2, cy, s * 0.95); this.star(x, cx + s * 0.62, cy, s * 0.36, 5, 0.42, Math.PI); break;
      case 'ay': this.crescent(x, cx, cy, s); break;
      case 'yildiz': this.star(x, cx, cy, s); break;
      case 'hac': x.fillRect(cx - s * 0.16, cy - s, s * 0.32, s * 2); x.fillRect(cx - s * 0.7, cy - s * 0.45, s * 1.4, s * 0.32); break;
      case 'davud': x.lineWidth = s * 0.16; for (const r of [-Math.PI / 2, Math.PI / 2]) { x.beginPath(); for (let i = 0; i < 3; i++) { const a = r + i * Math.PI * 2 / 3; x.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s); } x.closePath(); x.stroke(); } break;
      case 'gunes': x.beginPath(); x.arc(cx, cy, s * 0.48, 0, 7); x.fill(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.beginPath(); x.moveTo(cx + Math.cos(a - 0.13) * s * 0.58, cy + Math.sin(a - 0.13) * s * 0.58); x.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s); x.lineTo(cx + Math.cos(a + 0.13) * s * 0.58, cy + Math.sin(a + 0.13) * s * 0.58); x.fill(); } break;
      case 'cark': x.lineWidth = s * 0.13; x.beginPath(); x.arc(cx, cy, s * 0.82, 0, 7); x.stroke(); x.beginPath(); x.arc(cx, cy, s * 0.2, 0, 7); x.fill(); x.lineWidth = s * 0.08; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * s * 1.02, cy + Math.sin(a) * s * 1.02); x.stroke(); } break;
      case 'torii': x.fillRect(cx - s * 0.62, cy - s * 0.5, s * 0.16, s * 1.4); x.fillRect(cx + s * 0.46, cy - s * 0.5, s * 0.16, s * 1.4); x.beginPath(); x.moveTo(cx - s, cy - s * 0.86); x.quadraticCurveTo(cx, cy - s * 0.66, cx + s, cy - s * 0.86); x.lineTo(cx + s * 0.9, cy - s * 0.62); x.lineTo(cx - s * 0.9, cy - s * 0.62); x.closePath(); x.fill(); x.fillRect(cx - s * 0.78, cy - s * 0.34, s * 1.56, s * 0.14); break;
      case 'ates': x.beginPath(); x.moveTo(cx, cy + s); x.bezierCurveTo(cx - s * 0.9, cy + s * 0.8, cx - s * 0.7, cy - s * 0.1, cx - s * 0.1, cy - s); x.bezierCurveTo(cx - s * 0.05, cy - s * 0.4, cx + s * 0.3, cy - s * 0.3, cx + s * 0.35, cy - s * 0.65); x.bezierCurveTo(cx + s * 0.9, cy - s * 0.1, cx + s * 0.8, cy + s * 0.8, cx, cy + s); x.fill(); break;
      case 'tamga': x.lineWidth = s * 0.17; x.beginPath(); x.moveTo(cx, cy + s); x.lineTo(cx, cy - s * 0.2); x.moveTo(cx, cy + s * 0.2); x.lineTo(cx - s * 0.62, cy - s * 0.55); x.moveTo(cx, cy + s * 0.2); x.lineTo(cx + s * 0.62, cy - s * 0.55); x.moveTo(cx - s * 0.62, cy - s * 0.55); x.lineTo(cx - s * 0.62, cy - s); x.moveTo(cx + s * 0.62, cy - s * 0.55); x.lineTo(cx + s * 0.62, cy - s); x.stroke(); break;
      case 'kurt': x.beginPath(); x.moveTo(cx - s * 0.75, cy - s); x.lineTo(cx - s * 0.35, cy - s * 0.45); x.lineTo(cx + s * 0.25, cy - s * 0.5); x.lineTo(cx + s * 0.55, cy - s); x.lineTo(cx + s * 0.62, cy - s * 0.3); x.lineTo(cx + s, cy + s * 0.05); x.lineTo(cx + s * 0.55, cy + s * 0.35); x.lineTo(cx + s * 0.2, cy + s * 0.95); x.lineTo(cx - s * 0.45, cy + s * 0.75); x.lineTo(cx - s * 0.8, cy + s * 0.1); x.closePath(); x.fill(); break;
      case 'kilic': x.lineWidth = s * 0.13; for (const sg of [-1, 1]) { x.beginPath(); x.moveTo(cx - sg * s * 0.8, cy + s * 0.85); x.lineTo(cx + sg * s * 0.75, cy - s * 0.9); x.stroke(); x.beginPath(); x.moveTo(cx - sg * s * 0.75 - s * 0.22, cy + s * 0.5 - sg * s * 0.04); x.lineTo(cx - sg * s * 0.4 + s * 0.02, cy + s * 0.78 + s * 0.06); x.stroke(); } break;
      case 'tug': x.lineWidth = s * 0.12; x.beginPath(); x.moveTo(cx, cy + s); x.lineTo(cx, cy - s * 0.7); x.stroke(); x.beginPath(); x.arc(cx, cy - s * 0.82, s * 0.16, 0, 7); x.fill(); x.beginPath(); x.moveTo(cx - s * 0.12, cy - s * 0.55); x.quadraticCurveTo(cx - s * 0.55, cy + s * 0.05, cx - s * 0.35, cy + s * 0.5); x.lineTo(cx + s * 0.35, cy + s * 0.5); x.quadraticCurveTo(cx + s * 0.55, cy + s * 0.05, cx + s * 0.12, cy - s * 0.55); x.closePath(); x.fill(); break;
      case 'tac': x.beginPath(); x.moveTo(cx - s * 0.8, cy + s * 0.55); x.lineTo(cx - s * 0.9, cy - s * 0.5); x.lineTo(cx - s * 0.42, cy); x.lineTo(cx, cy - s * 0.8); x.lineTo(cx + s * 0.42, cy); x.lineTo(cx + s * 0.9, cy - s * 0.5); x.lineTo(cx + s * 0.8, cy + s * 0.55); x.closePath(); x.fill(); break;
    }
    x.restore();
  },
  url(F, w = 60, h = 40) { const c = document.createElement('canvas'); c.width = w; c.height = h; this.draw(c.getContext('2d'), w, h, F); return c.toDataURL(); },
  // Dalgalanan bez (oyun içinde direk ucunda)
  cloth(x, px, py, w, h, F, t) {
    const n = 6, sw = w / n;
    for (let i = 0; i < n; i++) {
      const o0 = Math.sin(t * 4 + px * 0.05 + i * 0.9) * (i / n) * 2.4;
      x.save(); x.beginPath(); x.rect(px + i * sw - 0.3, py - 20, sw + 0.6, h + 40); x.clip();
      x.translate(px, py + o0); Flag.draw(x, w, h, F); x.restore();
    }
    x.strokeStyle = INK; x.lineWidth = 1; x.strokeRect(px, py, w, h);
  }
};

/* ---------------- İbadethaneler ---------------- */
const Mabet = {
  draw(x, bx, by, rel, col) {
    const k = { 'İslam': 'cami', 'Hristiyanlık': 'kilise', 'Yahudilik': 'sinagog', 'Budizm': 'pagoda', 'Hinduizm': 'hindu', 'Şintoizm': 'sinto', 'Gök Tanrı': 'tengri', 'Zerdüştlük': 'atesgede', 'Kuzey Tanrıları': 'hof', 'Güneş Kültü': 'piramit' }[rel] || 'cami';
    this[k](x, bx, by, col);
  },
  cami(x, bx, by, col) {
    BA.wall(x, bx - 44, by - 34, 74, 34);
    BA.cap(x, bx - 7, by - 34, 66, 'dome', col, true);
    BA.arch(x, bx - 7, by, 14, 22, '#6b4a2b');
    BA.lw(x, 1.3); x.beginPath(); x.rect(bx + 34, by - 100, 10, 100); BA.fl(x, '#efe2c4');
    x.beginPath(); x.rect(bx + 31, by - 74, 16, 4); BA.fl(x, '#d8c79c');
    x.beginPath(); x.moveTo(bx + 33, by - 100); x.lineTo(bx + 39, by - 122); x.lineTo(bx + 45, by - 100); x.closePath(); BA.fl(x, '#9fb8a0');
    x.beginPath(); x.moveTo(bx + 39, by - 122); x.lineTo(bx + 39, by - 128); x.stroke();
  },
  kilise(x, bx, by, col) {
    BA.lw(x, 1.4);
    x.beginPath(); x.rect(bx - 48, by - 40, 66, 40); BA.fl(x, '#e6dcc4');
    x.beginPath(); x.moveTo(bx - 52, by - 40); x.lineTo(bx - 15, by - 66); x.lineTo(bx + 22, by - 40); x.closePath(); BA.fl(x, '#8c5a3c');
    x.lineWidth = 0.6; x.beginPath(); for (let i = -44; i < 18; i += 6) { x.moveTo(bx + i, by - 40); x.lineTo(bx - 15 + (i + 15) * 0.25, by - 62); } x.stroke(); BA.lw(x, 1.3);
    x.beginPath(); x.arc(bx - 15, by - 50, 6, 0, 7); BA.fl(x, '#c9a227'); x.lineWidth = 0.6; x.beginPath(); for (let a = 0; a < 6.28; a += 0.785) { x.moveTo(bx - 15, by - 50); x.lineTo(bx - 15 + Math.cos(a) * 6, by - 50 + Math.sin(a) * 6); } x.stroke(); BA.lw(x, 1.3);
    BA.arch(x, bx - 15, by, 9, 18, '#5a3d22');
    for (const s of [-36, 6]) { x.beginPath(); x.moveTo(bx + s - 3, by - 14); x.lineTo(bx + s - 3, by - 26); x.arc(bx + s, by - 26, 3, Math.PI, 0); x.lineTo(bx + s + 3, by - 14); x.closePath(); BA.fl(x, '#5a6b8a'); }
    x.beginPath(); x.rect(bx + 20, by - 92, 24, 92); BA.fl(x, '#efe2c4');
    x.beginPath(); x.moveTo(bx + 17, by - 92); x.lineTo(bx + 32, by - 124); x.lineTo(bx + 47, by - 92); x.closePath(); BA.fl(x, '#8c5a3c');
    x.beginPath(); x.moveTo(bx + 29, by - 70); x.lineTo(bx + 29, by - 80); x.arc(bx + 32, by - 80, 3, Math.PI, 0); x.lineTo(bx + 35, by - 70); x.closePath(); BA.fl(x, '#2b2018');
    x.lineWidth = 2; x.beginPath(); x.moveTo(bx + 32, by - 124); x.lineTo(bx + 32, by - 140); x.moveTo(bx + 26, by - 134); x.lineTo(bx + 38, by - 134); x.stroke();
    BA.flag(x, bx - 48, by - 40, 22, col);
  },
  sinagog(x, bx, by, col) {
    BA.lw(x, 1.4);
    x.beginPath(); x.rect(bx - 46, by - 50, 92, 50); BA.fl(x, '#e9dfc7');
    for (const s of [-1, 1]) { x.beginPath(); x.rect(bx + s * 46 - (s > 0 ? 16 : 0), by - 70, 16, 70); BA.fl(x, '#ddd0b2'); x.beginPath(); x.ellipse(bx + s * 46 - (s > 0 ? 8 : -8), by - 70, 9, 9, 0, Math.PI, 0); BA.fl(x, '#9fb8a0'); }
    BA.merlons(x, bx - 30, by - 50, 60, '#e9dfc7');
    BA.arch(x, bx, by, 11, 24, '#5a3d22');
    for (const s of [-18, 18]) { x.beginPath(); x.moveTo(bx + s - 4, by - 18); x.lineTo(bx + s - 4, by - 32); x.arc(bx + s, by - 32, 4, Math.PI, 0); x.lineTo(bx + s + 4, by - 18); x.closePath(); BA.fl(x, '#5a6b8a'); }
    x.save(); x.fillStyle = '#efe2c4'; x.beginPath(); x.arc(bx, by - 40, 8, 0, 7); x.fill(); x.stroke(); Flag.emblem(x, 'davud', bx, by - 40, 6, '#2e5f9e'); x.restore();
    BA.flag(x, bx + 38, by - 70, 20, col);
  },
  pagoda(x, bx, by, col) {
    BA.lw(x, 1.3);
    const lv = [[70, 18], [56, 16], [44, 14], [32, 12]];
    let y = by;
    lv.forEach(([w, h], i) => {
      x.beginPath(); x.rect(bx - w / 2 + 8, y - h, w - 16, h); BA.fl(x, i ? '#e9dfc7' : '#b03a2e');
      if (!i) { x.beginPath(); x.rect(bx - 6, y - 14, 12, 14); BA.fl(x, '#2b2018'); }
      y -= h;
      x.beginPath(); x.moveTo(bx - w / 2 - 6, y + 2); x.quadraticCurveTo(bx - w / 2 + 6, y - 2, bx - w / 2 + 10, y - 8); x.lineTo(bx + w / 2 - 10, y - 8); x.quadraticCurveTo(bx + w / 2 - 6, y - 2, bx + w / 2 + 6, y + 2); x.closePath(); BA.fl(x, '#3d4f5c');
      y -= 8;
    });
    x.lineWidth = 2; x.beginPath(); x.moveTo(bx, y); x.lineTo(bx, y - 22); x.stroke();
    for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(bx, y - 4 - k * 4.5, 4 - k * 0.6, 1.6, 0, 0, 7); BA.fl(x, '#c9a227'); }
    BA.flag(x, bx + 40, by, 34, col);
  },
  hindu(x, bx, by, col) {
    BA.lw(x, 1.3);
    x.beginPath(); x.rect(bx - 50, by - 30, 42, 30); BA.fl(x, '#e2c9a0');
    for (const s of [-44, -30, -16]) { x.beginPath(); x.moveTo(bx + s - 6, by - 30); x.quadraticCurveTo(bx + s, by - 52, bx + s + 6, by - 30); x.closePath(); BA.fl(x, '#d9b47c'); }
    x.beginPath(); x.moveTo(bx - 10, by); x.lineTo(bx - 10, by - 44); x.bezierCurveTo(bx - 8, by - 96, bx + 8, by - 110, bx + 20, by - 116); x.bezierCurveTo(bx + 32, by - 110, bx + 48, by - 96, bx + 50, by - 44); x.lineTo(bx + 50, by); x.closePath(); BA.fl(x, '#d9a15c');
    x.lineWidth = 0.7; for (let yy = by - 50; yy > by - 108; yy -= 8) { const f = (by - yy) / 116; x.beginPath(); x.moveTo(bx - 10 + f * 22, yy); x.lineTo(bx + 50 - f * 22, yy); x.stroke(); }
    x.beginPath(); for (const s of [0, 20, 40]) { x.moveTo(bx - 10 + s * 0.5 + 10, by - 44); x.quadraticCurveTo(bx + s - 2, by - 80, bx + 20, by - 110); } x.stroke(); BA.lw(x, 1.3);
    x.beginPath(); x.ellipse(bx + 20, by - 120, 6, 5, 0, 0, 7); BA.fl(x, '#c9a227'); x.beginPath(); x.moveTo(bx + 20, by - 125); x.lineTo(bx + 20, by - 132); x.stroke();
    BA.arch(x, bx + 20, by, 9, 20, '#5a3d22');
    x.beginPath(); x.moveTo(bx + 20, by - 132); x.lineTo(bx + 20, by - 150); x.stroke(); x.fillStyle = '#f39c12'; x.beginPath(); x.moveTo(bx + 20, by - 150); x.lineTo(bx + 36, by - 145); x.lineTo(bx + 20, by - 140); x.closePath(); x.fill(); x.stroke();
  },
  sinto(x, bx, by, col) {
    BA.lw(x, 1.3);
    x.beginPath(); x.rect(bx - 6, by - 30, 52, 30); BA.fl(x, '#e9dfc7');
    x.beginPath(); x.moveTo(bx - 14, by - 30); x.lineTo(bx + 20, by - 54); x.lineTo(bx + 54, by - 30); x.closePath(); BA.fl(x, '#5a4430');
    x.lineWidth = 1.6; x.beginPath(); x.moveTo(bx + 14, by - 50); x.lineTo(bx + 8, by - 62); x.moveTo(bx + 26, by - 50); x.lineTo(bx + 32, by - 62); x.stroke(); BA.lw(x, 1.3);
    x.beginPath(); x.rect(bx + 12, by - 22, 16, 22); BA.fl(x, '#2b2018');
    x.save(); Flag.emblem(x, 'torii', bx - 36, by - 32, 30, '#c0281e'); x.restore();
    x.strokeStyle = INK; x.lineWidth = 1; x.strokeRect(bx - 55, by - 47, 5, 47); x.strokeRect(bx - 22, by - 47, 5, 47);
    x.lineWidth = 0.8; x.beginPath(); x.moveTo(bx - 50, by - 40); x.quadraticCurveTo(bx - 36, by - 34, bx - 22, by - 40); x.stroke();
    for (const s of [-46, -36, -26]) { x.fillStyle = '#f4efe2'; x.beginPath(); x.moveTo(bx + s, by - 37); x.lineTo(bx + s + 3, by - 31); x.lineTo(bx + s - 1, by - 29); x.closePath(); x.fill(); x.stroke(); }
  },
  tengri(x, bx, by, col) {
    BA.lw(x, 1.2);
    for (let a = 0; a < 6.28; a += 0.52) { const px = bx + 10 + Math.cos(a) * 52, py = by - 6 + Math.sin(a) * 16; x.beginPath(); x.moveTo(px - 4, py + 2); x.lineTo(px - 3, py - 8); x.lineTo(px + 3, py - 9); x.lineTo(px + 4, py + 2); x.closePath(); BA.fl(x, '#a8a194'); }
    BA.yurt(x, bx - 10, by - 4, 34, '#f4efe2', true);
    x.fillStyle = '#2e6f9e'; x.beginPath(); x.rect(bx - 22, by - 30, 24, 3); x.fill();
    Myth.deco(x, { k: 'fire', x: bx + 30, y: by - 2, s: 1.1 });
    BA.tug(x, bx + 52, by - 2, 74, col);
    x.lineWidth = 1; x.strokeStyle = INK; x.beginPath(); x.moveTo(bx + 52, by - 60); x.lineTo(bx + 20, by - 38); x.moveTo(bx + 52, by - 60); x.lineTo(bx + 76, by - 30); x.stroke();
    for (const [p, c] of [[0.3, '#2e6f9e'], [0.55, '#f4efe2'], [0.8, '#c0281e']]) { const qx = bx + 52 - 32 * p, qy = by - 60 + 22 * p; x.fillStyle = c; x.fillRect(qx - 2, qy, 4, 7); }
  },
  atesgede(x, bx, by, col) {
    BA.lw(x, 1.4);
    x.beginPath(); x.rect(bx - 44, by - 8, 88, 8); BA.fl(x, '#cbbd9e');
    x.beginPath(); x.rect(bx - 38, by - 54, 76, 46); BA.fl(x, '#e3d6b6');
    for (const s of [-19, 19]) { x.beginPath(); x.moveTo(bx + s - 12, by - 8); x.lineTo(bx + s - 12, by - 34); x.arc(bx + s, by - 34, 12, Math.PI, 0); x.lineTo(bx + s + 12, by - 8); x.closePath(); BA.fl(x, '#3a2a20'); }
    x.beginPath(); x.ellipse(bx, by - 54, 34, 26, 0, Math.PI, 0); x.closePath(); BA.fl(x, '#d8cbab');
    const t = Art.t || 0;
    for (const s of [-19, 19]) { x.fillStyle = '#f39c12'; x.beginPath(); x.moveTo(bx + s - 6, by - 10); x.quadraticCurveTo(bx + s - 4 + Math.sin(t * 7 + s) * 2, by - 30, bx + s, by - 34); x.quadraticCurveTo(bx + s + 4, by - 26, bx + s + 6, by - 10); x.closePath(); x.fill(); x.fillStyle = '#ffd36b'; x.beginPath(); x.ellipse(bx + s, by - 15, 3, 6, 0, 0, 7); x.fill(); }
    Flag.emblem(x, 'ates', bx, by - 92, 9, '#e67e22'); x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.moveTo(bx, by - 80); x.lineTo(bx, by - 84); x.stroke();
  },
  hof(x, bx, by, col) {
    BA.lw(x, 1.4);
    x.beginPath(); x.rect(bx - 50, by - 30, 100, 30); BA.fl(x, '#6b4a2b');
    x.lineWidth = 0.6; x.beginPath(); for (let i = -46; i < 50; i += 7) { x.moveTo(bx + i, by - 30); x.lineTo(bx + i, by); } x.stroke(); BA.lw(x, 1.4);
    x.beginPath(); x.moveTo(bx - 56, by - 28); x.quadraticCurveTo(bx, by - 76, bx + 56, by - 28); x.closePath(); BA.fl(x, '#3d2b1c');
    x.lineWidth = 0.6; x.beginPath(); for (let i = -48; i < 50; i += 6) { const yy = by - 28 - (1 - (i / 52) ** 2) * 22; x.moveTo(bx + i, by - 30); x.lineTo(bx + i * 0.95, yy); } x.stroke(); BA.lw(x, 1.6);
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(bx + s * 50, by - 34); x.quadraticCurveTo(bx + s * 66, by - 52, bx + s * 58, by - 64); x.quadraticCurveTo(bx + s * 52, by - 58, bx + s * 56, by - 54); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(bx + s * 59, by - 61, 1.4, 0, 7); x.fill(); }
    x.beginPath(); x.rect(bx - 8, by - 22, 16, 22); BA.fl(x, '#2b2018');
    x.fillStyle = '#c9a227'; x.beginPath(); x.arc(bx, by - 40, 5, 0, 7); x.fill(); x.stroke();
    BA.flag(x, bx + 30, by - 40, 26, col);
  },
  piramit(x, bx, by, col) {
    BA.lw(x, 1.3);
    const st = [[100, 16], [80, 15], [60, 14], [42, 13]]; let y = by;
    for (const [w, h] of st) { x.beginPath(); x.moveTo(bx - w / 2, y); x.lineTo(bx - w / 2 + 6, y - h); x.lineTo(bx + w / 2 - 6, y - h); x.lineTo(bx + w / 2, y); x.closePath(); BA.fl(x, '#c9b48a'); x.lineWidth = 0.5; x.beginPath(); for (let i = -w / 2 + 8; i < w / 2 - 6; i += 9) { x.moveTo(bx + i, y); x.lineTo(bx + i, y - h); } x.stroke(); BA.lw(x, 1.3); y -= h; }
    x.beginPath(); x.moveTo(bx - 9, by); x.lineTo(bx - 6, y); x.lineTo(bx + 6, y); x.lineTo(bx + 9, by); x.closePath(); BA.fl(x, '#b39a6e');
    x.lineWidth = 0.6; x.beginPath(); for (let yy = by - 4; yy > y; yy -= 4) { x.moveTo(bx - 8, yy); x.lineTo(bx + 8, yy); } x.stroke(); BA.lw(x, 1.3);
    x.beginPath(); x.rect(bx - 15, y - 18, 30, 18); BA.fl(x, '#e3d6b6'); x.beginPath(); x.rect(bx - 5, y - 12, 10, 12); BA.fl(x, '#2b2018');
    x.beginPath(); x.moveTo(bx - 18, y - 18); x.lineTo(bx, y - 28); x.lineTo(bx + 18, y - 18); x.closePath(); BA.fl(x, '#b03a2e');
    Flag.emblem(x, 'gunes', bx, y - 40, 8, '#e8b923');
  }
};

/* ---------------- Profil ---------------- */
const Profile = {
  KEY: 'fetih.profil.v1',
  def() {
    return { country: 'Kayı Beyliği', ruler: 'Osman', culture: 'Türk', religion: 'İslam', color: '#c0392b',
      flag: { pat: 'duz', c1: '#c0281e', c2: '#f4efe2', c3: '#1a1a1a', em: 'hilal', ec: '#f4efe2' },
      hat: 'fes', skin: '#f6ecd4', crown: 'kavukSorguc', robe: 'kirmizi', beard: 'uzun', cape: '#c0281e' };
  },
  load() { try { const s = localStorage.getItem(this.KEY); if (s) return Object.assign(this.def(), JSON.parse(s)); } catch (e) { } return null; },
  save(p) { try { localStorage.setItem(this.KEY, JSON.stringify(p)); } catch (e) { } },
  // Profil düzenleyici: ad, hükümdar, milliyet, din, bayrak, kıyafet (canlı önizleme)
  editor(cur, done) {
    const P = JSON.parse(JSON.stringify(cur || this.def()));
    let el = document.getElementById('prof');
    if (!el) { el = document.createElement('div'); el.id = 'prof'; document.body.appendChild(el); }
    const sel = (id, list, v) => `<select id="${id}">${list.map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
    const sw = (id, v) => `<div class="sw sm" data-id="${id}">${PALETTE.map(c => `<button data-c="${c}" class="${c === v ? 'on' : ''}" style="background:${c}"></button>`).join('')}</div>`;
    const hats = Object.keys(HEADGEARS).filter(k => HEADGEARS[k].style !== 'none').map(k => [k, HEADGEARS[k].name + (HEADGEARS[k].culture ? ' (' + HEADGEARS[k].culture + ')' : '')]);
    const crowns = OUTFIT.helmet.filter(h => h.id !== 'yok').map(h => [h.id, h.name]), robes = OUTFIT.robe.map(r => [r.id, r.name]), beards = OUTFIT.beard.map(b => [b.id, b.name]);
    el.innerHTML = `<div class="pf-box">
      <h2>👤 Oyuncu Profili</h2>
      <div class="pf-tabs"><button data-t="kimlik" class="on">🏛 Kimlik</button><button data-t="bayrak">🚩 Bayrak</button><button data-t="kiyafet">👘 Kıyafet</button></div>
      <div class="pf-prev"><canvas id="pf-flag" width="150" height="100"></canvas><canvas id="pf-man" width="170" height="120"></canvas><div id="pf-sum"></div></div>
      <div class="pf-tab" data-t="kimlik">
        <label>Ülkenin adı <input id="pf-country" maxlength="28" value=""></label>
        <label>Hükümdarın adı <input id="pf-ruler" maxlength="20" value=""></label>
        <label>Milliyet ${sel('pf-cul', CULTURES.map(c => [c, c]), P.culture)}</label>
        <label>Din ${sel('pf-rel', Object.keys(RELIGIONS).map(r => [r, RELIGIONS[r].icon + ' ' + r + ' — ' + RELIGIONS[r].bld]), P.religion)}</label>
        <small>Dinin ibadethaneni belirler (cami, kilise, sinagog, tapınak, ateşgede…).</small>
      </div>
      <div class="pf-tab" data-t="bayrak" hidden>
        <label>Desen ${sel('pf-pat', FLAG_PATS, P.flag.pat)}</label>
        <div class="lbl">1. renk</div>${sw('c1', P.flag.c1)}
        <div class="lbl">2. renk</div>${sw('c2', P.flag.c2)}
        <div class="lbl">3. renk</div>${sw('c3', P.flag.c3)}
        <label>Amblem ${sel('pf-em', FLAG_EMS, P.flag.em)}</label>
        <div class="lbl">Amblem rengi</div>${sw('ec', P.flag.ec)}
      </div>
      <div class="pf-tab" data-t="kiyafet" hidden>
        <div class="lbl">Askerlerin ve halkının elbise rengi (ordu rengin)</div>${sw('color', P.color)}
        <label>Başlık ${sel('pf-hat', hats, P.hat)}</label>
        <div class="lbl">Ten rengi</div><div class="sw sm" data-id="skin">${SKIN.map(c => `<button data-c="${c}" class="${c === P.skin ? 'on' : ''}" style="background:${c}"></button>`).join('')}</div>
        <label>Hükümdarın tacı ${sel('pf-crown', crowns, P.crown)}</label>
        <label>Hükümdarın kaftanı ${sel('pf-robe', robes, P.robe)}</label>
        <label>Sakal ${sel('pf-beard', beards, P.beard)}</label>
        <div class="lbl">Hükümdarın pelerini</div>${sw('cape', P.cape)}
      </div>
      <div class="pf-btns"><button class="big" id="pf-ok">✔ Profili Kaydet</button></div>
    </div>`;
    el.classList.add('show');
    const $p = s => el.querySelector(s);
    $p('#pf-country').value = P.country; $p('#pf-ruler').value = P.ruler;
    el.querySelectorAll('.pf-tabs button').forEach(b => b.onclick = () => { el.querySelectorAll('.pf-tabs button').forEach(q => q.classList.toggle('on', q === b)); el.querySelectorAll('.pf-tab').forEach(t => t.hidden = t.dataset.t !== b.dataset.t); });
    const draw = () => {
      const fc = $p('#pf-flag'), fx = fc.getContext('2d'); fx.clearRect(0, 0, 150, 100); Flag.draw(fx, 150, 100, P.flag); fx.strokeStyle = INK; fx.lineWidth = 2; fx.strokeRect(1, 1, 148, 98);
      const mc = $p('#pf-man'), mx = mc.getContext('2d'); mx.clearRect(0, 0, 170, 120);
      const soldier = { id: 3, type: 'inf', dir: 1, ph: 0.6, atkT: 0, color: P.color, hat: P.hat, armorTier: 0, stuck: [], skin: P.skin };
      mx.save(); mx.translate(45, 108); mx.scale(1.45, 1.45); Art.drawBody(mx, soldier); mx.restore();
      const king = { id: 4, type: 'inf', dir: -1, ph: 0.2, atkT: 0, color: P.color, hat: P.hat, armorTier: 0, stuck: [], skin: P.skin, isCmd: true, outfit: { helmet: P.crown, armor: 'zincir', robe: P.robe, cape: P.cape, body: P.color, shield: 'yok', weapon: 'pala', beard: P.beard } };
      mx.save(); mx.translate(122, 108); mx.scale(1.45, 1.45); Art.drawBody(mx, king); mx.restore();
      const R = RELIGIONS[P.religion];
      $p('#pf-sum').innerHTML = `<b>${esc(P.country || '—')}</b><br>${esc((KTITLE[P.culture] || 'Kral') + ' ' + (P.ruler || ''))}<br><small>${esc(P.culture)} · ${R.icon} ${esc(P.religion)}</small>`;
    };
    $p('#pf-country').oninput = e => { P.country = e.target.value; draw(); };
    $p('#pf-ruler').oninput = e => { P.ruler = e.target.value; draw(); };
    $p('#pf-cul').onchange = e => { const was = CUL_REL[P.culture]; P.culture = e.target.value; if (P.religion === was) { P.religion = CUL_REL[P.culture] || P.religion; $p('#pf-rel').value = P.religion; } if (CULTURE_HAT[P.culture]) { P.hat = CULTURE_HAT[P.culture]; $p('#pf-hat').value = P.hat; } draw(); };
    $p('#pf-rel').onchange = e => { P.religion = e.target.value; const em = RELIGIONS[P.religion].em; if (P.flag.em !== 'yok') { P.flag.em = em; $p('#pf-em').value = em; } draw(); };
    $p('#pf-pat').onchange = e => { P.flag.pat = e.target.value; draw(); };
    $p('#pf-em').onchange = e => { P.flag.em = e.target.value; draw(); };
    for (const [id, k] of [['pf-hat', 'hat'], ['pf-crown', 'crown'], ['pf-robe', 'robe'], ['pf-beard', 'beard']]) $p('#' + id).onchange = e => { P[k] = e.target.value; draw(); };
    el.querySelectorAll('.sw.sm').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => {
      g.querySelectorAll('button').forEach(q => q.classList.toggle('on', q === b));
      const id = g.dataset.id, c = b.dataset.c;
      if (['c1', 'c2', 'c3', 'ec'].includes(id)) P.flag[id] = c; else P[id] = c;
      draw();
    }));
    $p('#pf-ok').onclick = () => {
      P.country = (P.country || '').trim() || 'Beylik'; P.ruler = (P.ruler || '').trim() || pick(KNAMES[P.culture] || KNAMES['Türk']);
      this.save(P); el.classList.remove('show'); done && done(P);
    };
    draw();
  }
};
