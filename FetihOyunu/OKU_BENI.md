# ⚔️ FETİH — Gerçek Zamanlı Strateji Oyunu

Parşömen/mürekkep çizimli büyük bir haritada köyünü kur, kaynak topla, binlerce asker bas, düşmanı yık.
Oyun tamamen çevrimdışı çalışır: HTML5 Canvas + JavaScript, Android WebView içinde (`app/src/main/assets`).

## Çalıştırma
- **Tarayıcıda deneme:** `app/src/main/assets/index.html` dosyasını açın.
- **APK:** GitHub → Actions → *Fetih Oyunu APK Olustur* → Run workflow → Artifacts → `Fetih-Oyunu-APK`.

## Oyun
- Başlangıçta 1–99 düşman devlet (her biri ayrı taraf; birbirleriyle savaşırlar), 0–10 müttefik, harita (Kıta Haritası ya da rastgele Orta/Büyük/Dev), keşif sisi ve başlangıç kaynağı seçilir.
- **Başlangıç yeri:** Kıta Haritası seçiliyken başlangıç ekranındaki küçük haritaya dokunarak üssünün yerini kendin seçersin (kırmızı sancak). Üs, dokunduğun yere en yakın uygun düzlüğe kurulur; su ve ana karadan ayrı adalar (soluk çizilir) seçilemez. Seçmezsen yerin rastgele olur. Müttefiklerin yanına, düşmanlar uzağa yerleşir.
- **Kıta Haritası:** kullanıcının çizdiği dünya, oyunun mürekkep–parşömen üslubunda yeniden çizilmiş gerçek ölçekli oyun alanıdır (92160×61440). Şehirler bu dev haritada küçük kalır; 100 devlete kadar (sen + 99) yer vardır.
  Oyun bütün dünya görünümüyle açılır ve kendi şehrine yaklaşır. Uzaktan bütün devletlerin toprakları (renkli bölge, kesikli sınır), başkent noktası ve adları görünür; kimin nerede olduğu bilinir ama askerleri ve binaları sisin altında kalır; şehirleri ve yürüyen adamları görmek için yaklaşmak gerekir.
  Yakında zemin (çimen, orman, dağ, çöl, kıyı, nehir, göl) arazi maskesinden çizilir. Gölgelendirme yoktur.
  Askerler uzak hedefe kıyıları dolanarak gider (yol bulma). Nehirler yürünerek (yavaş) geçilir; denize (sığ kıyı dahil) gemisiz girilemez, karşı kıyıya ve adalara ancak **gemi** ile geçilir.
- Dağ eteklerinde ve ovalarda altın madenleri, çayır ve ormanlarda **böğürtlen çalılıkları** (yiyecek), deniz kıyısında, göl kenarlarında ve derelerde **balık** bulunur.
- **Arazi:** dağlar şimdilik yürünerek geçilebilir (sarp zirveler kapalı), orman biraz yavaş geçilir. Deniz ve göller gemisiz geçilmez; sadece ince nehirler yürünerek (yavaş) geçilir.
- **Barış ve savaş:** düşman devletler sen (ya da müttefiklerin) onlara saldırmadıkça sana saldırmaz; boştaki askerler barıştaki devletlerin askerlerine dokunmaz. Bir askerine ya da binasına vurduğun an (doğrudan saldırı, "⚔ Saldırı yürüyüşü", top/ok isabeti) o devletle savaş başlar ve kısa sürede karşılık verir. Üstteki çubukta 🕊 barış, ⚔ savaş demektir. Yapay zekâ devletleri birbiriyle savaşmayı sürdürür.
- **Efsanevi diyarlar** (kıta haritasında, bütün üslerden uzakta; adları uzaktan görünür): topraklarına giren herkese saldırırlar, sınırlarının dışına kovalamazlar. Ölen yaratıklar yuvadan yeniden çıkar, boştakiler yaralarını sarar. Tek okla ölmezler.
  - 🐍 **Şahmeran Krallığı:** taçlı Şahmeran (uzaktan zehir tükürür), kobra yeleli **yılan askerleri**, ona biat etmiş **köle askerler** ve köle okçular; yılanlı sütunlu mağara saray, yılan yuvaları, yumurtalar, zehir gölleri. Şahmeran'ı öldürürsen köleler zincirlerini kırıp sana katılır.
  - 👁 **Tepegöz Yurdu:** tek gözlü dev Tepegöz (uzaktan kaya fırlatır) ve boynuzlu devler; kemikli mağara, koyun ağılı.
  - 🦅 **Zümrüdüanka Yuvası:** uçan Zümrüdüanka (ateş saçar) ve dev kartallar; kaya sütunu üstünde altın yumurtalı yuva.
  - 😈 **Şeytan Yerleşkesi** (kıtanın senden en uzak ucunda): dev, kanatlı, alev haleli **Şeytan** (uzaktan ateş saçar), yabalı **iblisler** ve ateş topu atan, dumandan gövdeli **cinler**; kara kaya burçlu, kafatası kapılı kale, lav hendeği, ateş kuyuları. En güçlü diyardır, ölenleri en hızlı yenilenir.
