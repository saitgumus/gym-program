/* Hareketler ve 4 günlük program (kaynak: gym-program.md).
   tempo: bir tekrarın süresi (sn). per: animasyonun bir döngüsündeki tekrar sayısı. load: ağırlık kaydı tutulur. */
const EX = {
  airsquat: { n: 'Air squat', tr: 'Vücut ağırlığıyla çömelme', tempo: 2.4, m: 'Ön bacak, kalça', c: ['Kalçanı geriye, sandalyeye oturur gibi indir', 'Topukların yerde kalsın', 'Dizlerin ayak uçlarınla aynı yöne baksın'], x: 'Topuk kalkıyorsa ayaklarını biraz daha aç.' },
  passthrough: { n: 'Shoulder pass-through', tr: 'Sopayla omuz çevirme', tempo: 4, m: 'Omuz hareketliliği', c: ['Sopayı geniş tut, dirsekler düz', 'Başının üstünden yavaşça arkaya geçir', 'Belini çukurlaştırma'], x: 'Omzun sıkışıyorsa tutuşu daha da genişlet.' },
  glutebridge: { n: 'Glute bridge', tr: 'Kalça köprüsü', tempo: 2.6, m: 'Kalça, arka bacak', c: ['Topuklarla yeri it', 'Yukarıda kalçanı bir an sık', 'Belinle değil kalçanla kaldır'], x: 'Belinde hissediyorsan daha az yüksel.' },
  catcow: { n: 'Cat-camel', tr: 'Kedi-deve', tempo: 4, m: 'Omurga hareketliliği', c: ['Nefes verirken sırtını yuvarla', 'Nefes alırken göğsünü aç', 'Acele etme, her omuru hisset'], x: 'Boynunu zorlama, omurganla birlikte aksın.' },
  row: { n: 'Row', tr: 'Kürek makinesi', tempo: 2.4, m: 'Tüm vücut', alt: ['bike', 'run'], c: ['Sıra: bacak, gövde, kol', 'Dönüşte tersi: kol, gövde, bacak', 'Gücün çoğu bacaktan gelsin'], x: 'Kolla erken çekme; önce bacaklarını it.' },
  bike: { n: 'Assault bike', tr: 'Kollu bisiklet', tempo: 1.3, m: 'Tüm vücut', alt: ['row', 'run'], c: ['Kollarınla da it ve çek', 'Omuzların gevşek kalsın', 'Sabit bir ritim tut'], x: 'İlk saniyelerde patlama, ritmini koru.' },
  run: { n: 'Hafif koşu', tr: 'Rahat tempo', tempo: .75, m: 'Kondisyon', alt: ['row', 'bike', 'walk'], c: ['Kısa ve sık adım at', 'Omuzlarını gevşet', 'Konuşabileceğin tempoda kal'], x: 'Adımını uzatma; ayağın gövdenin altına bassın.' },
  walk: { n: 'Yürüyüş', tr: 'Tempolu yürüyüş', tempo: 1.1, m: 'Kondisyon, toparlanma', alt: ['bike'], c: ['Dik dur, kollarını salla', 'Cümle kurabileceğin tempoda yürü', 'Burnundan nefes almayı dene'], x: 'Telefona eğilme, karşıya bak.' },
  backsquat: { n: 'Back squat', tr: 'Barla çömelme', tempo: 3.6, m: 'Ön bacak, kalça, karın', load: 20, c: ['İnmeden nefes al, karnını sık', 'Göğsün yukarıda, bar ayağının ortasında', 'Topuklarla yeri iterek kalk'], x: 'Kalkarken dizlerin içe düşmesin.' },
  pullapart: { n: 'Band pull-apart', tr: 'Bant açma', tempo: 2, m: 'Arka omuz, sırt', c: ['Kollar düz, bandı göğsüne aç', 'Kürek kemiklerini birbirine yaklaştır', 'Yavaşça geri dön'], x: 'Omuzlarını kulaklarına çekme.' },
  bench: { n: 'Bench press', tr: 'Sehpada göğüs itişi', tempo: 3.4, m: 'Göğüs, arka kol', load: 20, c: ['Kürek kemiklerini sehpaya bastır', 'Barı göğsünün ortasına kontrollü indir', 'Ayakların yerde, iterken nefes ver'], x: 'Dirseklerini 90 derece açma; gövdene 45 derece tut.' },
  kbswing: { n: 'Kettlebell swing', tr: 'Kettlebell savurma', tempo: 1.9, m: 'Kalça, arka bacak', c: ['Çömelme değil: kalçadan katlan', 'Kalçanı sertçe öne vur', 'Kolların sadece ip, güç kalçada'], x: 'Belin yuvarlanıyorsa ağırlığı düşür.' },
  burpee: { n: 'Burpee', tr: 'Yere in, kalk, zıpla', tempo: 4, m: 'Tüm vücut', alt: ['walkout'], c: ['Yere kontrollü in', 'Karnını sık, belini düşürme', 'Yumuşak zıpla, nefesini tutma'], x: 'Zorlanırsan zıplama; ayaklarını adım adım götür.' },
  ringrow: { n: 'Ring row', tr: 'Halkada çekiş', tempo: 2.6, m: 'Sırt, ön kol', c: ['Vücudun tahta gibi düz', 'Halkaları göğsüne çek', 'Yukarıda bir an bekle'], x: 'Zorsa ayaklarını geri al, daha dik dur.' },
  facepull: { n: 'Banded face pull', tr: 'Bandı yüze çekiş', tempo: 2.4, m: 'Arka omuz', c: ['Bandı alnına doğru çek', 'Dirseklerin yüksekte', 'Sonda yumruklarını geriye çevir'], x: 'Geriye yaslanma; daha hafif bant al.' },
  hollow: { n: 'Hollow hold', tr: 'Çukur duruş', tempo: 4, m: 'Karın', c: ['Belini yere yapıştır', 'Kısa kısa nefes al', 'Zorlanırsan dizlerini bük'], x: 'Belin yerden kalkıyorsa bacaklarını yükselt.' },
  press: { n: 'Strict press', tr: 'Ayakta omuz itişi', tempo: 3.2, m: 'Omuz, arka kol', load: 20, c: ['Kalçanı ve karnını sık', 'Barı yüzüne yakın yukarı it', 'Tepede başını kolların arasına al'], x: 'Belini geriye bükme; ağırlığı azalt.' },
  bentrow: { n: 'Bent-over row', tr: 'Eğilerek çekiş', tempo: 2.8, m: 'Sırt, ön kol', load: 20, c: ['Sırtın düz, gövden sabit', 'Barı göbeğine çek', 'Kürek kemiklerini sık, yavaş indir'], x: 'Gövdenle sallanma.' },
  deadbug: { n: 'Dead bug', tr: 'Ters böcek', tempo: 2.6, per: 2, m: 'Derin karın', c: ['Belini yere bastır', 'Çapraz kol ve bacağı uzat', 'Uzatırken nefes ver'], x: 'Belin kalkıyorsa bacağını daha az uzat.' },
  plank: { n: 'Plank', tr: 'Dirsek üstü duruş', tempo: 4, m: 'Karın, omuz', c: ['Baştan topuğa düz çizgi', 'Kalçanı sık, belini çukurlaştırma', 'Nefesini tutma'], x: 'Kalçan düşüyorsa dizlerini yere koy.' },
  sideplankdip: { n: 'Side plank dip', tr: 'Yan plank, kalça indirme', tempo: 2.4, side: 1, m: 'Yan karın', c: ['Dirseğin omzunun altında', 'Kalçanı yavaşça indir, kaldır', 'Vücudun öne dönmesin'], x: 'Zorsa alttaki dizini yere koy.' },
  sideplank: { n: 'Side plank', tr: 'Yan plank', tempo: 4, side: 1, m: 'Yan karın', c: ['Dirseğin omzunun altında', 'Kalçanı yukarıda tut', 'Nefes almaya devam et'], x: 'Zorsa alttaki dizini yere koy.' },
  pushup: { n: 'Push-up', tr: 'Şınav', tempo: 2.4, m: 'Göğüs, arka kol, karın', c: ['Vücudun tek parça', 'Dirseklerin geriye doğru 45 derece', 'Yeri iterek kalk'], x: 'Formun bozulursa diz üstünde devam et.' },
  thruster: { n: 'Kettlebell thruster', tr: 'Çömel ve yukarı it', tempo: 3, m: 'Bacak, omuz', c: ['Derin çömel, göğsün dik', 'Kalkış hızını itişe aktar', 'Yukarıda nefes ver'], x: 'Bacak bitmeden kolla itme.' },
  lunge: { n: 'Walking lunge', tr: 'Adımlayarak hamle', tempo: 2.4, per: 2, m: 'Bacak, kalça', c: ['Uzun adım at, dik kal', 'Arka diz yere yaklaşsın', 'Ön topukla it'], x: 'Ön dizin içe kaçmasın.' },
  goodmorning: { n: 'Good morning', tr: 'Kalçadan öne eğilme', tempo: 3, m: 'Arka bacak, bel', c: ['Dizler hafif bükük', 'Kalçanı geriye it', 'Sırtın düz kalsın'], x: 'Sırtın yuvarlanmadan önce dur ve kalk.' },
  calfraise: { n: 'Calf raise', tr: 'Parmak ucuna yükselme', tempo: 1.8, m: 'Baldır', c: ['Parmak ucuna tam yüksel', 'Tepede bir an dur', 'Yavaş in'], x: 'Yaylanma, kontrollü çalış.' },
  deadlift: { n: 'Deadlift', tr: 'Yerden kaldırış', tempo: 4, m: 'Arka bacak, kalça, sırt', load: 40, c: ['Bar bacağına yakın kalsın', 'Karnını sık, sırtın düz', 'Yeri ayaklarınla it'], x: 'Bel yuvarlanıyorsa set biter; ağırlığı düşür.' },
  goblet: { n: 'Goblet squat', tr: 'Kettlebell ile çömelme', tempo: 3.2, m: 'Ön bacak, kalça', load: 12, c: ['Ağırlığı göğsüne yapıştır', 'Dirsekler dizlerin arasına insin', 'İnerken nefes al, kalkarken ver'], x: 'Öne düşüyorsan daha hafif kettlebell al.' },
  stepup: { n: 'Box step-up', tr: 'Kutuya çıkış', tempo: 2.6, m: 'Bacak, kalça', c: ['Ayağının tamamını kutuya bas', 'Üstte tam dik dur', 'Kontrollü in, bacak değiştir'], x: 'Alttaki ayakla zıplama. Bu harekette atlama yok.' },
  walkout: { n: 'Burpee walk-out', tr: 'Adımla burpee, zıplama yok', tempo: 5, m: 'Tüm vücut', c: ['Ellerini yere koy, adımla geri git', 'Plankta bir an dur', 'Adımla dön, dik kalk'], x: 'Plankta belin düşmesin.' },
  shouldertap: { n: 'Shoulder tap', tr: 'Plankta omuza dokunma', tempo: 1.6, per: 2, m: 'Karın, omuz', c: ['Ayaklarını biraz aç', 'Kalçan sağa sola sallanmasın', 'Yavaş ve kontrollü dokun'], x: 'Sallanıyorsan ayaklarını daha çok aç.' },
  pullup: { n: 'Pull-up', tr: 'Barfiks (gerekirse bantla)', tempo: 3.4, m: 'Sırt, ön kol', alt: ['ringrow'], c: ['Önce kürek kemiklerini indir', 'Çeneni barın üstüne taşı', 'Yavaşça tam uzan'], x: 'Çıkamıyorsan bant kullan ya da ring row yap.' },
  birddog: { n: 'Bird-dog', tr: 'Çapraz kol-bacak uzatma', tempo: 3, per: 2, m: 'Bel, karın, kalça', c: ['Çapraz kol ve bacağı uzat', 'Kalçan yere paralel kalsın', 'Bir an dur, yavaş dön'], x: 'Bacağını sırtından yükseğe kaldırma.' },
  quad: { n: 'Ön bacak esnetme', tr: 'Ayakta topuk kalçaya', tempo: 5, side: 1, m: 'Ön bacak', c: ['Topuğunu kalçana çek', 'Dizlerin yan yana', 'Gerekirse duvara tutun'], x: 'Belini çukurlaştırma.' },
  hamstring: { n: 'Arka bacak esnetme', tr: 'Topuk önde, kalçadan eğil', tempo: 5, side: 1, m: 'Arka bacak', c: ['Öndeki dizin düz, parmaklar yukarı', 'Sırtını düz tutarak eğil', 'Nefes verdikçe biraz daha in'], x: 'Yaylanma, sabit kal.' },
  chest: { n: 'Göğüs esnetme', tr: 'Eller arkada, göğüs açık', tempo: 5, m: 'Göğüs, ön omuz', c: ['Ellerini arkada kenetle', 'Göğsünü yukarı aç', 'Omuzlarını aşağıda tut'], x: 'Boynunu geriye atma.' },
  shoulder: { n: 'Omuz esnetme', tr: 'Kol göğsün önünde', tempo: 5, side: 1, m: 'Arka omuz', c: ['Kolunu göğsüne çek', 'Omzun kulağına çıkmasın', 'Yavaş nefes al'], x: 'Dirseğin üstüne bastırma, üst koldan çek.' },
  lat: { n: 'Lat esnetme', tr: 'Eller yukarıda, yana eğil', tempo: 5, side: 1, m: 'Kanat, yan gövde', c: ['Ellerini yukarıda birleştir', 'Yana uzan, öne düşme', 'Kaburgalarının arasına nefes al'], x: 'Kalçanı sabit tut.' },
  hip9090: { n: '90/90 kalça esnetme', tr: 'İki diz de 90 derece', tempo: 5, side: 1, m: 'Kalça', c: ['Ön ve arka diz 90 derece', 'Göğsünü öndeki bacağa götür', 'Sırtın uzun kalsın'], x: 'Dizin ağrıyorsa açıyı küçült.' },
  child: { n: 'Child pose', tr: 'Çocuk duruşu', tempo: 6, m: 'Bel, sırt, kalça', c: ['Kalçanı topuklarına bırak', 'Kollarını öne uzat', 'Sırtına doğru nefes al'], x: 'Dizin rahatsızsa araya havlu koy.' },
  breath: { n: 'Diyafram nefesi', tr: '4 al, 2 tut, 6 ver', tempo: 12, m: 'Toparlanma', c: ['Burnundan al, karnın şişsin', 'Kısa bir an tut', 'Ağzından yavaşça ver'], x: 'Göğsün değil karnın hareket etsin.' }
};

