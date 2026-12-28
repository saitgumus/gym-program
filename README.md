# Antrenman eşim

Haftalık programını adım adım yürüten kişisel antrenman uygulaması. Telefonda çalışır, ana ekrana eklenir, internet çekmese de açılır.

## Neler yapar

- **Hareketi gösterir:** Her hareketin animasyonu, üç ipucu ve sık yapılan hatası var.
- **Sayar:** Koç tekrarları animasyonla aynı tempoda sesli sayar. İstersen kendin dokunarak sayarsın.
- **Süre tutar:** Dinlenme, EMOM, AMRAP, aralıklı çalışma ve chipper için ayrı sayaç.
- **Hatırlar:** Kaldırdığın ağırlığı kaydeder, bir sonraki sefer için hedef önerir.
- **Hedefe götürür:** Hedef kilona göre günlük kalori, protein ve adım hesaplar; yediğini tek dokunuşla ekler, her gün iki öğünlük öneri sunar.
- **Geçmişi tutar:** Her günün yemeği, suyu, antrenmanı ve kiloları İlerleme > Günlerim'de; geçmiş günler düzenlenebilir.
- **Uyum sağlar:** Vaktin azsa kısa sürüm, alet doluysa yerine başka hareket.

Ekran rengi ne yapacağını söyler: sarı ısınma, kırmızı çalışma, mavi dinlenme, yeşil soğuma.

## Çalıştırma

`index.html` dosyasını tarayıcıda aç. Çevrimdışı modu denemek için yerel sunucu gerekir:

```bash
python3 -m http.server 8000
```

`main` dalına gelen her değişiklik GitHub Actions ile GitHub Pages'e yayınlanır (Settings > Pages > Source: GitHub Actions).

Telefona kurmak için siteyi aç, tarayıcı menüsünden **Ana ekrana ekle** de.

## Programı değiştirme

Claude Code'a bu depoda ne istediğini yaz, örneğin "Cuma gününe hip thrust ekle". Adımlar `CLAUDE.md` içinde. Elle değiştirirsen sonunda şunu çalıştır:

```bash
node tools/check.js
```

Bu komut hataları bulur ve telefonun yeni sürümü almasını sağlar.

## Dosyalar

| Dosya | İçerik |
| --- | --- |
| `js/plan.js` | Güncel program: günler, set ve tekrarlar |
| `js/exercises.js` | Hareket kütüphanesi: ipuçları, tempo, sık hatalar |
| `js/meals.js` | Yemek listesi ve haftalık öneri |
| `js/engine.js` | Programı adımlara çevirir |
| `js/figures.js` | Hareket animasyonları |
| `js/ui.js` | Ekranlar, sayaçlar, koç sesi, kayıt |
| `sw.js` | Çevrimdışı önbellek |
| `gym-program.md` | İlk (CrossFit) programın metni, artık kullanılmıyor |

Kayıtlar yalnızca o cihazın tarayıcısında durur. Ayarlar > Yedek bölümünden indirebilirsin.

Yazı tipi: Archivo (SIL Open Font License, `fonts/OFL.txt`).
