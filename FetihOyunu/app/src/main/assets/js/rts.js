/* ==========================================================
   FETİH — Strateji Modu (Meydan): gerçek zamanlı strateji
   - Büyük harita; ormanlar (kesilebilir), altın madenleri, balıklı göller
   - Köylüler odun keser, altın kazar, balık tutar, tarla eker, bina kurar
   - Binaları istediğin yere kur; askerleri binalardan bas, toplanma noktasına çıksın
   - 1–4 düşman, 0–3 müttefik; yapay zekâ köy kurar, ordu basar, saldırır
   - Binlerce asker: nüfus evlerle 5000'e kadar çıkar
   - Gemiler: tersaneden kadırga, askerler biner/iner, gemiden gemiye atlayıp savaşır
   ========================================================== */
'use strict';
const rand2 = (rnd, a, b) => a + rnd() * (b - a);

const RUT = {
  koylu:    { name: 'Köylü', cost: { food: 50 }, hp: 50, dmg: 4, range: 14, cd: 1.2, speed: 64, t: 0.62, from: 'merkez' },
  inf:      { name: 'Piyade', cost: { food: 40, gold: 15 }, hp: 100, dmg: 16, range: 22, cd: 0.9, speed: 58, t: 0.4, from: 'kisla' },
  spear:    { name: 'Mızraklı', cost: { food: 35, wood: 20 }, hp: 95, dmg: 13, range: 36, cd: 1.0, speed: 54, t: 0.4, from: 'kisla' },
  pike:     { name: 'Kargılı', cost: { food: 40, wood: 30 }, hp: 100, dmg: 14, range: 52, cd: 1.1, speed: 48, t: 0.45, from: 'kisla' },
  axe:      { name: 'Baltalı', cost: { food: 50, gold: 25 }, hp: 120, dmg: 28, range: 24, cd: 1.3, speed: 58, t: 0.5, from: 'kisla' },
  guard:    { name: 'Kalkanlı Mızrak', cost: { food: 60, gold: 40 }, hp: 170, dmg: 16, range: 48, cd: 1.0, speed: 46, t: 0.6, from: 'kisla', age: 2 },
  archer:   { name: 'Okçu', cost: { wood: 30, gold: 20 }, hp: 70, dmg: 12, range: 900, cd: 1.8, speed: 55, t: 0.45, from: 'okcu', ranged: 1 },
  xbow:     { name: 'Arbaletli', cost: { wood: 40, gold: 35 }, hp: 85, dmg: 30, range: 650, cd: 3.0, speed: 48, t: 0.55, from: 'okcu', ranged: 1, bolt: 1, age: 2 },
  cav:      { name: 'Atlı', cost: { food: 70, gold: 50 }, hp: 175, dmg: 22, range: 26, cd: 1.1, speed: 120, t: 0.62, from: 'ahir' },
  catapult: { name: 'Mancınık', cost: { wood: 200, gold: 100 }, hp: 320, dmg: 70, range: 1100, cd: 5, speed: 24, t: 1.25, from: 'tophane', siege: 1, age: 3 },
  elci:     { name: 'Elçi', cost: { food: 20, gold: 30 }, hp: 60, dmg: 0, range: 0, cd: 9, speed: 150, t: 0.4, from: 'merkez', civil: 1 },
  gocer:    { name: 'Göç Kervanı', cost: {}, hp: 1500, dmg: 0, range: 0, cd: 9, speed: 42, t: 1, from: null, civil: 1 },
  cannon:   { name: 'Top', cost: { wood: 150, gold: 250 }, hp: 380, dmg: 120, range: 1300, cd: 4.5, speed: 22, t: 1.5, from: 'tophane', siege: 1, age: 4 },
  gemi:     { name: 'Kadırga', cost: { wood: 160, gold: 40 }, hp: 1100, dmg: 0, range: 0, cd: 9, speed: 95, t: 1.2, from: 'tersane', naval: 1 },
  // Hükümdar: her milletin tek kralı. Yanındaki askerlere +%25 vuruş verir.
  kral:     { name: 'Kral', cost: { food: 400, gold: 400 }, hp: 1600, dmg: 48, range: 28, cd: 1.0, speed: 112, t: 4, from: 'merkez', king: 1, mount: 1 },
  // Millete özel birlikler (cul: hangi kültürler basabilir)
  sahi:     { name: 'Şahi Topu', cost: { wood: 300, gold: 450 }, hp: 700, dmg: 300, range: 1700, cd: 7.5, speed: 15, t: 2.6, from: 'tophane', siege: 1, cul: ['Türk'], age: 5, splash: 70 },
  fil:      { name: 'Savaş Fili', cost: { food: 260, gold: 200 }, hp: 1100, dmg: 60, range: 36, cd: 1.7, speed: 50, t: 2, from: 'ahir', cul: ['Hint'], age: 2, big: 1, splash: 46, art: { body: 'elephant' } },
  atliOkcu: { name: 'Atlı Okçu', cost: { food: 60, wood: 40, gold: 50 }, hp: 140, dmg: 13, range: 720, cd: 1.5, speed: 128, t: 0.7, from: 'ahir', ranged: 1, mount: 1, cul: ['Moğol'], age: 2, art: { body: 'cav', tool: 'yay' } },
  sovalye:  { name: 'Şövalye', cost: { food: 90, gold: 90 }, hp: 290, dmg: 32, range: 26, cd: 1.1, speed: 104, t: 0.9, from: 'ahir', mount: 1, cul: ['Frank', 'Latin', 'İber'], age: 2, art: { body: 'cav', tool: 'kilic', hat: 'kask', armor: 3 } },
  katafrakt:{ name: 'Katafrakt', cost: { food: 100, gold: 80 }, hp: 330, dmg: 26, range: 34, cd: 1.2, speed: 92, t: 0.9, from: 'ahir', mount: 1, cul: ['Rum'], age: 2, art: { body: 'cav', tool: 'mizrak', hat: 'sorguc', armor: 3 } },
  deveci:   { name: 'Deve Süvarisi', cost: { food: 70, gold: 55 }, hp: 210, dmg: 22, range: 26, cd: 1.0, speed: 112, t: 0.7, from: 'ahir', mount: 1, camel: 1, cul: ['Arap', 'Fars', 'Afrika'], age: 2, art: { body: 'cav', tool: 'pala', camel: 1 } },
  samuray:  { name: 'Samuray', cost: { food: 60, gold: 45 }, hp: 170, dmg: 34, range: 24, cd: 0.9, speed: 62, t: 0.6, from: 'kisla', cul: ['Japon'], age: 2, art: { tool: 'katana', hat: 'kabuto', armor: 2 } },
  berserk:  { name: 'Berserker', cost: { food: 55, gold: 30 }, hp: 150, dmg: 38, range: 24, cd: 1.0, speed: 66, t: 0.55, from: 'kisla', cul: ['Viking'], age: 2, art: { tool: 'balta', hat: 'viking' } },
  jaguar:   { name: 'Jaguar Savaşçısı', cost: { food: 55, gold: 35 }, hp: 140, dmg: 32, range: 24, cd: 0.9, speed: 70, t: 0.55, from: 'kisla', cul: ['Aztek', 'İnka'], age: 2, art: { tool: 'gurz', hat: 'maya', armor: 1 } },
  druzina:  { name: 'Druzhina', cost: { food: 60, gold: 45 }, hp: 210, dmg: 24, range: 26, cd: 1.0, speed: 56, t: 0.6, from: 'kisla', cul: ['Slav'], age: 2, art: { tool: 'balta', hat: 'balkan', armor: 2 } },
  cokonu:   { name: 'Çu-ko-nu', cost: { wood: 45, gold: 40 }, hp: 90, dmg: 9, range: 620, cd: 0.7, speed: 50, t: 0.55, from: 'okcu', ranged: 1, bolt: 1, cul: ['Çin'], age: 2, art: { type: 'xbow', hat: 'uzakDogu' } },
  // Efsanevi diyarların yaratıkları ve şehir devletinin halkı (basılamaz)
  sahmeran: { name: 'Şahmeran', cost: {}, hp: 9000, dmg: 120, range: 46, cd: 1.3, speed: 58, t: 1, from: null, wild: 1, boss: 1, big: 1, splash: 60, myth: 'sahmeran', scale: 1.25, hurl: { k: 'venom', r: 560, cd: 4, dmg: 90, sp: 60 } },
  yilan:    { name: 'Yılan Askeri', cost: {}, hp: 280, dmg: 30, range: 30, cd: 0.9, speed: 72, t: 1, from: null, wild: 1, myth: 'naga' },
  kole:     { name: 'Köle Asker', cost: {}, hp: 140, dmg: 18, range: 34, cd: 1.0, speed: 54, t: 1, from: null, wild: 1, art: { tool: 'mizrak', type: 'spear' } },
  koleOk:   { name: 'Köle Okçu', cost: {}, hp: 90, dmg: 12, range: 800, cd: 1.9, speed: 52, t: 1, from: null, wild: 1, ranged: 1, art: { type: 'archer' } },
  tepegoz:  { name: 'Tepegöz', cost: {}, hp: 14000, dmg: 180, range: 56, cd: 2, speed: 50, t: 1, from: null, wild: 1, boss: 1, big: 1, splash: 70, myth: 'giant', scale: 2.3, hurl: { k: 'rock', r: 700, cd: 5, dmg: 140, sp: 50 } },
  dev:      { name: 'Dev', cost: {}, hp: 1100, dmg: 55, range: 36, cd: 1.5, speed: 56, t: 1, from: null, wild: 1, big: 1, splash: 30, myth: 'giant', scale: 1.5 },
  anka:     { name: 'Zümrüdüanka', cost: {}, hp: 8000, dmg: 100, range: 50, cd: 1.2, speed: 150, t: 1, from: null, wild: 1, boss: 1, big: 1, splash: 55, myth: 'anka', fly: 70, scale: 1.4, hurl: { k: 'fire', r: 500, cd: 3.5, dmg: 80, sp: 55 } },
  kartal:   { name: 'Dev Kartal', cost: {}, hp: 160, dmg: 20, range: 26, cd: 0.9, speed: 160, t: 1, from: null, wild: 1, myth: 'bird', fly: 38 },
  seytan:   { name: 'Şeytan', cost: {}, hp: 22000, dmg: 220, range: 60, cd: 1.6, speed: 64, t: 1, from: null, wild: 1, boss: 1, big: 1, splash: 80, myth: 'devil', scale: 1.9, hurl: { k: 'fire', r: 750, cd: 3, dmg: 160, sp: 80 } },
  iblis:    { name: 'İblis', cost: {}, hp: 520, dmg: 48, range: 34, cd: 1.0, speed: 74, t: 1, from: null, wild: 1, myth: 'devil' },
  cin:      { name: 'Cin', cost: {}, hp: 300, dmg: 26, range: 30, cd: 1.0, speed: 90, t: 1, from: null, wild: 1, myth: 'cin', fly: 26, hurl: { k: 'fire', r: 520, cd: 2.6, dmg: 40, sp: 30 } },
  halk:     { name: 'Şehirli', cost: {}, hp: 40, dmg: 0, range: 0, cd: 9, speed: 38, t: 1, from: null, wild: 1, citizen: 1 },
  // Göçebe kabilelerin halkı ve hayvanları
  kadin:    { name: 'Göçebe Kadın', cost: {}, hp: 40, dmg: 0, range: 0, cd: 9, speed: 38, t: 1, from: null, wild: 1, citizen: 1, myth: 'person' },
  cocuk:    { name: 'Göçebe Çocuk', cost: {}, hp: 25, dmg: 0, range: 0, cd: 9, speed: 40, t: 1, from: null, wild: 1, citizen: 1, myth: 'person', scale: 0.64 },
  yasli:    { name: 'Kabile Yaşlısı', cost: {}, hp: 30, dmg: 0, range: 0, cd: 9, speed: 34, t: 1, from: null, wild: 1, citizen: 1, myth: 'person' },
  suru:     { name: 'Sürü Hayvanı', cost: {}, hp: 30, dmg: 0, range: 0, cd: 9, speed: 36, t: 1, from: null, wild: 1, citizen: 1, myth: 'herd', animal: 1 },
  yuk:      { name: 'Yük Hayvanı', cost: {}, hp: 160, dmg: 0, range: 0, cd: 9, speed: 38, t: 1, from: null, wild: 1, citizen: 1, myth: 'pack', animal: 1, mount: 1 },
  // Vahşi hayvanlar (av: yiyecek verir; yırtıcılar yaklaşanlara saldırır)
  geyik: { name: 'Geyik', cost: {}, hp: 60, dmg: 0, range: 0, cd: 1.1, speed: 72, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'prey', meat: 120 },
  kurt: { name: 'Kurt', cost: {}, hp: 95, dmg: 11, range: 26, cd: 1.1, speed: 84, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'pred', meat: 40, aggro: 280 },
  ayi: { name: 'Ayı', cost: {}, hp: 340, dmg: 28, range: 26, cd: 1.1, speed: 62, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'pred', meat: 220, aggro: 200 },
  kutupAyisi: { name: 'Kutup Ayısı', cost: {}, hp: 420, dmg: 32, range: 26, cd: 1.1, speed: 64, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'pred', meat: 260, aggro: 240 },
  domuz: { name: 'Yaban Domuzu', cost: {}, hp: 130, dmg: 14, range: 26, cd: 1.1, speed: 70, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'def', meat: 100 },
  penguen: { name: 'Penguen', cost: {}, hp: 20, dmg: 0, range: 0, cd: 1.1, speed: 30, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'prey', meat: 30 },
  mamut: { name: 'Mamut', cost: {}, hp: 1600, dmg: 42, range: 26, cd: 1.1, speed: 46, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'def', meat: 700, big: 1, splash: 30 },
  aslan: { name: 'Aslan', cost: {}, hp: 270, dmg: 27, range: 26, cd: 1.1, speed: 90, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'pred', meat: 150, aggro: 300 },
  zurafa: { name: 'Zürafa', cost: {}, hp: 220, dmg: 0, range: 0, cd: 1.1, speed: 66, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'prey', meat: 220 },
  zebra: { name: 'Zebra', cost: {}, hp: 110, dmg: 0, range: 0, cd: 1.1, speed: 84, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'prey', meat: 130 },
  yabanFil: { name: 'Yaban Fili', cost: {}, hp: 1300, dmg: 48, range: 26, cd: 1.1, speed: 48, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'def', meat: 600, big: 1, splash: 30 },
  kaplan: { name: 'Kaplan', cost: {}, hp: 290, dmg: 30, range: 26, cd: 1.1, speed: 88, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'pred', meat: 150, aggro: 260 },
  maymun: { name: 'Maymun', cost: {}, hp: 30, dmg: 0, range: 0, cd: 1.1, speed: 70, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'prey', meat: 20 },
  timsah: { name: 'Timsah', cost: {}, hp: 320, dmg: 30, range: 26, cd: 1.1, speed: 40, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'pred', meat: 160, aggro: 180 },
  deve: { name: 'Yaban Devesi', cost: {}, hp: 170, dmg: 0, range: 0, cd: 1.1, speed: 64, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'prey', meat: 180 },
  akrep: { name: 'Dev Akrep', cost: {}, hp: 190, dmg: 22, range: 26, cd: 1.1, speed: 60, t: 1, from: null, wild: 1, myth: 'beast', animal: 1, beast: 'pred', meat: 40, aggro: 200 },
  // Yeni diyarlar ve korsanlar
  ejderha:  { name: 'Kızıl Ejderha', cost: {}, hp: 26000, dmg: 160, range: 60, cd: 1.4, speed: 120, t: 1, from: null, wild: 1, boss: 1, big: 1, splash: 70, myth: 'dragon', fly: 80, scale: 2.1, hurl: { k: 'fire', r: 820, cd: 3, dmg: 170, sp: 90 } },
  drake:    { name: 'Ejder Yavrusu', cost: {}, hp: 420, dmg: 30, range: 32, cd: 1.0, speed: 130, t: 1, from: null, wild: 1, myth: 'dragon', fly: 34, scale: 0.8, hurl: { k: 'fire', r: 480, cd: 3, dmg: 45, sp: 30 } },
  buzKral:  { name: 'Buz Devi Kralı', cost: {}, hp: 18000, dmg: 200, range: 60, cd: 1.8, speed: 52, t: 1, from: null, wild: 1, boss: 1, big: 1, splash: 70, myth: 'giant', scale: 2.4, tint: '#a9c8dc', hurl: { k: 'rock', r: 700, cd: 4.5, dmg: 150, sp: 50 } },
  buzDevi:  { name: 'Buz Devi', cost: {}, hp: 1200, dmg: 60, range: 38, cd: 1.5, speed: 54, t: 1, from: null, wild: 1, big: 1, splash: 30, myth: 'giant', scale: 1.6, tint: '#bcd6e6' },
  yeti:     { name: 'Yeti', cost: {}, hp: 600, dmg: 40, range: 30, cd: 1.1, speed: 70, t: 1, from: null, wild: 1, myth: 'yeti', scale: 1.15 },
  korsan:   { name: 'Korsan', cost: {}, hp: 170, dmg: 24, range: 24, cd: 0.9, speed: 62, t: 1, from: null, wild: 1, art: { tool: 'pala', hat: 'eskiya' } },
  korsanTufek: { name: 'Korsan Tüfekçi', cost: {}, hp: 110, dmg: 26, range: 650, cd: 2.6, speed: 56, t: 1, from: null, wild: 1, ranged: 1, bolt: 1, art: { type: 'xbow', hat: 'eskiya' } },
  reis:     { name: 'Korsan Reisi', cost: {}, hp: 3200, dmg: 60, range: 28, cd: 0.9, speed: 66, t: 1, from: null, wild: 1, boss: 1, art: { tool: 'pala', hat: 'kask', armor: 2 } }
};
// Çağlar: Göçebe → Köy → Kale → Barut → İmparatorluk (need: elde tutulan köy/şehir sayısı)
const AGES = [null,
  { name: 'Göçebe Çağı', icon: '⛺', desc: 'Çadırlar ve keçe otağlar' },
  { name: 'Köy Çağı', icon: '🛖', desc: 'Kütük evler, ahşap kuleler, çit sur; kervansaray, pazar, ibadethane', cost: { food: 500, wood: 400, gold: 150 }, t: 30 },
  { name: 'Kale Çağı', icon: '🏰', desc: 'Taş saraylar, burçlar, taş sur; mancınık, arbalet, demirci', cost: { food: 1200, wood: 800, gold: 600 }, t: 45 },
  { name: 'Barut Çağı', icon: '💥', desc: 'Toplar ve tophaneler; binalar daha sağlam', cost: { food: 2200, wood: 1200, gold: 1500 }, t: 60, need: 1 },
  { name: 'İmparatorluk Çağı', icon: '👑', desc: 'Altın kubbeler, Şahi topu; bütün askerlerin canı ve vuruşu %15 artar', cost: { food: 3500, wood: 2000, gold: 3000 }, t: 80, need: 3 }];
const AGE_MAX = AGES.length - 1;
// Kültüre göre kral unvanı ve adları
const KTITLE = { 'Türk': 'Sultan', 'Arap': 'Halife', 'Fars': 'Şah', 'Rum': 'İmparator', 'Frank': 'Kral', 'İber': 'Kral', 'Slav': 'Knez', 'Moğol': 'Han', 'Çin': 'İmparator', 'Hint': 'Raca', 'Japon': 'Şogun', 'Afrika': 'Mansa', 'Aztek': 'Tlatoani', 'İnka': 'Sapa İnka', 'Viking': 'Jarl', 'Latin': 'Dük' };
const KNAMES = { 'Türk': ['Alp Arslan', 'Osman', 'Orhan', 'Tuğrul', 'Kılıç Arslan', 'Mete', 'Bumin'], 'Arap': ['Harun', 'Mansur', 'Velid', 'Ömer'], 'Fars': ['Abbas', 'İsmail', 'Kubad', 'Nadir'], 'Rum': ['Basil', 'Aleksios', 'Konstantin', 'İoannis'], 'Frank': ['Şarl', 'Lui', 'Filip', 'Pepin'], 'İber': ['Fernando', 'Alfonso', 'Sancho'], 'Slav': ['Vladimir', 'Yaroslav', 'Dimitri', 'Boris'], 'Moğol': ['Temuçin', 'Ögeday', 'Kubilay', 'Batu'], 'Çin': ['Taizong', 'Yongle', 'Kangxi'], 'Hint': ['Aşoka', 'Raçendra', 'Prithviraj'], 'Japon': ['Nobunaga', 'Hideyoşi', 'Tokugava'], 'Afrika': ['Musa', 'Sundiata', 'Sonni Ali'], 'Aztek': ['Montezuma', 'İtzkoatl', 'Ahuitzotl'], 'İnka': ['Paçakuti', 'Tupak', 'Huayna'], 'Viking': ['Ragnar', 'Harald', 'Olaf', 'Knut'], 'Latin': ['Enrico', 'Lorenzo', 'Cosimo'] };
const KCROWN = { 'Türk': 'kavukSorguc', 'Arap': 'kavuk', 'Fars': 'tacSivri', 'Moğol': 'tacSivri', 'Japon': 'migferAltin', 'Çin': 'tacMucevher', 'Hint': 'tacMucevher' };
const RBT = {
  merkez:  { name: 'Merkez', cost: { wood: 400, gold: 200 }, hp: 2600, w: 140, h: 96, pop: 500, drop: ['wood', 'gold', 'food'], trains: ['koylu', 'elci', 'kral'], bt: 40, shoot: 450 },
  ev:      { name: 'Ev', cost: { wood: 30 }, hp: 400, w: 58, h: 44, pop: 150, bt: 5 },
  kisla:   { name: 'Kışla', cost: { wood: 150 }, hp: 1400, w: 112, h: 80, pop: 100, trains: ['inf', 'spear', 'pike', 'axe', 'guard', 'samuray', 'berserk', 'jaguar', 'druzina'], bt: 12 },
  okcu:    { name: 'Okçu Talimhanesi', cost: { wood: 150 }, hp: 1200, w: 104, h: 76, pop: 100, trains: ['archer', 'xbow', 'cokonu'], bt: 12 },
  ahir:    { name: 'Ahır', cost: { wood: 175 }, hp: 1200, w: 112, h: 80, pop: 100, trains: ['cav', 'fil', 'atliOkcu', 'sovalye', 'katafrakt', 'deveci'], bt: 12 },
  tophane: { name: 'Tophane', cost: { wood: 200, gold: 100 }, hp: 1500, w: 112, h: 80, pop: 100, trains: ['catapult', 'cannon', 'sahi'], bt: 16, age: 3 },
  oduncu:  { name: 'Kereste Deposu', cost: { wood: 80 }, hp: 600, w: 70, h: 50, drop: ['wood'], bt: 7 },
  madenci: { name: 'Maden Deposu', cost: { wood: 80 }, hp: 600, w: 70, h: 50, drop: ['gold'], bt: 7 },
  iskele:  { name: 'Balıkçı İskelesi', cost: { wood: 100 }, hp: 600, w: 80, h: 50, drop: ['food'], bt: 7 },
  tersane: { name: 'Tersane', cost: { wood: 200 }, hp: 1500, w: 120, h: 70, pop: 100, trains: ['gemi'], bt: 14 },
  tarla:   { name: 'Tarla', cost: { wood: 60 }, hp: 250, w: 92, h: 62, farm: 1, walk: 1, work: 'food', bt: 5 },
  degirmen:{ name: 'Altın Değirmeni', cost: { wood: 120 }, hp: 700, w: 76, h: 54, work: 'gold', drop: ['gold'], bt: 8 },
  kkule:   { name: 'Kamp Kulesi', cost: { wood: 0 }, hp: 700, w: 30, h: 26, bt: 1, hidden: 1 },
  yilanSaray: { name: 'Şahmeran Sarayı', cost: {}, hp: 9000, w: 250, h: 150, myth: 1, lair: 1, spawn: 1 },
  yuva:    { name: 'Yılan Yuvası', cost: {}, hp: 1600, w: 76, h: 44, myth: 1, spawn: 1 },
  magara:  { name: 'Tepegöz Mağarası', cost: {}, hp: 9000, w: 250, h: 150, myth: 1, lair: 1, spawn: 1 },
  ankaYuva:{ name: 'Zümrüdüanka Yuvası', cost: {}, hp: 8000, w: 130, h: 110, myth: 1, lair: 1, spawn: 1 },
  seytanKale: { name: 'Şeytan Kalesi', cost: {}, hp: 16000, w: 280, h: 170, myth: 1, lair: 1, spawn: 1 },
  atesKuyu:{ name: 'Ateş Kuyusu', cost: {}, hp: 2500, w: 80, h: 50, myth: 1, spawn: 1 },
  ejderIn: { name: 'Ejderha İni', cost: {}, hp: 18000, w: 280, h: 170, myth: 1, lair: 1, spawn: 1 },
  buzKale: { name: 'Buz Kalesi', cost: {}, hp: 15000, w: 260, h: 160, myth: 1, lair: 1, spawn: 1 },
  korsanKale: { name: 'Korsan Kalesi', cost: {}, hp: 6000, w: 220, h: 120, myth: 1, lair: 1, spawn: 1 },
  korsanEv: { name: 'Korsan Kulübesi', cost: {}, hp: 1500, w: 70, h: 50, myth: 1, spawn: 1 },
  kule:    { name: 'Gözcü Kulesi', cost: { wood: 120, gold: 40 }, hp: 900, w: 40, h: 40, shoot: 560, bt: 10, age: 2 }
};
// Efsanevi diyarlar: kendi topraklarına girenlere saldırırlar, ölen yaratıklar yuvadan yeniden çıkar
const REALMS = [
  { id: 'sahmeran', name: 'Şahmeran Krallığı', icon: '🐍', color: '#2f7d4a', lair: 'yilanSaray', R: 2000, nests: 4, regen: 7, army: [['sahmeran', 1], ['yilan', 70], ['kole', 50], ['koleOk', 30]], deco: [['statue', 10], ['egg', 16], ['puddle', 14]] },
  { id: 'tepegoz', name: 'Tepegöz Yurdu', icon: '👁', color: '#8a5a32', lair: 'magara', R: 1700, regen: 25, army: [['tepegoz', 1], ['dev', 14]], deco: [['bone', 18], ['rock', 22], ['sheep', 16]] },
  { id: 'anka', name: 'Zümrüdüanka Yuvası', icon: '🦅', color: '#16a085', lair: 'ankaYuva', R: 1800, regen: 12, army: [['anka', 1], ['kartal', 30]], deco: [['spire', 12], ['feather', 20], ['rock', 10]] },
  { id: 'seytan', name: 'Şeytan Yerleşkesi', icon: '😈', color: '#8e1b12', lair: 'seytanKale', R: 2400, nests: 3, nest: 'atesKuyu', regen: 5, far: 1, army: [['seytan', 1], ['iblis', 90], ['cin', 40]], deco: [['lava', 14], ['spike', 20], ['bone', 12], ['fire', 14]] }
];
// Göçebe kabileler: kendi ırkı, kılığı, çadırı, sürüsü ve savaşçıları olan, kıtada dolaşan obalar
const SKIN = ['#f6ecd4', '#ecd5b0', '#d6ab7c', '#a8784e', '#6e4a2e'];
const TRIBES = [
  { id: 'turkmen', name: 'Türkmen Obası', icon: '⛺', color: '#9c5b2a', skin: [0, 1, 1, 2], hat: 'turkmen', robe: ['#b03a2e', '#2e6f9e', '#7d3c98', '#3f7f4f'], scarf: ['#c0281e', '#f4efe2', '#e8b923'], tent: 'yurt', herd: 'koyun', pack: 0, war: [['cav', 5], ['archer', 4], ['spear', 3]] },
  { id: 'bedevi', name: 'Bedevi Kabilesi', icon: '🐪', color: '#b8892e', skin: [1, 2, 2, 3], hat: 'keffiyeh', robe: ['#f4f0e6', '#3a3a3a', '#8b5a2b'], scarf: ['#1a1a1a', '#3a3a3a', '#7a1717'], tent: 'tent', dark: 1, herd: 'keci', pack: 1, war: [['deveci', 6], ['archer', 3], ['spear', 3]] },
  { id: 'tuareg', name: 'Tuareg Kervanı', icon: '🐫', color: '#2a4f8a', skin: [2, 3, 3, 4], hat: 'sahra', robe: ['#2a4f8a', '#1c3a6a', '#e6d9b5'], scarf: ['#2a4f8a', '#e8b923', '#1c3a6a'], tent: 'tent', herd: 'keci', pack: 1, war: [['deveci', 5], ['spear', 4], ['archer', 3]] },
  { id: 'mogol', name: 'Moğol Aşireti', icon: '🏹', color: '#5a6b3a', skin: [1, 1, 2], hat: 'mogolKece', robe: ['#7a5233', '#2e6f9e', '#a32222'], scarf: ['#e8b923', '#2e6f9e', '#a32222'], tent: 'yurt', herd: 'koyun', pack: 0, war: [['atliOkcu', 8], ['spear', 3]] },
  { id: 'maasai', name: 'Maasai Göçerleri', icon: '🛡', color: '#b8382c', skin: [4, 4, 3], hat: 'yok', robe: ['#b8382c', '#c0281e', '#2e6f9e'], scarf: ['#e8b923', '#2e9e8f', '#c0281e'], tent: 'hut', braid: 1, herd: 'inek', pack: -1, war: [['spear', 8], ['inf', 4]] },
  { id: 'kizilderili', name: 'Kızılderili Kabilesi', icon: '🪶', color: '#a0522d', skin: [2, 3, 3], hat: 'kizilderili', robe: ['#c9a877', '#a0522d', '#b5935e'], scarf: ['#2a1a10', '#2a1a10', '#c0281e'], tent: 'tipi', braid: 1, herd: 'inek', pack: 0, war: [['archer', 6], ['cav', 3], ['spear', 3]] },
  { id: 'cingene', name: 'Çingene Kervanı', icon: '🎻', color: '#c0281e', skin: [1, 2, 2], hat: 'cingene', robe: ['#c0281e', '#e8b923', '#2e7d4a', '#6a4c93'], scarf: ['#c0281e', '#e8b923', '#2e9e8f'], tent: 'tent', cart: 1, herd: 'keci', pack: 0, war: [['inf', 5], ['spear', 3], ['archer', 2]] },
  { id: 'kazak', name: 'Kazak Ordası', icon: '🐎', color: '#2e7d6a', skin: [0, 0, 1], hat: 'kirgiz', robe: ['#2e7d6a', '#7a1717', '#2a4f8a'], scarf: ['#f4efe2', '#c0281e', '#e8b923'], tent: 'yurt', herd: 'koyun', pack: 0, war: [['cav', 7], ['archer', 3]] },
  { id: 'sami', name: 'Kuzey Ren Göçerleri', icon: '🦌', color: '#2f5d9e', skin: [0, 0, 0, 1], hat: 'balikci', robe: ['#2f5d9e', '#c0281e', '#e8b923'], scarf: ['#c0281e', '#2f5d9e'], tent: 'tipi', herd: 'koyun', pack: 0, war: [['spear', 5], ['archer', 4]] }
];
// Yeni adanın diyarları (iklime bağlı)
REALMS.push(
  { id: 'ejderha', name: 'Ejderha Dağı', icon: '🐉', color: '#a8281e', lair: 'ejderIn', R: 2200, bio: 6, regen: 9, army: [['ejderha', 1], ['drake', 36]], deco: [['lava', 16], ['bone', 20], ['gold', 10], ['rock', 18], ['fire', 8]] },
  { id: 'buz', name: 'Buz Devleri Diyarı', icon: '❄', color: '#4a7fa8', lair: 'buzKale', R: 2000, bio: 1, regen: 12, army: [['buzKral', 1], ['buzDevi', 12], ['yeti', 28]], deco: [['icicle', 30], ['rock', 14], ['bone', 10]] }
);
// Vahşi hayvan sürüleri: [tür, yaşadığı iklimler ('d' çöl), en az, en çok, sıklık]
const BEASTS = [
  ['geyik', [0, 2], 3, 6, 10], ['kurt', [0, 2, 1], 3, 6, 6], ['ayi', [0, 2], 1, 2, 4], ['domuz', [0], 2, 4, 5],
  ['kutupAyisi', [1], 1, 2, 5], ['penguen', [1], 6, 12, 6], ['mamut', [1, 2], 2, 4, 4],
  ['aslan', [4], 2, 4, 6], ['zurafa', [4], 2, 4, 5], ['zebra', [4], 4, 8, 7], ['yabanFil', [4, 3], 2, 4, 4],
  ['kaplan', [3], 1, 2, 5], ['maymun', [3], 4, 8, 7], ['timsah', [5], 2, 4, 8], ['deve', ['d'], 2, 5, 6], ['akrep', ['d'], 2, 4, 5]
];
const PIRATES = ['Kara Bayrak Korsanları', 'Kızıl Pala Korsanları', 'Kemik Koy Korsanları', 'Fırtına Korsanları', 'Altın Diş Korsanları', 'Yılan Koy Korsanları'];
const RWALL = { sur: { name: 'Ahşap Sur', cost: { wood: 4 }, hp: 12, lvl: 2 }, tsur: { name: 'Taş Sur', cost: { wood: 2, gold: 6 }, hp: 30, lvl: 3, age: 3 } };
const RRES = { tree: 'wood', gold: 'gold', fish: 'food', farm: 'food', berry: 'food' };
const RRATE = { wood: 5, gold: 4.5, food: 5 };
const CARRY = 30;
const INCOME = 6; // her merkez saniyede her kaynaktan bu kadar verir
const RICON = { wood: '🪵', food: '🍖', gold: '💰' };
const MAXPOP = 10000;
let FC = 64; // sis hücresi (dünya birimi); dev dünyada 128
const SIGHT = { koylu: 260, elci: 900, cav: 420, gocer: 420, gemi: 560 };
const DECK = 24; // bir gemide en çok 24 kişi (3 sıra × 8)
const BSIGHT = { merkez: 650, kule: 750 };
const civil = u => u.type === 'elci' || u.type === 'gocer' || u.type === 'kervan' || u.type === 'coban';
const RANGED_T = u => !!RUT[u.type].ranged;
const MOUNT = u => !!RUT[u.type].mount || u.type === 'cav' || u.type === 'elci';
const landOnly = e => !e.naval && !e.aboard; // yakın dövüşçü denizdeki hedefe yürüyemez

const RTS = {
  active: false, cv: null, ctx: null, W: 0, H: 0, dpr: 1, cam: { x: 0, y: 0, z: 1 },

  /* ================== KURULUM ================== */
  init(cv) {
    this.cv = cv; this.ctx = cv.getContext('2d');
    window.addEventListener('resize', () => { if (this.active) { this.resize(); this.clampCam(); } });
    this.bindInput();
  },
  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = this.cv.clientWidth * this.dpr; this.H = this.cv.clientHeight * this.dpr;
    this.cv.width = this.W; this.cv.height = this.H;
  },
  start(o) {
    this.kita = (o.size || 'kita') === 'kita';
    const size = { kita: [KITA_MASK.w * 120, KITA_MASK.h * 120], orta: [5200, 3600], buyuk: [7200, 5000], dev: [9600, 6600] }[o.size || 'kita'];
    this.MW = size[0]; this.MH = size[1];
    this.fogOn = o.fog !== false; FC = this.kita ? 128 : 64; this.homePick = o.home || null;
    if (this.kita) this.loadTerrain();
    this.pathCache = new Map(); this.pathT = 0;
    this.t = 0; this.units = []; this.blds = []; this.res = []; this.proj = []; this.corpses = []; this.walls = []; this.fx = []; this.groups = []; this.camps = []; this.war = new Set(); this.realms = [];
    this.sel = []; this.selB = null; this.tool = null; this.boxMode = false; this.amove = false; this.rallyMode = false;
    this.nid = 1; this.over = false; this.speed = 1; this.allExp = false; this.migrateB = null; this.terrCv = null; this.walkWarn = 0;
    // Oyuncular
    if (!this.kita) { o.enemies = Math.min(o.enemies, 6); o.allies = Math.min(o.allies, 3); }
    if (o.enemies + o.allies > 99) o.enemies = 99 - o.allies;
    const nat = NATIONS.slice().sort(() => Math.random() - 0.5);
    // Liste yetmezse yeni devlet adları üret
    const ROOT = ['Ak', 'Kara', 'Gök', 'Demir', 'Altın', 'Kızıl', 'Boz', 'Yeşil', 'Gün', 'Ay', 'Yıldız', 'Tuna', 'Ural', 'Toros', 'Kafkas', 'Aral', 'Hazar', 'Ege', 'Mora', 'Sina', 'Kartal', 'Aslan', 'Kurt', 'Şahin', 'Bozkır', 'Deniz', 'Orman', 'Kaya', 'Irmak', 'Göl', 'Dağ', 'Ova', 'Tepe', 'Kum', 'Buz', 'Ateş', 'Rüzgâr', 'Bulut', 'Şimşek', 'Çınar'];
    const KIND = ['Beyliği', 'Hanlığı', 'Krallığı', 'Prensliği', 'Sultanlığı', 'Cumhuriyeti', 'Dükalığı', 'Kağanlığı', 'İmparatorluğu', 'Emirliği'];
    const used = new Set(nat.map(n => n.name).concat([o.name])), CUL = Object.keys(CULTURE_HAT);
    while (nat.length < o.enemies + o.allies) { const nm = pick(ROOT) + ' ' + pick(KIND); if (used.has(nm)) continue; used.add(nm); nat.push({ id: 'g' + nat.length, name: nm, color: '#888888', culture: pick(CUL) }); }
    const pf = o.profile;
    this.players = [Object.assign({ id: 0, name: o.name || 'Sen', team: 0, color: o.color || '#c0392b', ai: false, hat: CULTURE_HAT[o.culture] || 'fes', culture: o.culture || 'Türk' }, pf ? { hat: pf.hat || CULTURE_HAT[o.culture] || 'fes', religion: pf.religion, flag: pf.flag, skin: pf.skin, kingName: (KTITLE[o.culture] || 'Kral') + ' ' + pf.ruler, kingOutfit: { helmet: pf.crown, robe: pf.robe, beard: pf.beard, cape: pf.cape } } : {})];
    const pick2 = (i) => (o.nations && o.nations[i]) ? NATIONS.find(n => n.id === o.nations[i]) : nat[i];
    for (let i = 0; i < o.allies; i++) { const n = pick2(i); this.players.push({ id: this.players.length, name: n.name, team: 0, color: n.color, ai: true, hat: CULTURE_HAT[n.culture] || 'fes', nat: n.id, culture: n.culture || 'Türk', kingName: n.ruler }); }
    for (let i = 0; i < o.enemies; i++) { const n = pick2(o.allies + i); this.players.push({ id: this.players.length, name: n.name, team: 1 + i, color: n.color, ai: true, hat: CULTURE_HAT[n.culture] || 'fes', nat: n.id, culture: n.culture || 'Türk', kingName: n.ruler }); }
    for (const p of this.players) Object.assign(p, { wood: o.start || 300, food: o.start || 300, gold: (o.start || 300) * 0.6, pop: 0, cap: 0, age: 1, kingU: null, alive: true, aiT: rand(0, 2), wave: 18, attackT: 420 + rand(0, 120) });
    // Rengi benzer olanları ayır
    const many = this.players.length > 10;
    this.players.forEach((p, i) => {
      if (i && many) { const h = (i * 137.508 + 20) % 360, l = 0.36 + (i % 3) * 0.08, a = 0.62 * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; p.color = '#' + f(0) + f(8) + f(4); }
      else if (i && this.players.slice(0, i).some(q => this.colorDist(q.color, p.color) < 90)) p.color = ['#2f5d9e', '#2e8b57', '#6a4c93', '#d4ac0d', '#3d3d3d', '#16a085', '#a0522d'][i % 7];
      // Çok devlet varsa her yapay zekâ küçük kalır (oyun akıcı olsun)
      p.aiCap = clamp(Math.floor(3000 / this.players.length), 50, 900); // dünya zaten kalabalık (devletler, köyler, diyarlar): rakip göçebeler en çok 900 kişi
      if (this.players.length > 20 && Math.random() < 0.8) p.navy = false;
    });
    Art.flagColor = this.players[0].color;
    this.genMap();
    // Her milletin kendine has kralı merkezinin önünde başlar
    for (const p of this.players) { const hq = this.blds.find(b => b.p === p.id && b.type === 'merkez'); if (hq) this.spawnUnit(p.id, 'kral', hq.x + 50, hq.y + hq.h / 2 + 40); }
    // Efsanevi diyarlar ve şehir devleti (kıta haritasında)
    if (this.kita) this.spawnRealms();
    document.getElementById('rts').classList.add('show');
    document.getElementById('rts-ui').classList.add('show');
    this.resize();
    const me = this.players[0], hq = this.blds.find(b => b.p === 0);
    this.cam.z = this.H / 900; this.cam.x = hq.x; this.cam.y = hq.y + 60; this.clampCam();
    // Kıta haritası: önce bütün dünya, sonra yavaşça kendi şehrine yaklaş
    if (this.kita) { const z1 = this.cam.z; this.cam.z = this.minZ(); this.cam.x = this.MW / 2; this.cam.y = this.MH / 2; this.clampCam(); this.camAnim = { t: -0.9, d: 3.6, x0: this.cam.x, y0: this.cam.y, z0: this.cam.z, x1: hq.x, y1: hq.y + 60, z1 }; }
    this.active = true;
    this.buildGround();
    this.initFog(); this.updFog();
    this.panel(); this.hud();
    toast('⚔️ Köylülerini seç; ağaç, altın ya da balığa dokun. Bina kurmak için alttaki İnşa menüsü.');
      setTimeout(() => toast(this.kita ? '🗺 İki parmakla uzaklaşıp bütün dünyayı gör; kendi bölgene yaklaşınca adamların yürür.' : '🗺 İki parmakla yakınlaş/uzaklaş.'), 2500);
    if (this.fogOn) setTimeout(() => toast('🌫 Harita her yerde görünür ama düşmanı sadece askerlerinin gördüğü yerde görürsün. Merkezden 📜 Elçi basıp keşfe gönder.'), 6000);
    if (this.kita) setTimeout(() => toast('🕊 Komşu devletler sen saldırmadıkça sana saldırmaz. 🐍 Kıtada efsanevi diyarlar ve güçlü bir şehir devleti var: diyarlara girersen yaratıklar saldırır.'), 10000);
    SFX.horn();
  },
  colorDist(a, b) { const r = h => [0, 2, 4].map(i => parseInt(h.replace('#', '').slice(i, i + 2), 16)); const x = r(a), y = r(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); },
  id() { return this.nid++; },
  enemyOf(a, b) { return this.players[a].team !== this.players[b].team; },
  // Savaş hâli: yapay zekâ devletleri birbiriyle savaşır; sana (ve müttefiklerine), diyarlara ve şehir devletine ancak biri saldırınca savaş açılır
  wkey(a, b) { return a < b ? a * 1000 + b : b * 1000 + a; },
  hostile(a, b) {
    const A = this.players[a], B = this.players[b];
    if (A.team === B.team) return false;
    if (A.outlaw || B.outlaw) return !A.fauna && !B.fauna;
    if (A.team !== 0 && B.team !== 0 && !A.wild && !B.wild) return true;
    return this.war.has(this.wkey(A.team, B.team));
  },
  provoke(a, b) {
    const A = this.players[a], B = this.players[b];
    if (!A || !B || A.fauna || B.fauna || A.team === B.team || this.hostile(a, b)) return;
    this.war.add(this.wkey(A.team, B.team));
    if (B.ai && !B.wild) B.attackT = Math.min(B.attackT, 20);
    if (B.city) B.sortieT = Math.min(B.sortieT === undefined ? 30 : B.sortieT, 30);
    if (B.tribe) B.foe = a; if (A.tribe) A.foe = b;
    if (A.team === 0 && B.tribe) toast(`${B.icon} ${B.name} saldırıya uğradı: savaşçıları silaha sarıldı!`, 'bad');
    else if (A.team === 0) toast(B.wild && !B.city && !B.state ? `${B.icon} ${B.name} yaratıkları öfkelendi!` : `⚔️ ${B.name} ile savaş başladı! Artık o da sana saldıracak.`, 'bad');
    else if (B.team === 0 && A.tribe) toast(`${A.icon} ${A.name} sana karşı savaşa girdi!`, 'bad');
    else if (B.team === 0) toast(A.wild && !A.city ? `${A.icon} ${A.name} topraklarına girdin: yaratıklar saldırıyor!` : `⚔️ ${A.name} sana savaş açtı!`, 'bad');
    if (A.team === 0 || B.team === 0) SFX.horn();
  },

  /* ================== HARİTA ================== */
  genMap() {
    if (this.kita) return this.genKita();
    const W = this.MW, H = this.MH, n = this.players.length;
    this.waters = [];
    // Ortada büyük göl, bir kenarda deniz
    this.waters.push({ x: W / 2, y: H / 2, rx: W * 0.07, ry: H * 0.08 });
    this.waters.push({ x: W / 2, y: H + H * 0.06, rx: W * 0.6, ry: H * 0.13 });
    // Üsler bir çember üstünde
    const bases = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + Math.PI * 2 * i / n + (n === 2 ? Math.PI / 2 : 0);
      bases.push([W / 2 + Math.cos(a) * W * 0.37, H / 2 + Math.sin(a) * H * 0.33]);
    }
    // Takım arkadaşlarını yan yana koy
    const order = this.players.slice().sort((a, b) => a.team - b.team);
    order.forEach((p, i) => { p.base = bases[i]; });
    for (const p of this.players) {
      const [bx, by] = p.base;
      const hq = this.addBld(p.id, 'merkez', bx, by, true);
      hq.rally = { x: bx, y: by + 110 };
      this.addBld(p.id, 'ev', bx - 130, by - 40, true); this.addBld(p.id, 'ev', bx + 130, by - 40, true);
      for (let k = 0; k < 6; k++) this.spawnUnit(p.id, 'koylu', bx + rand(-70, 70), by + 80 + rand(0, 30));
      for (let k = 0; k < 4; k++) this.spawnUnit(p.id, 'inf', bx + rand(-90, 90), by + 130 + rand(0, 20));
      this.bushes(bx - 260, by + 220, 7);
      // Yakın kaynaklar: orman, altın, gölet ve balık
      const ang = Math.atan2(H / 2 - by, W / 2 - bx);
      this.forest(bx + Math.cos(ang + 1.6) * 420, by + Math.sin(ang + 1.6) * 330, 260, 70);
      this.forest(bx + Math.cos(ang - 1.8) * 480, by + Math.sin(ang - 1.8) * 360, 200, 45);
      for (let k = 0; k < 2; k++) this.addRes('gold', bx + Math.cos(ang - 0.6 + k * 1.2) * 330, by + Math.sin(ang - 0.6 + k * 1.2) * 260, 12000);
      const px = bx + Math.cos(ang + 3.4) * 420, py = by + Math.sin(ang + 3.4) * 320;
      this.waters.push({ x: px, y: py, rx: 130, ry: 80 });
      for (let k = 0; k < 3; k++) this.addRes('fish', px + rand(-70, 70), py + rand(-35, 35), 4000);
    }
    // Dağınık ormanlar ve madenler
    for (let i = 0; i < 40 * (W * H) / (7200 * 5000); i++) this.forest(rand(200, W - 200), rand(200, H - 300), rand(160, 380), randi(50, 140));
    for (let i = 0; i < 22 * (W * H) / (7200 * 5000); i++) this.addRes('gold', rand(300, W - 300), rand(300, H - 400), 15000);
    for (const w of this.waters.slice(0, 2)) for (let i = 0; i < 18; i++) { const a = rand(0, 7), r = rand(0.55, 0.9); this.addRes('fish', w.x + Math.cos(a) * w.rx * r, w.y + Math.sin(a) * w.ry * r, 5000); }
    // Üslerin dibindeki ağaç ve madenleri temizle
    this.res = this.res.filter(r => r.kind === 'fish' ? this.inWater(r.x, r.y) : !this.inWater(r.x, r.y, 20) && !this.players.some(p => Math.hypot(r.x - p.base[0], r.y - p.base[1]) < 230));
    this.rebuildResGrid();
  },
  /* ---------- Kıta haritası (resimden) ---------- */
  loadTerrain() {
    if (!this.T) {
      const M = KITA_MASK, T = new Uint8Array(M.w * M.h); let i = 0;
      for (let k = 0; k < M.rle.length; k += 3) { const v = +M.rle[k], n = parseInt(M.rle.substr(k + 1, 2), 36); T.fill(v, i, i + n); i += n; }
      this.T = T; this.TW = M.w; this.TH = M.h;
      // İklim katmanı: 0 ılıman, 1 kar, 2 tayga, 3 tropik, 4 savan, 5 bataklık, 6 volkanik, 7 dünyanın dışı
      const BI = new Uint8Array(M.w * M.h);
      if (M.bio) { let j = 0; for (let k = 0; k < M.bio.length; k += 3) { const n = parseInt(M.bio.substr(k + 1, 2), 36); BI.fill(+M.bio[k], j, j + n); j += n; } }
      this.BI = BI;
      const W = M.w, H = M.h, N = W * H;
      // Göller: geniş su parçaları nehir sayılmaz, gemisiz geçilmez
      for (let pass = 0; pass < 2; pass++) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const j = y * W + x; if (T[j] !== 6) continue; let n = 0, l = 0;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) { const v = T[j + a * W + b]; if (v >= 4) n++; if (v === 5 || v === 4) l++; }
        if (n >= 7 || (pass && l >= 3 && n >= 5)) T[j] = 5;
      }
      // Dev ormanlar: çayırlarda büyük ağaçlık alanlar (her oyunda aynı)
      const rng = seeded(90210);
      for (let k = 0, tries = 0; k < 110 && tries < 20000; tries++) {
        const cx = (rng() * W) | 0, cy = (rng() * H) | 0; if (T[cy * W + cx] !== 0) continue; k++;
        const r = 4 + rng() * 9, ph = rng() * 6;
        for (let y = Math.max(0, cy - 14); y < Math.min(H, cy + 15); y++) for (let x = Math.max(0, cx - 14); x < Math.min(W, cx + 15); x++) {
          const a = Math.atan2(y - cy, x - cx), rr = r * (0.75 + 0.18 * Math.sin(a * 3 + ph) + 0.1 * Math.sin(a * 5 + ph * 2));
          if (Math.hypot(x - cx, y - cy) < rr && T[y * W + x] === 0) T[y * W + x] = 1;
        }
      }
      // Sarp dağlar: dağın iç kısmı (kenardan en az 2 hücre) geçilmez; aralarda doğal geçitler kalır
      const dd = new Uint8Array(N).fill(99), qq = new Int32Array(N); let qh = 0, qt = 0;
      for (let j = 0; j < N; j++) if (T[j] !== 2) { dd[j] = 0; qq[qt++] = j; }
      while (qh < qt) { const j = qq[qh++], x = j % W; for (const m of [x > 0 ? j - 1 : -1, x < W - 1 ? j + 1 : -1, j - W, j + W]) if (m >= 0 && m < N && dd[m] > dd[j] + 1) { dd[m] = dd[j] + 1; qq[qt++] = m; } }
      const hh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
      const vn = (x, y) => { const g = 9, X = x / g, Y = y / g, i = Math.floor(X), j = Math.floor(Y), fx = X - i, fy = Y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return lerp(lerp(hh(i, j), hh(i + 1, j), sx), lerp(hh(i, j + 1), hh(i + 1, j + 1), sx), sy); };
      const HI = new Uint8Array(N);
      // Şimdilik kapalı: askerler dağlarda sıkışıyordu (açmak için STEEP = true)
      const STEEP = false;
      if (STEEP) for (let j = 0; j < N; j++) if (T[j] === 2 && dd[j] >= 2 && vn(j % W, (j / W) | 0) > 0.3) HI[j] = 1;
      this.HI = HI;
      // Yol bulma için kaba ızgara (2x2 ince hücre): yarısından azı yürünürse geçilmez
      const PW = M.w >> 1, PH = M.h >> 1, PT = new Uint8Array(PW * PH);
      for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
        const id = [2 * y * M.w + 2 * x, 2 * y * M.w + 2 * x + 1, (2 * y + 1) * M.w + 2 * x, (2 * y + 1) * M.w + 2 * x + 1];
        const walk = id.filter(i => (T[i] < 4 || T[i] === 6) && !HI[i]).map(i => T[i]); PT[y * PW + x] = walk.length < 2 ? 4 : walk.filter(v => v >= 5).length >= 2 ? 5 : walk.find(v => v < 4) ?? 0;
      }
      // Boğaz köprüsü: suyun üstünde yürünen hücreler (gemiler altından geçer)
      this.BR = new Uint8Array(N);
      if (M.strait) { const [sx0, sx1, , , by0, by1] = M.strait; for (let y = by0; y < by1; y++) for (let x = sx0 - 1; x < sx1 + 1; x++) this.BR[y * W + x] = 1; for (let y = by0 >> 1; y <= (by1 - 1) >> 1; y++) for (let x = (sx0 - 1) >> 1; x <= sx1 >> 1; x++) if (PT[y * PW + x] === 4) PT[y * PW + x] = 0; }
      this.PT = PT; this.PTW = PW; this.PTH = PH;
      // Deniz ızgarası (gemiler için): 2x2 ince hücrenin en az 3'ü deniz ya da sığ su
      const NT = new Uint8Array(PW * PH);
      for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
        let n = 0; for (const v of [T[2 * y * M.w + 2 * x], T[2 * y * M.w + 2 * x + 1], T[(2 * y + 1) * M.w + 2 * x], T[(2 * y + 1) * M.w + 2 * x + 1]]) if (v === 4 || v === 5) n++;
        NT[y * PW + x] = n >= 3 && BI[2 * y * M.w + 2 * x] !== 7 ? 0 : 4; // dünyanın kenarından öteye gemi de gidemez
      }
      this.NT = NT;
      // Bileşenler: yürüyerek ulaşılan kara parçaları, gemiyle ulaşılan sular, göller
      let csz; [this.comp, this.mainComp, csz] = this.components(PW, PH, i => PT[i] !== 4);
      // Büyük kara parçaları (eski kıta ve yeni ada): üsler, diyarlar ve obalar bunlarda kurulur
      this.bigComps = new Set(); csz.forEach((n, i) => { if (n > 12000) this.bigComps.add(i); });
      [this.ncomp] = this.components(PW, PH, i => NT[i] === 0);
      [this.wcomp, this.ocean] = this.components(M.w, M.h, i => T[i] >= 4);
    }
    this.tc = this.MW / this.TW; this.ptc = this.MW / this.PTW;
    if (!this.geo) this.geo = this.buildGeo();
    this.chunks = new Map(); this.frame = 0;
  },
  components(W, H, open) {
    const comp = new Int32Array(W * H).fill(-1), q = new Int32Array(W * H), sizes = []; let best = -1, bestN = 0, id = 0;
    for (let s0 = 0; s0 < W * H; s0++) {
      if (comp[s0] >= 0 || !open(s0)) continue;
      let qh = 0, qt = 0; q[qt++] = s0; comp[s0] = id;
      while (qh < qt) {
        const c = q[qh++], cx = c % W;
        if (cx > 0 && comp[c - 1] < 0 && open(c - 1)) { comp[c - 1] = id; q[qt++] = c - 1; }
        if (cx < W - 1 && comp[c + 1] < 0 && open(c + 1)) { comp[c + 1] = id; q[qt++] = c + 1; }
        if (c >= W && comp[c - W] < 0 && open(c - W)) { comp[c - W] = id; q[qt++] = c - W; }
        if (c + W < W * H && comp[c + W] < 0 && open(c + W)) { comp[c + W] = id; q[qt++] = c + W; }
      }
      if (qt > bestN) { bestN = qt; best = id; } sizes.push(qt); id++;
    }
    return [comp, best, sizes];
  },
  pidx(x, y) { return clamp((y / this.ptc) | 0, 0, this.PTH - 1) * this.PTW + clamp((x / this.ptc) | 0, 0, this.PTW - 1); },
  compAt(x, y) { return this.kita ? this.comp[this.pidx(x, y)] : 0; },
  bigLand(x, y) { return !this.kita || this.bigComps.has(this.comp[this.pidx(x, y)]); },
  bio(x, y) { if (!this.kita) return 0; const cx = (x / this.tc) | 0, cy = (y / this.tc) | 0; return cx < 0 || cy < 0 || cx >= this.TW || cy >= this.TH ? 7 : this.BI[cy * this.TW + cx]; },
  // Kıyı çizgisi ve kıyıya paralel dalga çizgileri (yürüyen kareler yöntemi)
  blur3(F, W, H) { const o = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, c = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = clamp(x + i, 0, W - 1), Y = clamp(y + j, 0, H - 1), w = i || j ? (i && j ? 0.5 : 1) : 4; s += F[Y * W + X] * w; c += w; } o[y * W + x] = s / c; } return o; },
  march(F, W, H, iso, cell, out) {
    const MS = [null, [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[0, 1], [3, 2]], [[0, 2]], [[3, 0]], [[3, 0]], [[0, 2]], [[3, 0], [2, 1]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]]];
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
      const a = F[y * W + x], b = F[y * W + x + 1], c = F[(y + 1) * W + x + 1], d = F[(y + 1) * W + x];
      const idx = (a > iso ? 8 : 0) | (b > iso ? 4 : 0) | (c > iso ? 2 : 0) | (d > iso ? 1 : 0);
      if (!idx || idx === 15) continue;
      const P = e => e === 0 ? [x + (iso - a) / (b - a), y] : e === 1 ? [x + 1, y + (iso - b) / (c - b)] : e === 2 ? [x + (iso - d) / (c - d), y + 1] : [x, y + (iso - a) / (d - a)];
      for (const [e1, e2] of MS[idx]) { const p = P(e1), r = P(e2); out.push((p[0] + 0.5) * cell, (p[1] + 0.5) * cell, (r[0] + 0.5) * cell, (r[1] + 0.5) * cell); }
    }
    return out;
  },
  buildGeo() {
    const TW = this.TW, TH = this.TH, T = this.T, tc = this.tc, N = TW * TH;
    const blur = F => this.blur3(F, TW, TH);
    const wet = new Float32Array(N); for (let i = 0; i < N; i++) wet[i] = T[i] >= 4 ? 1 : 0;
    const dist = new Float32Array(N).fill(1e4), q = new Int32Array(N); let qh = 0, qt = 0;
    for (let i = 0; i < N; i++) if (T[i] < 4) { dist[i] = 0; q[qt++] = i; }
    while (qh < qt) { const c = q[qh++], cx = c % TW, d = dist[c] + 1; for (const j of [cx > 0 ? c - 1 : -1, cx < TW - 1 ? c + 1 : -1, c - TW, c + TW]) if (j >= 0 && j < N && dist[j] > d) { dist[j] = d; q[qt++] = j; } }
    const dc = new Float32Array(N); for (let i = 0; i < N; i++) dc[i] = Math.min(dist[i], 12);
    const ms = (F, iso, out) => this.march(F, TW, TH, iso, tc, out);
    const coast = [], ripple = [];
    ms(blur(wet), 0.42, coast);
    const db = blur(dc); ms(db, 2.6, ripple); ms(db, 5.2, ripple);
    const bucket = arr => { const tmp = new Map(); for (let i = 0; i < arr.length; i += 4) { const k = (((arr[i] + arr[i + 2]) / 2048) | 0) * 1000 + (((arr[i + 1] + arr[i + 3]) / 2048) | 0); let l = tmp.get(k); if (!l) tmp.set(k, l = []); l.push(arr[i], arr[i + 1], arr[i + 2], arr[i + 3]); } const M = new Map(); for (const [k, l] of tmp) M.set(k, new Float32Array(l)); return M; };
    return { coast: new Float32Array(coast), ripple: new Float32Array(ripple), coastB: bucket(coast), rippleB: bucket(ripple), dist };
  },
  pterr(x, y) { const cx = (x / this.ptc) | 0, cy = (y / this.ptc) | 0; return cx < 0 || cy < 0 || cx >= this.PTW || cy >= this.PTH ? 4 : this.PT[cy * this.PTW + cx]; },
  hiAt(x, y) { if (!this.kita) return false; const cx = (x / this.tc) | 0, cy = (y / this.tc) | 0; return cx >= 0 && cy >= 0 && cx < this.TW && cy < this.TH && this.HI[cy * this.TW + cx] === 1; },
  terr(x, y) { const cx = (x / this.tc) | 0, cy = (y / this.tc) | 0; return cx < 0 || cy < 0 || cx >= this.TW || cy >= this.TH ? 4 : this.T[cy * this.TW + cx]; },
  wet(x, y, m = 0) {
    if (!this.kita) return this.inWater(x, y, m);
    if (this.terr(x, y) >= 4) return true;
    if (m) for (const [a, b] of [[m, 0], [-m, 0], [0, m], [0, -m], [m * 0.7, m * 0.7], [-m * 0.7, m * 0.7], [m * 0.7, -m * 0.7], [-m * 0.7, -m * 0.7]]) if (this.terr(x + a, y + b) >= 4) return true;
    return false;
  },
  genKita() {
    const TW = this.TW, TH = this.TH, T = this.T, tc = this.tc, n = this.players.length;
    this.waters = [];
    const at = (cx, cy) => cx < 0 || cy < 0 || cx >= TW || cy >= TH ? 4 : T[cy * TW + cx];
    // Üs adayları: çevresi geniş kara olan, ana karadaki düzlükler (kaba ızgara)
    const PW = this.PTW, PH = this.PTH, PT = this.PT, ptc = this.ptc;
    const pat = (cx, cy) => cx < 0 || cy < 0 || cx >= PW || cy >= PH ? 4 : PT[cy * PW + cx];
    const cand = [];
    for (let cy = 10; cy < PH - 10; cy += 2) for (let cx = 10; cx < PW - 10; cx += 2) {
      const c0 = PT[cy * PW + cx]; if (c0 === 2 || c0 >= 4 || !this.bigComps.has(this.comp[cy * PW + cx])) continue; { const bv = this.bio((cx + 0.5) * ptc, (cy + 0.5) * ptc); if (bv === 1 || bv === 6 || bv === 5) continue; }
      let ok = true;
      for (let a = 0; a < 16 && ok; a++) for (const r of [2, 4, 6]) { const v = pat(cx + Math.round(Math.cos(a / 16 * 6.283) * r), cy + Math.round(Math.sin(a / 16 * 6.283) * r)); if (v >= 4) { ok = false; break; } }
      if (ok && !this.reserved((cx + 0.5) * ptc, (cy + 0.5) * ptc)) cand.push([(cx + 0.5) * ptc, (cy + 0.5) * ptc]);
    }
    // Oyuncu başlangıç yerini haritadan seçtiyse en yakın uygun düzlük
    let first = pick(cand);
    if (this.homePick) { let bd = 1e18; for (const c of cand) { const d = (c[0] - this.homePick[0]) ** 2 + (c[1] - this.homePick[1]) ** 2; if (d < bd) { bd = d; first = c; } } }
    const chosen = [first], md = new Float64Array(cand.length).fill(1e12);
    while (chosen.length < n) { const q = chosen[chosen.length - 1]; let b = 0, bd = -1; for (let i = 0; i < cand.length; i++) { const d = Math.hypot(q[0] - cand[i][0], q[1] - cand[i][1]); if (d < md[i]) md[i] = d; if (md[i] > bd) { bd = md[i]; b = i; } } chosen.push(cand[b]); }
    // Sen ilk noktadasın; müttefiklerin sana en yakın olanlarda, düşmanlar uzakta
    const me = chosen[0], rest = chosen.slice(1).sort((a, b) => Math.hypot(a[0] - me[0], a[1] - me[1]) - Math.hypot(b[0] - me[0], b[1] - me[1]));
    const allies = this.players.filter(p => p.id && p.team === 0), foes = this.players.filter(p => p.team !== 0);
    this.players[0].base = me; allies.forEach((p, i) => p.base = rest[i]); foes.forEach((p, i) => p.base = rest[allies.length + i]);
    for (const p of this.players) {
      const [bx, by] = p.base;
      const hq = this.addBld(p.id, 'merkez', bx, by, true);
      hq.rally = { x: bx, y: by + 110 };
      this.addBld(p.id, 'ev', bx - 130, by - 40, true); this.addBld(p.id, 'ev', bx + 130, by - 40, true);
      for (let k = 0; k < 6; k++) this.spawnUnit(p.id, 'koylu', bx + rand(-70, 70), by + 80 + rand(0, 30));
      for (let k = 0; k < 4; k++) this.spawnUnit(p.id, 'inf', bx + rand(-90, 90), by + 130 + rand(0, 20));
      const ang = rand(0, 6.28);
      this.forest(bx + Math.cos(ang) * 420, by + Math.sin(ang) * 330, 240, 60);
      this.forest(bx + Math.cos(ang + 2.4) * 460, by + Math.sin(ang + 2.4) * 340, 190, 40);
      for (let k = 0; k < 2; k++) this.addRes('gold', bx + Math.cos(ang + 4 + k * 1.1) * 330, by + Math.sin(ang + 4 + k * 1.1) * 260, 12000);
      this.bushes(bx + Math.cos(ang + 1.2) * 300, by + Math.sin(ang + 1.2) * 240, 8);
      // En yakın kıyıda balık
      let fb = null, fd = 1100;
      for (let k = 0; k < 400; k++) { const a = rand(0, 6.28), d = rand(250, 1100), x = bx + Math.cos(a) * d, y = by + Math.sin(a) * d; if (this.terr(x, y) >= 4 && d < fd) { fd = d; fb = [x, y]; } }
      if (fb) for (let k = 0; k < 4; k++) { const x = fb[0] + rand(-90, 90), y = fb[1] + rand(-60, 60); if (this.terr(x, y) >= 4) this.addRes('fish', x, y, 5000); }
    }
    // Ormanlar (resimdeki yeşil bölgeler), madenler (dağ eteği), balık (kıyı suları)
    const near = (cx, cy, v, r) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (at(cx + i, cy + j) === v) return true; return false; };
    const nearLand = (cx, cy, r) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (at(cx + i, cy + j) < 4) return true; return false; };
    const golds = [], fishes = [], fishIn = [], berries = [], groves = [], q2 = Math.min(9, (tc / 40) ** 2), HI = this.HI, BI = this.BI;
    // Dev dünyada ağaç yoğunluğu biraz azalır (bellek ve hız için); ormanlar yine sık görünür
    const TD = TW * TH > 1e6 ? 0.28 : 1;
    for (let cy = 0; cy < TH; cy++) for (let cx = 0; cx < TW; cx++) {
      const i = cy * TW + cx, v = T[i], x = (cx + Math.random()) * tc, y = (cy + Math.random()) * tc, r = Math.random(), bv = BI[i];
      if (HI[i] || bv === 7) continue;
      if (v === 1) { for (let m = q2 * 0.75 * TD; m > 0; m--) if (Math.random() < m) this.addRes('tree', (cx + Math.random()) * tc, (cy + Math.random()) * tc, 400, rand(11, 18)); if (r < 0.02 * q2 && bv !== 1) berries.push([x, y]); }
      else if (v === 0) { const z = r / q2; if (z < (bv === 1 ? 0.004 : bv === 4 ? 0.015 : bv === 6 ? 0.008 : 0.04) * TD) this.addRes('tree', x, y, 400, rand(11, 18)); else if (z < 0.048) { if (bv !== 1 && bv !== 6) berries.push([x, y]); } else if (z < 0.0505) { if (bv !== 1 && bv !== 6 && bv !== 4) groves.push([x, y]); } else if (z < (bv === 6 ? 0.056 : 0.052)) golds.push([x, y]); }
      else if (v === 3 && r < 0.0012 * q2) golds.push([x, y]);
      else if (v === 2 && r < 0.06 * q2 && (near(cx, cy, 0, 1) || near(cx, cy, 3, 1) || near(cx, cy, 1, 1))) golds.push([x, y]);
      else if (v >= 4 && nearLand(cx, cy, 2)) { const inland = v === 6 || this.wcomp[i] !== this.ocean; if (r < (inland ? 0.3 : 0.08) * q2) (inland ? fishIn : fishes).push([x, y]); }
    }
    const spaced = (list, sp, max) => {
      const out = [], G = new Map(), k = c => ((c[0] / sp) | 0) * 100000 + ((c[1] / sp) | 0);
      for (let i = list.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [list[i], list[j]] = [list[j], list[i]]; }
      for (const c of list) {
        if (out.length >= max) break;
        const gx = (c[0] / sp) | 0, gy = (c[1] / sp) | 0; let ok = true;
        for (let a = -1; a <= 1 && ok; a++) for (let b = -1; b <= 1 && ok; b++) { const l = G.get((gx + a) * 100000 + gy + b); if (l) for (const o of l) if (Math.hypot(o[0] - c[0], o[1] - c[1]) <= sp) { ok = false; break; } }
        if (ok) { out.push(c); const key = k(c); let l = G.get(key); if (!l) G.set(key, l = []); l.push(c); }
      }
      return out;
    };
    const AR = Math.max(1, TW * TH * 0.75 / 393216);
    for (const [x, y] of groves) this.forest(x, y, rand(200, 420), randi(30, 90));
    for (const [x, y] of spaced(golds, 520, 700 * q2 * AR)) this.addRes('gold', x, y, 18000);
    for (const [x, y] of spaced(berries, 420, 1300 * q2 * (AR > 1 ? 0.7 : 1))) this.bushes(x, y, randi(5, 10));
    for (const [x, y] of spaced(fishes, 400, 1000 * q2 * AR)) this.addRes('fish', x, y, 6000);
    for (const [x, y] of spaced(fishIn, 210, 1500 * q2 * AR)) this.addRes('fish', x, y, 5000);
    const bs = this.players.map(p => p.base);
    this.res = this.res.filter(r => { if (r.kind === 'fish') { const t = this.terr(r.x, r.y); return t >= 4 && t <= 6; } if (this.wet(r.x, r.y, 14) || this.hiAt(r.x, r.y)) return false; for (const b of bs) if (Math.abs(r.x - b[0]) < 230 && Math.abs(r.y - b[1]) < 230 && Math.hypot(r.x - b[0], r.y - b[1]) < 230) return false; return true; });
    this.rebuildResGrid();
  },
  // Balıkçının duracağı kıyı noktası
  shoreOf(r) {
    if (r.shore) return r.shore;
    for (let d = 12; d < 400; d += 12) for (let a = 0; a < 6.28; a += 0.4) { const x = r.x + Math.cos(a) * d, y = r.y + Math.sin(a) * d; if (!this.wet(x, y)) return (r.shore = [x, y]); }
    return (r.shore = [r.x, r.y]);
  },

  /* ---------- Yol bulma (kıta haritası) ---------- */
  losClear(x0, y0, x1, y1, sea) {
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / (this.ptc * 0.5)), G = sea ? this.NT : this.PT;
    for (let i = 1; i <= n; i++) if (G[this.pidx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)] === 4) return false;
    return true;
  },
  // En yakın gemi suyu / kara noktası (kaba ızgarada halka halka arar)
  ring(x, y, R, ok) {
    const c = this.ptc, cx = (x / c) | 0, cy = (y / c) | 0, n = Math.ceil(R / c);
    for (let r = 0; r <= n; r++) for (let i = -r; i <= r; i++) for (const [a, b] of r ? [[i, -r], [i, r], [-r, i], [r, i]] : [[0, 0]]) {
      const X = cx + a, Y = cy + b; if (X < 0 || Y < 0 || X >= this.PTW || Y >= this.PTH) continue;
      const j = Y * this.PTW + X; if (ok(j, (X + 0.5) * c, (Y + 0.5) * c)) return [(X + 0.5) * c, (Y + 0.5) * c];
    }
    return null;
  },
  nearestSea(x, y, R = 900, nc) { return this.kita ? this.ring(x, y, R, j => this.NT[j] === 0 && (nc == null || this.ncomp[j] === nc)) : null; },
  nearestLand(x, y, R = 400, cp) { return this.kita ? this.ring(x, y, R, (j, px, py) => this.PT[j] !== 4 && this.terr(px, py) < 4 && (cp == null || this.comp[j] === cp)) : null; },
  shipComp(s) { const p = this.nearestSea(s.x, s.y, 300); return p ? this.ncomp[this.pidx(p[0], p[1])] : null; },
  findPath(x0, y0, x1, y1, sea) {
    if (!this.kita || this.losClear(x0, y0, x1, y1, sea)) return [];
    const TW = this.PTW, TH = this.PTH, T = sea ? this.NT : this.PT, tc = this.ptc, CMP = sea ? this.ncomp : this.comp;
    const cell = (x, y) => clamp((y / tc) | 0, 0, TH - 1) * TW + clamp((x / tc) | 0, 0, TW - 1);
    const fixC = c => { if (T[c] !== 4) return c; const cx = c % TW, cy = (c / TW) | 0; for (let r = 1; r < 30; r++) for (let i = -r; i <= r; i++) for (const [a, b] of [[i, -r], [i, r], [-r, i], [r, i]]) { const nx = cx + a, ny = cy + b; if (nx >= 0 && ny >= 0 && nx < TW && ny < TH && T[ny * TW + nx] !== 4) return ny * TW + nx; } return c; };
    const s0 = fixC(cell(x0, y0)), g = fixC(cell(x1, y1));
    if (CMP[s0] !== CMP[g] || CMP[s0] < 0) return null;
    const key = ((((s0 / TW) | 0) >> 2) * 1000 + ((s0 % TW) >> 2)) * 1e6 + g + (sea ? 1e15 : 0);
    const hit = this.pathCache.get(key); if (hit) return hit;
    const N = T.length, gs = this.gS || (this.gS = new Float32Array(N)), from = this.gF || (this.gF = new Int32Array(N)), stamp = this.gM || (this.gM = new Uint32Array(N));
    this.gStamp = (this.gStamp || 0) + 2; const OPEN = this.gStamp, CLOSED = this.gStamp + 1;
    const gx = g % TW, gy = (g / TW) | 0, hf = c => { const dx = Math.abs(c % TW - gx), dy = Math.abs(((c / TW) | 0) - gy); return (dx + dy) + (1.414 - 2) * Math.min(dx, dy); };
    const heap = [], hp = [];
    const push = (c, f) => { heap.push(c); hp.push(f); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (hp[p] <= hp[i]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; [hp[p], hp[i]] = [hp[i], hp[p]]; i = p; } };
    const pop = () => { const top = heap[0], lc = heap.pop(), lf = hp.pop(); if (heap.length) { heap[0] = lc; hp[0] = lf; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && hp[l] < hp[m]) m = l; if (r < heap.length && hp[r] < hp[m]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; [hp[m], hp[i]] = [hp[i], hp[m]]; i = m; } } return top; };
    gs[s0] = 0; from[s0] = -1; stamp[s0] = OPEN; push(s0, hf(s0));
    const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
    let found = false, it = 0;
    while (heap.length && it++ < 320000) {
      const c = pop(); if (stamp[c] === CLOSED) continue; stamp[c] = CLOSED;
      if (c === g) { found = true; break; }
      const cx = c % TW, cy = (c / TW) | 0;
      for (const [dx, dy, w] of D) {
        const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= TW || ny >= TH) continue;
        const j = ny * TW + nx; if (T[j] === 4 || stamp[j] === CLOSED) continue;
        if (dx && dy && (T[cy * TW + nx] === 4 || T[ny * TW + cx] === 4)) continue;
        const ng = gs[c] + w * (T[j] === 5 ? 1.6 : 1);
        if (stamp[j] !== OPEN || ng < gs[j]) { gs[j] = ng; from[j] = c; stamp[j] = OPEN; push(j, ng + hf(j)); }
      }
    }
    if (!found) return null;
    const cells = []; for (let c = g; c !== -1; c = from[c]) cells.push(c);
    cells.reverse();
    const pts = cells.map(c => [(c % TW + 0.5) * tc, (((c / TW) | 0) + 0.5) * tc]);
    // Düzleştir: görüş hattı açık olan ara noktaları at
    const out = []; let a = [x0, y0], i = 0;
    while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !this.losClear(a[0], a[1], pts[j][0], pts[j][1], sea)) j--; out.push(pts[j]); a = pts[j]; i = j; }
    if (this.pathCache.size > 400) this.pathCache.clear();
    this.pathCache.set(key, out);
    return out;
  },
  // Gruba ortak yol ver: her asker kendi hedefine bu ara noktalardan gider
  giveRoute(list) {
    if (!this.kita || !list.length) return;
    let cx = 0, cy = 0, tx = 0, ty = 0; for (const u of list) { cx += u.x; cy += u.y; tx += u.order.x; ty += u.order.y; }
    const n = list.length, path = this.findPath(cx / n, cy / n, tx / n, ty / n, list[0].naval);
    if (path && path.length) for (const u of list) u.ap = { tx: u.order.x, ty: u.order.y, path, pi: 0 };
  },
  bushes(cx, cy, n) {
    for (let i = 0; i < n; i++) this.addRes('berry', cx + rand(-80, 80), cy + rand(-55, 55), 500, rand(0.8, 1.2));
  },
  forest(cx, cy, R, n) {
    for (let i = 0; i < n; i++) { const a = rand(0, 7), d = Math.sqrt(Math.random()) * R; this.addRes('tree', cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.75, 400, rand(11, 18)); }
  },
  addRes(kind, x, y, amount, s) {
    if (x < 40 || y < 40 || x > this.MW - 40 || y > this.MH - 40) return;
    const r = { id: this.id(), kind, x, y, amount, max: amount, s: s || 0, pine: Math.random() < 0.5 };
    if (kind === 'tree' && this.kita) {
      // İklime göre ağaç türü
      const b = this.bio(x, y), q = Math.random();
      r.tt = b === 1 ? 5 : b === 2 ? (q < 0.85 ? 1 : 4) : b === 3 ? (q < 0.4 ? 2 : 6) : b === 4 ? (q < 0.8 ? 3 : 2) : b === 5 ? (q < 0.6 ? 7 : 4) : b === 6 ? 4 : this.terr(x, y) === 3 ? (q < 0.5 ? 2 : 3) : r.pine ? 1 : 0;
      r.pine = r.tt === 1 || r.tt === 5;
    }
    this.res.push(r);
  },
  brAt(x, y) { const cx = (x / this.tc) | 0, cy = (y / this.tc) | 0; return !!this.BR && cx >= 0 && cy >= 0 && cx < this.TW && cy < this.TH && this.BR[cy * this.TW + cx] === 1; },
  inWater(x, y, m = 0) { if (this.kita) { const t = this.terr(x, y); if ((t === 4 || t === 5) && !this.brAt(x, y)) return true; if (m) for (const [a, b] of [[m, 0], [-m, 0], [0, m], [0, -m]]) { const v = this.terr(x + a, y + b); if ((v === 4 || v === 5) && !this.brAt(x + a, y + b)) return true; } return false; } for (const w of this.waters) { const dx = (x - w.x) / (w.rx + m), dy = (y - w.y) / (w.ry + m); if (dx * dx + dy * dy < 1) return true; } return false; },
  rebuildResGrid() {
    this.rgrid = new Map();
    for (const r of this.res) { if (r.amount <= 0) continue; const k = this.gk(r.x, r.y, 160); let l = this.rgrid.get(k); if (!l) this.rgrid.set(k, l = []); l.push(r); }
  },
  gk(x, y, C) { return ((x / C) | 0) * 10000 + ((y / C) | 0); },

  /* ================== BİRİM VE BİNA ================== */
  spawnUnit(p, type, x, y) {
    const U = RUT[type], P = this.players[p];
    const u = { id: this.id(), p, type, x, y, hp: U.hp, maxhp: U.hp, dmg: U.dmg, range: U.range, cd: U.cd, cdT: rand(0, U.cd), speed: U.speed * rand(0.92, 1.08),
      dir: 1, ph: rand(0, 6), atkT: 0, order: { k: 'idle' }, carry: { kind: null, n: 0 }, thinkT: rand(0, 0.5), color: P.color, hat: P.hat, armorTier: 0, stuck: [],
      siege: !!U.siege, ranged: !!U.ranged, alive: true };
    if (U.siege || type === 'gocer') { u.machine = true; u.type = type; }
    if (U.naval) { u.machine = true; u.naval = true; u.deck = new Array(DECK).fill(null); }
    // Dönem gücü: her dönem askerlere can, vuruş ve zırh katar
    const ag = P.age || 1, A = U.art || {};
    if (type !== 'koylu' && !U.civil && !U.naval) { u.maxhp = u.hp = Math.round(U.hp * (1 + (ag - 1) * 0.12)); u.dmg = U.dmg * (1 + (ag - 1) * 0.08); u.armorTier = Math.max(A.armor || 0, ag - 1); }
    if (U.big) u.big = true;
    if (U.citizen) u.citizen = true;
    if (P.up && type !== 'koylu' && !U.civil && !U.naval && !U.citizen) this.applyUp(u, P);
    if (U.king) {
      if (!P.kingName || P.kingDead) { const c = P.culture || 'Türk'; P.kingName = (KTITLE[c] || 'Kral') + ' ' + pick(KNAMES[c] || KNAMES['Türk']); }
      P.kingDead = false; u.king = true; u.name = P.kingName; P.kingU = u;
      u.outfit = { helmet: KCROWN[P.culture] || (P.culture === 'Viking' ? 'tacSivri' : 'tacMucevher'), armor: 'zincir', robe: ag >= 3 ? 'altin' : 'padisah', cape: P.color, body: P.color, shield: 'yok', weapon: P.culture === 'Japon' ? 'katana' : 'pala', beard: 'uzun' };
      if (P.kingOutfit) Object.assign(u.outfit, P.kingOutfit);
    }
    if (P.skin && !U.citizen && !U.myth) u.skin = P.skin;
    this.units.push(u); P.pop++;
    return u;
  },
  addBld(p, type, x, y, built) {
    const B = RBT[type];
    const mh = Math.round(B.hp * (1 + ((this.players[p].age || 1) - 1) * 0.4));
    const b = { id: this.id(), p, type, x, y, w: B.w, h: B.h, hp: built ? mh : mh * 0.1, maxhp: mh, prog: built ? 1 : 0, queue: [], trainT: 0, rally: null, shootT: rand(0, 2), alive: true };
    this.blds.push(b);
    if (built) this.players[p].cap = Math.min(MAXPOP, this.players[p].cap + (B.pop || 0));
    this.rebuildBGrid();
    return b;
  },
  rebuildBGrid() {
    this.bgrid = new Map();
    for (const b of this.blds) {
      if (!b.alive) continue;
      for (let gx = ((b.x - b.w / 2) / 160) | 0; gx <= ((b.x + b.w / 2) / 160) | 0; gx++)
        for (let gy = ((b.y - b.h / 2) / 160) | 0; gy <= ((b.y + b.h / 2) / 160) | 0; gy++) { const k = gx * 10000 + gy; let l = this.bgrid.get(k); if (!l) this.bgrid.set(k, l = []); l.push(b); }
    }
  },
  inBld(x, y, pad = 2) {
    const l = this.bgrid.get(this.gk(x, y, 160)); if (!l) return null;
    for (const b of l) if (!RBT[b.type].walk && Math.abs(x - b.x) < b.w / 2 + pad && Math.abs(y - b.y) < b.h / 2 + pad) return b;
    return null;
  },
  canPlace(type, x, y) {
    const B = RBT[type];
    if (x < B.w / 2 + 20 || y < B.h / 2 + 20 || x > this.MW - B.w / 2 - 20 || y > this.MH - B.h / 2 - 20) return false;
    for (const b of this.blds) { const m = type === 'tarla' && b.type === 'tarla' ? -1 : 6; if (b.alive && Math.abs(x - b.x) < (b.w + B.w) / 2 + m && Math.abs(y - b.y) < (b.h + B.h) / 2 + m) return false; }
    for (const r of this.nearRes(x, y, 160)) if (r.kind !== 'fish' && Math.abs(r.x - x) < B.w / 2 + 6 && Math.abs(r.y - y) < B.h / 2 + 6) return false;
    if (type === 'iskele') return this.wet(x, y + B.h / 2 + 30) && !this.wet(x, y - 10);
    if (type === 'tersane') return this.kita && !this.wet(x, y, 24) && !this.wet(x, y - B.h / 2) && !!this.nearestSea(x, y + B.h / 2 + 50, 170);
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (this.wet(x + i * (B.w / 4 + 4), y + j * (B.h / 4 + 4))) return false; // denize, göle, su birikintisine kurulmaz
    if (this.kita) for (const [a, c] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]]) if (this.hiAt(x + a * B.w / 2, y + c * B.h / 2)) return false;
    return true;
  },
  nearRes(x, y, R, kind) {
    const out = [], C = 160, gx = (x / C) | 0, gy = (y / C) | 0, n = Math.ceil(R / C);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const l = this.rgrid.get((gx + i) * 10000 + gy + j); if (l) for (const r of l) if (r.amount > 0 && (!kind || r.kind === kind)) out.push(r); }
    return out;
  },
  afford(p, cost, n = 1) { const P = this.players[p]; for (const k in cost) if (P[k] < cost[k] * n) return false; return true; },
  pay(p, cost, n = 1) { const P = this.players[p]; for (const k in cost) P[k] -= cost[k] * n; },
  costTxt(c) { return Object.entries(c).map(([k, v]) => `${RICON[k]}${v}`).join(' '); },

  /* ================== KONTROLLER ================== */
  minZ() { return Math.max(this.W / this.MW, this.H / this.MH); },
  clampCam() { const c = this.cam; c.z = clamp(c.z, this.minZ(), this.H / 220); const hw = this.W / c.z / 2, hh = this.H / c.z / 2; c.x = clamp(c.x, hw, this.MW - hw); c.y = clamp(c.y, hh, this.MH - hh); },
  toWorld(sx, sy) { const c = this.cam; return [(sx - this.W / 2) / c.z + c.x, (sy - this.H / 2) / c.z + c.y]; },
  toScreen(x, y) { const c = this.cam; return [(x - c.x) * c.z + this.W / 2, (y - c.y) * c.z + this.H / 2]; },
  bindInput() {
    const cv = this.cv, pts = new Map();
    let drag = null, pinch = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * this.dpr, (e.clientY - r.top) * this.dpr]; };
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('pointerdown', e => {
      if (!this.active) return;
      try { cv.setPointerCapture(e.pointerId); } catch (er) {} const p = pos(e); pts.set(e.pointerId, p); this.camAnim = null;
      if (pts.size === 1) {
        const w = this.toWorld(p[0], p[1]);
        drag = { sx: p[0], sy: p[1], cx: this.cam.x, cy: this.cam.y, t: performance.now(), moved: false, wx: w[0], wy: w[1], btn: e.button,
          box: this.boxMode || this.boxHold || (e.pointerType === 'mouse' && e.button === 0 && !this.tool), wall: this.tool && RWALL[this.tool] };
        if (drag.wall) this.wallDrag = { x1: w[0], y1: w[1], x2: w[0], y2: w[1] };
        // Uzun bas: parmağı kaldırmadan sürükleyince kutu seçimi
        const d0 = drag; if (!drag.box && !drag.wall && !this.tool) setTimeout(() => { if (drag === d0 && !d0.moved && pts.size === 1) { d0.box = true; d0.lp = true; this.boxSel = [d0.wx, d0.wy, d0.wx, d0.wy]; try { navigator.vibrate && navigator.vibrate(25); } catch (e2) {} } }, 380);
      }
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: this.cam.z, wc: this.toWorld((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; drag = null; this.boxSel = null; this.wallDrag = null; }
    });
    cv.addEventListener('pointermove', e => {
      const p = pos(e);
      if (this.tool && RBT[this.tool]) { this.ghost = this.toWorld(p[0], p[1]); if (this.tool === 'tarla') this.ghost = this.snapField(this.ghost[0], this.ghost[1]); }
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, p);
      if (pinch && pts.size >= 2) {
        const [a, b] = [...pts.values()];
        this.cam.z = pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(10, pinch.d); this.clampCam();
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        this.cam.x = pinch.wc[0] - (mx - this.W / 2) / this.cam.z; this.cam.y = pinch.wc[1] - (my - this.H / 2) / this.cam.z; this.clampCam();
      } else if (drag) {
        const dx = p[0] - drag.sx, dy = p[1] - drag.sy;
        if (Math.abs(dx) + Math.abs(dy) > 12 * this.dpr) drag.moved = true;
        if (!drag.moved) return;
        const w = this.toWorld(p[0], p[1]);
        if (drag.wall) { this.wallDrag.x2 = w[0]; this.wallDrag.y2 = w[1]; }
        else if (drag.box && drag.btn === 0) this.boxSel = [drag.wx, drag.wy, w[0], w[1]];
        else { this.cam.x = drag.cx - dx / this.cam.z; this.cam.y = drag.cy - dy / this.cam.z; this.clampCam(); }
      }
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return; const p = pos(e); pts.delete(e.pointerId);
      if (drag) {
        const w = this.toWorld(p[0], p[1]);
        if (drag.wall && this.wallDrag && drag.moved) { this.placeWall(this.wallDrag); this.wallDrag = null; }
        else if (drag.wall) { this.wallDrag = null; this.tool = null; this.panel(); if (performance.now() - drag.t < 600) this.tap(w[0], w[1], drag.btn === 2); } // sürüklemeden dokunuş: sur aracını kapat, normal dokunuş say
        else if (this.boxSel && drag.moved) { this.selectBox(this.boxSel); this.boxSel = null; }
        else if (!drag.moved && performance.now() - drag.t < 600) { this.boxSel = null; this.tap(w[0], w[1], drag.btn === 2); }
        else this.boxSel = null;
      }
      if (pts.size < 2) pinch = null; if (!pts.size) drag = null;
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', e => { pts.delete(e.pointerId); drag = null; pinch = null; this.boxSel = null; this.wallDrag = null; });
    cv.addEventListener('wheel', e => { if (!this.active) return; e.preventDefault(); this.camAnim = null; const p = pos(e), wc = this.toWorld(p[0], p[1]); this.cam.z *= e.deltaY < 0 ? 1.15 : 1 / 1.15; this.clampCam(); this.cam.x = wc[0] - (p[0] - this.W / 2) / this.cam.z; this.cam.y = wc[1] - (p[1] - this.H / 2) / this.cam.z; this.clampCam(); }, { passive: false });
    // ▭ düğmesi: kısa bas = kutu modu aç/kapa; basılı tut = öbür elle kutu çiz ya da askerlere tek tek dokunup ekle
    const bx = document.getElementById('r-box');
    if (bx) {
      bx.onclick = null;
      bx.addEventListener('pointerdown', e => { e.preventDefault(); this.boxHold = true; this.boxHoldT = performance.now(); this.boxUsed = false; bx.classList.add('on'); });
      const rel = () => { if (!this.boxHold) return; this.boxHold = false; if (!this.boxUsed && performance.now() - this.boxHoldT < 350) this.cmd('box'); else bx.classList.toggle('on', this.boxMode); };
      bx.addEventListener('pointerup', rel); bx.addEventListener('pointercancel', rel); bx.addEventListener('pointerleave', rel);
    }
    const mm = document.getElementById('rmm');
    mm.addEventListener('pointerdown', e => { this.camAnim = null; const r = mm.getBoundingClientRect(); this.cam.x = (e.clientX - r.left) / r.width * this.MW; this.cam.y = (e.clientY - r.top) / r.height * this.MH; this.clampCam(); });
    window.addEventListener('keydown', e => {
      if (!this.active) return;
      const k = e.key.toLowerCase();
      if (k === 'escape') { this.tool = null; this.sel = []; this.selB = null; this.panel(); }
      if (k === 'delete') this.cmd('kill');
      if (k === 'h') this.focusHQ();
      if (k === '.') this.idleVillager();
      if (k === ',') this.allArmy();
    });
  },
  pickAt(wx, wy) {
    const R = 22 / Math.max(0.35, this.cam.z / this.dpr);
    let best = null, bd = R;
    for (const u of this.unitsNear(wx, wy, R + 70)) { if (!this.seenU(u) || u.nc) continue; const d = u.naval ? Math.max(0, Math.hypot((u.x - wx) * 0.5, u.y - 30 - wy) - 30) : Math.hypot(u.x - wx, u.y - 12 - wy); if (d < bd) { bd = d; best = u; } }
    if (best) return { u: best.aboard || best };
    for (const b of this.blds) if (b.alive && this.seenB(b) && Math.abs(wx - b.x) < b.w / 2 + 6 && Math.abs(wy - b.y + 10) < b.h / 2 + 16) return { b };
    let rb = null, rd = 26;
    for (const r of this.nearRes(wx, wy, 60)) { const d = Math.hypot(r.x - wx, r.y - 8 - wy); if (d < rd) { rd = d; rb = r; } }
    if (rb) return { r: rb };
    return {};
  },
  unitsNear(x, y, R) {
    const out = [], C = 128, gx = (x / C) | 0, gy = (y / C) | 0, n = Math.ceil(R / C);
    if (!this.ugrid) return this.units;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const l = this.ugrid.get((gx + i) * 10000 + gy + j); if (l) for (const u of l) out.push(u); }
    return out;
  },
  tap(wx, wy, right) {
    // İnşa yeri seçimi
    if (this.tool && RBT[this.tool]) {
      if (this.tool === 'tarla') [wx, wy] = this.snapField(wx, wy);
      if (!this.canPlace(this.tool, wx, wy)) { toast(this.tool === 'iskele' ? 'İskele kıyıya, suya bakacak şekilde kurulur.' : this.tool === 'tersane' ? 'Tersane kıyıya, gemilerin yüzebileceği denize bakacak şekilde kurulur.' : 'Buraya kurulamaz.', 'bad'); return; }
      if (!this.afford(0, RBT[this.tool].cost)) { toast('Yeterli kaynak yok.', 'bad'); return; }
      this.pay(0, RBT[this.tool].cost);
      const b = this.addBld(0, this.tool, wx, wy, false);
      const own = this.sel.filter(u => u.type === 'koylu' && u.alive && !u.aboard);
      if (own.length) for (const u of own) u.order = { k: 'build', b };
      else {
        const want = b.type === 'ev' || b.type === 'tarla' ? 2 : 3, ws = [];
        for (let i = 0; i < want; i++) { const w = this.pickWorker(wx, wy); if (!w) break; w.resume = ['gather', 'farm'].includes(w.order.k) ? w.order : null; w.order = { k: 'build', b }; w.ap = null; w.herding = false; ws.push(w); }
        if (ws.length) toast(`🧑‍🌾 ${ws.length} köylü el birliğiyle ${RBT[b.type].name} kurmaya gidiyor; bitince işlerine dönerler.`); else toast('Köylü yok: bina temeli atıldı, köylü gönderince yapılır.', 'bad');
      }
      SFX.drum(); this.marker = { x: wx, y: wy, t: 1 };
      if (!this.keepTool) this.tool = null;
      this.panel(); return;
    }
    const h = this.pickAt(wx, wy);
    if (this.migrateB) { const b = this.migrateB; this.migrateB = null; this.migrate(b, wx, wy); return; }
    if (this.rallyMode && this.selB) { this.selB.rally = { x: wx, y: wy }; this.selB.rallyPath = this.findPath(this.selB.x, this.selB.y + this.selB.h / 2 + 20, wx, wy); this.rallyMode = false; toast('🚩 Toplanma noktası belirlendi.'); this.panel(); return; }
    // Seçili askerlerle kendi gemine dokun: gemiye binerler
    if (!right && h.u && h.u.naval && h.u.p === 0 && !this.sel.includes(h.u) && this.sel.some(u => !u.machine && !u.aboard)) { this.boardShip(h.u); return; }
    // ▭ basılıyken askerlere dokun: seçime ekle / çıkar
    if (this.boxHold && h.u && h.u.p === 0) { this.boxUsed = true; const i = this.sel.indexOf(h.u); if (i >= 0) this.sel.splice(i, 1); else this.sel.push(h.u); this.selB = null; this.panel(); SFX.click(); return; }
    // Seçili askerlerle kendi suruna dokun: sura çıkarlar (surda duran askere dokunmak da sayılır)
    if (!right && this.sel.some(u => u.type !== 'koylu' && !u.naval) && !h.b && (!h.u || (h.u.p === 0 && h.u.order.k === 'post')) && this.wallAt(wx, wy, 0)) { this.command(wx, wy, {}); return; }
    const mine = h.u ? h.u.p === 0 : h.b ? h.b.p === 0 : false;
    if (!right && (h.u || h.b) && mine && !(h.b && this.sel.some(u => u.type === 'koylu') && (h.b.prog < 1 || RBT[h.b.type].work))) {
      // Seçim
      if (h.u) {
        const now = performance.now();
        if (this.lastTap && this.lastTap.type === h.u.type && now - this.lastTap.t < 400) this.sel = this.units.filter(u => u.p === 0 && u.type === h.u.type && !u.aboard && this.onScreen(u));
        else this.sel = [h.u];
        this.lastTap = { type: h.u.type, t: now }; this.selB = null;
      } else { this.selB = h.b; this.sel = []; }
      this.selW = null; this.razeAsk = null;
      this.panel(); SFX.click(); return;
    }
    if (!this.sel.length) { this.selB = null; this.razeAsk = null; this.selW = !h.u && !h.b ? this.wallAt(wx, wy, 0) : null; this.panel(); if (this.selW) SFX.click(); return; }
    // Komut
    this.command(wx, wy, h);
  },
  onScreen(u) { const [sx, sy] = this.toScreen(u.x, u.y); return sx > 0 && sy > 0 && sx < this.W && sy < this.H; },
  command(wx, wy, h) {
    const all = this.sel.filter(u => u.alive && !u.aboard), ships = all.filter(u => u.naval), sel = all.filter(u => !u.naval);
    const vills = sel.filter(u => u.type === 'koylu'), army = sel.filter(u => u.type !== 'koylu');
    const enemy = (h.u && this.enemyOf(0, h.u.p)) ? h.u : (h.b && this.enemyOf(0, h.b.p)) ? h.b : null;
    // Gemiler: düşmana saldır, suya git, karaya dokunulursa kıyıya gidip askerleri indir
    if (ships.length) {
      if (enemy) for (const s of ships) s.order = { k: 'attack', t: enemy, isB: !!h.b };
      else if (!this.wet(wx, wy)) {
        for (const s of ships) {
          const sp = this.nearestSea(wx, wy, 2400, this.shipComp(s)); if (!sp) { toast('Gemi oraya yanaşamaz.', 'bad'); continue; }
          s.order = s.deck.some(c => c && c.p === s.p) ? { k: 'unload', x: wx, y: wy, sx: sp[0], sy: sp[1] } : { k: 'move', x: sp[0], y: sp[1] }; s.ap = null;
        }
        if (!sel.length) toast('⛵ Gemi kıyıya gidiyor; varınca askerler karaya çıkar.');
      } else this.formationMove(ships, wx, wy, 'move');
    }
    if (enemy) { for (const u of sel) u.order = { k: 'attack', t: enemy, isB: !!h.b }; this.marker = { x: wx, y: wy, t: 1, red: 1 }; SFX.horn(); return; }
    // Deniz aşırı yer: yürüyerek gidilemez
    if (this.kita && sel.length && !this.wet(wx, wy)) { const tc = this.compAt(wx, wy); if (tc >= 0 && sel.some(u => this.compAt(u.x, u.y) >= 0 && this.compAt(u.x, u.y) !== tc) && this.t - this.walkWarn > 8) { this.walkWarn = this.t; toast('🚢 Oraya yürüyerek gidilemez: tersanede gemi yap, askerleri seçip gemiye dokun.', 'bad'); } }
    if (h.r && vills.length) { for (const u of vills) u.order = { k: 'gather', r: h.r }; }
    else if (h.b && h.b.p === 0 && vills.length) {
      if (h.b.prog < 1) for (const u of vills) u.order = { k: 'build', b: h.b };
      else if (RBT[h.b.type].work) { let i = 0; for (const u of vills) { u.order = { k: 'farm', b: h.b }; i++; } }
      else for (const u of vills) { if (u.carry.n > 0) u.order = { k: 'drop', back: null }; else u.order = { k: 'move', x: wx, y: wy }; }
    } else this.formationMove(vills, wx, wy, 'move');
    const wl = army.length && !this.campMode && this.wallAt(wx, wy, 0);
    if (wl) this.postOnWalls(army, wl, wx, wy);
    else if (army.length) this.formationMove(army, wx, wy, this.amove ? 'amove' : 'move', this.campMode ? this.newCamp(army, wx, wy) : null);
    if (this.campMode && army.length) toast('⛺ Ordu konaklayacağı yere gidiyor; varınca ordugâh kurar.');
    this.amove = false; this.campMode = false;
    this.marker = { x: wx, y: wy, t: 1 };
    SFX.click(); this.panel();
  },
  formationMove(list, wx, wy, k, C) {
    const n = list.length; if (!n) return;
    if (list.every(u => !u.naval && u.type !== 'koylu' && !civil(u))) return this.battleLine(list, wx, wy, k, C);
    const cols = Math.ceil(Math.sqrt(n * 2)), sp = list[0].naval ? 110 : 18;
    list.forEach((u, i) => { const r = Math.floor(i / cols), c = i % cols; u.order = { k, x: wx + (c - (cols - 1) / 2) * sp, y: wy + r * sp }; u.ap = null; });
    this.giveRoute(list);
  },
  // Nizami düzen: yürüyüş yönüne dik saflar; önde kalkanlı/mızraklı/piyade, arkada okçular, kanatlarda atlılar, en arkada makineler
  battleLine(list, wx, wy, k, C) {
    let cx = 0, cy = 0; for (const u of list) { cx += u.x; cy += u.y; } cx /= list.length; cy /= list.length;
    let fx = wx - cx, fy = wy - cy; const fl = Math.hypot(fx, fy);
    if (fl < 40) { fx = 1; fy = 0; } else { fx /= fl; fy /= fl; }
    const lx = -fy, ly = fx; // sol-sağ ekseni
    const ORDER = ['guard', 'pike', 'spear', 'druzina', 'samuray', 'inf', 'jaguar', 'berserk', 'axe', 'archer', 'xbow', 'cokonu'];
    const main = list.filter(u => ORDER.includes(u.type)).sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type));
    const cav = list.filter(u => MOUNT(u) || u.big), siege = list.filter(u => u.machine), other = list.filter(u => !main.includes(u) && !cav.includes(u) && !siege.includes(u));
    main.push(...other);
    const SP = 20, RS = 22;
    const slots = []; // [unit, yan, derinlik]
    const lat = u => (u.x - cx) * lx + (u.y - cy) * ly;
    // 100 erli bölükler: her bölükte bir komutan ve bir sancaktar (102 kişi)
    for (const u of list) u.rank = null;
    const coys = [];
    for (let i = 0; i < main.length; i += 102) {
      const c = main.slice(i, i + 102), mel = c.filter(u => !u.ranged), pool = mel.length >= 2 ? mel : c;
      const B = { all: c, troops: c };
      if (c.length >= 12) { B.cmd = pool[0]; B.flag = pool[1]; B.cmd.rank = 'cmd'; B.flag.rank = 'flag'; B.troops = c.filter(u => u !== B.cmd && u !== B.flag); }
      B.ranged = c.filter(u => u.ranged).length * 2 >= c.length;
      B.cols = B.troops.length >= 40 ? 10 : Math.max(4, Math.ceil(Math.sqrt(B.troops.length * 2))); B.rows = Math.ceil(B.troops.length / B.cols);
      coys.push(B);
    }
    // önde yaya bölükleri, arkada okçu bölükleri; bir safta en çok 6 bölük
    const lines = [];
    for (const rg of [false, true]) { const L = coys.filter(B => B.ranged === rg); for (let i = 0; i < L.length; i += 6) lines.push(L.slice(i, i + 6)); }
    let d0 = 0, maxHalf = 40;
    for (const L of lines) {
      const avg = B => B.troops.reduce((a, u) => a + lat(u), 0) / Math.max(1, B.troops.length);
      L.sort((a, b) => avg(a) - avg(b));
      const gap = 40, W = L.reduce((a, B) => a + B.cols * SP, 0) + gap * (L.length - 1);
      let xo = -W / 2, mr = 0;
      for (const B of L) {
        const ox = xo + B.cols * SP / 2 - SP / 2;
        for (let r = 0; r < B.rows; r++) { const row = B.troops.slice(r * B.cols, (r + 1) * B.cols).sort((a, b) => lat(a) - lat(b)), m = row.length; row.forEach((u, j) => slots.push([u, ox + (j - (m - 1) / 2) * SP, d0 - r * RS])); }
        if (B.cmd) { slots.push([B.cmd, ox - 10, d0 + 34]); slots.push([B.flag, ox + 12, d0 + 30]); }
        xo += B.cols * SP + gap; mr = Math.max(mr, B.rows);
      }
      maxHalf = Math.max(maxHalf, W / 2); d0 -= mr * RS + 50;
    }
    const ranks = Math.max(1, -d0 / RS - 1);
    const half = maxHalf + 30;
    const wing = cav.sort((a, b) => lat(a) - lat(b)), wc = Math.max(2, Math.ceil(Math.sqrt(wing.length / 2 / 2)));
    wing.forEach((u, i) => { const left = i < wing.length / 2, j = left ? i : i - Math.ceil(wing.length / 2), c = j % wc, r = (j / wc) | 0; slots.push([u, left ? -half - c * 24 : half + c * 24, -r * 24]); });
    siege.forEach((u, i) => { const m = Math.min(siege.length, 8), c = i % m, r = (i / m) | 0; slots.push([u, (c - (m - 1) / 2) * 50, -(ranks + 1 + r * 1.5) * RS - 20]); });
    // düzenin ortası hedefe gelsin
    const depth = (ranks - 1) * RS / 2;
    const face = Math.abs(fx) > 0.2 ? Math.sign(fx) : 0;
    // Hepsi aynı hızda: en yavaş askerin hızı (toplar atlarla çekilir, geri kalmaz)
    let spd = Math.min(...list.filter(u => !u.machine && !u.big).map(u => u.speed), 1e9); if (spd >= 1e9) spd = Math.min(...list.map(u => u.speed));
    if (C) { C.fx = fx; C.fy = fy; }
    const fin = slots.map(([u, a, b]) => [u, wx + lx * a + fx * (b + depth), wy + ly * a + fy * (b + depth)]);
    // Bölük bölük uzun kol sadece konaklamaya giderken; normal yürüyüş ve saldırıda doğrudan giderler
    if (C && list.length >= 4 && Math.hypot(wx - cx, wy - cy) > 650) return this.marchArmy(list, fin, k, spd, wx, wy, cx, cy, face, C);
    for (const [u, x, y] of fin) { u.order = { k, x, y, face, spd: list.length > 1 && k !== 'amove' ? spd : 0 }; u.ap = null; }
    this.giveRoute(list);
  },
  selectBox([x1, y1, x2, y2]) {
    this.boxUsed = true;
    const a = Math.min(x1, x2), b = Math.max(x1, x2), c = Math.min(y1, y2), d = Math.max(y1, y2);
    let l = this.units.filter(u => u.p === 0 && u.alive && !u.aboard && !u.nc && !u.citizen && u.x > a && u.x < b && u.y > c && u.y < d);
    if (l.some(u => u.type !== 'koylu')) l = l.filter(u => u.type !== 'koylu');
    this.sel = l; this.selB = null; this.panel();
  },
  cmd(c) {
    if (c === 'stop') for (const u of this.sel) u.order = { k: 'idle' };
    if (c === 'unload') for (const u of this.sel) if (u.naval) this.unload(u);
    if (c === 'explore') { for (const u of this.sel) if (u.type === 'elci') u.order = { k: 'explore' }; toast('🧭 Elçiler keşfe çıktı.'); }
    if (c === 'camp') { this.campMode = true; toast('⛺ Konaklama: ordunun kamp kuracağı yere dokun.'); }
    if (c === 'amove') { this.amove = true; toast('⚔ Saldırı yürüyüşü: haritada bir yere dokun.'); }
    if (c === 'kill') { for (const u of this.sel) this.killUnit(u); this.sel = []; this.panel(); }
    if (c === 'box') { this.boxMode = !this.boxMode; document.getElementById('r-box').classList.toggle('on', this.boxMode); toast(this.boxMode ? '▭ Kutu seçimi açık: parmakla kutu çiz.' : 'Kutu seçimi kapalı.'); }
  },
  // En yakın köylü: önce boştakiler, sonra çalışanlar (inşaattakiler hariç)
  pickWorker(x, y, not) {
    let best = null, bd = 1e12;
    for (const u of this.units) {
      if (!u.alive || u.p !== 0 || u.type !== 'koylu' || u.aboard || u.order.k === 'build' || (not && not(u))) continue;
      const d = Math.hypot(u.x - x, u.y - y) * (u.herding ? 3 : u.order.k === 'idle' ? 0.25 : 1);
      if (d < bd) { bd = d; best = u; }
    }
    return best;
  },
  // Merkezden köylü gönder: kaynak türüne eşit dağıt, aynı türün birçok kaynağına yay
  sendVills(kind) {
    const hq = this.selB; if (!hq) return;
    let vills = this.units.filter(u => u.p === 0 && u.alive && u.type === 'koylu' && !u.aboard && u.order.k !== 'build');
    if (!this.sendAll) vills = vills.filter(u => u.order.k === 'idle' && !u.herding);
    if (!vills.length) { toast(this.sendAll ? 'Köylü yok.' : 'Boşta köylü yok. "Hepsi" seçeneğini aç.', 'bad'); return; }
    const kinds = kind === 'esit' ? ['wood', 'food', 'gold'] : [kind], groups = { wood: [], food: [], gold: [] };
    vills.sort((a, b) => Math.hypot(a.x - hq.x, a.y - hq.y) - Math.hypot(b.x - hq.x, b.y - hq.y)).forEach((u, i) => groups[kinds[i % kinds.length]].push(u));
    const near = (k, R) => this.nearRes(hq.x, hq.y, R, k).sort((a, b) => Math.hypot(a.x - hq.x, a.y - hq.y) - Math.hypot(b.x - hq.x, b.y - hq.y));
    const msg = [];
    for (const k of kinds) {
      const l = groups[k]; if (!l.length) continue;
      let tg = [];
      if (k === 'wood') tg = near('tree', 1600).slice(0, Math.max(8, Math.ceil(l.length * 0.7))).map(r => ({ k: 'gather', r }));
      if (k === 'gold') { for (const b of this.blds) if (b.alive && b.p === 0 && b.type === 'degirmen' && b.prog >= 1) for (let i = 0; i < 4; i++) tg.push({ k: 'farm', b }); tg.push(...near('gold', 3000).slice(0, 6).map(r => ({ k: 'gather', r }))); }
      if (k === 'food') {
        for (const b of this.blds) if (b.alive && b.p === 0 && b.type === 'tarla' && b.prog >= 1) for (let i = 0; i < 4; i++) tg.push({ k: 'farm', b });
        tg.push(...near('berry', 1800).slice(0, 12).map(r => ({ k: 'gather', r })), ...near('fish', 1800).slice(0, 6).map(r => ({ k: 'gather', r })));
      }
      if (!tg.length) { toast(`${RICON[k]} için yakında kaynak yok.`, 'bad'); continue; }
      l.forEach((u, i) => { const t = tg[i % tg.length]; u.order = Object.assign({}, t); u.ap = null; u.resume = null; });
      msg.push(`${RICON[k]} ${l.length}`);
    }
    if (msg.length) { toast('🧑‍🌾 Gönderildi: ' + msg.join(' · ')); SFX.click(); }
  },
  farmOf(u) { const o = u.order; return o.k === 'farm' ? o.b : o.k === 'drop' && o.back && o.back.k === 'farm' ? o.back.b : null; },
  // Tarlaya köylü ekle / çıkar
  farmers(b, n) {
    const cur = this.units.filter(u => u.alive && u.p === 0 && this.farmOf(u) === b);
    if (n < 0) { for (const u of cur.slice(0, -n)) u.order = u.order.k === 'drop' ? Object.assign(u.order, { back: null }) : { k: 'idle' }; }
    else for (let i = 0; i < n; i++) { const w = this.pickWorker(b.x, b.y, u => this.farmOf(u) === b); if (!w) { toast('Başka köylü yok.', 'bad'); break; } w.order = { k: 'farm', b }; w.ap = null; w.resume = null; }
    this.panel();
  },
  boardShip(s) {
    const l = this.sel.filter(u => u.alive && !u.machine && !u.aboard);
    for (const u of l) { u.order = { k: 'board', s }; u.ap = null; }
    let cx = 0, cy = 0; for (const u of l) { cx += u.x; cy += u.y; } cx /= l.length; cy /= l.length;
    if (s.order.k === 'idle' && Math.hypot(s.x - cx, s.y - cy) > 260) { const sp = this.nearestSea(cx, cy, 2000, this.shipComp(s)); if (sp) { s.order = { k: 'move', x: sp[0], y: sp[1] }; s.ap = null; } }
    s.fullWarn = 0; this.marker = { x: s.x, y: s.y, t: 1 };
    toast(`⛵ ${l.length} kişi gemiye biniyor (en çok ${DECK}).`); SFX.click();
  },
  idleVillager() {
    const l = this.units.filter(u => u.p === 0 && u.type === 'koylu' && u.order.k === 'idle');
    if (!l.length) { toast('Boşta köylü yok.'); return; }
    this.vi = ((this.vi || 0) + 1) % l.length; const u = l[this.vi];
    this.sel = [u]; this.selB = null; this.cam.x = u.x; this.cam.y = u.y; this.clampCam(); this.panel();
  },
  allArmy() { this.sel = this.units.filter(u => u.p === 0 && u.type !== 'koylu' && !civil(u) && !u.citizen && !u.naval && !u.aboard); this.selB = null; this.panel(); if (this.sel.length) { this.cam.x = this.sel[0].x; this.cam.y = this.sel[0].y; this.clampCam(); } },
  focusHQ() { const b = this.blds.find(b => b.p === 0 && b.type === 'merkez' && b.alive) || this.blds.find(b => b.p === 0 && b.alive); if (b) { this.cam.x = b.x; this.cam.y = b.y; this.clampCam(); this.selB = b; this.sel = []; this.panel(); } },
  setTool(t) { const lk = t && this.tool !== t && this.bLock(0, t); if (lk) { toast(`${lk}: önce merkezden dönem atla.`, 'bad'); return; } this.tool = this.tool === t ? null : t; this.ghost = null; if (t && RWALL[t]) toast('Surun başlayacağı yere bas, bitireceğin yere sürükle.'); else if (t) toast('Binanın yerine dokun.'); this.panel(); },
  placeWall(d) {
    const W = RWALL[this.tool], len = Math.hypot(d.x2 - d.x1, d.y2 - d.y1);
    if (!this.keepTool) { this.tool = null; this.panel(); } // sur çizilince araç kapanır: binalar yine seçilebilir
    if (len < 30) return;
    // Denize, göle, nehre ve su birikintisine sur yapılamaz: ıslak parçalar atlanır
    const parts = Math.ceil(len / 200), segs = [];
    for (let k = 0; k < parts; k++) {
      const a = k / parts, b = (k + 1) / parts, w = { p: 0, x1: lerp(d.x1, d.x2, a), y1: lerp(d.y1, d.y2, a), x2: lerp(d.x1, d.x2, b), y2: lerp(d.y1, d.y2, b), lvl: W.lvl };
      const L = segLen(w); let dry = true;
      for (let q = 0; q <= L && dry; q += 8) { const x = lerp(w.x1, w.x2, q / L), y = lerp(w.y1, w.y2, q / L); if (this.wet(x, y, 8) || this.inBld(x, y, 2)) dry = false; }
      if (dry) segs.push(w);
    }
    if (!segs.length) { toast('🌊 Suya ve binaların üstüne sur yapılamaz.', 'bad'); return; }
    const n = Math.ceil(segs.reduce((a, w) => a + segLen(w), 0) / 10);
    const cost = {}; for (const k in W.cost) cost[k] = W.cost[k] * n;
    if (!this.afford(0, cost)) { toast('Yeterli kaynak yok.', 'bad'); return; }
    this.pay(0, cost);
    const line = this.id();
    for (const w of segs) { w.line = line; w.maxhp = w.hp = Math.round(segLen(w) * W.hp); this.walls.push(w); }
    if (segs.length < parts) toast('🌊 Suya denk gelen parçalar yapılmadı.');
    SFX.drum();
  },
  // Kendi surunu yık: tek parça ya da bütün hat
  razeWall(all) {
    const w0 = this.selW; if (!w0) return;
    const L = all && w0.line ? this.walls.filter(w => w.line === w0.line && w.p === 0) : [w0];
    for (const w of L) { w.hp = 0; w.rubble = false; }
    this.walls = this.walls.filter(w => w.hp > 0 || w.rubble);
    this.selW = null; SFX.crumble(); toast(`🔨 ${L.length} sur parçası yıkıldı.`); this.panel();
  },
  razeBld(b) {
    if (!b || b.p !== 0 || !b.alive) return;
    if (this.razeAsk !== b) { this.razeAsk = b; this.panel(); return; }
    this.razeAsk = null; this.hurtB(b, 1e9); this.selB = null; this.panel();
  },

  /* Üretim (madde: askerini binadan bas) */
  // Basılabilir mi? '' = evet, yoksa sebebi
  lockOf(p, t) {
    const U = RUT[t], P = this.players[p];
    if (U.cul && !U.cul.includes(P.culture)) return 'culture';
    if ((U.age || 1) > (P.age || 1)) return `🔒 ${AGES[U.age].icon} ${AGES[U.age].name}`;
    if (U.king && ((P.kingU && P.kingU.alive) || this.blds.some(b => b.p === p && b.queue.includes('kral')))) return '👑 Kral yaşıyor';
    return '';
  },
  bLock(p, t) { const B = RBT[t] || RWALL[t]; return (B.age || 1) > (this.players[p].age || 1) ? `🔒 ${AGES[B.age].icon} ${AGES[B.age].name}` : ''; },
  // Dönem atla: merkezde araştırma
  advance(b) {
    const P = this.players[b.p], A = AGES[(P.age || 1) + 1];
    if (!A || b.research || this.blds.some(q => q.p === b.p && q.research)) return false;
    if (A.need && this.seatsOf && this.seatsOf(b.p) < A.need) { if (b.p === 0) toast(`${A.name} için en az ${A.need} köy ya da şehri elinde tutmalısın (şu an ${this.seatsOf(b.p)}).`, 'bad'); return false; }
    if (!this.afford(b.p, A.cost)) { if (b.p === 0) toast('Yeterli kaynak yok.', 'bad'); return false; }
    this.pay(b.p, A.cost); b.research = { t: 0, d: A.t };
    if (b.p === 0) { toast(`📜 ${A.name} için hazırlık başladı (${A.t} sn).`); SFX.drum(); this.panel(); }
    return true;
  },
  ageUp(P) {
    P.age = Math.min(AGE_MAX, (P.age || 1) + 1);
    if (P.age === 5) for (const u of this.byP[P.id] || []) if (u.alive && !u.citizen && u.type !== 'koylu' && !civil(u)) { u.maxhp = Math.round(u.maxhp * 1.15); u.hp *= 1.15; u.dmg *= 1.15; }
    for (const b of this.blds) if (b.alive && b.p === P.id) { const k = b.hp / b.maxhp; b.maxhp = Math.round(RBT[b.type].hp * (1 + (P.age - 1) * 0.4)); b.hp = b.maxhp * k; }
    if (P.id === 0) { toast(`${AGES[P.age].icon} ${AGES[P.age].name}na geçtin! ${AGES[P.age].desc}.`, 'good'); SFX.horn(); }
    else if (this.players.length <= 12) toast(`${AGES[P.age].icon} ${P.name} ${AGES[P.age].name}na geçti.`);
  },
  train(b, type, n) {
    const U = RUT[type], P = this.players[b.p];
    const lk = this.lockOf(b.p, type);
    if (lk) { if (b.p === 0) toast(lk === 'culture' ? 'Bu birlik senin milletine ait değil.' : lk, 'bad'); return 0; }
    if (U.king) n = 1;
    let k = 0;
    while (k < n && this.afford(b.p, U.cost)) { this.pay(b.p, U.cost); b.queue.push(type); k++; }
    if (!k && b.p === 0) toast('Yeterli kaynak yok.', 'bad');
    if (b.p === 0) { this.panel(); SFX.coin(); }
    return k;
  },
  cancelTrain(b) { const t = b.queue.pop(); if (!t) return; const P = this.players[b.p]; for (const k in RUT[t].cost) P[k] += RUT[t].cost[k]; this.panel(); },

  /* ================== GÜNCELLEME ================== */
  update(dt) {
    if (!this.active) return;
    dt = Math.min(dt, 0.05) * this.speed;
    if (this.over || dt === 0) { this.hudT = (this.hudT || 0) - 0.02; if (this.hudT <= 0) { this.hud(); this.hudT = 0.5; } return; }
    this.t += dt; Art.t = this.t; Myth.t = this.t;
    // Izgaralar
    this.ugrid = new Map(); this.byP = this.players.map(() => []);
    for (const u of this.units) { const k = this.gk(u.x, u.y, 128); let l = this.ugrid.get(k); if (!l) this.ugrid.set(k, l = []); l.push(u); if (u.alive) { this.byP[u.p].push(u); const fb = this.farmOf(u); if (fb) fb.nW2 = (fb.nW2 || 0) + 1; } }
    // Binalar: inşa, üretim, ok atışı
    for (const b of this.blds) {
      if (!b.alive) continue;
      const B = RBT[b.type], P = this.players[b.p];
      if (b.prog < 1) continue;
      if (b.type === 'merkez') { const g = INCOME * dt; P.wood += g; P.food += g; P.gold += g; if (b.research && (b.research.t += dt) >= b.research.d) { b.research = null; this.ageUp(P); if (this.selB === b) this.panel(); } }
      if (B.work && !B.farm) { b.nW = b.nW2 || 0; b.nW2 = 0; if (b.nW) b.ang = ((b.ang || 0) + dt * (0.9 + Math.min(b.nW, 12) * 0.12)) % 6.2832; }
      if (B.farm) { b.nW = b.nW2 || 0; b.nW2 = 0; }
      if (b.queue.length) {
        const t = b.queue[0];
        if (P.pop >= P.cap && b.p === 0 && !b.warned) { b.warned = true; toast('🏠 Nüfus dolu: bir ev yap (her ev +150 kişi).', 'bad'); }
        if (P.pop < P.cap) {
          b.trainT += dt;
          if (b.trainT >= RUT[t].t) {
            b.trainT = 0; b.warned = false;
            const r = b.rally || { x: b.x, y: b.y + b.h / 2 + 70 };
            for (let k = 0; k < 5 && b.queue.length && P.pop < P.cap; k++) {
              const tt = b.queue.shift();
              let sx = b.x + rand(-b.w / 2.5, b.w / 2.5), sy = b.y + b.h / 2 + rand(10, 22);
              if (RUT[tt].naval) {
                const sp = this.nearestSea(b.x + rand(-60, 60), b.y + b.h / 2 + 60, 600); if (!sp) { b.queue.unshift(tt); break; }
                const u = this.spawnUnit(b.p, tt, sp[0] + rand(-20, 20), sp[1] + rand(-20, 20));
                if (b.rally && this.wet(b.rally.x, b.rally.y)) u.order = { k: 'move', x: b.rally.x + rand(-80, 80), y: b.rally.y + rand(-50, 50) };
                if (P.ai) for (let c = 0; c < 14 && P.pop < P.cap; c++) { const m = this.spawnUnit(b.p, c % 2 ? 'archer' : c % 3 ? 'inf' : 'axe', u.x, u.y); m.aboard = u; m.order = { k: 'aboard' }; u.deck[c] = m; }
                continue;
              }
              const u = this.spawnUnit(b.p, tt, sx, sy);
              const spr = 30 + Math.sqrt(b.queue.length + 1) * 6;
              if (tt === 'koylu' && b.p === 0 && r.res) u.order = { k: 'gather', r: r.res };
              else u.order = { k: tt === 'koylu' || tt === 'elci' ? 'move' : 'amove', x: r.x + rand(-spr, spr), y: r.y + rand(-spr * 0.7, spr * 0.7) };
              if (b.rallyPath && b.rallyPath.length) u.ap = { tx: u.order.x, ty: u.order.y, path: b.rallyPath, pi: 0 };
            }
          }
        }
      }
      if (B.shoot) {
        b.shootT -= dt;
        if (b.shootT <= 0) {
          b.shootT = 1.6;
          const t = this.nearestEnemyUnit(b.x, b.y, b.p, B.shoot);
          if (t) this.shotTp = t.p, this.launch(b.x, b.y - 30, 60, t.x, t.y, 'arrow', b.p, 12);
        }
      }
    }
    this.updGroups(dt); this.updCamps(dt);
    this.pathBudget = 6;
    this.pathT -= dt; if (this.pathT <= 0) { this.pathT = 20; this.pathCache.clear(); }
    for (const u of this.units) if (u.alive) this.updUnit(u, dt);
    this.fogT = (this.fogT || 0) - dt; if (this.fogT <= 0) { this.fogT = 0.25; this.updFog(); }
    this.sepF = !this.sepF; if (this.sepF || this.units.length < 1500) this.separate(this.units.length < 1500 ? 0.3 : 0.5);
    for (const p of this.players) if (p.ai && p.alive) { p.aiT -= dt; if (p.aiT <= 0) { p.aiT = 1; this.ai(p); } }
    for (const p of this.realms) if (p.alive) { p.aiT -= dt; if (p.aiT <= 0) { p.aiT = 1; this.updRealm(p); } }
    this.updProj(dt);
    this.updExtra(dt);
    for (const f of this.fx) { f.life -= dt; f.y -= dt * 10; }
    this.fx = this.fx.filter(f => f.life > 0);
    if (this.marker) { this.marker.t -= dt; if (this.marker.t <= 0) this.marker = null; }
    // Ölüleri ayıkla
    this.cleanT = (this.cleanT || 0) - dt;
    if (this.cleanT <= 0) {
      this.cleanT = 1;
      this.units = this.units.filter(u => u.alive);
      this.sel = this.sel.filter(u => u.alive);
      if (this.blds.some(b => !b.alive)) { this.blds = this.blds.filter(b => b.alive); this.rebuildBGrid(); }
      this.walls = this.walls.filter(w => w.hp > 0 || w.rubble);
      if (this.corpses.length > 2500) this.corpses.splice(0, this.corpses.length - 2500);
      this.checkEnd();
    }
    this.hudT = (this.hudT || 0) - dt; if (this.hudT <= 0) { this.hud(); this.hudT = 0.4; }
  },

  near(u, x, y, d) { return Math.hypot(u.x - x, u.y - y) < d; },
  bldDist(u, b) { const dx = Math.max(0, Math.abs(u.x - b.x) - b.w / 2), dy = Math.max(0, Math.abs(u.y - b.y) - b.h / 2); return Math.hypot(dx, dy); },
  moveTo(u, tx, ty, dt, sp) {
    // Bina etrafından dolaşma noktası
    if (u.detour) {
      const dv = u.detour;
      if ((dv.t -= dt) <= 0 || Math.abs(dv.tx - tx) + Math.abs(dv.ty - ty) > 60) u.detour = null;
      else { if (this.step(u, dv.x, dv.y, dt, sp) || Math.hypot(dv.x - u.x, dv.y - u.y) < 6) u.detour = null; return false; }
    }
    if (this.kita) {
      let ap = u.ap;
      if (ap && Math.abs(ap.tx - tx) + Math.abs(ap.ty - ty) > 200) ap = u.ap = null;
      if (ap) {
        while (ap.pi < ap.path.length && Math.hypot(ap.path[ap.pi][0] - u.x, ap.path[ap.pi][1] - u.y) < 34) ap.pi++;
        if (ap.pi < ap.path.length) { this.step(u, ap.path[ap.pi][0], ap.path[ap.pi][1], dt, sp); return false; }
      }
      const r = this.step(u, tx, ty, dt, sp);
      if (u.blk > 0.8 && !u.ap && this.pathBudget > 0) {
        this.pathBudget--; u.blk = 0;
        const path = this.findPath(u.x, u.y, tx, ty, u.naval);
        if (path && path.length) u.ap = { tx, ty, path, pi: 0 };
      }
      return r;
    }
    return this.step(u, tx, ty, dt, sp);
  },
  step(u, tx, ty, dt, sp) {
    const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy);
    if (d < 3) { u.blk = 0; return true; }
    let st = Math.min(d, (sp || u.speed) * dt);
    // Arazi hızı: sığ su/nehir yavaş, dağ yamacı çok yavaş (atlı ve top daha da), orman biraz yavaş
    if (this.kita && !u.naval && !u.climb) { const tv = this.terr(u.x, u.y); st *= tv >= 5 ? 0.6 : tv === 1 ? 0.9 : 1; const bv = this.BI[((u.y / this.tc) | 0) * this.TW + ((u.x / this.tc) | 0)]; if (bv === 5) st *= 0.7; else if (bv === 1 || bv === 3) st *= 0.85; }
    let nx = u.x + dx / d * st, ny = u.y + dy / d * st;
    if (this.blocked(u, nx, ny)) {
      // Binaya çarptıysa en uygun köşesinden dolaş
      const b = !u.naval && this.inBld(nx, ny, 2);
      if (b && b !== u.ignoreB && !u.detour) {
        let best = null, bd = 1e12;
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const cx = b.x + sx * (b.w / 2 + 12), cy = b.y + sy * (b.h / 2 + 12);
          if (this.inBld(cx, cy, 4) || this.inWater(cx, cy)) continue;
          const c = Math.hypot(cx - u.x, cy - u.y) + Math.hypot(tx - cx, ty - cy); if (c < bd) { bd = c; best = [cx, cy]; }
        }
        if (best) { u.detour = { x: best[0], y: best[1], tx, ty, t: 4 }; return false; }
      }
      // Engelin etrafından kay
      const side = u.slide || (u.slide = Math.random() < 0.5 ? 1 : -1);
      const px = u.x - dy / d * st * side, py = u.y + dx / d * st * side;
      if (!this.blocked(u, px, py)) { nx = px; ny = py; }
      else if (!this.blocked(u, nx, u.y)) ny = u.y;
      else if (!this.blocked(u, u.x, ny)) nx = u.x;
      else { u.slide = -side; u.blk = (u.blk || 0) + dt; return false; }
      u.blk = (u.blk || 0) + dt * 0.7;
    } else { if (u.blk) u.blk = Math.max(0, u.blk - dt * 0.3); if (Math.random() < 0.01) u.slide = null; }
    u.x = nx; u.y = ny; u.ph += st * 0.12; if (Math.abs(dx) > 0.5) u.dir = Math.sign(dx);
    return false;
  },
  blocked(u, x, y) {
    if (x < 10 || y < 10 || x > this.MW - 10 || y > this.MH - 10) return true;
    if (u.naval) { const t = this.terr(x, y); return t !== 4 && t !== 5; }
    if (this.inWater(x, y) || this.hiAt(x, y)) return true;
    if (this.BR && this.brAt(x, y) && !this.brAt(u.x, u.y) && !this.payToll(u)) return true;
    const b = this.inBld(x, y, 2);
    if (b && b !== u.ignoreB) return true;
    const wl = this.wallsNear(x, y); if (wl) for (const w of wl) if (w.hp > 0 && segCross(u.x, u.y, x, y, w)) { u.blockWall = w; return true; }
    return false;
  },
  nearestEnemyUnit(x, y, p, R, f, force) {
    let best = null, bd = R;
    for (const e of this.unitsNear(x, y, R)) { if (!e.alive || !(force ? this.enemyOf(p, e.p) : this.hostile(p, e.p) || (e.angry && this.enemyOf(p, e.p))) || e.type === 'elci' || e.nc || (f && !f(e))) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; } }
    return best;
  },
  nearestEnemyBld(x, y, p, R, force) {
    let best = null, bd = R; const C = 160, gx = (x / C) | 0, gy = (y / C) | 0, n = Math.ceil(R / C) + 1, seen = new Set();
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const l = this.bgrid.get((gx + i) * 10000 + gy + j); if (l) for (const b of l) seen.add(b); }
    for (const b of seen) { if (!b.alive || !(force ? this.enemyOf(p, b.p) : this.hostile(p, b.p))) continue; const d = Math.hypot(b.x - x, b.y - y); if (d < bd) { bd = d; best = b; } }
    return best;
  },
  dropFor(u, kind) {
    let best = null, bd = 1e9;
    for (const b of this.blds) { if (!b.alive || b.p !== u.p || b.prog < 1) continue; const D = RBT[b.type].drop; if (!D || !D.includes(kind)) continue; const d = Math.hypot(b.x - u.x, b.y - u.y); if (d < bd) { bd = d; best = b; } }
    return best;
  },
  updUnit(u, dt) {
    if (u.atkT > 0) u.atkT -= dt;
    if (u.hT > 0) u.hT -= dt;
    u.cdT -= dt;
    if (u.acro) { u.acro.t += dt; if (u.acro.t > u.acro.d) u.acro = null; }
    if (u.climb) return this.updClimb(u, dt);
    const o = u.order;
    u.ignoreB = null;
    if (u.naval) return this.updShip(u, dt, o);
    if (u.aboard) return this.updAboard(u, dt);
    if (o.k === 'board') return this.updBoard(u, dt, o);
    if (o.k === 'post') return this.updPost(u, dt, o);
    if (o.k === 'drill') return this.updDrill(u, dt, o);
    if (u.elev) u.elev = 0;
    if (u.type === 'koylu' && u.herding) { if (o.k === 'idle' || o.k === 'graze' || o.k === 'move' || o.k === 'amove' || o.k === 'attack') return this.updCoban(u, dt, o); u.herding = false; u.tool = null; }
    if (u.type === 'koylu') return this.updVillager(u, dt, o);
    if (u.type === 'kervan') return this.updKervan(u, dt, o);
    if (u.type === 'coban') return this.updCoban(u, dt, o);
    if (u.type === 'koyun') return this.updSheep(u, dt, o);
    if (civil(u)) return this.updCivil(u, dt, o);
    if (o.k === 'escort') return this.updEscort(u, dt, o);
    if (u.citizen) return this.updCitizen(u, dt, o);
    if (u.beast && this.updBeast(u, dt, o)) return;
    // Diyar ve şehir muhafızları: topraklarından ayrılmaz, akından dönen yerine geçer
    if (u.sortie && o.k === 'idle') { u.sortie = false; this.goPost(u); return; }
    if (u.post && !u.sortie && this.updGuard(u, dt, o)) return;
    // Askerler: boştayken ya da saldırı yürüyüşünde yakındaki düşmanı bulur
    u.thinkT -= dt;
    if ((o.k === 'idle' || o.k === 'amove' || (o.k === 'march' && o.g.k === 'amove')) && u.thinkT <= 0) {
      u.thinkT = (o.k === 'amove' ? 0.4 : this.units.length > 2500 ? 1.1 : 0.5) + Math.random() * 0.3;
      const R = u.ranged || u.siege ? Math.min(u.range, 700) : 320, fc = u.p === 0 && o.k === 'amove'; // saldırı yürüyüşü bilinçli bir saldırıdır
      const e = this.nearestEnemyUnit(u.x, u.y, u.p, R, u.ranged || u.siege ? null : landOnly, fc) || (u.siege ? this.nearestEnemyBld(u.x, u.y, u.p, u.range, fc) : this.nearestEnemyBld(u.x, u.y, u.p, 220, fc));
      if (e) { u.prevOrder = o.k === 'amove' || o.k === 'march' ? o : null; u.order = { k: 'attack', t: e, isB: !!e.w }; return; }
    }
    if (o.k === 'march') { this.updMarch(u, dt, o); if (u.blockWall) this.wallHit(u, u.blockWall); u.blockWall = null; return; }
    if (o.k === 'move' || o.k === 'amove') { if (this.moveTo(u, o.x, o.y, dt, o.spd && Math.hypot(o.x - u.x, o.y - u.y) > 60 ? o.spd : 0)) { u.order = { k: 'idle' }; if (o.face) u.dir = o.face; } if (u.blockWall) this.wallHit(u, u.blockWall); u.blockWall = null; return; }
    if (o.k === 'attack') {
      const t = o.t;
      if (!t.alive || (t.hp <= 0) || (!u.ranged && !u.siege && !o.isB && !landOnly(t))) { u.order = u.prevOrder || { k: 'idle' }; u.prevOrder = null; return; }
      const d = o.isB ? this.bldDist(u, t) : Math.hypot(t.x - u.x, t.y - u.y);
      // Hedef değiştir: yakında daha uygun düşman varsa
      if (!o.isB && !u.ranged && d > 120 && u.thinkT <= 0) { u.thinkT = 0.6; const e = this.nearestEnemyUnit(u.x, u.y, u.p, 100, landOnly); if (e) { o.t = e; } }
      if (d <= u.range + (o.isB ? 6 : 0)) {
        u.dir = Math.sign(t.x - u.x) || u.dir;
        if (u.cdT <= 0) {
          u.cdT = u.cd * rand(0.85, 1.15); u.atkT = 0.3;
          if (u.ranged || u.siege) this.shoot(u, t);
          else this.strike(u, t, o.isB);
        }
        // Yakın dövüşte canlı hareket: geri sıçra, yana kaç
        if (!u.ranged && !u.siege && !o.isB && !MOUNT(u) && !u.big) {
          if (!u.st || (u.st.t -= dt) <= 0) { const r = Math.random(); u.st = r < 0.55 ? { k: 'strike', t: rand(0.5, 1) } : r < 0.7 ? { k: 'guard', t: rand(0.4, 0.8) } : r < 0.8 ? { k: 'duck', t: rand(0.3, 0.5) } : r < 0.9 ? { k: 'back', t: rand(0.25, 0.4) } : { k: 'side', t: rand(0.3, 0.5), s: Math.random() < 0.5 ? -1 : 1 }; }
          const ux = (t.x - u.x) / (d || 1), uy = (t.y - u.y) / (d || 1);
          if (u.st.k === 'back') this.moveTo(u, u.x - ux * 30, u.y - uy * 30, dt, u.speed * 0.8);
          else if (u.st.k === 'side') this.moveTo(u, u.x - uy * 30 * u.st.s, u.y + ux * 30 * u.st.s, dt, u.speed * 0.6);
        }
        return;
      }
      // Efsanevi yaratıklar uzaktan zehir tükürür, kaya fırlatır, ateş saçar
      const H = RUT[u.type].hurl;
      if (H && !o.isB && d < H.r && !(u.hT > 0)) { u.hT = H.cd; u.atkT = 0.3; u.dir = Math.sign(t.x - u.x) || u.dir; this.shotTp = t.p, this.launch(u.x, u.y, 40 + (u.fly || 0), t.x, t.y, H.k, u.p, H.dmg * this.aura(u), clamp(d / 450, 0.6, 2)); this.proj[this.proj.length - 1].sp = H.sp; }
      const tx = o.isB ? clamp(u.x, t.x - t.w / 2, t.x + t.w / 2) : t.x, ty = o.isB ? clamp(u.y, t.y - t.h / 2, t.y + t.h / 2) : t.y;
      if (o.isB) u.ignoreB = t;
      this.moveTo(u, tx, ty, dt);
      if (u.blockWall) this.wallHit(u, u.blockWall);
      u.blockWall = null;
      return;
    }
  },
  updCivil(u, dt, o) {
    if (o.k === 'attack') o = u.order = { k: 'move', x: o.t.x, y: o.t.y };
    if (o.k === 'move' || o.k === 'amove') {
      if (this.moveTo(u, o.x, o.y, dt)) { u.order = { k: 'idle' }; if (u.type === 'gocer') this.settle(u); }
      return;
    }
    if (o.k === 'explore') {
      if (!o.tx || this.isExp(o.tx, o.ty) || (o.time = (o.time || 0) + dt) > 90) {
        const t = this.unexploredNear(u.x, u.y, this.compAt(u.x, u.y));
        if (!t) { u.order = { k: 'idle' }; if (u.p === 0 && !this.allExp) { this.allExp = true; toast('🧭 Ulaşılabilen bütün yerler keşfedildi.', 'good'); } return; }
        o.tx = t[0]; o.ty = t[1]; o.time = 0; u.ap = null;
      }
      this.moveTo(u, o.tx, o.ty, dt);
    }
  },
  unexploredNear(x, y, cp) {
    if (cp == null || cp < 0) cp = this.mainComp;
    const fw = this.fw, fh = this.fh; let best = null, bd = 1e12;
    for (let k = 0; k < 160; k++) {
      const c = (Math.random() * fw * fh) | 0; if (this.explored[c]) continue;
      const px = (c % fw + 0.5) * FC, py = (((c / fw) | 0) + 0.5) * FC;
      if (this.kita && (this.terr(px, py) === 4 || this.comp[this.pidx(px, py)] !== cp)) continue;
      if (!this.kita && this.inWater(px, py)) continue;
      const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = [px, py]; }
    }
    return best;
  },
  // Göç: merkezi topla, kervan olarak yeni yere taşı, orada yeniden kur
  migrate(b, wx, wy) {
    if (!b.alive) return;
    const P = this.players[b.p];
    for (const t of b.queue) for (const k in RUT[t].cost) P[k] += RUT[t].cost[k];
    b.queue = []; b.alive = false; P.cap = Math.max(0, P.cap - (RBT[b.type].pop || 0)); this.rebuildBGrid();
    const u = this.spawnUnit(b.p, 'gocer', b.x, b.y + b.h / 2 + 10);
    u.hpRatio = b.hp / b.maxhp; u.hp = u.maxhp * u.hpRatio;
    u.order = { k: 'move', x: wx, y: wy }; this.giveRoute([u]);
    if (b.p === 0) { this.sel = [u]; this.selB = null; this.panel(); toast('🐪 Göç başladı! Kervan varınca yurdu orada kurar.'); SFX.horn(); }
  },
  settle(u) {
    if (!u.alive) return;
    for (let d = 0; d < 520; d += 40) for (let a = 0; a < 6.28; a += d ? 0.5 : 7) {
      const x = u.x + Math.cos(a) * d, y = u.y + Math.sin(a) * d;
      if (!this.canPlace('merkez', x, y)) continue;
      const b = this.addBld(u.p, 'merkez', x, y, true); b.hp = b.maxhp * (u.hpRatio || 1); b.rally = { x, y: y + 110 };
      u.alive = false; this.players[u.p].pop--;
      if (u.p === 0) { this.sel = []; this.selB = b; this.panel(); toast('🏰 Yeni yurt kuruldu!', 'good'); SFX.drum(); }
      return;
    }
    if (u.p === 0) toast('Burası yurt için çok dar. Kervanı daha açık bir yere götür.', 'bad');
  },
  updVillager(u, dt, o) {
    const P = this.players[u.p];
    if (o.k === 'move') { if (this.moveTo(u, o.x, o.y, dt)) u.order = { k: 'idle' }; return; }
    if (o.k === 'idle') {
      // Boştaki yapay zekâ köylüsü kendine iş bulur
      if (P.ai) { u.thinkT -= dt; if (u.thinkT <= 0) { u.thinkT = 1.5; this.aiAssign(P, u); } }
      return;
    }
    if (o.k === 'attack') { const t = o.t; if (!t.alive) { u.order = { k: 'idle' }; return; } const d = o.isB ? this.bldDist(u, t) : Math.hypot(t.x - u.x, t.y - u.y); if (d <= u.range + 4) { if (u.cdT <= 0) { u.cdT = u.cd; u.atkT = 0.3; this.strike(u, t, o.isB); } } else { if (o.isB) u.ignoreB = t; this.moveTo(u, t.x, t.y, dt); } return; }
    if (o.k === 'build') {
      const b = o.b;
      if (!b.alive) { u.order = { k: 'idle' }; return; }
      if (b.prog >= 1) { this.afterBuild(u, b); return; }
      u.ignoreB = b;
      if (!o.at) { const a = (u.id * 2.39996) % 6.2832; o.at = [b.x + Math.cos(a) * (b.w / 2 + 10), b.y + Math.sin(a) * (b.h / 2 + 8)]; }
      if (!o.here) { if (Math.hypot(u.x - o.at[0], u.y - o.at[1]) > 14 && !((u.blk || 0) > 1 && this.bldDist(u, b) < 30)) { this.moveTo(u, o.at[0], o.at[1], dt); return; } o.here = true; }
      u.tool = 'cekic'; u.atkT = u.atkT > 0 ? u.atkT : 0.3; u.dir = Math.sign(b.x - u.x) || 1;
      b.prog = Math.min(1, b.prog + dt / RBT[b.type].bt);
      b.hp = Math.min(b.maxhp, b.hp + b.maxhp * 0.9 * dt / RBT[b.type].bt);
      if (b.prog >= 1) { this.players[b.p].cap = Math.min(MAXPOP, this.players[b.p].cap + (RBT[b.type].pop || 0)); if (b.p === 0) toast(`🏗️ ${RBT[b.type].name} tamamlandı.`, 'good'); this.onBuilt(b); this.afterBuild(u, b); }
      return;
    }
    if (o.k === 'farm') {
      const b = o.b; if (!b.alive) { u.order = { k: 'idle' }; return; }
      const B = RBT[b.type], kind = B.work || 'food';
      if (u.carry.kind !== kind) u.carry = { kind, n: 0 };
      if (u.carry.n >= CARRY) { u.order = { k: 'drop', back: { k: 'farm', b } }; return; }
      u.ignoreB = b;
      let fx, fy;
      if (B.farm) { fx = b.x + (((u.id * 37) % 100) / 100 - 0.5) * b.w * 0.75; fy = b.y + (((u.id * 61) % 100) / 100 - 0.5) * b.h * 0.6; }
      else { const a = (u.id * 2.39996) % 6.2832; fx = b.x + Math.cos(a) * (b.w / 2 + 12); fy = b.y + Math.sin(a) * (b.h / 2 + 10); }
      if (!this.moveTo(u, fx, fy, dt)) return;
      u.tool = kind === 'gold' ? 'gurz' : 'mizrak'; if (u.atkT <= 0) u.atkT = 0.3; if (!B.farm) u.dir = Math.sign(b.x - u.x) || 1;
      u.carry.n += (kind === 'gold' ? RRATE.gold * 0.72 : RRATE.food * 0.9) * dt * (P.ai ? 1.2 : 1);
      return;
    }
    if (o.k === 'gather') {
      let r = o.r;
      const kind = RRES[r.kind];
      if (u.carry.kind && u.carry.kind !== kind) u.carry = { kind, n: 0 };
      if (u.carry.n >= CARRY) { u.order = { k: 'drop', back: { k: 'gather', r } }; return; }
      if (r.amount <= 0) {
        const n = this.nearRes(u.x, u.y, 500, r.kind).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0];
        if (n) { o.r = n; return; }
        if (u.carry.n > 0) u.order = { k: 'drop', back: null }; else u.order = { k: 'idle' };
        return;
      }
      const reach = r.kind === 'fish' ? 40 : r.kind === 'gold' ? 26 : r.kind === 'berry' ? 22 : 18;
      let tx = r.x, ty = r.y;
      if (r.kind === 'fish') { const sh = this.shoreOf(r); tx = sh[0]; ty = sh[1]; }
      if (r.kind === 'fish' ? Math.hypot(tx - u.x, ty - u.y) > 10 && Math.hypot(r.x - u.x, r.y - u.y) > reach : Math.hypot(r.x - u.x, r.y - u.y) > reach) { this.moveTo(u, tx, ty, dt); return; }
      u.carry.kind = kind;
      u.tool = r.kind === 'tree' ? 'balta' : r.kind === 'gold' ? 'gurz' : r.kind === 'berry' ? 'asa' : 'mizrak';
      u.dir = Math.sign(r.x - u.x) || 1; if (u.atkT <= 0) u.atkT = 0.3;
      const g = RRATE[kind] * dt * (P.ai ? 1.2 : 1);
      u.carry.n += g; r.amount -= g;
      if (r.kind === 'tree' && r.amount <= 0) { r.stump = true; if (u.p === 0) SFX.crumble(); }
      return;
    }
    if (o.k === 'drop') {
      const kind = u.carry.kind;
      // Depoyu bir kez seç, yıkılınca yeniden ara
      if (!o.db || !o.db.alive || o.db.p !== u.p) o.db = kind ? this.dropFor(u, kind) : null;
      const b = o.db;
      if (!b) { u.order = { k: 'idle' }; return; }
      u.ignoreB = b;
      if (this.bldDist(u, b) > 10) { this.moveTo(u, b.x, b.y, dt); return; }
      P[kind] += u.carry.n; u.carry.n = 0;
      if (u.p === 0 && Math.random() < 0.3) this.fx.push({ x: u.x, y: u.y - 30, text: '+' + RICON[kind], life: 1 });
      u.order = o.back || { k: 'idle' };
    }
  },
  inWaterNear(u) { return this.inWater(u.x, u.y, 30); },
  /* ---------- Gemiler ---------- */
  slotPos(s, i) { const r = (i / 8) | 0, c = i % 8, d = s.dir || 1; return [s.x + (-44 + c * 12 + r * 4) * d, s.y - 12 + r * 6]; },
  updShip(u, dt, o) {
    const P = this.players[u.p], deck = u.deck;
    for (let i = 0; i < DECK; i++) { const c = deck[i]; if (c && (!c.alive || c.aboard !== u)) deck[i] = null; }
    // Gemide sahibinden kimse kalmadıysa ve düşman varsa gemi onun olur
    let own = 0, foe = null; for (const c of deck) if (c) { if (c.p === u.p) own++; else if (this.enemyOf(c.p, u.p)) foe = c; }
    if (!own && foe) { this.capture(u, foe.p); o = u.order; }
    u.moving = false; u.thinkT -= dt;
    if (P.pirate && o.k === 'move' && u.thinkT <= 0) { u.thinkT = 2; const e = this.nearestEnemyUnit(u.x, u.y, u.p, 1500, e => e.naval && !e.pirate, true); if (e) { u.order = o = { k: 'attack', t: e }; } }
    if (P.pirate && o.k === 'attack' && Math.hypot(u.x - P.home[0], u.y - P.home[1]) > 6000) u.order = o = { k: 'move', x: u.home[0], y: u.home[1] };
    if (o.k === 'move') { u.moving = true; if (this.moveTo(u, o.x, o.y, dt) || (o.near && ((u.blk || 0) > 0.6 || Math.hypot(o.x - u.x, o.y - u.y) < 150))) u.order = { k: 'idle' }; }
    else if (o.k === 'unload') { u.moving = true; if (this.moveTo(u, o.sx, o.sy, dt) || (u.blk || 0) > 1.5 || Math.hypot(o.sx - u.x, o.sy - u.y) < 70) this.unload(u, o.x, o.y); }
    else if (o.k === 'attack') {
      const t = o.t;
      if (!t.alive || (o.isB ? false : !this.enemyOf(u.p, t.p))) u.order = { k: 'idle' };
      else if (t.naval) { if (Math.hypot(t.x - u.x, t.y - u.y) > 95) { u.moving = true; this.moveTo(u, t.x, t.y, dt); } else u.dir = Math.sign(t.x - u.x) || u.dir; }
      else { if (!o.sp || (o.st = (o.st || 0) + dt) > 4) { o.st = 0; o.sp = this.nearestSea(t.x, t.y, 900, this.shipComp(u)) || [u.x, u.y]; } if (Math.hypot(o.sp[0] - u.x, o.sp[1] - u.y) > 50) { u.moving = true; this.moveTo(u, o.sp[0], o.sp[1], dt); } }
    } else if (o.k === 'idle' && u.thinkT <= 0 && P.pirate) { u.thinkT = 2 + Math.random() * 3; if (!u.raidHold) this.updPirateShip(u, P); }
    else if (o.k === 'idle' && u.thinkT <= 0) {
      // Yapay zekâ gemileri yakındaki düşman gemisine saldırır; seninkiler sadece çok yakına gelene
      u.thinkT = 1 + Math.random();
      const R = P.ai ? 3000 : 260;
      const e = this.nearestEnemyUnit(u.x, u.y, u.p, R, e => e.naval);
      if (e && (P.ai || deck.some(c => c && !c.ranged && c.type !== 'koylu'))) u.order = { k: 'attack', t: e };
    }
    for (let i = 0; i < DECK; i++) { const c = deck[i]; if (!c) continue; const [px, py] = this.slotPos(u, i); c.x = px; c.y = py; if (u.moving) { c.ph += dt * 2; c.dir = u.dir; } }
  },
  updBoard(u, dt, o) {
    const s = o.s;
    if (!s.alive || s.p !== u.p || u.machine) { u.order = { k: 'idle' }; return; }
    const d = Math.hypot(s.x - u.x, s.y - u.y);
    if (d < 260) {
      const i = s.deck.indexOf(null);
      if (i < 0) { u.order = { k: 'idle' }; if (u.p === 0 && !s.fullWarn) { s.fullWarn = 1; toast(`Gemi dolu (${DECK} kişi).`, 'bad'); } return; }
      s.deck[i] = u; u.aboard = s; u.order = { k: 'aboard' }; u.ap = null; u.acro = { k: 'jump', t: 0, d: 0.4 };
      return;
    }
    if (!o.sp || (o.st = (o.st || 0) + dt) > 2) { o.st = 0; o.sp = this.nearestLand(s.x, s.y, 900, this.compAt(u.x, u.y)) || [u.x, u.y]; }
    // Kıyıya vardı ama gemi uzakta: gemi askerlere yanaşsın
    if (this.moveTo(u, o.sp[0], o.sp[1], dt) || Math.hypot(o.sp[0] - u.x, o.sp[1] - u.y) < 40) {
      if (s.order.k === 'idle' && d > 260) { s.order = { k: 'move', x: u.x, y: u.y, near: 1 }; s.ap = null; }
    }
  },
  updAboard(u, dt) {
    const s = u.aboard;
    if (!s.alive) { this.killUnit(u); return; }
    if (u.order.k !== 'aboard') u.order = { k: 'aboard' };
    u.thinkT -= dt;
    if (u.type === 'koylu' || civil(u)) return;
    if (u.ranged || u.siege) {
      // Okçular gemiden ok atar
      if (u.thinkT <= 0 && u.cdT <= 0) { u.thinkT = 0.3; const t = this.nearestEnemyUnit(u.x, u.y, u.p, Math.min(u.range, 700), e => e !== s && !e.beast, !!this.players[u.p].pirate); if (t) { u.dir = Math.sign(t.x - u.x) || u.dir; u.cdT = u.cd * rand(0.85, 1.15); u.atkT = 0.3; this.shoot(u, t); } }
      return;
    }
    // Aynı güvertedeki düşmanla göğüs göğüse
    let t = u.deckT && u.deckT.alive && u.deckT.aboard === s ? u.deckT : null;
    if (!t) t = u.deckT = s.deck.find(c => c && c.alive && this.enemyOf(c.p, u.p)) || null;
    if (t) { u.dir = Math.sign(t.x - u.x) || u.dir; if (u.cdT <= 0) { u.cdT = u.cd * rand(0.85, 1.15); u.atkT = 0.3; this.strike(u, t, false); } return; }
    // Yanaşmış düşman gemisine atla
    if (u.thinkT <= 0) {
      u.thinkT = 0.4 + Math.random() * 0.4;
      for (const e of this.unitsNear(s.x, s.y, 150)) {
        if (!e.alive || !e.naval || e === s || !this.enemyOf(e.p, u.p) || Math.hypot(e.x - s.x, e.y - s.y) > 125) continue;
        const i = e.deck.indexOf(null); if (i < 0) continue;
        s.deck[s.deck.indexOf(u)] = null; e.deck[i] = u; u.aboard = e; u.acro = { k: 'jump', t: 0, d: 0.5 };
        if (u.p === 0 || e.p === 0) SFX.clash();
        return;
      }
    }
  },
  unload(s, tx, ty) {
    s.order = { k: 'idle' };
    const list = s.deck.filter(c => c && c.alive && c.p === s.p);
    if (!list.length) return;
    const L = this.nearestLand(s.x, s.y, 600);
    if (!L) { if (s.p === 0) toast('Burada kıyı yok: gemiyi karaya daha yakın götür.', 'bad'); return; }
    for (const c of list) {
      s.deck[s.deck.indexOf(c)] = null; c.aboard = null; c.ap = null;
      c.x = L[0] + rand(-30, 30); c.y = L[1] + rand(-20, 20); if (this.blocked(c, c.x, c.y)) { c.x = L[0]; c.y = L[1]; }
      c.order = { k: 'idle' }; c.acro = { k: 'jump', t: 0, d: 0.4 };
    }
    if (tx != null && !this.wet(tx, ty)) this.formationMove(list, tx, ty, s.p === 0 ? 'move' : 'amove');
    if (s.p === 0) { toast(`⚓ ${list.length} kişi karaya çıktı.`); SFX.drum(); }
  },
  capture(s, np) {
    const op = s.p; this.players[op].pop--; this.players[np].pop++;
    s.p = np; s.color = this.players[np].color; s.hat = this.players[np].hat; s.order = { k: 'idle' }; s.ap = null;
    if (op === 0) { this.sel = this.sel.filter(u => u !== s); toast('🏴 Gemin düşmanın eline geçti!', 'bad'); }
    if (np === 0) { toast('⚓ Düşman gemisi ele geçirildi!', 'good'); SFX.horn(); }
  },
  afterBuild(u, b) {
    const B = RBT[b.type];
    if (u.resume) { u.order = u.resume; u.resume = null; return; } // eski işine dön
    if (B.work) { u.order = { k: 'farm', b }; return; }
    const kinds = B.drop || [];
    const want = kinds.includes('wood') && !kinds.includes('gold') ? 'tree' : kinds.includes('gold') && !kinds.includes('wood') ? 'gold' : kinds.length === 1 && kinds[0] === 'food' ? 'fish' : null;
    if (want) { const r = this.nearRes(b.x, b.y, 500, want).sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y))[0]; if (r) { u.order = { k: 'gather', r }; return; } }
    u.order = { k: 'idle' };
  },
  separate(pf = 0.3) {
    const C = 16, g = new Map();
    for (const u of this.units) { if (!u.alive || u.machine || u.aboard) continue; const k = ((u.x / C) | 0) * 100000 + ((u.y / C) | 0); let l = g.get(k); if (!l) g.set(k, l = []); l.push(u); }
    // Gemiler birbirinin içine girmesin
    const ships = this.units.filter(u => u.alive && u.naval);
    for (let i = 0; i < ships.length; i++) for (let j = i + 1; j < ships.length; j++) {
      const a = ships[i], b = ships[j], dx = b.x - a.x, dy = (b.y - a.y) * 2, d = Math.hypot(dx, dy) || 0.01;
      if (d < 120) { const pu = (120 - d) * 0.05, ux = dx / d * pu, uy = dy / d * pu * 0.5; if (!this.blocked(a, a.x - ux, a.y - uy)) { a.x -= ux; a.y -= uy; } if (!this.blocked(b, b.x + ux, b.y + uy)) { b.x += ux; b.y += uy; } }
    }
    for (const a of this.units) {
      if (!a.alive || a.machine || a.aboard) continue;
      const gx = (a.x / C) | 0, gy = (a.y / C) | 0;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const l = g.get((gx + i) * 100000 + gy + j); if (!l) continue;
        for (const b of l) {
          if (b.id <= a.id) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
          if (d < 11) { const pu = (11 - d) * pf; const ax = a.x - dx / d * pu, ay = a.y - dy / d * pu, bx = b.x + dx / d * pu, by = b.y + dy / d * pu; if (!this.inWater(ax, ay) && !this.inBld(ax, ay)) { a.x = ax; a.y = ay; } if (!this.inWater(bx, by) && !this.inBld(bx, by)) { b.x = bx; b.y = by; } }
        }
      }
    }
  },

  /* ================== SAVAŞ ================== */
  strike(u, t, isB) {
    let dmg = u.dmg * rand(0.85, 1.15) * this.aura(u);
    if (!isB) {
      const tm = MOUNT(t) || t.big;
      if ((u.type === 'spear' || u.type === 'guard' || u.type === 'katafrakt') && tm) dmg *= 2.5;
      if (u.type === 'pike' && tm) dmg *= 3;
      if (u.type === 'deveci' && MOUNT(t)) dmg *= 2; // atlar deveden ürker
      if (!u.acro && Math.random() < 0.25 && !MOUNT(u) && !u.big) u.acro = { k: Math.random() < 0.6 ? 'jump' : 'spin', t: 0, d: 0.4 };
      if (t.st && t.st.k === 'guard') dmg *= 0.3;
      if (t.st && t.st.k === 'duck' && Math.random() < 0.4) return;
      const wk = u.type === 'axe' || u.type === 'berserk' || u.type === 'druzina' ? 'axe' : MOUNT(u) || u.type === 'inf' || u.type === 'samuray' ? 'sword' : 'spear';
      this.hurt(t, dmg, u, wk);
      // Fil: çevresindekileri de ezer
      if (RUT[u.type].splash) for (const e of this.unitsNear(t.x, t.y, RUT[u.type].splash)) if (e !== t && e.alive && !e.naval && !e.aboard && this.enemyOf(u.p, e.p) && Math.hypot(e.x - t.x, e.y - t.y) < RUT[u.type].splash) this.hurt(e, dmg * 0.5, u, 'axe');
    } else this.hurtB(t, dmg * (u.type === 'koylu' ? 0.3 : u.big ? 1.6 : 0.6), u.p);
    if (u.p === 0 || t.p === 0) SFX.clash();
  },
  shoot(u, t) {
    this.shotTp = t.p;
    const d = Math.hypot(t.x - u.x, t.y - u.y), dmg = u.dmg * this.aura(u);
    if (u.siege) {
      const kind = u.type === 'catapult' ? 'rock' : 'ball';
      this.launch(u.x, u.y, 24 + (u.elev || 0), t.x + rand(-20, 20), t.y + rand(-20, 20), kind, u.p, dmg, kind === 'ball' ? clamp(d / 900, 0.4, 1.6) : clamp(d / 500, 0.8, 2.6));
      if (RUT[u.type].splash) this.proj[this.proj.length - 1].sp = RUT[u.type].splash;
      if (kind === 'ball') { SFX.boom(); if (u.type === 'sahi') this.fx.push({ x: u.x + u.dir * 40, y: u.y - 20, smoke: 1, life: 1.2 }); }
      return;
    }
    const bolt = RUT[u.type].bolt, sp = bolt ? 4 + d * 0.012 : 5 + d * 0.022;
    this.launch(u.x + u.dir * 5, u.y, 16 + (u.elev || 0) * 1.6, t.x + rand(-sp, sp), t.y + rand(-sp, sp), bolt ? 'bolt' : 'arrow', u.p, dmg, bolt ? clamp(d / 1000, 0.2, 1.5) : clamp(d / 470, 0.4, 4));
    if (u.p === 0) SFX.arrow();
  },
  // Kral aurası: kralın yanındaki askerler %25 daha sert vurur
  aura(u) { const K = this.players[u.p].kingU; return K && K.alive && K !== u && !K.aboard && (K.x - u.x) * (K.x - u.x) + (K.y - u.y) * (K.y - u.y) < 122500 ? 1.25 : 1; },
  launch(x, y, z, tx, ty, kind, p, dmg, T) {
    T = T || clamp(Math.hypot(tx - x, ty - y) / 470, 0.4, 4);
    const tz = 8;
    this.proj.push({ x, y, z, vx: (tx - x) / T, vy: (ty - y) / T, vz: (tz - z + 0.5 * GRAV * T * T) / T, t: 0, T, kind, p, dmg, tp: this.shotTp });
    this.shotTp = undefined;
  },
  // Mermi yalnız savaşta olunan ya da bilerek hedeflenen tarafa isabet eder (yoldan geçene çarpıp kaza savaşı başlatmaz)
  canHit(q, p) { if (!this.enemyOf(q.p, p)) return false; if (q.tp === p || this.hostile(q.p, p)) return true; const A = this.players[q.p], B = this.players[p]; return !!(A.fauna || B.fauna); },
  updProj(dt) {
    for (const q of this.proj) {
      q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= GRAV * dt;
      if (q.t < q.T) continue;
      q.dead = true;
      if (q.kind === 'arrow' || q.kind === 'bolt') {
        let hit = null, hd = 11;
        for (const e of this.unitsNear(q.x, q.y, 20)) { if (!e.alive || !this.canHit(q, e.p)) continue; const d = Math.hypot(e.x - q.x, e.y - q.y); if (d < hd + (e.machine ? 16 : 0)) { hd = d; hit = e; } }
        const qs = { x: q.x - q.vx * 0.05, y: q.y - q.vy * 0.05, p: q.p };
        if (hit) {
          if (hit.machine) { this.hurt(hit, q.dmg * 0.4, qs, 'arrow'); continue; }
          if (hit.king || hit.big || hit.tough) { this.hurt(hit, q.dmg * (hit.big ? 0.5 : 1), qs, 'arrow'); continue; }
          if (hit.st && hit.st.k === 'duck' && Math.random() < 0.5) continue;
          if (hit.type === 'guard' && Math.random() < 0.5) continue;
          hit.stuck.push({ p: pick(['head', 'body', 'body', 'arm', 'leg']), o: rand(-1, 1), tx: -(Math.sign(q.vx) || 1) * (hit.dir || 1), a: rand(0.15, 0.7) });
          this.hurt(hit, 1e6, qs, 'arrow'); // tek ok öldürür
        } else {
          const b = this.inBld(q.x, q.y, 0); if (b && this.canHit(q, b.p)) this.hurtB(b, q.dmg * 0.25, q.p);
        }
      } else {
        const sp = q.sp || 34;
        for (const e of this.unitsNear(q.x, q.y, sp + 16)) if (e.alive && this.canHit(q, e.p) && Math.hypot(e.x - q.x, e.y - q.y) < sp) this.hurt(e, q.dmg, { x: q.x, y: q.y, p: q.p }, q.kind);
        if (q.sp) for (let i = 0; i < 2; i++) this.fx.push({ x: q.x + rand(-q.sp / 2, q.sp / 2), y: q.y + rand(-q.sp / 3, q.sp / 3), smoke: 1, life: 1.1 });
        const b = this.inBld(q.x, q.y, 12); if (b && this.canHit(q, b.p)) this.hurtB(b, q.dmg * 4, q.p);
        for (const w of this.walls) if (w.hp > 0 && w.p !== undefined && this.canHit(q, w.p) && distToSeg(q.x, q.y, w) < 26) this.hurtWall(w, q.dmg * 4, q.p);
        this.fx.push({ x: q.x, y: q.y, smoke: 1, life: 0.8 });
        if (Math.hypot(q.x - this.cam.x, q.y - this.cam.y) < 900) SFX.boom();
      }
    }
    this.proj = this.proj.filter(q => !q.dead);
  },
  hurt(u, dmg, src, wk) {
    if (!u.alive) return;
    if (src && src.p !== undefined && src.p !== u.p) this.provoke(src.p, u.p);
    if (u.beast && src && src.x !== undefined) { u.hurtBy = src.alive !== undefined ? src : this.nearestEnemyUnit(src.x, src.y, u.p, 900, e => !e.beast && !e.aboard, true); u.hurtT = this.t; u.thinkT = 0; }
    if (u.elev) dmg *= 0.7; // sur ve kule üstündeki korunaklı
    u.hp -= dmg;
    if (u.hp <= 0) this.killUnit(u, src, wk);
  },
  killUnit(u, src, wk) {
    if (!u.alive) return;
    u.alive = false; if (!u.nopop) this.players[u.p].pop--;
    if (u.type === 'kervan') this.robKervan(u, src);
    if (u.king) { const P = this.players[u.p]; P.kingU = null; P.kingDead = true; if (u.p === 0) { toast(`👑 ${u.name} savaşta düştü! Merkezden yeni kral taç giyebilir.`, 'bad'); SFX.horn(); } else if (src && src.p === 0) toast(`👑 ${P.name} hükümdarı ${u.name} öldürüldü!`, 'good'); }
    if (RUT[u.type].boss) this.bossDown(u, src);
    if (u.beast && src && src.p !== undefined && this.players[src.p] && !this.players[src.p].wild) { const m = RUT[u.type].meat || 0; this.players[src.p].food += m; if (src.p === 0 && m) this.fx.push({ x: u.x, y: u.y - 30, text: `+${m} 🍖`, life: 1.6 }); }
    if (RUT[u.type].animal && !MOUNT(u)) { const Q = Myth.Q[u.type]; this.corpses.push({ part: 'whole', x: u.x, y: u.y, z: 0, vz: 0, t0: this.t, rot: 0, dir: u.dir, color: '#fbf7ec', type: 'animal', herd: u.herd, col: Q ? Q.c : u.type === 'penguen' ? '#1e1a18' : u.type === 'timsah' ? '#5a6b3a' : u.type === 'akrep' ? '#8a5a2a' : u.type === 'maymun' ? '#7a5233' : null, sz: Q ? Q.L / 9 : 1, stuck: [] }); return; }
    if (u.big || u.fly) { for (let i = 0; i < 3; i++) this.fx.push({ x: u.x + rand(-20, 20), y: u.y - rand(0, 20), smoke: 1, life: 1.2 }); return; }
    if (u.aboard) { const i = u.aboard.deck.indexOf(u); if (i >= 0) u.aboard.deck[i] = null; this.fx.push({ x: u.x + rand(-20, 20), y: u.y + 26, splash: 1, life: 1 }); return; }
    if (u.naval) {
      for (const c of u.deck) if (c && c.alive) this.killUnit(c); // batan gemideki herkes boğulur
      for (let i = 0; i < 3; i++) this.fx.push({ x: u.x + rand(-40, 40), y: u.y, smoke: 1, life: 1.4 });
      for (let i = 0; i < 4; i++) this.fx.push({ x: u.x + rand(-60, 60), y: u.y + rand(0, 20), splash: 1, life: 1.5 });
      if (u.p === 0) toast('🌊 Bir gemin battı!', 'bad');
      return;
    }
    if (u.machine) { this.fx.push({ x: u.x, y: u.y, smoke: 1, life: 1.2 }); return; }
    const dir = src ? (Math.sign(u.x - src.x) || 1) : (Math.random() < 0.5 ? 1 : -1);
    const r = Math.random();
    let parts = ['whole'];
    if (wk === 'axe') parts = r < 0.5 ? ['headless', 'head'] : r < 0.8 ? ['upper', 'lower'] : ['head', 'torso', 'lower'];
    else if (wk === 'sword') parts = r < 0.3 ? ['headless', 'head'] : r < 0.55 ? ['upper', 'lower'] : ['whole'];
    else if (wk === 'ball' || wk === 'rock') parts = r < 0.6 ? ['head', 'torso', 'lower'] : ['upper', 'lower'];
    const C = this.corpses, busy = (x, y) => { for (let i = C.length - 1, n = 0; i >= 0 && n < 400; i--, n++) { const c = C[i]; if (Math.abs(c.x - x) < 15 && Math.abs(c.y - y) < 7) return true; } return false; };
    for (const part of parts) {
      const fly = part === 'head' ? 40 : part === 'upper' || part === 'torso' ? 18 : 6;
      let px = u.x + dir * rand(0, fly), py = u.y + rand(-fly / 3, fly / 3);
      // başka bir cesedin üstüne düşmesin: yanına kayar
      for (let k = 1; k <= 14 && busy(px, py); k++) { const a = rand(0, 6.283); px = u.x + dir * rand(0, fly) + Math.cos(a) * k * 8; py = u.y + Math.sin(a) * k * 4; }
      const lie = part === 'whole' || part === 'headless', back = Math.random() < 0.4; // sırt üstü ya da yüz üstü
      this.corpses.push({ part, x: px, y: py, z: 0, vz: 0, t0: this.t, rot: lie ? (back ? -dir : dir) * (Math.PI / 2 + rand(-0.22, 0.22)) : dir * rand(1, 3), dir: u.dir, color: u.color, hat: u.hat, skin: u.skin, type: u.type === 'koylu' ? 'inf' : MOUNT(u) ? 'cav' : (RUT[u.type].art && RUT[u.type].art.type) || (RUT[u.type].art ? 'inf' : u.type), stuck: u.stuck });
    }
  },
  hurtB(b, dmg, ap) {
    if (!b.alive) return;
    if (ap !== undefined) this.provoke(ap, b.p);
    b.hp -= dmg;
    if (b.hp <= 0) {
      b.alive = false; const P = this.players[b.p];
      if (b.prog >= 1) P.cap = Math.max(0, P.cap - (RBT[b.type].pop || 0));
      for (let i = 0; i < 4; i++) this.fx.push({ x: b.x + rand(-b.w / 3, b.w / 3), y: b.y + rand(-b.h / 3, b.h / 3), smoke: 1, life: rand(1, 2) });
      this.ruins = this.ruins || []; this.ruins.push({ x: b.x, y: b.y, w: b.w, h: b.h });
      if (b.p === 0) toast(`🔥 ${RBT[b.type].name} yıkıldı!`, 'bad');
      SFX.crumble();
    }
  },
  hitWall(u, w) { if (u.cdT <= 0) { u.cdT = u.cd; u.atkT = 0.3; this.hurtWall(w, u.dmg * (w.lvl === 3 ? 0.15 : 0.35), u.p); } },
  hurtWall(w, dmg, ap) { if (ap !== undefined && w.p !== undefined) this.provoke(ap, w.p); w.hp -= dmg; if (w.hp <= 0) { w.hp = 0; w.rubble = true; SFX.crumble(); } },

  /* ================== SURLAR, YÜRÜYÜŞ, ORDUGÂH ================== */
  wallH(w) { return w.lvl === 3 ? 40 : w.lvl === 2 ? 26 : 8; },
  // Sura dokunma: hem dibine hem görünen üst kısmına dokunmak sayılır
  wallAt(x, y, p) { let best = null, bd = 40; for (const w of this.walls) if (w.hp > 0 && w.p === p) { const d = Math.min(distToSeg(x, y, w), distToSeg(x, y + this.wallH(w), w), distToSeg(x, y + this.wallH(w) / 2, w)); if (d < bd) { bd = d; best = w; } } return best; },
  climber(u) { return !u.ranged && !u.siege && !u.machine && !u.naval && !MOUNT(u) && !u.big && u.type !== 'koylu' && !civil(u) && !u.king; },
  // Düşman suruna çarpan piyade: ip fırlatıp tırmanır; diğerleri vurur
  wallHit(u, w) {
    if (!w || w.hp <= 0 || !this.enemyOf(u.p, w.p)) return;
    if (!this.hostile(u.p, w.p) && !(u.p === 0 && (u.order.k === 'amove' || u.order.k === 'attack'))) return; // barıştaki surlara dokunma
    if (this.climber(u) && !u.climb && Math.random() < 0.35) {
      const dx = w.x2 - w.x1, dy = w.y2 - w.y1, L = Math.hypot(dx, dy) || 1, t = clamp(((u.x - w.x1) * dx + (u.y - w.y1) * dy) / (L * L), 0.02, 0.98);
      const px = w.x1 + dx * t, py = w.y1 + dy * t, nx = -dy / L, ny = dx / L, side = Math.sign((u.x - px) * nx + (u.y - py) * ny) || 1;
      const lx = px - nx * side * 24, ly = py - ny * side * 24;
      if (!this.inWater(lx, ly) && !this.hiAt(lx, ly) && !this.inBld(lx, ly, 4)) { u.climb = { w, t: 0, d: w.lvl === 3 ? 3.4 : w.lvl === 1 ? 1.2 : 2.4, sx: u.x, sy: u.y, px, py, lx, ly, h: this.wallH(w) + 6 }; u.dir = Math.sign(px - u.x) || u.dir; if (u.p === 0 || w.p === 0) SFX.click(); return; }
    }
    this.hitWall(u, w);
  },
  updClimb(u, dt) {
    const c = u.climb; c.t += dt; const p = c.t / c.d;
    if (c.w.hp <= 0 && p < 0.8) { u.climb = null; u.elev = 0; return; } // sur yıkıldı: düştü
    if (p < 0.3) { u.elev = 0; u.atkT = Math.max(u.atkT, 0.1); }
    else if (p < 0.8) { const k = (p - 0.3) / 0.5; u.x = lerp(c.sx, c.px, k); u.y = lerp(c.sy, c.py, k); u.elev = c.h * k; u.ph += dt * 8; }
    else if (p < 1) { const k = (p - 0.8) / 0.2; u.x = lerp(c.px, c.lx, k); u.y = lerp(c.py, c.ly, k); u.elev = c.h * (1 - k); }
    else { u.x = c.lx; u.y = c.ly; u.elev = 0; u.climb = null; u.ap = null; u.detour = null; }
  },
  // Askerleri surun üstüne diz
  postOnWalls(list, w0, wx, wy) {
    const ws = this.walls.filter(w => w.hp > 0 && w.p === w0.p && distToSeg(wx, wy, w) < 700).sort((a, b) => distToSeg(wx, wy, a) - distToSeg(wx, wy, b));
    let cx = 0, cy = 0; for (const u of list) { cx += u.x; cy += u.y; } cx /= list.length; cy /= list.length;
    const slots = [];
    for (const w of ws) {
      const dx = w.x2 - w.x1, dy = w.y2 - w.y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = (w.x1 + w.x2) / 2, my = (w.y1 + w.y2) / 2, side = Math.sign((cx - mx) * nx + (cy - my) * ny) || 1;
      for (let d = 8; d < L - 4; d += 15) { const x = w.x1 + dx * d / L, y = w.y1 + dy * d / L; slots.push({ x, y, ax: x + nx * side * 20, ay: y + ny * side * 20, w, face: Math.sign(-nx * side) || 1, dd: Math.hypot(x - wx, y - wy) }); }
    }
    slots.sort((a, b) => a.dd - b.dd);
    const us = list.slice().sort((a, b) => (b.ranged ? 1 : 0) - (a.ranged ? 1 : 0));
    let n = 0;
    for (const u of us) { const s0 = slots[n]; if (!s0 || MOUNT(u) || u.machine || u.big) { this.battleLine([u], s0 ? s0.ax : wx, s0 ? s0.ay : wy, 'move'); continue; } n++; u.order = { k: 'post', x: s0.x, y: s0.y, ax: s0.ax, ay: s0.ay, elev: this.wallH(s0.w), w: s0.w, face: s0.face }; u.ap = null; }
    toast(`🧱 ${n} asker sura çıkıyor.`); SFX.click();
  },
  // Nöbet: yerinden ayrılmaz, menzildeki düşmana vurur (sur, kule, kapı)
  updPost(u, dt, o) {
    if ((o.w && o.w.hp <= 0) || (o.b && !o.b.alive)) { u.elev = 0; u.order = { k: 'idle' }; return; }
    if (!o.on) {
      const tx = o.ax === undefined ? o.x : o.ax, ty = o.ay === undefined ? o.y : o.ay;
      if (o.b) u.ignoreB = o.b;
      if (this.moveTo(u, tx, ty, dt) || Math.hypot(tx - u.x, ty - u.y) < 8) { o.on = true; if (o.face) u.dir = o.face; }
      else { o.tt = (o.tt || 0) + dt; if (o.tt > 40) o.on = true; return; }
    }
    u.x = o.x; u.y = o.y; u.elev = o.elev || 0;
    u.thinkT -= dt;
    const far = u.ranged || u.siege, R = far ? Math.min(u.range * (u.elev ? 1.25 : 1), 900) : 52;
    if (u.thinkT <= 0) { u.thinkT = 0.35 + Math.random() * 0.3; o.t = this.nearestEnemyUnit(u.x, u.y, u.p, R) || (far ? this.nearestEnemyBld(u.x, u.y, u.p, Math.min(R, 500)) : null); }
    const t = o.t;
    if (t && t.alive) {
      const isB = !RUT[t.type];
      const d = isB ? this.bldDist(u, t) : Math.hypot(t.x - u.x, t.y - u.y);
      if (d <= R + 4) { u.dir = Math.sign(t.x - u.x) || u.dir; if (u.cdT <= 0) { u.cdT = u.cd * rand(0.85, 1.15); u.atkT = 0.3; if (far) this.shoot(u, t); else this.strike(u, t, isB); } }
      else o.t = null;
    } else if (o.face) u.dir = o.face;
  },
  // Ordugâhta talim: eşleşip kılıç sallar, düşman gelirse savaşır
  updDrill(u, dt, o) {
    if (!o.on) { if (this.moveTo(u, o.x, o.y, dt) || Math.hypot(o.x - u.x, o.y - u.y) < 8) o.on = true; else { o.tt = (o.tt || 0) + dt; if (o.tt > 40) o.on = true; } return; }
    if (o.face) u.dir = o.face;
    if (!o.rest) { o.sw = (o.sw || rand(0, 1)) - dt; if (o.sw <= 0) { o.sw = rand(0.6, 1.4); u.atkT = 0.3; if (Math.random() < 0.15 && !MOUNT(u)) u.acro = { k: Math.random() < 0.6 ? 'jump' : 'spin', t: 0, d: 0.4 }; } }
    u.thinkT -= dt;
    if (u.thinkT <= 0) { u.thinkT = 0.6 + Math.random() * 0.4; const e = this.nearestEnemyUnit(u.x, u.y, u.p, u.ranged ? Math.min(u.range, 700) : 380, u.ranged ? null : landOnly); if (e) { u.prevOrder = o; o.on = false; u.order = { k: 'attack', t: e, isB: false }; } }
  },
  // Yol boyunca konum ve yön (s<0: başlangıcın gerisi)
  pathAt(G, s) {
    const P = G.pts, C = G.cum;
    if (s <= 0) { const dx = P[1][0] - P[0][0], dy = P[1][1] - P[0][1], L = Math.hypot(dx, dy) || 1; return [P[0][0] + dx / L * s, P[0][1] + dy / L * s, dx / L, dy / L]; }
    let i = G.hint || 0; while (i > 0 && C[i] > s) i--; while (i < P.length - 2 && C[i + 1] < s) i++; G.hint = i;
    const dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], L = Math.hypot(dx, dy) || 1, k = clamp((s - C[i]) / L, 0, 1);
    return [P[i][0] + dx * k, P[i][1] + dy * k, dx / L, dy / L];
  },
  // Uzun yürüyüş: uzun bir kol halinde bölük bölük (5 yan yana, 4 sıra = 20 kişilik bölük), varınca savaş düzenine açılır
  marchArmy(list, slots, k, spd, wx, wy, cx, cy, face, camp) {
    const path = this.findPath(cx, cy, wx, wy, false);
    const pts = [[cx, cy]].concat(path && path.length ? path : []);
    const last = pts[pts.length - 1]; if (Math.hypot(last[0] - wx, last[1] - wy) > 20) pts.push([wx, wy]);
    if (pts.length < 2) pts.push([wx + 1, wy]);
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const G = { id: this.id(), pts, cum, L: cum[cum.length - 1], s: 0, spd: spd * 0.95, k, camp, n: list.length };
    const fin = new Map(slots.map(([u, x, y]) => [u, [x, y]]));
    const ORDER = ['guard', 'pike', 'spear', 'druzina', 'samuray', 'inf', 'jaguar', 'berserk', 'axe', 'archer', 'xbow', 'cokonu'];
    const cav = list.filter(u => MOUNT(u) && !u.king), mainU = list.filter(u => !MOUNT(u) && !u.machine && !u.big).sort((a, b) => (ORDER.indexOf(a.type) + 99) % 99 - (ORDER.indexOf(b.type) + 99) % 99);
    const heavy = list.filter(u => (u.machine || u.big) && !u.king), king = list.filter(u => u.king);
    const half = Math.ceil(cav.length / 2), col = [...cav.slice(0, half), ...king, ...mainU, ...heavy, ...cav.slice(half)];
    let back = 0, i = 0;
    const put = (grp, w, sp) => {
      const rows = Math.ceil(grp.length / w);
      grp.forEach((u, j) => { const r = Math.floor(j / w), c = j % w, f = fin.get(u) || [wx, wy]; u.order = { k: 'march', g: G, back: back + r * sp + Math.floor(r / 4) * 30, lat: (c - (w - 1) / 2) * sp, fx: f[0], fy: f[1], face }; u.ap = null; u.detour = null; });
      i += grp.length; back += rows * sp + Math.floor((rows - 1) / 4) * 30 + 34;
    };
    // bölükleri türüne göre grupla ki kol düzenli olsun
    const groups = []; let cur = null;
    for (const u of col) { const key = MOUNT(u) ? 'm' : u.machine || u.big ? 'h' : u.ranged ? 'r' : 'i'; if (!cur || cur.key !== key) groups.push(cur = { key, l: [] }); cur.l.push(u); }
    for (const g of groups) put(g.l, g.key === 'h' ? 2 : g.key === 'm' ? 4 : 5, g.key === 'h' ? 46 : g.key === 'm' ? 24 : 18);
    G.len = back;
    this.groups.push(G);
  },
  updMarch(u, dt, o) {
    const G = o.g, sp = G.s - o.back;
    if (sp >= G.L) { u.order = { k: G.k, x: o.fx, y: o.fy, face: o.face, spd: G.spd }; u.ap = null; return; }
    const [px, py, dx, dy] = this.pathAt(G, sp), tx = px - dy * o.lat, ty = py + dx * o.lat, d = Math.hypot(tx - u.x, ty - u.y);
    o.lag = d;
    if (d > 3) this.moveTo(u, tx, ty, dt, G.spd * (d > 40 ? 1.7 : d > 12 ? 1.15 : 1));
  },
  updGroups(dt) {
    for (const G of this.groups) {
      let n = 0, lag = 0; G.s0 = G.s;
      for (const u of this.units) if (u.alive && u.order.g === G) { n++; if (u.order.lag > 110 && G.s - u.order.back > -20) lag++; }
      if (!n) { G.dead = true; continue; }
      G.s += G.spd * dt * (lag > n * 0.3 ? 0.25 : 1);
    }
    if (this.groups.some(G => G.dead)) this.groups = this.groups.filter(G => !G.dead);
  },
  /* ---------- Ordugâh ---------- */
  newCamp(list, wx, wy) { const C = { id: this.id(), p: list[0].p, x: wx, y: wy, units: list.slice(), state: 'pending', t: 0, fx: 1, fy: 0 }; this.camps.push(C); return C; },
  updCamps(dt) {
    for (const C of this.camps) {
      if (C.dead) continue;
      if (C.state === 'pending') {
        const al = C.units.filter(u => u.alive); if (!al.length) { C.dead = true; continue; }
        const here = al.filter(u => u.order.k === 'idle' && Math.hypot(u.x - C.x, u.y - C.y) < 1100).length;
        const going = al.filter(u => u.order.k === 'march' || u.order.k === 'move' || u.order.k === 'amove').length;
        if (here && (here >= al.length * 0.85 || (C.t += dt) > 45)) this.setupCamp(C);
        else if (!here && !going) C.dead = true; // başka emir verildi
        continue;
      }
      C.chk = (C.chk || 0) - dt; if (C.chk > 0) continue; C.chk = 2;
      let n = 0; for (const u of this.units) if (u.alive && ((u.order.camp === C) || (u.prevOrder && u.prevOrder.camp === C))) n++;
      C.n = n; if (!n) { C.empty = (C.empty || 0) + 2; if (C.empty > 16) C.dead = true; } else C.empty = 0;
    }
    if (this.camps.length > 60) this.camps = this.camps.filter(C => !C.dead);
  },
  setupCamp(C) {
    const us = C.units.filter(u => u.alive && !u.aboard && !u.naval && Math.hypot(u.x - C.x, u.y - C.y) < 1100), n = us.length;
    if (!n) { C.dead = true; return; }
    let cx = 0, cy = 0; for (const u of us) { cx += u.x; cy += u.y; } cx /= n; cy /= n; C.x = cx; C.y = cy;
    let spread = 0; for (const u of us) spread = Math.max(spread, Math.hypot(u.x - cx, u.y - cy));
    const R = clamp(Math.max(Math.sqrt(n) * 36 + 170, Math.min(spread + 40, 1000)), 230, 1000); C.R = R; // asker sayısıyla orantılı
    const fa = Math.atan2(C.fy, C.fx), NS = Math.max(14, Math.round(2 * Math.PI * R / 140) & ~1), P = C.p, gw = 36;
    const pt = i => [cx + Math.cos(fa + i / NS * 2 * Math.PI) * R, cy + Math.sin(fa + i / NS * 2 * Math.PI) * R];
    // kamp yerindeki ağaçları kes
    for (const r of this.nearRes(cx, cy, R + 30)) if (r.kind === 'tree' && Math.hypot(r.x - cx, r.y - cy) < R + 30) { r.amount = 0; r.gone = 1; }
    C.walls = [];
    for (let i = 0; i < NS; i++) {
      let [x1, y1] = pt(i), [x2, y2] = pt(i + 1); const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
      if (i === 0 || i === NS / 2) { x1 += ux * gw; y1 += uy * gw; }
      if (i === NS - 1 || i === NS / 2 - 1) { x2 -= ux * gw; y2 -= uy * gw; }
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      if (this.wet(mx, my) || this.hiAt(mx, my) || this.inBld(mx, my, 10)) continue;
      const w = { p: P, x1, y1, x2, y2, lvl: 2, camp: C }; w.maxhp = w.hp = Math.round(segLen(w) * RWALL.sur.hp); this.walls.push(w); C.walls.push(w);
    }
    // Kuleler (çaprazlarda) ve kapılar (önde ve arkada)
    C.towers = [];
    for (let k = 0; k < 4; k++) { const a = fa + Math.PI / 4 + k * Math.PI / 2, x = cx + Math.cos(a) * (R - 22), y = cy + Math.sin(a) * (R - 22); if (!this.wet(x, y, 20) && !this.hiAt(x, y) && !this.inBld(x, y, 20)) C.towers.push(this.addBld(P, 'kkule', x, y, true)); }
    const gates = [0, Math.PI].map(d => { const a = fa + d; return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, ox: Math.cos(a), oy: Math.sin(a) }; });
    // Çadırlar ve kamp ateşleri
    const rnd = seeded(C.id * 7919), free = (x, y) => !this.wet(x, y, 16) && !this.hiAt(x, y) && !this.inBld(x, y, 16);
    const gateOk = a => { const d1 = Math.abs(Math.atan2(Math.sin(a - fa), Math.cos(a - fa))); return d1 > 0.42 && d1 < Math.PI - 0.42; };
    C.tents = []; C.fires = [];
    const nt = clamp(Math.ceil(n / 6), 5, 60);
    for (let k = 0, tr = 0; k < nt && tr < nt * 8; tr++) { const a = rnd() * 6.283, r = R * (0.55 + rnd() * 0.3), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (!gateOk(a) || !free(x, y) || C.tents.some(t => Math.hypot(t[0] - x, t[1] - y) < 46)) continue; C.tents.push([x, y, 34 + rnd() * 14]); k++; }
    const nf = clamp(Math.ceil(n / 18), 2, 16);
    for (let k = 0, tr = 0; k < nf && tr < nf * 8; tr++) { const a = rnd() * 6.283, r = R * (0.25 + rnd() * 0.25), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (!gateOk(a) || !free(x, y)) continue; C.fires.push([x, y]); k++; }
    C.hq = [cx - Math.cos(fa) * R * 0.35, cy - Math.sin(fa) * R * 0.35];
    // Görevler
    const melee = us.filter(u => this.climber(u)).sort((a, b) => (['guard', 'pike', 'spear'].includes(b.type) ? 1 : 0) - (['guard', 'pike', 'spear'].includes(a.type) ? 1 : 0));
    const ranged = us.filter(u => u.ranged && !MOUNT(u)), guns = us.filter(u => u.machine), rest = us.filter(u => !melee.includes(u) && !ranged.includes(u) && !guns.includes(u));
    const post = (u, o) => { u.order = Object.assign({ k: 'post', camp: C }, o); u.ap = null; u.prevOrder = null; };
    // kapı nöbetçileri: kapının iki yanında
    for (const g of gates) for (const sd of [-1, 1]) { const u = melee.shift(); if (!u) break; const tx = -g.oy, ty = g.ox, x = g.x - g.ox * 22 + tx * sd * (gw + 8), y = g.y - g.oy * 22 + ty * sd * (gw + 8); post(u, { x, y, face: Math.sign(g.ox) || 1 }); }
    // kulelerde okçular
    for (const b of C.towers) for (const sd of [-1, 1]) { const u = ranged.shift(); if (!u) break; post(u, { x: b.x + sd * 6, y: b.y + b.h / 2 - 2, ax: b.x + sd * 6, ay: b.y + b.h / 2 + 14, elev: 50, b, face: sd }); }
    // surlarda nöbet: kalan okçular ve piyadelerin bir kısmı
    const slots = [];
    for (const w of C.walls) { const L = segLen(w); for (let d = 14; d < L - 10; d += 36) { const x = lerp(w.x1, w.x2, d / L), y = lerp(w.y1, w.y2, d / L), ix = cx - x, iy = cy - y, il = Math.hypot(ix, iy) || 1; slots.push({ x, y, ax: x + ix / il * 22, ay: y + iy / il * 22, w, face: Math.sign(-ix) || 1 }); } }
    // surlara bütün okçular, çevreye eşit aralıkla
    const onWall = ranged.slice(0, slots.length), step = Math.max(1, slots.length / Math.max(1, onWall.length));
    onWall.forEach((u, i) => { const s0 = slots[Math.floor(i * step) % Math.max(1, slots.length)]; if (s0) post(u, { x: s0.x, y: s0.y, ax: s0.ax, ay: s0.ay, elev: this.wallH(s0.w), w: s0.w, face: s0.face }); });
    melee.push(...ranged.slice(onWall.length));
    // mancınık ve toplar: surun hemen arkasında, kapıların arasına eşit dağılmış mevzilerde, dışarıya bakar
    guns.forEach((u, i) => { const a = fa + Math.PI / Math.max(2, guns.length) + i / guns.length * 2 * Math.PI, r = R - 62, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; post(u, { x, y, face: Math.sign(Math.cos(a)) || 1 }); });
    // piyade: ön kapıya bakan saflar halinde, bölük bölük
    const tx = -Math.sin(fa), ty = Math.cos(fa), cols = clamp(Math.ceil(Math.sqrt(melee.length * 2.5)), 4, Math.max(4, Math.floor(R * 1.1 / 18))), rows = Math.ceil(melee.length / cols);
    const tg = [cx + Math.cos(fa) * R * 0.28, cy + Math.sin(fa) * R * 0.28], face = Math.sign(Math.cos(fa)) || 1;
    melee.forEach((u, i) => { const c = i % cols, r = Math.floor(i / cols), d = (rows - 1) / 2 - r, x = tg[0] + tx * (c - (cols - 1) / 2) * 18 + Math.cos(fa) * d * 22 * 0.6, y = tg[1] + ty * (c - (cols - 1) / 2) * 18 + Math.sin(fa) * d * 22 * 0.6; u.order = { k: 'drill', x, y, face, camp: C }; u.ap = null; u.prevOrder = null; });
    // atlılar, toplar, kral: arka tarafta dinlenir
    rest.forEach((u, i) => { const a = fa + Math.PI + (i % 9 - 4) * 0.12, r = R * (u.king ? 0.35 : 0.2 + (Math.floor(i / 9) % 4) * 0.12); u.order = { k: 'drill', x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, rest: 1, face: Math.sign(Math.cos(fa)) || 1, camp: C }; u.ap = null; u.prevOrder = null; });
    C.state = 'built';
    if (C.p === 0) { toast(`⛺ Ordugâh kuruldu: tahta sur, ${C.towers.length} kule, kapılarda nöbetçiler, talimde ${melee.length} asker.`, 'good'); SFX.drum(); }
  },
  campItems(x, C, list, inV) {
    if (!C.n && C.empty > 0 && C.empty > 16) return;
    const col = this.players[C.p].color;
    for (const [tx, ty, w] of C.tents) if (inV(tx, ty)) list.push({ y: ty, d: () => BA.tent(x, tx, ty, w, w * 0.68, col) });
    for (const [fx, fy] of C.fires) if (inV(fx, fy)) list.push({ y: fy, d: () => { Art.drawProp(x, { type: 'fire', x: fx, y: fy }, false); if (Math.random() < 0.02) this.fx.push({ x: fx, y: fy - 20, smoke: 1, life: 1 }); } });
    if (C.hq && inV(C.hq[0], C.hq[1])) list.push({ y: C.hq[1], d: () => { BA.pavilion(x, C.hq[0], C.hq[1], 64, 60, col); BA.flag(x, C.hq[0], C.hq[1] - 62, 22, col, true); } });
  },

  /* ================== EFSANEVİ DİYARLAR VE ŞEHİR DEVLETİ ================== */
  spawnRealms() {
    const bases = this.players.map(p => p.base).filter(Boolean), taken = [];
    const dry = (cx, cy, r, sq) => {
      if (!this.bigLand(cx, cy)) return false;
      const n = 8;
      for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { if (!sq && i * i + j * j > n * n) continue; const x = cx + i / n * r, y = cy + j / n * r; if (x < 200 || y < 200 || x > this.MW - 200 || y > this.MH - 200 || this.terr(x, y) >= 4 || this.hiAt(x, y)) return false; }
      return true;
    };
    // Bütün üslerden (ve birbirinden) en uzak, çevresi kuru kara olan yer
    const me = this.players[0].base;
    const site = (r, sq, far, bio) => {
      let best = null, bs = -1e12;
      for (let k = 0; k < (bio === undefined ? 2500 : 9000); k++) {
        const x = rand(r + 300, this.MW - r - 300), y = rand(r + 300, this.MH - r - 300);
        if (bio !== undefined && this.bio(x, y) !== bio) continue;
        let d = 1e12; for (const b of bases) d = Math.min(d, Math.hypot(b[0] - x, b[1] - y) - r); for (const t of taken) d = Math.min(d, Math.hypot(t[0] - x, t[1] - y) - t[2] - r);
        if (far) d = Math.min(d, 4000) + Math.hypot(me[0] - x, me[1] - y); // kıtanın senden en uzak ucu
        if (d <= bs || !dry(x, y, r, sq)) continue; best = [x, y]; bs = d;
      }
      if (best) taken.push([best[0], best[1], r]);
      return best;
    };
    const mk = o => { const p = Object.assign({ id: this.players.length, ai: false, alive: true, pop: 0, cap: 0, wood: 1e6, food: 1e6, gold: 1e6, age: 1, kingU: null, aiT: rand(0, 1), wave: 0, attackT: 1e9, hat: 'yok', culture: 'Türk', roster: [], regenT: 5 }, o); this.players.push(p); this.realms.push(p); return p; };
    const S = 1400, strait = KITA_MASK.strait && this.MW > 1e5, cs = strait ? null : site(S * 1.3, true);
    if (strait) { const c = pick(['Rum', 'Latin', 'Arap', 'Fars']); this.buildStrait(mk({ wild: 'city', city: true, strait: true, name: 'Boğaziçi Şehir Devleti', icon: '🌉', color: '#7d3c98', team: 200, age: 3, culture: c, hat: CULTURE_HAT[c] || 'fes', regen: 5 })); taken.push([this.straitP.home[0], this.straitP.home[1], 3400]); }
    if (cs) {
      const c = pick(['Rum', 'Fars', 'Latin', 'Arap', 'Çin', 'İber']), nm = pick(['Altınkapı', 'Gökhisar', 'Yedikule', 'Akkale', 'Demirkapı', 'Simkent']);
      this.buildCity(mk({ wild: 'city', city: true, name: nm + ' Şehir Devleti', icon: '🏛', color: '#7d3c98', team: 200, age: 3, culture: c, hat: CULTURE_HAT[c] || 'fes', regen: 6 }), cs[0], cs[1], S);
    }
    REALMS.forEach((Rm, i) => { const st = site(Rm.R * (Rm.bio === undefined ? 0.75 : 0.5), false, Rm.far, Rm.bio); if (st) this.buildRealm(mk({ wild: Rm.id, name: Rm.name, icon: Rm.icon, color: Rm.color, team: 100 + i, R: Rm.R, regen: Rm.regen }), Rm, st[0], st[1]); });
    // Göçebe kabileler: kıtada dolaşan obalar (kadınlı, çoluk çocuklu, sürüleriyle)
    TRIBES.forEach((Tr, i) => { const st = this.tribeSite(); if (st) this.buildTribe(mk({ wild: 'tribe', tribe: true, name: Tr.name, icon: Tr.icon, color: Tr.color, team: 300 + i, R: 1100, hat: Tr.hat }), Tr, st[0], st[1]); });
    // Şehrin ve yuvaların üstündeki ağaç/kaynakları temizle
    this.res = this.res.filter(r => !this.realms.some(P => P.city ? Math.abs(r.x - P.home[0]) < P.S + 280 && Math.abs(r.y - P.home[1]) < P.S + 280 : Math.hypot(r.x - P.home[0], r.y - P.home[1]) < 520 || (P.blds || []).some(b => Math.hypot(r.x - b.x, r.y - b.y) < 90)));
    // Korsan adaları: kale, kulübeler, korsanlar ve kara yelkenli gemiler
    if (KITA_MASK.pir && this.MW > 1e5) KITA_MASK.pir.forEach(([cx, cy, r], i) => this.buildPirate(mk({ wild: 'pirate', pirate: true, name: PIRATES[i % PIRATES.length], icon: '🏴', color: ['#2b2b2b', '#7a1717', '#4a3a2a', '#2a3a5a', '#6a5a1a', '#2e5a3a'][i % 6], team: 150 + i, R: r * this.tc + 700, regen: 8, hat: 'eskiya', culture: 'Latin' }), (cx + 0.5) * this.tc, (cy + 0.5) * this.tc, r * this.tc));
    this.res = this.res.filter(r => !this.realms.some(P => P.pirate && Math.hypot(r.x - P.home[0], r.y - P.home[1]) < 420));
    this.rebuildResGrid();
    // Büyük devletler (başkent + köyler), maden bölgeleri, eşkıyalar
    if (this.MW > 1e5) { this.spawnMines(); this.spawnStates(mk, taken); this.spawnBandits(mk); }
    // Vahşi hayvanlar: her iklimin kendine özgü sürüleri
    if (this.MW > 1e5) this.spawnFauna(mk({ wild: 'fauna', fauna: true, name: 'Vahşi Hayvanlar', icon: '🐾', color: '#8b6a46', team: 400, hat: 'yok' }));
  },
  /* ---------- Vahşi hayvanlar ---------- */
  spawnFauna(P) {
    const bases = this.players.filter(p => p.base && !p.wild).map(p => p.base);
    const W = BEASTS.reduce((a, b) => a + b[4], 0), want = Math.round(this.MW * this.MH / 6.5e7);
    let groups = 0;
    for (let k = 0; k < want * 12 && groups < want; k++) {
      const x = rand(600, this.MW - 600), y = rand(600, this.MH - 600);
      if (this.wet(x, y, 80) || this.bio(x, y) === 7 || this.hiAt(x, y)) continue;
      if (bases.some(b => Math.hypot(b[0] - x, b[1] - y) < 2600)) continue;
      if (this.realms.some(R => R.home && Math.hypot(R.home[0] - x, R.home[1] - y) < (R.city ? R.S * 1.6 : (R.R || 1000) + 300))) continue;
      const hab = this.terr(x, y) === 3 && this.bio(x, y) === 0 ? 'd' : this.bio(x, y);
      const opts = BEASTS.filter(b => b[1].includes(hab)); if (!opts.length) continue;
      let r = Math.random() * opts.reduce((a, b) => a + b[4], 0), B = opts[0];
      for (const o of opts) { r -= o[4]; if (r <= 0) { B = o; break; } }
      const n = randi(B[2], B[3]); groups++;
      for (let i = 0; i < n; i++) {
        let px = x + rand(-120, 120), py = y + rand(-90, 90); if (this.wet(px, py, 10)) { px = x; py = y; }
        const u = this.spawnUnit(P.id, B[0], px, py), U = RUT[B[0]];
        u.home = [x, y]; u.beast = U.beast; if (U.hp >= 150) u.tough = true; if (U.big) u.big = true;
        u.order = { k: 'idle', w: rand(0, 10) }; u.thinkT = rand(0, 1.5);
      }
    }
    P.groups = groups;
  },
  // Hayvan davranışı: otlar/dolaşır; av yaklaşanlardan kaçar; yırtıcı yaklaşana saldırır; iri hayvanlar sadece saldırana karşılık verir
  updBeast(u, dt, o) {
    const U = RUT[u.type], K = u.beast, hx = u.home[0], hy = u.home[1];
    if (o.k === 'attack') {
      const t = o.t;
      if (!t.alive || t.aboard || t.naval || Math.hypot(u.x - hx, u.y - hy) > 1100) { u.angry = false; u.order = { k: 'move', x: hx + rand(-150, 150), y: hy + rand(-100, 100) }; return true; }
      return false;
    }
    u.thinkT -= dt;
    if (u.thinkT <= 0) {
      u.thinkT = 0.8 + Math.random() * 0.7;
      if (u.hp < u.maxhp && !u.angry) u.hp = Math.min(u.maxhp, u.hp + u.maxhp * 0.01);
      const att = u.hurtBy && u.hurtBy.alive && this.t - u.hurtT < 10 ? u.hurtBy : null;
      if (K === 'pred' || (K === 'def' && att)) {
        const e = att || this.nearestEnemyUnit(u.x, u.y, u.p, U.aggro || 240, e => !e.naval && !e.aboard && !e.fly && !e.beast, true);
        if (e && Math.hypot(e.x - hx, e.y - hy) < 1000) { u.angry = true; u.order = { k: 'attack', t: e, isB: false }; return true; }
      }
      if (K === 'prey') {
        const e = att || this.nearestEnemyUnit(u.x, u.y, u.p, 220, e => !e.beast && !e.naval && !e.aboard, true);
        if (e) { const d = Math.hypot(u.x - e.x, u.y - e.y) || 1; let tx = u.x + (u.x - e.x) / d * 320, ty = u.y + (u.y - e.y) / d * 260; if (this.wet(tx, ty, 10)) { tx = hx; ty = hy; } u.order = { k: 'move', x: tx, y: ty, run: 1 }; return true; }
      }
    }
    if (o.k === 'move') { if (this.moveTo(u, o.x, o.y, dt, o.run ? u.speed * 1.25 : u.speed * 0.4) || (u.blk || 0) > 1.5) u.order = { k: 'idle', w: rand(4, 16) }; return true; }
    o.w = (o.w === undefined ? rand(0, 8) : o.w) - dt;
    if (o.w <= 0) {
      for (let k = 0; k < 4; k++) { const tx = hx + rand(-380, 380), ty = hy + rand(-280, 280); if (!this.wet(tx, ty, 12)) { u.order = { k: 'move', x: tx, y: ty }; return true; } }
      o.w = 5;
    }
    return true;
  },
  /* ---------- Korsanlar ---------- */
  buildPirate(P, cx, cy, r) {
    P.home = [cx, cy]; P.blds = []; P.ships = []; P.deco = [];
    const add = (t, x, y) => { if (this.wet(x, y, 40)) return null; const b = this.addBld(P.id, t, x, y, true); P.blds.push(b); return b; };
    add('korsanKale', cx, cy);
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.4, d = Math.min(r * 0.6, 420); add('korsanEv', cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7); }
    const spot = (r0, r1) => { for (let k = 0; k < 40; k++) { const a = rand(0, 6.283), d = rand(r0, r1), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.75; if (!this.wet(x, y, 26) && !this.inBld(x, y, 24)) return [x, y]; } return [cx + rand(-60, 60), cy + 110]; };
    for (const [k, n] of [['barrel', 8], ['chest', 3], ['palm', 10], ['bone', 4]]) for (let i = 0; i < n; i++) { const [x, y] = spot(150, Math.max(260, r * 0.8)); P.deco.push({ k, x, y, s: rand(0.8, 1.2) }); }
    const role = (type, pos, boss) => { const R = { type, pos, boss }; P.roster.push(R); R.u = this.spawnWild(P, type, pos[0], pos[1], pos); R.u.skin = SKIN[randi(0, 4)]; return R; };
    role('reis', [cx, cy + 90], true);
    for (let i = 0; i < 16; i++) role(i % 3 === 2 ? 'korsanTufek' : 'korsan', spot(120, Math.max(240, r * 0.7)));
    for (let i = 0; i < 3; i++) this.pirateShip(P);
  },
  pirateShip(P) {
    const hx = P.home[0], hy = P.home[1];
    let sp = null; for (let k = 0; k < 30 && !sp; k++) { const a = rand(0, 6.283); sp = this.nearestSea(hx + Math.cos(a) * 700, hy + Math.sin(a) * 600, 900); }
    if (!sp) return;
    const s = this.spawnUnit(P.id, 'gemi', sp[0], sp[1]); s.pirate = true; s.home = sp; s.tough = true; P.ships.push(s);
    for (let i = 0; i < 8; i++) { const c = this.spawnWild(P, i % 3 === 2 ? 'korsanTufek' : 'korsan', sp[0], sp[1]); c.skin = SKIN[randi(0, 4)]; s.deck[i] = c; c.aboard = s; c.order = { k: 'aboard' }; }
  },
  // Korsan gemisi: adasının çevresinde dolaşır, sularına giren gemilere saldırıp çıkarma yapar
  updPirateShip(u, P) {
    const hx = P.home[0], hy = P.home[1];
    const e = this.nearestEnemyUnit(u.x, u.y, u.p, 1700, e => e.naval && !e.pirate && Math.hypot(e.x - hx, e.y - hy) < 4200, true);
    if (e) { u.order = { k: 'attack', t: e }; return; }
    if (Math.random() < 0.5) return;
    for (let k = 0; k < 6; k++) { const a = rand(0, 6.283), d = rand(900, 2600), sp = this.nearestSea(hx + Math.cos(a) * d, hy + Math.sin(a) * d * 0.8, 500, this.shipComp(u)); if (sp) { u.order = { k: 'move', x: sp[0], y: sp[1] }; u.ap = null; return; } }
  },
  /* ---------- Göçebe kabileler ---------- */
  // Obanın kurulacağı kuru, açık yer: üslerden, diyarlardan, şehirden ve öteki obalardan uzak
  tribeSite(from, d0, d1, self) {
    const bases = this.players.filter(p => p.base && !p.wild).map(p => p.base);
    for (let k = 0; k < 500; k++) {
      let x, y;
      if (from) { const a = rand(0, 6.283), d = rand(d0, d1); x = from[0] + Math.cos(a) * d; y = from[1] + Math.sin(a) * d; }
      else { x = rand(1500, this.MW - 1500); y = rand(1500, this.MH - 1500); }
      if (x < 900 || y < 900 || x > this.MW - 900 || y > this.MH - 900) continue;
      if (!this.bigLand(x, y) || this.wet(x, y, 300) || this.hiAt(x, y) || this.bio(x, y) === 6 || this.bio(x, y) === 1) continue;
      if (bases.some(b => Math.hypot(b[0] - x, b[1] - y) < 3200)) continue;
      if (this.realms.some(P => P !== self && P.home && (P.tribe ? Math.hypot((P.dest || P.home)[0] - x, (P.dest || P.home)[1] - y) < 2600 : Math.hypot(P.home[0] - x, P.home[1] - y) < (P.city ? P.S * 1.7 + 1200 : P.R + 1300)))) continue;
      if (this.blds.some(b => b.alive && Math.abs(b.x - x) < 1400 && Math.abs(b.y - y) < 1400)) continue;
      return [x, y];
    }
    return null;
  },
  tribeMember(P, type, x, y) {
    const Tr = P.Tr, u = this.spawnWild(P, type, x, y);
    u.skin = SKIN[pick(Tr.skin)]; u.braid = Tr.braid; u.robe = pick(Tr.robe); u.scarf = pick(Tr.scarf); u.hat = Tr.hat;
    if (RUT[type].citizen) { u.nc = true; if (type === 'suru') u.herd = Tr.herd; if (type === 'yuk') u.camel = Tr.pack === 1; }
    return u;
  },
  buildTribe(P, Tr, cx, cy) {
    P.Tr = Tr; P.blds = []; P.warN = 0;
    const W = [];
    for (const [type, n] of Tr.war) for (let i = 0; i < n; i++) W.push(type);
    P.warN = W.length; P.warT = W;
    const people = [['kadin', 11], ['cocuk', 9], ['yasli', 3], ['suru', Tr.herd === 'inek' ? 7 : 11], ['yuk', Tr.pack < 0 ? 0 : 3]];
    for (const type of W) this.tribeMember(P, type, cx + rand(-200, 200), cy + rand(-150, 150));
    for (const [type, n] of people) for (let i = 0; i < n; i++) this.tribeMember(P, type, cx + rand(-200, 200), cy + rand(-150, 150));
    this.tribeCamp(P, cx, cy, true);
  },
  // Oba kurulur: çadırlar/yurtlar, ortada ocak; savaşçılar obanın çevresinde nöbet tutar, sürü otlağa gider
  tribeCamp(P, cx, cy, first) {
    const Tr = P.Tr, items = [], n = Tr.tent === 'tent' ? 5 : 6;
    P.home = [cx, cy]; P.dest = null; P.mode = 'camp'; P.campT = first ? rand(40, 200) : rand(120, 240);
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + rand(-0.3, 0.3), d = rand(170, 270), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.72;
      if (!this.wet(x, y, 40)) items.push({ k: Tr.tent, x, y, s: rand(0.9, 1.2), dark: Tr.dark, smoke: i === 0 });
    }
    items.push({ k: 'fire', x: cx, y: cy, s: rand(0.5, 1.5) });
    if (Tr.cart) for (let i = 0; i < 2; i++) items.push({ k: 'cart', x: cx + rand(-320, 320), y: cy + rand(150, 230), s: 1 });
    items.push({ k: 'rack', x: cx + rand(-120, 120), y: cy - rand(60, 110), s: 1 });
    P.tents = items;
    P.walk = items.map(t => [t.x + rand(-30, 30), t.y + 34]).concat([[cx, cy + 40], [cx - 70, cy + 24], [cx + 70, cy + 24]]);
    const pa = rand(0, 6.283), px = cx + Math.cos(pa) * 520, py = cy + Math.sin(pa) * 380, pasture = this.wet(px, py, 60) ? [[cx, cy + 340]] : [[px, py], [px + 90, py + 30], [px - 90, py - 20], [px + 20, py + 60]];
    const ws = (this.byP && this.byP[P.id] || this.units.filter(u => u.p === P.id)).filter(u => u.alive && u.p === P.id);
    const war = ws.filter(u => !u.nc);
    war.forEach((u, i) => {
      const a = i / Math.max(1, war.length) * 6.283, r = 400 + (i % 2) * 70;
      u.post = { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.75 };
      if (this.wet(u.post.x, u.post.y, 20)) u.post = { x: cx + rand(-150, 150), y: cy + rand(-120, 120) };
      if (u.order.k === 'idle' || u.order.k === 'move') { u.order = { k: 'move', x: u.post.x, y: u.post.y }; u.ap = null; }
    });
    for (const u of ws) if (u.nc) { u.walk = u.type === 'suru' ? pasture : u.type === 'yuk' ? P.walk.slice(0, 3) : null; if (first) u.order = { k: 'idle', w: rand(0, 4) }; }
  },
  // Göç: bütün oba (savaşçılar, kadınlar, çocuklar, sürü) ortak yoldan yeni yurda yürür
  tribeMigrate(P) {
    const dest = this.tribeSite(P.home, 3000, 7000, P);
    const path = dest && this.findPath(P.home[0], P.home[1], dest[0], dest[1]);
    if (!dest || !path) { P.campT = 40; return; }
    P.mode = 'move'; P.dest = dest; P.tents = []; P.moveT = 0; P.moveMax = Math.hypot(dest[0] - P.home[0], dest[1] - P.home[1]) / 26 + 90;
    P.walk = [[dest[0], dest[1]]];
    for (const u of this.byP[P.id] || []) {
      if (!u.alive || u.p !== P.id) continue;
      const tx = dest[0] + rand(-170, 170) * (u.nc ? 1 : 1.6), ty = dest[1] + rand(-120, 120) * (u.nc ? 1 : 1.6);
      if (!u.nc) u.post = { x: tx, y: ty };
      if (!u.nc && u.order.k === 'attack') continue;
      u.walk = null; u.order = { k: 'move', x: tx, y: ty, spd: u.nc ? 0 : 38 }; u.ap = { tx, ty, path, pi: 0 };
    }
  },
  updTribe(P, war) {
    const own = (this.byP[P.id] || []).filter(u => u.alive && u.p === P.id), fighters = own.filter(u => !u.nc);
    if (war) {
      // Savaşçısı kalmayan oba teslim olur; uzun süre düşman görmezse barışır
      const foeNear = this.nearestEnemyUnit(P.home[0], P.home[1], P.id, P.R * 1.5);
      P.calmT = foeNear ? 0 : (P.calmT || 0) + 1;
      if (!fighters.length || P.calmT > 90) {
        for (const k of [...this.war]) if (Math.floor(k / 1000) === P.team || k % 1000 === P.team) this.war.delete(k);
        const F = this.players[P.foe];
        if (!fighters.length && F) { F.food += 500; F.gold += 250; if (P.foe === 0) { toast(`${P.icon} ${P.name} teslim oldu: +500 🍖 +250 💰 haraç verdiler. Artık barışçıl.`, 'good'); SFX.horn(); } }
        else if (P.foe === 0) toast(`${P.icon} ${P.name} seninle barıştı.`);
        P.calmT = 0;
      }
      return;
    }
    if (P.mode === 'camp') {
      // Barışta yeni savaşçılar yetişir
      if (fighters.length < P.warN && (P.growT = (P.growT || 0) + 1) > 40) { P.growT = 0; this.tribeMember(P, pick(P.warT), P.home[0] + rand(-60, 60), P.home[1] + rand(-40, 40)).post = { x: P.home[0] + rand(-380, 380), y: P.home[1] + rand(-300, 300) }; }
      if ((P.campT -= 1) <= 0) this.tribeMigrate(P);
      return;
    }
    // Yolda: oba adı ve muhafız alanı kafileyle birlikte ilerler
    P.moveT++;
    let cx = 0, cy = 0, near = 0; for (const u of own) { cx += u.x; cy += u.y; if (Math.hypot(u.x - P.dest[0], u.y - P.dest[1]) < 500) near++; }
    if (own.length) P.home = [cx / own.length, cy / own.length];
    if (near >= own.length * 0.75 || P.moveT > P.moveMax) this.tribeCamp(P, P.dest[0], P.dest[1]);
  },
  spawnWild(P, type, x, y, pos) {
    const u = this.spawnUnit(P.id, type, x, y), U = RUT[type];
    if (P.city && !U.citizen) { u.maxhp = u.hp = Math.round(u.maxhp * (P.hpMul || 2.2)); u.dmg *= P.dmgMul || 1.6; u.armorTier = 3; }
    if (!U.citizen) u.tough = true; // tek okla ölmez
    if (U.fly) u.fly = U.fly;
    if (U.tint) u.tint = U.tint;
    if (type === 'kole' || type === 'koleOk') { u.color = '#7a6a58'; u.hat = 'yok'; }
    if (pos) u.post = { x: pos[0], y: pos[1] };
    return u;
  },
  buildRealm(P, Rm, cx, cy) {
    P.home = [cx, cy]; P.blds = [];
    const lair = this.addBld(P.id, Rm.lair, cx, cy, true); P.blds.push(lair);
    const spot = (r0, r1) => { for (let k = 0; k < 40; k++) { const a = rand(0, 6.283), d = rand(r0, r1), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.8; if (!this.wet(x, y, 24) && !this.inBld(x, y, 24)) return [x, y]; } return [cx + rand(-200, 200), cy + 170]; };
    for (let i = 0; i < (Rm.nests || 0); i++) { const [x, y] = spot(420, 820); P.blds.push(this.addBld(P.id, Rm.nest || 'yuva', x, y, true)); }
    P.deco = [];
    for (const [k, n] of Rm.deco) for (let i = 0; i < n; i++) { const [x, y] = spot(230, P.R * 0.8); P.deco.push({ k, x, y, s: rand(0.7, 1.4) }); }
    for (const [type, n] of Rm.army) for (let i = 0; i < n; i++) {
      const boss = !!RUT[type].big && n === 1, pos = boss ? [cx, cy + RBT[Rm.lair].h / 2 + 80] : spot(280, P.R * 0.62);
      const role = { type, pos, boss }; P.roster.push(role);
      role.u = this.spawnWild(P, type, pos[0], pos[1], pos);
    }
  },
  // Düzenli şehir: taş surlar, dört kapı, ızgara sokaklar, taş evler, saray, kışlalar, dışarıda tarlalar
  buildCity(P, cx, cy, S, opt = {}) {
    P.home = [cx, cy]; P.S = S; P.R = S * 1.45; P.blds = [];
    const ml = opt.mult || 1;
    const k = S / 1400, gw = 80, add = (t, x, y) => { const b = this.addBld(P.id, t, x, y, true); P.blds.push(b); return b; };
    const C = [[cx - S, cy - S], [cx + S, cy - S], [cx + S, cy + S], [cx - S, cy + S]];
    P.gates = []; P.walls = [];
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = C[i], [bx, by] = C[(i + 1) % 4], mx = (ax + bx) / 2, my = (ay + by) / 2, L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, nx = (cx - mx) / S, ny = (cy - my) / S;
      P.gates.push({ x: mx, y: my, ix: mx + nx * 100, iy: my + ny * 100, ox: mx - nx * 120, oy: my - ny * 120, nx, ny, ux, uy });
      for (const [sx, sy, ex, ey] of [[ax, ay, mx - ux * gw, my - uy * gw], [mx + ux * gw, my + uy * gw, bx, by]]) {
        const l = Math.hypot(ex - sx, ey - sy), n = Math.ceil(l / 200);
        for (let q = 0; q < n; q++) { const w = { p: P.id, x1: lerp(sx, ex, q / n), y1: lerp(sy, ey, q / n), x2: lerp(sx, ex, (q + 1) / n), y2: lerp(sy, ey, (q + 1) / n), lvl: 3, nx, ny }; w.maxhp = w.hp = Math.round(segLen(w) * RWALL.tsur.hp * 2.5); this.walls.push(w); P.walls.push(w); }
      }
      for (const sd of [-1, 1]) add('kule', mx + ux * sd * (gw + 28) + nx * 28, my + uy * sd * (gw + 28) + ny * 28);
    }
    for (const [x, y] of C) add('kule', x + Math.sign(cx - x) * 30, y + Math.sign(cy - y) * 30);
    // Sokaklar: ortada iki geniş cadde, her 350 adımda bir sokak, surun dibinde çevre yolu
    const Ls = [-1050, -700, -350, 0, 350, 700, 1050].map(v => v * k), sw = v => v === 0 ? 170 : 70;
    P.streets = [];
    for (const v of Ls) { P.streets.push([cx + v - sw(v) / 2, cy - S, sw(v), 2 * S]); P.streets.push([cx - S, cy + v - sw(v) / 2, 2 * S, sw(v)]); }
    P.streets.push([cx - S, cy - S, 2 * S, 130 * k], [cx - S, cy + S - 130 * k, 2 * S, 130 * k], [cx - S, cy - S, 130 * k, 2 * S], [cx + S - 130 * k, cy - S, 130 * k, 2 * S]);
    for (const g of P.gates) P.streets.push([Math.min(g.ix, g.ox) - 85, Math.min(g.iy, g.oy) - 85, Math.abs(g.ix - g.ox) + 170, Math.abs(g.iy - g.oy) + 170]);
    P.plaza = 300 * k; P.walk = [];
    for (const a of Ls) for (const b of Ls) P.walk.push([cx + a, cy + b]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; P.walk.push([cx + Math.cos(a) * P.plaza * 0.8, cy + Math.sin(a) * P.plaza * 0.8]); }
    // Mahalleler (36 ada): saray meydanı, kışlalar, değirmenler, gerisi taş evler
    const special = { '0,0': 'kisla', '5,5': 'kisla', '5,0': 'okcu', '0,5': 'ahir', '4,1': 'tophane', '1,4': 'okcu', '1,1': 'degirmen', '4,4': 'degirmen' };
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      if ((i === 2 || i === 3) && (j === 2 || j === 3)) continue; // meydan
      const bx = cx + (Ls[i] + Ls[i + 1]) / 2, by = cy + (Ls[j] + Ls[j + 1]) / 2, t = special[i + ',' + j];
      if (t) { add(t, bx, by); continue; }
      for (const [ox, oy] of [[-62, -52], [62, -52], [-62, 52], [62, 52]]) add('ev', bx + ox * k, by + oy * k);
    }
    const pal = add('merkez', cx, cy); pal.maxhp = pal.hp = pal.maxhp * 3;
    // Surların dışında tarlalar ve çiftçiler
    const fields = [];
    for (const g of P.gates) for (const sd of [-1, 1]) { const fx = g.x + g.ux * sd * 420 * k - g.nx * 200, fy = g.y + g.uy * sd * 420 * k - g.ny * 200; if (!this.wet(fx, fy, 60)) { add('tarla', fx, fy); fields.push([fx, fy]); } }
    // Ordu: surlarda okçular, kapılarda kalkanlılar, meydanda mızraklı ve baltalılar, ahırda atlılar, toplar
    const role = (type, pos, extra) => { const r = Object.assign({ type, pos }, extra || {}); P.roster.push(r); return r; };
    const wallRoles = [];
    for (const w of P.walls) { const L = segLen(w); for (let d = 30; d < L - 20; d += 110 / ml) { const x = lerp(w.x1, w.x2, d / L), y = lerp(w.y1, w.y2, d / L); wallRoles.push(role(wallRoles.length % 5 < 3 ? 'archer' : 'xbow', [x + w.nx * 22, y + w.ny * 22], { wall: { x, y, ax: x + w.nx * 22, ay: y + w.ny * 22, elev: this.wallH(w), w, face: Math.sign(-w.nx) || (wallRoles.length % 2 ? 1 : -1) } })); } }
    for (const g of P.gates) for (let q = 0; q < 6; q++) { const sd = q % 2 ? 1 : -1, row = q >> 1; role('guard', [g.ix + g.ux * sd * (50 + row * 18) + g.nx * row * 16, g.iy + g.uy * sd * (50 + row * 18) + g.ny * row * 16]); }
    const sq = (type, n, x0, y0, cols) => { n = Math.max(1, Math.round(n * ml)); for (let q = 0; q < n; q++) role(type, [x0 + (q % cols - (cols - 1) / 2) * 22, y0 + Math.floor(q / cols) * 22]); };
    const pr = P.plaza;
    sq('pike', 30, cx - pr * 0.62, cy - pr * 0.55, 6); sq('guard', 30, cx + pr * 0.62, cy - pr * 0.55, 6);
    sq('axe', 18, cx - pr * 0.62, cy + pr * 0.4, 6); sq('inf', 18, cx + pr * 0.62, cy + pr * 0.4, 6);
    const ah = P.blds.find(b => b.type === 'ahir'); if (ah) sq('cav', 24, ah.x + 175 * k, ah.y - 70 * k, 4);
    for (const [ox, oy] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.15], [0, 1.15]].slice(0, ml < 1 ? 2 : 6)) role('cannon', [cx + ox * pr * 0.95, cy + oy * pr * 0.95]);
    role('kral', [cx, cy + 48 + 60], { boss: 1 });
    for (let q = 0; q < (opt.halk ?? 120); q++) role('halk', pick(P.walk));
    for (const f of fields) { const walk = [[f[0] - 30, f[1]], [f[0] + 30, f[1]], [f[0], f[1] - 20], [f[0], f[1] + 20]]; for (let q = 0; q < (ml < 1 ? 1 : 3); q++) role('halk', walk[q], { walk }); }
    for (const r of P.roster) {
      const at = r.wall ? [r.wall.ax, r.wall.ay] : r.pos;
      const u = r.u = this.spawnWild(P, r.type, at[0] + rand(-4, 4), at[1] + rand(-4, 4), r.wall || RUT[r.type].citizen ? null : r.pos);
      if (r.wall) u.order = Object.assign({ k: 'post' }, r.wall);
      if (r.walk) u.walk = r.walk;
    }
  },
  // Şehirde sur kapısından geçerek git (sur içi ↔ dışı)
  cityRoute(P, u, tx, ty) {
    if (!P || !P.city) return;
    const S = P.S + 30, ins = (x, y) => Math.abs(x - P.home[0]) < S && Math.abs(y - P.home[1]) < S, a = ins(u.x, u.y), b = ins(tx, ty);
    if (a === b) { u.ap = null; return; }
    const ox = a ? tx : u.x, oy = a ? ty : u.y, g = P.gates.slice().sort((p, q) => Math.hypot(p.x - ox, p.y - oy) - Math.hypot(q.x - ox, q.y - oy))[0];
    u.ap = { tx, ty, path: a ? [[g.ix, g.iy], [g.x, g.y], [g.ox, g.oy]] : [[g.ox, g.oy], [g.x, g.y], [g.ix, g.iy]], pi: 0 };
  },
  goPost(u) {
    if (!u.post) { u.order = { k: 'idle' }; return; }
    u.order = { k: 'move', x: u.post.x, y: u.post.y }; u.prevOrder = null;
    this.cityRoute(this.players[u.p], u, u.post.x, u.post.y);
  },
  // Muhafız: topraklarına girene saldırır (şehir sadece savaştaysa), toprak dışına kovalamaz, boşta yarası iyileşir
  updGuard(u, dt, o) {
    const P = this.players[u.p], gh = u.ghome; if (!P.home && !gh) return false;
    const hx = gh ? gh[0] : P.home[0], hy = gh ? gh[1] : P.home[1], PR = gh ? gh[2] : P.R;
    if (o.k === 'attack') {
      const t = o.t;
      if (Math.hypot(u.x - hx, u.y - hy) > PR * 1.3 || (t && t.alive && !o.isB && Math.hypot(t.x - hx, t.y - hy) > PR * 1.2)) { this.goPost(u); return true; }
      return false;
    }
    if (o.k !== 'idle') return false;
    u.thinkT -= dt;
    if (u.thinkT > 0) return true;
    u.thinkT = 0.45 + Math.random() * 0.35;
    const H = RUT[u.type].hurl, far = u.ranged || u.siege || !!H, R = far ? Math.min(Math.max(u.range, H ? H.r : 0), 700) : 480;
    const e = this.nearestEnemyUnit(u.x, u.y, u.p, R, e => Math.hypot(e.x - hx, e.y - hy) < PR && (far || landOnly(e)), !P.city && !P.tribe);
    if (e) { u.order = { k: 'attack', t: e, isB: false }; return true; }
    if (Math.hypot(u.x - u.post.x, u.y - u.post.y) > 40) this.goPost(u);
    else if (u.hp < u.maxhp) u.hp = Math.min(u.maxhp, u.hp + u.maxhp * 0.03);
    return true;
  },
  // Şehirli: sokaklarda dolaşır, tarlada çalışır; düşman görünce kaçar
  updCitizen(u, dt, o) {
    const P = this.players[u.p];
    u.thinkT -= dt;
    if (u.thinkT <= 0) {
      u.thinkT = 0.8 + Math.random() * 0.6;
      const e = this.nearestEnemyUnit(u.x, u.y, u.p, 260);
      if (e) { const d = Math.hypot(u.x - e.x, u.y - e.y) || 1; u.order = { k: 'move', x: u.x + (u.x - e.x) / d * 220, y: u.y + (u.y - e.y) / d * 220, run: 1 }; }
    }
    if (o.k === 'move') { if (this.moveTo(u, o.x, o.y, dt, o.run ? u.speed * 2.2 : u.speed) || (u.blk || 0) > 2) u.order = { k: 'idle', w: rand(2, 9) }; return; }
    o.w = (o.w === undefined ? rand(0, 5) : o.w) - dt;
    if (o.w <= 0) { const W = u.walk || P.walk; if (W && W.length) { const q = pick(W); u.order = { k: 'move', x: q[0] + rand(-30, 30), y: q[1] + rand(-24, 24) }; } else o.w = 5; }
  },
  // Diyar/şehir: ölenlerin yerine yuvadan/kışladan yenisi çıkar; şehir savaştaysa akın düzenler
  updRealm(P) {
    let war = false; for (const k of this.war) if (Math.floor(k / 1000) === P.team || k % 1000 === P.team) { war = true; break; }
    if (P.tribe) return this.updTribe(P, war);
    if (P.fauna) return;
    if (P.bandit) return this.updBandit(P);
    if (P.pirate) this.updPirateRaid(P);
    if (P.pirate) {
      P.ships = P.ships.filter(s => s.alive && s.p === P.id);
      if (P.ships.length < 3 && P.blds.some(b => b.alive && b.type === 'korsanKale') && (P.shipT = (P.shipT || 0) + 1) > 70) { P.shipT = 0; this.pirateShip(P); }
    }
    if ((P.regenT -= 1) <= 0) {
      P.regenT = (P.regen || 8) * (war ? 0.5 : 1) * (P.bossDead ? 2 : 1);
      const role = P.roster.find(r => !r.boss && !(r.u && r.u.alive && r.u.p === P.id) && !(P.bossDead && (r.type === 'kole' || r.type === 'koleOk')) && !(r.seat && (r.seat.p !== P.id || r.seat.threat)));
      if (role) {
        const U = RUT[role.type], from = U.citizen ? 'ev' : U.from;
        const tx = role.pos[0], ty = role.pos[1];
        let src = null, bd = 1e12;
        if (role.seat && !role.seat.cap) src = role.seat.c && role.seat.c.alive && role.seat.c.p === P.id ? role.seat.c : null;
        else for (const b of P.blds) if (b.alive && b.p === P.id && (P.city ? b.type === from || (!U.citizen && b.type === 'merkez') : RBT[b.type].spawn)) { const d = Math.hypot(b.x - tx, b.y - ty); if (d < bd) { bd = d; src = b; } }
        if (src) {
          const u = role.u = this.spawnWild(P, role.type, src.x + rand(-20, 20), src.y + src.h / 2 + 16, role.wall || U.citizen ? null : role.pos);
          if (role.gh) u.ghome = role.gh;
          if (role.wall) u.order = Object.assign({ k: 'post' }, role.wall);
          else if (U.citizen) u.walk = role.walk;
          else this.goPost(u);
        }
      }
    }
    if (P.city && war) {
      P.sortieT = (P.sortieT === undefined ? 60 : P.sortieT) - 1;
      if (P.sortieT <= 0) {
        P.sortieT = 150 + rand(0, 60);
        const home = this.compAt(P.home[0], P.home[1]);
        const foes = this.blds.filter(b => b.alive && this.hostile(P.id, b.p) && !this.players[b.p].wild && this.compAt(b.x, b.y) === home);
        if (foes.length) {
          const t = foes.sort((a, b) => Math.hypot(a.x - P.home[0], a.y - P.home[1]) - Math.hypot(b.x - P.home[0], b.y - P.home[1]))[0];
          const go = (this.byP[P.id] || []).filter(u => u.post && !u.sortie && !u.king && !u.ghome && u.order.k !== 'post').filter((u, i) => i % 5 < 2);
          const paths = new Map();
          for (const u of go) {
            u.sortie = true; u.order = { k: 'amove', x: t.x + rand(-90, 90), y: t.y + rand(-90, 90) };
            this.cityRoute(P, u, u.order.x, u.order.y);
            if (u.ap) { const g = u.ap.path[2], key = g[0] + ',' + g[1]; if (!paths.has(key)) paths.set(key, this.findPath(g[0], g[1], t.x, t.y) || []); u.ap.path = u.ap.path.concat(paths.get(key)); }
          }
          if (go.length && this.players[t.p].team === 0) { toast(`🏛 ${P.name} ${go.length} seçkin askerle ${t.p === 0 ? 'sana' : this.players[t.p].name + ' üzerine'} akın başlattı!`, 'bad'); SFX.horn(); }
        }
      }
    }
  },
  realmGround(x, P, v, over) {
    if (!P.home) return;
    const [vx0, vy0, vx1, vy1] = v, cx = P.home[0], cy = P.home[1], ext = P.S ? P.S + 600 : P.R;
    if (cx + ext < vx0 || cx - ext > vx1 || cy + ext < vy0 || cy - ext > vy1) return;
    if (P.streets) {
      const S = P.S + 260; x.fillStyle = '#e2d5ae'; x.fillRect(cx - S, cy - S, 2 * S, 2 * S); // şehir zemini (orman dokusunu örter)
      if (over) { x.strokeStyle = P.color; x.lineWidth = 3 * over; x.strokeRect(cx - P.S, cy - P.S, 2 * P.S, 2 * P.S); x.fillStyle = 'rgba(125,60,152,0.25)'; for (const r of P.streets) x.fillRect(r[0], r[1], r[2], r[3]); return; }
      x.fillStyle = '#cfbc90'; for (const r of P.streets) x.fillRect(r[0], r[1], r[2], r[3]);
      x.strokeStyle = 'rgba(43,32,24,0.2)'; x.lineWidth = 1.2; x.beginPath(); for (const r of P.streets) x.rect(r[0], r[1], r[2], r[3]); x.stroke();
      x.fillStyle = '#e6d8b2'; x.strokeStyle = 'rgba(43,32,24,0.45)'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, P.plaza, 0, 7); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(43,32,24,0.18)'; x.lineWidth = 1; x.beginPath(); x.arc(cx, cy, P.plaza * 0.72, 0, 7); x.moveTo(cx - P.plaza, cy); x.lineTo(cx + P.plaza, cy); x.moveTo(cx, cy - P.plaza); x.lineTo(cx, cy + P.plaza); x.stroke();
    }
    if (P.wild === 'seytan') { x.fillStyle = 'rgba(70,24,16,0.22)'; x.beginPath(); x.ellipse(cx, cy, P.R * 0.85, P.R * 0.7, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(70,24,16,0.18)'; x.beginPath(); x.ellipse(cx, cy, P.R * 0.5, P.R * 0.4, 0, 0, 7); x.fill(); }
    if (P.deco) for (const d of P.deco) if ((d.k === 'puddle' || d.k === 'lava') && d.x > vx0 && d.x < vx1 && d.y > vy0 && d.y < vy1) Myth.deco(x, d);
  },
  bossDown(u, src) {
    const P = this.players[u.p], np = src && src.p !== undefined && this.players[src.p] && !this.players[src.p].wild ? src.p : null;
    P.bossDead = true;
    if (u.type === 'sahmeran') {
      let n = 0;
      for (const s of this.units) if (s.alive && s.p === u.p && (s.type === 'kole' || s.type === 'koleOk')) {
        s.post = null; s.order = { k: 'idle' }; s.ap = null;
        if (np === null) continue;
        this.players[s.p].pop--; s.p = np; this.players[np].pop++; s.color = this.players[np].color; n++;
      }
      toast(np === 0 ? `🐍 Şahmeran öldürüldü! ${n} köle asker zincirlerini kırıp sana katıldı.` : '🐍 Şahmeran öldürüldü!', np === 0 ? 'good' : undefined);
    } else toast(`${P.icon} ${RUT[u.type].name} öldürüldü!`, np === 0 ? 'good' : undefined);
    SFX.horn();
  },

  /* ================== YAPAY ZEKÂ ================== */
  aiAssign(P, u) {
    const vills = this.byP[P.id].filter(x => x.type === 'koylu');
    const cnt = k => vills.filter(x => x.order.r && RRES[x.order.r.kind] === k || (k === 'food' && x.order.k === 'farm')).length;
    const want = [['wood', 0.35], ['food', 0.45], ['gold', 0.2]].map(([k, w]) => [k, cnt(k) - w * vills.length]).sort((a, b) => a[1] - b[1])[0][0];
    if (want === 'gold') { const ml = this.blds.find(b => b.p === P.id && b.type === 'degirmen' && b.prog >= 1 && (b.nW || 0) < 5); if (ml) { u.order = { k: 'farm', b: ml }; return; } }
    if (want === 'food') { const farm = this.blds.find(b => b.p === P.id && b.type === 'tarla' && b.prog >= 1 && this.units.filter(x => x.order.b === b && x.order.k === 'farm').length < 3); if (farm) { u.order = { k: 'farm', b: farm }; return; } }
    const kinds = want === 'wood' ? ['tree'] : want === 'gold' ? ['gold'] : ['berry', 'fish'];
    const r = [].concat(...kinds.map(k => this.nearRes(u.x, u.y, 1200, k))).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0];
    if (r) { u.order = { k: 'gather', r }; return; }
    const farm = this.blds.find(b => b.p === P.id && b.type === 'tarla' && b.prog >= 1);
    if (farm) u.order = { k: 'farm', b: farm };
  },
  aiPlace(P, type) {
    const [bx, by] = P.base, far = type === 'tersane' || type === 'iskele';
    for (let k = 0; k < (far ? 160 : 40); k++) {
      const a = rand(0, 7), d = rand(150, far ? 2200 : 520);
      const x = bx + Math.cos(a) * d, y = by + Math.sin(a) * d * 0.8;
      if (this.canPlace(type, x, y)) return [x, y];
    }
    return null;
  },
  aiBuild(P, type) {
    if (this.bLock(P.id, type) || !this.afford(P.id, RBT[type].cost)) return false;
    const pos = this.aiPlace(P, type); if (!pos) return false;
    this.pay(P.id, RBT[type].cost);
    const b = this.addBld(P.id, type, pos[0], pos[1], false);
    const vills = this.byP[P.id].filter(x => x.type === 'koylu' && !x.herding).sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y)).slice(0, type === 'ev' || type === 'tarla' ? 2 : 3);
    for (const v of vills) v.order = { k: 'build', b };
    return true;
  },
  ai(P) {
    const my = this.blds.filter(b => b.p === P.id && b.alive);
    const has = t => my.some(b => b.type === t);
    const mine = this.byP[P.id] || [], vills = mine.filter(u => u.type === 'koylu');
    const army = mine.filter(u => u.type !== 'koylu' && !u.naval && !u.aboard && !civil(u) && !u.citizen && !u.king), full = P.pop >= P.aiCap;
    const hq = my.find(b => b.type === 'merkez' && b.prog >= 1);
    // Ekonomi
    if (hq && vills.length < Math.min(45, P.aiCap * 0.45) && hq.queue.length < 2 && !full) this.train(hq, 'koylu', 1);
    // Dönem atla, kral öldüyse yenisini taç giydir
    P.saving = !!(hq && P.age < AGE_MAX && !this.blds.some(q => q.p === P.id && q.research) && this.t > [0, 200, 500, 900, 1300][P.age] && vills.length >= [0, 14, 22, 28, 32][P.age] && (!AGES[P.age + 1].need || (this.seatsOf && this.seatsOf(P.id) >= AGES[P.age + 1].need)));
    if (P.saving && this.advance(hq)) P.saving = false;
    if (hq && !(P.kingU && P.kingU.alive) && this.t > 90 && !this.lockOf(P.id, 'kral') && this.afford(P.id, RUT.kral.cost)) this.train(hq, 'kral', 1);
    if (P.pop >= P.cap - 6 && P.cap < Math.min(MAXPOP, P.aiCap) && !my.some(b => b.type === 'ev' && b.prog < 1)) this.aiBuild(P, 'ev');
    else if (my.filter(b => b.type === 'tarla').length < Math.min(8, Math.floor(vills.length / 5)) && P.food < 300) this.aiBuild(P, 'tarla');
    else if (!has('kisla')) this.aiBuild(P, 'kisla');
    else if (!has('oduncu') && vills.length > 10) this.aiBuild(P, 'oduncu');
    else if (!has('madenci') && vills.length > 14) this.aiBuild(P, 'madenci');
    else if (!has('okcu') && vills.length > 16) this.aiBuild(P, 'okcu');
    else if (!has('ahir') && vills.length > 22) this.aiBuild(P, 'ahir');
    else if (my.filter(b => b.type === 'tarla').length < 4 && vills.length > 20) this.aiBuild(P, 'tarla');
    else if (my.filter(b => b.type === 'degirmen').length < (vills.length > 30 ? 2 : 1) && vills.length > 16) this.aiBuild(P, 'degirmen');
    else if (!has('tophane') && vills.length > 30 && this.t > 420) this.aiBuild(P, 'tophane');
    else if (my.filter(b => b.type === 'kisla').length < 1 + Math.floor(this.t / 400) && this.t > 300) this.aiBuild(P, 'kisla');
    else if (my.filter(b => b.type === 'kule').length < 2 && this.t > 200) this.aiBuild(P, 'kule');
    else if (this.kita && this.aiExtraBuild(P, has, vills)) { /* kervansaray, ağıl, pazar, cami, demirci */ }
    else if (this.kita && !has('tersane') && vills.length > 18 && this.t > 240 && P.navy !== false) { if (P.navy === undefined) P.navy = !!this.aiPlace(P, 'tersane'); if (P.navy) this.aiBuild(P, 'tersane'); }
    // Donanma: en çok 3 kadırga (mürettebatıyla çıkar)
    const ts = my.find(b => b.type === 'tersane' && b.prog >= 1);
    if (ts && !full && mine.filter(u => u.naval).length + ts.queue.length < 3 && P.food > 200) this.train(ts, 'gemi', 1);
    // Ordu üretimi: kaynak oldukça
    const ecoOk = vills.length >= Math.min(40, 12 + this.t / 20) || P.food > 400;
    for (const b of my) {
      if ((!ecoOk && P.food < 120) || full || P.saving) break;
      if (b.prog < 1 || !RBT[b.type].trains || RBT[b.type].civ || b.type === 'merkez' || b.type === 'tersane' || b.queue.length > 3) continue;
      const opts = RBT[b.type].trains.filter(t => !this.lockOf(P.id, t) && this.afford(P.id, RUT[t].cost));
      // Millete özel birlik varsa ona ağırlık ver
      const un = opts.filter(t => RUT[t].cul);
      if (opts.length) this.train(b, un.length && Math.random() < 0.5 ? pick(un) : pick(opts), 2);
    }
    // Saldırı dalgası
    P.attackT -= 1;
    if (P.attackT <= 0 && army.length >= Math.min(P.wave, P.aiCap * 0.5)) {
      P.attackT = 140 + rand(0, 80); P.wave = Math.round(P.wave * 1.35 + 6);
      const home = this.compAt(P.base[0], P.base[1]);
      const foes = this.blds.filter(b => b.alive && this.hostile(P.id, b.p) && !this.players[b.p].wild && this.compAt(b.x, b.y) === home);
      const seatT = this.kita && (!foes.length || Math.random() < 0.5) ? this.aiSeatTarget(P, home) : null;
      if (seatT) { this.provoke(P.id, seatT.p); for (const u of army) u.order = { k: 'amove', x: seatT.x + rand(-80, 80), y: seatT.y + rand(-80, 80) }; this.giveRoute(army); if (seatT.p === 0) { toast(`⚔️ ${P.name} ${army.length} askerle ${seatT.name} üzerine yürüyor!`, 'bad'); SFX.horn(); } }
      else if (foes.length) {
        const t = foes.sort((a, b) => Math.hypot(a.x - P.base[0], a.y - P.base[1]) - Math.hypot(b.x - P.base[0], b.y - P.base[1]))[0];
        for (const u of army) u.order = { k: 'amove', x: t.x + rand(-60, 60), y: t.y + rand(-60, 60) };
        this.giveRoute(army);
        if (this.players[t.p].team === 0) { toast(`⚔️ ${P.name} ${army.length} askerle ${t.p === 0 ? 'sana' : this.players[t.p].name + ' üzerine'} saldırıya geçti!`, 'bad'); SFX.horn(); }
      }
    }
    // Üssüne saldırı varsa savun
    const threat = hq && this.nearestEnemyUnit(hq.x, hq.y, P.id, 500);
    if (threat) for (const u of army) if (u.order.k === 'idle') u.order = { k: 'amove', x: threat.x, y: threat.y };
  },
  checkEnd() {
    for (const p of this.players) {
      const alive = this.blds.some(b => b.p === p.id && b.alive && !RBT[b.type].hidden) || this.units.some(u => u.p === p.id && u.alive && u.type !== 'koylu' && !u.nopop && !u.citizen);
      if (p.alive && !alive) { p.alive = false; if (p.team === 0 || this.players.length <= 12) toast(`📜 ${p.name} yok edildi!`, p.team === 0 ? 'bad' : 'good'); }
    }
    if (this.over) return;
    const foes = this.players.filter(p => p.team !== 0 && p.alive && !p.wild).length, me = this.players[0].alive;
    if (!me) this.finish(false); else if (!foes) this.finish(true);
  },
  finish(won) {
    this.over = true;
    if (won) { SFX.horn(); Voice.speak('Zafer bizimdir!', { pitch: 0.8 }); }
    const el = document.getElementById('bover');
    el.innerHTML = `<div class="bo-box ${won ? 'win' : 'lose'}"><h1>${won ? '🏆 ZAFER!' : '💀 YENİLGİ'}</h1><p>${won ? 'Bütün düşmanlar yok edildi.' : 'Köyün düştü.'}</p><p class="hint">Süre: ${Math.floor(this.t / 60)} dk</p><button class="big">Ana Menü</button></div>`;
    el.classList.add('show');
    el.querySelector('button').onclick = () => { el.classList.remove('show'); this.quit(); };
  },
  quit() {
    this.active = false;
    document.getElementById('rts').classList.remove('show');
    document.getElementById('rts-ui').classList.remove('show');
    UI.startScreen();
  },

  /* ================== SİS (KEŞİF) ================== */
  initFog() {
    this.fw = Math.ceil(this.MW / FC); this.fh = Math.ceil(this.MH / FC);
    this.explored = new Uint8Array(this.fw * this.fh); this.vis = new Uint8Array(this.fw * this.fh);
    this.fogCv = document.createElement('canvas'); this.fogCv.width = this.fw; this.fogCv.height = this.fh;
    this.fogImg = this.fogCv.getContext('2d').createImageData(this.fw, this.fh);
    this.discs = {};
    if (!this.fogOn) { this.explored.fill(1); this.vis.fill(1); }
  },
  disc(r) {
    if (this.discs[r]) return this.discs[r];
    const R = Math.ceil(r / FC), out = [];
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) if ((i * i + j * j) * FC * FC <= r * r) out.push(i, j);
    return (this.discs[r] = out);
  },
  updFog() {
    if (!this.fogOn) return;
    const fw = this.fw, fh = this.fh, V = this.vis, E = this.explored;
    V.fill(0);
    const seen = new Set();
    const stamp = (x, y, r) => {
      const cx = (x / FC) | 0, cy = (y / FC) | 0, key = (cy * fw + cx) * 16 + (r / 60 | 0);
      if (seen.has(key)) return; seen.add(key);
      const d = this.disc(r);
      for (let k = 0; k < d.length; k += 2) { const nx = cx + d[k], ny = cy + d[k + 1]; if (nx >= 0 && ny >= 0 && nx < fw && ny < fh) V[ny * fw + nx] = 1; }
    };
    for (const u of this.units) if (u.alive && this.players[u.p].team === 0) stamp(u.x, u.y, SIGHT[u.type] || 320);
    for (const b of this.blds) if (b.alive && this.players[b.p].team === 0) stamp(b.x, b.y, BSIGHT[b.type] || 380);
    const D = this.fogImg.data;
    for (let i = 0; i < V.length; i++) {
      if (V[i]) E[i] = 1;
      const o = i * 4;
      if (E[i]) D[o + 3] = 0;
      else { D[o] = 222; D[o + 1] = 204; D[o + 2] = 160; D[o + 3] = 255; }
    }
    this.fogCv.getContext('2d').putImageData(this.fogImg, 0, 0);
  },
  isVis(x, y) { if (!this.fogOn) return true; const cx = (x / FC) | 0, cy = (y / FC) | 0; return cx >= 0 && cy >= 0 && cx < this.fw && cy < this.fh && this.vis[cy * this.fw + cx] === 1; },
  isExp(x, y) { if (!this.fogOn) return true; const cx = (x / FC) | 0, cy = (y / FC) | 0; return cx >= 0 && cy >= 0 && cx < this.fw && cy < this.fh && this.explored[cy * this.fw + cx] === 1; },
  seenU(u) { return this.players[u.p].team === 0 || this.isVis(u.x, u.y); },
  seenB(b) { return this.players[b.p].team === 0 || this.isExp(b.x, b.y); },

  /* ================== ÇİZİM ================== */
  buildGround() {
    if (this.kita) {
      if (!this.world) this.world = this.genWorld();
      this.ground = this.world;
      const m = document.getElementById('rmm');
      m.width = 220; m.height = Math.round(220 * this.MH / this.MW);
      this.mmBase = document.createElement('canvas'); this.mmBase.width = m.width; this.mmBase.height = m.height;
      const mx = this.mmBase.getContext('2d'); mx.imageSmoothingQuality = 'high'; mx.drawImage(this.world, 0, 0, m.width, m.height);
      this.grain = null;
      return;
    }
    this.grain = null;
    const W = this.MW, H = this.MH, r = Math.min(1, 2800 / W);
    const c = document.createElement('canvas'); c.width = Math.round(W * r); c.height = Math.round(H * r);
    const x = c.getContext('2d'); x.scale(r, r);
    const g = x.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * 0.7);
    g.addColorStop(0, '#ecdcb2'); g.addColorStop(1, '#d4ba86');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 26000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '90,60,30' : '255,250,235'},${rand(0.03, 0.08)})`; x.fillRect(rand(0, W), rand(0, H), rand(2, 5), rand(2, 5)); }
    x.strokeStyle = 'rgba(43,32,24,0.35)'; x.lineWidth = 1.2; x.lineCap = 'round';
    for (let i = 0; i < 2600; i++) { const px = rand(0, W), py = rand(0, H); x.beginPath(); x.moveTo(px, py); x.lineTo(px - 3, py - 7); x.moveTo(px, py); x.lineTo(px + 3, py - 8); x.stroke(); }
    for (let i = 0; i < 30; i++) Art.hill(x, rand(0, W), rand(0, H), rand(90, 200));
    for (const w of this.waters) {
      x.fillStyle = 'rgba(150,180,190,0.85)'; x.strokeStyle = '#2b2018'; x.lineWidth = 2.4;
      x.beginPath(); x.ellipse(w.x, w.y, w.rx, w.ry, 0, 0, 7); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(43,32,24,0.35)'; x.lineWidth = 1.2;
      for (let i = 0; i < w.rx / 20; i++) { const a = rand(0, 7), d = rand(0.1, 0.85), px = w.x + Math.cos(a) * w.rx * d, py = w.y + Math.sin(a) * w.ry * d; x.beginPath(); x.moveTo(px - 8, py); x.quadraticCurveTo(px, py - 4, px + 8, py); x.stroke(); }
    }
    this.ground = c;
    const m = document.getElementById('rmm');
    m.width = 220; m.height = Math.round(220 * H / W);
    this.mmBase = document.createElement('canvas'); this.mmBase.width = m.width; this.mmBase.height = m.height;
    this.mmBase.getContext('2d').drawImage(c, 0, 0, m.width, m.height);
  },
  // Arazi sınıflarının renk alanı (her piksel bir hücre; büyütülünce yumuşak geçer)
  fieldCv(cx0, cy0, nw, nh, jit) {
    const PAL = [[208, 198, 140], [176, 178, 112], [204, 186, 146], [234, 212, 158], [152, 184, 186], [174, 202, 198], [158, 194, 200]];
    // İklim tonları: kar, tayga, tropik, savan, bataklık, volkanik; dünyanın dışı koyu parşömen
    const BPAL = [null, [236, 238, 232], [168, 176, 140], [120, 158, 86], [214, 196, 120], [142, 150, 104], [118, 104, 92], [70, 56, 44]], ICE = [206, 222, 226];
    const T = this.T, BI = this.BI, TW = this.TW, TH = this.TH, m = document.createElement('canvas'); m.width = nw; m.height = nh;
    const mx = m.getContext('2d'), id = mx.createImageData(nw, nh), D = id.data;
    for (let b = 0; b < nh; b++) for (let a = 0; a < nw; a++) {
      const cx = cx0 + a, cy = cy0 + b, out = cx < 0 || cy < 0 || cx >= TW || cy >= TH, v = out ? 4 : T[cy * TW + cx], bv = out ? 7 : BI[cy * TW + cx];
      let c = PAL[v];
      if (bv === 7) c = BPAL[7];
      else if (bv && v < 4) { const q = BPAL[bv], w = v === 2 ? 0.45 : v === 3 ? 0.3 : 0.75; c = [c[0] + (q[0] - c[0]) * w, c[1] + (q[1] - c[1]) * w, c[2] + (q[2] - c[2]) * w]; }
      else if (bv === 1) c = ICE;
      const j = (((cx * 73856093) ^ (cy * 19349663)) >>> 0) % (2 * jit + 1) - jit, o = (b * nw + a) * 4;
      D[o] = c[0] + j; D[o + 1] = c[1] + j; D[o + 2] = c[2] + j * 0.6; D[o + 3] = 255;
    }
    mx.putImageData(id, 0, 0);
    return m;
  },
  // Bütün kıtanın oyunun mürekkep–parşömen üslubunda çizimi (uzaktan bakış ve küçük harita)
  genWorld() {
    const S = 3072 / this.MW, TW = this.TW, TH = this.TH, T = this.T, tc = this.tc, G = this.geo, q = tc / 40;
    const cv = document.createElement('canvas'); cv.width = Math.round(this.MW * S); cv.height = Math.round(this.MH * S);
    const x = cv.getContext('2d');
    x.imageSmoothingEnabled = true;
    x.drawImage(this.fieldCv(0, 0, TW, TH, 3), 0, 0, TW, TH, 0, 0, TW * tc * S, TH * tc * S);
    for (let i = 0; i < 26000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '90,60,30' : '255,250,235'},${rand(0.03, 0.07)})`; x.fillRect(rand(0, cv.width), rand(0, cv.height), rand(1, 2.5), rand(1, 2.5)); }
    x.save(); x.scale(S, S); x.lineCap = 'round'; x.lineJoin = 'round';
    const segs = (A, lw, col) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); for (let q = 0; q < A.length; q += 4) { x.moveTo(A[q], A[q + 1]); x.lineTo(A[q + 2], A[q + 3]); } x.stroke(); };
    segs(G.ripple, 8 * q, 'rgba(43,32,24,0.28)');
    segs(G.coast, 15 * q, INK);
    x.scale(q, q); // simgeler eski ölçekte (hücre = 40 birim) çizilir
    const hr = (a, b, k) => { let h = (a * 374761393 + b * 668265263 + k * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
    const at = (cx, cy) => cx < 0 || cy < 0 || cx >= TW || cy >= TH ? 4 : T[cy * TW + cx];
    const trees = [], peaks = [], BI = this.BI;
    x.lineWidth = 6;
    const tuft = new Path2D(), dune = new Path2D(), wave = new Path2D(), reed = new Path2D(), crack = new Path2D(), ice = new Path2D();
    for (let cy = 0; cy < TH; cy++) for (let cx = 0; cx < TW; cx++) {
      const v = T[cy * TW + cx], bv = BI[cy * TW + cx], r = hr(cx, cy, 1), px = (cx + hr(cx, cy, 2)) * 40, py = (cy + hr(cx, cy, 3)) * 40;
      if (bv === 7) continue;
      if (v === 1) { if (r < (bv === 3 ? 0.6 : 0.42)) trees.push([px, py, bv]); }
      else if (v === 2) { const hi = this.HI[cy * TW + cx]; if (hi ? r < 0.22 : r < 0.07) peaks.push([px, py, hi ? 170 + r * 700 : 60 + r * 300, hi || bv === 1 || bv === 2, hi, bv]); }
      else if (v === 3) { if (r < 0.05) { const w = 50 + r * 900; dune.moveTo(px - w, py); dune.quadraticCurveTo(px, py - w * 0.4, px + w, py); } }
      else if (v === 0) {
        if (bv === 4) { if (r < 0.03) trees.push([px, py, 4]); else if (r < 0.08) { tuft.moveTo(px - 12, py - 14); tuft.lineTo(px, py); tuft.lineTo(px + 14, py - 16); } }
        else if (bv === 5) { if (r < 0.12) { reed.moveTo(px, py); reed.lineTo(px - 4, py - 26); reed.moveTo(px + 6, py); reed.lineTo(px + 8, py - 22); } }
        else if (bv === 6) { if (r < 0.06) { crack.moveTo(px - 20, py); crack.lineTo(px - 4, py - 6); crack.lineTo(px + 10, py + 4); crack.lineTo(px + 26, py - 2); } }
        else if (bv === 1) { if (r < 0.025) { ice.moveTo(px - 18, py); ice.lineTo(px, py - 10); ice.lineTo(px + 18, py); } }
        else if (r < 0.05) { tuft.moveTo(px - 12, py - 14); tuft.lineTo(px, py); tuft.lineTo(px + 14, py - 16); }
      }
      else if (v === 4 && G.dist[cy * TW + cx] > 7 && r < 0.006) { wave.moveTo(px - 50, py); wave.quadraticCurveTo(px - 25, py - 18, px, py); wave.quadraticCurveTo(px + 25, py + 18, px + 50, py); }
    }
    x.strokeStyle = 'rgba(70,86,34,0.45)'; x.stroke(tuft);
    x.strokeStyle = 'rgba(60,80,40,0.6)'; x.lineWidth = 5; x.stroke(reed);
    x.strokeStyle = 'rgba(190,60,30,0.65)'; x.lineWidth = 6; x.stroke(crack);
    x.strokeStyle = 'rgba(90,110,130,0.45)'; x.lineWidth = 5; x.stroke(ice);
    x.strokeStyle = 'rgba(140,100,50,0.5)'; x.lineWidth = 7; x.stroke(dune);
    x.strokeStyle = 'rgba(43,32,24,0.4)'; x.lineWidth = 7; x.stroke(wave);
    trees.sort((a, b) => a[1] - b[1]);
    x.lineWidth = 5; x.strokeStyle = INK;
    for (const [px, py, bv] of trees) {
      x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - 14); x.stroke();
      if (bv === 1 || bv === 2) { x.fillStyle = bv === 1 ? '#e8ece6' : '#6f8a4a'; x.beginPath(); x.moveTo(px - 16, py - 10); x.lineTo(px, py - 56); x.lineTo(px + 16, py - 10); x.closePath(); x.fill(); x.stroke(); }
      else if (bv === 4) { x.fillStyle = '#a3a35a'; x.beginPath(); x.ellipse(px, py - 22, 26, 7, 0, 0, 7); x.fill(); x.stroke(); }
      else { x.fillStyle = bv === 3 ? '#4f7a3a' : bv === 5 ? '#8fa070' : bv === 6 ? '#5a4a3e' : '#93a05e'; x.beginPath(); x.arc(px, py - 30, bv === 3 ? 22 : 19, 0, 7); x.fill(); x.stroke(); }
    }
    peaks.sort((a, b) => a[1] - b[1]);
    for (const [px, py, h, snow, hi, bv] of peaks) {
      const w = h * (hi ? 1.05 : 1.3);
      x.fillStyle = bv === 6 ? '#6e5e52' : hi ? '#cdb994' : '#ddcca6';
      if (bv === 6 && h > 120) { x.save(); x.fillStyle = 'rgba(120,110,100,0.35)'; x.beginPath(); x.arc(px - w * 0.08, py - h - 40, 40, 0, 7); x.arc(px, py - h - 100, 55, 0, 7); x.fill(); x.restore(); } x.lineWidth = 7; x.beginPath(); x.moveTo(px - w / 2, py); x.lineTo(px - w * 0.08, py - h); x.lineTo(px + w / 2, py); x.closePath(); x.fill();
      if (hi) { x.strokeStyle = 'rgba(43,32,24,0.55)'; x.lineWidth = 4; x.beginPath(); for (let k = 1; k < 6; k++) { const t = k / 6; x.moveTo(px - w * 0.08 + (w * 0.58) * t * 0.5, py - h + h * t * 0.5); x.lineTo(px - w * 0.08 + (w * 0.58) * t, py - h * (1 - t) * 0.25); } x.stroke(); x.strokeStyle = INK; x.lineWidth = 7; }
      if (snow) { x.fillStyle = '#f7f2e6'; x.beginPath(); x.moveTo(px - w * 0.08, py - h); x.lineTo(px - w * 0.2, py - h * 0.68); x.lineTo(px - w * 0.08, py - h * 0.76); x.lineTo(px + w * 0.06, py - h * 0.66); x.closePath(); x.fill(); }
      if (bv === 6) { x.fillStyle = '#d8461e'; x.beginPath(); x.moveTo(px - w * 0.14, py - h * 0.92); x.lineTo(px - w * 0.08, py - h); x.lineTo(px - w * 0.02, py - h * 0.92); x.lineTo(px - w * 0.1, py - h * 0.55); x.closePath(); x.fill(); x.fillStyle = '#6e5e52'; }
      x.beginPath(); x.moveTo(px - w / 2, py); x.lineTo(px - w * 0.08, py - h); x.lineTo(px + w / 2, py); x.stroke();
    }
    x.restore();
    if (this.BI.some(v => v === 7)) this.globeFrame(x, S); else { x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(5, 5, cv.width - 10, cv.height - 10); x.lineWidth = 1; x.strokeRect(12, 12, cv.width - 24, cv.height - 24); }
    return cv;
  },
  // Yuvarlak dünya: oval kenar, enlem/boylam çizgileri, köşelerde pusula gülleri
  globeFrame(x, S) {
    const cx = this.MW / 2 * S, cy = this.MH / 2 * S, rx = (this.TW / 2 - 4) * this.tc * S, ry = (this.TH / 2 - 4) * this.tc * S;
    x.save();
    x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.clip();
    x.strokeStyle = 'rgba(43,32,24,0.16)'; x.lineWidth = 1.2; x.setLineDash([6, 5]);
    for (let k = -5; k <= 5; k++) { x.beginPath(); x.ellipse(cx, cy, Math.abs(k) / 6 * rx, ry, 0, 0, 7); x.stroke(); }
    for (let k = -5; k <= 5; k++) { const y = cy + k / 6 * ry; x.beginPath(); x.moveTo(cx - rx, y); x.lineTo(cx + rx, y); x.stroke(); }
    x.setLineDash([]); x.strokeStyle = 'rgba(160,40,30,0.3)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(cx - rx, cy); x.lineTo(cx + rx, cy); x.stroke();
    x.restore();
    x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.stroke();
    x.lineWidth = 1.5; x.beginPath(); x.ellipse(cx, cy, rx + 9, ry + 9, 0, 0, 7); x.stroke();
    x.strokeStyle = '#c9a227'; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, cy, rx + 5, ry + 5, 0, 0, 7); x.stroke();
    const W = x.canvas.width, H = x.canvas.height, rose = (px, py, r) => {
      x.save(); x.translate(px, py); x.strokeStyle = '#e8dcbc'; x.lineWidth = 1.2;
      x.beginPath(); x.arc(0, 0, r * 0.62, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, r * 0.7, 0, 7); x.stroke();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, L = i % 2 ? r * 0.55 : r; x.fillStyle = i % 2 ? '#8a7558' : '#e8dcbc'; x.beginPath(); x.moveTo(Math.cos(a) * L, Math.sin(a) * L); x.lineTo(Math.cos(a + 0.4) * r * 0.16, Math.sin(a + 0.4) * r * 0.16); x.lineTo(0, 0); x.lineTo(Math.cos(a - 0.4) * r * 0.16, Math.sin(a - 0.4) * r * 0.16); x.closePath(); x.fill(); x.stroke(); }
      x.fillStyle = '#e8dcbc'; x.font = `bold ${r * 0.28}px Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('K', 0, -r * 1.18);
      x.restore();
    };
    rose(W * 0.07, H * 0.1, W * 0.04); rose(W * 0.93, H * 0.9, W * 0.04);
    x.fillStyle = '#e8dcbc'; x.font = `italic bold ${W * 0.016}px Georgia, serif`; x.textAlign = 'center'; x.fillText('~ DÜNYA ~', W * 0.93, H * 0.08); x.font = `italic ${W * 0.009}px Georgia, serif`; x.fillText('Bilinen dünyanın sonu', W * 0.07, H * 0.93);
    x.strokeStyle = '#e8dcbc'; x.lineWidth = 2; x.strokeRect(6, 6, W - 12, H - 12);
  },
  // Ülke toprakları: her binanın çevresi, en yakın binanın sahibine ait
  buildTerritory() {
    const TG = this.kita ? 160 : 96, gw = Math.ceil(this.MW / TG), gh = Math.ceil(this.MH / TG);
    if (!this.terrCv) { this.terrCv = document.createElement('canvas'); this.terrCv.width = gw; this.terrCv.height = gh; this.terrOwn = new Int16Array(gw * gh); this.terrD = new Float32Array(gw * gh); this.terrImg = this.terrCv.getContext('2d').createImageData(gw, gh); }
    const own = this.terrOwn.fill(-1), D = this.terrD.fill(1e9);
    if (this.seatTG && this.seatTG.length === own.length) for (let c = 0; c < own.length; c++) { const si = this.seatTG[c]; if (si >= 0) { own[c] = this.seats[si].p; D[c] = 0.97; } }
    for (const b of this.blds) {
      if (!b.alive || (b.prog < 1 && b.type !== 'merkez') || RBT[b.type].hidden) continue;
      const lair = RBT[b.type].lair, R = lair ? this.players[b.p].R : b.type === 'merkez' ? 1500 : b.type === 'kule' ? 900 : 650, r = Math.ceil(R / TG), gx = (b.x / TG) | 0, gy = (b.y / TG) | 0;
      for (let j = Math.max(0, gy - r); j <= Math.min(gh - 1, gy + r); j++) for (let i = Math.max(0, gx - r); i <= Math.min(gw - 1, gx + r); i++) {
        const d = Math.hypot((i + 0.5) * TG - b.x, (j + 0.5) * TG - b.y); if (d > R) continue;
        const w = d / R * (b.type === 'merkez' || lair ? 0.8 : 1), c = j * gw + i;
        if (w < D[c] && (!this.kita || this.terr((i + 0.5) * TG, (j + 0.5) * TG) !== 4)) { D[c] = w; own[c] = b.p; }
      }
    }
    const rgb = this.players.map(p => [1, 3, 5].map(i => parseInt(p.color.slice(i, i + 2), 16))), A = this.terrImg.data;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const c = j * gw + i, o = c * 4, p = own[c];
      if (p < 0) { A[o + 3] = 0; continue; }
      const edge = false;
      A[o] = rgb[p][0]; A[o + 1] = rgb[p][1]; A[o + 2] = rgb[p][2]; A[o + 3] = edge ? 80 : 55;
    }
    this.terrCv.getContext('2d').putImageData(this.terrImg, 0, 0);
    // Sınır çizgileri (yumuşatılmış, vektör)
    this.terrB = [];
    const box = new Map();
    for (let c = 0; c < own.length; c++) { const p = own[c]; if (p < 0) continue; const i = c % gw, j = (c / gw) | 0; let b = box.get(p); if (!b) box.set(p, b = [i, j, i, j]); if (i < b[0]) b[0] = i; if (j < b[1]) b[1] = j; if (i > b[2]) b[2] = i; if (j > b[3]) b[3] = j; }
    for (const [p, b] of box) {
      const x0 = Math.max(0, b[0] - 2), y0 = Math.max(0, b[1] - 2), w = Math.min(gw, b[2] + 3) - x0, h = Math.min(gh, b[3] + 3) - y0;
      const F = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) F[j * w + i] = own[(y0 + j) * gw + x0 + i] === p ? 1 : 0;
      const segs = this.march(this.blur3(F, w, h), w, h, 0.5, TG, []);
      for (let q = 0; q < segs.length; q += 2) { segs[q] += x0 * TG; segs[q + 1] += y0 * TG; }
      this.terrB.push({ p, segs });
    }
    this.terrT = this.t; this.terrG = TG;
  },
  // Ülke adları (uzaktan bakışta, ekran yazısı)
  drawNames(x, a) {
    const k = this.dpr; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = a;
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    const boxes = [], order = this.players.slice().sort((a, b) => (a.team === 0 ? 0 : 1) - (b.team === 0 ? 0 : 1) || a.id - b.id);
    for (const p of order) {
      if (p.fauna || p.bandit) continue;
      const caps = p.wild && !p.city ? (p.alive ? [{ x: p.home[0], y: p.home[1] }] : []) : this.blds.filter(b => b.alive && b.p === p.id && b.type === 'merkez'); if (!caps.length) continue;
      let cx = 0, cy = 0; for (const b of caps) { cx += b.x; cy += b.y; } const [sx, sy] = this.toScreen(cx / caps.length, cy / caps.length - 500);
      if (sx < -200 || sy < -50 || sx > this.W + 200 || sy > this.H + 50) continue;
      const name = (p.icon ? p.icon + ' ' : '') + p.name.toLocaleUpperCase('tr').split('').join(' ');
      x.font = `bold italic ${Math.round((this.players.length > 20 ? 10 : 13) * k)}px Georgia, serif`;
      // Üst üste binen adları atla (yaklaşınca görünür)
      const hw = x.measureText(name).width / 2 + 4 * k, hh = 9 * k;
      if (boxes.some(r => Math.abs(r[0] - sx) < r[2] + hw && Math.abs(r[1] - sy) < hh * 2)) continue;
      boxes.push([sx, sy, hw]);
      x.strokeStyle = 'rgba(244,234,208,0.92)'; x.lineWidth = 4 * k; x.strokeText(name, sx, sy);
      x.fillStyle = INK; x.fillText(name, sx, sy);
      const w = x.measureText(name).width / 2; x.strokeStyle = p.color; x.lineWidth = 2 * k; x.beginPath(); x.moveTo(sx - w, sy + 9 * k); x.lineTo(sx + w, sy + 9 * k); x.stroke();
    }
    x.restore();
  },
  draw() {
    if (!this.active) return;
    const now = performance.now(), rdt = Math.min(0.05, (now - (this.lastDraw || now)) / 1000); this.lastDraw = now;
    if (this.camAnim) {
      const a = this.camAnim; a.t += rdt;
      const p = clamp(a.t / a.d, 0, 1), e = p * p * (3 - 2 * p), pe = 1 - Math.pow(1 - e, 3);
      this.cam.z = Math.exp(lerp(Math.log(a.z0), Math.log(a.z1), e)); this.cam.x = lerp(a.x0, a.x1, pe); this.cam.y = lerp(a.y0, a.y1, pe); this.clampCam();
      if (p >= 1) this.camAnim = null;
    }
    const x = this.ctx, c = this.cam, W = this.W, H = this.H, k = this.dpr;
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#ddcca0'; x.fillRect(0, 0, W, H);
    x.setTransform(c.z, 0, 0, c.z, W / 2 - c.x * c.z, H / 2 - c.y * c.z);
    x.imageSmoothingEnabled = true; x.drawImage(this.ground, 0, 0, this.MW, this.MH);
    const vx0 = c.x - W / c.z / 2 - 80, vx1 = c.x + W / c.z / 2 + 80, vy0 = c.y - H / c.z / 2 - 80, vy1 = c.y + H / c.z / 2 + 120;
    const inV0 = (px, py) => px > vx0 && px < vx1 && py > vy0 && py < vy1;
    const zf = c.z / k, over = this.kita && zf < 0.2;
    if (this.kita && zf > 0.15) this.drawChunks(x, vx0, vy0, vx1, vy1, clamp((zf - 0.15) / 0.08, 0, 1));
    let nVis = 0; for (const u of this.units) if (u.alive && inV0(u.x, u.y) && this.seenU(u)) nVis++;
    const inV = inV0;
    const detail = c.z / k > 0.5 && nVis < 450;
    x.lineCap = 'round'; x.lineJoin = 'round';
    if (over) this.drawOverview(x, inV0, k / c.z); else {
    // Yıkıntılar, cesetler
    for (const P of this.realms) this.realmGround(x, P, [vx0, vy0, vx1, vy1]);
    for (const r of this.ruins || []) if (inV(r.x, r.y)) { x.fillStyle = 'rgba(60,45,30,0.35)'; x.beginPath(); x.ellipse(r.x, r.y, r.w / 2, r.h / 2.5, 0, 0, 7); x.fill(); }
    for (const b of this.blds) if (b.alive && RBT[b.type].farm && inV(b.x, b.y) && this.seenB(b)) this.drawBld(x, b);
    if (detail) for (const cp of this.corpses) { if (inV(cp.x, cp.y)) Art.drawCorpse(x, cp); }
    else { x.fillStyle = 'rgba(43,32,24,0.45)'; x.beginPath(); for (const cp of this.corpses) if (inV(cp.x, cp.y)) { x.moveTo(cp.x + 5, cp.y); x.ellipse(cp.x, cp.y, 5, 1.8, 0, 0, 7); } x.fill(); }
    // Derinliğe göre nesneler
    const list = [], cheapT = zf < 0.42, ctr = [];
    for (const r of this.kita ? this.resIn(vx0, vy0, vx1, vy1) : this.res) {
      if (!inV(r.x, r.y)) continue;
      if (r.gone) continue;
      if (r.kind === 'tree' && cheapT) { if (r.amount > 0) ctr.push(r); continue; }
      if (r.kind === 'tree') { if (r.amount <= 0) { list.push({ y: r.y, d: () => { x.fillStyle = '#9b7a52'; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.ellipse(r.x, r.y, 4, 2, 0, 0, 7); x.fill(); x.stroke(); } }); continue; } list.push({ y: r.y, d: () => r.tt ? Art.treeT(x, r) : r.pine ? Art.pine(x, r.x, r.y, r.s) : Art.tree(x, r.x, r.y, r.s * 0.8) }); }
      else if (r.kind === 'gold' && r.amount > 0) list.push({ y: r.y, d: () => this.drawGold(x, r) });
      else if (r.kind === 'berry' && r.amount > 0) list.push({ y: r.y, d: () => this.drawBerry(x, r) });
      else if (r.kind === 'fish' && r.amount > 0) this.drawFish(x, r);
    }
    // Uzaktan ağaçlar: tek yolda hızlı çizim
    if (ctr.length) {
      ctr.sort((a, b) => a.y - b.y); x.strokeStyle = INK; x.lineWidth = 1.4; x.beginPath(); for (const r of ctr) { x.moveTo(r.x, r.y); x.lineTo(r.x, r.y - 10); } x.stroke();
      const CT = ['#93a05e', '#6f8a4a', '#6f9a4a', '#a3a35a', '#5a4a3e', '#e8ece6', '#4f7a3a', '#8fa070'];
      for (let tt = 0; tt < 8; tt++) { const pine = tt === 1 || tt === 5; x.fillStyle = CT[tt]; x.beginPath(); for (const r of ctr) { if ((r.tt || (r.pine ? 1 : 0)) !== tt) continue; const k = (r.s || 14) / 14; if (pine) { x.moveTo(r.x - 10 * k, r.y - 8); x.lineTo(r.x, r.y - 34 * k); x.lineTo(r.x + 10 * k, r.y - 8); x.closePath(); } else { x.moveTo(r.x + 12 * k, r.y - 20 * k); x.arc(r.x, r.y - 20 * k, 12 * k, 0, 7); } } x.fill(); x.stroke(); }
    }
    for (const c of this.camps) if (c.state === 'built' && !c.dead && inV(c.x, c.y)) this.campItems(x, c, list, inV);
    for (const P of this.realms) if (P.tents) for (const d of P.tents) if (inV(d.x, d.y)) list.push({ y: d.y, d: () => { Myth.tribeItem(x, d, P.color); if (d.k === 'fire' && Math.random() < 0.03) this.fx.push({ x: d.x, y: d.y - 24, smoke: 1, life: 1 }); } });
    for (const P of this.realms) if (P.deco) for (const d of P.deco) if (d.k !== 'puddle' && d.k !== 'lava' && inV(d.x, d.y)) list.push({ y: d.y, d: () => Myth.deco(x, d) });
    for (const b of this.blds) if (b.alive && !RBT[b.type].farm && inV(b.x, b.y) && this.seenB(b)) list.push({ y: b.y + b.h / 2, d: () => this.drawBld(x, b) });
    Art.wallItems(x, this.walls.filter(w => inV((w.x1 + w.x2) / 2, (w.y1 + w.y2) / 2)), list);
    const selSet = new Set(this.sel);
    if (detail) for (const u of this.units) if (u.alive && inV(u.x, u.y) && this.seenU(u)) {
      if (u.naval) { list.push({ y: u.y - 16, d: () => this.drawShip(x, u, 'back', selSet.has(u)) }); list.push({ y: u.y + 10, d: () => this.drawShip(x, u, 'front', selSet.has(u)) }); }
      else list.push({ y: u.y + (u.elev ? 4 : 0), d: () => this.drawUnit(x, u, detail, selSet.has(u)) });
    }
    list.sort((a, b) => a.y - b.y);
    for (const o of list) o.d();
    if (!detail) this.drawCrowd(x, inV, selSet);
    // Mermiler
    x.strokeStyle = INK; x.lineWidth = 1.3;
    for (const q of this.proj) {
      if (!inV(q.x, q.y) || !this.isVis(q.x, q.y)) continue;
      const py = q.y - q.z * 0.6;
      if (q.kind === 'arrow' || q.kind === 'bolt') { const a = Math.atan2(q.vy - q.vz * 0.6, q.vx); x.beginPath(); x.moveTo(q.x, py); x.lineTo(q.x - Math.cos(a) * 11, py - Math.sin(a) * 11); x.stroke(); }
      else { x.fillStyle = q.kind === 'ball' ? '#2d2d2d' : q.kind === 'venom' ? '#5fae3a' : q.kind === 'fire' ? '#e8742a' : '#9a8b70'; x.beginPath(); x.arc(q.x, py, q.kind === 'ball' ? 5 : 7, 0, 7); x.fill(); x.stroke(); }
    }
    for (const f of this.fx) {
      if (f.splash) { x.strokeStyle = `rgba(255,255,255,${0.8 * f.life})`; x.lineWidth = 1.5; x.beginPath(); x.ellipse(f.x, f.y, 6 + (1.5 - f.life) * 16, 2 + (1.5 - f.life) * 5, 0, 0, 7); x.stroke(); }
      else if (f.smoke) { x.fillStyle = `rgba(120,110,100,${0.4 * f.life})`; x.beginPath(); x.arc(f.x, f.y - (1.2 - f.life) * 40, 16 + (1.2 - f.life) * 20, 0, 7); x.fill(); }
      else { x.globalAlpha = clamp(f.life, 0, 1); x.font = 'bold 13px Georgia, serif'; x.textAlign = 'center'; x.fillStyle = '#2b2018'; x.fillText(f.text, f.x, f.y); x.globalAlpha = 1; }
    }
    }
    // Sis: keşfedilmemiş yer boş parşömen, görüş dışı yer karanlık
    // Haritanın şekli her yerde görünür; keşfedilmemiş yerde sadece düşman askerleri ve binaları gizlidir
    if (this.kita && zf < 0.24) this.drawNames(x, clamp((0.24 - zf) / 0.06, 0, 1));
    if (this.kita && zf >= 0.12 && zf < 0.9) this.drawSeatNames(x, clamp((zf - 0.12) / 0.06, 0, 1));
    // Seçili bina
    if (this.selB && this.selB.alive) { const b = this.selB; x.strokeStyle = '#fff'; x.lineWidth = 2.5 / c.z * k; x.setLineDash([6, 4]); x.strokeRect(b.x - b.w / 2 - 6, b.y - b.h / 2 - 6, b.w + 12, b.h + 12); x.setLineDash([]); if (b.rally) { x.strokeStyle = 'rgba(192,40,30,0.8)'; x.beginPath(); x.moveTo(b.x, b.y); x.lineTo(b.rally.x, b.rally.y); x.stroke(); x.fillStyle = '#c0281e'; x.beginPath(); x.moveTo(b.rally.x, b.rally.y); x.lineTo(b.rally.x, b.rally.y - 24); x.lineTo(b.rally.x + 14, b.rally.y - 18); x.lineTo(b.rally.x, b.rally.y - 12); x.fill(); } }
    if (this.selW && this.selW.hp > 0) { const w = this.selW, H = this.wallH(w); x.strokeStyle = '#fff'; x.lineWidth = 3 / c.z * k; x.setLineDash([8, 5]); x.beginPath(); x.moveTo(w.x1, w.y1 + 6); x.lineTo(w.x2, w.y2 + 6); x.moveTo(w.x1, w.y1 - H - 12); x.lineTo(w.x2, w.y2 - H - 12); x.stroke(); x.setLineDash([]); }
    // Hayalet bina / sur
    if (this.tool && RBT[this.tool] && this.ghost) { const [gx, gy] = this.ghost, B = RBT[this.tool], ok = this.canPlace(this.tool, gx, gy); x.globalAlpha = 0.55; this.drawBld(x, { type: this.tool, x: gx, y: gy, w: B.w, h: B.h, prog: 1, p: 0, hp: 1, maxhp: 1 }); x.globalAlpha = 1; x.strokeStyle = ok ? '#2e8b3a' : '#c0281e'; x.lineWidth = 2; x.strokeRect(gx - B.w / 2, gy - B.h / 2, B.w, B.h); }
    if (this.wallDrag) { const d = this.wallDrag; x.globalAlpha = 0.6; Art.wallItems(x, [{ x1: d.x1, y1: d.y1, x2: d.x2, y2: d.y2, lvl: RWALL[this.tool].lvl, hp: 1, maxhp: 1 }], null); x.globalAlpha = 1; }
    if (this.marker) { const m = this.marker; x.strokeStyle = m.red ? 'rgba(192,40,30,0.9)' : 'rgba(43,32,24,0.8)'; x.lineWidth = 2; x.beginPath(); x.arc(m.x, m.y, 10 + (1 - m.t) * 14, 0, 7); x.stroke(); }
    if (this.boxSel) { const [a, b2, cc, d] = this.boxSel; x.strokeStyle = '#fff'; x.lineWidth = 1.5 / c.z * k; x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(a, b2, cc - a, d - b2); x.strokeRect(a, b2, cc - a, d - b2); }
    x.setTransform(1, 0, 0, 1, 0, 0);
    this.mmT = (this.mmT || 0) - 1; if (this.mmT <= 0) { this.mmT = 8; this.drawMinimap(); }
  },
  drawUnit(x, u, detail, sel) {
    if (sel) { x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(u.x, u.y, u.machine || u.big ? 26 : 9, u.machine || u.big ? 9 : 3.6, 0, 0, 7); x.stroke(); }
    if (!detail) {
      // Uzaktan: basit çizgi figür
      x.strokeStyle = INK; x.lineWidth = 2;
      x.beginPath(); x.moveTo(u.x, u.y); x.lineTo(u.x, u.y - 14); x.stroke();
      x.fillStyle = u.color; x.beginPath(); x.arc(u.x, u.y - 18, u.machine ? 7 : 4, 0, 7); x.fill();
      return;
    }
    if (u.climb) this.drawRope(x, u);
    const U = RUT[u.type], lift = (u.elev || 0) + (u.fly ? u.fly + Math.sin(this.t * 2 + u.id) * 5 : 0);
    if (u.fly) { x.fillStyle = 'rgba(43,32,24,0.16)'; x.beginPath(); x.ellipse(u.x, u.y, u.big ? 30 : 12, u.big ? 6 : 3, 0, 0, 7); x.fill(); }
    x.save(); x.translate(u.x, u.y - lift);
    if (!u.machine && !u.aboard && !u.elev && !u.fly) { x.fillStyle = 'rgba(43,32,24,0.18)'; x.beginPath(); x.ellipse(0, 0, u.big ? 24 : MOUNT(u) ? 13 : 6, u.big ? 5 : 2.4, 0, 0, 7); x.fill(); }
    x.scale(FS, FS); if (u.big) x.scale(1.35, 1.35); if (U.scale) x.scale(U.scale, U.scale);
    if (u.type === 'gocer') this.drawCaravan(x, u);
    else if (u.type === 'kervan') this.drawKervan(x, u);
    else if (u.machine) {
      const f = { id: u.id, type: u.type, dir: u.dir, atkT: u.atkT, color: u.color, hat: u.hat, team: 0 };
      Art.drawCrew(x, f, 0); x.save(); x.scale(1.9, 1.9); Art.drawMachineShape(x, f); x.restore(); Art.drawCrew(x, f, 1);
    } else {
      if (u.acro) { const p = u.acro.t / u.acro.d; if (u.acro.k === 'jump') x.translate(0, -Math.sin(p * Math.PI) * 40); else x.scale(Math.cos(p * Math.PI * 2) || 0.05, 1); }
      if (u.st && u.st.k === 'duck') { x.translate(0, 10); x.scale(1, 0.72); }
      const f = this.artF(u);
      if (u.type === 'elci') { const d = u.dir || 1; x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.moveTo(-8 * d, -40); x.lineTo(-8 * d, -96); x.stroke(); x.fillStyle = '#fbf7ec'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(-8 * d, -96); x.lineTo(-8 * d - 22 * d, -90 + Math.sin(this.t * 6 + u.id) * 3); x.lineTo(-8 * d, -80); x.closePath(); x.fill(); x.stroke(); }
      if (u.type === 'koylu' && u.carry.n > 3) { x.fillStyle = u.carry.kind === 'wood' ? '#b38d60' : u.carry.kind === 'gold' ? '#e8b923' : '#c9a877'; x.strokeStyle = INK; x.lineWidth = 1.2; x.fillRect(-10, -58, 14, 8); x.strokeRect(-10, -58, 14, 8); }
      if (U.myth) Myth.unit(x, u, U.myth); else Art.drawBody(x, f);
      if (u.rank) this.drawOfficer(x, u);
    }
    x.restore();
    if (U.boss) { x.save(); x.font = 'bold 12px Georgia, serif'; x.textAlign = 'center'; x.lineWidth = 3; x.strokeStyle = 'rgba(251,247,236,0.9)'; const ty = u.y - lift - 50 * (U.scale || 1) - 14; x.strokeText(U.name, u.x, ty); x.fillStyle = '#2b2018'; x.fillText(U.name, u.x, ty); x.restore(); }
    if (u.king) { x.save(); x.font = 'bold 11px Georgia, serif'; x.textAlign = 'center'; x.lineWidth = 3; x.strokeStyle = 'rgba(251,247,236,0.9)'; const ty = u.y - 62; x.strokeText('👑 ' + u.name, u.x, ty); x.fillStyle = '#2b2018'; x.fillText('👑 ' + u.name, u.x, ty); x.restore(); }
    if ((sel || u.hp < u.maxhp) && u.hp > 0) { const w = u.machine || u.big ? 30 : 12, pct = u.hp / u.maxhp, hy = u.y - lift - (u.machine ? 50 : u.big ? 46 * (U.scale || 1) + 8 : 36); x.fillStyle = 'rgba(43,32,24,0.5)'; x.fillRect(u.x - w / 2, hy, w, 2.6); x.fillStyle = u.p === 0 ? '#5f8f3a' : this.enemyOf(0, u.p) ? '#b8382c' : '#2f6fa8'; x.fillRect(u.x - w / 2, hy, w * pct, 2.6); }
  },
  // Bölük komutanı (sorguç, kuşak) ve sancaktar (bölüğün renginde dalgalanan sancak)
  drawOfficer(x, u) {
    x.save(); x.scale(u.dir || 1, 1); x.lineCap = 'round';
    if (u.rank === 'flag') {
      const wv = Math.sin(this.t * 5 + u.id) * 3;
      x.strokeStyle = '#5a3d22'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(-7, 2); x.lineTo(-7, -104); x.stroke();
      x.fillStyle = u.color; x.strokeStyle = INK; x.lineWidth = 1.3;
      x.beginPath(); x.moveTo(-7, -102); x.quadraticCurveTo(8, -104 + wv, 26, -100 + wv); x.lineTo(22, -90 + wv * 0.6); x.lineTo(26, -80 + wv); x.quadraticCurveTo(8, -84 + wv, -7, -82); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#fbf7ec'; x.beginPath(); x.arc(7, -92 + wv * 0.5, 4.2, 0, 7); x.fill(); x.fillStyle = u.color; x.beginPath(); x.arc(8.6, -92 + wv * 0.5, 3.4, 0, 7); x.fill();
      x.fillStyle = '#e8b923'; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.arc(-7, -106, 2.6, 0, 7); x.fill(); x.stroke();
    } else {
      x.strokeStyle = '#c0281e'; x.lineWidth = 3; x.beginPath(); x.moveTo(-3, -37); x.lineTo(5, -26); x.stroke();
      x.fillStyle = '#c0281e'; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.ellipse(4, -64, 2.4, 8, 0.35, 0, 7); x.fill(); x.stroke();
      x.fillStyle = '#e8b923'; x.beginPath(); x.arc(2.6, -56, 2, 0, 7); x.fill(); x.stroke();
    }
    x.restore();
  },
  // Kancalı ip: atılırken havada yay çizer, sonra surun tepesine gerilir
  drawRope(x, u) {
    const c = u.climb, p = c.t / c.d, hx = u.x + (u.dir || 1) * 6, hy = u.y - (u.elev || 0) - 22, topX = c.px, topY = c.py - c.h;
    x.save(); x.strokeStyle = '#4a321d'; x.lineWidth = 2; x.beginPath();
    if (p < 0.3) { const k = p / 0.3, ex = lerp(hx, topX, k), ey = lerp(hy, topY, k) - Math.sin(k * Math.PI) * 30; x.moveTo(hx, hy); x.quadraticCurveTo((hx + ex) / 2, Math.min(hy, ey) - 18, ex, ey); x.stroke(); x.strokeStyle = INK; x.beginPath(); x.arc(ex, ey, 2.4, 0, 7); x.stroke(); }
    else { x.moveTo(topX, topY); x.lineTo(p < 0.8 ? hx : topX, p < 0.8 ? hy : topY + 4); x.stroke(); x.strokeStyle = INK; x.lineWidth = 1.2; x.beginPath(); x.moveTo(topX - 4, topY - 3); x.lineTo(topX, topY); x.lineTo(topX + 4, topY - 3); x.stroke(); }
    x.restore();
  },
  // Birimin çizim kılığı (millete özel birlikler, kral)
  artF(u) {
    if (u.type === 'koylu') return Object.assign({}, u, { type: 'inf', tool: u.tool || null, armorTier: 0 });
    if (u.type === 'elci') return Object.assign({}, u, { type: 'cav', tool: 'asa' });
    if (u.type === 'coban') return Object.assign({}, u, { type: 'inf', tool: 'asa', armorTier: 0, hat: 'yok' });
    if (u.type === 'halk') return Object.assign({}, u, u.id % 2 ? { type: 'cleric', robe: ['#b03a2e', '#2e6f9e', '#7d6b3a', '#6a4c93', '#3f7f4f'][u.id % 5] } : { type: 'inf', tool: 'asa', armorTier: 0 });
    if (u.king) return Object.assign({}, u, { type: 'cav', isCmd: true });
    const A = RUT[u.type].art; if (!A) return u;
    return Object.assign({}, u, { type: A.body || A.type || 'inf', tool: A.tool || null, hat: A.hat || u.hat, camel: A.camel, armorTier: u.armorTier || A.armor || 0 });
  },
  // Kalabalık / uzak görünüm: renk başına tek yol, hızlı çöp adamlar
  drawCrowd(x, inV, selSet) {
    const all = this.units.filter(u => u.alive && inV(u.x, u.y) && this.seenU(u)), ships = all.filter(u => u.naval), vis = ships.length ? all.filter(u => !u.naval) : all;
    for (const s of ships) this.drawShip(x, s, 'back', selSet.has(s));
    x.strokeStyle = '#8b6a46'; x.lineWidth = 1.2; x.beginPath();
    for (const u of vis) if (u.climb) { const c = u.climb; x.moveTo(c.px, c.py - c.h); x.lineTo(u.x, u.y - (u.elev || 0) - 10); }
    x.stroke();
    for (const u of vis) if (u.elev || u.fly) u.y -= (u.elev || 0) + (u.fly || 0);
    this.crowd(x, vis, selSet);
    for (const u of vis) if (u.elev || u.fly) u.y += (u.elev || 0) + (u.fly || 0);
    for (const s of ships) this.drawShip(x, s, 'front', selSet.has(s));
  },
  crowd(x, vis, selSet) {
    x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath();
    for (const u of vis) if (selSet.has(u)) { x.moveTo(u.x + 8, u.y); x.ellipse(u.x, u.y, 8, 3, 0, 0, 7); }
    x.stroke();
    x.strokeStyle = INK; x.lineWidth = 1.8; x.beginPath();
    for (const u of vis) {
      const cav = MOUNT(u) || u.big, w = Math.sin(u.ph) * 3, h = u.big ? 30 : cav ? 20 : 14, s = u.machine ? 2 : 1;
      if (RUT[u.type].animal && !MOUNT(u) && !u.big) { x.moveTo(u.x - 6, u.y - 6); x.lineTo(u.x + 6, u.y - 6); x.lineTo(u.x + 9, u.y - 8); x.moveTo(u.x - 5, u.y - 6); x.lineTo(u.x - 5, u.y); x.moveTo(u.x + 4, u.y - 6); x.lineTo(u.x + 4, u.y); continue; }
      if (u.big) { x.moveTo(u.x - 16, u.y - 16); x.lineTo(u.x + 16, u.y - 16); x.lineTo(u.x + 20, u.y - 6); x.moveTo(u.x - 14, u.y - 16); x.lineTo(u.x - 14, u.y); x.moveTo(u.x + 12, u.y - 16); x.lineTo(u.x + 12, u.y); }
      else if (cav) { x.moveTo(u.x - 8, u.y - 8); x.lineTo(u.x + 8, u.y - 8); x.moveTo(u.x - 6, u.y - 8); x.lineTo(u.x - 6 + w, u.y); x.moveTo(u.x + 6, u.y - 8); x.lineTo(u.x + 6 - w, u.y); }
      else if (u.machine) { x.moveTo(u.x - 14, u.y - 4); x.lineTo(u.x + 14, u.y - 4); x.moveTo(u.x, u.y - 4); x.lineTo(u.x + 10 * u.dir, u.y - 22); }
      else { x.moveTo(u.x + w, u.y); x.lineTo(u.x, u.y - 7); x.lineTo(u.x - w, u.y); }
      x.moveTo(u.x, u.y - (u.big ? 16 : cav ? 8 : 7)); x.lineTo(u.x, u.y - h * s);
      if (u.type !== 'koylu' && !u.machine && !u.nc) { const a = u.atkT > 0 ? -0.6 : 0.4; x.moveTo(u.x, u.y - h + 3); x.lineTo(u.x + u.dir * 9 * Math.cos(a), u.y - h + 3 + 9 * Math.sin(a) - (u.ranged ? 0 : 5)); }
    }
    x.stroke();
    const byC = new Map();
    for (const u of vis) { let l = byC.get(u.color); if (!l) byC.set(u.color, l = []); l.push(u); }
    x.lineWidth = 1;
    for (const [col, l] of byC) {
      x.fillStyle = col; x.beginPath();
      for (const u of l) { if (RUT[u.type].animal && !u.big) continue; const hy = u.y - (u.big ? 34 : MOUNT(u) ? 24 : 18); x.moveTo(u.x + 4, hy); x.arc(u.x, hy, 4, 0, 7); }
      x.fill(); x.stroke();
    }
    // Sancaktarlar: uzaktan da bölükler görünsün
    const flags = vis.filter(u => u.rank === 'flag');
    if (flags.length) { x.strokeStyle = INK; x.lineWidth = 1.4; x.beginPath(); for (const u of flags) { x.moveTo(u.x - 3, u.y); x.lineTo(u.x - 3, u.y - 42); } x.stroke(); for (const u of flags) { x.fillStyle = u.color; x.beginPath(); x.moveTo(u.x - 3, u.y - 42); x.lineTo(u.x + 11, u.y - 38); x.lineTo(u.x - 3, u.y - 33); x.closePath(); x.fill(); x.stroke(); } }
    // Krallar: altın taç
    x.fillStyle = '#e8b923'; x.beginPath();
    for (const u of vis) if (u.king) { const hy = u.y - 29; x.moveTo(u.x - 5, hy); x.lineTo(u.x - 5, hy - 7); x.lineTo(u.x - 2, hy - 4); x.lineTo(u.x, hy - 8); x.lineTo(u.x + 2, hy - 4); x.lineTo(u.x + 5, hy - 7); x.lineTo(u.x + 5, hy); x.closePath(); }
    x.fill(); x.stroke();
  },
  resIn(x0, y0, x1, y1) {
    const out = [], C = 160;
    for (let gx = Math.max(0, (x0 / C) | 0); gx <= (x1 / C) | 0; gx++) for (let gy = Math.max(0, (y0 / C) | 0); gy <= (y1 / C) | 0; gy++) { const l = this.rgrid.get(gx * 10000 + gy); if (l) for (const r of l) out.push(r); }
    return out;
  },
  // Uzaktan bakış: haritanın resmi üstünde kaleler ve ordular işaret olarak
  drawOverview(x, inV, s) {
    // Ülke toprakları (renkli bölge, sınırı koyu)
    if (!this.terrCv || this.t - this.terrT > 2 || this.t < this.terrT) this.buildTerritory();
    const c = this.cam, hw = this.W / c.z / 2, hh = this.H / c.z / 2;
    for (const P of this.realms) if (P.city || P.mineGuild) this.realmGround(x, P, [c.x - hw, c.y - hh, c.x + hw, c.y + hh], s);
    x.imageSmoothingEnabled = true; x.drawImage(this.terrCv, 0, 0, this.terrCv.width * this.terrG, this.terrCv.height * this.terrG);
    x.setLineDash([7 * s, 4 * s]); x.lineWidth = 2.2 * s;
    for (const B of this.terrB) { x.strokeStyle = this.players[B.p].color; x.beginPath(); const A = B.segs; for (let q = 0; q < A.length; q += 4) { x.moveTo(A[q], A[q + 1]); x.lineTo(A[q + 2], A[q + 3]); } x.stroke(); }
    x.setLineDash([]);
    // Başkent: küçük bir nokta (şehri görmek için yaklaş)
    for (const b of this.blds) {
      if (!b.alive || b.type !== 'merkez' || !inV(b.x, b.y)) continue;
      x.fillStyle = this.players[b.p].color; x.strokeStyle = INK; x.lineWidth = 1 * s;
      x.beginPath(); x.arc(b.x, b.y, 2.4 * s, 0, 7); x.fill(); x.stroke();
    }
    // Ordular: minik noktalar
    const G = 30 * s, groups = new Map();
    for (const u of this.units) {
      if (!u.alive || !inV(u.x, u.y) || !this.seenU(u)) continue;
      const key = (((u.x / G) | 0) * 100000 + ((u.y / G) | 0)) * 8 + u.p;
      let g = groups.get(key); if (!g) groups.set(key, g = { n: 0, x: 0, y: 0, p: u.p, sel: false });
      g.n++; g.x += u.x; g.y += u.y; if (this.sel.includes(u)) g.sel = true;
    }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${9 * s}px Georgia, serif`;
    for (const g of groups.values()) {
      const gx = g.x / g.n, gy = g.y / g.n, r = Math.min(3.2, 1.1 + Math.sqrt(g.n) * 0.18) * s;
      x.fillStyle = this.players[g.p].color; x.strokeStyle = g.sel ? '#fff' : INK; x.lineWidth = (g.sel ? 1.6 : 0.7) * s;
      x.beginPath(); x.arc(gx, gy, r, 0, 7); x.fill(); x.stroke();
    }
  },
  /* ---------- Yakın bakış: haritadan üretilen gerçek ölçekli zemin ---------- */
  drawChunks(x, x0, y0, x1, y1, alpha) {
    const CS = 1024; this.frame++; this.chunkBudget = 3;
    const i0 = Math.max(0, (x0 / CS) | 0), i1 = Math.min(Math.ceil(this.MW / CS) - 1, (x1 / CS) | 0), j0 = Math.max(0, (y0 / CS) | 0), j1 = Math.min(Math.ceil(this.MH / CS) - 1, (y1 / CS) | 0);
    x.globalAlpha = alpha;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const key = i * 1000 + j; let c = this.chunks.get(key);
      if (!c && this.chunkBudget-- > 0) { c = { cv: this.genChunk(i * CS, j * CS, CS) }; this.chunks.set(key, c); }
      if (!c) continue;
      c.t = this.frame; x.drawImage(c.cv, i * CS, j * CS, CS + 1, CS + 1);
    }
    x.globalAlpha = 1;
    if (this.chunks.size > 26) { const old = [...this.chunks.entries()].sort((a, b) => a[1].t - b[1].t).slice(0, this.chunks.size - 26); for (const [k2] of old) this.chunks.delete(k2); }
  },
  genChunk(X, Y, CS) {
    const RES = 512, k = RES / CS, tc = this.tc, TW = this.TW, TH = this.TH, T = this.T;
    const at = (cx, cy) => cx < 0 || cy < 0 || cx >= TW || cy >= TH ? 4 : T[cy * TW + cx];
    const cv = document.createElement('canvas'); cv.width = cv.height = RES; const x = cv.getContext('2d');
    // 1) Arazi renk alanı (yumuşak geçişli)
    const cx0 = Math.floor(X / tc) - 1, cy0 = Math.floor(Y / tc) - 1, n = Math.ceil(CS / tc) + 3;
    x.imageSmoothingEnabled = true;
    x.drawImage(this.fieldCv(cx0, cy0, n, n, 6), 0, 0, n, n, (cx0 * tc - X) * k, (cy0 * tc - Y) * k, n * tc * k, n * tc * k);
    x.save(); x.scale(k, k); x.translate(-X, -Y); x.lineCap = 'round'; x.lineJoin = 'round';
    // 2) Mürekkep kıyı çizgisi ve kıyıya paralel dalga çizgileri
    const M = 2, ca = Math.floor(X / tc) - M, cb = Math.floor(Y / tc) - M, ce = Math.ceil((X + CS) / tc) + M, cf = Math.ceil((Y + CS) / tc) + M;
    const ci = Math.round(X / CS), cj = Math.round(Y / CS);
    const segs = (B, lw, col) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { const A = B.get(i * 1000 + j); if (A) for (let q = 0; q < A.length; q += 4) { x.moveTo(A[q], A[q + 1]); x.lineTo(A[q + 2], A[q + 3]); } } x.stroke(); };
    segs(this.geo.rippleB, 2.4, 'rgba(43,32,24,0.3)');
    segs(this.geo.coastB, 4.5, INK);
    // 4) Doku: çimen öbekleri, kum tepeleri, dalgalar, dağ zirveleri (hücreye bağlı sabit rastgelelik)
    const peaks = [];
    for (let cy = cb - 3; cy <= cf + 3; cy++) for (let cx = ca; cx <= ce; cx++) {
      const v = at(cx, cy), rnd = seeded((cx * 73856093) ^ (cy * 19349663) ^ 0x5bd1e995), px = cx * tc, py = cy * tc;
      const bv = cx < 0 || cy < 0 || cx >= TW || cy >= TH ? 7 : this.BI[cy * TW + cx];
      if (bv === 7) continue;
      if (bv === 6 && v === 2 && cy >= cb && cy <= cf && rnd() < 0.22) { const gx = px + rnd() * tc, gy = py + rnd() * tc; x.strokeStyle = 'rgba(216,70,30,0.8)'; x.lineWidth = 3; x.beginPath(); x.moveTo(gx, gy - 20); x.quadraticCurveTo(gx - 8, gy - 6, gx + 2, gy + 14); x.stroke(); x.strokeStyle = 'rgba(248,200,60,0.75)'; x.lineWidth = 1; x.stroke(); }
      if (bv && v < 2 && cy >= cb && cy <= cf) {
        // İklime özgü doku
        if (bv === 1) { x.fillStyle = 'rgba(120,140,160,0.35)'; for (let t = 0; t < 3; t++) { x.beginPath(); x.ellipse(px + rnd() * tc, py + rnd() * tc, 6 + rnd() * 8, 2, 0, 0, 7); x.fill(); } x.strokeStyle = 'rgba(90,110,130,0.4)'; x.lineWidth = 1.2; x.beginPath(); const gx = px + rnd() * tc, gy = py + rnd() * tc; x.moveTo(gx - 10, gy); x.lineTo(gx, gy - 4); x.lineTo(gx + 10, gy); x.stroke(); continue; }
        if (bv === 6) { x.strokeStyle = 'rgba(40,30,24,0.45)'; x.lineWidth = 1.3; x.beginPath(); for (let t = 0; t < 2; t++) { const gx = px + rnd() * tc, gy = py + rnd() * tc; x.moveTo(gx - 6, gy); x.lineTo(gx, gy - 3); x.lineTo(gx + 7, gy + 1); } x.stroke(); if (rnd() < 0.18) { const gx = px + rnd() * tc, gy = py + rnd() * tc; x.strokeStyle = 'rgba(216,70,30,0.75)'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(gx - 22, gy); x.quadraticCurveTo(gx - 6, gy - 8, gx + 4, gy + 2); x.quadraticCurveTo(gx + 14, gy + 8, gx + 26, gy - 2); x.stroke(); x.strokeStyle = 'rgba(248,200,60,0.7)'; x.lineWidth = 0.9; x.stroke(); } continue; }
        if (bv === 5) { x.strokeStyle = 'rgba(60,80,40,0.55)'; x.lineWidth = 1.2; x.beginPath(); for (let t = 0; t < 4; t++) { const gx = px + rnd() * tc, gy = py + rnd() * tc; x.moveTo(gx, gy); x.lineTo(gx - 2, gy - 12); x.moveTo(gx + 3, gy); x.lineTo(gx + 4, gy - 10); } x.stroke(); if (rnd() < 0.3) { x.fillStyle = 'rgba(110,130,110,0.5)'; x.beginPath(); x.ellipse(px + rnd() * tc, py + rnd() * tc, 10 + rnd() * 10, 3 + rnd() * 2, 0, 0, 7); x.fill(); } continue; }
        if (bv === 4) { x.strokeStyle = 'rgba(150,120,50,0.5)'; x.lineWidth = 1.4; x.beginPath(); for (let t = 0; t < 3; t++) { const gx = px + rnd() * tc, gy = py + rnd() * tc; x.moveTo(gx, gy); x.lineTo(gx - 4, gy - 8); x.moveTo(gx, gy); x.lineTo(gx + 4, gy - 9); } x.stroke(); continue; }
        if (bv === 3) { x.strokeStyle = 'rgba(30,70,24,0.55)'; x.lineWidth = 1.6; x.beginPath(); for (let t = 0; t < 6; t++) { const gx = px + rnd() * tc, gy = py + rnd() * tc; x.moveTo(gx, gy); x.lineTo(gx - 4, gy - 8); x.moveTo(gx, gy); x.lineTo(gx + 1, gy - 10); x.moveTo(gx, gy); x.lineTo(gx + 5, gy - 7); } x.stroke(); continue; }
      }
      if (v === 2) { const hi = this.HI[cy * TW + cx] && cx >= 0 && cy >= 0 && cx < TW && cy < TH;
        if (hi) { for (let t = 0; t < 2; t++) if (rnd() < 0.62) peaks.push([px + rnd() * tc, py + rnd() * tc, rand2(rnd, 110, 200), rnd() < 0.85, 1]); }
        else if (rnd() < 0.28) peaks.push([px + rnd() * tc, py + rnd() * tc, rand2(rnd, 24, 46), false, 0]);
        if (cy >= cb && cy <= cf) { x.strokeStyle = hi ? 'rgba(60,40,24,0.55)' : 'rgba(70,50,30,0.4)'; x.lineWidth = 1.3; x.beginPath(); for (let t = 0; t < (hi ? 6 : 3); t++) { const gx = px + rnd() * tc, gy = py + rnd() * tc; x.moveTo(gx - 5, gy); x.lineTo(gx, gy - 5); x.lineTo(gx + 6, gy); } x.stroke(); }
        continue; }
      if (cy < cb || cy > cf) continue;
      if (v === 0 || v === 1) {
        x.strokeStyle = v === 1 ? 'rgba(40,62,24,0.5)' : 'rgba(70,86,34,0.45)'; x.lineWidth = 1.6; x.beginPath();
        for (let t = 0; t < (v === 1 ? 4 : 3); t++) { const gx = px + rnd() * tc, gy = py + rnd() * tc; x.moveTo(gx, gy); x.lineTo(gx - 3, gy - 7); x.moveTo(gx, gy); x.lineTo(gx + 1, gy - 8); x.moveTo(gx, gy); x.lineTo(gx + 4, gy - 6); }
        x.stroke();
      } else if (v === 3) {
        if (rnd() < 0.45) { const gx = px + rnd() * tc, gy = py + rnd() * tc, w = 20 + rnd() * 40; x.strokeStyle = 'rgba(130,90,40,0.45)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(gx - w, gy); x.quadraticCurveTo(gx, gy - w * 0.35, gx + w, gy); x.stroke(); }
        if (rnd() < 0.3) { x.fillStyle = 'rgba(120,90,50,0.25)'; x.fillRect(px + rnd() * tc, py + rnd() * tc, 2, 2); }
      } else if (v >= 4 && rnd() < 0.3) {
        const gx = px + rnd() * tc, gy = py + rnd() * tc; x.strokeStyle = 'rgba(255,255,255,0.45)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(gx - 9, gy); x.quadraticCurveTo(gx - 4, gy - 4, gx, gy); x.quadraticCurveTo(gx + 4, gy + 4, gx + 9, gy); x.stroke();
      }
    }
    peaks.sort((a, b) => a[1] - b[1]);
    for (const [px, py, h, snow, hi] of peaks) {
      const w = h * (hi ? 1.1 : 1.35);
      x.fillStyle = hi ? '#cbb790' : '#ddcca6'; x.strokeStyle = INK; x.lineWidth = 2;
      if (this.bio(px, py) === 6) x.fillStyle = '#7a6a5c'; else if (this.bio(px, py) === 1) x.fillStyle = '#eef0ea';
      x.beginPath(); x.moveTo(px - w / 2, py); x.lineTo(px - w * 0.08, py - h); x.lineTo(px + w / 2, py); x.closePath(); x.fill();
      if (hi) {
        // Sarp kaya: sağ yamaçta tarama, kayalık sırtlar
        x.strokeStyle = 'rgba(43,32,24,0.55)'; x.lineWidth = 1.1; x.beginPath();
        for (let k = 1; k < 9; k++) { const t = k / 9; x.moveTo(px - w * 0.08 + w * 0.29 * t, py - h + h * t * 0.5); x.lineTo(px - w * 0.08 + w * 0.58 * t, py - h * (1 - t) * 0.15); }
        x.moveTo(px - w * 0.08, py - h); x.lineTo(px - w * 0.18, py - h * 0.45); x.lineTo(px - w * 0.3, py - h * 0.2); x.stroke();
      }
      if (snow) { x.fillStyle = '#f4f0e6'; x.strokeStyle = INK; x.lineWidth = 1.4; x.beginPath(); x.moveTo(px - w * 0.08, py - h); x.lineTo(px - w * 0.2, py - h * 0.7); x.lineTo(px - w * 0.1, py - h * 0.76); x.lineTo(px, py - h * 0.68); x.lineTo(px + w * 0.1, py - h * 0.72); x.closePath(); x.fill(); }
      x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.moveTo(px - w / 2, py); x.lineTo(px - w * 0.08, py - h); x.lineTo(px + w / 2, py); x.stroke();
    }
    // Dünyanın kenarı
    const ex = this.MW / 2, ey = this.MH / 2, rx = (TW / 2 - 4) * tc, ry = (TH / 2 - 4) * tc;
    if (this.BI.length > 1e6 && (Math.abs((X - ex) / rx) > 0.6 || Math.abs((Y - ey) / ry) > 0.6)) { x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.ellipse(ex, ey, rx, ry, 0, 0, 7); x.stroke(); x.strokeStyle = '#c9a227'; x.lineWidth = 3; x.beginPath(); x.ellipse(ex, ey, rx + 12, ry + 12, 0, 0, 7); x.stroke(); }
    x.restore();
    return cv;
  },
  drawCaravan(x, u) {
    const d = u.dir || 1, bob = Math.sin(u.ph) * 2;
    x.save(); x.scale(d, 1);
    x.strokeStyle = INK; x.lineWidth = 2.2; x.fillStyle = '#c9a877';
    x.fillRect(-46, -34 + bob, 70, 18); x.strokeRect(-46, -34 + bob, 70, 18);
    for (const wx of [-34, 12]) { x.fillStyle = '#9b7a52'; x.beginPath(); x.arc(wx, -10, 10, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(wx - 10, -10); x.lineTo(wx + 10, -10); x.moveTo(wx, -20); x.lineTo(wx, 0); x.stroke(); }
    Art.drawTent(x, -11, -34 + bob, 60, 38);
    x.fillStyle = u.color; x.beginPath(); x.moveTo(-11, -74 + bob); x.lineTo(-11, -94 + bob); x.lineTo(8, -88 + bob); x.lineTo(-11, -82 + bob); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(24, -24 + bob); x.lineTo(46, -20); x.stroke();
    Art.horse(x, 64, -2, 1);
    x.restore();
  },
  drawBerry(x, r) {
    const s = r.s || 1;
    x.fillStyle = '#6f8a3e'; x.strokeStyle = INK; x.lineWidth = 1.2;
    x.beginPath(); for (const [dx, dy, rr] of [[-7, -6, 7], [6, -7, 8], [0, -13, 7]]) { x.moveTo(r.x + (dx + rr) * s, r.y + dy * s); x.arc(r.x + dx * s, r.y + dy * s, rr * s, 0, 7); } x.fill(); x.stroke();
    const n = Math.ceil(8 * r.amount / r.max); x.fillStyle = '#b0243a';
    for (let i = 0; i < n; i++) { const a = i * 2.4 + r.id, d = 3 + (i % 3) * 2.5; x.beginPath(); x.arc(r.x + Math.cos(a) * d * 1.5 * s, r.y - 9 * s + Math.sin(a) * d * s, 1.7, 0, 7); x.fill(); }
  },
  // Kadırga: arka (güverte, direk, yelken) ve ön (gövde, kürekler) ayrı çizilir; askerler arada durur
  drawShip(x, s, part, sel) {
    const d = s.dir || 1, bob = Math.sin((this.t || 0) * 2 + s.id) * 1.5;
    x.save(); x.translate(s.x, s.y + bob); x.scale(d, 1);
    x.strokeStyle = INK; x.lineWidth = 2; x.lineJoin = 'round';
    if (part === 'back') {
      if (s.moving) { x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const o = ((this.t * 40 + i * 30) % 90); x.beginPath(); x.moveTo(-70 - o, 14 + i * 3); x.lineTo(-90 - o, 16 + i * 3); x.stroke(); } x.strokeStyle = INK; x.lineWidth = 2; }
      x.fillStyle = '#c9a877'; x.beginPath(); x.moveTo(-60, -10); x.lineTo(62, -14); x.lineTo(56, 2); x.lineTo(-56, 2); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(6, -10); x.lineTo(6, -104); x.moveTo(-24, -92); x.lineTo(36, -92); x.stroke();
      x.fillStyle = s.pirate ? '#2b2622' : '#efe2c4'; x.beginPath(); x.moveTo(-24, -92); x.lineTo(36, -92); x.quadraticCurveTo(44, -62, 34, -34); x.lineTo(-22, -34); x.quadraticCurveTo(-14, -62, -24, -92); x.closePath(); x.fill(); x.stroke();
      if (s.pirate) { Myth.skull(x, 6, -70, 2); x.strokeStyle = '#f2ede0'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(-6, -56); x.lineTo(18, -46); x.moveTo(18, -56); x.lineTo(-6, -46); x.stroke(); x.strokeStyle = INK; x.lineWidth = 2; }
      if (!s.pirate) x.fillStyle = s.color; else x.fillStyle = 'rgba(0,0,0,0)'; x.beginPath(); x.moveTo(-20, -72); x.lineTo(39, -72); x.lineTo(39, -56); x.lineTo(-18, -56); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(6, -104); x.lineTo(28, -100); x.lineTo(6, -95); x.closePath(); x.fill(); x.stroke();
    } else {
      x.fillStyle = '#9b7a52'; x.beginPath(); x.moveTo(-66, -12); x.lineTo(-58, -2); x.lineTo(66, -6); x.lineTo(74, -22); x.lineTo(58, 16); x.lineTo(-50, 16); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(43,32,24,0.55)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-54, 6); x.lineTo(62, 4); x.stroke();
      x.strokeStyle = INK; x.lineWidth = 1.6; x.beginPath(); const sw = Math.sin((this.t || 0) * (s.moving ? 6 : 1)) * 5; for (let i = -40; i <= 44; i += 14) { x.moveTo(i, 8); x.lineTo(i - 8 + sw, 28); } x.stroke();
      x.fillStyle = s.color; x.beginPath(); x.arc(-60, -8, 4, 0, 7); x.fill(); x.stroke();
    }
    x.restore();
    if (part === 'front') {
      if (sel) { x.strokeStyle = '#fff'; x.lineWidth = 1.8; x.beginPath(); x.ellipse(s.x, s.y + 18, 74, 14, 0, 0, 7); x.stroke(); }
      if ((sel || s.hp < s.maxhp) && s.hp > 0) { const pct = s.hp / s.maxhp; x.fillStyle = 'rgba(43,32,24,0.5)'; x.fillRect(s.x - 30, s.y - 116, 60, 4); x.fillStyle = s.p === 0 ? '#5f8f3a' : this.enemyOf(0, s.p) ? '#b8382c' : '#2f6fa8'; x.fillRect(s.x - 30, s.y - 116, 60 * pct, 4); }
      if (s.deck && s.p === 0) { const n = s.deck.filter(Boolean).length; if (n) { x.fillStyle = INK; x.font = 'bold 12px Georgia, serif'; x.textAlign = 'center'; x.fillText(`${n}/${DECK}`, s.x, s.y - 122); } }
    }
  },
  drawGold(x, r) {
    x.strokeStyle = INK; x.lineWidth = 1.3;
    for (const [dx, dy, s] of [[-14, 0, 12], [8, 3, 14], [-2, -8, 11], [16, -6, 9]]) {
      x.fillStyle = '#cfc2a2'; x.beginPath(); x.moveTo(r.x + dx - s, r.y + dy); x.lineTo(r.x + dx - s * 0.6, r.y + dy - s * 0.9); x.lineTo(r.x + dx + s * 0.4, r.y + dy - s); x.lineTo(r.x + dx + s, r.y + dy); x.closePath(); x.fill(); x.stroke();
    }
    const n = Math.ceil(6 * r.amount / r.max);
    x.fillStyle = '#e8b923';
    for (let i = 0; i < n; i++) { x.beginPath(); x.arc(r.x - 12 + i * 5, r.y - 6 - (i % 2) * 6, 2.4, 0, 7); x.fill(); x.stroke(); }
  },
  drawFish(x, r) {
    const t = this.t + r.id;
    x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 1.2;
    for (let i = 0; i < 2; i++) { const k = (t * 0.6 + i * 0.5) % 1; x.beginPath(); x.ellipse(r.x, r.y, 6 + k * 18, 3 + k * 8, 0, 0, 7); x.stroke(); }
    x.fillStyle = '#5b6670'; x.strokeStyle = INK; x.lineWidth = 1;
    const fx = r.x + Math.sin(t * 1.3) * 8;
    x.beginPath(); x.ellipse(fx, r.y, 7, 3, 0, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(fx - 7, r.y); x.lineTo(fx - 12, r.y - 3); x.lineTo(fx - 12, r.y + 3); x.closePath(); x.fill(); x.stroke();
  },
  drawBld(x, b) {
    const P = this.players[b.p], s = b.w / 100;
    x.save();
    if (b.prog < 1) x.globalAlpha *= 0.55 + b.prog * 0.45;
    const bx = b.x, by = b.y + b.h / 2;
    if (RBT[b.type].myth) { Myth.bld(x, b, P.color); b = Object.assign({}, b, { drawn: 1 }); }
    else if (this.drawNew(x, b, P) || BA.draw(x, b, P, Math.min(3, b.age || (P ? P.age || 1 : 1)))) b = Object.assign({}, b, { drawn: 1 });
    else switch (b.type) {
      case 'merkez': Town.draw(x, 'saray', bx, by, 3.4, 0, 'islam'); break;
      case 'ev': Art.drawTent(x, bx, by - 4, 54, 36); break;
      case 'kisla': Town.draw(x, 'kisla', bx, by, 2.8); Art.drawTent(x, bx - 34, by - 6, 40, 26); break;
      case 'okcu': Town.draw(x, 'ev', bx - 20, by, 2.2); for (const tx of [26, 44]) { x.strokeStyle = INK; x.lineWidth = 1.4; x.fillStyle = '#efe2c4'; x.beginPath(); x.arc(bx + tx, by - 20, 8, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#c0281e'; x.beginPath(); x.arc(bx + tx, by - 20, 3, 0, 7); x.fill(); } break;
      case 'ahir': x.strokeStyle = INK; x.lineWidth = 1.4; x.beginPath(); for (const [a, c] of [[[-50, -30], [50, -30]], [[50, -30], [50, 0]], [[50, 0], [-50, 0]], [[-50, 0], [-50, -30]]]) { x.moveTo(bx + a[0], by + a[1]); x.lineTo(bx + c[0], by + c[1]); x.moveTo(bx + a[0], by + a[1] - 6); x.lineTo(bx + c[0], by + c[1] - 6); } x.stroke(); Art.horse(x, bx - 18, by - 8, 1); Art.horse(x, bx + 16, by - 4, -1); Town.draw(x, 'ev', bx, by - 34, 1.6); break;
      case 'tophane': Town.draw(x, 'demirci', bx, by, 2.6); x.save(); x.translate(bx + 30, by - 4); x.scale(1.2, 1.2); Art.drawMachineShape(x, { type: 'cannon', dir: -1, atkT: 0, color: P.color }); x.restore(); break;
      case 'oduncu': Town.draw(x, 'ev', bx - 12, by, 1.6); Art.drawProp(x, { type: 'logs', x: bx + 22, y: by - 4 }, true); break;
      case 'madenci': Town.draw(x, 'ev', bx - 12, by, 1.6); Art.drawProp(x, { type: 'crates', x: bx + 22, y: by - 6 }, true); break;
      case 'iskele': x.fillStyle = '#c9a877'; x.strokeStyle = INK; x.lineWidth = 1.4; x.fillRect(bx - 40, by - 20, 80, 30); x.strokeRect(bx - 40, by - 20, 80, 30); for (let i = -36; i < 40; i += 8) { x.beginPath(); x.moveTo(bx + i, by - 20); x.lineTo(bx + i, by + 10); x.stroke(); } Town.draw(x, 'ev', bx, by - 20, 1.3); break;
      case 'tersane': {
        x.fillStyle = '#c9a877'; x.strokeStyle = INK; x.lineWidth = 1.4; x.fillRect(bx - 58, by - 26, 116, 26); x.strokeRect(bx - 58, by - 26, 116, 26);
        x.beginPath(); for (let i = -54; i < 58; i += 9) { x.moveTo(bx + i, by - 26); x.lineTo(bx + i, by); } x.stroke();
        Town.draw(x, 'ev', bx - 34, by - 22, 1.5);
        x.strokeStyle = '#6b4a2b'; x.lineWidth = 2; x.beginPath(); x.moveTo(bx - 6, by - 30); x.quadraticCurveTo(bx + 22, by - 18, bx + 52, by - 34); x.stroke();
        x.lineWidth = 1.4; x.beginPath(); for (let i = 0; i < 6; i++) { const px = bx + i * 10; x.moveTo(px, by - 28 + Math.abs(i - 2.5) * 1.5); x.quadraticCurveTo(px + 3, by - 46, px + 1, by - 54); } x.stroke();
        x.strokeStyle = INK; x.beginPath(); x.moveTo(bx + 20, by - 30); x.lineTo(bx + 20, by - 70); x.stroke();
        break;
      }
      case 'tarla': this.drawWheat(x, b); break;
      case 'kule': Art.drawTower(x, bx, by, false); break;
    }
    // Sahip bayrağı
    if (!b.drawn && b.type !== 'tarla') { const fx = bx + b.w / 2 - 6, fy = by - b.h - 10; x.strokeStyle = INK; x.lineWidth = 1.5; x.beginPath(); x.moveTo(fx, fy + 30); x.lineTo(fx, fy); x.stroke(); x.fillStyle = P.color; x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx + 16, fy + 4); x.lineTo(fx, fy + 10); x.closePath(); x.fill(); x.stroke(); }
    x.restore();
    if (b.prog < 1) { x.strokeStyle = 'rgba(43,32,24,0.7)'; x.lineWidth = 1; for (let i = -b.w / 2; i < b.w / 2; i += 14) { x.beginPath(); x.moveTo(b.x + i, b.y + b.h / 2); x.lineTo(b.x + i + 10, b.y - b.h / 2); x.stroke(); } x.fillStyle = 'rgba(43,32,24,0.5)'; x.fillRect(b.x - 30, b.y - b.h / 2 - 22, 60, 5); x.fillStyle = '#d0a032'; x.fillRect(b.x - 30, b.y - b.h / 2 - 22, 60 * b.prog, 5); }
    else if (b.hp < b.maxhp) { x.fillStyle = 'rgba(43,32,24,0.5)'; x.fillRect(b.x - 30, b.y - b.h / 2 - 22, 60, 5); x.fillStyle = b.p === 0 ? '#5f8f3a' : '#b8382c'; x.fillRect(b.x - 30, b.y - b.h / 2 - 22, 60 * b.hp / b.maxhp, 5); }
    if (b.queue && b.queue.length && b.p === 0) { x.fillStyle = '#2b2018'; x.font = 'bold 12px Georgia, serif'; x.textAlign = 'center'; x.fillText(`⏳${b.queue.length}`, b.x, b.y - b.h / 2 - 28); }
  },
  drawMinimap() {
    const m = document.getElementById('rmm'); if (!m || !this.mmBase) return;
    const x = m.getContext('2d'), sx = m.width / this.MW, sy = m.height / this.MH;
    x.drawImage(this.mmBase, 0, 0);
    if (!this.kita) { x.fillStyle = '#4f6b3a'; for (const r of this.res) if (r.kind === 'tree' && r.amount > 0 && r.id % 3 === 0) x.fillRect(r.x * sx, r.y * sy, 1.2, 1.2); }
    const gs = this.kita && this.MW > 1e5 ? 1.4 : 3; x.fillStyle = '#e8b923'; for (const r of this.res) if (r.kind === 'gold' && r.amount > 0 && (gs > 2 || r.id % 3 === 0)) x.fillRect(r.x * sx - gs / 2, r.y * sy - gs / 2, gs, gs);
    for (const b of this.blds) { if (!b.alive || !this.seenB(b)) continue; x.fillStyle = this.players[b.p].color; x.fillRect((b.x - b.w / 2) * sx, (b.y - b.h / 2) * sy, Math.max(3, b.w * sx), Math.max(3, b.h * sy)); }
    for (const u of this.units) { if (!u.alive || !this.seenU(u)) continue; x.fillStyle = this.players[u.p].color; x.fillRect(u.x * sx - 0.8, u.y * sy - 0.8, 1.6, 1.6); }
    const c = this.cam, vw = this.W / c.z, vh = this.H / c.z;
    x.strokeStyle = '#fff'; x.lineWidth = 1.2; x.strokeRect((c.x - vw / 2) * sx, (c.y - vh / 2) * sy, vw * sx, vh * sy);
  },

  /* ================== ARAYÜZ ================== */
  hud() {
    const P = this.players[0];
    const idle = this.units.filter(u => u.p === 0 && u.type === 'koylu' && u.order.k === 'idle' && !u.herding).length;
    document.getElementById('rres').innerHTML = (P.flagURL ? `<img class="pflag" src="${P.flagURL}">` : `<i class="flag" style="--c:${P.color}">☪</i>`) + `<span>🪵<b>${fmt(P.wood)}</b></span><span>🍖<b>${fmt(P.food)}</b></span><span>💰<b>${fmt(P.gold)}</b></span><span>👥<b>${fmt(P.pop)}/${fmt(P.cap)}</b></span><span>🧑‍🌾<b>${idle}</b></span><span title="Göçebe · yerleşimler">⛺<b>${this.seatsOf(0)}</b></span>`;
    const al = this.players.filter(p => p.id && p.team === 0), en = this.players.filter(p => p.team !== 0 && !p.wild);
    document.getElementById('rtime').innerHTML = `⏱ ${Math.floor(this.t / 60)}:${String(Math.floor(this.t % 60)).padStart(2, '0')} ` + (this.players.length - this.realms.length <= 9 ? this.players.slice(1).filter(p => !p.wild).map(p => `<i class="pdot" style="background:${p.color};opacity:${p.alive ? 1 : 0.3}" title="${esc(p.name)}">${p.team === 0 ? '🤝' : this.hostile(0, p.id) ? '⚔' : '🕊'}</i>`).join('') : `<span>🤝${al.filter(p => p.alive).length}</span> <span>⚔${en.filter(p => p.alive).length}/${en.length}</span>`);
    if (this.selB || this.sel.length) this.panelRefresh();
  },
  panelRefresh() { const q = document.getElementById('rq'); if (q && this.selB) q.innerHTML = this.queueTxt(this.selB); const q2 = document.getElementById('rq2'); if (q2 && this.selB && this.selB.research) q2.innerHTML = this.queueTxt(this.selB); else if (q2) this.panel(); },
  bldBtns() { return Object.keys(RBT).filter(t => (this.kita || t !== 'tersane') && !RBT[t].hidden && !RBT[t].myth && !RBT[t].nobuild).map(t => { const lk = this.bLock(0, t); return `<button class="rb ${this.tool === t ? 'on' : ''}${lk ? ' lock' : ''}" onclick="RTS.setTool('${t}')"><canvas width="44" height="38" data-b="${t}"></canvas><b>${RBT[t].name}</b><small>${lk || this.costTxt(RBT[t].cost)}</small></button>`; }).join(''); },
  queueTxt(b) { if (b.research) { const A = AGES[this.players[b.p].age + 1]; return `${A.icon} ${A.name}: %${Math.round(b.research.t / b.research.d * 100)}` + (b.queue.length ? ` · Kuyruk ${b.queue.length}` : ''); } return b.queue.length ? `Kuyruk: ${b.queue.length} · ${RUT[b.queue[0]].name} %${Math.round(b.trainT / RUT[b.queue[0]].t * 100)}` : 'Kuyruk boş'; },
  panel() {
    const el = document.getElementById('rpanel');
    let h = '';
    if (this.selW && this.selW.hp > 0 && !this.sel.length && !(this.selB && this.selB.alive)) {
      const w = this.selW, nm = w.lvl === 3 ? 'Taş Sur' : w.lvl === 2 ? 'Ahşap Sur' : 'Çit', mine = w.p === 0 && !w.camp;
      h += `<div class="rp-h"><b>🧱 ${nm}</b> <small>❤${Math.round(w.hp)}/${w.maxhp}${w.p === 0 ? '' : ' · ' + esc(this.players[w.p].name)}</small></div>`;
      h += mine ? `<div class="rp-row"><button onclick="RTS.razeWall(false)">🔨 Bu parçayı yık</button><button onclick="RTS.razeWall(true)">🔨 Bütün hattı yık</button><small>Askerleri seçip sura dokun: sura çıkarlar.</small></div>` : '';
    } else if (this.selB && this.selB.alive) {
      const b = this.selB, B = RBT[b.type];
      h += `<div class="rp-h"><b>${B.name}</b> <small>❤${Math.round(b.hp)}/${b.maxhp}${b.prog < 1 ? ` · 🏗️ %${Math.round(b.prog * 100)}` : ''}</small></div>`;
      if (b.type === 'merkez' && b.p === 0 && b.prog >= 1) {
        const P = this.players[0], NA = AGES[P.age + 1];
        h += `<div class="rp-row"><small>${AGES[P.age].icon} <b>${AGES[P.age].name}</b> (${P.age}/${AGE_MAX}) · ${this.seatsOf(0)} köy/şehir</small>` + (NA ? (b.research ? `<small id="rq2">⏳ ${NA.name}: %${Math.round(b.research.t / b.research.d * 100)}</small>` : `<button onclick="RTS.advance(RTS.selB)">${NA.icon} ${NA.name}na geç<br><small>${this.costTxt(NA.cost)}${NA.need ? ' · ' + NA.need + ' köy/şehir' : ''}</small></button><small>${NA.desc}</small>`) : '<small>En yüksek çağdasın.</small>') + (P.kingU && P.kingU.alive ? `<small>👑 ${esc(P.kingU.name)}</small>` : '') + `</div>`;
        h += `<div class="rp-row"><small>🧑‍🌾 Köylüleri gönder (${this.sendAll ? 'hepsi' : 'boştakiler'}):</small><button onclick="RTS.sendVills('wood')">🪵 Ağaçlara</button><button onclick="RTS.sendVills('gold')">💰 Madenlere</button><button onclick="RTS.sendVills('food')">🍖 Yiyeceğe</button><button onclick="RTS.sendVills('esit')">⚖ Eşit böl</button><button onclick="RTS.sendAll=!RTS.sendAll;RTS.panel()">${this.sendAll ? '☑ Hepsi' : '☐ Hepsi'}</button></div>`;
        h += `<div class="rp-row scroll">` + this.bldBtns() + `</div><small>Binaya dokun, yerini seç: en yakın köylü gidip kurar, sonra işine döner.</small>`;
      }
      if (B.trains && b.prog >= 1) {
        h += `<div class="rp-row scroll">` + B.trains.filter(t => this.lockOf(0, t) !== 'culture').map(t => { const lk = this.lockOf(0, t), U = RUT[t]; return `<div class="rtr${lk ? ' lock' : ''}${U.cul ? ' uniq' : ''}"><canvas width="44" height="44" data-u="${t}"></canvas><b>${U.cul ? '★ ' : ''}${U.name}</b><small>${this.costTxt(U.cost)}</small><span>${lk ? `<small>${lk}</small>` : (U.king ? [1] : [1, 10, 100, 500]).map(n => `<button onclick="RTS.train(RTS.selB,'${t}',${n})">×${n}</button>`).join('')}</span></div>`; }).join('') + `</div>`;
        h += `<div class="rp-row"><small id="rq">${this.queueTxt(b)}</small><button onclick="RTS.cancelTrain(RTS.selB)">↩ İptal</button><button onclick="RTS.rallyMode=true;toast('🚩 Toplanma noktası için haritaya dokun.')">🚩 Toplanma</button></div>`;
      }
      if (b.type === 'merkez' && b.p === 0 && b.prog >= 1) h += `<div class="rp-row"><button onclick="RTS.migrateB=RTS.selB;toast('🐪 Göç: yeni yurt için haritada bir yere dokun.')">🐪 Göç et</button><small>Merkez kervana dönüşür, gittiği yerde yeniden kurulur.</small></div>`;
      if (B.work && b.p === 0 && b.prog >= 1) { const n = this.units.filter(u => u.alive && u.p === 0 && this.farmOf(u) === b).length; h += `<div class="rp-row"><small>${B.farm ? '👨‍🌾' : '⚙'} Çalışan köylü: <b>${n}</b> (${B.farm ? 'her köylü buğday biçer; tarlaları yan yana koy, tek tarla olur' : 'her köylü altın üretir, kanatlar döner'})</small><button onclick="RTS.farmers(RTS.selB,1)">+1</button><button onclick="RTS.farmers(RTS.selB,5)">+5</button><button onclick="RTS.farmers(RTS.selB,-1)">−1</button><button onclick="RTS.farmers(RTS.selB,-999)">Boşalt</button></div>`; }
      if (B.drop && !B.work) h += `<small>Köylüler ${B.drop.map(k => RICON[k]).join(' ')} buraya taşır.</small>`;
      if (b.p === 0 && b.type !== 'merkez') h += `<div class="rp-row"><button onclick="RTS.razeBld(RTS.selB)">${this.razeAsk === b ? '⚠ Evet, yık' : '🔨 Binayı yık'}</button>${this.razeAsk === b ? '<small>Emin misin? Bir daha bas.</small>' : ''}</div>`;
    } else if (this.sel.length) {
      const cnt = {}; for (const u of this.sel) cnt[u.type] = (cnt[u.type] || 0) + 1;
      h += `<div class="rp-h"><b>${this.sel.length} seçili</b> <small>${Object.entries(cnt).map(([t, n]) => `${RUT[t].name} ${n}`).join(' · ')}</small></div>`;
      if (cnt.koylu) {
        h += `<div class="rp-row scroll">` + this.bldBtns()
          + Object.keys(RWALL).map(t => `<button class="rb ${this.tool === t ? 'on' : ''}" onclick="RTS.setTool('${t}')"><span class="vi">${RWALL[t].lvl === 3 ? '🧱' : '🪵'}</span><b>${RWALL[t].name}</b><small>${this.costTxt(RWALL[t].cost)}/10</small></button>`).join('') + `</div>`;
      }
      if (cnt.elci) h += `<div class="rp-row"><button onclick="RTS.cmd('explore')">🧭 Keşfe çık</button><small>Elçi kendiliğinden bilinmeyen yerlere gider. Düşman elçiye saldırmaz.</small></div>`;
      if (cnt.gemi) { const n = this.sel.filter(u => u.naval).reduce((a, q) => a + q.deck.filter(Boolean).length, 0); h += `<div class="rp-row"><button onclick="RTS.cmd('unload')">⚓ Karaya çık</button><small>Gemide ${n} kişi. Askerleri seçip gemiye dokun: biner. Gemiyi seçip karaya dokun: kıyıya gider, indirir. Düşman gemisine dokun: yanaşır, askerler atlar.</small></div>`; }
      if (cnt.gocer) h += `<div class="rp-row"><button onclick="RTS.sel.filter(u=>u.type==='gocer').forEach(u=>RTS.settle(u))">🏰 Burada yurt kur</button><small>Kervanı haritada istediğin yere götür.</small></div>`;
      h += `<div class="rp-row"><button onclick="RTS.cmd('stop')">✋ Dur</button><button onclick="RTS.cmd('amove')">⚔ Saldırı yürüyüşü</button><button onclick="RTS.cmd('camp')">⛺ Konakla</button><button onclick="RTS.cmd('kill')">✖ Kov</button></div>`;
    } else h = '<small>Birime ya da binaya dokun. Çok asker seçmek için: parmağını basılı tut ve sürükle (kutu), ya da ▭ düğmesini bir elinle basılı tutup öbür elinle kutu çiz / askerlere tek tek dokun.</small>';
    el.innerHTML = `<button class="rp-min" onclick="RTS.panelMin=!RTS.panelMin;RTS.panel()">${this.panelMin ? '▴' : '▾'}</button>` + h;
    el.classList.toggle('min', !!this.panelMin);
    el.querySelectorAll('canvas[data-u]').forEach(cv => { const x = cv.getContext('2d'); x.save(); x.translate(22, 40); x.scale(0.62, 0.62); const t = cv.dataset.u, P = this.players[0]; if (RUT[t].naval) { x.translate(0, -10); x.scale(0.42, 0.42); for (const part of ['back', 'front']) this.drawShip(x, { x: 0, y: 0, dir: 1, id: 1, color: P.color }, part); } else if (RUT[t].siege) { x.scale(t === 'sahi' ? 0.6 : 0.8, t === 'sahi' ? 0.6 : 0.8); Art.drawMachineShape(x, { type: t, dir: 1, atkT: 0, color: P.color }); } else { const f = this.artF({ id: 3, type: t, dir: 1, ph: 0.6, atkT: 0, color: P.color, hat: P.hat, armorTier: 0, stuck: [], king: RUT[t].king, outfit: RUT[t].king ? { helmet: KCROWN[P.culture] || 'tacMucevher', armor: 'zincir', robe: 'padisah', cape: P.color, body: P.color, shield: 'yok', weapon: 'pala', beard: 'uzun' } : null }); if (t === 'koylu') f.tool = 'balta'; if (f.type === 'elephant' || f.type === 'cav') x.scale(0.75, 0.75); Art.drawBody(x, f); } x.restore(); });
    el.querySelectorAll('canvas[data-b]').forEach(cv => { const x = cv.getContext('2d'), t = cv.dataset.b, B = RBT[t], k = Math.min(40 / B.w, 30 / B.h) * 0.9; x.save(); x.translate(22, 20); x.scale(k, k); this.drawBld(x, { type: t, x: 0, y: 0, w: B.w, h: B.h, prog: 1, p: 0, hp: 1, maxhp: 1 }); x.restore(); });
  }
};