- **Göçebe kabileler** (kıta haritasında 9 oba): kadınlı, çoluk çocuklu, yaşlılarıyla, sürüleri ve yük hayvanlarıyla kıtada dolaşırlar. Her birinin kendi ırkı (ten rengi), kılığı, başlığı, çadırı ve savaşçıları vardır:
  ⛺ Türkmen Obası (yurtlar, atlılar, koyun), 🐪 Bedevi Kabilesi (kara kıl çadırlar, deve süvarileri, keçi), 🐫 Tuareg Kervanı (mavi sarıklı, develi), 🏹 Moğol Aşireti (keçe yurtlar, atlı okçular), 🛡 Maasai Göçerleri (kerpiç kulübeler, mızraklılar, sığır), 🪶 Kızılderili Kabilesi (tipiler, tüylü okçular), 🎻 Çingene Kervanı (renkli çadırlar, atlı arabalar), 🐎 Kazak Ordası (yurtlar, atlılar), 🦌 Kuzey Ren Göçerleri (tipiler).
  Obada çadırlar, ortada kazanlı ocak, halı gergisi; kadınlar başında testi ya da kucağında bebekle dolaşır, çocuklar koşuşur, yaşlılar bastonla yürür, sürü otlakta otlar, savaşçılar obanın çevresinde nöbet tutar. 2–4 dakikada bir obayı toplayıp hep birlikte 3–7 bin adım ötedeki yeni bir yurda göçerler.
  Saldırmadıkça barışçıldırlar. Saldırırsan savaşçıları karşılık verir (boştaki askerler kadın, çocuk ve hayvanlara kendiliğinden saldırmaz). Savaşçısı kalmayan oba teslim olur ve haraç verir (+500 🍖, +250 💰); bir süre düşman görmezse barışır.
- **Şehir Devleti** (kıtanın bir kenarında): taş surlu, dört kapılı, ızgara sokaklı düzenli bir şehir. Ortada saray ve meydan, mahallelerde taş evler, kışlalar, okçu talimhanesi, ahır, tophane, değirmenler; sur dışında tarlalar. Sokaklarda dolaşan ve tarlada çalışan **halkı**, kendi hükümdarı ve güçlü ordusu vardır: surlarda okçu ve arbaletliler, kapılarda kalkanlılar, meydanda mızraklı ve baltalı birlikler, atlılar ve toplar, köşe ve kapı kuleleri. Askerleri normalden çok daha dayanıklıdır, ölenlerin yerine kışlalardan yenisi çıkar. Saldırmadıkça barışçıldır; saldırırsan şehri savunur ve seçkin askerleriyle sana akın düzenler.
- **Kaynaklar:** dev ormanlık alanlar, yüz binlerce ağaç, daha çok altın, böğürtlen ve balık.
- **Bölük bölük yürüyüş:** ordu "⛺ Konakla" ile uzak bir yere gönderilince uzun bir kol halinde, 20 kişilik bölükler hâlinde yürür (önde atlılar, kral, piyade, okçular, toplar, artçı atlılar). Hepsi aynı hızda ilerler; toplar atlarla çekildiği için geride kalmaz. Hedefe varan bölükler savaş düzenine açılır. Normal yürüyüşte ve saldırıda kol oluşturmazlar, doğrudan giderler.
- **Konaklama:** orduyu seçip "⛺ Konakla"ya bas, sonra yeri göster. Ordu varınca ordugâh kurar: çevresine kapılı tahta sur, köşelerde kamp kuleleri, içeride çadırlar, kamp ateşleri, komutan otağı. Ordugâhın büyüklüğü asker sayısıyla orantılıdır. Kapıların iki yanında nöbetçiler, bütün okçular surlarda ve kulelerde eşit aralıkla, mancınık ve toplar surun hemen arkasında dışarı bakan mevzilerde, piyadeler ön kapıya bakan saflar halinde durur; düşman yaklaşırsa savaşırlar.
- **Surlar (geniş):** taş surun üstünde geniş seğirdim yolu ve iki yanda mazgallar, ahşap surda iki sıra kazık ve tahta yürüme yolu vardır. Sur çizilince sur aracı kapanır (binalar yine seçilir). Denize, göle, nehre, su birikintisine ve binaların üstüne sur, ev ya da bina yapılamaz. Kendi suruna dokun: seçilir, "🔨 Bu parçayı yık" / "🔨 Bütün hattı yık". Kendi binanı seçip "🔨 Binayı yık" (iki kez bas).
- **Surlar:** askerleri seçip kendi surunun üstüne dokun: sura çıkıp nöbet tutarlar (okçular daha uzağa atar, surdakiler daha az hasar alır). Piyadeler düşman suruna gelince kancalı ip fırlatıp tırmanır ve öbür tarafa iner; atlılar ve toplar suru döver.
- **Gemiler:** kıyıya **Tersane** kurulur, buradan **Kadırga** yapılır (24 kişi taşır).
  Askerleri seçip kendi gemine dokun: binerler (gemi uzaktaysa yanaşır). Gemiyi seçip karaya dokun: kıyıya gider, askerleri indirir; ya da "⚓ Karaya çık".
  Gemideki okçular ok atar. Gemiyi düşman gemisine sür: yanaşınca yakın dövüşçüler karşı gemiye atlayıp savaşır; gemide sahibinden kimse kalmazsa gemi ele geçer. Batan gemideki herkes boğulur.
  Yapay zekâ da tersane kurar, mürettebatlı kadırgalarla deniz savaşına girer.
