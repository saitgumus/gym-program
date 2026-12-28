/* Programı oynatıcının adımlarına çevirir. */
if (typeof module !== 'undefined') Object.assign(globalThis, require('./exercises.js'), require('./plan.js'));
const PROGRAM = PLAN.days;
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
      for (const it of sides({ ex: b.ex, reps: b.reps })) add({ type: 'work', ...it, set: s, sets: b.sets, lead: LEAD, tag: `Set ${s}/${b.sets}` });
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
// İçerik değişti mi diye karşılaştırmak için kısa özet
const digest = o => { let h = 5381; for (const c of JSON.stringify(o)) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
if (typeof module !== 'undefined') module.exports = { EX, PLAN, PROGRAM, buildSteps, estimate, digest };
