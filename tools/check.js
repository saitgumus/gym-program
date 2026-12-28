#!/usr/bin/env node
/* Programı denetler, sw.js sürümünü günceller, özet basar. --ci: yazmaz, sürüm eskiyse hata verir. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), at = f => path.join(root, f);
const { EX, PLAN, PROGRAM, buildSteps, estimate } = require('../js/engine.js'), { Figure } = require('../js/figures.js'), { FOODS, MENU } = require('../js/meals.js');
const errs = [], bad = (w, m) => errs.push(`${w}: ${m}`), pos = v => Number.isInteger(v) && v > 0;
const TYPES = { seq: ['items'], rounds: ['rounds', 'items'], sets: ['ex', 'sets', 'reps', 'rest'], emom: ['rounds', 'items'], interval: ['rounds', 'on', 'off', 'items'], amrap: ['secs', 'items'], fortime: ['items'] };

for (const [id, e] of Object.entries(EX)) {
  for (const f of ['n', 'tr', 'm', 'x']) if (!e[f]) bad(`Hareket ${id}`, `${f} eksik`);
  if (!(e.tempo > 0)) bad(`Hareket ${id}`, 'tempo eksik');
  if (e.c?.length !== 3) bad(`Hareket ${id}`, 'c tam 3 ipucu olmalı');
  if (!Figure.ids.includes(id) && !Figure.ids.includes(e.fig)) bad(`Hareket ${id}`, 'animasyon yok: figures.js içine ekle ya da fig ile benzerini göster');
  for (const a of e.alt || []) if (!EX[a]) bad(`Hareket ${id}`, `alt içinde bilinmeyen hareket: ${a}`);
}
for (const f of ['id', 'rev', 'name']) if (!PLAN[f]) bad('PLAN', `${f} eksik`);
if (new Set(PROGRAM.map(d => d.id)).size !== PROGRAM.length) bad('PLAN', 'aynı gün id iki kez kullanılmış');
if (!PROGRAM.some(d => !d.extra)) bad('PLAN', 'en az bir antrenman günü gerekli');
function item(w, it, timed) {
  if (!EX[it?.ex]) return bad(w, `bilinmeyen hareket: ${it?.ex}`);
  const n = ['reps', 'secs', 'cal'].filter(k => k in it);
  if (timed ? n.length : n.length !== 1 || !pos(it[n[0]])) bad(w, `${it.ex}: ${timed ? 'interval içinde miktar yazılmaz' : 'reps, secs ya da cal alanlarından tam biri gerekli'}`);
  return n[0];
}
for (const d of PROGRAM) for (const short of [false, true]) {
  const w0 = `${d.id}${short ? ' (kısa)' : ''}`;
  if (!d.id || !d.name || !d.sub) bad(w0, 'id, name ve sub gerekli');
  if (!EX[d.fig]) bad(w0, `fig bilinmiyor: ${d.fig}`);
  if (!d.blocks?.length) { bad(w0, 'blok yok'); continue; }
  d.blocks.map(b => short && 'short' in b ? b.short && { ...b, ...b.short } : b).filter(Boolean).forEach(b => {
    const w = `${w0} > ${b.name || '(adsız blok)'}`;
    if (!b.name) bad(w, 'name eksik');
    if (!['warm', 'power', 'metcon', 'core', 'cool'].includes(b.k)) bad(w, `k geçersiz: ${b.k}`);
    if (!TYPES[b.type]) return bad(w, `type geçersiz: ${b.type}`);
    for (const f of TYPES[b.type]) if (f === 'ex' ? !EX[b.ex] : f === 'items' ? !b.items?.length : !pos(b[f])) bad(w, `${f} eksik ya da geçersiz`);
    for (const it of b.items || []) {
      const kind = item(w, it, b.type === 'interval');
      // bu üç tipte süreyi blok yönetir
      if (kind === 'secs' && ['emom', 'amrap', 'fortime'].includes(b.type)) bad(w, `${it.ex}: ${b.type} içinde secs kullanılamaz`);
      if (b.type === 'emom' && it.reps && it.reps * EX[it.ex]?.tempo > 55) bad(w, `${it.ex}: ${it.reps} tekrar bir dakikaya sığmıyor`);
    }
    if (b.between) item(w, b.between);
  });
}
const foods = FOODS.flatMap(g => g.items), food = Object.fromEntries(foods.map(f => [f.id, f]));
if (Object.keys(food).length !== foods.length) bad('Yemek', 'aynı id iki kez kullanılmış');
for (const f of foods) if (!f.id || !f.n || !f.por || !pos(f.kcal) || !(f.p >= 0) || f.p * 4 > f.kcal) bad(`Yemek ${f.id}`, 'alan eksik ya da kalori/protein tutarsız');
if (MENU.length !== 7) bad('MENU', '7 gün olmalı');
const totals = MENU.map((d, i) => { const w = `MENU ${i}`; if (d.length !== 3) bad(w, '3 bölüm olmalı'); let k = 0, p = 0; for (const [id, q] of d.flatMap(Object.entries)) { if (!food[id] || !(q > 0)) { bad(w, `bilinmeyen yemek: ${id}`); continue; } k += food[id].kcal * q; p += food[id].p * q; } if (k > 1850 || k < 1500 || p < 115) bad(w, `${k} kcal, ${p} g protein: 1500–1850 kcal ve en az 115 g olmalı`); return `${Math.round(k)}/${Math.round(p)}`; });
if (errs.length) { console.error('HATA\n- ' + [...new Set(errs)].join('\n- ')); process.exit(1); }

const sw = fs.readFileSync(at('sw.js'), 'utf8'), files = eval(sw.match(/FILES = (\[.*?\])/s)[1]), h = crypto.createHash('sha256');
for (const f of files) if (f !== './') h.update(fs.readFileSync(at(f)));
const next = sw.replace(/CACHE = '.*?'/, `CACHE = 'antrenman-${h.digest('hex').slice(0, 10)}'`);
if (next !== sw) {
  if (process.argv.includes('--ci')) { console.error('HATA\n- sw.js sürümü eski: node tools/check.js çalıştırıp sonucu commit et'); process.exit(1); }
  fs.writeFileSync(at('sw.js'), next);
}
console.log(`${PLAN.name} (${PLAN.id}, ${PLAN.rev})`);
for (const d of PROGRAM) console.log(`  ${d.id.padEnd(6)} ${d.name}: tam ${estimate(d, false)} dk, kısa ${estimate(d, true)} dk, ${buildSteps(d, false).length} adım`);
console.log(`  Menü (Paz-Cmt, kcal/protein): ${totals.join(' ')}`);
console.log('Tamam.');
