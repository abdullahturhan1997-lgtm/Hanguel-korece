/* ==========================================================
   FETİH — Meydan verileri: kültürler, devletler, kıyafetler
   ========================================================== */
'use strict';

const CULTURES = ['Türk', 'Arap', 'Fars', 'Rum', 'Frank', 'İber', 'Slav', 'Moğol', 'Çin', 'Hint', 'Japon', 'Afrika', 'Aztek', 'İnka', 'Viking', 'Latin'];

const RANGED = { archer: 1, xbow: 1 };


const NATIONS = [
  { id: 'afyon',   name: 'Afyon Krallığı',       ruler: 'Kara Murat Bey',   color: '#e8743b', religion: 'islam',     culture: 'Türk',   aggr: 0.4 },
  { id: 'bizans',  name: 'Bizans',               ruler: 'Basileus Leon',     color: '#9b59b6', religion: 'hristiyan', culture: 'Rum',    aggr: 0.3 },
  { id: 'abbasi',  name: 'Abbasi Hilafeti',      ruler: 'Halife Harun',      color: '#2e9e6b', religion: 'islam',     culture: 'Arap',   aggr: 0.3 },
  { id: 'memluk',  name: 'Memlük Sultanlığı',    ruler: 'Sultan Baybars',    color: '#d4ac0d', religion: 'islam',     culture: 'Arap',   aggr: 0.4 },
  { id: 'frank',   name: 'Frank Krallığı',       ruler: 'Kral Karl',         color: '#3b7dd8', religion: 'hristiyan', culture: 'Frank',  aggr: 0.5 },
  { id: 'kastilya',name: 'Kastilya',             ruler: 'Kral Alfonso',      color: '#c0392b', religion: 'hristiyan', culture: 'İber',   aggr: 0.4 },
  { id: 'rus',     name: 'Rus Knezliği',         ruler: 'Knez Igor',         color: '#7f8c8d', religion: 'hristiyan', culture: 'Slav',   aggr: 0.4 },
  { id: 'mogol',   name: 'Moğol Hanlığı',        ruler: 'Han Batu',          color: '#5d6d7e', religion: 'tengri',    culture: 'Moğol',  aggr: 0.8 },
  { id: 'cin',     name: 'Çin İmparatorluğu',    ruler: 'İmparator Zhao',    color: '#e74c3c', religion: 'budizm',    culture: 'Çin',    aggr: 0.2 },
  { id: 'hint',    name: 'Delhi Racalığı',       ruler: 'Raca Prithvi',      color: '#f39c12', religion: 'hindu',     culture: 'Hint',   aggr: 0.3 },
  { id: 'japon',   name: 'Japon Şogunluğu',      ruler: 'Şogun Minamoto',    color: '#ec7fa9', religion: 'budizm',    culture: 'Japon',  aggr: 0.3 },
  { id: 'aztek',   name: 'Aztek İmparatorluğu',  ruler: 'Tlatoani Itzcoatl', color: '#16a085', religion: 'pagan',     culture: 'Aztek',  aggr: 0.5 },
  { id: 'inka',    name: 'İnka İmparatorluğu',   ruler: 'Sapa Pachacuti',    color: '#a0522d', religion: 'pagan',     culture: 'İnka',   aggr: 0.3 },
  { id: 'mali',    name: 'Mali İmparatorluğu',   ruler: 'Mansa Musa',        color: '#b7950b', religion: 'islam',     culture: 'Afrika', aggr: 0.2 },
  { id: 'viking',  name: 'Viking Diyarı',        ruler: 'Jarl Ragnar',       color: '#1f618d', religion: 'pagan',     culture: 'Viking', aggr: 0.7 },
  { id: 'venedik', name: 'Venedik Cumhuriyeti',  ruler: 'Doç Dandolo',       color: '#48c9b0', religion: 'hristiyan', culture: 'Latin',  aggr: 0.2 },
  { id: 'timur',   name: 'Semerkant Hanlığı',    ruler: 'Emir Aksak',        color: '#8e44ad', religion: 'islam',     culture: 'Türk',   aggr: 0.6 }
];

