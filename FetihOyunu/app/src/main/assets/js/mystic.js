/* ==========================================================
   FETİH — Efsanevi diyarlar: Şahmeran, Tepegöz, Zümrüdüanka
   Yaratık, yuva ve süs çizimleri (mürekkep üslubu)
   ========================================================== */
'use strict';

const Myth = {
  t: 0,
  // Birim çizimi: (0,0) ayak/zemin noktası, ölçek RTS.drawUnit'te verilir
  unit(x, f, kind) {
    const sw = f.atkT > 0 ? Math.sin((0.3 - f.atkT) / 0.3 * Math.PI) : 0, w = Math.sin(f.ph || 0);
    x.save(); x.scale(f.dir || 1, 1); x.lineCap = 'round'; x.lineJoin = 'round';
    if (kind === 'naga') this.naga(x, f, sw, w);
    else if (kind === 'sahmeran') this.sahmeran(x, f, sw, w);
    else if (kind === 'giant') this.giant(x, f, sw, w, f.type === 'tepegoz');
    else if (kind === 'anka' || kind === 'bird') this.bird(x, f, sw, kind === 'anka');
    else if (kind === 'devil') this.devil(x, f, sw, w, f.type === 'seytan');
    else if (kind === 'cin') this.cin(x, f, sw);
    else if (kind === 'person') this.person(x, f, w);
    else if (kind === 'herd') this.herd(x, f, w);
    else if (kind === 'pack') this.pack(x, f);
    x.restore();
  },
  snakeHead(x, hx, hy, s, col, id) {
    x.fillStyle = col; x.strokeStyle = INK; x.lineWidth = 1.2;
    x.beginPath(); x.ellipse(hx, hy, 6 * s, 4.2 * s, 0, 0, 7); x.fill(); x.stroke();
    x.fillStyle = '#f0d040'; x.beginPath(); x.ellipse(hx + 2.4 * s, hy - 1.2 * s, 1.5 * s, 1.1 * s, 0, 0, 7); x.fill();
    x.fillStyle = INK; x.fillRect(hx + 2.2 * s, hy - 2.2 * s, 0.6 * s, 2 * s);
    if (Math.sin(this.t * 5 + id) > 0.55) { x.strokeStyle = '#c0281e'; x.lineWidth = 0.9; x.beginPath(); x.moveTo(hx + 5.5 * s, hy + 0.5); x.lineTo(hx + 9 * s, hy + 0.5); x.lineTo(hx + 11 * s, hy - 1.5 * s); x.moveTo(hx + 9 * s, hy + 0.5); x.lineTo(hx + 11 * s, hy + 2.2 * s); x.stroke(); }
  },
  // Yılan askeri: belden aşağısı yılan, kalkan ve mızrak taşır, başında kobra yelesi
  naga(x, f, sw, w) {
    const tail = () => { x.beginPath(); x.moveTo(-32, -1 + w * 2); x.bezierCurveTo(-22, 6 - w * 3, -11, 4 + w * 2, -4, -2); x.quadraticCurveTo(3, -9, 0, -20); };
    x.strokeStyle = INK; x.lineWidth = 10; tail(); x.stroke();
    x.strokeStyle = '#4e8a3a'; x.lineWidth = 7.4; tail(); x.stroke();
    x.strokeStyle = '#d8cf8c'; x.lineWidth = 2.2; x.setLineDash([3, 3]); tail(); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#3f7a32'; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.moveTo(-32, -4 + w * 2); x.lineTo(-38, -1 + w * 2); x.lineTo(-32, 2 + w * 2); x.closePath(); x.fill(); x.stroke();
    Art.drawTorso(x, { color: f.color, armorTier: 1, type: 'spear', tool: 'mizrak', id: f.id, st: f.st }, -20, -37, sw, w);
    const hy = -45;
    x.fillStyle = '#3f7a32'; x.strokeStyle = INK; x.lineWidth = 1.4;
    x.beginPath(); x.ellipse(0, hy + 2, 9, 10.5, 0, 0, 7); x.fill(); x.stroke();
    x.fillStyle = '#d8cf8c'; x.beginPath(); x.ellipse(0.6, hy + 4, 4, 6.4, 0, 0, 7); x.fill();
    x.strokeStyle = '#3f7a32'; x.lineWidth = 1; x.beginPath(); x.moveTo(-2, hy + 2); x.quadraticCurveTo(0.6, hy + 6, 3, hy + 2); x.stroke();
    this.snakeHead(x, 3, hy - 3, 1.05, '#5c9a44', f.id);
  },
  // Şahmeran: yılanların şahı; taçlı kadın başı, kıvrım kıvrım yılan gövdesi, kuyruğunda yılan başı
  sahmeran(x, f, sw, w) {
    const G = '#3c8a4c', S = '#e0b23a';
    const scaled = (path, lw) => { x.strokeStyle = INK; x.lineWidth = lw + 3; path(); x.stroke(); x.strokeStyle = G; x.lineWidth = lw; path(); x.stroke(); x.strokeStyle = S; x.lineWidth = 2; x.setLineDash([2.5, 4]); path(); x.stroke(); x.setLineDash([]); };
    scaled(() => { x.beginPath(); x.ellipse(-4, -4, 32, 9, 0, 0, 7); }, 10);
    scaled(() => { x.beginPath(); x.ellipse(-2, -12, 23, 7, 0, 0, 7); }, 9);
    // yukarı kalkmış kuyruk ve ucundaki yılan başı
    const tl = () => { x.beginPath(); x.moveTo(-30, -6); x.quadraticCurveTo(-52, -22 + w * 3, -42, -50); };
    scaled(tl, 6.4);
    this.snakeHead(x, -40, -53, 1.1, '#4e8a3a', f.id + 3);
    // belden yukarı yükselen gövde
    const bd = () => { x.beginPath(); x.moveTo(-2, -16); x.quadraticCurveTo(12, -26, 3, -40); };
    scaled(bd, 11);
    x.strokeStyle = '#efe3a8'; x.lineWidth = 3; x.beginPath(); x.moveTo(3, -17); x.quadraticCurveTo(15, -27, 6, -40); x.stroke();
    // uzun kara saç (arkada)
    x.fillStyle = '#1d1712'; x.strokeStyle = INK; x.lineWidth = 1;
    x.beginPath(); x.moveTo(-4, -66); x.quadraticCurveTo(-14 - w * 2, -52, -10, -36); x.quadraticCurveTo(-4, -42, -2, -56); x.closePath(); x.fill(); x.stroke();
    // elbise
    x.fillStyle = '#2f6f3f'; x.strokeStyle = INK; x.lineWidth = 1.3;
    x.beginPath(); x.moveTo(-6, -38); x.lineTo(-4, -56); x.lineTo(6, -56); x.lineTo(9, -38); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = S; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-5, -55); x.quadraticCurveTo(1, -50, 6, -55); x.stroke();
    x.fillStyle = '#c0281e'; x.beginPath(); x.arc(0.6, -51.4, 1.5, 0, 7); x.fill();
    // kollar: biri asa sallar (yılan başlı altın asa)
    x.strokeStyle = INK; x.lineWidth = 2.4;
    const a = -0.9 + sw * 2, hx = 2 + Math.cos(a) * 15, hy = -53 + Math.sin(a) * 15 + 6;
    x.beginPath(); x.moveTo(2, -53); x.lineTo(hx, hy); x.stroke();
    x.beginPath(); x.moveTo(1, -53); x.lineTo(-7, -44); x.stroke();
    x.save(); x.translate(hx, hy); x.rotate(a * 0.4 - 0.2);
    x.strokeStyle = '#b8901c'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, 14); x.lineTo(0, -24); x.stroke();
    x.fillStyle = '#e8b923'; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.ellipse(2, -26, 4.5, 3, -0.3, 0, 7); x.fill(); x.stroke();
    x.fillStyle = '#2e9e6b'; x.beginPath(); x.arc(3, -27, 1, 0, 7); x.fill();
    x.restore();
    // yüz
    x.fillStyle = '#f3e3c6'; x.strokeStyle = INK; x.lineWidth = 1.5; x.beginPath(); x.arc(1, -62, 7, 0, 7); x.fill(); x.stroke();
    x.fillStyle = INK; x.beginPath(); x.arc(3.6, -62.6, 1, 0, 7); x.fill();
    x.strokeStyle = INK; x.lineWidth = 0.8; x.beginPath(); x.moveTo(2, -65); x.lineTo(5, -65.4); x.stroke();
    x.strokeStyle = '#a8261c'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(3, -58.6); x.lineTo(5.4, -58.8); x.stroke();
    // altın taç
    x.fillStyle = '#e8b923'; x.strokeStyle = INK; x.lineWidth = 1.1;
    x.beginPath(); x.moveTo(-6, -67); x.lineTo(-6, -75); x.lineTo(-3, -71); x.lineTo(0, -78); x.lineTo(3, -71); x.lineTo(7, -75); x.lineTo(7, -67); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#2e9e6b'; x.beginPath(); x.arc(0.5, -70, 1.6, 0, 7); x.fill();
  },
  // Tepegöz (tek gözlü dev) ve devler: kalın gövde, post peştamal, çivili kocaman sopa
  giant(x, f, sw, w, one) {
    const skin = one ? '#caa17a' : '#9aa48f';
    x.strokeStyle = INK; x.lineWidth = 8.4;
    x.beginPath(); x.moveTo(-3, -22); x.lineTo(-3 + w * 6, 0); x.moveTo(4, -22); x.lineTo(4 - w * 6, 0); x.stroke();
    x.strokeStyle = skin; x.lineWidth = 5.6; x.beginPath(); x.moveTo(-3, -22); x.lineTo(-3 + w * 6, 0); x.moveTo(4, -22); x.lineTo(4 - w * 6, 0); x.stroke();
    // arka kol
    x.strokeStyle = INK; x.lineWidth = 6.4; x.beginPath(); x.moveTo(-6, -42); x.lineTo(-12, -26 - w * 2); x.stroke();
    x.strokeStyle = skin; x.lineWidth = 4; x.stroke();
    // gövde (göbek)
    x.fillStyle = skin; x.strokeStyle = INK; x.lineWidth = 1.6; x.beginPath(); x.ellipse(1, -35, 12, 14, 0, 0, 7); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(43,32,24,0.35)'; x.lineWidth = 1; x.beginPath(); x.arc(2, -33, 6, 0.3, 2.6); x.stroke();
    // post peştamal
    x.fillStyle = '#7a5434'; x.strokeStyle = INK; x.lineWidth = 1.2;
    x.beginPath(); x.moveTo(-11, -27); x.lineTo(12, -27); x.lineTo(10, -17); x.lineTo(6, -20); x.lineTo(2, -15); x.lineTo(-2, -20); x.lineTo(-6, -15); x.lineTo(-10, -19); x.closePath(); x.fill(); x.stroke();
    // ön kol ve sopa
    const a = -0.5 + sw * 2.4, hx = 4 + Math.cos(a) * 15, hy = -44 + Math.sin(a) * 15 + 8;
    x.strokeStyle = INK; x.lineWidth = 6.4; x.beginPath(); x.moveTo(5, -44); x.lineTo(hx, hy); x.stroke();
    x.strokeStyle = skin; x.lineWidth = 4; x.stroke();
    x.save(); x.translate(hx, hy); x.rotate(a - 1.25);
    x.fillStyle = '#7a5434'; x.strokeStyle = INK; x.lineWidth = 1.3;
    x.beginPath(); x.moveTo(-2, 6); x.lineTo(2, 6); x.lineTo(5, -26); x.quadraticCurveTo(0, -33, -5, -26); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#c9c9c9'; for (const [sx, sy] of [[4, -22], [-4, -18], [3, -14], [-3, -27]]) { x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + Math.sign(sx) * 3.5, sy - 1); x.lineTo(sx, sy - 2.5); x.closePath(); x.fill(); x.stroke(); }
    x.restore();
    // baş
    x.fillStyle = skin; x.strokeStyle = INK; x.lineWidth = 1.6; x.beginPath(); x.arc(2, -53, 8, 0, 7); x.fill(); x.stroke();
    x.fillStyle = INK; for (const hx2 of [-4, -1, 2, 5]) { x.beginPath(); x.moveTo(hx2, -60); x.lineTo(hx2 + 1.5, -64); x.lineTo(hx2 + 2.5, -60); x.fill(); }
    if (one) {
      x.fillStyle = '#fbf7ec'; x.strokeStyle = INK; x.lineWidth = 1.2; x.beginPath(); x.ellipse(4, -55, 4.2, 3.4, 0, 0, 7); x.fill(); x.stroke();
      x.fillStyle = '#7a2a1a'; x.beginPath(); x.arc(5, -55, 2, 0, 7); x.fill(); x.fillStyle = INK; x.beginPath(); x.arc(5.3, -55, 0.9, 0, 7); x.fill();
      x.lineWidth = 1.6; x.beginPath(); x.moveTo(-0.5, -59.5); x.quadraticCurveTo(4, -61.5, 8.5, -59); x.stroke();
    } else {
      x.fillStyle = INK; x.beginPath(); x.arc(3, -54, 1.1, 0, 7); x.arc(6.4, -54, 1.1, 0, 7); x.fill();
      x.fillStyle = '#efe2c4'; x.strokeStyle = INK; x.lineWidth = 1; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(2 + s * 5, -59); x.quadraticCurveTo(2 + s * 9, -64, 2 + s * 8, -68); x.lineTo(2 + s * 4, -60); x.closePath(); x.fill(); x.stroke(); }
    }
    x.strokeStyle = INK; x.lineWidth = 1.2; x.beginPath(); x.moveTo(1.5, -48.5); x.lineTo(7.5, -49); x.stroke();
    x.fillStyle = '#fbf7ec'; x.fillRect(3, -49, 1.4, 1.6); x.fillRect(5.6, -49, 1.4, 1.6);
  },
  // Zümrüdüanka ve dev kartallar: kanat çırpan kuşlar; Anka'nın uzun alevli kuyruğu var
  bird(x, f, sw, anka) {
    const fl = Math.sin(this.t * (anka ? 4.2 : 8) + f.id), s = anka ? 1.15 : 0.8;
    const body = anka ? '#1f8a6a' : '#7a5a3a', wing = anka ? '#27a37a' : '#5c4128', wing2 = anka ? '#e8b923' : '#8b6a46';
    x.save(); x.scale(s, s); x.rotate(sw * 0.35);
    if (anka) {
      for (const [c, dy, L] of [['#c0281e', -2, 62], ['#e8b923', 2, 70], ['#2e9e6b', 6, 58]]) {
        x.strokeStyle = INK; x.lineWidth = 4.6; x.beginPath(); x.moveTo(-10, 0); x.quadraticCurveTo(-34, dy + 10 + fl * 3, -L, dy + 4 - fl * 4); x.stroke();
        x.strokeStyle = c; x.lineWidth = 3; x.stroke();
        x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = 0.9; x.beginPath(); x.ellipse(-L, dy + 4 - fl * 4, 5, 3, 0.3, 0, 7); x.fill(); x.stroke();
      }
    } else { x.fillStyle = wing; x.strokeStyle = INK; x.lineWidth = 1.1; x.beginPath(); x.moveTo(-10, -2); x.lineTo(-24, -6); x.lineTo(-25, 2); x.lineTo(-22, 6); x.lineTo(-10, 3); x.closePath(); x.fill(); x.stroke(); }
    const wingP = (k) => { x.beginPath(); x.moveTo(4, -3); x.quadraticCurveTo(-4, -16 * fl * k - 6, -18, -30 * fl * k - 4); x.lineTo(-24, -24 * fl * k); x.lineTo(-14, -12 * fl * k + 2); x.lineTo(-8, 2); x.closePath(); };
    x.fillStyle = wing2; x.strokeStyle = INK; x.lineWidth = 1.2; x.save(); x.translate(2, -2); wingP(0.8); x.fill(); x.stroke(); x.restore();
    x.fillStyle = body; x.beginPath(); x.ellipse(0, 0, 14, 7, -0.1, 0, 7); x.fill(); x.stroke();
    if (f.atkT > 0) { x.strokeStyle = INK; x.lineWidth = 1.6; x.beginPath(); x.moveTo(2, 6); x.lineTo(6, 13); x.lineTo(9, 12); x.moveTo(-3, 6); x.lineTo(0, 13); x.lineTo(3, 12); x.stroke(); }
    x.fillStyle = anka ? body : '#f2ede0'; x.strokeStyle = INK; x.lineWidth = 1.2; x.beginPath(); x.arc(14, -6, 5.4, 0, 7); x.fill(); x.stroke();
    x.fillStyle = '#e8b923'; x.beginPath(); x.moveTo(18.5, -7.5); x.quadraticCurveTo(25, -7, 23, -2); x.lineTo(19, -4); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = INK; x.beginPath(); x.arc(15.6, -7.4, 1, 0, 7); x.fill();
    if (anka) { x.strokeStyle = '#e8b923'; x.lineWidth = 1.6; for (const [a, L] of [[-2.2, 9], [-1.8, 11], [-1.4, 8]]) { x.beginPath(); x.moveTo(12, -10); x.lineTo(12 + Math.cos(a) * L, -10 + Math.sin(a) * L); x.stroke(); } }
    x.fillStyle = wing; x.strokeStyle = INK; x.lineWidth = 1.2; wingP(1); x.fill(); x.stroke();
    x.strokeStyle = anka ? '#e8b923' : 'rgba(43,32,24,0.45)'; x.lineWidth = 0.9; x.beginPath(); for (let i = 1; i < 4; i++) { x.moveTo(-2 - i * 3, -2); x.lineTo(-8 - i * 4, -10 * fl - 4 - i * 4 * fl); } x.stroke();
    x.restore();
  },
  flame(x, fx, fy, s, id) {
    const fl = Math.sin(this.t * 9 + id) * 0.18 + 1;
    x.fillStyle = 'rgba(232,116,42,0.85)'; x.strokeStyle = INK; x.lineWidth = 1;
    x.beginPath(); x.moveTo(fx - 6 * s, fy); x.quadraticCurveTo(fx - 7 * s, fy - 10 * s * fl, fx, fy - 20 * s * fl); x.quadraticCurveTo(fx + 7 * s, fy - 10 * s * fl, fx + 6 * s, fy); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = 'rgba(248,208,64,0.9)'; x.beginPath(); x.moveTo(fx - 3 * s, fy); x.quadraticCurveTo(fx - 3 * s, fy - 6 * s * fl, fx, fy - 11 * s * fl); x.quadraticCurveTo(fx + 3 * s, fy - 6 * s * fl, fx + 3 * s, fy); x.closePath(); x.fill();
  },
  // Şeytan ve iblisler: kızıl deri, boynuz, keçi bacağı, oklu kuyruk, üç çatallı yaba; Şeytan'ın yarasa kanatları ve alev halesi var
  devil(x, f, sw, w, boss) {
    const skin = boss ? '#8e1b12' : '#b3362a';
    if (boss) {
      const fl = Math.sin(this.t * 2.5 + f.id) * 0.25;
      x.fillStyle = 'rgba(232,116,42,0.18)'; x.beginPath(); x.ellipse(0, -36, 34, 44, 0, 0, 7); x.fill();
      x.fillStyle = '#3b1410'; x.strokeStyle = INK; x.lineWidth = 1.3;
      for (const s of [-1, 1]) { x.beginPath(); x.moveTo(-2, -46); x.quadraticCurveTo(s * 18 - 6, -78 - fl * 10, s * 40 - 6, -70 - fl * 14); x.lineTo(s * 30 - 6, -56); x.lineTo(s * 34 - 6, -46 + fl * 6); x.lineTo(s * 22 - 6, -42); x.lineTo(s * 20 - 6, -32); x.closePath(); x.fill(); x.stroke(); }
    }
    // oklu kuyruk
    x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(-3, -22); x.quadraticCurveTo(-22, -16 + w * 4, -24, -36); x.stroke();
    x.strokeStyle = skin; x.lineWidth = 1.6; x.stroke();
    x.fillStyle = skin; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.moveTo(-24, -42); x.lineTo(-20, -35); x.lineTo(-28, -35); x.closePath(); x.fill(); x.stroke();
    // keçi bacakları ve toynak
    for (const [s, ph] of [[1, 0], [-1, Math.PI]]) {
      const k = Math.sin((f.ph || 0) + ph) * 5;
      x.strokeStyle = INK; x.lineWidth = 4.4; x.beginPath(); x.moveTo(s * 2, -22); x.lineTo(s * 4 + k, -12); x.lineTo(s * 1 + k, -3); x.lineTo(s * 3 + k, 0); x.stroke();
      x.strokeStyle = skin; x.lineWidth = 2.6; x.stroke();
    }
    // gövde
    x.fillStyle = skin; x.strokeStyle = INK; x.lineWidth = 1.4; x.beginPath(); x.ellipse(1, -32, 7.5, 11, 0, 0, 7); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(43,32,24,0.4)'; x.lineWidth = 0.8; x.beginPath(); x.moveTo(-3, -36); x.quadraticCurveTo(1, -33, 5, -36); x.moveTo(-2, -30); x.quadraticCurveTo(1, -28, 4, -30); x.stroke();
    // arka kol
    x.strokeStyle = INK; x.lineWidth = 3.2; x.beginPath(); x.moveTo(-3, -40); x.lineTo(-8, -28 - w * 2); x.stroke(); x.strokeStyle = skin; x.lineWidth = 1.8; x.stroke();
    // yaba
    const a = -0.7 + sw * 2.2, hx = 2 + Math.cos(a) * 12, hy = -40 + Math.sin(a) * 12 + 5;
    x.strokeStyle = INK; x.lineWidth = 3.2; x.beginPath(); x.moveTo(3, -40); x.lineTo(hx, hy); x.stroke(); x.strokeStyle = skin; x.lineWidth = 1.8; x.stroke();
    x.save(); x.translate(hx, hy); x.rotate(a * 0.4 - 0.85);
    x.strokeStyle = INK; x.lineWidth = 1.8; x.beginPath(); x.moveTo(-14, 0); x.lineTo(boss ? 38 : 30, 0); x.stroke();
    const L = boss ? 38 : 30; x.lineWidth = 1.5; x.beginPath(); x.moveTo(L - 2, -5); x.lineTo(L - 2, 5); x.moveTo(L - 2, -5); x.lineTo(L + 7, -5); x.moveTo(L - 2, 0); x.lineTo(L + 9, 0); x.moveTo(L - 2, 5); x.lineTo(L + 7, 5); x.stroke();
    x.restore();
    // baş: boynuz, sarı göz, keçi sakalı
    x.fillStyle = skin; x.strokeStyle = INK; x.lineWidth = 1.5; x.beginPath(); x.arc(2, -49, 6.5, 0, 7); x.fill(); x.stroke();
    x.fillStyle = '#efe2c4'; x.lineWidth = 1;
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(2 + s * 3, -54); x.quadraticCurveTo(2 + s * 9, -58, 2 + s * 7, -66); x.lineTo(2 + s * 5.5, -57); x.closePath(); x.fill(); x.stroke(); }
    x.fillStyle = '#f8d040'; x.beginPath(); x.ellipse(5, -50, 1.6, 1, 0, 0, 7); x.fill(); x.fillStyle = INK; x.fillRect(4.8, -50.8, 0.6, 1.6);
    x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.moveTo(3, -45.5); x.quadraticCurveTo(5.5, -44, 8, -46.5); x.stroke();
    x.fillStyle = '#1d1712'; x.beginPath(); x.moveTo(3, -43.5); x.lineTo(6, -43.5); x.lineTo(4.5, -38.5); x.closePath(); x.fill();
    if (boss) { for (let i = -2; i <= 2; i++) this.flame(x, 2 + i * 4, -63 - Math.abs(i) * -1, 0.35, f.id + i); }
  },
  // Cin: dumandan bir gövde üstünde süzülür, avucunda ateş topu taşır
  cin(x, f, sw) {
    const t = this.t + f.id, col = '#3b3f72';
    x.fillStyle = 'rgba(59,63,114,0.55)'; x.strokeStyle = 'rgba(43,32,24,0.6)'; x.lineWidth = 1;
    x.beginPath(); x.moveTo(-6, -22); x.quadraticCurveTo(-10 + Math.sin(t * 3) * 3, -10, -2, -4); x.quadraticCurveTo(6 + Math.sin(t * 4) * 3, 4, -4 + Math.sin(t * 2) * 4, 10); x.quadraticCurveTo(10, 0, 7, -22); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = col; x.strokeStyle = INK; x.lineWidth = 1.4; x.beginPath(); x.moveTo(-6, -22); x.lineTo(-5, -40); x.lineTo(7, -40); x.lineTo(7, -22); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = '#e8b923'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-6, -24); x.lineTo(7, -24); x.stroke();
    const a = -1.1 + sw * 1.8, hx = 2 + Math.cos(a) * 12, hy = -38 + Math.sin(a) * 12 + 4;
    x.strokeStyle = INK; x.lineWidth = 2.4; x.beginPath(); x.moveTo(2, -38); x.lineTo(hx, hy); x.moveTo(0, -38); x.lineTo(-7, -30); x.stroke();
    x.fillStyle = 'rgba(232,116,42,0.35)'; x.beginPath(); x.arc(hx + 2, hy - 3, 7, 0, 7); x.fill();
    x.fillStyle = '#f0a030'; x.strokeStyle = INK; x.lineWidth = 0.9; x.beginPath(); x.arc(hx + 2, hy - 3, 3.6, 0, 7); x.fill(); x.stroke();
    x.fillStyle = col; x.strokeStyle = INK; x.lineWidth = 1.4; x.beginPath(); x.arc(2, -46, 6, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(-3, -48); x.lineTo(-7, -52); x.lineTo(-2.5, -51); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#f8d040'; x.beginPath(); x.ellipse(4.6, -47, 1.6, 1, 0, 0, 7); x.fill();
    x.fillStyle = '#1d1712'; x.beginPath(); x.ellipse(2, -52, 6.6, 2.4, 0, Math.PI, 0); x.fill(); x.beginPath(); x.moveTo(2, -54); x.quadraticCurveTo(5, -60, 1, -63); x.lineTo(0, -54); x.fill();
  },
  // Yuvalar / saraylar: b.x,b.y merkez; zemin çizgisi b.y + b.h/2
  /* ---------- Göçebe kabileler: kadın, çocuk, yaşlı, sürü, yük hayvanı, çadırlar ---------- */
  person(x, f, w) {
    const old = f.type === 'yasli', kid = f.type === 'cocuk', fem = f.type === 'kadin' || (f.id % 2 === 0), skin = f.skin || '#f6ecd4';
    const robe = f.robe || '#8b5a2b', scarf = f.scarf || '#c0281e', I = INK;
    x.lineCap = 'round'; x.lineJoin = 'round';
    if (old) { x.translate(0, 2); }
    // bacaklar
    x.strokeStyle = I; x.lineWidth = 2.4; x.beginPath();
    if (fem) { x.moveTo(-3, -6); x.lineTo(-3 + w * 3, 0); x.moveTo(3, -6); x.lineTo(3 - w * 3, 0); }
    else { x.moveTo(0, -18); x.lineTo(w * 6, 0); x.moveTo(0, -18); x.lineTo(-w * 6, 0); }
    x.stroke();
    x.save();
    if (old) { x.translate(0, -18); x.rotate(0.28); x.translate(0, 18); }
    // gövde: kadında uzun entari, erkekte diz boyu cepken
    x.fillStyle = robe; x.strokeStyle = I; x.lineWidth = 1.3; x.beginPath();
    if (fem) { x.moveTo(-3, -36); x.quadraticCurveTo(-6, -20, -10 + w, -3); x.lineTo(10 + w, -3); x.quadraticCurveTo(6, -20, 3, -36); }
    else { x.moveTo(-3, -36); x.lineTo(-7, -14); x.lineTo(7, -14); x.lineTo(3, -36); }
    x.closePath(); x.fill(); x.stroke();
    // kuşak / önlük
    x.strokeStyle = fem ? scarf : '#5a3d22'; x.lineWidth = 2; x.beginPath(); x.moveTo(-4.5, -25); x.lineTo(4.5, -25); x.stroke();
    if (fem && !kid) { x.fillStyle = 'rgba(251,247,236,0.55)'; x.beginPath(); x.moveTo(-3, -24); x.lineTo(-5, -6); x.lineTo(5, -6); x.lineTo(3, -24); x.closePath(); x.fill(); }
    // kollar ve taşıdıkları
    const load = kid ? 0 : f.id % 4;
    x.strokeStyle = I; x.lineWidth = 2.2; x.beginPath();
    if (old) { x.moveTo(1, -33); x.lineTo(9, -24); x.stroke(); x.strokeStyle = '#6b4a2b'; x.lineWidth = 2; x.beginPath(); x.moveTo(9, -34); x.lineTo(11, 2); x.stroke(); }
    else if (fem && load === 1) { x.moveTo(1, -33); x.lineTo(7, -46); x.moveTo(-1, -33); x.lineTo(-5, -24); x.stroke(); }
    else if (fem && load === 2) { x.moveTo(1, -33); x.lineTo(6, -27); x.lineTo(1, -24); x.stroke(); }
    else { x.moveTo(1, -33); x.lineTo(5 + w * 3, -22); x.moveTo(-1, -33); x.lineTo(-5 - w * 3, -22); x.stroke(); }
    x.restore();
    // baş
    const hx = old ? 6 : 1, hy = old ? -43 : -43;
    x.fillStyle = skin; x.strokeStyle = I; x.lineWidth = 1.6; x.beginPath(); x.arc(hx, hy, 6, 0, 7); x.fill(); x.stroke();
    x.fillStyle = I; x.beginPath(); x.arc(hx + 2.5, hy - 0.5, 0.9, 0, 7); x.fill();
    if (fem) {
      if (f.braid && !old) { x.fillStyle = '#1e1612'; x.beginPath(); x.arc(hx - 0.5, hy - 2, 6.4, Math.PI * 0.9, Math.PI * 2.1); x.fill(); x.strokeStyle = '#1e1612'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(hx - 4, hy + 1); x.lineTo(hx - 5, hy + 16); x.stroke(); x.fillStyle = scarf; x.fillRect(hx - 6.5, hy + 12, 3, 3); x.strokeStyle = f.robe; x.lineWidth = 1.6; x.beginPath(); x.moveTo(hx - 6, hy - 4); x.lineTo(hx + 6, hy - 5); x.stroke(); }
      else if (kid && f.id % 3) { x.fillStyle = '#2b2018'; x.beginPath(); x.arc(hx - 0.5, hy - 2, 6.2, Math.PI * 0.95, Math.PI * 2.05); x.fill(); x.strokeStyle = '#2b2018'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(hx - 5, hy); x.quadraticCurveTo(hx - 9, hy + 6, hx - 6, hy + 12); x.stroke(); }
      else {
        x.fillStyle = old ? '#f4f0e4' : scarf; x.strokeStyle = I; x.lineWidth = 1.1; x.beginPath();
        x.moveTo(hx + 5, hy + 3); x.arc(hx, hy - 0.5, 7.2, -0.15, Math.PI + 0.6, true); x.quadraticCurveTo(hx - 10, hy + 10, hx - 5, hy + 14); x.lineTo(hx - 2, hy + 5); x.closePath(); x.fill(); x.stroke();
        x.fillStyle = 'rgba(251,247,236,0.6)'; x.beginPath(); x.arc(hx - 3, hy - 4, 1, 0, 7); x.arc(hx + 1, hy - 6, 1, 0, 7); x.fill();
      }
      if (!kid && load === 1) { x.fillStyle = '#b5622e'; x.strokeStyle = I; x.lineWidth = 1.1; x.beginPath(); x.moveTo(hx - 5, hy - 7); x.quadraticCurveTo(hx - 7, hy - 16, hx - 2, hy - 19); x.lineTo(hx - 2, hy - 22); x.lineTo(hx + 2, hy - 22); x.lineTo(hx + 2, hy - 19); x.quadraticCurveTo(hx + 7, hy - 16, hx + 5, hy - 7); x.closePath(); x.fill(); x.stroke(); }
      if (!kid && load === 2) { x.fillStyle = '#f4efe2'; x.strokeStyle = I; x.lineWidth = 1; x.beginPath(); x.ellipse(6, -27, 5, 3.4, 0.3, 0, 7); x.fill(); x.stroke(); x.fillStyle = skin; x.beginPath(); x.arc(9.5, -29, 2.4, 0, 7); x.fill(); x.stroke(); }
    } else {
      if (old) { x.fillStyle = '#f4f0e4'; x.strokeStyle = I; x.lineWidth = 0.9; x.beginPath(); x.moveTo(hx - 3, hy + 2); x.quadraticCurveTo(hx + 1, hy + 15, hx + 6, hy + 2); x.closePath(); x.fill(); x.stroke(); }
      if (f.hat && f.hat !== 'yok') Art.drawHelmet(x, f.hat, hx, hy, f.color, f);
      else { x.fillStyle = '#2b2018'; x.beginPath(); x.arc(hx - 0.5, hy - 2, 6.2, Math.PI * 0.95, Math.PI * 2.05); x.fill(); }
    }
  },
  // Sürü: koyun, keçi ya da sığır
  herd(x, f, w) {
    const k = f.herd || 'koyun', I = INK;
    if (k === 'inek') {
      x.strokeStyle = I; x.lineWidth = 2;
      for (const [lx, ph] of [[-10, 0], [-6, 2], [8, 1], [12, 3]]) { const s = Math.sin((f.ph || 0) + ph) * 3; x.beginPath(); x.moveTo(lx, -12); x.lineTo(lx + s, 0); x.stroke(); }
      x.fillStyle = f.id % 2 ? '#8b5a2b' : '#f1ece0'; x.lineWidth = 1.4; x.beginPath(); x.ellipse(1, -16, 15, 7, 0, 0, 7); x.fill(); x.stroke();
      x.fillStyle = f.id % 2 ? '#f1ece0' : '#3a2a1e'; x.beginPath(); x.ellipse(-4, -17, 4, 3, 0.4, 0, 7); x.fill();
      x.fillStyle = f.id % 2 ? '#8b5a2b' : '#f1ece0'; x.beginPath(); x.ellipse(18, -18, 5, 4, 0.3, 0, 7); x.fill(); x.stroke();
      x.strokeStyle = '#e8dcc0'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(17, -21); x.quadraticCurveTo(14, -30, 9, -29); x.moveTo(19, -21); x.quadraticCurveTo(24, -30, 29, -28); x.stroke();
      x.strokeStyle = I; x.lineWidth = 1.4; x.beginPath(); x.moveTo(-14, -17); x.quadraticCurveTo(-18, -12, -17, -4); x.stroke();
      return;
    }
    const goat = k === 'keci';
    x.strokeStyle = I; x.lineWidth = 1.6;
    for (const [lx, ph] of [[-5, 0], [-2, 2], [4, 1], [7, 3]]) { const s = Math.sin((f.ph || 0) + ph) * 2.4; x.beginPath(); x.moveTo(lx, -7); x.lineTo(lx + s, 0); x.stroke(); }
    x.fillStyle = goat ? (f.id % 3 ? '#2b2522' : '#8b6a46') : '#fbf7ec'; x.lineWidth = 1.1;
    if (goat) { x.beginPath(); x.ellipse(1, -10, 9, 4.6, 0, 0, 7); x.fill(); x.stroke(); }
    else { x.beginPath(); for (let i = -2; i <= 2; i++) x.arc(1 + i * 3.4, -10 - Math.abs(i % 2) * 1.6, 4.4, 0, 7); x.fill(); x.beginPath(); x.ellipse(1, -10, 9.5, 5.4, 0, 0, 7); x.stroke(); }
    x.fillStyle = goat ? x.fillStyle : '#2b2018'; x.beginPath(); x.ellipse(11, -12, 3, 2.4, 0.3, 0, 7); x.fill(); if (goat) x.stroke();
    if (goat) { x.strokeStyle = '#6b5a48'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(10, -14); x.quadraticCurveTo(8, -20, 5, -19); x.stroke(); x.strokeStyle = I; x.beginPath(); x.moveTo(12, -10); x.lineTo(12, -7); x.stroke(); }
  },
  // Yük hayvanı: heybeli at ya da deve
  pack(x, f) {
    Art.drawHorse(x, { ph: f.ph || 0, camel: f.camel, color: f.color });
    const I = INK; x.strokeStyle = I; x.lineWidth = 1.1;
    for (const [bx, c] of [[-9, '#b5622e'], [3, f.robe || '#7d3c98']]) { x.fillStyle = c; rrect(x, bx, -34, 10, 14, 2.4); x.fill(); x.stroke(); }
    x.fillStyle = '#d9c49a'; x.beginPath(); x.ellipse(-2, -37, 10, 3.6, 0, 0, 7); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(251,247,236,0.7)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-8, -28); x.lineTo(0, -28); x.moveTo(4, -28); x.lineTo(12, -28); x.stroke();
    if (f.camel) { x.strokeStyle = I; x.lineWidth = 1; x.beginPath(); x.moveTo(27, -36); x.lineTo(30, -30); x.stroke(); x.fillStyle = '#e8b923'; x.beginPath(); x.arc(30, -29, 1.6, 0, 7); x.fill(); }
  },
  // Oba: yurt, çadır, tipi, kulübe, ocak, araba
  tribeItem(x, d, col) {
    const I = INK, tx = d.x, ty = d.y, s = d.s || 1;
    if (d.k === 'yurt') return BA.yurt(x, tx, ty, 26 * s, col, d.smoke);
    if (d.k === 'tent') {
      // kara çadır (kıl çadır): alçak, geniş, direkli
      const w = 64 * s, h = 26 * s;
      x.fillStyle = 'rgba(43,32,24,0.18)'; x.beginPath(); x.ellipse(tx + 4, ty + 2, w * 0.6, w * 0.14, 0, 0, 7); x.fill();
      x.strokeStyle = I; x.lineWidth = 1.3; x.fillStyle = d.dark ? '#3a302a' : '#e9dcc0';
      x.beginPath(); x.moveTo(tx - w / 2, ty); x.lineTo(tx - w * 0.42, ty - h * 0.8); x.quadraticCurveTo(tx - w * 0.2, ty - h * 1.05, tx, ty - h); x.quadraticCurveTo(tx + w * 0.2, ty - h * 1.05, tx + w * 0.42, ty - h * 0.8); x.lineTo(tx + w / 2, ty); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = d.dark ? 'rgba(244,234,208,0.35)' : 'rgba(43,32,24,0.3)'; x.lineWidth = 1; x.beginPath(); for (let i = -2; i <= 2; i++) { x.moveTo(tx + i * w * 0.18, ty - h * 0.95); x.lineTo(tx + i * w * 0.2, ty); } x.stroke();
      x.fillStyle = col; x.fillRect(tx - w * 0.45, ty - h * 0.42, w * 0.9, 3 * s);
      x.fillStyle = '#2b2018'; x.beginPath(); x.rect(tx - 8 * s, ty - h * 0.6, 16 * s, h * 0.6); x.fill();
      x.strokeStyle = I; x.lineWidth = 1; x.beginPath(); x.moveTo(tx - w / 2, ty - h * 0.5); x.lineTo(tx - w * 0.62, ty); x.moveTo(tx + w / 2, ty - h * 0.5); x.lineTo(tx + w * 0.62, ty); x.stroke();
      return;
    }
    if (d.k === 'tipi') {
      const w = 34 * s, h = 58 * s;
      x.fillStyle = 'rgba(43,32,24,0.18)'; x.beginPath(); x.ellipse(tx + 3, ty + 2, w * 0.62, w * 0.16, 0, 0, 7); x.fill();
      x.strokeStyle = '#5a3d22'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(tx - 4, ty - h - 10); x.lineTo(tx + 4, ty - h + 12); x.moveTo(tx + 5, ty - h - 9); x.lineTo(tx - 4, ty - h + 12); x.moveTo(tx, ty - h - 12); x.lineTo(tx, ty - h + 10); x.stroke();
      x.fillStyle = '#e6d3ac'; x.strokeStyle = I; x.lineWidth = 1.3; x.beginPath(); x.moveTo(tx - w / 2, ty); x.lineTo(tx - 3, ty - h); x.lineTo(tx + 3, ty - h); x.lineTo(tx + w / 2, ty); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = col; x.beginPath(); x.moveTo(tx - w * 0.38, ty - h * 0.22); x.lineTo(tx + w * 0.38, ty - h * 0.22); x.lineTo(tx + w * 0.35, ty - h * 0.3); x.lineTo(tx - w * 0.35, ty - h * 0.3); x.closePath(); x.fill();
      x.fillStyle = '#2b2018'; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(tx + i * 6 * s - 3, ty - h * 0.42); x.lineTo(tx + i * 6 * s, ty - h * 0.52); x.lineTo(tx + i * 6 * s + 3, ty - h * 0.42); x.closePath(); x.fill(); }
      x.fillStyle = '#5a4430'; x.beginPath(); x.moveTo(tx - 6 * s, ty); x.quadraticCurveTo(tx, ty - h * 0.36, tx + 6 * s, ty); x.closePath(); x.fill(); x.stroke();
      return;
    }
    if (d.k === 'hut') {
      const r = 22 * s;
      x.fillStyle = 'rgba(43,32,24,0.18)'; x.beginPath(); x.ellipse(tx + 3, ty + 2, r * 1.2, r * 0.3, 0, 0, 7); x.fill();
      x.fillStyle = '#a88a62'; x.strokeStyle = I; x.lineWidth = 1.3; x.beginPath(); x.moveTo(tx - r * 1.1, ty); x.quadraticCurveTo(tx - r * 1.1, ty - r * 1.2, tx, ty - r * 1.25); x.quadraticCurveTo(tx + r * 1.1, ty - r * 1.2, tx + r * 1.1, ty); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(43,32,24,0.35)'; x.lineWidth = 0.9; x.beginPath(); for (let i = 1; i < 4; i++) { x.moveTo(tx - r * (1.1 - i * 0.12), ty - r * i * 0.28); x.quadraticCurveTo(tx, ty - r * (i * 0.28 + 0.12), tx + r * (1.1 - i * 0.12), ty - r * i * 0.28); } x.stroke();
      x.fillStyle = '#2b2018'; x.beginPath(); x.ellipse(tx + r * 0.3, ty - r * 0.25, r * 0.22, r * 0.28, 0, 0, 7); x.fill();
      // diken çit parçası
      x.strokeStyle = '#6b4a2b'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < 6; i++) { const a = tx - r * 1.6 - i * 5; x.moveTo(a, ty + 6); x.lineTo(a - 3, ty - 2); x.lineTo(a + 3, ty - 4); } x.stroke();
      return;
    }
    if (d.k === 'fire') {
      x.fillStyle = '#7a6a58'; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; x.beginPath(); x.arc(tx + Math.cos(a) * 9, ty + Math.sin(a) * 3.4, 2.4, 0, 7); x.fill(); }
      x.strokeStyle = '#5a3d22'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(tx - 7, ty + 1); x.lineTo(tx + 7, ty - 3); x.moveTo(tx - 6, ty - 3); x.lineTo(tx + 6, ty + 1); x.stroke();
      this.flame(x, tx, ty - 2, 0.8, d.s * 10 | 0);
      // kazan ve sacayak
      x.strokeStyle = I; x.lineWidth = 1.3; x.beginPath(); x.moveTo(tx - 12, ty + 2); x.lineTo(tx, ty - 26); x.lineTo(tx + 12, ty + 2); x.stroke();
      x.fillStyle = '#3a3a3a'; x.beginPath(); x.ellipse(tx, ty - 16, 6, 4.4, 0, 0, 7); x.fill(); x.stroke();
      return;
    }
    if (d.k === 'cart') {
      x.fillStyle = 'rgba(43,32,24,0.18)'; x.beginPath(); x.ellipse(tx + 2, ty + 2, 30, 6, 0, 0, 7); x.fill();
      x.fillStyle = col; x.strokeStyle = I; x.lineWidth = 1.3; x.beginPath(); x.moveTo(tx - 24, ty - 12); x.lineTo(tx - 22, ty - 34); x.quadraticCurveTo(tx, ty - 46, tx + 22, ty - 34); x.lineTo(tx + 24, ty - 12); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#e8b923'; for (const i of [-12, 0, 12]) { x.beginPath(); x.arc(tx + i, ty - 26, 2.2, 0, 7); x.fill(); }
      x.fillStyle = '#9b7a52'; x.fillRect(tx - 26, ty - 14, 52, 5); x.strokeRect(tx - 26, ty - 14, 52, 5);
      for (const i of [-16, 16]) { x.fillStyle = '#c9a877'; x.beginPath(); x.arc(tx + i, ty - 6, 7, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(tx + i - 7, ty - 6); x.lineTo(tx + i + 7, ty - 6); x.moveTo(tx + i, ty - 13); x.lineTo(tx + i, ty + 1); x.stroke(); }
      x.strokeStyle = '#5a3d22'; x.lineWidth = 2; x.beginPath(); x.moveTo(tx + 26, ty - 10); x.lineTo(tx + 44, ty - 4); x.stroke();
      return;
    }
    if (d.k === 'rack') {
      // kurutma ipi / halı gergisi
      x.strokeStyle = '#5a3d22'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(tx - 18, ty); x.lineTo(tx - 18, ty - 24); x.moveTo(tx + 18, ty); x.lineTo(tx + 18, ty - 24); x.stroke();
      x.strokeStyle = I; x.lineWidth = 0.8; x.beginPath(); x.moveTo(tx - 18, ty - 22); x.quadraticCurveTo(tx, ty - 18, tx + 18, ty - 22); x.stroke();
      x.fillStyle = col; x.fillRect(tx - 14, ty - 21, 12, 12); x.fillStyle = '#e8b923'; x.fillRect(tx + 1, ty - 20, 11, 14); x.strokeRect(tx - 14, ty - 21, 12, 12); x.strokeRect(tx + 1, ty - 20, 11, 14);
    }
  },
  bld(x, b, col) {
    const bx = b.x, by = b.y + b.h / 2, t = b.type;
    x.lineCap = 'round'; x.lineJoin = 'round';
    if (t === 'yilanSaray') this.snakePalace(x, bx, by, col);
    else if (t === 'yuva') this.nest(x, bx, by);
    else if (t === 'magara') this.cave(x, bx, by, col);
    else if (t === 'ankaYuva') this.ankaNest(x, bx, by, col);
    else if (t === 'seytanKale') this.devilKeep(x, bx, by, col);
    else if (t === 'atesKuyu') this.firePit(x, bx, by);
  },
  rock(x, pts, fill) {
    x.fillStyle = fill; x.strokeStyle = INK; x.lineWidth = 1.6;
    x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) x.lineTo(p[0], p[1]); x.closePath(); x.fill(); x.stroke();
  },
  hatch(x, x0, y0, x1, y1, n, a) { x.strokeStyle = `rgba(43,32,24,${a || 0.25})`; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < n; i++) { const k = i / n; x.moveTo(lerp(x0, x1, k), y0); x.lineTo(lerp(x0, x1, k) - 12, y1); } x.stroke(); },
  snakePalace(x, bx, by, col) {
    // kayalık tepe
    this.rock(x, [[bx - 135, by], [bx - 120, by - 70], [bx - 80, by - 112], [bx - 30, by - 150], [bx + 20, by - 142], [bx + 70, by - 118], [bx + 112, by - 76], [bx + 135, by]], '#a99f88');
    this.hatch(x, bx - 110, by - 20, bx + 120, by - 70, 18);
    // basamaklı tapınak cephesi
    x.fillStyle = '#cbbf9f'; x.strokeStyle = INK; x.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { const w = 150 - i * 36, h = 22; x.fillRect(bx - w / 2, by - h * (i + 1), w, h); x.strokeRect(bx - w / 2, by - h * (i + 1), w, h); }
    // mağara ağzı
    x.fillStyle = '#1f1812'; x.beginPath(); x.moveTo(bx - 30, by); x.lineTo(bx - 30, by - 40); x.quadraticCurveTo(bx, by - 78, bx + 30, by - 40); x.lineTo(bx + 30, by); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = 'rgba(240,208,64,0.85)'; x.beginPath(); x.ellipse(bx - 7, by - 30, 2.4, 1.6, 0, 0, 7); x.ellipse(bx + 7, by - 30, 2.4, 1.6, 0, 0, 7); x.fill();
    // kemerin üstünde kıvrılan yılan kabartması
    x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.moveTo(bx - 60, by - 72); x.bezierCurveTo(bx - 30, by - 92, bx - 10, by - 52, bx + 20, by - 74); x.quadraticCurveTo(bx + 40, by - 86, bx + 52, by - 74); x.stroke();
    x.strokeStyle = '#4e8a3a'; x.lineWidth = 3.8; x.stroke();
    this.snakeHead(x, bx + 56, by - 76, 1.4, '#4e8a3a', 7);
    // iki yanda yılanlı sütunlar
    for (const s of [-1, 1]) { const px = bx + s * 100; x.fillStyle = '#d8ccb0'; x.strokeStyle = INK; x.lineWidth = 1.4; x.fillRect(px - 7, by - 64, 14, 64); x.strokeRect(px - 7, by - 64, 14, 64); x.strokeStyle = '#4e8a3a'; x.lineWidth = 3; x.beginPath(); for (let k = 0; k < 4; k++) { x.moveTo(px - 8, by - 10 - k * 14); x.quadraticCurveTo(px, by - 4 - k * 14, px + 8, by - 16 - k * 14); } x.stroke(); this.snakeHead(x, px + 2, by - 70, 1.2, '#4e8a3a', 9 + s); }
    // yeşil zehir havuzu ve yumurtalar
    x.fillStyle = 'rgba(95,174,58,0.55)'; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.ellipse(bx - 70, by + 12, 30, 8, 0, 0, 7); x.fill(); x.stroke();
    for (const [ex, ey] of [[bx + 60, by + 6], [bx + 70, by + 10], [bx + 52, by + 12]]) this.egg(x, ex, ey, 1, '#efe7cf');
    // sancak
    x.strokeStyle = INK; x.lineWidth = 1.6; x.beginPath(); x.moveTo(bx - 20, by - 150); x.lineTo(bx - 20, by - 186); x.stroke(); x.fillStyle = col; x.beginPath(); x.moveTo(bx - 20, by - 186); x.lineTo(bx + 4, by - 180); x.lineTo(bx - 20, by - 172); x.closePath(); x.fill(); x.stroke();
  },
  egg(x, ex, ey, s, c) { x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.ellipse(ex, ey - 5 * s, 3.6 * s, 5 * s, 0, 0, 7); x.fill(); x.stroke(); },
  nest(x, bx, by) {
    x.fillStyle = '#9b7a52'; x.strokeStyle = INK; x.lineWidth = 1.4; x.beginPath(); x.ellipse(bx, by - 10, 34, 16, 0, Math.PI, 0); x.lineTo(bx + 34, by - 4); x.lineTo(bx - 34, by - 4); x.closePath(); x.fill(); x.stroke();
    this.hatch(x, bx - 26, by - 6, bx + 30, by - 20, 8, 0.3);
    x.fillStyle = '#1f1812'; for (const [hx, hy] of [[-14, -14], [8, -18], [20, -10]]) { x.beginPath(); x.ellipse(bx + hx, by + hy, 5, 3, 0, 0, 7); x.fill(); }
    for (const [ex, ey] of [[-24, 2], [-18, 4], [24, 3]]) this.egg(x, bx + ex, by + ey, 0.9, '#efe7cf');
    this.snakeHead(x, bx + 10, by - 22, 0.9, '#5c9a44', bx | 0);
  },
  cave(x, bx, by, col) {
    this.rock(x, [[bx - 125, by], [bx - 100, by - 80], [bx - 50, by - 140], [bx + 10, by - 150], [bx + 60, by - 120], [bx + 105, by - 70], [bx + 125, by]], '#9a948a');
    this.rock(x, [[bx + 40, by], [bx + 60, by - 40], [bx + 110, by - 46], [bx + 140, by]], '#aaa398');
    this.hatch(x, bx - 100, by - 30, bx + 100, by - 90, 16, 0.22);
    x.fillStyle = '#1f1812'; x.strokeStyle = INK; x.lineWidth = 1.6; x.beginPath(); x.moveTo(bx - 46, by); x.quadraticCurveTo(bx - 50, by - 70, bx - 4, by - 84); x.quadraticCurveTo(bx + 42, by - 70, bx + 40, by); x.closePath(); x.fill(); x.stroke();
    // kemik ve kafatası
    x.strokeStyle = INK; x.lineWidth = 1.2; x.fillStyle = '#f2ede0';
    for (const [ox, oy, a] of [[-70, 10, 0.3], [-58, 14, -0.5], [60, 12, 0.2]]) { x.save(); x.translate(bx + ox, by + oy); x.rotate(a); x.fillRect(-9, -1.2, 18, 2.4); x.strokeRect(-9, -1.2, 18, 2.4); x.beginPath(); x.arc(-9, -1.5, 2, 0, 7); x.arc(-9, 1.5, 2, 0, 7); x.arc(9, -1.5, 2, 0, 7); x.arc(9, 1.5, 2, 0, 7); x.fill(); x.stroke(); x.restore(); }
    x.strokeStyle = INK; x.lineWidth = 1.6; x.beginPath(); x.moveTo(bx + 70, by + 4); x.lineTo(bx + 70, by - 40); x.stroke(); this.skull(x, bx + 70, by - 44, 1.4);
    // koyun ağılı
    x.strokeStyle = '#6b4a2b'; x.lineWidth = 1.6; x.beginPath(); for (let i = 0; i < 7; i++) { x.moveTo(bx - 120 + i * 10, by + 22); x.lineTo(bx - 120 + i * 10, by + 8); } x.moveTo(bx - 122, by + 12); x.lineTo(bx - 58, by + 12); x.moveTo(bx - 122, by + 18); x.lineTo(bx - 58, by + 18); x.stroke();
    for (const [sx, sy] of [[-108, 4], [-90, 2], [-74, 6]]) this.sheep(x, bx + sx, by + sy);
    x.strokeStyle = INK; x.lineWidth = 1.6; x.beginPath(); x.moveTo(bx + 10, by - 150); x.lineTo(bx + 10, by - 184); x.stroke(); x.fillStyle = col; x.beginPath(); x.moveTo(bx + 10, by - 184); x.lineTo(bx + 32, by - 178); x.lineTo(bx + 10, by - 172); x.closePath(); x.fill(); x.stroke();
  },
  skull(x, sx, sy, s) { x.fillStyle = '#f2ede0'; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.arc(sx, sy, 4.5 * s, 0, 7); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(sx - 1.6 * s, sy - 0.5 * s, 1.1 * s, 0, 7); x.arc(sx + 1.6 * s, sy - 0.5 * s, 1.1 * s, 0, 7); x.fill(); },
  sheep(x, sx, sy) { x.fillStyle = '#fbf7ec'; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.ellipse(sx, sy - 6, 7, 4.5, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.ellipse(sx + 7, sy - 7, 2.4, 2, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(sx - 4, sy - 2); x.lineTo(sx - 4, sy + 1); x.moveTo(sx + 4, sy - 2); x.lineTo(sx + 4, sy + 1); x.stroke(); },
  ankaNest(x, bx, by, col) {
    // dev kaya sütunu ve üstünde kadim ağaç
    this.rock(x, [[bx - 60, by], [bx - 44, by - 60], [bx - 30, by - 104], [bx + 26, by - 108], [bx + 40, by - 64], [bx + 62, by]], '#a39a86');
    this.hatch(x, bx - 40, by - 20, bx + 48, by - 90, 10, 0.25);
    x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(bx - 4, by - 100); x.quadraticCurveTo(bx - 14, by - 130, bx + 4, by - 150); x.stroke();
    x.strokeStyle = '#6b4a2b'; x.lineWidth = 6; x.stroke();
    x.strokeStyle = '#6b4a2b'; x.lineWidth = 3; x.beginPath(); x.moveTo(bx, by - 138); x.lineTo(bx - 40, by - 160); x.moveTo(bx + 2, by - 144); x.lineTo(bx + 44, by - 166); x.stroke();
    x.fillStyle = '#6f8a4a'; x.strokeStyle = INK; x.lineWidth = 1.2; for (const [lx, ly, r] of [[-44, -164, 14], [46, -170, 15], [0, -176, 18]]) { x.beginPath(); x.arc(bx + lx, by + ly, r, 0, 7); x.fill(); x.stroke(); }
    // kocaman yuva ve altın yumurtalar
    x.fillStyle = '#9b7a52'; x.beginPath(); x.ellipse(bx, by - 150, 38, 12, 0, 0, 7); x.fill(); x.stroke();
    x.strokeStyle = '#5a3d22'; x.lineWidth = 1.1; x.beginPath(); for (let i = -34; i < 36; i += 6) { x.moveTo(bx + i, by - 156); x.lineTo(bx + i + 8, by - 143); } x.stroke();
    const glow = 0.5 + Math.sin(this.t * 3) * 0.2;
    x.fillStyle = `rgba(232,185,35,${glow * 0.5})`; x.beginPath(); x.ellipse(bx, by - 160, 30, 10, 0, 0, 7); x.fill();
    for (const ex of [-12, 0, 12]) this.egg(x, bx + ex, by - 154, 1.3, '#e8b923');
    for (const [fx, fy, a] of [[-50, 8, 0.4], [40, 12, -0.6], [70, 4, 0.9]]) this.feather(x, bx + fx, by + fy, a);
    x.strokeStyle = INK; x.lineWidth = 1.6; x.beginPath(); x.moveTo(bx + 30, by - 104); x.lineTo(bx + 30, by - 134); x.stroke(); x.fillStyle = col; x.beginPath(); x.moveTo(bx + 30, by - 134); x.lineTo(bx + 50, by - 128); x.lineTo(bx + 30, by - 122); x.closePath(); x.fill(); x.stroke();
  },
  // Şeytan kalesi: kara kaya burçlar, sivri kuleler, kafatası kapı, önünde lav hendeği
  devilKeep(x, bx, by, col) {
    x.fillStyle = 'rgba(232,116,42,0.75)'; x.strokeStyle = INK; x.lineWidth = 1.4; x.beginPath(); x.ellipse(bx, by + 14, 150, 14, 0, 0, 7); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(60,20,15,0.7)'; x.lineWidth = 2; x.beginPath(); for (let i = -130; i < 130; i += 26) { x.moveTo(bx + i, by + 12); x.quadraticCurveTo(bx + i + 8, by + 6, bx + i + 16, by + 14); } x.stroke();
    const dark = '#3a2a28', dark2 = '#4d3833';
    x.fillStyle = dark2; x.strokeStyle = INK; x.lineWidth = 1.6; x.fillRect(bx - 120, by - 70, 240, 70); x.strokeRect(bx - 120, by - 70, 240, 70);
    for (let i = -120; i < 120; i += 16) { x.beginPath(); x.moveTo(bx + i, by - 70); x.lineTo(bx + i + 8, by - 84); x.lineTo(bx + i + 16, by - 70); x.fillStyle = dark2; x.fill(); x.stroke(); }
    x.strokeStyle = 'rgba(0,0,0,0.3)'; x.lineWidth = 1; for (let yy = -60; yy < 0; yy += 12) { x.beginPath(); x.moveTo(bx - 120, by + yy); x.lineTo(bx + 120, by + yy); x.stroke(); }
    // sivri kuleler
    for (const [ox, h, w] of [[-120, 150, 34], [120, 150, 34], [-55, 120, 28], [55, 120, 28], [0, 185, 40]]) {
      x.fillStyle = dark; x.strokeStyle = INK; x.lineWidth = 1.5; x.fillRect(bx + ox - w / 2, by - h, w, h); x.strokeRect(bx + ox - w / 2, by - h, w, h);
      x.beginPath(); x.moveTo(bx + ox - w / 2 - 4, by - h); x.lineTo(bx + ox, by - h - w * 1.4); x.lineTo(bx + ox + w / 2 + 4, by - h); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = 'rgba(240,140,40,0.9)'; x.beginPath(); x.moveTo(bx + ox - 3, by - h + 30); x.lineTo(bx + ox - 3, by - h + 18); x.quadraticCurveTo(bx + ox, by - h + 13, bx + ox + 3, by - h + 18); x.lineTo(bx + ox + 3, by - h + 30); x.closePath(); x.fill();
      x.strokeStyle = INK; x.lineWidth = 1.4; x.beginPath(); x.moveTo(bx + ox, by - h - w * 1.4); x.lineTo(bx + ox, by - h - w * 1.4 - 18); x.stroke();
      x.fillStyle = col; x.beginPath(); x.moveTo(bx + ox, by - h - w * 1.4 - 18); x.lineTo(bx + ox + 14, by - h - w * 1.4 - 13 + Math.sin(this.t * 3 + ox) * 2); x.lineTo(bx + ox, by - h - w * 1.4 - 8); x.closePath(); x.fill(); x.stroke();
    }
    // kafatası kapı ve içinde ateş
    x.fillStyle = '#e8dfca'; x.strokeStyle = INK; x.lineWidth = 1.6; x.beginPath(); x.arc(bx, by - 44, 30, Math.PI, 0); x.lineTo(bx + 30, by); x.lineTo(bx - 30, by); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = INK; x.beginPath(); x.ellipse(bx - 12, by - 52, 7, 6, 0, 0, 7); x.ellipse(bx + 12, by - 52, 7, 6, 0, 0, 7); x.fill();
    x.fillStyle = '#1f1812'; x.beginPath(); x.moveTo(bx - 18, by); x.lineTo(bx - 18, by - 26); x.lineTo(bx + 18, by - 26); x.lineTo(bx + 18, by); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = '#e8dfca'; x.lineWidth = 2; x.beginPath(); for (let i = -14; i <= 14; i += 7) { x.moveTo(bx + i, by - 26); x.lineTo(bx + i, by - 19); } x.stroke();
    for (const i of [-8, 0, 8]) this.flame(x, bx + i, by, 0.7, i);
    for (const s of [-1, 1]) { this.flame(x, bx + s * 90, by - 70, 0.8, s * 5); this.skull(x, bx + s * 40, by - 74, 1.2); }
  },
  firePit(x, bx, by) {
    x.fillStyle = '#1f1812'; x.strokeStyle = INK; x.lineWidth = 1.4; x.beginPath(); x.ellipse(bx, by - 10, 32, 11, 0, 0, 7); x.fill(); x.stroke();
    x.fillStyle = 'rgba(232,116,42,0.8)'; x.beginPath(); x.ellipse(bx, by - 10, 24, 7, 0, 0, 7); x.fill();
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; this.rock(x, [[bx + Math.cos(a) * 32 - 6, by - 10 + Math.sin(a) * 11 + 3], [bx + Math.cos(a) * 32 - 3, by - 10 + Math.sin(a) * 11 - 6], [bx + Math.cos(a) * 32 + 5, by - 10 + Math.sin(a) * 11 - 4], [bx + Math.cos(a) * 32 + 6, by - 10 + Math.sin(a) * 11 + 3]], '#3a2a28'); }
    for (const i of [-10, 0, 10]) this.flame(x, bx + i, by - 10, 1, i * 3);
  },
  feather(x, fx, fy, a) { x.save(); x.translate(fx, fy); x.rotate(a); x.fillStyle = '#27a37a'; x.strokeStyle = INK; x.lineWidth = 0.9; x.beginPath(); x.ellipse(0, 0, 9, 2.6, 0, 0, 7); x.fill(); x.stroke(); x.strokeStyle = '#e8b923'; x.beginPath(); x.moveTo(-9, 0); x.lineTo(9, 0); x.stroke(); x.restore(); },
  // Diyar süsleri
  deco(x, d) {
    const { k, x: dx, y: dy } = d;
    if (k === 'egg') { this.egg(x, dx, dy, 1, '#efe7cf'); this.egg(x, dx + 7, dy + 2, 0.8, '#efe7cf'); }
    else if (k === 'statue') { x.fillStyle = '#cbbf9f'; x.strokeStyle = INK; x.lineWidth = 1.2; x.fillRect(dx - 6, dy - 30, 12, 30); x.strokeRect(dx - 6, dy - 30, 12, 30); x.strokeStyle = '#4e8a3a'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(dx - 7, dy - 6); x.quadraticCurveTo(dx, dy, dx + 7, dy - 12); x.quadraticCurveTo(dx, dy - 18, dx - 7, dy - 22); x.stroke(); this.snakeHead(x, dx + 2, dy - 34, 1, '#4e8a3a', dx | 0); }
    else if (k === 'puddle') { x.fillStyle = 'rgba(95,140,58,0.45)'; x.strokeStyle = 'rgba(43,32,24,0.5)'; x.lineWidth = 1; x.beginPath(); x.ellipse(dx, dy, 26 * d.s, 8 * d.s, 0, 0, 7); x.fill(); x.stroke(); x.strokeStyle = '#6f8a4a'; x.lineWidth = 1.2; x.beginPath(); for (let i = -2; i <= 2; i++) { x.moveTo(dx + i * 6 * d.s, dy - 2); x.lineTo(dx + i * 7 * d.s, dy - 12); } x.stroke(); }
    else if (k === 'bone') { this.skull(x, dx, dy - 4, 1); x.fillStyle = '#f2ede0'; x.strokeStyle = INK; x.lineWidth = 1; x.fillRect(dx + 5, dy - 2, 12, 2); x.strokeRect(dx + 5, dy - 2, 12, 2); }
    else if (k === 'rock') this.rock(x, [[dx - 14 * d.s, dy], [dx - 9 * d.s, dy - 12 * d.s], [dx + 4 * d.s, dy - 15 * d.s], [dx + 14 * d.s, dy]], '#a8a194');
    else if (k === 'sheep') this.sheep(x, dx, dy);
    else if (k === 'feather') this.feather(x, dx, dy, d.s * 3);
    else if (k === 'lava') { x.fillStyle = 'rgba(232,116,42,0.75)'; x.strokeStyle = '#3a2a28'; x.lineWidth = 2; x.beginPath(); x.ellipse(dx, dy, 30 * d.s, 9 * d.s, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = 'rgba(248,208,64,0.8)'; x.beginPath(); x.ellipse(dx + 4, dy, 10 * d.s, 3 * d.s, 0, 0, 7); x.fill(); }
    else if (k === 'spike') { x.strokeStyle = INK; x.lineWidth = 2.4; x.beginPath(); x.moveTo(dx, dy); x.lineTo(dx, dy - 34); x.stroke(); this.skull(x, dx, dy - 36, 1.1); }
    else if (k === 'fire') { x.fillStyle = '#3a2a28'; x.beginPath(); x.ellipse(dx, dy, 10, 3, 0, 0, 7); x.fill(); this.flame(x, dx, dy, 0.9, dx | 0); }
    else if (k === 'spire') { this.rock(x, [[dx - 18, dy], [dx - 10, dy - 50], [dx + 2, dy - 70], [dx + 12, dy - 46], [dx + 18, dy]], '#a39a86'); this.hatch(x, dx - 10, dy - 10, dx + 12, dy - 40, 4, 0.25); }
  }
};
