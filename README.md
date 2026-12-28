# Antrenman eşim

4 günlük CrossFit programını adım adım yürüten kişisel antrenman uygulaması. Telefonda çalışır, ana ekrana eklenir, internet çekmese de açılır.

## Neler yapar

- **Hareketi gösterir:** Her hareketin animasyonu, üç ipucu ve sık yapılan hatası var.
- **Sayar:** Koç tekrarları animasyonla aynı tempoda sesli sayar. İstersen kendin dokunarak sayarsın.
- **Süre tutar:** Dinlenme, EMOM, AMRAP, aralıklı çalışma ve chipper için ayrı sayaç.
- **Hatırlar:** Kaldırdığın ağırlığı kaydeder, bir sonraki sefer için hedef önerir.
- **Uyum sağlar:** Vaktin azsa kısa sürüm, alet doluysa yerine başka hareket.

Ekran rengi ne yapacağını söyler: sarı ısınma, kırmızı çalışma, mavi dinlenme, yeşil soğuma.

## Çalıştırma

`index.html` dosyasını tarayıcıda aç. Çevrimdışı modu denemek için yerel sunucu gerekir:

```bash
python3 -m http.server 8000
```

`main` dalına gelen her değişiklik GitHub Actions ile GitHub Pages'e yayınlanır (Settings > Pages > Source: GitHub Actions).

Telefona kurmak için siteyi aç, tarayıcı menüsünden **Ana ekrana ekle** de.

## Dosyalar

| Dosya | İçerik |
| --- | --- |
| `js/program.js` | Hareketler, günler, set ve tekrarlar. Programı değiştirmek için burayı düzenle. |
| `js/figure.js` | Hareket animasyonları |
| `js/app.js` | Ekranlar, sayaçlar, koç sesi, kayıt |
| `sw.js` | Çevrimdışı önbellek |
| `gym-program.md` | Programın ilk metni |

Kayıtlar yalnızca o cihazın tarayıcısında durur. Ayarlar > Yedek bölümünden indirebilirsin.

Yazı tipi: Archivo (SIL Open Font License, `fonts/OFL.txt`).