/* ---------- Merkezi şehirler (büyük şehirler, madde 2, 28) ---------- */

const OUTFIT = {
  helmet: [
    { id: 'yok', name: 'Başlıksız', cost: 0 },
    { id: 'sivri', name: 'Sivri Miğfer', cost: 60, hp: 40 },
    { id: 'sarik', name: 'Sarık', cost: 20 },
    { id: 'bork', name: 'Börk', cost: 40 },
    { id: 'kask', name: 'Şövalye Kaskı', cost: 90, hp: 70 },
    { id: 'tac', name: 'Hükümdar Tacı', cost: 250, hp: 20 },
    { id: 'kalpak', name: 'Kalpak', cost: 30 },
    { id: 'kabuto', name: 'Kabuto', cost: 110, hp: 60 },
    { id: 'viking', name: 'Boynuzlu Miğfer', cost: 70, hp: 40 },
    { id: 'kavuk', name: 'Padişah Kavuğu', cost: 300, hp: 20 },
    { id: 'kavukSorguc', name: 'Sorguçlu Kavuk', cost: 450, hp: 30 },
    { id: 'tacMucevher', name: 'Mücevherli Taç', cost: 600, hp: 30 },
    { id: 'tacSivri', name: 'Sivri Taç', cost: 350, hp: 25 },
    { id: 'migferAltin', name: 'Altın Miğfer', cost: 500, hp: 90 }
  ],
  armor: [
    { id: 'yok', name: 'Zırhsız', cost: 0 },
    { id: 'deri', name: 'Deri Yelek', cost: 50, hp: 80 },
    { id: 'zincir', name: 'Zincir Zırh', cost: 160, hp: 180 },
    { id: 'plaka', name: 'Plaka Zırh', cost: 380, hp: 320 },
    { id: 'kaftan', name: 'Kaftan', cost: 70, hp: 40 }
  ],
  // Kralın uzun kaftanı (zırhın üstüne giyilir)
  robe: [
    { id: 'yok', name: 'Kaftansız', cost: 0 },
    { id: 'kirmizi', name: 'Kırmızı Kaftan', cost: 120, c1: '#a3241b', c2: '#e8b923' },
    { id: 'yesil', name: 'Yeşil Kaftan', cost: 120, c1: '#1e6b42', c2: '#e8b923' },
    { id: 'lacivert', name: 'Lacivert Kaftan', cost: 120, c1: '#1f3a5f', c2: '#e8dfca' },
    { id: 'beyaz', name: 'Ak Kaftan', cost: 150, c1: '#f4efe2', c2: '#c9a227' },
    { id: 'padisah', name: 'Kürklü Padişah Kaftanı', cost: 600, c1: '#6a1f5c', c2: '#f4efe2', fur: true },
    { id: 'altin', name: 'Altın İşlemeli Kaftan', cost: 800, c1: '#c9a227', c2: '#7b241c' }
  ],
  weapon: [
    { id: 'kilic', name: 'Kılıç', cost: 0, dmg: 0 },
    { id: 'pala', name: 'Pala', cost: 80, dmg: 10 },
    { id: 'balta', name: 'Savaş Baltası', cost: 120, dmg: 18 },
    { id: 'gurz', name: 'Gürz', cost: 140, dmg: 22 },
    { id: 'mizrak', name: 'Mızrak', cost: 90, dmg: 8, reach: 18 },
    { id: 'katana', name: 'Katana', cost: 200, dmg: 26 }
  ],
  shield: [
    { id: 'yok', name: 'Kalkansız', cost: 0 },
    { id: 'yuvarlak', name: 'Yuvarlak Kalkan', cost: 40, hp: 50 },
    { id: 'kalkan', name: 'Uzun Kalkan', cost: 100, hp: 110 }
  ],
  beard: [
    { id: 'yok', name: 'Sakalsız', cost: 0 },
    { id: 'kisa', name: 'Kısa Sakal', cost: 0 },
    { id: 'uzun', name: 'Uzun Sakal', cost: 0 },
    { id: 'biyik', name: 'Pala Bıyık', cost: 0 }
  ]
};
