/* ==========================================================
   FETİH — Dönemlere göre bina çizimleri (mürekkep tarzı)
   1. dönem Göçebe: keçe otağ, çadır, tuğ
   2. dönem Yerleşik: kütük ev, ahşap kule, şarampole (çit sur)
   3. dönem Taş: taş saray, burç, kubbe / soğan kubbe / pagoda / çatı
   (cx, by): binanın taban ortası
   ========================================================== */
'use strict';

const BA = {
  CSTY: { 'Türk': 'dome', 'Arap': 'dome', 'Fars': 'dome', 'Hint': 'dome', 'Afrika': 'dome', 'Moğol': 'dome', 'Rum': 'dome', 'Slav': 'onion', 'Çin': 'pagoda', 'Japon': 'pagoda', 'Aztek': 'step', 'İnka': 'step', 'Frank': 'gable', 'İber': 'gable', 'Latin': 'gable', 'Viking': 'gable' },
  sty(P) { return this.CSTY[P && P.culture] || 'dome'; },
  fl(x, c) { x.fillStyle = c; x.fill(); x.stroke(); },
  lw(x, w) { x.lineWidth = w; x.strokeStyle = INK; },
  // Dalgalanan sancak
  flag(x, px, py, h, col, big) {
    const t = Art.t || 0, w = big ? 26 : 16, wv = Math.sin(t * 4 + px * 0.05) * (big ? 3 : 2);
    this.lw(x, big ? 1.8 : 1.4); x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - h); x.stroke();
    x.beginPath(); x.moveTo(px, py - h); x.quadraticCurveTo(px + w * 0.5, py - h - 3 + wv, px + w, py - h + 4 + wv); x.quadraticCurveTo(px + w * 0.5, py - h + 8 - wv, px, py - h + (big ? 15 : 10)); x.closePath(); this.fl(x, col);
    x.beginPath(); x.arc(px, py - h - 2, big ? 2.6 : 1.8, 0, 7); this.fl(x, '#e8b923');
  },
  // Tuğ: altın topuzlu sırık, at kılı püskül
  tug(x, px, py, h, col) {
    this.lw(x, 1.6); x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - h); x.stroke();
    x.beginPath(); x.arc(px, py - h - 3, 3, 0, 7); this.fl(x, '#e8b923');
    x.beginPath(); x.moveTo(px - 2, py - h + 8); x.lineTo(px + 2, py - h + 8); x.stroke();
    const t = Art.t || 0;
    x.lineWidth = 1.1; x.strokeStyle = '#2b2018';
    for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(px, py - h + 9); x.quadraticCurveTo(px + i * 2 + Math.sin(t * 3 + i) * 1.5, py - h + 18, px + i * 2.4, py - h + 28); x.stroke(); }
    x.fillStyle = col; x.fillRect(px - 3, py - h + 6, 6, 4); x.strokeRect(px - 3, py - h + 6, 6, 4);
  },
  // Keçe otağ (yurt)
  yurt(x, cx, by, r, col, smoke) {
    const wh = r * 0.62, top = by - wh;
    this.lw(x, 1.4);
    x.beginPath(); x.rect(cx - r, top, r * 2, wh); this.fl(x, '#efe5cf');
    x.lineWidth = 0.5; x.beginPath();
    for (let i = -r; i < r; i += r / 4) { x.moveTo(cx + i, by); x.lineTo(cx + i + r / 4, top + wh * 0.25); x.moveTo(cx + i + r / 4, by); x.lineTo(cx + i, top + wh * 0.25); }
    x.stroke();
    this.lw(x, 1.2); x.beginPath(); x.rect(cx - r, top, r * 2, wh * 0.24); this.fl(x, col);
    x.strokeStyle = '#f4efe2'; x.lineWidth = 0.9; x.beginPath();
    for (let i = -r + 2; i < r - 2; i += 5) { x.moveTo(cx + i, top + wh * 0.2); x.lineTo(cx + i + 2.5, top + wh * 0.05); x.lineTo(cx + i + 5, top + wh * 0.2); }
    x.stroke();
    this.lw(x, 1.4); x.beginPath(); x.moveTo(cx - r - 3, top + 1); x.quadraticCurveTo(cx - r * 0.55, top - r * 0.62, cx - r * 0.2, top - r * 0.66); x.lineTo(cx + r * 0.2, top - r * 0.66); x.quadraticCurveTo(cx + r * 0.55, top - r * 0.62, cx + r + 3, top + 1); x.closePath(); this.fl(x, '#e9dcc0');
    x.lineWidth = 0.6; x.beginPath();
    for (let i = -4; i <= 4; i++) { x.moveTo(cx + i * r * 0.05, top - r * 0.64); x.lineTo(cx + i * r * 0.24, top - 1); }
    x.stroke();
    this.lw(x, 1.2); x.beginPath(); x.ellipse(cx, top - r * 0.66, r * 0.22, r * 0.07, 0, 0, 7); this.fl(x, '#8b6a46');
    // kapı
    x.beginPath(); x.rect(cx - r * 0.2, by - wh * 0.78, r * 0.4, wh * 0.78); this.fl(x, '#b0412e');
    x.strokeStyle = '#e8b923'; x.lineWidth = 1; x.beginPath(); x.rect(cx - r * 0.14, by - wh * 0.7, r * 0.28, wh * 0.62); x.moveTo(cx, by - wh * 0.7); x.lineTo(cx, by - wh * 0.08); x.stroke();
    if (smoke) Art.smoke(x, cx, top - r * 0.7);
  },
  // Büyük han otağı: çizgili, saçaklı
  pavilion(x, cx, by, w, h, col) {
    const wb = h * 0.5, top = by - wb;
    this.lw(x, 1.4);
    x.beginPath(); x.rect(cx - w / 2, top, w, wb); this.fl(x, '#efe5cf');
    for (let i = 0; i < 8; i += 2) { x.beginPath(); x.rect(cx - w / 2 + i * w / 8, top, w / 8, wb); this.fl(x, col); }
    // tepe çadırları
    x.beginPath(); x.moveTo(cx - w / 2 - 6, top); x.lineTo(cx - w * 0.26, by - h); x.lineTo(cx, top - h * 0.18); x.lineTo(cx + w * 0.26, by - h); x.lineTo(cx + w / 2 + 6, top); x.closePath(); this.fl(x, '#e9dcc0');
    x.lineWidth = 0.7; x.beginPath();
    for (let i = 0; i <= 6; i++) { const k = i / 6; x.moveTo(cx - w * 0.26, by - h); x.lineTo(cx - w / 2 - 6 + k * (w / 2 + 6), top); x.moveTo(cx + w * 0.26, by - h); x.lineTo(cx + k * (w / 2 + 6), top); }
    x.stroke();
    // saçak (altın yarım daireler)
    this.lw(x, 1);
    for (let px = cx - w / 2 - 4; px < cx + w / 2 + 4; px += 8) { x.beginPath(); x.arc(px + 4, top, 4, 0, Math.PI); this.fl(x, '#e8b923'); }
    // giriş: açık kapı perdesi
    this.lw(x, 1.3);
    x.beginPath(); x.moveTo(cx - 14, by); x.lineTo(cx - 10, top + 6); x.lineTo(cx + 10, top + 6); x.lineTo(cx + 14, by); x.closePath(); this.fl(x, '#4a3424');
    x.beginPath(); x.moveTo(cx - 10, top + 6); x.quadraticCurveTo(cx - 22, by - 10, cx - 18, by); x.lineTo(cx - 14, by); x.closePath(); this.fl(x, col);
    x.beginPath(); x.moveTo(cx + 10, top + 6); x.quadraticCurveTo(cx + 22, by - 10, cx + 18, by); x.lineTo(cx + 14, by); x.closePath(); this.fl(x, col);
    for (const px of [cx - w * 0.26, cx + w * 0.26]) { x.beginPath(); x.arc(px, by - h - 3, 3, 0, 7); this.fl(x, '#e8b923'); }
  },
  tent(x, cx, by, w, h, col) {
    Art.drawTent(x, cx, by, w, h);
    this.lw(x, 1); x.beginPath(); x.moveTo(cx - w * 0.25, by - h); x.lineTo(cx + w * 0.3, by - h * 1.02); x.lineTo(cx + w * 0.3, by - h * 0.86); x.lineTo(cx - w * 0.25, by - h * 0.84); x.closePath(); this.fl(x, col);
  },
  // Kütük ev
  timber(x, cx, by, w, h, col, o = {}) {
    const top = by - h, rh = o.roofH || h * 0.75;
    this.lw(x, 1.4);
    x.beginPath(); x.rect(cx - w / 2, top, w, h); this.fl(x, '#c9a877');
    x.lineWidth = 0.6; x.beginPath(); for (let yy = top + 5; yy < by; yy += 5) { x.moveTo(cx - w / 2, yy); x.lineTo(cx + w / 2, yy); } x.stroke();
    x.lineWidth = 0.8; for (let yy = top + 2.5; yy < by; yy += 5) for (const ex of [cx - w / 2, cx + w / 2]) { x.beginPath(); x.arc(ex, yy, 2.4, 0, 7); this.fl(x, '#b38d60'); }
    // çatı (kiremit tahta)
    this.lw(x, 1.4);
    x.beginPath(); x.moveTo(cx - w / 2 - 7, top + 2); x.lineTo(cx, top - rh); x.lineTo(cx + w / 2 + 7, top + 2); x.closePath(); this.fl(x, '#8c6239');
    x.lineWidth = 0.6; x.beginPath();
    for (let k = 0.2; k < 1; k += 0.2) { const yy = top + 2 - rh * k, hw = (w / 2 + 7) * (1 - k); x.moveTo(cx - hw, yy); x.lineTo(cx + hw, yy); }
    x.stroke();
    // saçak altı süs ve mahya boynuzları
    this.lw(x, 1.3); x.beginPath(); x.moveTo(cx - 6, top - rh - 6); x.lineTo(cx, top - rh); x.lineTo(cx + 6, top - rh - 6); x.stroke();
    x.beginPath(); x.moveTo(cx - w / 2 - 7, top + 2); x.lineTo(cx + w / 2 + 7, top + 2); x.lineTo(cx + w / 2 + 3, top + 6); x.lineTo(cx - w / 2 - 3, top + 6); x.closePath(); this.fl(x, col);
    // kapı ve pencereler
    if (o.door !== false) { const dw = Math.min(14, w * 0.22); x.beginPath(); x.rect(cx - dw / 2, by - h * 0.72, dw, h * 0.72); this.fl(x, '#6b4a2b'); x.lineWidth = 0.6; x.beginPath(); x.moveTo(cx, by - h * 0.72); x.lineTo(cx, by); x.stroke(); }
    this.lw(x, 1);
    const nw = o.win === undefined ? 2 : o.win;
    for (let i = 0; i < nw; i++) { const wx = cx + (i % 2 ? 1 : -1) * w * (0.3 + 0.12 * ((i / 2) | 0)); x.beginPath(); x.rect(wx - 4, top + h * 0.3, 8, 7); this.fl(x, '#f0d98a'); x.beginPath(); x.moveTo(wx, top + h * 0.3); x.lineTo(wx, top + h * 0.3 + 7); x.stroke(); x.beginPath(); x.rect(wx - 8, top + h * 0.3, 4, 7); this.fl(x, col); x.beginPath(); x.rect(wx + 4, top + h * 0.3, 4, 7); this.fl(x, col); }
    if (o.smoke) { x.beginPath(); x.rect(cx + w * 0.22, top - rh * 0.7, 7, rh * 0.5); this.fl(x, '#9a8b70'); Art.smoke(x, cx + w * 0.22 + 3, top - rh * 0.72); }
  },
  // Sivri kazıklı çit (şarampole)
  palisade(x, x0, x1, by, hh, gate) {
    this.lw(x, 1.1);
    for (let px = x0; px < x1; px += 6) {
      if (gate && Math.abs(px + 3 - gate) < 14) continue;
      x.beginPath(); x.moveTo(px, by); x.lineTo(px, by - hh); x.lineTo(px + 3, by - hh - 5); x.lineTo(px + 6, by - hh); x.lineTo(px + 6, by); x.closePath(); this.fl(x, '#b38d60');
    }
    x.lineWidth = 0.9; x.beginPath(); x.moveTo(x0, by - hh * 0.35); x.lineTo(x1, by - hh * 0.35); x.stroke();
  },
  // Ahşap gözcü kulesi
  woodTower(x, cx, by, h, col) {
    this.lw(x, 1.5);
    x.beginPath(); x.moveTo(cx - 9, by); x.lineTo(cx - 6, by - h); x.moveTo(cx + 9, by); x.lineTo(cx + 6, by - h); x.moveTo(cx - 8, by - h * 0.2); x.lineTo(cx + 7, by - h * 0.6); x.moveTo(cx + 8, by - h * 0.2); x.lineTo(cx - 7, by - h * 0.6); x.stroke();
    x.beginPath(); x.rect(cx - 10, by - h - 8, 20, 8); this.fl(x, '#b38d60');
    x.beginPath(); x.moveTo(cx - 12, by - h - 14); x.lineTo(cx, by - h - 24); x.lineTo(cx + 12, by - h - 14); x.closePath(); this.fl(x, '#8c6239');
    x.beginPath(); x.moveTo(cx - 9, by - h - 14); x.lineTo(cx - 9, by - h - 8); x.moveTo(cx + 9, by - h - 14); x.lineTo(cx + 9, by - h - 8); x.stroke();
    if (col) this.flag(x, cx, by - h - 24, 14, col);
  },
  // Taş duvar ve örgü
  wall(x, x0, top, w, h, c) {
    this.lw(x, 1.4); x.beginPath(); x.rect(x0, top, w, h); this.fl(x, c || '#e3d6b8');
    x.lineWidth = 0.45; x.beginPath();
    let r = 0;
    for (let yy = top + 6; yy < top + h; yy += 6, r++) { x.moveTo(x0, yy); x.lineTo(x0 + w, yy); for (let xx = x0 + (r % 2 ? 4 : 9); xx < x0 + w; xx += 10) { x.moveTo(xx, yy - 6); x.lineTo(xx, yy); } }
    x.stroke();
  },
  merlons(x, x0, top, w, c) { this.lw(x, 1.1); for (let i = x0; i < x0 + w - 3; i += 7) { x.beginPath(); x.rect(i, top - 5, 4.5, 5); this.fl(x, c || '#e3d6b8'); } },
  arch(x, cx, by, w, h, c) { this.lw(x, 1.2); x.beginPath(); x.moveTo(cx - w / 2, by); x.lineTo(cx - w / 2, by - h + w / 2); x.arc(cx, by - h + w / 2, w / 2, Math.PI, 0); x.lineTo(cx + w / 2, by); x.closePath(); this.fl(x, c || '#5a4430'); },
  // Kültüre göre çatı / kubbe tepeliği
  cap(x, cx, top, w, sty, col, big) {
    this.lw(x, 1.4);
    if (sty === 'dome') {
      x.beginPath(); x.rect(cx - w * 0.42, top - w * 0.14, w * 0.84, w * 0.14); this.fl(x, '#e3d6b8');
      for (let i = -2; i <= 2; i++) this.arch(x, cx + i * w * 0.16, top, w * 0.07, w * 0.11, '#5a4430');
      x.beginPath(); x.ellipse(cx, top - w * 0.14, w * 0.42, w * 0.4, 0, Math.PI, 0); x.closePath(); this.fl(x, '#9fb8a0');
      x.lineWidth = 0.6; x.beginPath(); for (let i = -3; i <= 3; i++) { x.moveTo(cx + i * w * 0.12, top - w * 0.14); x.quadraticCurveTo(cx + i * w * 0.06, top - w * 0.45, cx, top - w * 0.54); } x.stroke();
      this.lw(x, 1.2); x.beginPath(); x.moveTo(cx, top - w * 0.54); x.lineTo(cx, top - w * 0.64); x.stroke();
      x.beginPath(); x.arc(cx, top - w * 0.68, 3.4, 0.6, Math.PI * 2 - 0.6); x.arc(cx + 1.6, top - w * 0.68, 2.6, Math.PI * 2 - 0.9, 0.9, true); x.closePath(); this.fl(x, '#e8b923');
    } else if (sty === 'onion') {
      x.beginPath(); x.rect(cx - w * 0.18, top - w * 0.2, w * 0.36, w * 0.2); this.fl(x, '#efe2c4');
      x.beginPath(); x.moveTo(cx - w * 0.2, top - w * 0.2); x.bezierCurveTo(cx - w * 0.42, top - w * 0.42, cx - w * 0.1, top - w * 0.55, cx, top - w * 0.7); x.bezierCurveTo(cx + w * 0.1, top - w * 0.55, cx + w * 0.42, top - w * 0.42, cx + w * 0.2, top - w * 0.2); x.closePath(); this.fl(x, big ? '#d4ac0d' : col);
      x.lineWidth = 0.6; x.beginPath(); for (const k of [-0.1, 0, 0.1]) { x.moveTo(cx + k * w, top - w * 0.21); x.quadraticCurveTo(cx + k * w * 2.2, top - w * 0.45, cx, top - w * 0.69); } x.stroke();
      this.lw(x, 1.2); x.beginPath(); x.moveTo(cx, top - w * 0.7); x.lineTo(cx, top - w * 0.84); x.moveTo(cx - 4, top - w * 0.79); x.lineTo(cx + 4, top - w * 0.79); x.stroke();
    } else if (sty === 'pagoda') {
      for (let k = 0; k < (big ? 3 : 2); k++) {
        const yy = top - k * w * 0.2, hw = w * (0.56 - k * 0.12);
        if (k) { x.beginPath(); x.rect(cx - hw * 0.6, yy, hw * 1.2, w * 0.1); this.fl(x, '#c0392b'); }
        x.beginPath(); x.moveTo(cx - hw - 6, yy - 4); x.quadraticCurveTo(cx - hw * 0.6, yy - 2, cx - hw * 0.5, yy - w * 0.12); x.lineTo(cx + hw * 0.5, yy - w * 0.12); x.quadraticCurveTo(cx + hw * 0.6, yy - 2, cx + hw + 6, yy - 4); x.lineTo(cx + hw, yy); x.lineTo(cx - hw, yy); x.closePath(); this.fl(x, '#3d5a4a');
      }
      const ty = top - (big ? 3 : 2) * w * 0.2 + w * 0.08;
      x.beginPath(); x.moveTo(cx, ty); x.lineTo(cx, ty - 14); x.stroke(); for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(cx, ty - 4 - i * 4, 2.2, 0, 7); this.fl(x, '#e8b923'); }
    } else if (sty === 'step') {
      for (let k = 0; k < 3; k++) { const hw = w * (0.46 - k * 0.12), yy = top - k * w * 0.1; this.wall(x, cx - hw, yy - w * 0.1, hw * 2, w * 0.1, '#d8c79c'); }
      x.beginPath(); x.rect(cx - w * 0.1, top - w * 0.44, w * 0.2, w * 0.14); this.fl(x, '#efe2c4');
      x.beginPath(); x.moveTo(cx - w * 0.14, top - w * 0.44); x.lineTo(cx, top - w * 0.52); x.lineTo(cx + w * 0.14, top - w * 0.44); x.closePath(); this.fl(x, col);
      x.lineWidth = 0.8; x.beginPath(); for (let i = -2; i <= 2; i++) { x.moveTo(cx + i * 2.4, top); x.lineTo(cx + i * 1.6, top - w * 0.3); } x.stroke();
    } else {
      x.beginPath(); x.moveTo(cx - w / 2 - 6, top + 1); x.lineTo(cx - w * 0.3, top - w * 0.36); x.lineTo(cx + w * 0.3, top - w * 0.36); x.lineTo(cx + w / 2 + 6, top + 1); x.closePath(); this.fl(x, '#6b7680');
      x.lineWidth = 0.5; x.beginPath(); for (let k = 0.25; k < 1; k += 0.25) { const yy = top - w * 0.36 * k, hw = w / 2 + 6 - (w * 0.2 + 6) * k; x.moveTo(cx - hw, yy); x.lineTo(cx + hw, yy); } x.stroke();
      if (big) { this.lw(x, 1.3); x.beginPath(); x.moveTo(cx - 7, top - w * 0.36); x.lineTo(cx, top - w * 0.72); x.lineTo(cx + 7, top - w * 0.36); x.closePath(); this.fl(x, '#6b7680'); x.beginPath(); x.moveTo(cx, top - w * 0.72); x.lineTo(cx, top - w * 0.8); x.stroke(); }
    }
  },
  // Burç (köşe kulesi)
  turret(x, cx, by, w, h, sty, col) {
    this.wall(x, cx - w / 2, by - h, w, h);
    this.merlons(x, cx - w / 2 - 1, by - h, w + 2);
    x.fillStyle = '#2b2018'; x.fillRect(cx - 1.5, by - h * 0.72, 3, 8);
    const t = by - h - 5;
    this.lw(x, 1.3);
    if (sty === 'dome') { x.beginPath(); x.ellipse(cx, t, w * 0.42, w * 0.5, 0, Math.PI, 0); x.closePath(); this.fl(x, '#9fb8a0'); }
    else if (sty === 'onion') { x.beginPath(); x.moveTo(cx - w * 0.3, t); x.bezierCurveTo(cx - w * 0.6, t - w * 0.4, cx - w * 0.1, t - w * 0.6, cx, t - w * 0.85); x.bezierCurveTo(cx + w * 0.1, t - w * 0.6, cx + w * 0.6, t - w * 0.4, cx + w * 0.3, t); x.closePath(); this.fl(x, col); }
    else if (sty === 'pagoda') { x.beginPath(); x.moveTo(cx - w * 0.75, t); x.quadraticCurveTo(cx - w * 0.3, t - 2, cx, t - w * 0.45); x.quadraticCurveTo(cx + w * 0.3, t - 2, cx + w * 0.75, t); x.closePath(); this.fl(x, '#3d5a4a'); }
    else if (sty === 'step') { x.beginPath(); x.rect(cx - w * 0.3, t - 6, w * 0.6, 6); this.fl(x, '#d8c79c'); }
    else { x.beginPath(); x.moveTo(cx - w * 0.6, t); x.lineTo(cx, t - w * 1.1); x.lineTo(cx + w * 0.6, t); x.closePath(); this.fl(x, '#6b7680'); }
    this.flag(x, cx, t - (sty === 'onion' ? w * 0.85 : sty === 'gable' ? w * 1.1 : w * 0.45), 16, col);
  },
  // Taş saray / kale
  palace(x, cx, by, w, h, sty, col) {
    const tw = w * 0.2;
    this.wall(x, cx - w / 2, by - h * 0.7, w, h * 0.7);
    this.merlons(x, cx - w / 2, by - h * 0.7, w);
    // ana gövde ve kubbe
    this.wall(x, cx - w * 0.28, by - h, w * 0.56, h);
    this.lw(x, 1.2); x.beginPath(); x.moveTo(cx - w * 0.28, by - h + 6); x.lineTo(cx + w * 0.28, by - h + 6); x.stroke();
    for (let i = -1; i <= 1; i += 2) this.arch(x, cx + i * w * 0.16, by - h * 0.45, 7, 14, '#5a4430');
    this.cap(x, cx, by - h, w * 0.56, sty, col, true);
    for (const s of [-1, 1]) this.turret(x, cx + s * (w / 2 - tw / 2), by, tw, h * 1.05, sty, col);
    // kapı: altın çivili kemer
    this.arch(x, cx, by, 18, 28, '#6b4a2b');
    x.fillStyle = '#e8b923'; for (const [dx, dy] of [[-5, -6], [5, -6], [-5, -14], [5, -14]]) { x.beginPath(); x.arc(cx + dx, by + dy, 1.2, 0, 7); x.fill(); }
    this.lw(x, 1.2); x.beginPath(); x.moveTo(cx - 13, by - 22); x.arc(cx, by - 19, 13, Math.PI * 1.05, -0.05); x.stroke();
    // sancak örtüleri
    for (const s of [-1, 1]) { const bx = cx + s * w * 0.18; x.beginPath(); x.moveTo(bx - 5, by - h * 0.66); x.lineTo(bx + 5, by - h * 0.66); x.lineTo(bx + 5, by - h * 0.3); x.lineTo(bx, by - h * 0.36); x.lineTo(bx - 5, by - h * 0.3); x.closePath(); this.fl(x, col); x.beginPath(); x.arc(bx, by - h * 0.52, 2, 0, 7); this.fl(x, '#e8b923'); }
  },
  // Taş ev
  stoneHouse(x, cx, by, w, h, sty, col) {
    this.wall(x, cx - w / 2, by - h, w, h);
    this.arch(x, cx, by, 9, 16, '#6b4a2b');
    for (const s of [-1, 1]) this.arch(x, cx + s * w * 0.3, by - h * 0.4, 5, 9, '#5a4430');
    if (sty === 'dome') { this.merlons(x, cx - w / 2, by - h, w, '#efe2c4'); this.lw(x, 1.2); x.beginPath(); x.ellipse(cx - w * 0.2, by - h - 5, w * 0.2, w * 0.2, 0, Math.PI, 0); x.closePath(); this.fl(x, '#9fb8a0'); }
    else if (sty === 'step') { this.lw(x, 1.2); x.beginPath(); x.rect(cx - w / 2 - 3, by - h - 4, w + 6, 4); this.fl(x, '#b38d60'); for (let i = cx - w / 2; i <= cx + w / 2; i += 8) { x.beginPath(); x.arc(i, by - h + 2, 1.6, 0, 7); this.fl(x, '#8b6a46'); } }
    else this.cap(x, cx, by - h, w, sty === 'onion' ? 'gable' : sty, col, false);
    this.lw(x, 1); x.beginPath(); x.rect(cx - w / 2, by - h * 0.62, w, 3); this.fl(x, col);
  },
  // Okçu hedefi
  target(x, tx, ty) { this.lw(x, 1.2); x.beginPath(); x.moveTo(tx - 4, ty + 10); x.lineTo(tx, ty); x.lineTo(tx + 4, ty + 10); x.stroke(); x.beginPath(); x.arc(tx, ty - 6, 8, 0, 7); this.fl(x, '#efe2c4'); x.beginPath(); x.arc(tx, ty - 6, 5, 0, 7); this.fl(x, '#c0281e'); x.beginPath(); x.arc(tx, ty - 6, 2, 0, 7); this.fl(x, '#efe2c4'); },
  // Silah sehpası
  rack(x, rx, ry) { this.lw(x, 1.2); x.beginPath(); x.moveTo(rx - 10, ry); x.lineTo(rx - 10, ry - 12); x.moveTo(rx + 10, ry); x.lineTo(rx + 10, ry - 12); x.moveTo(rx - 12, ry - 10); x.lineTo(rx + 12, ry - 10); x.stroke(); for (let i = -8; i <= 8; i += 4) { x.beginPath(); x.moveTo(rx + i, ry); x.lineTo(rx + i + 2, ry - 30); x.stroke(); x.fillStyle = INK; x.beginPath(); x.moveTo(rx + i + 0.5, ry - 30); x.lineTo(rx + i + 2.6, ry - 36); x.lineTo(rx + i + 3.5, ry - 29.5); x.fill(); } },
  goldPile(x, gx, gy) { this.lw(x, 1); for (const [a, b, r] of [[-8, 0, 6], [6, 1, 5], [-1, -6, 5]]) { x.beginPath(); x.ellipse(gx + a, gy + b, r, r * 0.7, 0, 0, 7); this.fl(x, '#e8b923'); } x.fillStyle = '#fff6c8'; for (const [a, b] of [[-9, -1], [5, 0], [-2, -7]]) x.fillRect(gx + a, gy + b, 1.6, 1.6); },
  sack(x, sx, sy) { this.lw(x, 1.1); x.beginPath(); x.moveTo(sx - 5, sy); x.quadraticCurveTo(sx - 7, sy - 9, sx - 2, sy - 11); x.lineTo(sx + 2, sy - 11); x.quadraticCurveTo(sx + 7, sy - 9, sx + 5, sy); x.closePath(); this.fl(x, '#d9c49a'); x.fillStyle = '#b8860b'; x.font = 'bold 6px Georgia'; x.textAlign = 'center'; x.fillText('◈', sx, sy - 3); },
  // Değirmen: yel kanatları köylü varken döner
  mill(x, cx, by, age, ang, col) {
    let hubY;
    if (age <= 1) {
      this.lw(x, 1.5); x.beginPath(); x.moveTo(cx - 14, by); x.lineTo(cx, by - 26); x.lineTo(cx + 14, by); x.moveTo(cx, by); x.lineTo(cx, by - 26); x.stroke();
      x.beginPath(); x.rect(cx - 13, by - 58, 26, 32); this.fl(x, '#b38d60');
      x.lineWidth = 0.6; x.beginPath(); for (let i = -9; i < 13; i += 5) { x.moveTo(cx + i, by - 58); x.lineTo(cx + i, by - 26); } x.stroke();
      this.lw(x, 1.3); x.beginPath(); x.moveTo(cx - 15, by - 58); x.lineTo(cx, by - 70); x.lineTo(cx + 15, by - 58); x.closePath(); this.fl(x, '#8c6239');
      hubY = by - 52;
    } else if (age === 2) {
      x.beginPath(); x.moveTo(cx - 20, by); x.lineTo(cx - 13, by - 64); x.lineTo(cx + 13, by - 64); x.lineTo(cx + 20, by); x.closePath(); this.lw(x, 1.5); this.fl(x, '#c9a877');
      x.lineWidth = 0.6; x.beginPath(); for (let yy = by - 6; yy > by - 64; yy -= 6) { const k = (by - yy) / 64, hw = 20 - 7 * k; x.moveTo(cx - hw, yy); x.lineTo(cx + hw, yy); } x.stroke();
      this.lw(x, 1.3); x.beginPath(); x.rect(cx - 5, by - 18, 10, 18); this.fl(x, '#6b4a2b');
      x.beginPath(); x.rect(cx - 3, by - 44, 6, 7); this.fl(x, '#f0d98a');
      x.beginPath(); x.moveTo(cx - 16, by - 64); x.quadraticCurveTo(cx, by - 86, cx + 16, by - 64); x.closePath(); this.fl(x, '#8c6239');
      x.beginPath(); x.moveTo(cx - 24, by - 26); x.lineTo(cx + 24, by - 26); x.lineTo(cx + 22, by - 22); x.lineTo(cx - 22, by - 22); x.closePath(); this.fl(x, '#b38d60');
      hubY = by - 70;
    } else {
      x.beginPath(); x.moveTo(cx - 22, by); x.lineTo(cx - 15, by - 72); x.lineTo(cx + 15, by - 72); x.lineTo(cx + 22, by); x.closePath(); this.lw(x, 1.5); this.fl(x, '#e3d6b8');
      x.lineWidth = 0.45; x.beginPath(); let r = 0; for (let yy = by - 6; yy > by - 72; yy -= 6, r++) { const k = (by - yy) / 72, hw = 22 - 7 * k; x.moveTo(cx - hw, yy); x.lineTo(cx + hw, yy); for (let xx = -hw + (r % 2 ? 3 : 7); xx < hw; xx += 9) { x.moveTo(cx + xx, yy); x.lineTo(cx + xx, yy + 6); } } x.stroke();
      this.arch(x, cx, by, 11, 20, '#6b4a2b');
      this.arch(x, cx, by - 40, 6, 10, '#5a4430');
      this.lw(x, 1.3); x.beginPath(); x.moveTo(cx - 19, by - 72); x.lineTo(cx, by - 96); x.lineTo(cx + 19, by - 72); x.closePath(); this.fl(x, col);
      x.beginPath(); x.rect(cx - 17, by - 75, 34, 3); this.fl(x, '#e8b923');
      hubY = by - 80;
    }
    // kanatlar
    const L = age <= 1 ? 40 : age === 2 ? 50 : 58;
    for (let i = 0; i < 4; i++) {
      const a = ang + i * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      this.lw(x, 1.6); x.beginPath(); x.moveTo(cx + 4, hubY); x.lineTo(cx + 4 + ca * L, hubY + sa * L); x.stroke();
      x.save(); x.translate(cx + 4, hubY); x.rotate(a);
      x.beginPath(); x.rect(L * 0.25, 0, L * 0.72, age >= 3 ? 10 : 8); this.lw(x, 0.9); this.fl(x, age <= 1 ? '#efe5cf' : '#f4efe2');
      x.lineWidth = 0.4; x.beginPath(); for (let k = 0.35; k < 0.97; k += 0.12) { x.moveTo(L * k, 0); x.lineTo(L * k, age >= 3 ? 10 : 8); } x.stroke();
      x.restore();
    }
    this.lw(x, 1.2); x.beginPath(); x.arc(cx + 4, hubY, 3.5, 0, 7); this.fl(x, '#e8b923');
  },

  /* ---------- Bina ana çizimi ---------- */
  draw(x, b, P, age) {
    const bx = b.x, by = b.y + b.h / 2, col = P ? P.color : '#c0392b', sty = this.sty(P), t = b.type;
    if (t === 'merkez') {
      if (age <= 1) {
        this.yurt(x, bx - 46, by - 30, 20, col); this.yurt(x, bx + 48, by - 28, 18, col, true);
        this.pavilion(x, bx, by - 2, 92, 92, col);
        this.tug(x, bx - 62, by, 84, col); this.tug(x, bx + 64, by, 84, col);
        this.flag(x, bx, by - 98, 26, col, true);
      } else if (age === 2) {
        this.palisade(x, bx - 70, bx + 70, by - 40, 20);
        this.woodTower(x, bx - 58, by - 34, 46, col); this.woodTower(x, bx + 58, by - 34, 46, col);
        this.timber(x, bx, by - 8, 82, 38, col, { roofH: 34, win: 4, smoke: true });
        this.timber(x, bx, by - 46, 34, 14, col, { roofH: 18, door: false, win: 0 });
        this.flag(x, bx, by - 78, 24, col, true);
        this.palisade(x, bx - 70, bx + 70, by + 2, 14, bx);
      } else {
        this.palace(x, bx, by, 130, 64, sty, col);
      }
    } else if (t === 'ev') {
      if (age <= 1) { this.yurt(x, bx, by - 2, 24, col, b.id % 3 === 0); }
      else if (age === 2) this.timber(x, bx, by - 2, 44, 22, col, { win: 1, smoke: b.id % 3 === 0 });
      else this.stoneHouse(x, bx, by - 2, 46, 26, sty, col);
    } else if (t === 'kisla') {
      if (age <= 1) { this.tent(x, bx - 30, by - 22, 40, 28, col); this.tent(x, bx + 26, by - 18, 44, 30, col); this.tent(x, bx - 4, by - 2, 48, 32, col); this.rack(x, bx + 46, by); this.tug(x, bx - 50, by, 70, col); }
      else if (age === 2) { this.palisade(x, bx - 54, bx + 54, by - 34, 16); this.timber(x, bx - 6, by - 4, 84, 30, col, { win: 4 }); this.rack(x, bx + 46, by); this.flag(x, bx - 6, by - 58, 20, col); }
      else { this.wall(x, bx - 52, by - 34, 104, 34); this.merlons(x, bx - 52, by - 34, 104); this.turret(x, bx - 44, by, 18, 50, sty, col); this.turret(x, bx + 44, by, 18, 50, sty, col); this.arch(x, bx, by, 20, 28, '#6b4a2b'); this.rack(x, bx + 22, by); this.flag(x, bx, by - 34, 26, col, true); }
    } else if (t === 'okcu') {
      if (age <= 1) this.tent(x, bx - 22, by - 4, 50, 34, col);
      else if (age === 2) this.timber(x, bx - 20, by - 4, 56, 26, col, { win: 1 });
      else this.stoneHouse(x, bx - 20, by - 4, 58, 32, sty, col);
      for (const tx of [26, 44]) this.target(x, bx + tx, by - 12);
      this.flag(x, bx - 50, by, 40, col);
    } else if (t === 'ahir') {
      if (age <= 1) { this.lw(x, 1.2); x.beginPath(); for (const px of [-50, -25, 0, 25, 50]) { x.moveTo(bx + px, by); x.lineTo(bx + px, by - 14); } x.moveTo(bx - 50, by - 11); x.quadraticCurveTo(bx, by - 6, bx + 50, by - 11); x.stroke(); this.tent(x, bx - 26, by - 30, 40, 26, col); }
      else if (age === 2) { this.timber(x, bx, by - 30, 90, 26, col, { win: 0, door: false }); this.lw(x, 1); for (let i = -36; i <= 36; i += 18) this.arch(x, bx + i, by - 30, 12, 18, '#4a3424'); this.palisade(x, bx - 54, bx + 54, by, 8, bx); }
      else { this.wall(x, bx - 48, by - 60, 96, 30); for (let i = -36; i <= 36; i += 18) this.arch(x, bx + i, by - 30, 12, 20, '#4a3424'); this.cap(x, bx, by - 60, 96, sty === 'dome' || sty === 'onion' ? 'gable' : sty, col, false); }
      Art.horse(x, bx - 18, by - 6, 1); Art.horse(x, bx + 18, by - 2, -1);
      this.flag(x, bx + 52, by - 10, 34, col);
    } else if (t === 'tophane') {
      if (age <= 2) this.timber(x, bx - 16, by - 8, 70, 34, col, { win: 2, smoke: true });
      else { this.wall(x, bx - 50, by - 44, 72, 44); this.merlons(x, bx - 50, by - 44, 72); this.lw(x, 1.3); x.beginPath(); x.rect(bx - 44, by - 74, 12, 30); this.fl(x, '#c9b994'); Art.smoke(x, bx - 38, by - 76); this.arch(x, bx - 14, by, 18, 26, '#3a2a1e'); x.fillStyle = 'rgba(232,140,40,0.6)'; x.beginPath(); x.arc(bx - 14, by - 8, 5, 0, 7); x.fill(); }
      x.save(); x.translate(bx + 34, by - 2); x.scale(1.2, 1.2); Art.drawMachineShape(x, { type: 'cannon', dir: -1, atkT: 0, color: col }); x.restore();
      this.flag(x, bx + 52, by - 30, 30, col);
    } else if (t === 'oduncu' || t === 'madenci') {
      if (age <= 1) this.tent(x, bx - 12, by - 2, 42, 30, col);
      else if (age === 2) this.timber(x, bx - 12, by - 2, 40, 22, col, { win: 1 });
      else this.stoneHouse(x, bx - 12, by - 2, 40, 24, sty, col);
      if (t === 'oduncu') Art.drawProp(x, { type: 'logs', x: bx + 22, y: by - 4 }, true);
      else { Art.drawProp(x, { type: 'crates', x: bx + 22, y: by - 6 }, true); this.goldPile(x, bx + 22, by - 20); }
    } else if (t === 'kule') {
      if (age <= 1) this.woodTower(x, bx, by, 38, col);
      else if (age === 2) { Art.drawTower(x, bx, by, false); this.flag(x, bx, by - 78, 16, col); }
      else this.turret(x, bx, by, 32, 74, sty, col);
    } else if (t === 'kkule') {
      this.woodTower(x, bx, by, 46, col);
    } else if (t === 'degirmen') {
      this.mill(x, bx - 4, by - 2, age, b.ang || 0, col);
      this.sack(x, bx + 26, by); this.sack(x, bx + 34, by - 3); this.goldPile(x, bx - 28, by - 2);
    } else return false;
    return true;
  }
};
