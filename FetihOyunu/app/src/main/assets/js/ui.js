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
        <label>Adın <input id="rs-name" value="Kayı Beyliği" maxlength="24"></label>
        <label>Kültür <select id="rs-cul">${CULTURES.map(c => `<option>${c}</option>`).join('')}</select></label>
        <div class="lbl">🎨 Renk</div><div class="sw" id="rs-col">${colors.map((c, i) => `<button data-c="${c}" class="${i === 0 ? 'on' : ''}" style="background:${c}"></button>`).join('')}</div>
        <div class="lbl">⚔ Düşman devlet sayısı <small>(kıta haritasında 99'a kadar; toplam 100 devlet)</small></div>${lOpt('rs-en', [1, 2, 3, 4, 8, 15, 30, 60, 99], 4)}
        <div class="lbl">🤝 Müttefik sayısı</div>${lOpt('rs-al', [0, 1, 2, 3, 5, 10], 1)}
        <div class="lbl">🗺 Harita</div><div class="seg" id="rs-size"><button data-n="kita" class="on">Kıta Haritası</button><button data-n="orta">Orta</button><button data-n="buyuk">Büyük</button><button data-n="dev">Dev</button></div>
        <div class="lbl">🌫 Keşif sisi</div><div class="seg" id="rs-fog"><button data-n="1" class="on">Açık (düşman sadece görüş alanında)</button><button data-n="0">Kapalı</button></div>
        <div class="lbl">💰 Başlangıç kaynağı</div><div class="seg" id="rs-res"><button data-n="300" class="on">Az</button><button data-n="1000">Orta</button><button data-n="5000">Bol</button></div>
      </div>
      <button class="big" id="rs-go">⚔️ Savaşa Başla</button>
      <p class="hint">Odun kes, altın kaz, balık tut, istediğin yere bina kur, binlerce asker bas.</p></div>`;
    el.classList.add('show');
    let color = colors[0];
    el.querySelectorAll('#rs-col button').forEach(b => b.onclick = () => { color = b.dataset.c; el.querySelectorAll('#rs-col button').forEach(x => x.classList.toggle('on', x === b)); });
    el.querySelectorAll('.seg').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b))));
    const val = id => el.querySelector(`#${id} .on`).dataset.n;
    $('#rs-go').onclick = () => {
      el.classList.remove('show');
      RTS.start({ name: $('#rs-name').value.trim() || 'Sen', culture: $('#rs-cul').value, color, enemies: +val('rs-en'), allies: +val('rs-al'), size: val('rs-size'), start: +val('rs-res'), fog: val('rs-fog') === '1' });
    };
  }
};
