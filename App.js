// Peri Rüzgârı - Kapadokya balon oyunu (Expo Go + WebView + Supabase)
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';

// Kendi değerlerini yaz. SADECE publishable (anon) anahtar! secret / service_role ASLA.
const SUPABASE_URL = 'https://ysfccoeggmokkeyurhqg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nx6zG2JfWtw8p6PgozD_8w_-0k9Y8wk';

const html = `
<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-user-select: none; user-select: none;
      -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
  html, body { width: 100%; height: 100%; overflow: hidden; background: #2b2150; font-family: -apple-system, Roboto, sans-serif; }
  canvas { position: fixed; top: 0; left: 0; touch-action: none; }
  #hud { position: fixed; left: 10px; right: 10px; top: 40px; display: none; gap: 6px; }
  .kutu { flex: 1; background: rgba(43,33,80,.82); color: #fff3df; border-radius: 12px; padding: 6px 4px; text-align: center; font-size: 10px; }
  .kutu b { display: block; font-size: 15px; margin-top: 2px; }
  #kontrol { position: fixed; left: 12px; right: 12px; bottom: 48px; display: none; gap: 12px; }
  #kontrol button { height: 78px; border: 0; border-radius: 20px; font-size: 18px; font-weight: 800; color: #fff; touch-action: none; }
  #vana { flex: 1; background: #46358a; }
  #alev { flex: 1.6; background: #8e44c9; }
  #kontrol button.basili { transform: scale(.95); filter: brightness(1.25); }
  .ekran { position: fixed; top: 0; left: 0; right: 0; bottom: 0; display: none; align-items: center; justify-content: center;
           padding: 20px; background: rgba(30,22,60,.55); }
  .kart { width: 100%; max-width: 360px; max-height: 88vh; overflow-y: auto; background: #fff6e8; color: #33264f;
          border-radius: 22px; padding: 22px 18px; text-align: center; }
  h1 { font-size: 30px; color: #6b2fa0; margin-bottom: 8px; }
  h2 { font-size: 22px; margin-bottom: 8px; }
  p, li { font-size: 14px; line-height: 1.45; }
  ul { text-align: left; margin: 10px 0 4px 18px; }
  input { width: 100%; padding: 12px; font-size: 16px; border: 2px solid #d9b98c; border-radius: 12px; margin-top: 12px;
          text-align: center; -webkit-user-select: text; user-select: text; }
  .btn { width: 100%; margin-top: 10px; padding: 13px; border: 0; border-radius: 12px; font-size: 16px; font-weight: 700; background: #7b3fb5; color: #fff; }
  .btn.ikinci { background: #e9d6b8; color: #33264f; }
  .btn:disabled { opacity: .5; }
  .secimler { display: flex; gap: 8px; margin-top: 10px; }
  .secim { flex: 1; padding: 11px; border: 2px solid #d9c3ef; border-radius: 12px; font-size: 15px; font-weight: 700; background: #fff; color: #33264f; }
  .secim.secili { background: #4b1f7a; border-color: #4b1f7a; color: #fff; }
  table { width: 100%; border-collapse: collapse; margin: 6px 0; font-size: 14px; }
  td { padding: 7px 4px; border-bottom: 1px solid #ead7bb; text-align: left; }
  td:last-child { text-align: right; font-weight: 700; }
  .durum { font-size: 13px; margin-top: 8px; min-height: 18px; color: #8a4b2a; }
</style>
</head>
<body>
<canvas id="c"></canvas>

<div id="hud">
  <div class="kutu">UÇUŞ<b id="hTur">1/3</b></div>
  <div class="kutu">GAZ<b id="hGaz">100</b></div>
  <div class="kutu">DİKEY HIZ<b id="hHiz">0</b></div>
  <div class="kutu">HEDEF<b id="hHedef">-</b></div>
  <div class="kutu">PUAN<b id="hPuan">0</b></div>
</div>

<div id="kontrol">
  <button id="vana">▼ VANA</button>
  <button id="alev">▲ ALEV</button>
</div>

<div class="ekran" id="menu">
  <div class="kart">
    <h1>Peri Rüzgârı</h1>
    <p>Balonun direksiyonu yoktur. Her yükseklikte rüzgâr başka yöne eser: doğru katmanı bul, hedefe usulca in.</p>
    <ul>
      <li><b>ALEV</b>'e basılı tut: balon ısınır, yükselir.</li>
      <li><b>VANA</b>'ya basılı tut: sıcak hava boşalır, alçalır.</li>
      <li>Balon geç tepki verir, erken davran!</li>
      <li>Peri bacalarına çarpma, sert inme.</li>
      <li>Altın güneşleri topla (+100). 3 uçuş yap.</li>
    </ul>
    <input id="ad" maxlength="16" placeholder="Pilot adın">
    <div class="secimler">
      <button class="secim" id="gunduzBtn">☀️ Gündüz</button>
      <button class="secim" id="geceBtn">🌙 Gece</button>
    </div>
    <button class="btn" id="basla">Uçuşa Başla</button>
    <button class="btn ikinci" id="liste">Skor Tablosu</button>
    <div class="durum" id="menuDurum"></div>
  </div>
</div>

<div class="ekran" id="sonuc">
  <div class="kart">
    <h2 id="sBaslik"></h2>
    <p id="sMetin"></p>
    <table id="sTablo"></table>
    <div class="durum" id="sDurum"></div>
    <button class="btn" id="devam">Devam</button>
    <button class="btn ikinci" id="tekrarKaydet">Kaydetmeyi tekrar dene</button>
  </div>
</div>

<div class="ekran" id="skor">
  <div class="kart">
    <h2>En İyi 10 Pilot</h2>
    <table id="skorTablo"></table>
    <div class="durum" id="skorDurum"></div>
    <button class="btn" id="kapat">Ana Menü</button>
  </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script>
var URL_ = '${SUPABASE_URL}';
var KEY_ = '${SUPABASE_KEY}';

// ---------- Supabase ----------
var db = null;
var dbHata = '';
if (URL_.indexOf('https://') !== 0 || KEY_ === 'SUPABASE_KEY') dbHata = 'Supabase bilgileri henüz girilmedi.';
else if (KEY_.indexOf('sb_secret_') === 0) dbHata = 'Secret anahtar kullanılamaz! Publishable anahtarı gir.';
else if (!window.supabase) dbHata = 'Supabase yüklenemedi. İnterneti kontrol et.';
else { try { db = window.supabase.createClient(URL_, KEY_); } catch (e) { dbHata = e.message; } }

function $(id) { return document.getElementById(id); }

function satirEkle(tablo, sol, sag) {
  var tr = tablo.insertRow();
  tr.insertCell().textContent = sol;
  tr.insertCell().textContent = sag;
}

async function skorlariGoster() {
  ekran('skor');
  $('skorTablo').innerHTML = '';
  if (!db) { $('skorDurum').textContent = dbHata; return; }
  $('skorDurum').textContent = 'Yükleniyor...';
  try {
    var r = await db.from('skorlar').select('oyuncu_adi, puan').order('puan', { ascending: false }).limit(10);
    if (r.error) throw r.error;
    $('skorTablo').innerHTML = '';
    r.data.forEach(function (s, i) { satirEkle($('skorTablo'), (i + 1) + '. ' + s.oyuncu_adi, s.puan); });
    $('skorDurum').textContent = r.data.length ? '' : 'Henüz skor yok. İlk sen ol!';
  } catch (e) { $('skorDurum').textContent = 'Okunamadı: ' + e.message; }
}

var kaydediliyor = false;
async function skorKaydet() {
  if (kaydediliyor) return;
  $('tekrarKaydet').style.display = 'none';
  if (!db) { $('sDurum').textContent = 'Skor kaydedilmedi: ' + dbHata; return; }
  kaydediliyor = true;
  $('sDurum').textContent = 'Skor kaydediliyor...';
  try {
    var r = await db.from('skorlar').insert({ oyuncu_adi: oyuncu, puan: toplam });
    if (r.error) throw r.error;
    $('sDurum').textContent = 'Skorun Supabase’e kaydedildi ✓';
  } catch (e) {
    $('sDurum').textContent = 'Kaydedilemedi: ' + e.message;
    $('tekrarKaydet').style.display = 'block';
  }
  kaydediliyor = false;
}

// ---------- Oyun ----------
var cv = $('c'), g = cv.getContext('2d');
var W = 0, H = 0, olcek = 1, yerY = 0;
var TAVAN = 500, KATMAN = 100;
var oyuncu = 'Pilot', toplam = 0, tur = 1, mod = 'menu';
var b, ruzgar, hedef, bacalar, gunesler, alevde = false, vanada = false, zaman = 0;

function boyutla() {
  var r = window.devicePixelRatio || 1;
  W = window.innerWidth; H = window.innerHeight;
  cv.width = W * r; cv.height = H * r;
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  g.setTransform(r, 0, 0, r, 0, 0);
  yerY = H - 150;
  olcek = (yerY - 130) / TAVAN;
}
window.addEventListener('resize', boyutla);

function rast(a, z) { return a + Math.random() * (z - a); }

function turKur() {
  // Üst dört katmanda iki yön de garanti olsun ki hedefe her zaman ulaşılabilsin.
  var yon = Math.random() < 0.5 ? -1 : 1;
  var guc = 26 + tur * 6;
  var ust = [yon * guc, -yon * guc, yon * guc * 0.5, -yon * guc * 1.3];
  ust.sort(function () { return Math.random() - 0.5; });
  ruzgar = [rast(-5, 5)].concat(ust);

  var taraf = Math.random() < 0.5 ? -1 : 1;
  hedef = { x: taraf * (380 + tur * 220), yari: 75 - tur * 12 };

  bacalar = [];
  var sayi = 6 + tur * 4, deneme = 0;
  while (bacalar.length < sayi && deneme++ < 500) {
    var x = rast(-1500, 1500), en = rast(26, 46);
    if (Math.abs(x) < 130 || Math.abs(x - hedef.x) < 150) continue;
    if (bacalar.some(function (p) { return Math.abs(p.x - x) < 90; })) continue;
    bacalar.push({ x: x, en: en, boy: rast(60, 100 + tur * 25) });
  }

  gunesler = [];
  for (var i = 1; i <= 4; i++) {
    gunesler.push({ x: hedef.x * i / 5 + rast(-60, 60), y: rast(190, 450), alindi: false });
  }

  b = { x: 0, y: 0, vx: 0, vy: 0, isi: 0.45, gaz: 100, havada: false, gunes: 0 };
  alevde = vanada = false;
}

function ruzgarAt(y) { return ruzgar[Math.min(4, Math.floor(y / KATMAN))]; }

function guncelle(dt) {
  var yaniyor = alevde && b.gaz > 0;
  if (yaniyor) { b.isi += 0.45 * dt; b.gaz = Math.max(0, b.gaz - 2.2 * dt); }
  if (vanada) b.isi -= 0.55 * dt;
  b.isi -= (b.isi - 0.3) * 0.06 * dt;          // yavaşça soğuma
  b.isi = Math.max(0, Math.min(1, b.isi));

  b.vy += ((b.isi - 0.5) * 130 - b.vy * 1.3) * dt;
  if (b.havada) b.vx += (ruzgarAt(b.y) - b.vx) * 1.4 * dt; else b.vx = 0;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.x < -1600) b.x = -1600;
  if (b.x > 1600) b.x = 1600;
  if (b.y > TAVAN) { b.y = TAVAN; b.vy = 0; }
  if (b.y > 8) b.havada = true;

  gunesler.forEach(function (s) {
    if (!s.alindi && Math.abs(s.x - b.x) < 34 && Math.abs(s.y - (b.y + 35)) < 40) { s.alindi = true; b.gunes++; }
  });

  for (var i = 0; i < bacalar.length; i++) {
    var p = bacalar[i];
    // sepet (alt) ve balon kubbesi (üst) ayrı ayrı denetlenir
    var sepet = Math.abs(p.x - b.x) < p.en / 2 + 6 && b.y < p.boy;
    var kubbe = Math.abs(p.x - b.x) < p.en / 2 + 18 && b.y + 30 < p.boy;
    if (sepet || kubbe) return turBitir('carpma', 0);
  }

  if (b.y <= 0) {
    var hiz = -b.vy;
    b.y = 0; b.vy = 0;
    if (b.havada) {
      b.havada = false; b.vx = 0;
      if (hiz > 38) return turBitir('sert', hiz);
      if (Math.abs(b.x - hedef.x) <= hedef.yari) return turBitir('hedef', hiz);
      if (b.gaz <= 0) return turBitir('gazbitti', hiz);
    } else if (b.gaz <= 0) return turBitir('gazbitti', 0);
  }
}

function turBitir(neden, hiz) {
  mod = 'sonuc';
  alevde = vanada = false;
  $('alev').classList.remove('basili'); $('vana').classList.remove('basili');
  var kalemler = [], baslik = '', metin = '';
  if (neden === 'hedef') {
    var isabet = Math.round(500 * (1 - 0.6 * Math.abs(b.x - hedef.x) / hedef.yari));
    var yumusak = hiz <= 22 ? 300 : 100;
    baslik = hiz <= 22 ? 'Tüy gibi iniş! 🎈' : 'Hedefte, biraz sert!';
    kalemler = [['İsabet', isabet], ['İniş yumuşaklığı', yumusak], ['Kalan gaz', Math.round(b.gaz) * 3], ['Güneşler', b.gunes * 100]];
  } else if (neden === 'gazbitti') {
    baslik = 'Gaz bitti';
    metin = 'Hedefe varamadın, ama sağ salim indin.';
    var yakinlik = Math.max(0, Math.round(200 * (1 - Math.abs(b.x - hedef.x) / Math.abs(hedef.x))));
    kalemler = [['Yaklaşma', yakinlik], ['Güneşler', b.gunes * 100]];
  } else {
    baslik = neden === 'carpma' ? 'Peri bacasına çarptın!' : 'Çok sert iniş!';
    metin = 'Bu uçuştan puan yok.';
  }
  var puan = kalemler.reduce(function (t, k) { return t + k[1]; }, 0);
  toplam += puan;

  $('sBaslik').textContent = baslik;
  $('sMetin').textContent = metin;
  $('sTablo').innerHTML = '';
  kalemler.forEach(function (k) { satirEkle($('sTablo'), k[0], '+' + k[1]); });
  satirEkle($('sTablo'), 'Toplam', toplam);
  $('sDurum').textContent = '';
  $('tekrarKaydet').style.display = 'none';
  $('devam').textContent = tur < 3 ? 'Sonraki Uçuş' : 'Skor Tablosunu Gör';
  hudYaz();
  ekran('sonuc');
  if (tur === 3) skorKaydet();
}

function ekran(ad) {
  ['menu', 'sonuc', 'skor'].forEach(function (e) { $(e).style.display = e === ad ? 'flex' : 'none'; });
  var oyunda = ad === 'oyun' || ad === 'sonuc';
  $('hud').style.display = oyunda ? 'flex' : 'none';
  $('kontrol').style.display = ad === 'oyun' ? 'flex' : 'none';
}

function hudYaz() {
  $('hTur').textContent = tur + '/3';
  $('hGaz').textContent = Math.ceil(b.gaz);
  var v = Math.round(b.vy);
  $('hHiz').textContent = (v > 0 ? '↑' : v < 0 ? '↓' : '') + Math.abs(v);
  $('hHiz').style.color = v < -38 ? '#ff7a6b' : v < -22 ? '#ffd166' : '#fff3df';
  var f = hedef.x - b.x;
  $('hHedef').textContent = (f < -5 ? '← ' : f > 5 ? '→ ' : '↓ ') + Math.round(Math.abs(f));
  $('hPuan').textContent = toplam;
}

// ---------- Çizim ----------
function ex(x) { return W / 2 + (x - b.x) * olcek; }
function ey(y) { return yerY - y * olcek; }

function daire(x, y, r, renk) { g.fillStyle = renk; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }

// Gece / gündüz renkleri
var TEMALAR = {
  gunduz: { gok: ['#4fa3e3', '#a9d8f5', '#ffe2bd'], uzak: '#c9a6a0', orta: '#d9a57e', yakin: '#c98a62',
            oyuk: '#7a4a3a', zemin: '#c08a5c', baca: '#efc9a0', sapka: '#7a4a3c' },
  gece:   { gok: ['#0b0a2a', '#1f1a4d', '#4a3372'], uzak: '#37285c', orta: '#43305f', yakin: '#533a66',
            oyuk: '#ffcf6b', zemin: '#2f2140', baca: '#9b7d9e', sapka: '#4a2f52' }
};
var gece = false;
try { gece = localStorage.getItem('gece') === '1'; } catch (e) {}
function tema() { return gece ? TEMALAR.gece : TEMALAR.gunduz; }
function temaSec(v) {
  gece = v;
  try { localStorage.setItem('gece', v ? '1' : '0'); } catch (e) {}
  $('gunduzBtn').className = 'secim' + (v ? '' : ' secili');
  $('geceBtn').className = 'secim' + (v ? ' secili' : '');
}

function kalan(n, m) { return ((n % m) + m) % m; }

// Düz tepeli vadi yamaçları
function sirt(kayma, taban, boy, renk) {
  g.fillStyle = renk; g.beginPath(); g.moveTo(0, yerY);
  for (var x = 0; x <= W + 12; x += 12) {
    var d = x + b.x * kayma;
    var y = Math.max(-0.6, Math.min(0.6, Math.sin(d / 90) + Math.sin(d / 41) * 0.5));
    g.lineTo(x, yerY - taban - y * boy);
  }
  g.lineTo(W + 12, yerY); g.fill();
}

// Uzaktaki peri bacaları ve oyma pencereli kayalar (çarpılmaz)
function periler(kayma, aralik, boy, renk, tohum) {
  var t = tema(), kay = b.x * kayma;
  for (var i = Math.floor(kay / aralik) - 1; i * aralik - kay < W + aralik; i++) {
    var n = kalan(i * 37 + tohum, 11), x = i * aralik - kay + n * 3;
    var h = boy * (0.6 + n / 18), w = 16 + kalan(i * 13 + tohum, 7) * 2;
    g.fillStyle = renk; g.beginPath();
    g.moveTo(x - w, yerY); g.quadraticCurveTo(x - w * 0.35, yerY - h * 0.5, x - w * 0.3, yerY - h);
    g.quadraticCurveTo(x, yerY - h - 10, x + w * 0.3, yerY - h);
    g.quadraticCurveTo(x + w * 0.35, yerY - h * 0.5, x + w, yerY); g.fill();
    if (n % 3 !== 0) { g.beginPath(); g.moveTo(x - w * 0.55, yerY - h + 4); g.lineTo(x, yerY - h - 18);
      g.lineTo(x + w * 0.55, yerY - h + 4); g.fill(); }
    g.fillStyle = t.oyuk;
    g.fillRect(x - 5, yerY - h * 0.55, 4, 7);
    if (n % 2) g.fillRect(x + 3, yerY - h * 0.35, 4, 7);
  }
}

// Uçhisar Kalesi silueti
function kale() {
  var t = tema(), x = kalan(W * 0.3 - b.x * 0.04, W + 300) - 150, y = yerY - 40;
  g.fillStyle = t.uzak; g.beginPath(); g.moveTo(x - 100, yerY);
  [[-62, 40], [-44, 92], [-26, 84], [-16, 128], [6, 118], [14, 140], [32, 104], [48, 98], [66, 46], [104, 0]]
    .forEach(function (p) { g.lineTo(x + p[0], y - p[1]); });
  g.lineTo(x + 104, yerY); g.fill();
  g.fillStyle = t.oyuk;
  [[-34, 60], [-20, 76], [-6, 96], [10, 108], [2, 64], [22, 78], [34, 56], [-12, 44]]
    .forEach(function (p) { g.fillRect(x + p[0], y - p[1], 4, 6); });
}

function uzakBalon(x, y, r, renk) {
  daire(x, y, r, renk);
  g.fillStyle = renk; g.beginPath(); g.moveTo(x - r * 0.85, y + r * 0.5); g.lineTo(x, y + r * 1.6); g.lineTo(x + r * 0.85, y + r * 0.5); g.fill();
  g.fillStyle = '#5a3a2e'; g.fillRect(x - r * 0.2, y + r * 1.75, r * 0.4, r * 0.35);
}

function manzara() {
  var t = tema();
  var gok = g.createLinearGradient(0, 0, 0, yerY);
  gok.addColorStop(0, t.gok[0]); gok.addColorStop(0.55, t.gok[1]); gok.addColorStop(1, t.gok[2]);
  g.fillStyle = gok; g.fillRect(0, 0, W, H);

  if (gece) {
    for (var i = 0; i < 70; i++) {
      var p = 0.45 + 0.4 * Math.sin(zaman * 2 + i);
      daire(kalan(Math.sin(i * 12.9) * 43758, 1) * W, kalan(Math.sin(i * 78.2) * 24634, 1) * yerY * 0.7, i % 9 ? 1 : 1.8, 'rgba(255,255,255,' + p + ')');
    }
    daire(W * 0.8, 150, 26, '#f4edd0'); daire(W * 0.8 - 11, 143, 23, t.gok[0]);
  } else {
    daire(W * 0.8, 150, 30, '#fff1b8');
    for (var k = 0; k < 3; k++) {
      var cx = kalan(k * 190 + zaman * 4 - b.x * 0.02, W + 160) - 80, cy = 180 + k * 85;
      daire(cx, cy, 15, 'rgba(255,255,255,.7)'); daire(cx + 18, cy - 7, 19, 'rgba(255,255,255,.7)'); daire(cx + 38, cy, 14, 'rgba(255,255,255,.7)');
    }
  }

  var renkler = gece ? ['#6d5a9e', '#8a5c8f', '#57659c'] : ['#e8795a', '#f2b84b', '#4fae9d'];
  for (var j = 0; j < 4; j++) {
    var bx = kalan(j * 157 + 60 - b.x * (0.03 + j * 0.012) + zaman * 3, W + 100) - 50;
    uzakBalon(bx, yerY - 190 - (j % 3) * 95 + Math.sin(zaman * 0.6 + j) * 6, 9 + (j % 3) * 3, renkler[j % 3]);
  }

  kale();
  sirt(0.07, 62, 26, t.uzak);
  periler(0.14, 83, 82, t.orta, 3);
  sirt(0.22, 22, 14, t.orta);
  periler(0.34, 131, 56, t.yakin, 8);
}

function ciz() {
  manzara();

  // rüzgâr katmanları
  g.font = 'bold 12px sans-serif'; g.textAlign = 'left';
  for (var i = 0; i < 5; i++) {
    var ust = ey((i + 1) * KATMAN), alt = ey(i * KATMAN), r = ruzgar[i], orta = (ust + alt) / 2;
    g.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,0)';
    g.fillRect(0, ust, W, alt - ust);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5;
    for (var j = 0; j < 4; j++) {
      var sx = ((j * 137 + i * 61 + zaman * r * 2) % (W + 60) + W + 60) % (W + 60) - 30;
      var sy = orta + ((j % 2) ? 12 : -12), uz = 6 + Math.abs(r) * 0.5;
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + uz, sy); g.stroke();
    }
    var ok = Math.abs(r) < 8 ? '• sakin' : (r > 0 ? '→ ' : '← ') + Math.round(Math.abs(r));
    g.fillStyle = 'rgba(30,20,60,.55)'; g.fillRect(4, orta - 9, g.measureText(ok).width + 10, 18);
    g.fillStyle = '#fff'; g.fillText(ok, 9, orta + 4);
  }

  // zemin ve hedef
  g.fillStyle = tema().zemin; g.fillRect(0, yerY, W, H - yerY);
  var hx = ex(hedef.x), hw = hedef.yari * olcek;
  g.fillStyle = '#fff6e8'; g.fillRect(hx - hw, yerY, hw * 2, 9);
  g.fillStyle = '#e4572e'; g.fillRect(hx - hw / 3, yerY, hw * 2 / 3, 9);
  g.fillStyle = '#fff6e8'; g.fillRect(hx - 1, yerY - 46, 3, 46);
  g.fillStyle = '#2ec4a6'; g.beginPath(); g.moveTo(hx + 2, yerY - 46);
  g.lineTo(hx + 2 + (ruzgar[0] >= 0 ? 24 : -24), yerY - 39); g.lineTo(hx + 2, yerY - 31); g.fill();

  // peri bacaları
  bacalar.forEach(function (p) {
    var x = ex(p.x), w = p.en * olcek, h = p.boy * olcek;
    if (x < -60 || x > W + 60) return;
    g.fillStyle = tema().baca; g.beginPath();
    g.moveTo(x - w / 2, yerY); g.lineTo(x - w * 0.22, yerY - h + 8); g.lineTo(x + w * 0.22, yerY - h + 8); g.lineTo(x + w / 2, yerY); g.fill();
    g.fillStyle = tema().sapka; g.beginPath();
    g.moveTo(x - w * 0.42, yerY - h + 12); g.lineTo(x, yerY - h - 6); g.lineTo(x + w * 0.42, yerY - h + 12); g.fill();
    g.fillStyle = tema().oyuk; g.fillRect(x - 2, yerY - h * 0.45, 4, 7);
  });

  gunesler.forEach(function (s) {
    if (s.alindi) return;
    var r = 9 + Math.sin(zaman * 4) * 1.5;
    daire(ex(s.x), ey(s.y), r + 5, 'rgba(255,209,102,.35)');
    daire(ex(s.x), ey(s.y), r, '#ffd166');
  });

  balonCiz(W / 2, ey(b.y));

  // hedef ekranda değilse kenarda işaret
  if (hx < 0 || hx > W) {
    g.fillStyle = gece ? '#5ff0d0' : '#fff'; g.font = 'bold 14px sans-serif';
    g.textAlign = hx < 0 ? 'left' : 'right';
    g.fillText(hx < 0 ? '« HEDEF' : 'HEDEF »', hx < 0 ? 8 : W - 8, yerY - 8);
  }
}

// x,y: sepetin tabanı
function balonCiz(x, y) {
  var s = Math.max(olcek, 0.8);
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = '#3b2a3f'; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(-7, -11); g.lineTo(-11, -26); g.moveTo(7, -11); g.lineTo(11, -26); g.stroke();
  g.fillStyle = '#7b4a2e'; g.fillRect(-9, -11, 18, 11);
  if (alevde && b.gaz > 0 && mod === 'oyun') {
    daire(0, -20, 5 + Math.random() * 3, '#ff9f1c'); daire(0, -18, 3, '#fff1a8');
  }
  g.beginPath(); g.moveTo(0, -24);
  g.bezierCurveTo(-12, -30, -30, -38, -28, -56);
  g.bezierCurveTo(-26, -82, 26, -82, 28, -56);
  g.bezierCurveTo(30, -38, 12, -30, 0, -24);
  g.fillStyle = '#7b3fb5'; g.fill();
  if (gece) { g.strokeStyle = '#d9bcff'; g.lineWidth = 1.5; g.stroke(); }
  g.save(); g.clip();
  g.fillStyle = '#c9a0f0'; g.fillRect(-28, -60, 56, 9);
  g.fillStyle = '#4b1f7a'; g.fillRect(-28, -51, 56, 6);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-16, -82, 9, 60);
  g.restore(); g.restore();

  // ısı göstergesi
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 34 * s, y - 62, 6, 50);
  g.fillStyle = '#ff9f1c'; g.fillRect(x + 34 * s, y - 12 - 50 * b.isi, 6, 50 * b.isi);
  g.fillStyle = '#fff'; g.fillRect(x + 34 * s - 2, y - 37, 10, 2);   // denge çizgisi
}

// ---------- Kontroller ----------
function tus(id, ayarla) {
  var el = $(id);
  el.addEventListener('pointerdown', function (e) { e.preventDefault(); el.setPointerCapture(e.pointerId); ayarla(true); el.classList.add('basili'); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ad) {
    el.addEventListener(ad, function () { ayarla(false); el.classList.remove('basili'); });
  });
}
tus('alev', function (v) { alevde = v; });
tus('vana', function (v) { vanada = v; });
document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

$('basla').onclick = function () {
  oyuncu = $('ad').value.trim().slice(0, 16) || 'Pilot';
  $('ad').blur();
  tur = 1; toplam = 0; turKur(); mod = 'oyun'; ekran('oyun'); hudYaz();
};
$('devam').onclick = function () {
  if (tur < 3) { tur++; turKur(); mod = 'oyun'; ekran('oyun'); hudYaz(); }
  else if (!kaydediliyor) { mod = 'menu'; skorlariGoster(); }
};
$('tekrarKaydet').onclick = skorKaydet;
$('liste').onclick = skorlariGoster;
$('gunduzBtn').onclick = function () { temaSec(false); };
$('geceBtn').onclick = function () { temaSec(true); };
$('kapat').onclick = function () { mod = 'menu'; tur = 1; toplam = 0; turKur(); ekran('menu'); };

var onceki = 0;
function dongu(t) {
  var dt = Math.min(0.05, (t - onceki) / 1000 || 0);
  onceki = t; zaman += dt;
  if (mod === 'oyun') { guncelle(dt); if (mod === 'oyun') hudYaz(); }
  ciz();
  requestAnimationFrame(dongu);
}

boyutla(); turKur(); temaSec(gece); ekran('menu');
$('menuDurum').textContent = dbHata;
requestAnimationFrame(dongu);
</script>
</body>
</html>
`;

export default function App() {
  return (
    <View style={styles.kap}>
      <StatusBar hidden />
      <WebView
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://localhost' }}
        style={styles.kap}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        setSupportMultipleWindows={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  kap: { flex: 1, backgroundColor: '#2b2150' },
});
