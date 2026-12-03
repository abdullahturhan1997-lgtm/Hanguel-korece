# ⚔️ FETİH — Gerçek Zamanlı Strateji Oyunu

Parşömen/mürekkep çizimli büyük bir haritada köyünü kur, kaynak topla, binlerce asker bas, düşmanı yık.
Oyun tamamen çevrimdışı çalışır: HTML5 Canvas + JavaScript, Android WebView içinde (`app/src/main/assets`).

## Çalıştırma
- **Tarayıcıda deneme:** `app/src/main/assets/index.html` dosyasını açın.
- **APK:** GitHub → Actions → *Fetih Oyunu APK Olustur* → Run workflow → Artifacts → `Fetih-Oyunu-APK`.

## Oyun
- Başlangıçta 1–4 düşman, 0–3 müttefik, harita (Kıta Haritası ya da rastgele Orta/Büyük/Dev), keşif sisi ve başlangıç kaynağı seçilir.
- **Kıta Haritası:** resimdeki dünya gerçek ölçekte oyun alanıdır (30720×20480). Uzaklaşınca resim ve üstünde kale/ordu işaretleri görünür; yaklaşınca zemin (çimen, orman, dağ, kıyı, nehir) maskeden çizilir ve adamların yürür. Deniz geçilmez; kıyılar, boğazlar ve delta sığ sudur, yürünerek (yavaş) geçilir.
  Askerler uzak hedefe kıyıları dolanarak gider (yol bulma). Ormanlar, dağ eteğindeki altın madenleri ve kıyıdaki balıklar resme göre yerleşir.
- **Keşif sisi:** sadece gittiğin yerler açılır; keşfedilmemiş yer boş parşömendir, görüş dışında kalan yerde düşman askerleri görünmez.
  Merkezden basılan **Elçi** çok uzağı görür, "Keşfe çık" ile kendiliğinden gezer; düşman elçiye saldırmaz. Müttefiklerin gördüğünü sen de görürsün.
- **Göç:** merkez seçilip "Göç et" ile haritada yeni yer gösterilir; merkez kervana dönüşür, oraya gidip yeniden kurulur.
- Köylüler ağaç keser (odun), altın kazar, balık tutar, tarla eker; yükü merkeze ya da depoya taşır.
- Binalar haritada istenen yere kurulur; surlar parmakla sürüklenerek çizilir.
- Kışla, okçu talimhanesi, ahır ve tophaneden ×1/×5/×25/×100 asker basılır; askerler toplanma noktasına çıkar.
- Evlerle nüfus 5000'e kadar çıkar. Yapay zekâ rakipler de köy kurar, asker basar ve dalga dalga saldırır.

## Dosyalar
| Dosya | İçerik |
|---|---|
| `js/rts.js` | Oyun motoru: harita, kaynaklar, binalar, birlikler, savaş, yol bulma, sis, yapay zekâ, çizim, arayüz |
| `img/kita.jpg`, `js/kita_mask.js` | Kıta haritası resmi ve ondan çıkarılan arazi maskesi (`tools/build_mask.py` ile üretilir) |
| `js/art.js` | Mürekkep çizimleri: asker, at, makine, ceset, ağaç, çadır, kule, sur, tarla |
| `js/town.js`, `js/hats.js` | Bina çizimleri ve kültürel başlıklar |
| `js/data.js` | Kültürler, devletler, kıyafetler |
| `js/ui.js`, `js/main.js` | Başlangıç ekranı ve ana döngü |
