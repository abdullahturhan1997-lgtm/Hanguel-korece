/* ==========================================================
   FETİH — Ana döngü
   ========================================================== */
'use strict';

const Main = {
  last: 0,
  boot() {
    RTS.init(document.getElementById('rts'));
    UI.startScreen();
    requestAnimationFrame(t => this.loop(t));
  },
  loop(t) {
    const dt = Math.min(0.1, (t - this.last) / 1000 || 0);
    this.last = t;
    try { if (RTS.active) { RTS.update(dt); RTS.draw(); } } catch (e) { console.error(e); }
    requestAnimationFrame(t2 => this.loop(t2));
  }
};
window.addEventListener('load', () => Main.boot());

// Android geri tuşu: seçimi bırak; oyundaysan çıkışı sor; ana ekranda uygulamadan çık
window.onAndroidBack = () => {
  if (!RTS.active) return false;
  if (RTS.tool || RTS.sel.length || RTS.selB) { RTS.tool = null; RTS.sel = []; RTS.selB = null; RTS.panel(); return true; }
  if (confirm('Oyundan çıkılsın mı?')) RTS.quit();
  return true;
};
