/* Yemek listesi ve haftalık iki öğünlük öneri. Değerler ev yapımı için yaklaşık; bir porsiyonun kcal ve proteini (g).
   Kişisel hedef (kilo, kalori) burada durmaz: telefonda hesaplanır, bkz. ui.js budget().
   id'leri değiştirme: günlük kayıtlar bunlara bağlı. */
const F = (id, n, por, kcal, p) => ({ id, n, por, kcal, p });
const FOODS = [
  { name: 'Yemek', items: [
    F('kuymak', 'Kuymak (muhlama)', '1 küçük tabak, 150 g', 500, 17),
    F('omlet', 'Tereyağlı sade omlet', '3 yumurta, 2 tatlı kaşığı yağ', 290, 19),
    F('loromlet', 'Lor peynirli omlet', '2 yumurta, 100 g lor', 320, 26),
    F('yumurta', 'Haşlanmış yumurta', '1 adet', 75, 6),
    F('mercimek', 'Mercimek çorbası', '1 kase', 160, 9),
    F('turlu', 'Türlü, kuşbaşılı', '1 tabak, 300 g', 370, 27),
    F('kabak', 'Kabak, kuşbaşılı', '1 tabak, 300 g', 330, 26),
    F('patlican', 'Patlıcan, kuşbaşılı', '1 tabak, 300 g', 410, 26),
    F('kiymalimak', 'Kıymalı makarna', '1 tabak, 250 g', 480, 24),
    F('makarna', 'Makarna, sade', '1 tabak, 200 g', 350, 11),
    F('kofte', 'Izgara köfte', '4 adet, 120 g', 280, 26),
    F('etsote', 'Et sote', '150 g pişmiş et', 340, 40),
    F('kurufasulye', 'Etli kuru fasulye', '1 tabak, 300 g', 420, 28),
    F('nohut', 'Etli nohut', '1 tabak, 300 g', 440, 28),
    F('balik', 'Izgara balık', '1 porsiyon, 200 g', 300, 40),
    F('tavuk', 'Izgara tavuk', '150 g pişmiş', 250, 46)] },
  { name: 'Yanına', items: [
    F('yogurt', 'Sade yoğurt', '1 kase, 200 g', 125, 8),
    F('yogurtp', 'Yüksek proteinli yoğurt', '1 kase, 200 g', 130, 20),
    F('coban', 'Çoban salata', '1 kase, 1 tatlı kaşığı yağ', 90, 2),
    F('akdeniz', 'Akdeniz salata, peynirli', '1 kase', 160, 6),
    F('bulgur', 'Bulgur pilavı', '6 yemek kaşığı', 170, 5),
    F('pilav', 'Pirinç pilavı', '6 yemek kaşığı', 200, 4),
    F('ekmek', 'Ekmek', '1 dilim, 30 g', 75, 3),
    F('peynir', 'Beyaz peynir', '1 dilim, 30 g', 75, 5),
    F('zeytin', 'Zeytin', '5 adet', 35, 1),
    F('ayran', 'Ayran', '1 bardak', 75, 4)] },
  { name: 'Atıştırma', items: [
    F('bar', 'Züber protein bar', '1 adet, 45 g', 175, 15),
    F('kuruyemis', 'Karışık çiğ kuruyemiş', '1 avuç, 30 g', 180, 6),
    F('kefir', 'Kefir, sade', '1 su bardağı', 120, 7),
    F('yulafyogurt', 'Yulaflı yoğurt', '1 kase, 3 kaşık yulaf', 235, 12),
    F('meyve', 'Meyve', '1 orta boy', 80, 1),
    F('sutlukahve', 'Sütlü kahve', '1 bardak', 120, 7),
    F('tkahve', 'Şekerli kahve ya da çay', '1 fincan, 1 şeker', 20, 0)] },
  { name: 'Dışarıda', items: [
    F('lahmacun', 'Lahmacun', '1 adet', 250, 11),
    F('durum', 'Tavuk dürüm', '1 adet', 480, 30),
    F('simit', 'Simit', '1 adet', 280, 9),
    F('pizza', 'Pizza', '1 dilim', 270, 11),
    F('baklava', 'Baklava', '1 dilim', 200, 3),
    F('kola', 'Kola', '1 kutu', 140, 0)] }
];
/* Pazar'dan başlar (Date.getDay). Salı ve cumartesi etli yemek, cuma balık; tavuk önerilmez. Rakam porsiyon. */
const MENU = [
  [{ kuymak: .5, yumurta: 3, coban: 1, yogurtp: 1 }, { kiymalimak: 1, coban: 1, yogurtp: 1 }, { bar: 1, kefir: 1, meyve: 1 }],
  [{ loromlet: 1, coban: 1, ekmek: 1, yogurtp: 1 }, { turlu: 1, bulgur: 1, yogurtp: 1 }, { bar: 1, kuruyemis: 1, kefir: 1 }],
  [{ omlet: 1, peynir: 1, coban: 1, ekmek: 1 }, { etsote: 1, bulgur: 1, coban: 1, yogurtp: 1 }, { bar: 1, kuruyemis: 1, kefir: 1 }],
  [{ yumurta: 3, peynir: 2, coban: 1, ekmek: 1, zeytin: 1 }, { mercimek: 1, kabak: 1, yogurtp: 1, ekmek: 1 }, { bar: 1, yogurtp: 1, meyve: 1, kefir: 1 }],
  [{ loromlet: 1, coban: 1, ekmek: 1, yogurtp: 1 }, { patlican: 1, bulgur: 1, yogurtp: 1 }, { bar: 1, kefir: 1, meyve: 1 }],
  [{ omlet: 1, peynir: 1, coban: 1, ekmek: 1 }, { balik: 1, akdeniz: 1, ekmek: 1, yogurtp: 1 }, { bar: 1, yulafyogurt: 1, meyve: 1 }],
  [{ loromlet: 1, coban: 1, ekmek: 1 }, { mercimek: 1, kofte: 1, bulgur: 1, coban: 1, yogurtp: 1 }, { bar: 1, kefir: 1, kuruyemis: 1 }]
];
const SLOTS = ['İlk öğün', 'İkinci öğün', 'Atıştırma'];
const RULES = ['Yoğurdu yüksek proteinli olandan al. Aynı alışkanlık, iki katından fazla protein.', 'Sebze yemeğinde yağı ölç: tencereye 2–3 yemek kaşığı yeter. Patlıcanı kızartma, fırınla.', 'Kuymağı haftada bir, yarım porsiyon ye. Yanına yumurta koy.', 'Ekmek, pilav ve makarnadan öğünde yalnız birini seç.', 'Kuruyemişi paketten yeme, bir avuç ayır.'];
if (typeof module !== 'undefined') module.exports = { FOODS, MENU, SLOTS, RULES };
