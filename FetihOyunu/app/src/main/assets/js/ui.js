/* ==========================================================
   FETİH — Başlangıç ekranı (Meydan kurulumu)
   ========================================================== */
'use strict';

const $ = s => document.querySelector(s);

const UI = {
  startScreen() {
    const el = $('#start');
    const colors = ['#c0392b', '#2a9d8f', '#f4a261', '#6a4c93', '#1d3557', '#ff6b9a', '#3a86ff', '#8ac926'];
    const lOpt = (id, list, def) => `<div class="seg" id="${id}">${list.map(n => `<button data-n="${n}" class="${n === def ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    const nOpt = (id, from, to, def) => `<div class="seg" id="${id}">${Array.from({ length: to - from + 1 }, (_, i) => from + i).map(n => `<button data-n="${n}" class="${n === def ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    el.innerHTML = `<div class="st-box">
      <h1 class="logo">⚔️ FETİH</h1><p class="sub">Köyünü kur, ordunu bas, düşmanı yık</p>
      <div class="form">
        <div class="pf-card" id="rs-prof" style="grid-column:1/-1"></div>
        <div class="lbl">⚔ Düşman devlet sayısı <small>(kıta haritasında 99'a kadar; toplam 100 devlet)</small></div>${lOpt('rs-en', [1, 2, 3, 4, 8, 15, 30, 60, 99], 4)}
        <div class="lbl">🤝 Müttefik sayısı</div>${lOpt('rs-al', [0, 1, 2, 3, 5, 10], 1)}
        <div class="lbl">🗺 Harita</div><div class="seg" id="rs-size"><button data-n="kita" class="on">Kıta Haritası</button><button data-n="orta">Orta</button><button data-n="buyuk">Büyük</button><button data-n="dev">Dev</button></div>
        <div class="pick" id="rs-pickbox"><div class="lbl">📍 Başlangıç yerin <small id="rs-pickmsg">(haritaya dokunarak seç; seçmezsen rastgele)</small></div>
          <canvas id="rs-map" width="${KITA_MASK.w}" height="${KITA_MASK.h}"></canvas>
          <div class="seg"><button data-n="r" id="rs-rand">🎲 Rastgele yer</button></div></div>
        <div class="lbl">🌫 Keşif sisi</div><div class="seg" id="rs-fog"><button data-n="1" class="on">Açık (düşman sadece görüş alanında)</button><button data-n="0">Kapalı</button></div>
        <div class="lbl">💰 Başlangıç kaynağı</div><div class="seg" id="rs-res"><button data-n="300" class="on">Az</button><button data-n="1000">Orta</button><button data-n="5000">Bol</button></div>
      </div>
      <button class="big" id="rs-go">⚔️ Savaşa Başla</button>
      <p class="hint">Odun kes, altın kaz, balık tut, istediğin yere bina kur, binlerce asker bas.</p></div>`;
    el.classList.add('show');
    // Oyuncu profili: ilk açılışta oluşturulur, sonra her zaman düzenlenebilir
    let prof = Profile.load();
    const showProf = () => {
      const R = RELIGIONS[prof.religion] || RELIGIONS['İslam'];
      $('#rs-prof').innerHTML = `<img src="${Flag.url(prof.flag, 90, 60)}"><div><b>${esc(prof.country)}</b><br>${esc((KTITLE[prof.culture] || 'Kral') + ' ' + prof.ruler)}<br><small>${esc(prof.culture)} · ${R.icon} ${esc(prof.religion)} · <span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${prof.color};border:1px solid #2b2018;vertical-align:middle"></span> ordu rengi</small></div><button id="rs-edit">✏ Profili düzenle</button>`;
      $('#rs-edit').onclick = () => Profile.editor(prof, p => { prof = p; color = p.color; showProf(); drawMap(); });
    };
    if (!prof) { prof = Profile.def(); setTimeout(() => Profile.editor(prof, p => { prof = p; color = p.color; showProf(); drawMap(); }), 50); }
    showProf();
    let color = prof.color;
    el.querySelectorAll('.seg').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b))));
    const val = id => el.querySelector(`#${id} .on`).dataset.n;
    // Başlangıç yeri seçici: kıta haritasının küçük bir çizimi; dokunulan yer üssün olur
    let home = null;
    const cv = $('#rs-map'), g = cv.getContext('2d'), M = KITA_MASK, base = g.createImageData(M.w, M.h);
    const COL = [[214, 200, 150], [150, 168, 104], [168, 150, 120], [226, 206, 146], [120, 150, 170], [150, 180, 192], [140, 175, 195]];
    const N = M.w * M.h, T = new Uint8Array(N);
    for (let k = 0, i = 0; k < M.rle.length; k += 3) { const n = parseInt(M.rle.substr(k + 1, 2), 36); T.fill(+M.rle[k], i, i + n); i += n; }
    const BI = new Uint8Array(N); if (M.bio) for (let k = 0, i = 0; k < M.bio.length; k += 3) { const n = parseInt(M.bio.substr(k + 1, 2), 36); BI.fill(+M.bio[k], i, i + n); i += n; }
    const BCOL = [null, [240, 242, 238], [160, 170, 132], [70, 130, 60], [214, 190, 110], [120, 130, 90], [100, 84, 74], [44, 34, 28]], WW = M.w * 120, WH = M.h * 120;
    // Ana kara (yürüyerek ulaşılan en büyük kara parçası): üs sadece orada kurulabilir; adalar soluk çizilir
    const comp = new Int32Array(N).fill(-1), q = new Int32Array(N), walk = i => T[i] < 4 || T[i] === 6, sz = {}; let best = -1, bestN = 0;
    for (let s0 = 0, id = 0; s0 < N; s0++) {
      if (comp[s0] >= 0 || !walk(s0)) continue; let h = 0, t = 0; q[t++] = s0; comp[s0] = id;
      while (h < t) { const c = q[h++], cx = c % M.w; for (const j of [cx > 0 ? c - 1 : -1, cx < M.w - 1 ? c + 1 : -1, c - M.w, c + M.w]) if (j >= 0 && j < N && comp[j] < 0 && walk(j)) { comp[j] = id; q[t++] = j; } }
      if (t > bestN) { bestN = t; best = id; } sz[id] = t; id++;
    }
    const big = new Set(); for (const k in sz) if (sz[k] > 50000) big.add(+k);
    for (let i = 0; i < N; i++) { const v = T[i], bv = BI[i], c0 = COL[v], c = bv === 7 ? BCOL[7] : bv && v < 4 ? c0.map((q, j) => (q + BCOL[bv][j]) / 2) : c0, dim = v < 4 && !big.has(comp[i]); base.data[i * 4] = dim ? (c[0] + 160) / 2 : c[0]; base.data[i * 4 + 1] = dim ? (c[1] + 160) / 2 : c[1]; base.data[i * 4 + 2] = dim ? (c[2] + 160) / 2 : c[2]; base.data[i * 4 + 3] = 255; }
    const landAt = (mx, my) => { const i = (my | 0) * M.w + (mx | 0); return T[i] >= 4 ? 'su' : !big.has(comp[i]) ? 'ada' : BI[i] === 1 || BI[i] === 6 || BI[i] === 5 ? 'iklim' : 'ok'; };
    const drawMap = () => {
      g.putImageData(base, 0, 0);
      if (!home) return;
      const mx = home[0] / WW * M.w, my = home[1] / WH * M.h, k = M.w / 768;
      g.strokeStyle = 'rgba(43,32,24,0.5)'; g.lineWidth = 2; g.setLineDash([6, 4]); g.beginPath(); g.arc(mx, my, 42 * k, 0, 7); g.stroke(); g.setLineDash([]);
      g.fillStyle = color; g.strokeStyle = '#2b2018'; g.lineWidth = 3;
      g.lineWidth = 3 * k; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx, my - 34 * k); g.stroke();
      g.beginPath(); g.moveTo(mx, my - 34 * k); g.lineTo(mx + 24 * k, my - 27 * k); g.lineTo(mx, my - 20 * k); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.arc(mx, my, 6 * k, 0, 7); g.fill(); g.stroke();
    };
    drawMap();
    cv.onclick = e => {
      const r = cv.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width * M.w, my = (e.clientY - r.top) / r.height * M.h;
      const L = landAt(mx, my);
      if (L !== 'ok') { $('#rs-pickmsg').textContent = L === 'su' ? '🌊 Orası su! Karaya dokun.' : L === 'iklim' ? '❄ Buzul, bataklık ya da yanardağ diyarına üs kurulamaz.' : '🏝 Orası küçük bir ada; iki büyük karadan birine dokun.'; return; }
      home = [mx / M.w * WW, my / M.h * WH];
      $('#rs-pickmsg').textContent = '✔ Yerin seçildi (en yakın uygun düzlüğe kurulur)';
      el.querySelectorAll('#rs-pickbox .seg button').forEach(x => x.classList.remove('on')); drawMap();
    };
    $('#rs-rand').onclick = () => { home = null; $('#rs-pickmsg').textContent = '(haritaya dokunarak seç; seçmezsen rastgele)'; $('#rs-rand').classList.add('on'); drawMap(); };
    $('#rs-rand').classList.add('on');
    const showPick = () => { $('#rs-pickbox').style.display = val('rs-size') === 'kita' ? '' : 'none'; };
    el.querySelectorAll('#rs-size button').forEach(b => { const f = b.onclick; b.onclick = () => { f(); showPick(); }; });
        $('#rs-go').onclick = () => {
      el.classList.remove('show');
      color = prof.color;
      RTS.start({ name: prof.country, culture: prof.culture, color, profile: prof, enemies: +val('rs-en'), allies: +val('rs-al'), size: val('rs-size'), start: +val('rs-res'), fog: val('rs-fog') === '1', home: val('rs-size') === 'kita' ? home : null });
    };
  }
};
