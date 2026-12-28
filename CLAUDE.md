# Antrenman eşim

Kişisel antrenman uygulaması. Derleme yok: düz HTML/CSS/JS, `main` dalı GitHub Pages'te yayınlanır. Arayüz dili Türkçe, "sen" dili.

## Program güncelleme

Kullanıcı yeni programı ya da değişikliği sohbette söyler ("Cuma'ya hip thrust ekle", "4 yerine 3 gün olsun", "yeni program yaz").

1. `js/plan.js` dosyasını düzenle. Blok tipleri dosyanın başında yazıyor.
2. Hareket `js/exercises.js` içinde yoksa ekle. Animasyonu için `js/figures.js` içindeki `M`'ye poz ekle; çok benzeri varsa `fig: 'backsquat'` gibi göster. Yeni animasyonu Playwright ile birkaç evrede çizdirip gözle kontrol et.
3. `rev`'i bugünün tarihi yap (aynı gün ikinci değişiklikte `-2` ekle), `note`'a neyin değiştiğini bir cümleyle yaz. Uygulama bunu bir kez gösterir.
4. Program baştan yazıldıysa `PLAN.id`'yi değiştir; sıra 1. günden başlar. Küçük düzeltmede `id` aynı kalır.
5. `node tools/check.js` çalıştır. Hataları gösterir ve `sw.js` sürümünü yazar. Bu adım atlanırsa telefon eski programı göstermeye devam eder.
6. Commit'le. `main`'e göndermek yayınlamaktır; bunu kullanıcı isteyince yap.

Yeni program yazarken önce sor: haftada kaç gün, kaç dakika, hangi ekipman, ağrı ya da kısıt var mı. Zaten söylediyse tekrar sorma. Kullanıcı ilerlemesini uygulamadaki yedek dosyasıyla (Ayarlar > Yedek) paylaşabilir; ağırlık hedeflerini ona göre belirle.

## Beslenme

- Yemek listesi (`FOODS`), haftalık öneri (`MENU`) ve kurallar `js/meals.js` içinde. Kullanıcı günde iki öğün yer, evde pişen Türk yemeklerini tercih eder; tavuğu öneride kullanma, haftada bir balık, iki gün ayrıca etli yemek. Neredeyse her öğünde yoğurt var.
- Kalori, protein ve adım hedefi `js/ui.js` içindeki `budget()` ile telefonda hesaplanır. Alt sınırları (bazal metabolizmanın %95'i, haftada en fazla %1 kayıp) gevşetme.
- Kullanıcının kilosu, hedefi ve tarihi telefonda durur; koda ya da `note`'a yazma.

## Bozulmaması gerekenler

- `EX` içinden hareket silme ve kimlik değiştirme: geçmiş ağırlıklar bu kimliklere bağlı.
- Kayıtlar telefonda `localStorage`'da (`antrenman-esim`) durur. Biçimi değişirse `clean()` eski kaydı da okuyabilmeli.
- Depo herkese açık. Kilo, ölçüm, ameliyat gibi kişisel sağlık bilgilerini dosyalara ve commit mesajlarına yazma; yedek dosyasını commit'leme.