/* Blok tipleri: seq (sırayla), rounds (turlar), sets (ağırlık), emom, interval, amrap, fortime.
   short: "Kısa" sürümde değişen alanlar; short: 0 ise blok atlanır. */
const st = (...ids) => ids.map(ex => ({ ex, secs: 25 }));
const PROGRAM = [
  { id: 'd1', name: 'Full body güç', sub: 'Squat, bench ve 12 dakikalık EMOM', fig: 'backsquat', blocks: [
    { k: 'warm', type: 'seq', name: 'Isınma', items: [{ ex: 'row', secs: 300 }], short: { items: [{ ex: 'row', secs: 150 }] } },
    { k: 'warm', type: 'rounds', name: 'Isınma turları', rounds: 3, items: [{ ex: 'airsquat', reps: 10 }, { ex: 'passthrough', reps: 10 }, { ex: 'glutebridge', reps: 10 }, { ex: 'catcow', reps: 10 }], short: { rounds: 1 } },
    { k: 'power', type: 'sets', name: 'Back squat', ex: 'backsquat', sets: 4, reps: 6, rest: 75, between: { ex: 'pullapart', reps: 12 }, note: 'İlk set hafif. 3. ve 4. set orta-sert (RPE 7).', short: { sets: 2, between: null } },
    { k: 'power', type: 'sets', name: 'Bench press', ex: 'bench', sets: 4, reps: 6, rest: 90, note: 'Son iki tekrarda formun bozulmasın.', short: { sets: 2 } },
    { k: 'metcon', type: 'emom', name: 'EMOM 12', rounds: 4, items: [{ ex: 'row', cal: 12 }, { ex: 'kbswing', reps: 12 }, { ex: 'burpee', reps: 10 }], short: { rounds: 2, name: 'EMOM 6' } },
    { k: 'cool', type: 'seq', name: 'Soğuma', items: [{ ex: 'walk', secs: 120 }, ...st('quad', 'hamstring', 'chest', 'shoulder')], short: { items: st('quad', 'hamstring', 'chest') } }] },
  { id: 'd2', name: 'Üst vücut ve core', sub: 'Press, row ve 12 dakikalık AMRAP', fig: 'press', blocks: [
    { k: 'warm', type: 'seq', name: 'Isınma', items: [{ ex: 'walk', secs: 300 }], short: { items: [{ ex: 'walk', secs: 150 }] } },
    { k: 'warm', type: 'rounds', name: 'Isınma turları', rounds: 3, items: [{ ex: 'ringrow', reps: 10 }, { ex: 'facepull', reps: 10 }, { ex: 'hollow', secs: 10 }], short: { rounds: 1 } },
    { k: 'power', type: 'sets', name: 'Strict press', ex: 'press', sets: 4, reps: 6, rest: 90, note: 'Bar ya da dumbbell. Karnın sıkı.', short: { sets: 2 } },
    { k: 'power', type: 'sets', name: 'Bent-over row', ex: 'bentrow', sets: 4, reps: 8, rest: 90, note: 'Gövden sabit kalsın.', short: { sets: 2 } },
    { k: 'core', type: 'rounds', name: 'Core', rounds: 3, items: [{ ex: 'deadbug', reps: 12 }, { ex: 'plank', secs: 20 }, { ex: 'sideplankdip', reps: 6 }], short: { rounds: 1 } },
    { k: 'metcon', type: 'amrap', name: 'Upper & Engine', secs: 720, items: [{ ex: 'pushup', reps: 8 }, { ex: 'thruster', reps: 10 }, { ex: 'bike', cal: 12 }], short: { secs: 360 } },
    { k: 'cool', type: 'seq', name: 'Soğuma', items: st('chest', 'shoulder', 'lat') }] },
  { id: 'd3', name: 'Alt vücut ve kondisyon', sub: 'Deadlift, goblet squat ve Leg Burner', fig: 'deadlift', blocks: [
    { k: 'warm', type: 'seq', name: 'Isınma', items: [{ ex: 'run', secs: 300 }], short: { items: [{ ex: 'run', secs: 150 }] } },
    { k: 'warm', type: 'rounds', name: 'Isınma turları', rounds: 3, items: [{ ex: 'lunge', reps: 10 }, { ex: 'goodmorning', reps: 10 }, { ex: 'calfraise', reps: 10 }], short: { rounds: 1 } },
    { k: 'power', type: 'sets', name: 'Deadlift', ex: 'deadlift', sets: 4, reps: 5, rest: 105, note: 'Önce form: orta ağırlık, bel yuvarlanmaz.', short: { sets: 3 } },
    { k: 'power', type: 'sets', name: 'Goblet squat', ex: 'goblet', sets: 3, reps: 10, rest: 75, note: 'Nefesine dikkat et.', short: 0 },
    { k: 'metcon', type: 'interval', name: 'Leg Burner', rounds: 5, on: 30, off: 30, items: [{ ex: 'stepup' }, { ex: 'kbswing' }, { ex: 'airsquat' }], short: { rounds: 2 } },
    { k: 'cool', type: 'seq', name: 'Soğuma', items: st('hamstring', 'hip9090', 'child') }] },
  { id: 'd4', name: 'Metcon günü', sub: '10 dakikalık EMOM ve chipper', fig: 'kbswing', blocks: [
    { k: 'warm', type: 'seq', name: 'Isınma', items: [{ ex: 'bike', secs: 300 }], short: { items: [{ ex: 'bike', secs: 150 }] } },
    { k: 'warm', type: 'rounds', name: 'Isınma turları', rounds: 3, items: [{ ex: 'walkout', reps: 8 }, { ex: 'ringrow', reps: 10 }, { ex: 'shouldertap', reps: 10 }], short: { rounds: 1 } },
    { k: 'metcon', type: 'emom', name: 'EMOM 10', rounds: 5, items: [{ ex: 'burpee', reps: 10 }, { ex: 'row', cal: 14 }], short: { rounds: 3, name: 'EMOM 6' } },
    { k: 'metcon', type: 'fortime', name: 'Chipper', note: 'Hedef 12–18 dakika. Gerektiğinde dur, formu bozma.', items: [{ ex: 'kbswing', reps: 40 }, { ex: 'stepup', reps: 30 }, { ex: 'pushup', reps: 20 }, { ex: 'pullup', reps: 10 }], short: { name: 'Yarım chipper', note: 'Yarı tekrar, aynı kalite.', items: [{ ex: 'kbswing', reps: 20 }, { ex: 'stepup', reps: 16 }, { ex: 'pushup', reps: 10 }, { ex: 'pullup', reps: 5 }] } },
    { k: 'core', type: 'rounds', name: 'Core', rounds: 3, items: [{ ex: 'plank', secs: 20 }, { ex: 'birddog', reps: 10 }, { ex: 'sideplank', secs: 20 }], short: { rounds: 1 } },
    { k: 'cool', type: 'seq', name: 'Soğuma', items: [{ ex: 'breath', secs: 216 }], short: { items: [{ ex: 'breath', secs: 96 }] } }] },
  { id: 'rest', extra: 1, name: 'Aktif dinlenme', sub: 'Tempolu yürüyüş ve hafif mobilite', fig: 'walk', blocks: [
    { k: 'warm', type: 'seq', name: 'Yürüyüş', items: [{ ex: 'walk', secs: 1800 }], short: { items: [{ ex: 'walk', secs: 900 }] } },
    { k: 'cool', type: 'rounds', name: 'Mobilite', rounds: 2, items: [{ ex: 'catcow', reps: 8 }, { ex: 'passthrough', reps: 8 }, ...st('hip9090', 'chest', 'child')], short: { rounds: 1 } }] }
];

