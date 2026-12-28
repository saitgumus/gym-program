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
const PLAN = {
  id: 'crossfit-1',
  rev: '2026-12-28',
  name: 'CrossFit yağ yakma',
  note: '',
  when: 'Pazartesi, Çarşamba, Cuma, Cumartesi',
  days: [
    { id: 'd1', name: 'Full body güç', sub: 'Squat, bench ve 12 dakikalık EMOM', fig: 'backsquat', blocks: [
      { k: 'warm', type: 'seq', name: 'Isınma', items: [{ ex: 'row', secs: 300 }], short: { items: [{ ex: 'row', secs: 150 }] } },
      { k: 'warm', type: 'rounds', name: 'Isınma turları', rounds: 3, items: [{ ex: 'airsquat', reps: 10 }, { ex: 'passthrough', reps: 10 }, { ex: 'glutebridge', reps: 10 }, { ex: 'catcow', reps: 10 }], short: { rounds: 1 } },
      { k: 'power', type: 'sets', name: 'Back squat', ex: 'backsquat', sets: 4, reps: 6, rest: 75, between: { ex: 'pullapart', reps: 12 }, note: 'İlk set hafif. 3. ve 4. set orta-sert (RPE 7).', short: { sets: 2, between: null } },
      { k: 'power', type: 'sets', name: 'Bench press', ex: 'bench', sets: 4, reps: 6, rest: 90, note: 'Son iki tekrarda formun bozulmasın.', short: { sets: 2 } },
      { k: 'metcon', type: 'emom', name: 'EMOM 12', rounds: 4, items: [{ ex: 'row', cal: 12 }, { ex: 'kbswing', reps: 12 }, { ex: 'burpee', reps: 10 }], short: { rounds: 2, name: 'EMOM 6' } },
      { k: 'cool', type: 'seq', name: 'Soğuma', items: [{ ex: 'walk', secs: 120 }, ...stretch('quad', 'hamstring', 'chest', 'shoulder')], short: { items: stretch('quad', 'hamstring', 'chest') } }] },
    { id: 'd2', name: 'Üst vücut ve core', sub: 'Press, row ve 12 dakikalık AMRAP', fig: 'press', blocks: [
      { k: 'warm', type: 'seq', name: 'Isınma', items: [{ ex: 'walk', secs: 300 }], short: { items: [{ ex: 'walk', secs: 150 }] } },
      { k: 'warm', type: 'rounds', name: 'Isınma turları', rounds: 3, items: [{ ex: 'ringrow', reps: 10 }, { ex: 'facepull', reps: 10 }, { ex: 'hollow', secs: 10 }], short: { rounds: 1 } },
      { k: 'power', type: 'sets', name: 'Strict press', ex: 'press', sets: 4, reps: 6, rest: 90, note: 'Bar ya da dumbbell. Karnın sıkı.', short: { sets: 2 } },
      { k: 'power', type: 'sets', name: 'Bent-over row', ex: 'bentrow', sets: 4, reps: 8, rest: 90, note: 'Gövden sabit kalsın.', short: { sets: 2 } },
      { k: 'core', type: 'rounds', name: 'Core', rounds: 3, items: [{ ex: 'deadbug', reps: 12 }, { ex: 'plank', secs: 20 }, { ex: 'sideplankdip', reps: 6 }], short: { rounds: 1 } },
      { k: 'metcon', type: 'amrap', name: 'Upper & Engine', secs: 720, items: [{ ex: 'pushup', reps: 8 }, { ex: 'thruster', reps: 10 }, { ex: 'bike', cal: 12 }], short: { secs: 360 } },
      { k: 'cool', type: 'seq', name: 'Soğuma', items: stretch('chest', 'shoulder', 'lat') }] },
    { id: 'd3', name: 'Alt vücut ve kondisyon', sub: 'Deadlift, goblet squat ve Leg Burner', fig: 'deadlift', blocks: [
      { k: 'warm', type: 'seq', name: 'Isınma', items: [{ ex: 'run', secs: 300 }], short: { items: [{ ex: 'run', secs: 150 }] } },
      { k: 'warm', type: 'rounds', name: 'Isınma turları', rounds: 3, items: [{ ex: 'lunge', reps: 10 }, { ex: 'goodmorning', reps: 10 }, { ex: 'calfraise', reps: 10 }], short: { rounds: 1 } },
      { k: 'power', type: 'sets', name: 'Deadlift', ex: 'deadlift', sets: 4, reps: 5, rest: 105, note: 'Önce form: orta ağırlık, bel yuvarlanmaz.', short: { sets: 3 } },
      { k: 'power', type: 'sets', name: 'Goblet squat', ex: 'goblet', sets: 3, reps: 10, rest: 75, note: 'Nefesine dikkat et.', short: 0 },
      { k: 'metcon', type: 'interval', name: 'Leg Burner', rounds: 5, on: 30, off: 30, items: [{ ex: 'stepup' }, { ex: 'kbswing' }, { ex: 'airsquat' }], short: { rounds: 2 } },
      { k: 'cool', type: 'seq', name: 'Soğuma', items: stretch('hamstring', 'hip9090', 'child') }] },
    { id: 'd4', name: 'Metcon günü', sub: '10 dakikalık EMOM ve chipper', fig: 'kbswing', blocks: [
      { k: 'warm', type: 'seq', name: 'Isınma', items: [{ ex: 'bike', secs: 300 }], short: { items: [{ ex: 'bike', secs: 150 }] } },
      { k: 'warm', type: 'rounds', name: 'Isınma turları', rounds: 3, items: [{ ex: 'walkout', reps: 8 }, { ex: 'ringrow', reps: 10 }, { ex: 'shouldertap', reps: 10 }], short: { rounds: 1 } },
      { k: 'metcon', type: 'emom', name: 'EMOM 10', rounds: 5, items: [{ ex: 'burpee', reps: 10 }, { ex: 'row', cal: 14 }], short: { rounds: 3, name: 'EMOM 6' } },
      { k: 'metcon', type: 'fortime', name: 'Chipper', note: 'Hedef 12–18 dakika. Gerektiğinde dur, formu bozma.', items: [{ ex: 'kbswing', reps: 40 }, { ex: 'stepup', reps: 30 }, { ex: 'pushup', reps: 20 }, { ex: 'pullup', reps: 10 }], short: { name: 'Yarım chipper', note: 'Yarı tekrar, aynı kalite.', items: [{ ex: 'kbswing', reps: 20 }, { ex: 'stepup', reps: 16 }, { ex: 'pushup', reps: 10 }, { ex: 'pullup', reps: 5 }] } },
      { k: 'core', type: 'rounds', name: 'Core', rounds: 3, items: [{ ex: 'plank', secs: 20 }, { ex: 'birddog', reps: 10 }, { ex: 'sideplank', secs: 20 }], short: { rounds: 1 } },
      { k: 'cool', type: 'seq', name: 'Soğuma', items: [{ ex: 'breath', secs: 216 }], short: { items: [{ ex: 'breath', secs: 96 }] } }] },
    { id: 'rest', extra: 1, name: 'Aktif dinlenme', sub: 'Tempolu yürüyüş ve hafif mobilite', fig: 'walk', blocks: [
      { k: 'warm', type: 'seq', name: 'Yürüyüş', items: [{ ex: 'walk', secs: 1800 }], short: { items: [{ ex: 'walk', secs: 900 }] } },
      { k: 'cool', type: 'rounds', name: 'Mobilite', rounds: 2, items: [{ ex: 'catcow', reps: 8 }, { ex: 'passthrough', reps: 8 }, ...stretch('hip9090', 'chest', 'child')], short: { rounds: 1 } }] }
    ]
};
if (typeof module !== 'undefined') module.exports = { PLAN };
