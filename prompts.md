# Promptlar ve hata düzeltme

**Kullanılan LLM:** Claude (Anthropic)

## Prompt 1
Ödev PDF'ini ekleyip yazdığım prompt:

> bana istenen özellikleri kapsayan bir oyun yap

**Sonuç:** Claude, balon ve rüzgâr katmanları fikrini önerip `App.js` ve proje dosyalarını üretti.

## Prompt 2
> tema kapafokya manzarası olsun balonun rengi mor tonlarında olsun gece ve gündüz seçimi olsun

**Sonuç:** Kapadokya manzarası (peri bacaları, Uçhisar Kalesi, uzaktaki balonlar), mor balon ve menüde Gündüz/Gece seçimi eklendi.

## Karşılaştığım hatalar ve çözümleri

| Hata | Çözüm |
|---|---|
| `relation "skorlar" already exists` (42P07) | SQL ikinci kez çalıştırılmıştı; tablo zaten vardı, izinler sorguyla kontrol edildi. |
| `'expo-status-bar' is not defined in dependencies` ve `Unable to resolve module 'react-native-webview'` | Snack'te "Add dependency" ile paketler eklendi. |
| `Tried to register two views with the same name RNCWebView` | Expo Go tamamen kapatılıp QR kod yeniden okutuldu. |