const LEAD = 5, blocksOf = (day, short) => day.blocks.map(b => short && 'short' in b ? (b.short ? { ...b, ...b.short } : null) : b).filter(Boolean);

/** Günü oynatıcının sırayla yürüteceği adımlara açar. */
function buildSteps(day, short) {
  const out = [], bl = blocksOf(day, short);
  bl.forEach((b, bi) => {
    const add = o => out.push({ bi, k: b.k, block: b.name, ...o });
    // tek taraflı hareketler iki adıma açılır
    const sides = it => EX[it.ex].side ? ['sol', 'sağ'].map(side => ({ ...it, side })) : [it];
    if (bi) add({ type: 'intro', b });
    if (b.type === 'seq' || b.type === 'rounds') for (let r = 1; r <= (b.rounds || 1); r++) for (const it of b.items.flatMap(sides)) add({ type: 'work', ...it, lead: LEAD, tag: b.rounds > 1 ? `Tur ${r}/${b.rounds}` : '' });
    if (b.type === 'sets') for (let s = 1; s <= b.sets; s++) {
      add({ type: 'work', ex: b.ex, reps: b.reps, set: s, sets: b.sets, lead: LEAD, tag: `Set ${s}/${b.sets}` });
      if (b.between && s < b.sets) add({ type: 'work', ...b.between, lead: LEAD, tag: 'Set arası' });
      add({ type: 'rest', secs: s < b.sets ? b.rest : 45, log: { ex: b.ex, set: s }, tag: `Set ${s}/${b.sets} bitti` });
    }
    if (b.type === 'emom') for (let r = 1; r <= b.rounds; r++) b.items.forEach((it, j) => add({ type: 'emom', ...it, secs: 60, lead: r === 1 && !j ? 8 : 0, tag: `Dakika ${(r - 1) * b.items.length + j + 1}/${b.rounds * b.items.length}` }));
    if (b.type === 'interval') for (let r = 1; r <= b.rounds; r++) b.items.forEach((it, j) => {
      add({ type: 'work', ...it, secs: b.on, lead: r === 1 && !j ? 8 : 0, tag: `Tur ${r}/${b.rounds}` });
      if (r < b.rounds || j < b.items.length - 1) add({ type: 'rest', secs: b.off, tag: `Tur ${r}/${b.rounds}` });
    });
    if (b.type === 'amrap') add({ type: 'amrap', secs: b.secs, items: b.items, lead: 8 });
    if (b.type === 'fortime') b.items.forEach((it, j) => add({ type: 'work', ...it, watch: 1, lead: j ? 3 : 8, last: j === b.items.length - 1, tag: `${j + 1}/${b.items.length}` }));
  });
  return out;
}
const estimate = (day, short) => Math.round(buildSteps(day, short).reduce((t, s) => t + (s.lead || 0) + (s.type === 'intro' ? 20 : s.secs || (s.reps ? s.reps * EX[s.ex].tempo : 45)), 0) / 60);
if (typeof module !== 'undefined') module.exports = { EX, PROGRAM, buildSteps, estimate };
