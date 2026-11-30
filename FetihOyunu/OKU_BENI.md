# ⚔️ FETİH — Gerçek Zamanlı Strateji Oyunu

Parşömen/mürekkep çizimli büyük bir haritada köyünü kur, kaynak topla, binlerce asker bas, düşmanı yık.
Oyun tamamen çevrimdışı çalışır: HTML5 Canvas + JavaScript, Android WebView içinde (`app/src/main/assets`).

## Çalıştırma
- **Tarayıcıda deneme:** `app/src/main/assets/index.html` dosyasını açın.
- **APK:** GitHub → Actions → *Fetih Oyunu APK Olustur* → Run workflow → Artifacts → `Fetih-Oyunu-APK`.

## Oyun
- Başlangıçta 1–4 düşman, 0–3 müttefik, harita büyüklüğü ve başlangıç kaynağı seçilir.
- Köylüler ağaç keser (odun), altın kazar, balık tutar, tarla eker; yükü merkeze ya da depoya taşır.
- Binalar haritada istenen yere kurulur; surlar parmakla sürüklenerek çizilir.
- Kışla, okçu talimhanesi, ahır ve tophaneden ×1/×5/×25/×100 asker basılır; askerler toplanma noktasına çıkar.
- Evlerle nüfus 5000'e kadar çıkar. Yapay zekâ rakipler de köy kurar, asker basar ve dalga dalga saldırır.

## Dosyalar
| Dosya | İçerik |
|---|---|
| `js/rts.js` | Oyun motoru: harita, kaynaklar, binalar, birlikler, savaş, yapay zekâ, çizim, arayüz |
| `js/art.js` | Mürekkep çizimleri: asker, at, makine, ceset, ağaç, çadır, kule, sur, tarla |
| `js/town.js`, `js/hats.js` | Bina çizimleri ve kültürel başlıklar |
| `js/data.js` | Kültürler, devletler, kıyafetler |
| `js/ui.js`, `js/main.js` | Başlangıç ekranı ve ana döngü |
