/* GÜNCEL PROGRAM. Program değişince yalnızca bu dosya değişir (yeni hareket gerekirse exercises.js).
   Nasıl güncellenir: CLAUDE.md. Değişiklikten sonra: node tools/check.js

   id: yepyeni bir programda değişir, sıra 1. günden başlar. Küçük düzeltmede aynı kalır.
   rev + note: her değişiklikte güncellenir; uygulama notu bir kez gösterir.

   Blok tipleri (type):
     seq       items sırayla
     rounds    rounds, items
     sets      ex, sets, reps, rest, between?   (EX'te load varsa ağırlık kaydı tutulur)
     emom      rounds, items                    (her hareket 1 dakika)
     interval  rounds, on, off, items           (saniye)
     amrap     secs, items
     fortime   items                            (kronometre)
   items: { ex, reps } | { ex, secs } | { ex, cal }
   k (ekran rengi): warm sarı, power / metcon / core kırmızı, cool yeşil
   short: "Kısa" sürümde değişen alanlar; short: 0 ise blok atlanır. extra: haftalık hedefe sayılmaz. */
const stretch = (...ids) => ids.map(ex => ({ ex, secs: 25 }));
const sets = (ex, n, reps, rest, note, short = { sets: 2 }) => ({ k: 'power', type: 'sets', name: EXNAME(ex), ex, sets: n, reps, rest, note, short });
const EXNAME = ex => (typeof EX === 'undefined' ? require('./exercises.js').EX : EX)[ex].n;
const warmup = (...items) => [
  { k: 'warm', type: 'seq', name: 'Isınma', items: [{ ex: 'walk', secs: 240 }], short: { items: [{ ex: 'walk', secs: 180 }] } },
  { k: 'warm', type: 'rounds', name: 'Isınma turları', rounds: 2, items, short: { rounds: 1 } }];
const cardio = (secs, short) => ({ k: 'metcon', type: 'seq', name: 'Koşu bandı', note: 'Eğimle zorlaştır, koşmana gerek yok.', items: [{ ex: 'incline', secs }], short: { items: [{ ex: 'incline', secs: short }] } });
const core = (...items) => ({ k: 'core', type: 'rounds', name: 'Core', rounds: 2, items, short: { rounds: 1 } });
const cooldown = (...ids) => ({ k: 'cool', type: 'seq', name: 'Soğuma', items: stretch(...ids) });

