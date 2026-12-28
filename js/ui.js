(() => {
  'use strict';
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const clock = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const num = v => Number(v).toLocaleString('tr-TR', { maximumFractionDigits: 1 });
  // skor yalnızca aynı içerikteki blokla kıyaslanır
  const blockSig = b => digest([b.type, b.secs, b.items]), same = (r, name, sig) => r.name === name && (!r.sig || r.sig === sig);
  const half = v => Math.round(v * 2) / 2;

  /* ---------- Kayıt (yalnızca bu cihazda) ---------- */
  const KEY = 'antrenman-esim', blank = () => ({ sessions: [], weights: [], active: null, seen: '', goal: null, food: {}, backup: 0, set: { voice: 'koc', count: 'auto', short: false, swap: {}, speed: {} } });
  const day = id => PROGRAM.find(d => d.id === id);
  const sigOf = (id, short) => digest(blocksOf(day(id), short));
  let db = blank();
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, fin = v => Number.isFinite(+v) ? +v : 0;
  const FOOD = Object.fromEntries(FOODS.flatMap(g => g.items).map(x => [x.id, x]));
  // ilk beslenme sürümü öğün kartı kaydediyordu; ekranda aynı toplamı versin diye çevrilir
  const CARDS = { yumurta: ['Yumurta ve peynir', 480, 32], yulaf: ['Yoğurtlu yulaf', 435, 28], lor: ['Lorlu omlet', 410, 35], tavuk: ['Izgara tavuk', 505, 54], ton: ['Ton balıklı nohut salatası', 480, 46], kofte: ['Çorba ve köfte', 570, 41], yogurt: ['Yoğurt ve meyve', 200, 20], lorelma: ['Lor ve elma', 190, 14], kefir: ['Kefir ve badem', 210, 10], sote: ['Tavuk sote', 460, 52], balik: ['Fırında balık', 485, 39], fasulye: ['Kuru fasulye ve tavuk', 475, 46] };
  function cleanFood(v) {
    const old = Object.values(obj(v.m)).filter(c => Object.hasOwn(CARDS, c)).map(c => ({ n: CARDS[c][0], kcal: CARDS[c][1], p: CARDS[c][2], q: 1 }));
    const list = [...(Array.isArray(v.items) ? v.items : []), ...old, ...(Array.isArray(v.extra) ? v.extra : [])];
    return { items: list.filter(Boolean).map(x => ({ id: Object.hasOwn(FOOD, x.id) ? x.id : '', n: String(x.n), kcal: fin(x.kcal), p: fin(x.p), q: fin(x.q) || 1 })), menu: Object.fromEntries(Object.entries(obj(v.menu)).filter(([k, d]) => SLOTS[k] && MENU[d])), alt: fin(v.alt), t: fin(v.t), water: fin(v.water), steps: !!v.steps };
  }
  // ilk sürüm kayda gün adını yazmıyordu
  const OLD = { d1: 'Full body güç', d2: 'Üst vücut ve core', d3: 'Alt vücut ve kondisyon', d4: 'Metcon günü' };
  function clean(raw) { // içe aktarılan dosya dahil her veriyi beklenen biçime indirir
    const o = blank(), r = obj(raw), s = obj(r.set);
    o.sessions = (Array.isArray(r.sessions) ? r.sessions : []).filter(x => x && !isNaN(new Date(x.at)) && x.day).map(x => ({
      // ad kayıtta durur: gün programdan çıksa da geçmiş okunur
      at: +new Date(x.at), day: String(x.day), plan: String(x.plan || 'crossfit-1'), name: String(x.name || day(x.day)?.name || OLD[x.day] || 'Antrenman'), extra: !!(x.extra ?? day(x.day)?.extra), short: !!x.short, secs: fin(x.secs), done: !!x.done, results: (Array.isArray(x.results) ? x.results : []).filter(q => q && q.name).map(q => ({ name: String(q.name), v: fin(q.v), kind: q.kind === 'time' ? 'time' : 'rounds', text: String(q.text), sig: q.sig ? String(q.sig) : '' })),
      feel: Object.fromEntries(Object.entries(obj(x.feel)).filter(([k, v]) => EX[k] && FEEL[v])),
      log: Object.fromEntries(Object.entries(obj(x.log)).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, v.filter(Boolean).map(q => ({ w: fin(q.w), r: fin(q.r) }))]))
    })).sort((a, b) => a.at - b.at);
    o.weights = (Array.isArray(r.weights) ? r.weights : []).filter(x => x && fin(x.kg) > 0 && !isNaN(new Date(x.at))).map(x => ({ at: +new Date(x.at), kg: fin(x.kg), ...(fin(x.waist) > 0 ? { waist: fin(x.waist) } : {}) })).sort((a, b) => a.at - b.at);
    if (['koc', 'bip', 'sessiz'].includes(s.voice)) o.set.voice = s.voice;
    if (s.count === 'tap') o.set.count = 'tap';
    o.set.short = !!s.short;
    for (const [k, v] of Object.entries(obj(s.swap))) if (EX[k]?.alt?.includes(v)) o.set.swap[k] = v;
    for (const [k, v] of Object.entries(obj(s.speed))) if (EX[k] && v >= .5 && v <= 2) o.set.speed[k] = +v;
    o.seen = String(r.seen || ''); o.backup = fin(r.backup);
    const g = r.goal; if (g && fin(g.kg) > 0 && fin(g.h) > 0 && fin(g.born) > 0 && /^\d{4}-\d\d-\d\d$/.test(g.date) && fin(g.start?.kg) > 0 && fin(g.start?.at) > 0) o.goal = { kg: fin(g.kg), date: g.date, h: fin(g.h), born: fin(g.born), sex: g.sex === 'k' ? 'k' : 'e', start: { kg: fin(g.start.kg), at: fin(g.start.at) } };
    for (const [k, v] of Object.entries(obj(r.food))) if (/^\d{4}-\d\d-\d\d$/.test(k)) o.food[k] = cleanFood(obj(v));
    const a = r.active; if (a && PROGRAM.some(d => d.id === a.day) && fin(a.i) >= 0 && (!a.sig || a.sig === sigOf(a.day, a.short))) o.active = { ...a, log: obj(a.log), feel: obj(a.feel), results: Array.isArray(a.results) ? a.results : [] };
    // program değişmişse kaldığı adım tutmaz; girilen ağırlıklar yarım kayıt olarak saklanır
    else if (a && Object.keys(obj(a.log)).length) o.sessions = clean({ sessions: [...o.sessions, { ...a, at: fin(a.at) || Date.now(), secs: fin(a.total) / 1000, done: false }] }).sessions;
    return o;
  }
  const FEEL = { kolay: 'Kolaydı', tam: 'Tam', zor: 'Zordu' };
  try { db = clean(JSON.parse(localStorage.getItem(KEY))); } catch { /* ilk açılış */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* depolama kapalı */ } };

  const swap = id => db.set.swap[id] || id;
  const main = PROGRAM.filter(d => !d.extra);
  function nextDay() { const l = [...db.sessions].reverse().find(s => !s.extra && s.plan === PLAN.id); return l ? main[(main.findIndex(d => d.id === l.day) + 1) % main.length] : main[0]; }
  const monday = (d = new Date()) => { const m = new Date(d); m.setHours(0, 0, 0, 0); m.setDate(m.getDate() - (m.getDay() + 6) % 7); return m; };
  const lastLog = ex => { const s = [...db.sessions].reverse().find(x => x.log[ex]?.some(q => q.w > 0)); return s && { top: Math.max(...s.log[ex].map(q => q.w)), feel: s.feel[ex], sets: s.log[ex], at: s.at }; };
  const stepOf = ex => EX[ex].step || 2.5;
  const inPlan = new Set(PROGRAM.flatMap(d => d.blocks.flatMap(b => [b.ex, b.between?.ex, ...(b.items || []).map(i => i.ex)])).filter(Boolean));
  function advice(ex) { // geçen seferin hissine göre bugünün hedefi
    const l = lastLog(ex);
    if (!l) return { w: EX[ex].load, why: 'İlk sefer: hafif başla. Set bitince 2–3 tekrar daha yapabilecek gibi hissetmelisin, kiloyu ona göre ayarla.' };
    if (l.feel === 'kolay' && l.top + stepOf(ex) > EX[ex].max) return { w: l.top, why: `${num(l.top)} kg kolay geldi ve salonda daha ağırı yok. 2 tekrar fazla yap ya da inişi 4 saniyeye uzat.` };
    if (l.feel === 'kolay') return { w: l.top + stepOf(ex), why: `Geçen sefer ${num(l.top)} kg kolay geldi, bugün biraz artıralım.` };
    if (l.feel === 'zor') return { w: l.top, why: `Geçen sefer ${num(l.top)} kg zordu. Aynı ağırlıkta kal, formu temizle.` };
    return { w: l.top, why: `Geçen sefer en yüksek ${num(l.top)} kg kaldırdın. Bugün de oradan devam.` };
  }

  /* ---------- Hedef ve beslenme ---------- */
  const DAY = 864e5, r50 = v => Math.round(v / 50) * 50;
  const key = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  function trend() { // son ölçümden geriye 7 günün ortalaması; günlük su oynamasını yumuşatır
    const l = db.weights.at(-1); if (!l) return null;
    const w = db.weights.filter(x => l.at - x.at < 7 * DAY); return w.reduce((t, x) => t + x.kg, 0) / w.length;
  }
  /** Günlük kalori, protein ve adım hedefi. Mifflin-St Jeor × 1,4; 7700 kcal ≈ 1 kg.
      Kalori, bazal metabolizmanın %95'inin altına inmez; açığın kalanı adımla kapanır. */
  function budget() {
    const g = db.goal; if (!g) return null;
    const kg = trend() ?? g.start.kg, days = Math.max(0, Math.round((fromKey(g.date) - fromKey(key())) / DAY)), left = Math.max(0, kg - g.kg);
    const bmr = 10 * kg + 6.25 * g.h - 5 * (new Date().getFullYear() - g.born) + (g.sex === 'k' ? -161 : 5), burn = bmr * 1.4;
    const need = left < .3 ? 0 : days ? Math.min(left * 7700 / days, kg * .01 * 1100) : kg * .005 * 1100; // en fazla haftada vücut ağırlığının %1'i
    const kcal = r50(Math.max(burn - need, bmr * .95, g.sex === 'k' ? 1300 : 1600)), gap = Math.max(0, need - (burn - kcal));
    const steps = Math.min(11000, Math.round((7000 + gap / (kg * .00045)) / 500) * 500), extra = (steps - 7000) * kg * .00045;
    const eta = kg - (left < .3 ? 0 : Math.min(left, (burn - kcal + extra) * days / 7700));
    return { kg, days, left, kcal, p: Math.round(g.kg * 1.6 / 5) * 5, steps, water: Math.round(kg * .025 / .25), eta, pace: days ? left / days * 7 : 0 };
  }
  function status(b) {
    const g = db.goal, end = fromKey(g.date), l = db.weights.at(-1), since = Date.now() - g.start.at;
    if (b.left < .3) return 'Hedefine ulaştın. Şimdi iş bu kiloyu korumak.';
    if (!b.days) return 'Hedef tarihin geldi. İlerleme sayfasından yeni bir tarih seç.';
    if (!l || Date.now() - l.at > 8 * DAY) return 'Bir haftadır tartılmadın. Sabah aç karnına tartıl.';
    if (since < 10 * DAY) return `Haftada ${num(b.pace)} kg gerekiyor. İlk hafta su da gider, sayı aldatmasın.`;
    const rate = (g.start.kg - b.kg) / since * 7 * DAY, off = b.kg - (g.start.kg - (g.start.kg - g.kg) * Math.min(1, since / (end - g.start.at)));
    if (rate > b.kg * .012) return `Haftada ${num(rate)} kg veriyorsun, bu fazla hızlı. Kasın gitmesin: günde 200 kcal ekle.`;
    if (off > .5) return `Planın ${num(off)} kg gerisindesin. Porsiyonları tart, adımı tamamla.`;
    return off < -.5 ? `Planın ${num(-off)} kg önündesin.` : 'Tam plandasın, aynen devam.';
  }
  let foodDay = null; // beslenmede açık olan gün; null = bugün
  const curDay = () => foodDay || key();
  /** Açık günün kaydı. t: o günkü kalori hedefi; hedef sonradan değişse de geçmiş aynı kalır. */
  const food = () => { const f = db.food[curDay()] ||= cleanFood({}), b = budget(); if (b && (!foodDay || !f.t)) f.t = b.kcal; return f; };
  const target = k => (k !== key() && db.food[k]?.t) || budget()?.kcal || 0;
  /** q porsiyon ekler (eksi ise çıkarır); aynı yemek tek satırda toplanır. */
  function eat(x, q) {
    const f = food(), old = f.items.find(i => i.id && i.id === x.id);
    if (old) old.q += q; else if (q > 0) f.items.push({ id: x.id, n: x.n, kcal: x.kcal, p: x.p, q });
    f.items = f.items.filter(i => i.q > 0);
  }
  const menuDay = f => (fromKey(curDay()).getDay() + (f?.alt || 0)) % 7;
  function eaten(f = db.food[curDay()]) {
    const sum = k => Math.round((f?.items || []).reduce((t, x) => t + x[k] * x.q, 0));
    return { kcal: sum('kcal'), p: sum('p') };
  }
  /** Bir günün özeti: beslenme + antrenman. full: ortalamaya girecek kadar kayıt var mı. */
  function dayInfo(k) {
    const f = db.food[k], e = eaten(f || cleanFood({})), t = target(k), ses = db.sessions.filter(x => key(new Date(x.at)) === k), any = !!f && (f.items.length > 0 || f.water > 0 || f.steps);
    const full = !!f?.items.length && e.kcal >= (t || 1600) * .5;
    return { k, f, e, t, ses, any, full, ok: full && t > 0 && e.kcal >= t * .8 && e.kcal <= t * 1.05, state: !f?.items.length ? '' : !full ? 'Eksik kayıt' : !t ? '' : e.kcal > t * 1.05 ? 'Hedefin üstünde' : e.kcal < t * .8 ? 'Az yemişsin' : 'Hedefte' };
  }
  const ago = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return key(d); };
  function firstDay() { const all = [...db.sessions.map(x => key(new Date(x.at))), ...db.weights.map(x => key(new Date(x.at))), ...Object.keys(db.food)].filter(k => k <= key()).sort(); return all[0]; }
  const dayName = k => k === key() ? 'Bugün' : k === ago(1) ? 'Dün' : new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }).format(fromKey(k));
  function days(n) { const first = firstDay(), out = []; if (first) for (let i = 0; i < n && ago(i) >= first; i++) out.push(dayInfo(ago(i))); return out; }
  function daySummary(d) {
    const bits = [d.f?.items.length ? `${num(d.e.kcal)} kcal, ${num(d.e.p)} g protein` : '', d.f?.water ? `${d.f.water} bardak su` : '', d.f?.steps ? 'adım tamam' : '', ...d.ses.map(x => esc(x.name))].filter(Boolean);
    return bits.join(', ') || 'Kayıt yok';
  }
  function historySheet(k) {
    const d = dayInfo(k), w = db.weights.find(x => key(new Date(x.at)) === k);
    open(`${closeBtn}<div class="pad"><h2>${dayName(k)}</h2><p class="how">${d.state && k !== key() ? d.state + '. ' : ''}${d.f?.items.length ? `${num(d.e.kcal)}${d.t ? ` / ${num(d.t)}` : ''} kcal, ${num(d.e.p)} g protein.` : ''}</p>
      <h3>Yediklerin</h3>${d.f?.items.length ? `<ul class="rows">${d.f.items.map(x => `<li><div><span>${esc(x.n)}<small>${num(x.q)} porsiyon</small></span><b>${num(x.kcal * x.q)} kcal</b></div></li>`).join('')}</ul>` : '<p class="how">Yemek kaydı yok.</p>'}
      ${d.any ? `<p class="how">Su ${d.f.water} bardak, adım ${d.f.steps ? 'tamam' : 'işaretlenmedi'}.</p>` : ''}<button class="btn ghost" data-edit="${k}">${d.f?.items.length ? 'Yemekleri düzenle' : 'Yemek ekle'}</button>
      ${w ? `<h3>Tartı</h3><p>${num(w.kg)} kg${w.waist ? `, bel ${num(w.waist)} cm` : ''}</p>` : ''}
      ${d.ses.map(x => `<h3>${esc(x.name)}${x.short ? ' (kısa)' : ''}</h3><p class="how">${Math.max(1, Math.round(x.secs / 60))} dakika${x.done ? '' : ', yarım kaldı'}${x.results.map(q => `, ${esc(q.name)}: ${esc(q.text)}`).join('')}</p><ul class="rows">${Object.entries(x.log).filter(([id]) => EX[id]).map(([id, l]) => `<li><div><span>${EX[id].n}<small>${l.map(q => `${num(q.w)} kg × ${q.r}`).join(', ')}</small></span>${x.feel[id] ? `<b>${FEEL[x.feel[id]]}</b>` : ''}</div></li>`).join('')}</ul><button class="btn ghost" data-del="${x.at}">Bu antrenmanı sil</button>`).join('')}</div>`, 'day');
  }
  const backupDue = () => { const f = firstDay(); return !!f && Date.now() - fromKey(f) > 7 * DAY && Date.now() - db.backup > 7 * DAY; };
  async function backup() {
    const now = Date.now(), file = new File([JSON.stringify({ ...db, backup: now }, null, 1)], `antrenman-yedek-${key()}.json`, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) { // iPhone: "Dosyalara Kaydet"
      try { await navigator.share({ files: [file] }); } catch (err) { if (err.name === 'AbortError') return; link(file); }
    } else link(file);
    db.backup = now; save(); if (!P && !sheet.open) show(tab, true);
  }
  function link(file) { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  let ateT; function ate(msg) { // kısa bilgi; sayfanın üstüne çıkmadan kalanı söyler
    const t = target(curDay()), left = t - eaten().kcal, el = $('#snack'); el.textContent = msg + (t ? `. ${left >= 0 ? 'Kalan' : 'Aşılan'} ${num(Math.abs(left))} kcal` : ''); el.hidden = false;
    clearTimeout(ateT); ateT = setTimeout(() => { el.hidden = true; }, 2500);
  }
  function goalSheet() {
    const g = db.goal, l = db.weights.at(-1), f = (id, label, v, attr = 'inputmode="decimal"') => `<label for="g-${id}">${label}<input id="g-${id}" ${attr} autocomplete="off" value="${esc(v ?? '')}"></label>`;
    open(`${closeBtn}<div class="pad"><h2>Hedefin</h2><p class="how">Bu bilgiler sadece bu telefonda durur.</p><form id="goal" class="grid2" novalidate>
      ${f('kg', 'Şu anki kilon (kg)', l ? num(l.kg) : '')}${f('waist', 'Bel (cm), isteğe bağlı', l?.waist ? num(l.waist) : '')}${f('to', 'Hedef kilo (kg)', g ? num(g.kg) : '')}${f('date', 'Hedef tarih', g?.date, 'type="date"')}${f('h', 'Boy (cm)', g?.h)}${f('born', 'Doğum yılı', g?.born, 'inputmode="numeric"')}
      <label for="g-sex">Cinsiyet<select id="g-sex"><option value="e">Erkek</option><option value="k" ${g?.sex === 'k' ? 'selected' : ''}>Kadın</option></select></label>
      <p id="gerr" role="alert"></p><button class="btn">Hedefi kaydet</button></form></div>`);
  }
  function saveGoal() {
    const v = id => parseFloat($('#g-' + id).value.replace(',', '.')), kg = v('kg'), to = v('to'), h = v('h'), born = v('born'), waist = v('waist'), date = $('#g-date').value, y = new Date().getFullYear();
    const days = date ? (fromKey(date) - fromKey(key())) / DAY : 0, bad = m => { $('#gerr').textContent = m; };
    if (!(kg >= 40 && kg <= 300)) return bad('Şu anki kilonu kontrol et.');
    if (!(h >= 130 && h <= 220)) return bad('Boyunu santimetre olarak yaz, örneğin 180.');
    if (!(born > y - 100 && born <= y - 18)) return bad('Bu plan 18 yaş üstü için. Doğum yılını dört haneli yaz.');
    if (!(to < kg)) return bad('Hedef kilo şu anki kilondan düşük olmalı.');
    const min = 18.5 * (h / 100) ** 2; if (to < min) return bad(`Bu boy için ${num(Math.ceil(min))} kg altı sağlıklı değil.`);
    if (!(days >= 7)) return bad('En az bir hafta sonrası için tarih seç.');
    const max = kg * .01 * days / 7; if (kg - to > max + .05) return bad(`Bu süre için hedef fazla hızlı. O tarihe en fazla ${num(Math.floor(max * 2) / 2)} kg hedefle ya da tarihi ileri al.`);
    if (waist && !(waist >= 40 && waist <= 200)) return bad('Bel ölçünü santimetre olarak yaz.');
    addWeight(kg, waist);
    const g = db.goal, same = g && g.kg === to && g.date === date;
    db.goal = { kg: to, date, h, born, sex: $('#g-sex').value, start: same ? g.start : { kg, at: Date.now() } }; save(); sheet.close(); show(tab, true);
  }
  function addWeight(kg, waist) { const t = new Date().toDateString(), old = db.weights.find(x => new Date(x.at).toDateString() === t); db.weights = [...db.weights.filter(x => x !== old), { at: Date.now(), kg, ...(waist > 0 ? { waist } : old?.waist ? { waist: old.waist } : {}) }]; save(); }

  /* ---------- Ses ---------- */
  let ac; const synth = window.speechSynthesis;
  let voice; const pick = () => { voice = synth?.getVoices().find(v => v.lang.replace('_', '-').toLowerCase().startsWith('tr')); };
  if (synth) { pick(); synth.addEventListener?.('voiceschanged', pick); }
  function unlock() { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { /* ses yok */ } }
  function beep(f = 880, ms = 110) {
    if (db.set.voice === 'sessiz' || !ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.frequency.value = f; g.gain.setValueAtTime(.28, t); g.gain.exponentialRampToValueAtTime(.001, t + ms / 1000);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + ms / 1000);
  }
  function say(text, flush) {
    if (db.set.voice !== 'koc' || !synth) return;
    if (flush) synth.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; if (voice) u.voice = voice; u.rate = 1.08; synth.speak(u);
  }
  const buzz = p => navigator.vibrate?.(p);
  const spoken = id => EX[id].say || EX[id].tr;
  const amount = it => it.cal ? `${it.cal} kalori` : it.secs ? `${it.secs >= 60 ? num(it.secs / 60) + ' dakika' : it.secs + ' saniye'}` : `${it.reps} tekrar`;
  const itemText = it => it.reps || it.cal ? amount(it) : '';

  let lock; const awake = async () => { try { lock = await navigator.wakeLock?.request('screen'); } catch { /* desteklenmiyor */ } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && P) awake(); });

  /* ---------- Simgeler ---------- */
  const I = { play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', next: '<path d="m6 5 10 7-10 7zM19 5v14"/>', prev: '<path d="M18 5 8 12l10 7zM5 5v14"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.1"/>', sound: '<path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5"/>', today: '<path d="M3 12h2M19 12h2M5 8v8M8 6v12M16 6v12M19 8v8M8 12h8"/>', moves: '<circle cx="12" cy="5" r="2.3"/><path d="M12 9v6M6 10l6-1 6 1M12 15l-4 6M12 15l4 6"/>', chart: '<path d="M5 20v-7M12 20V5M19 20v-10"/>', gear: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>', food: '<path d="M7 3v7M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 10.5V21M17 21v-7M17 14c-2 0-3-2-3-5.5S15.5 3 17 3z"/>', swap: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>' };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

  /* ---------- Ekranlar ---------- */
  let tab = 'today', loops = [], group = 0, shownDays = 14;
  const TABS = [['today', 'Bugün', 'today'], ['food', 'Beslenme', 'food'], ['moves', 'Hareketler', 'moves'], ['progress', 'İlerleme', 'chart'], ['settings', 'Ayarlar', 'gear']];
  const dfmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long' });

  function describe(b) {
    const list = (b.items || []).map(it => ({ ...it, ex: swap(it.ex) })), row = it => [it.ex, b.type === 'interval' ? '' : amount(it) + (EX[it.ex].side ? ' (her taraf)' : '')];
    if (b.type === 'sets') return { how: `${b.sets} set × ${b.reps} tekrar, arada ${b.rest} sn dinlenme`, rows: [[b.ex, `${b.sets}×${b.reps}${EX[b.ex].side ? ' (her taraf)' : ''}`], ...(b.between ? [[b.between.ex, `${b.between.reps}, set arası`]] : [])] };
    const how = { seq: '', rounds: `${b.rounds} tur`, emom: 'Her dakika başında yeni hareket. Erken bitirirsen kalan süre senin.', interval: `${b.rounds} tur. ${b.on} sn çalış, ${b.off} sn dinlen.`, amrap: `${b.secs / 60} dakikada yapabildiğin kadar tur.`, fortime: 'Süre işliyor. Sırayla hepsini bitir.' }[b.type];
    return { how, rows: list.map(row) };
  }
  const listHTML = b => { const d = describe(b); return `${d.how ? `<p class="how">${d.how}</p>` : ''}<ul class="rows">${d.rows.map(([id, v]) => `<li><button data-ex="${id}"><span>${EX[id].n}</span><b>${v}</b></button></li>`).join('')}</ul>`; };
  const KIND = { warm: 'Isınma', power: 'Kuvvet', metcon: 'Metcon', core: 'Core', cool: 'Soğuma' };

  const done = b => Math.min(1, Math.max(0, (db.goal.start.kg - b.kg) / (db.goal.start.kg - db.goal.kg)));

  const V = {
    food() {
      const b = budget(), f = db.food[curDay()] || cleanFood({}), e = eaten(), goalK = target(curDay()), past = !!foodDay, pick = FOODS[group], count = id => f.items.find(i => i.id === id)?.q;
      const menu = SLOTS.map((name, i) => { const on = i in f.menu, set = Object.entries(MENU[on ? f.menu[i] : menuDay(f)][i]); return { name, i, on, text: set.map(([id, q]) => (q === 1 ? '' : q === .5 ? 'Yarım porsiyon ' : num(q) + ' ') + FOOD[id].n).join(', '), kcal: Math.round(set.reduce((t, [id, q]) => t + FOOD[id].kcal * q, 0)), p: Math.round(set.reduce((t, [id, q]) => t + FOOD[id].p * q, 0)) }; });
      const lack = b ? b.p - e.p : 0;
      const head = !b ? `<section class="plate"><div><h1>Beslenme</h1><p>Hedefini gir, günlük kalorin ve proteinin hesaplansın.</p><button class="big" data-goal>Hedef belirle</button></div></section>`
        : `<section class="plate"><div><p>${past ? dayName(foodDay) + ', ' : 'Bugün '}${goalK >= e.kcal ? 'kalan' : 'aşılan'}</p><div class="num">${num(Math.abs(goalK - e.kcal))}<small>kcal</small></div>
          <div class="duo"><div><p>Kalori <b>${num(e.kcal)} / ${num(goalK)}</b></p><div class="meter"><i style="width:${Math.min(100, e.kcal / goalK * 100)}%"></i></div></div><div><p>Protein <b>${e.p} / ${b.p} g</b></p><div class="meter"><i style="width:${Math.min(100, e.p / b.p * 100)}%"></i></div></div></div></div></section>`;
      return `${past ? `<section class="pastbar"><p>${dayName(foodDay)} düzenleniyor</p><button class="btn" data-back>Bitti</button></section>` : ''}${head}
      <section class="band"><div class="hd"><h2>Ne yedin?</h2></div>
        <div class="seg" role="group" aria-label="Yemek grubu">${FOODS.map((g, i) => `<button data-group="${i}" aria-pressed="${i === group}">${g.name}</button>`).join('')}</div>
        <div class="foods">${pick.items.map(x => `<button data-eat="${x.id}" class="${count(x.id) ? 'on' : ''}"><b>${x.n}</b><span>${x.por}</span><em>${x.kcal} kcal, ${x.p} g protein</em>${count(x.id) ? `<i>${num(count(x.id))}</i>` : ''}</button>`).join('')}</div>
        <details><summary>Listede yok, kendim yazayım</summary><form id="xf" class="xf"><label for="xn">Ne yedin?<input id="xn" autocomplete="off"></label><label for="xk">kcal<input id="xk" inputmode="numeric" autocomplete="off"></label><label for="xp">Protein (g)<input id="xp" inputmode="numeric" autocomplete="off"></label><button class="btn">Ekle</button></form><p id="xerr" role="alert"></p></details></section>
      <section class="band"><h2>${past ? 'O gün yediklerin' : 'Bugün yediklerin'}</h2>${f.items.length ? `<ul class="rows ate">${f.items.map((x, i) => `<li><div><span>${esc(x.n)}<small>${num(x.kcal * x.q)} kcal, ${num(x.p * x.q)} g protein</small></span><div class="qty"><button class="icon" data-q="${i}" data-by="-.5" aria-label="${esc(x.n)}, yarım porsiyon azalt">−</button><b>${num(x.q)}</b><button class="icon" data-q="${i}" data-by=".5" aria-label="${esc(x.n)}, yarım porsiyon artır">+</button></div></div></li>`).join('')}</ul>` : '<p class="how">Yukarıdan yediğine dokun, buraya eklensin.</p>'}
        ${b && !past && f.items.length && lack > 15 ? `<p class="how">Bugün ${lack} g protein daha lazım. Yüksek proteinli yoğurt 20 g, protein bar 15 g ekler.</p>` : ''}</section>
      <section class="band"><div class="hd"><h2>${past ? 'Önerilen menü' : 'Bugün ne yesem?'}</h2><button class="btn ghost" data-alt>Başka öner</button></div><ul class="rows menu">${menu.map(m => `<li><div><span><b>${m.name}</b>${m.text}<small>${num(m.kcal)} kcal, ${m.p} g protein</small></span><button class="btn ${m.on ? 'on' : 'ghost'}" data-slot="${m.i}" aria-pressed="${m.on}">${m.on ? 'Eklendi' : 'Yedim'}</button></div></li>`).join('')}</ul></section>
      <section class="band"><h2>Su ve adım</h2><div class="daily"><div><p><b>${f.water}</b>${b ? ` / ${b.water}` : ''} bardak su</p><div class="two"><button class="btn ghost" data-water="-1" aria-label="Bir bardak azalt">−</button><button class="btn" data-water="1" aria-label="Bir bardak ekle">+</button></div></div>
        ${b ? `<button class="btn ${f.steps ? '' : 'ghost'}" data-steps aria-pressed="${!!f.steps}">${f.steps ? `${num(b.steps)} adım tamam` : `${num(b.steps)} adımı tamamladım`}</button>` : ''}</div></section>
      <section class="band"><h2>Kurallar</h2><ol class="cues">${RULES.map(x => `<li>${x}</li>`).join('')}</ol>
      ${b ? `<p class="how">Kalori hedefin kilona göre kendiliğinden güncellenir. Bunlara uyarsan ${dfmt.format(fromKey(db.goal.date))} için hesap ${num(b.eta)} kg veriyor. Vücut birebir uymaz, haftalık tartı yol gösterir.</p>` : ''}
      <p class="how">Değerler yaklaşıktır. Halsizlik ya da baş dönmesi olursa kaloriyi artır ve doktoruna danış. Böbrek ya da şeker hastalığın varsa bu planı önce doktoruna göster.</p></section>`;
    },
    today() {
      const d = nextDay(), a = db.active, sh = db.set.short, m = monday(), wk = db.sessions.filter(s => s.at >= +m), cnt = wk.filter(s => !s.extra).length, today = new Date().toDateString();
      const names = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
      const b = budget(), g = db.goal, e = eaten();
      const goal = !b ? `<section class="goal"><div><p>Hedef kilonu gir, kalori ve adım planın çıksın.</p><button class="btn" data-goal>Hedef belirle</button></div></section>`
        : `<section class="goal"><div><h2><span>${num(b.kg)}</span> → <span>${num(g.kg)} kg</span></h2><p class="rt">${b.days} gün kaldı</p>
          <div class="meter" role="img" aria-label="Hedefin yüzde ${Math.round(done(b) * 100)} kadarı tamam"><i style="width:${Math.max(2, done(b) * 100)}%"></i></div><p>${status(b)}</p>
          <button class="btn" data-tab="food">Bugün: ${num(e.kcal)} / ${num(b.kcal)} kcal</button></div></section>`;
      return `${goal}<section class="hero">
        <div class="heroin"><div><p>${db.sessions.some(s => s.plan === PLAN.id) ? 'Sıradaki antrenman' : db.sessions.length ? 'Yeni programın ilk antrenmanı' : 'İlk antrenmanın'}</p><h1>${d.name}</h1><p>${d.sub}</p></div>
        <div class="stage" data-loop="${d.fig}">${Figure.svg(d.fig, .5, EX[d.fig].n)}</div>
        <div class="go"><div class="seg" role="group" aria-label="Süre"><button data-short="0" aria-pressed="${!sh}">Tam, ${estimate(d, false)} dk</button><button data-short="1" aria-pressed="${sh}">Kısa, ${estimate(d, true)} dk</button></div>
        <button class="big" data-start="${d.id}">${ic('play')}Başla</button></div></div></section>
      ${PLAN.note && db.seen !== PLAN.id + PLAN.rev ? `<section class="band resume"><p>${PLAN.note}</p><button class="btn" data-seen>Tamam</button></section>` : ''}
      ${backupDue() ? `<section class="band resume"><p><b>Haftalık yedeğini al.</b> Kayıtların sadece bu telefonda duruyor.</p><div class="two"><button class="btn" data-export>Yedekle</button><button class="btn ghost" data-later>Sonra</button></div></section>` : ''}
      ${a ? `<section class="band resume"><p><b>${day(a.day).name}</b> yarım kaldı.</p><div class="two"><button class="btn" data-resume>Devam et</button><button class="btn ghost" data-drop>Sil</button></div></section>` : ''}
      <section class="band"><h2>${cnt >= main.length ? `Bu hafta tamam: ${cnt} antrenman` : `Bu hafta ${cnt}/${main.length} antrenman`}</h2>
        <ol class="week">${names.map((n, i) => { const x = new Date(m); x.setDate(m.getDate() + i); const s = wk.filter(q => new Date(q.at).toDateString() === x.toDateString()); return `<li class="${s.length ? (s.some(q => !q.extra) ? 'on' : 'soft') : ''} ${x.toDateString() === today ? 'now' : ''}"><span>${x.getDate()}</span>${n}</li>`; }).join('')}</ol></section>
      <section class="band"><h2>${PLAN.name}</h2><div class="days">${PROGRAM.map(x => `<button data-day="${x.id}" class="${x.extra ? 'ex' : ''}">${Figure.svg(x.fig, x.extra ? 0 : .45)}<span><b>${x.name}</b><small>${x.sub}</small></span><i>${estimate(x, sh)} dk</i></button>`).join('')}</div>
      <p class="hint">${PLAN.when ? `Önerilen günler: ${PLAN.when}. ` : ''}Karnında baskı ya da ağrı hissedersen dur ve hareketi hafiflet.</p></section>`;
    },
    moves: () => `<header class="top"><h1>Hareketler</h1><p>Birine dokun, nasıl yapıldığını izle.</p></header>${[['Programındakiler', true], ['Diğerleri', false]].map(([t, on]) => `<section class="band"><h2>${t}</h2><div class="lib">${Object.entries(EX).filter(([id]) => inPlan.has(id) === on).map(([id, e]) => `<button data-ex="${id}">${Figure.svg(id, .4)}<b>${e.n}</b><small>${e.tr}</small></button>`).join('')}</div></section>`).join('')}`,
    progress() {
      const s = [...db.sessions].reverse(), lifts = Object.keys(EX).filter(k => EX[k].load && (lastLog(k) || inPlan.has(k))), w = db.weights, lw = w.at(-1);
      const total = s.reduce((t, x) => t + x.secs, 0);
      const g = db.goal, line = g ? [g.start, { at: +fromKey(g.date), kg: g.kg }] : [];
      const chart = pts => { const all = [...pts, ...line], v = pts.map(p => p.kg), a = all.map(p => p.kg), lo = Math.min(...a) - .5, hi = Math.max(...a) + .5, t0 = Math.min(...all.map(p => p.at)), t1 = Math.max(...all.map(p => p.at)), at = p => [3 + 94 * (t1 > t0 ? (p.at - t0) / (t1 - t0) : .5), 36 - 32 * (p.kg - lo) / (hi - lo)], xy = pts.map(at); return `<svg class="line" viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="Kilo değişimi, ${num(v[0])} kilodan ${num(v.at(-1))} kiloya">${g ? `<polyline class="aim" points="${line.map(p => at(p).join()).join(' ')}"/>` : ''}<polyline points="${(xy.length > 1 ? xy : [xy[0], xy[0]]).map(p => p.join()).join(' ')}"/></svg><p class="ends"><span>${dfmt.format(t0)}, ${num((g ? g.start.kg : v[0]))} kg</span><span>${dfmt.format(t1)}${g ? ' hedefi' : ''}, ${num(g ? g.kg : v.at(-1))} kg</span></p>${g ? '<p class="how">Kesik çizgi planın, düz çizgi sen.</p>' : ''}`; };
      const list = days(shownDays), wk = Array.from({ length: 7 }, (_, i) => dayInfo(ago(i + 1))).filter(d => d.full), avg = f => Math.round(wk.reduce((t, d) => t + d.e[f], 0) / wk.length), first = firstDay();
      const dsec = `<section class="band"><h2>Günlerim</h2>${wk.length ? `<p class="avg">Son 7 günde ortalama <b>${num(avg('kcal'))} kcal</b>, <b>${avg('p')} g protein</b>.${wk.some(d => d.t) ? ` Kayıtlı ${wk.length} günün ${wk.filter(d => d.ok).length} tanesi hedefte.` : ''}</p>` : list.length ? '<p class="how">Bugün hariç bir tam gün kaydedince ortalaman burada çıkar.</p>' : '<p class="how">Yemek ya da antrenman kaydedince günlerin burada sıralanır.</p>'}
      ${list.length ? `<ul class="rows">${list.map(d => `<li><button data-hist="${d.k}"><span><b>${dayName(d.k)}</b><small>${daySummary(d)}</small></span><em class="${d.ok ? 'good' : ''}">${d.k === key() ? '' : d.state}</em></button></li>`).join('')}</ul>` : ''}
      ${first && first < ago(shownDays - 1) ? '<button class="btn ghost" data-more>Daha eski günler</button>' : ''}</section>`;
      const b = budget(), ws = w.filter(x => x.waist);
      const wsec = `<section class="band"><h2>Vücut ağırlığı${lw ? `: ${num(lw.kg)} kg` : ''}</h2>${b ? `<p class="how">${status(b)}</p>` : ''}${w.length > 1 || (g && w.length) ? chart(g ? w.filter(x => x.at >= g.start.at - DAY) : w.slice(-30)) : '<p class="how">Haftada bir iki kez, sabah aç karnına tartıl.</p>'}
      ${ws.length ? `<p><b>Bel ${num(ws.at(-1).waist)} cm</b>${ws.length > 1 ? `, ilk ölçümden bu yana ${num(ws.at(-1).waist - ws[0].waist)} cm` : ''}</p>` : ''}
      <form id="kg" class="xf w"><label for="kgin">Bugünkü kilon<input id="kgin" inputmode="decimal" autocomplete="off" placeholder="kg"></label><label for="bel">Bel (isteğe bağlı)<input id="bel" inputmode="decimal" autocomplete="off" placeholder="cm"></label><button class="btn">Kaydet</button></form><p id="kgerr" role="alert"></p>
      <button class="btn ghost" data-goal>${g ? 'Hedefi değiştir' : 'Hedef belirle'}</button></section>`;
      return `<header class="top"><h1>İlerleme</h1><p>${s.length ? `${s.length} antrenman, toplam ${total >= 3600 ? num(total / 3600) + ' saat' : Math.round(total / 60) + ' dakika'}` : 'İlk antrenmanından sonra burası dolmaya başlar.'}</p></header>
      ${dsec}${wsec}<section class="band"><h2>Ağırlıklar</h2><ul class="rows">${lifts.map(id => { const l = lastLog(id), best = Math.max(0, ...db.sessions.flatMap(x => (x.log[id] || []).map(q => q.w))); return `<li><button data-ex="${id}"><span>${EX[id].n}<small>${l ? 'Son: ' + l.sets.map(q => `${num(q.w)}×${q.r}`).join(', ') : 'Henüz kayıt yok'}</small></span><b>${best ? num(best) + ' kg' : '–'}</b></button></li>`; }).join('')}</ul></section>`;
    },
    settings: () => { const o = db.set, seg = (k, l, opts) => `<fieldset><legend>${l}</legend><div class="seg">${opts.map(([v, t]) => `<button type="button" data-set="${k}" data-v="${v}" aria-pressed="${o[k] === v}">${t}</button>`).join('')}</div></fieldset>`;
      return `<header class="top"><h1>Ayarlar</h1></header><section class="band form">
      ${seg('voice', 'Koç sesi', [['koc', 'Konuşsun'], ['bip', 'Sadece bip'], ['sessiz', 'Sessiz']])}<button class="btn ghost" data-test>Sesi dene</button><p class="how" id="voicemsg"></p>
      ${seg('count', 'Tekrar sayımı', [['auto', 'Koç saysın'], ['tap', 'Ben dokunayım']])}
      <p class="how">Koç sayarken animasyonla aynı tempoda gidersin. Dokunmatik modda ekrana her dokunuş bir tekrar sayar.</p></section>
      <section class="band"><h2>Alet doluysa</h2>${Object.entries(EX).filter(([id, e]) => e.alt && inPlan.has(id)).map(([id, e]) => `<label class="pick" for="sw-${id}"><span>${e.n}</span><select id="sw-${id}" data-swap="${id}"><option value="">Olduğu gibi</option>${e.alt.map(a => `<option value="${a}" ${o.swap[id] === a ? 'selected' : ''}>${EX[a].n}</option>`).join('')}</select></label>`).join('')}</section>
      <section class="band"><h2>Yedek</h2><p class="how">Kayıtların sadece bu cihazda durur. Haftada bir yedek al, iCloud Drive gibi telefonun dışında bir yere kaydet.${db.backup ? ` Son yedek: ${dfmt.format(db.backup)}.` : ''}</p><div class="two"><button class="btn" data-export>Yedek al</button><label class="btn ghost" for="imp">Yedekten yükle<input id="imp" type="file" accept="application/json,.json"></label></div><p id="impmsg" role="status"></p></section>`; }
  };
  function show(t = tab, keep) {
    tab = t; $('#view').innerHTML = V[t]();
    $('#tabs').innerHTML = TABS.map(([id, l, i]) => `<button data-tab="${id}" ${id === t ? 'aria-current="page"' : ''}>${ic(i)}${l}</button>`).join('');
    scan(); if (!keep) scrollTo(0, 0);
  }
  const sheet = $('#sheet');
  function open(html, cls = '') { sheet.className = cls; sheet.innerHTML = html; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; scan(); }
  sheet.addEventListener('close', () => { if (sheet.open) return; sheet.innerHTML = ''; scan(); if (P && P.held) { P.held = false; setPause(false); } });
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  const closeBtn = `<button class="icon x" data-close aria-label="Kapat">${ic('close')}</button>`;

  function exSheet(id) {
    const e = EX[id];
    if (P && !P.paused) { setPause(true); P.held = true; }
    open(`${closeBtn}<div class="stage" data-loop="${id}">${Figure.svg(id, .4, e.n)}</div><div class="pad"><h2>${e.n}</h2><p class="how">${e.tr}. Çalışan bölge: ${e.m.toLowerCase()}.</p><ol class="cues">${e.c.map(c => `<li>${c}</li>`).join('')}</ol><p class="warn"><b>Sık hata:</b> ${e.x}</p><a class="btn ghost" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.n + ' nasıl yapılır doğru form')}">Gerçek videoda gör (YouTube)</a></div>`);
  }
  function daySheet(id) {
    const d = day(id), sh = db.set.short;
    open(`${closeBtn}<div class="pad"><h2>${d.name}</h2><p class="how">${d.sub}</p><div class="seg"><button data-short="0" data-in="${id}" aria-pressed="${!sh}">Tam, ${estimate(d, false)} dk</button><button data-short="1" data-in="${id}" aria-pressed="${sh}">Kısa, ${estimate(d, true)} dk</button></div>${blocksOf(d, sh).map(b => `<section class="blk ${b.k}"><h3>${b.name}</h3>${listHTML(b)}</section>`).join('')}</div><div class="foot"><button class="big" data-start="${id}">${ic('play')}Başla</button></div>`);
  }

  /* ---------- Animasyon döngüsü ---------- */
  const scan = () => { loops = $$('[data-loop]').map(el => ({ id: el.dataset.loop, svg: $('svg.fig', el) })); };
  let lastF = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (t - lastF < 30 || document.hidden) return; lastF = t;
    for (const l of loops) if (l.svg.isConnected && !(P && !sheet.contains(l.svg))) l.svg.innerHTML = Figure.draw(l.id, t / 1000 / (EX[l.id].tempo * (EX[l.id].per || 1)));
    if (P && !sheet.open) drawPlayer(t);
  }

  /* ---------- Oynatıcı ---------- */
  let P = null, stale = false; const box = $('#player');
  const step = () => P.steps[P.i];
  const cur = () => { const s = step(), it = s.items ? s.items[P.k] : s; return { ...it, ex: swap(it.ex) }; };
  const speed = ex => db.set.speed[ex] || 1;
  const auto = () => db.set.count === 'auto';

  function start(id, from) {
    unlock(); if (sheet.open) sheet.close();
    const short = from ? !!from.short : db.set.short, d = day(id), steps = buildSteps(d, short);
    P = { day: d, sig: sigOf(id, short), short, steps, i: 0, total: from?.total || 0, blk: 0, log: from?.log || {}, feel: from?.feel || {}, results: from?.results || [], target: {}, last: Date.now(), paused: false };
    for (const s of steps) if (s.sets && !P.target[s.ex]) P.target[s.ex] = advice(s.ex).w;
    for (const [k, v] of Object.entries(P.log)) { const l = v.filter(Boolean).at(-1); if (l) P.target[k] = l.w; }
    box.hidden = false; document.body.classList.add('playing'); awake();
    enter(from ? Math.min(from.i, steps.length - 1) : 0, true);
    if (from) { P.blk = from.blk || 0; P.cut = !!from.cut; }
    P.timer = setInterval(tick, 100);
  }
  function enter(i, flush) {
    const s0 = P.steps[i], prev = P.steps[P.i];
    if (i < 0) i = 0;
    if (i >= P.steps.length) return finish(true);
    if (!i || s0.bi !== prev.bi) { P.blk = 0; P.cut = false; }
    Object.assign(P, { i, lead: (s0.lead || 0) * 1000, t: 0, rt: 0, count: 0, k: 0, rounds: 0, free: false, sec: null, paused: false });
    if (s0.sets) { const l = P.log[s0.ex]; P.w = l?.[s0.set - 1]?.w ?? P.target[s0.ex]; }
    db.active = { day: P.day.id, plan: PLAN.id, name: P.day.name, extra: !!P.day.extra, sig: P.sig, at: Date.now(), short: P.short, i, total: P.total, blk: P.blk, cut: P.cut, log: P.log, feel: P.feel, results: P.results }; save();
    renderStep(); announce(flush);
  }
  function announce(flush) {
    const s = step();
    if (s.type === 'intro') {
      const how = describe(s.b).how.replace(' ×', ',').replace(/ sn/g, ' saniye').replace(/([^.])$/, '$1.');
      return say(`${s.b.name}. ${how} Hazır olunca başlat.`, flush);
    }
    if (s.type === 'rest') { const n = P.steps[P.i + 1]; return say(`Dinlen, ${s.secs} saniye.${n && n.type !== 'intro' ? ' Sırada ' + spoken(swap(n.ex)) + '.' : ''}`, flush); }
    const it = cur();
    say(`${s.type === 'emom' ? s.tag.split('/')[0] + '. ' : s.set ? `Set ${s.set}. ` : ''}${s.side ? s.side + ' taraf. ' : ''}${spoken(it.ex)}, ${amount(s.type === 'emom' ? { ...it, secs: 0 } : it)}.${s.set ? ` ${num(P.w)} kilo.` : ''}`, flush);
  }
  function setDone() { // ağırlıklı setin kaydı; ağırlığı kullanıcı dinlenmede düzeltir
    const s = step(); if (!s.sets) return;
    (P.log[s.ex] ||= [])[s.set - 1] = { w: P.w, r: s.reps };
  }
  function complete(flush) {
    const s = step(); setDone();
    // atlanan hareket varsa skor yazılmaz; geri dönülüp tekrarlanan blok eskisinin yerine geçer
    const score = r => { r.sig = blockSig(blocksOf(P.day, P.short)[s.bi]); P.results = [...P.results.filter(q => q.name !== r.name), r]; };
    if (s.type === 'amrap' && P.rounds + P.k) score({ name: s.block, kind: 'rounds', v: P.rounds + P.k / 10, text: `${P.rounds} tur${P.k ? ` + ${P.k} hareket` : ''}` });
    if (s.last && !P.cut) score({ name: s.block, kind: 'time', v: P.blk / 1000, text: clock(P.blk / 1000) });
    beep(1175, 260); buzz(120); enter(P.i + 1, flush);
  }
  function amrapNext() { const s = step(); beep(990, 150); buzz(60); P.k++; if (P.k >= s.items.length) { P.k = 0; P.rounds++; say(`${P.rounds} tur tamam.`, true); } P.count = 0; P.rt = -2500; const it = cur(); say(`${spoken(it.ex)}, ${amount(it)}.`); renderStep(); }
  const repsDone = flush => { const s = step(); if (s.type === 'emom') { P.free = true; beep(1175, 260); buzz(120); say('Güzel. Dakika dolana kadar dinlen.'); renderStep(); } else if (s.type === 'amrap') amrapNext(); else complete(flush); };
  function rep(n) {
    const it = cur(); P.count = n;
    if (n >= it.reps) { say(String(n), true); return repsDone(); }
    const left = it.reps - n; say(left === 3 && it.reps > 5 ? `${n}, son üç` : n * 2 === it.reps && it.reps >= 10 ? `${n}, yarısı bitti` : String(n), true);
    if (db.set.voice !== 'koc') beep(660, 60); live();
  }
  function tick() {
    const now = Date.now(), dt = now - P.last; P.last = now;
    if (P.paused || P.done) return;
    P.total += dt; const s = step();
    if (s.type === 'intro') return;
    if (P.lead > 0) {
      const a = Math.ceil(P.lead / 1000); P.lead -= dt; const b = Math.ceil(P.lead / 1000);
      if (s.watch && P.i && P.steps[P.i - 1].watch) P.blk += dt;
      if (P.lead <= 0) { P.lead = 0; beep(1320, 320); buzz(80); renderStep(); } else if (b < a && b <= 3) beep(); return live();
    }
    P.t += dt; P.blk += dt;
    if (s.secs) {
      const left = Math.ceil((s.secs * 1000 - P.t) / 1000);
      if (left !== P.sec) {
        P.sec = left;
        if (left <= 0) return complete();
        if (left <= 3) beep();
        else if (left === 10 && s.secs > 25) say(s.type === 'rest' ? 'On saniye, hazırlan.' : 'Son on saniye.');
        else if (s.type === 'work' && s.secs >= 20 && s.secs < 60 && left === Math.round(s.secs * .6) && s.ex !== 'breath') say(EX[cur().ex].c[P.i % 3]);
        else if (s.type === 'work' && s.secs >= 120 && left === Math.round(s.secs / 2)) say('Yarısı bitti, aynen devam.');
        else if (s.type === 'amrap' && left % 180 === 0 && left < s.secs) say(`${left / 60} dakika kaldı.`);
      }
    }
    const it = cur();
    if (it.reps && s.type !== 'rest' && !P.free && auto()) { P.rt += dt; const n = Math.floor(P.rt / 1000 / (EX[it.ex].tempo / speed(it.ex))); if (n > P.count) { rep(P.count + 1); if (!P) return; } }
    live();
  }
  function setPause(v) { P.paused = v; P.last = Date.now(); if (v) synth?.cancel(); else unlock(); box.classList.toggle('paused', v); const b = $('#pp'); if (b) { b.innerHTML = ic(v ? 'play' : 'pause'); b.setAttribute('aria-label', v ? 'Devam et' : 'Duraklat'); } }

  function renderStep() {
    const s = step(), rest = s.type === 'rest' || P.free, blks = blocksOf(P.day, P.short);
    const bar = `<div class="bars" aria-hidden="true">${blks.map((b, i) => { const g = P.steps.map((x, j) => [x, j]).filter(([x]) => x.bi === i); return `<i style="flex:${Math.sqrt(g.length)}"><b style="width:${i < s.bi ? 100 : i > s.bi ? 0 : g.findIndex(([, j]) => j === P.i) / g.length * 100}%"></b></i>`; }).join('')}</div>
      <div class="ptop"><button class="icon" data-p="quit" aria-label="Antrenmandan çık">${ic('close')}</button><p><b>${s.block}</b> <span>${s.tag || ''}</span></p><button class="icon" data-p="voice" aria-label="Koç sesi">${ic(db.set.voice === 'sessiz' ? 'mute' : 'sound')}</button></div>`;
    box.className = rest ? 'rest' : s.k;
    const ctl = (main, skip = true) => `<div class="ctl"><button class="icon" data-p="prev" aria-label="Önceki adım">${ic('prev')}</button>${main}${skip ? `<button class="icon" data-p="skip" aria-label="Bu adımı atla">${ic('next')}</button>` : ''}</div>`;
    const pp = `<button class="icon" id="pp" data-p="pause" aria-label="Duraklat">${ic('pause')}</button>`;
    let html;
    if (s.type === 'intro') {
      const id = swap(s.b.ex || s.b.items[0].ex), ad = s.b.type === 'sets' ? advice(s.b.ex) : null, prev = [...db.sessions].reverse().flatMap(x => x.results).find(r => same(r, s.b.name, blockSig(s.b)));
      html = `<div class="stage" id="fig" data-id="${id}">${Figure.svg(id, .5)}</div><div class="info"><p class="kind">${KIND[s.k]}</p><h2>${s.b.name}</h2>${listHTML(s.b)}${s.b.note ? `<p class="how">${s.b.note}</p>` : ''}${ad ? `<p class="how"><b>Hedef ${num(ad.w)} kg.</b> ${ad.why}</p>` : ''}${prev ? `<p class="how"><b>Geçen sefer ${esc(prev.text)}.</b> Bugün geçmeye çalış.</p>` : ''}</div>${ctl('<button class="big" data-p="done">Hazırım</button>')}`;
    } else {
      const nx = P.steps[P.i + 1], it = rest && s.type === 'rest' ? null : cur(), showId = s.type === 'rest' || P.free ? (nx ? (nx.type === 'intro' ? swap(nx.b.ex || nx.b.items[0].ex) : swap(nx.items ? nx.items[0].ex : nx.ex)) : null) : it.ex, id = showId || swap('walk'), e = EX[id];
      const title = rest ? (nx ? `Sırada ${nx.type === 'intro' ? nx.b.name : e.n}` : 'Son dakika') : e.n;
      const stage = `<button class="stage" id="fig" data-id="${id}" data-p="stage" aria-label="${rest || !it.reps ? e.n : auto() ? 'Duraklat ya da devam et' : 'Bir tekrar say'}">${Figure.svg(id, 0)}</button>`;
      const head = `<div class="name"><h2>${title}${s.side && !rest ? `, ${s.side} taraf` : ''}</h2><button class="icon" data-ex="${id}" aria-label="${e.n} nasıl yapılır">${ic('info')}</button></div>`;
      const log = s.log ? logger(s) : '';
      const mid = `<div class="num" id="num" role="timer"></div><p class="sub" id="sub"></p><p class="cue" id="cue"></p>`;
      let mainBtn;
      if (s.type === 'rest') mainBtn = `<button class="icon wide" data-p="plus15">+15 sn</button>${pp}<button class="big" data-p="done">Geç</button>`;
      else if (P.free) mainBtn = pp;
      else if (it.reps) mainBtn = `${pp}<button class="big" data-p="done">Bitti</button>`;
      else if (it.cal) mainBtn = `${pp}<button class="big" data-p="done">Bitti</button>`;
      else mainBtn = pp;
      const tempo = it?.reps && !rest && auto() ? `<div class="tempo"><button data-p="slow" aria-label="Tempoyu yavaşlat">Yavaşlat</button><span id="spd">Tempo ${num(speed(it.ex))}×</span><button data-p="fast" aria-label="Tempoyu hızlandır">Hızlandır</button></div>` : '';
      html = `${stage}<div class="info">${head}${mid}${log}${tempo}</div>${ctl(mainBtn, s.type !== 'rest')}`;
    }
    box.innerHTML = `<div class="fill" id="fill"></div><div class="pin">${bar}<div class="pbody">${html}</div></div>`;
    if (P.paused) setPause(true); live();
  }
  function logger(s) {
    const { ex, set } = s.log, v = P.log[ex]?.[set - 1] || { w: P.target[ex], r: 0 }, last = P.steps[P.i + 1]?.bi !== s.bi;
    const f = (k, l, val) => `<div class="stp"><label for="lg-${k}">${l}</label><div><button data-lg="${k}" data-d="-1" aria-label="${l} azalt">−</button><input id="lg-${k}" inputmode="decimal" value="${num(val).replace(/\./g, '')}"><button data-lg="${k}" data-d="1" aria-label="${l} artır">+</button></div></div>`;
    return `<div class="log">${f('w', 'Ağırlık (kg)', v.w)}${f('r', 'Yaptığın tekrar', v.r)}</div>${last ? `<div class="seg" role="group" aria-label="Nasıldı?">${Object.entries(FEEL).map(([k, t]) => `<button data-feel="${k}" aria-pressed="${P.feel[ex] === k}">${t}</button>`).join('')}</div>` : ''}`;
  }
  function setLog(k, val) {
    const { ex, set } = step().log, row = (P.log[ex] ||= [])[set - 1] ||= { w: P.target[ex], r: 0 };
    row[k] = Math.max(0, k === 'r' ? Math.round(val) : half(val)); if (k === 'w') P.target[ex] = row.w;
    $(`#lg-${k}`).value = num(row[k]).replace(/\./g, ''); if (db.active) { db.active.log = P.log; save(); }
  }
  function live() { // yalnızca değişen metinleri günceller
    if (!P || P.done) return; const s = step(); if (s.type === 'intro') return;
    const n = $('#num'), sub = $('#sub'), cue = $('#cue'); if (!n) return;
    const put = (el, v) => { if (el.innerHTML !== v) el.innerHTML = v; };
    const left = s.secs ? (s.secs * 1000 - P.t) / 1000 : 0; let prog;
    if (P.lead > 0) { put(n, String(Math.ceil(P.lead / 1000))); put(sub, `Hazırlan: ${itemText(cur()) || amount(cur())}${s.set ? `, ${num(P.w)} kg` : ''}`); put(cue, EX[cur().ex].c[0]); prog = 0; }
    else {
      const it = s.type === 'rest' ? {} : cur();
      const counting = it.reps && !P.free;
      if (s.type === 'rest' || P.free || (!it.reps && !it.cal)) put(n, left >= 60 ? clock(Math.ceil(left)) : String(Math.max(0, Math.ceil(left))));
      else if (it.cal) put(n, `${it.cal}<small>kal</small>`);
      else put(n, `${P.count}<small>/${it.reps}</small>`);
      put(sub, s.type === 'amrap' ? `Kalan ${clock(Math.ceil(left))}, biten tur: ${P.rounds}` : s.type === 'emom' && !P.free ? `Dakikanın bitmesine ${Math.ceil(left)} sn` : s.watch ? `Süre ${clock(P.blk / 1000)}` : s.set ? `${num(P.w)} kg` : P.free ? 'Erken bitirdin, nefeslen' : s.type === 'rest' ? 'saniye dinlen' : s.ex === 'breath' ? ['Burnundan al', 'Tut', 'Ağzından ver'][P.t / 12000 % 1 < .333 ? 0 : P.t / 12000 % 1 < .5 ? 1 : 2] : counting && !auto() ? 'Her tekrarda figüre dokun' : '');
      put(cue, s.type === 'rest' || P.free ? '' : EX[it.ex].c[Math.floor(P.t / 7000) % 3]);
      prog = counting ? P.count / it.reps : s.secs ? P.t / 1000 / s.secs : 0;
    }
    $('#fill').style.transform = `scaleY(${Math.min(1, prog)})`;
  }
  function drawPlayer(t) {
    const el = $('#fig'); if (!el || P.done) return; const id = el.dataset.id, e = EX[id], s = step(), cyc = e.tempo * (e.per || 1);
    let ph;
    const counting = s.type !== 'rest' && s.type !== 'intro' && !P.free && !P.lead && cur().reps && auto();
    if (P.paused) return;
    if (counting) { const lag = Date.now() - P.last; ph = Math.max(0, P.rt + lag) / 1000 * speed(id) / cyc; } // sayımla aynı tempo
    else if (id === 'breath' && s.type === 'work' && !P.lead) ph = P.t / 12000;
    else ph = t / 1000 / cyc;
    el.firstElementChild.innerHTML = Figure.draw(id, ph);
  }
  function record(done) {
    const s = { at: Date.now(), day: P.day.id, plan: PLAN.id, name: P.day.name, extra: !!P.day.extra, short: P.short, secs: Math.round(P.total / 1000), done, results: P.results, feel: P.feel, log: P.log };
    const before = db.sessions; const cmp = P.results.map(r => ({ ...r, prev: [...before].reverse().flatMap(x => x.results).find(q => same(q, r.name, r.sig)) }));
    const prs = Object.entries(P.log).map(([ex, l]) => { const top = Math.max(0, ...l.filter(Boolean).map(q => q.w)), old = Math.max(0, ...before.flatMap(x => (x.log[ex] || []).map(q => q.w))); return { ex, top, old, l }; });
    db = clean({ ...db, sessions: [...before, s], active: null }); save(); return { s, cmp, prs };
  }
  function stop() { clearInterval(P.timer); P = null; synth?.cancel(); lock?.release?.().catch(() => { }); lock = null; box.hidden = true; box.innerHTML = ''; document.body.classList.remove('playing'); if (stale) return location.reload(); show('today'); }
  function finish(done) {
    P.done = true; const { s, cmp, prs } = record(done), vol = prs.reduce((t, p) => t + p.l.filter(Boolean).reduce((a, q) => a + q.w * q.r, 0), 0), nd = nextDay();
    beep(1047, 200); setTimeout(() => beep(1319, 200), 180); setTimeout(() => beep(1568, 400), 360); buzz([100, 60, 200]);
    say(`Bitti! ${Math.max(1, Math.round(s.secs / 60))} dakika çalıştın. Eline sağlık.`);
    box.className = 'cool end';
    box.innerHTML = `<div class="pin"><div class="pbody"><div class="info"><h2>Bitti, eline sağlık</h2><div class="num">${Math.max(1, Math.round(s.secs / 60))}<small>dk</small></div>
      <ul class="rows">${vol ? `<li><div><span>Kaldırılan toplam</span><b>${num(vol)} kg</b></div></li>` : ''}${prs.map(p => `<li><div><span>${EX[p.ex].n}<small>${p.old && p.top > p.old ? `Yeni rekor, önceki ${num(p.old)} kg` : p.l.filter(Boolean).map(q => `${num(q.w)}×${q.r}`).join(', ')}</small></span><b>${num(p.top)} kg</b></div></li>`).join('')}${cmp.map(r => `<li><div><span>${esc(r.name)}<small>${r.prev ? `Geçen sefer ${esc(r.prev.text)}${(r.kind === 'time' ? r.v < r.prev.v : r.v > r.prev.v) ? ', bugün geçtin' : ''}` : 'İlk kayıt, bir dahakine bunu geç'}</small></span><b>${esc(r.text)}</b></div></li>`).join('')}</ul>
      <p class="how">Sıradaki: ${nd.name}. Bol su iç.</p></div><div class="ctl"><button class="big" data-p="home">Tamam</button></div></div></div>`;
  }
  function quit() {
    if (!P.paused) { setPause(true); P.held = true; }
    open(`<div class="pad"><h2>Ara mı veriyorsun?</h2><p class="how">Sonra devam edersen kaldığın adımdan başlarsın.</p><div class="stack"><button class="btn" data-close>Antrenmana dön</button><button class="btn ghost" data-q="later">Sonra devam et</button><button class="btn ghost" data-q="save">Burada bitir ve kaydet</button><button class="btn ghost" data-q="drop">Kaydetmeden çık</button></div></div>`);
  }
  const act = {
    quit, pause: () => setPause(!P.paused), prev: () => enter(Math.max(0, P.i - 1), true),
    skip: () => { const s = step(); if (s.watch) P.cut = true; if (s.type === 'amrap') complete(true); else enter(P.i + 1, true); },
    done: () => { const s = step(); if (s.type === 'intro') { beep(990, 120); return enter(P.i + 1, true); } if (s.type === 'rest') return enter(P.i + 1, true); if (P.lead > 0) { P.lead = 1; return; } synth?.cancel(); repsDone(true); },
    plus15: () => { step().secs += 15; live(); },
    stage: () => { const s = step(), it = s.type === 'rest' ? null : cur(); if (P.lead > 0) return; if (it?.reps && !P.free && !auto() && !P.paused) rep(P.count + 1); else setPause(!P.paused); },
    slow: () => tempo(-.1), fast: () => tempo(.1),
    voice: () => { const o = ['koc', 'bip', 'sessiz'], v = o[(o.indexOf(db.set.voice) + 1) % 3]; db.set.voice = v; save(); synth?.cancel(); $('[data-p=voice]').innerHTML = ic(v === 'sessiz' ? 'mute' : 'sound'); $('#toast')?.remove(); box.insertAdjacentHTML('beforeend', `<p id="toast" role="status">${{ koc: 'Koç konuşuyor', bip: 'Sadece bip', sessiz: 'Sessiz' }[v]}</p>`); setTimeout(() => $('#toast')?.remove(), 1600); beep(); },
    home: stop
  };
  function tempo(d) {
    const id = cur().ex, was = speed(id), v = Math.min(1.6, Math.max(.6, Math.round((was + d) * 10) / 10));
    db.set.speed[id] = v; save(); if (P.rt > 0) P.rt *= was / v; $('#spd').textContent = `Tempo ${num(v)}×`;
  }

  /* ---------- Olaylar ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.p) return P && act[d.p]();
    if (d.tab) { foodDay = null; shownDays = 14; return show(d.tab); }
    if (d.hist) return historySheet(d.hist);
    if (d.edit) { foodDay = d.edit === key() ? null : d.edit; sheet.close(); return show('food'); }
    if ('back' in d) { foodDay = null; return show('progress'); }
    if ('more' in d) { shownDays += 28; return show('progress', true); }
    if (d.ex) return exSheet(d.ex);
    if (d.day) return daySheet(d.day);
    if (d.short) { db.set.short = d.short === '1'; save(); show('today', true); if (d.in) daySheet(d.in); return; }
    if (d.start) { if (db.active && !confirm('Yarım kalan antrenman silinip yenisi başlayacak. Devam edilsin mi?')) return; return start(d.start); }
    if ('resume' in d) return start(db.active.day, db.active);
    if ('drop' in d) { if (confirm('Yarım kalan antrenman silinsin mi?')) { db.active = null; save(); show('today', true); } return; }
    if ('seen' in d) { db.seen = PLAN.id + PLAN.rev; save(); return show('today', true); }
    if ('close' in d) return sheet.close();
    if (d.q && !d.by) { P.held = false; sheet.close(); if (d.q === 'save') return finish(false); if (d.q === 'drop') { db.active = null; save(); } else { db.active.total = P.total; db.active.blk = P.blk; save(); } return stop(); }
    if ('goal' in d) return goalSheet();
    if (d.group) { group = +d.group; return show('food', true); }
    if (d.eat) { eat(FOOD[d.eat], 1); save(); show('food', true); return ate(`${FOOD[d.eat].n} eklendi`); }
    if (d.q && d.by) { const f = food(), x = f.items[+d.q]; x.q += +d.by; f.items = f.items.filter(i => i.q > 0); save(); return show('food', true); }
    if ('alt' in d) { const f = food(); f.alt = (f.alt + 1) % 7; save(); return show('food', true); }
    if (d.slot) {
      const f = food(), on = d.slot in f.menu, m = on ? f.menu[d.slot] : menuDay(f);
      for (const [id, q] of Object.entries(MENU[m][d.slot])) eat(FOOD[id], on ? -q : q);
      if (on) delete f.menu[d.slot]; else f.menu[d.slot] = m;
      save(); show('food', true); return ate(on ? `${SLOTS[d.slot]} çıkarıldı` : `${SLOTS[d.slot]} eklendi`);
    }
    if (d.water) { const f = food(); f.water = Math.max(0, f.water + +d.water); save(); return show('food', true); }
    if ('steps' in d) { const f = food(); f.steps = !f.steps; save(); return show('food', true); }
    if (d.lg) { const s = step().log, v = parseFloat($(`#lg-${d.lg}`).value.replace(',', '.')) || 0; return setLog(d.lg, v + d.d * (d.lg === 'w' ? stepOf(s.ex) : 1)); }
    if (d.feel) { P.feel[step().log.ex] = d.feel; $$('[data-feel]').forEach(x => x.setAttribute('aria-pressed', x === b)); db.active.feel = P.feel; return save(); }
    if (d.set) { db.set[d.set] = d.v; save(); return show('settings', true); }
    if ('test' in d) { unlock(); beep(); say('Hazırsan başlayalım. Üç, iki, bir.', true); $('#voicemsg').textContent = db.set.voice !== 'koc' ? '' : !synth ? 'Bu tarayıcı konuşmayı desteklemiyor, bip sesleri çalışır.' : voice ? '' : 'Cihazında Türkçe ses bulunamadı. Telefon ayarlarından Türkçe konuşma sesini indir.'; return; }
    if (d.del) { if (confirm('Bu antrenman kaydı silinsin mi?')) { db.sessions = db.sessions.filter(x => x.at !== +d.del); save(); if (sheet.open) sheet.close(); show('progress', true); } return; }
    if ('export' in d) return backup();
    if ('later' in d) { db.backup = Date.now() - 5 * DAY; save(); return show('today', true); } // 2 gün sonra yine sor
  });
  document.addEventListener('change', async e => {
    const t = e.target;
    if (t.dataset.swap) { if (t.value) db.set.swap[t.dataset.swap] = t.value; else delete db.set.swap[t.dataset.swap]; save(); }
    if (t.id === 'lg-w' || t.id === 'lg-r') setLog(t.id.slice(3), parseFloat(t.value.replace(',', '.')) || 0);
    if (t.id === 'imp' && t.files[0]) { let raw; try { raw = JSON.parse(await t.files[0].text()); } catch { /* aşağıda bildirilir */ } t.value = ''; if (!Array.isArray(raw?.sessions)) { $('#impmsg').textContent = 'Bu dosya bir yedek dosyası değil.'; return; } if (!confirm('Bu cihazdaki kayıtların yerine yedek yüklensin mi?')) return; db = clean(raw); save(); show('settings', true); $('#impmsg').textContent = `${db.sessions.length} antrenman yüklendi.`; }
  });
  document.addEventListener('submit', e => {
    e.preventDefault(); const val = id => parseFloat($(id).value.replace(',', '.'));
    if (e.target.id === 'goal') return saveGoal();
    if (e.target.id === 'xf') {
      const k = val('#xk'), p = val('#xp') || 0; if (!(k > 0 && k < 5000 && p >= 0 && p < 500)) { $('#xerr').textContent = 'Kaloriyi yaz. Bilmiyorsan paketin arkasına bak ya da yaklaşık gir.'; return; }
      food().items.push({ id: '', n: $('#xn').value.trim() || 'Diğer', kcal: Math.round(k), p: Math.round(p), q: 1 }); save(); show('food', true); return ate('Eklendi');
    }
    if (e.target.id !== 'kg') return;
    const v = val('#kgin'), bel = val('#bel');
    if (!(v >= 30 && v <= 300)) { $('#kgerr').textContent = '30 ile 300 arasında bir kilo yaz.'; return; }
    if (bel && !(bel >= 40 && bel <= 200)) { $('#kgerr').textContent = 'Bel ölçünü santimetre olarak yaz.'; return; }
    addWeight(v, bel); show('progress', true);
  });
  document.addEventListener('keydown', e => { if (!P || P.done || sheet.open || /INPUT|SELECT|BUTTON/.test(e.target.tagName)) return; if (e.code === 'Space') { e.preventDefault(); act.stage(); } if (e.key === 'Enter') act.done(); if (e.key === 'ArrowRight') act.skip(); if (e.key === 'ArrowLeft') act.prev(); });

  let shown = key(); document.addEventListener('visibilitychange', () => { if (!document.hidden && !P && !sheet.open && shown !== key()) { shown = key(); show(tab, true); } });
  show(); requestAnimationFrame(frame);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    // yeni sürüm hazır olunca yenile; antrenman sürüyorsa bitmesini bekle
    if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (P || sheet.open) stale = true; else location.reload(); });
    navigator.serviceWorker.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (stale && !P) location.reload(); else r.update().catch(() => { }); })).catch(() => { });
  }
})();