- **Keşif sisi:** haritanın şekli (kıyılar, dağlar, ormanlar, nehirler) baştan her yerde görünür; devletlerin toprakları ve adları uzaktan bilinir; düşman binaları ancak keşfedilince, düşman askerleri sadece görüş alanında görünür.
  Merkezden basılan **Elçi** çok uzağı görür, "Keşfe çık" ile kendiliğinden gezer; düşman elçiye saldırmaz. Müttefiklerin gördüğünü sen de görürsün.
- **Göç:** merkez seçilip "Göç et" ile haritada yeni yer gösterilir; merkez kervana dönüşür, oraya gidip yeniden kurulur.
- **Merkezden yönetim:** merkezi seç: "Ağaçlara / Madenlere / Yiyeceğe / Eşit böl" boştaki (ya da "Hepsi" açıkken bütün) köylüleri yakındaki birçok ağaç, maden, tarla, böğürtlen ve balığa eşit dağıtır. Merkez panelindeki binalardan birine dokunup yer seçince en yakın köylü gidip kurar, bitince eski işine döner.
- **Tarla:** köylüler seçiliyken tarlaya dokununca tarlada çalışırlar. Tarlayı seçince "+1 / +5 / −1 / Boşalt" ile işçi verilir ya da alınır; tarla çalışan sayısı kadar büyür.
- **Krallar:** her milletin kendine has bir hükümdarı vardır (Sultan, Halife, Şah, Han, Raca, Şogun, Jarl…; tarihî devletlerde gerçek adıyla). Taçlı, kaftanlı, atlıdır; başının üstünde adı yazar. Yanındaki (350 birim) askerler %25 daha sert vurur. Ok tek atışta öldürmez. Kral ölürse merkezden yenisi taç giyer (aynı anda tek kral). Yapay zekâ kralını saldırıya göndermez, evde tutar.
- **Millete özel birlikler** (★ ile gösterilir, 2. dönemde açılır): Türk **Şahi Topu** (tophane, 3. dönem; dev tunç namlu, geniş alana vurur), Hint **Savaş Fili** (ahır; çevresindekileri ezer, binalara ağır vurur), Moğol **Atlı Okçu**, Frank/Latin/İber **Şövalye**, Rum **Katafrakt**, Arap/Fars/Afrika **Deve Süvarisi** (atlılara ×2), Japon **Samuray**, Viking **Berserker**, Aztek/İnka **Jaguar Savaşçısı**, Slav **Druzhina**, Çin **Çu-ko-nu** (seri arbalet). Yapay zekâ da kendi özel birliğini basar.
- **Dönemler (seviye):** 1. Göçebe → 2. Yerleşik → 3. Taş. Merkezi seçip "Döneme geç" ile (kaynak + süre) atlanır. Her dönem binalara +%40 can, yeni basılan askerlere can, vuruş ve zırh katar; yeni bina ve birlikler açılır (kalkanlı mızrak, arbalet, mancınık, tophane, kule 2. dönemde; top, Şahi topu, taş sur 3. dönemde). Yapay zekâ da dönem atlar.
- **Binaların görünüşü döneme göre değişir:** Göçebe'de keçe otağlar, çizgili han otağı, çadırlar ve tuğlar; Yerleşik'te kütük evler, ahşap kuleler ve kazıklı çit sur; Taş dönemde burçlu taş saraylar. Taş dönem çatısı kültüre göredir: kubbe (Türk, Arap, Fars, Hint…), soğan kubbe (Slav), pagoda (Çin, Japon), basamaklı piramit (Aztek, İnka), sivri çatı (Frank, Latin, İber, Viking).
- **Altın Değirmeni:** tarla nasıl yiyecek üretiyorsa değirmen de altın üretir. Köylüler seçiliyken değirmene dokun ya da değirmeni seçip "+1 / +5 / −1 / Boşalt" kullan; işçiler değirmenin çevresinde çalışır, altını değirmene bırakır, işçi varken kanatlar döner. Merkezdeki "Madenlere" düğmesi köylüleri değirmenlere de dağıtır.
- **Binalar engel değil:** yürüyen birlikler bir binaya çarpınca köşesinden dolaşıp yoluna devam eder.
- **Seçim:** birime dokun = onu seç. Parmağını basılı tut ve sürükle = kutu seçimi. ▭ düğmesini bir elinle basılı tutarken öbür elinle kutu çiz ya da askerlere tek tek dokunup seçime ekle/çıkar (kısa basış kutu modunu açar/kapar). Çift dokunuş ekrandaki aynı türü seçer.
- **Bölükler:** savaşçılar bir yere gönderilince kendiliğinden 102 kişilik bölüklere ayrılır: 100 er, sorguçlu ve kuşaklı bir **komutan** ve bölüğün renginde sancak taşıyan bir **sancaktar**. Bölükler 10'lu saflar halinde yan yana dizilir (önde yaya bölükleri, arkada okçu bölükleri, kanatlarda atlılar, en arkada toplar); sancaklar uzaktan da görünür.
- **Cesetler:** ölen asker yere devrilerek düşer, sırt üstü ya da yüz üstü yatar, altında koyu leke kalır; cesetler üst üste yığılmaz, yanlara dağılır.
- **Nizami düzen:** sadece savaşçılar seçilip bir yere gönderilince yürüyüş yönüne dik saflar halinde dizilirler: önde kalkanlı, kargılı, mızraklı, piyade ve baltalılar, arkalarında okçular, kanatlarda atlılar, en arkada toplar/mancınıklar. Düzen bozulmasın diye en yavaş askerin hızıyla yürür, varınca hepsi aynı yöne bakar.
- Köylüler ağaç keser (odun), altın kazar, balık tutar, tarla eker; yükü merkeze ya da depoya taşır.
- Binalar haritada istenen yere kurulur; surlar parmakla sürüklenerek çizilir.
- Kışla, okçu talimhanesi, ahır ve tophaneden ×1/×5/×25/×100 asker basılır; askerler toplanma noktasına çıkar.
- Evlerle nüfus 5000'e kadar çıkar. Yapay zekâ rakipler de köy kurar, asker basar ve dalga dalga saldırır.

## Dosyalar
| Dosya | İçerik |
|---|---|
| `js/rts.js` | Oyun motoru: harita, kaynaklar, binalar, birlikler, savaş, yol bulma, sis, yapay zekâ, çizim, arayüz |
| `js/kita_mask.js` | Kullanıcının harita resminden çıkarılan arazi maskesi (`tools/build_mask.py harita.png kita_mask.js` ile üretilir); oyun haritayı bu maskeden çizer |
| `js/art.js` | Mürekkep çizimleri: asker, at, makine, ceset, ağaç, çadır, kule, sur, tarla |
| `js/mystic.js` | Efsanevi yaratıklar ve yuvaları: Şahmeran, yılan askeri, Tepegöz, dev, Zümrüdüanka, kartal, Şeytan; göçebe kabilelerin insanları, sürüleri ve çadırları |
| `js/bldart.js` | Dönemlere ve kültüre göre bina çizimleri (otağ, kütük ev, taş saray, değirmen) |
| `js/town.js`, `js/hats.js` | Şehir çizimleri ve kültürel başlıklar |
| `js/data.js` | Kültürler, devletler, kıyafetler |
| `js/ui.js`, `js/main.js` | Başlangıç ekranı ve ana döngü |