const PLAN = {
  id: 'salon-1',
  rev: '2026-12-28',
  name: 'Kas koru, yağ yak',
  note: 'Yeni programın site salonuna göre hazır. İlk 2 hafta Kısa sürümü yap, sonra Tam sürüme geç. Beslenme sekmesinden hedefini gir.',
  when: 'Çarşamba, Perşembe, Cumartesi, Pazar. Pazartesi evde bant, Salı ve Cuma tempolu yürüyüş',
  days: [
    { id: 'ust1', name: 'Üst vücut: makine', sub: 'Göğüs, sırt ve omuz', fig: 'chestpress', blocks: [
      ...warmup({ ex: 'passthrough', reps: 10 }, { ex: 'birddog', reps: 10 }),
      sets('chestpress', 3, 10, 75, 'Son tekrarda 2–3 tekrarlık gücün kalmış olsun.'),
      sets('latpull', 3, 10, 75, 'Yavaş bırak, asıl iş orada.'),
      sets('shoulderpress', 2, 10, 75, 'Omzunda batma olursa ağırlığı düşür.', 0),
      sets('cablerow', 3, 12, 60, 'Kablo göbek hizasında.'),
      core({ ex: 'deadbug', reps: 12 }, { ex: 'plank', secs: 20 }),
      cardio(480, 300), cooldown('chest', 'lat')] },
    { id: 'alt1', name: 'Alt vücut: makine', sub: 'Ön ve arka bacak, kalça', fig: 'goblet', blocks: [
      ...warmup({ ex: 'airsquat', reps: 10 }, { ex: 'glutebridge', reps: 10 }),
      sets('goblet', 3, 10, 75, 'Dumbbell göğsünde dik dursun, üç saniyede in.'),
      sets('legcurl', 3, 12, 60, 'Dönüşü yavaş yap.'),
      sets('dbrdl', 3, 10, 75, 'Kilo olarak tek dumbbell ağırlığını yaz.', 0),
      sets('legext', 2, 12, 60, 'Yukarıda bir an dur.'),
      cardio(720, 420), cooldown('quad', 'hamstring')] },
    { id: 'ust2', name: 'Üst vücut: serbest', sub: 'Dumbbell, kablo ve core', fig: 'dbrow', blocks: [
      ...warmup({ ex: 'catcow', reps: 8 }, { ex: 'passthrough', reps: 10 }),
      sets('inclinepress', 3, 10, 75, 'Kilo olarak tek dumbbell ağırlığını yaz.'),
      sets('dbrow', 3, 10, 60, 'Önce sol, sonra sağ kol, ardından dinlen.'),
      { k: 'power', type: 'rounds', name: 'Arka omuz', rounds: 2, items: [{ ex: 'facepull', reps: 15 }], short: 0 },
      sets('curl', 2, 12, 45, 'Kilo olarak tek dumbbell ağırlığını yaz.', 0),
      sets('pushdown', 2, 12, 45, 'Dirsekler sabit.', 0),
      core({ ex: 'sideplank', secs: 20 }, { ex: 'birddog', reps: 10 }),
      cardio(480, 300), cooldown('chest', 'shoulder')] },
    { id: 'alt2', name: 'Alt vücut: kalça', sub: 'Tek bacak, kalça ve uzun yürüyüş', fig: 'splitsquat', blocks: [
      ...warmup({ ex: 'glutebridge', reps: 10 }, { ex: 'goodmorning', reps: 10 }),
      sets('splitsquat', 3, 8, 75, 'İlk hafta ağırlıksız yapabilirsin.'),
      sets('pullthrough', 3, 12, 60, 'Hareket kalçadan, bel sabit.'),
      sets('hipthrust', 3, 12, 60, 'Yukarıda iki saniye tut.', 0),
      cardio(900, 480), cooldown('hip9090', 'child')] },
    { id: 'ev', extra: 1, name: 'Evde bant', sub: 'Salonsuz tüm vücut', fig: 'pullapart', blocks: [
      { k: 'warm', type: 'rounds', name: 'Isınma', rounds: 1, items: [{ ex: 'catcow', reps: 8 }, { ex: 'glutebridge', reps: 10 }] },
      { k: 'power', type: 'rounds', name: 'Bant turu', rounds: 4, note: 'Şınav zorsa diz üstünde ya da elin kanepede yap.', items: [{ ex: 'bandrow', reps: 12 }, { ex: 'airsquat', reps: 12 }, { ex: 'pushup', reps: 8 }, { ex: 'pullapart', reps: 12 }, { ex: 'deadbug', reps: 10 }], short: { rounds: 2 } },
      cooldown('chest', 'child')] },
    { id: 'rest', extra: 1, name: 'Aktif dinlenme', sub: 'Tempolu yürüyüş ve hafif mobilite', fig: 'walk', blocks: [
      { k: 'warm', type: 'seq', name: 'Yürüyüş', items: [{ ex: 'walk', secs: 1800 }], short: { items: [{ ex: 'walk', secs: 900 }] } },
      { k: 'cool', type: 'rounds', name: 'Mobilite', rounds: 2, items: [{ ex: 'catcow', reps: 8 }, { ex: 'passthrough', reps: 8 }, ...stretch('hip9090', 'chest', 'child')], short: { rounds: 1 } }] }
  ]
};
if (typeof module !== 'undefined') module.exports = { PLAN };
