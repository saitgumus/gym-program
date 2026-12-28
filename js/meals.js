/* Temel beslenme planı. Değerler yaklaşık; [ad, kcal, protein g].
   Kişisel hedef (kilo, kalori) burada durmaz: telefonda hesaplanır, bkz. ui.js budget().
   Öğün ya da seçenek silinebilir/eklenebilir; id'ler günlük kayıtlara bağlı, başka bir yemek için yeniden kullanma. */
const MEALS = [
  { id: 'sabah', name: 'Kahvaltı', opts: [
    { id: 'yumurta', name: 'Yumurta ve peynir', kcal: 480, p: 32, items: ['3 haşlanmış yumurta', '60 g yarım yağlı beyaz peynir', '1 dilim tam buğday ekmeği', '5 zeytin, bol domates ve salatalık'] },
    { id: 'yulaf', name: 'Yoğurtlu yulaf', kcal: 435, p: 28, items: ['5 yemek kaşığı yulaf (50 g)', '200 g yüksek proteinli yoğurt', 'Yarım muz', '2 tam ceviz içi'] },
    { id: 'lor', name: 'Lorlu omlet', kcal: 410, p: 35, items: ['2 yumurta ve 2 yumurta akı', '80 g lor', '1 tatlı kaşığı zeytinyağı', '1 dilim tam buğday ekmeği, söğüş'] }] },
  { id: 'ogle', name: 'Öğle', opts: [
    { id: 'tavuk', name: 'Izgara tavuk', kcal: 505, p: 54, items: ['150 g pişmiş tavuk göğsü', '6 yemek kaşığı bulgur pilavı', 'Büyük salata, 1 tatlı kaşığı zeytinyağı', '1 küçük ayran'] },
    { id: 'ton', name: 'Ton balıklı nohut salatası', kcal: 480, p: 46, items: ['120 g süzülmüş ton (suda)', '4 yemek kaşığı haşlanmış nohut', 'Bol yeşillik, limon, 1 tatlı kaşığı zeytinyağı', '1 dilim ekmek, 4 kaşık yoğurt'] },
    { id: 'kofte', name: 'Lokantada: çorba ve köfte', kcal: 570, p: 41, items: ['1 kase mercimek çorbası', '4 ızgara köfte (pilavsız)', 'Salata', '1 kase yoğurt'] }] },
  { id: 'ara', name: 'Ara öğün', opts: [
    { id: 'yogurt', name: 'Yoğurt ve meyve', kcal: 200, p: 20, items: ['200 g yüksek proteinli yoğurt', '1 küçük meyve'] },
    { id: 'lorelma', name: 'Lor ve elma', kcal: 190, p: 14, items: ['100 g lor, tarçın', '1 elma'] },
    { id: 'kefir', name: 'Kefir ve badem', kcal: 210, p: 10, items: ['1 su bardağı sade kefir', '10 çiğ badem'] }] },
  { id: 'aksam', name: 'Akşam', opts: [
    { id: 'sote', name: 'Hindi ya da tavuk sote', kcal: 460, p: 52, items: ['150 g pişmiş et', '8 yemek kaşığı zeytinyağlı sebze', '1 kase cacık'] },
    { id: 'balik', name: 'Fırında balık', kcal: 485, p: 39, items: ['150 g somon ya da 200 g levrek', 'Fırında sebze, bol', '1 küçük haşlanmış patates'] },
    { id: 'fasulye', name: 'Kuru fasulye ve tavuk', kcal: 475, p: 46, items: ['8 yemek kaşığı kuru fasulye', '100 g ızgara tavuk', 'Salata, pilavsız'] }] }
];
const QUICK = [['Türk kahvesi, şekerli', 25, 0], ['Sütlü kahve', 120, 7], ['Meyve', 80, 1], ['Simit', 280, 9], ['Lahmacun', 250, 11], ['Tavuk dürüm', 480, 30], ['Pizza, 1 dilim', 270, 11], ['Pilav, 6 kaşık', 200, 4], ['Baklava, 1 dilim', 200, 3], ['Kola, 1 kutu', 140, 0]];
const RULES = ['Tabağın yarısı sebze, çeyreği et, balık ya da baklagil, çeyreği bulgur ya da ekmek.', 'Her öğünde önce proteini ye. Kasını korur, tok tutar.', 'Yağı tek öğüne yığma, güne böl. Kızartmadan uzak dur.', 'Şekerli içecek ve geç saatte atıştırma en kolay kazanç: önce bunları kes.', 'Antrenmandan önceki 2 saatte ağır yemek yeme.'];
if (typeof module !== 'undefined') module.exports = { MEALS, QUICK, RULES };
