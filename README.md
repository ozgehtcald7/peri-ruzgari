# Peri Rüzgârı 🎈

Kapadokya semalarında geçen bir sıcak hava balonu oyunu (MYE104 Ödev 1).

**Snack linki:** https://snack.expo.dev/@ozgealdatmaz/peri-ruzgari

## Oyun
Balonun direksiyonu yoktur. Her yükseklik katmanında rüzgâr farklı yöne eser. Yalnızca yükselip alçalarak doğru rüzgârı yakalar, hedefe inmeye çalışırsın.

- **ALEV** (basılı tut): ısınır, yükselir, gaz harcar.
- **VANA** (basılı tut): soğur, alçalır.
- Peri bacasına çarpmak ya da çok sert inmek o uçuşu yakar.
- Menüden **Gündüz** ya da **Gece** teması seçilir.
- 3 uçuş vardır; her birinde hedef uzaklaşır ve küçülür, rüzgâr sertleşir, baca sayısı artar.
- Puan: isabet + iniş yumuşaklığı + kalan gaz + güneşler (+100).
- Gaz biterse hedefe yaklaşma puanı verilir.

## Teknik
Tek dosya `App.js`: HTML/CSS/JS, `react-native-webview` ile gösterilir. Supabase CDN ile bağlanır; `skorlar` tablosuna skor ekler ve en iyi 10 skoru okur.

## Çalıştırma
1. Supabase SQL Editor'de `supabase.sql` dosyasını çalıştır.
2. Kendi projen için `App.js` içindeki `SUPABASE_URL` ve `SUPABASE_KEY` değerlerini değiştir (yalnızca **publishable** anahtar).
3. [snack.expo.dev](https://snack.expo.dev) üzerinde aç, `react-native-webview` bağımlılığını ekle.
4. QR kodu Expo Go ile okut.

## Ekran görüntüleri
`screenshots/` klasöründe.
