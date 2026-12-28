/* Hareket animasyonları: iskelet + iki kemikli IK. Dış görsel yok, çevrimdışı çalışır.
   Poz alanları: h kalça, t gövde açısı (0 dik, + öne), a/a2 el (omuza göre), A/A2 el (mutlak),
   f/f2 ayak bileği, ft/ft2 ayak açısı, n baş açısı, c omurga kavsi, al/ll kol/bacak kısalması,
   k/e diz/dirsek yönü, R eli gövdeyle döndür. İkinci uzuv verilmezse birincisi kopyalanır. */
const Figure = (() => {
  const L = { thigh: 37, shin: 36, torso: 46, up: 25, fore: 24 }, rad = Math.PI / 180;
  const stand = { h: [120, 98], t: 0, a: [5, 47], f: [117, 170], f2: [123, 170] };
  const P = o => ({ ...stand, ...o });
  // Ayak bileği ve omuz yüksekliğinden düz vücut hattı (plank ailesi)
  const line = (ax, ay, sy, o = {}) => {
    const len = 119, dy = ay - sy, dx = Math.sqrt(len * len - dy * dy), q = 73 / len;
    return { h: [ax + dx * q, ay - dy * q], t: Math.atan2(dx, dy) / rad, f: [ax, ay], ft: 65, ...o };
  };
  const hold = (a, b) => [[0, a], [.45, b], [.55, b], [.95, a]];
  const seq = (...p) => p.map((x, i) => [i / p.length, x]);
  const swap = p => ({ ...p, a: p.a2 || p.a, a2: p.a, A: p.A2 || p.A, A2: p.A, f: p.f2 || p.f, f2: p.f, ft: p.ft2 ?? p.ft, ft2: p.ft });

  const squat = o => ({ h: [92, 140], t: 38, a: [46, -2], f: [117, 170], f2: [123, 170], ...o });
  const four = o => ({ h: [100, 134], t: 80, A: [146, 173], f: [65, 172], ft: 180, ...o });
  const deadbug = { h: [125, 164], t: -90, a: [0, -47], a2: [4, -47], f: [162, 127], f2: [160, 129], ft: -60 };
  const crouch = P({ h: [94, 138], t: 74, A: [150, 173], f: [112, 170], f2: [116, 170] });
  const plank = o => line(40, 164, 126, { A: [153, 173], ...o });
  const elbow = o => line(45, 166, 148, { A: [184, 173], e: -1, ...o });
  const lungeA = P({ h: [120, 132], a: [3, 47], f: [152, 170], f2: [84, 162], ft: 0, ft2: 55 });
  const gait = (fs, arms, hip, t) => fs.map((f, i) => {
    const j = (i + fs.length / 2) % fs.length;
    return [i / fs.length, { h: [118, hip + (i % 2 ? 2 : 0)], t, f: f.slice(0, 2), ft: f[2], f2: fs[j].slice(0, 2), ft2: fs[j][2], a: arms(i / fs.length), a2: arms(i / fs.length + .5) }];
  });
  const ped = i => { const w = i / 8 * 2 * Math.PI; return [118 + 13 * Math.cos(w), 144 + 13 * Math.sin(w)]; };

  const sit = o => ({ h: [100, 132], t: -5, f: [140, 170], ...o }); // makinede oturuş
  const inc = [[140, 168, -14], [126, 170, 0], [112, 170, 0], [94, 163, 35], [104, 158, 25], [128, 164, 0]].map(([x, y, a]) => [x, y - (x - 118) * .14, a - 8]);

  const M = {
    chestpress: { kf: hold(sit({ a: [15, 14] }), sit({ a: [47, 8] })), prop: 'seat', lever: [104, 22] },
    shoulderpress: { kf: hold(sit({ a: [17, -3] }), sit({ a: [8, -47] })), prop: 'seat', lever: [58, 62] },
    latpull: { kf: hold(sit({ t: -3, a: [10, -47] }), sit({ t: -14, a: [17, -2] })), prop: 'latseat', eq: 'latbar' },
    legext: { kf: hold(sit({ A: [106, 134], f: [133, 168], ft: 0 }), sit({ A: [106, 134], f: [171, 124], ft: -62 })), prop: 'seat', roll: 1 },
    legcurl: { kf: hold(sit({ A: [106, 134], f: [171, 130], ft: -55 }), sit({ A: [106, 134], f: [122, 166], ft: 25 })), prop: 'seat', roll: -1 },
    cablerow: { kf: hold(P({ h: [112, 103], t: 4, a: [48, 6], f: [122, 170], f2: [100, 170] }), P({ h: [112, 103], t: -4, a: [4, 25], f: [122, 170], f2: [100, 170] })), eq: 'cable', anchor: 76 },
    pullthrough: { kf: hold(P({ h: [92, 110], t: 64, a: [-30, 37], n: -20 }), P({ a: [10, 46] })), eq: 'lowcable' },
    pushdown: { kf: hold(P({ t: 8, a: [26, 7] }), P({ t: 8, a: [9, 47] })), eq: 'hicable' },
    curl: { kf: hold(P({ a: [4, 47] }), P({ a: [21, 5] })), eq: 'db' },
    dbrdl: { kf: hold(P({ a: [9, 47] }), P({ h: [92, 106], t: 66, a: [3, 48], n: -18 })), eq: 'db' },
    splitsquat: { kf: hold(P({ h: [118, 105], a: [3, 47], f: [148, 170], f2: [84, 162], ft2: 55 }), P({ h: [116, 132], a: [3, 47], f: [148, 170], f2: [84, 162], ft2: 55 })), eq: 'db' },
    inclinepress: { kf: hold({ h: [128, 140], t: -50, a: [0, -48], f: [170, 170] }, { h: [128, 140], t: -50, a: [13, -15], f: [170, 170] }), eq: 'db', prop: 'incbench' },
    dbrow: { kf: hold(P({ h: [90, 110], t: 70, a: [0, 47], A2: [150, 140], f: [100, 170], f2: [84, 170], n: -15 }), P({ h: [90, 110], t: 70, a: [-18, 22], A2: [150, 140], f: [100, 170], f2: [84, 170], n: -15 })), eq: 'db', prop: 'sidebench' },
    hipthrust: { kf: hold({ h: [118, 162], t: -55.6, A: [113, 149], f: [160, 170] }, { h: [126, 136], t: -90, n: 25, A: [122, 123], f: [160, 170] }), eq: 'db', prop: 'backbench' },
    incline: { kf: gait(inc, p => [6 - Math.cos(p * 2 * Math.PI) * 17, 44], 98, 7), linear: 1, prop: 'treadmill' },
    airsquat: { kf: hold(P({ a: [12, 45] }), squat()) },
    backsquat: { kf: hold(P({ a: [-9, 1], R: 1, e: 1 }), squat({ a: [-9, 1], R: 1, e: 1 })), eq: 'bar' },
    goblet: { kf: hold(P({ a: [17, 14], R: 1 }), squat({ t: 26, h: [96, 140], a: [17, 14], R: 1 })), eq: 'dbv' },
    thruster: { kf: [[0, squat({ t: 24, h: [96, 140], a: [15, 4] })], [.3, P({ a: [15, 0] })], [.48, P({ a: [3, -48] })], [.6, P({ a: [3, -48] })], [.78, P({ a: [15, 0] })]], eq: 'kbup' },
    bench: { kf: hold({ h: [130, 132], t: -90, a: [2, -48], f: [170, 170] }, { h: [130, 132], t: -90, a: [10, -17], f: [170, 170] }), eq: 'bar', prop: 'bench' },
    press: { kf: hold(P({ a: [14, -2] }), P({ a: [1, -48] })), eq: 'bar' },
    bentrow: { kf: hold({ h: [96, 110], t: 62, a: [2, 48], f: [114, 170], n: -20 }, { h: [96, 110], t: 62, a: [-16, 25], f: [114, 170], n: -20 }), eq: 'bar' },
    deadlift: { kf: hold({ h: [88, 134], t: 57, a: [3, 48], f: [117, 170], n: -18 }, P({ a: [9, 47] })), eq: 'bar' },
    goodmorning: { kf: hold(P({ a: [-9, 1], R: 1, e: 1 }), P({ h: [98, 101], t: 72, a: [-9, 1], R: 1, e: 1, n: -15 })), eq: 'stick' },
    kbswing: { kf: [[0, P({ h: [92, 113], t: 64, a: [-32, 36], n: -20 })], [.2, P({ h: [108, 101], t: 25, a: [24, 42] })], [.38, P({ a: [48, 0] })], [.5, P({ a: [48, 0] })], [.72, P({ h: [108, 101], t: 25, a: [24, 42] })]], eq: 'kb', polar: 1 },
    pullapart: { front: 1, kf: hold(P({ a: [2, 3], al: .22, f: [110, 170], f2: [130, 170] }), P({ a: [-47, 0], a2: [47, 0], al: 1, f: [110, 170], f2: [130, 170] })), eq: 'band' },
    passthrough: { kf: [[0, P({ a: [18, 45] })], [.15, P({ a: [48, 4] })], [.3, P({ a: [8, -48] })], [.45, P({ a: [-40, -27] })], [.52, P({ a: [-44, 14] })], [.65, P({ a: [-40, -27] })], [.8, P({ a: [8, -48] })], [.92, P({ a: [48, 4] })]], eq: 'stick', polar: 1 },
    facepull: { kf: hold(P({ a: [48, -5], e: 1 }), P({ t: -3, a: [13, -14], e: 1 })), eq: 'cable' },
    ringrow: { kf: hold({ h: [104, 123], t: -50, A: [100, 58], f: [160, 170], ft: -45 }, { h: [121, 108], t: -32, A: [108, 62], f: [160, 170], ft: -45 }), eq: 'rings' },
    pullup: { kf: hold({ h: [116, 93], t: 0, A: [120, -2], f: [104, 162], ft: 55 }, { h: [114, 63], t: -4, A: [120, -2], f: [98, 130], ft: 55 }), eq: 'pullbar' },
    glutebridge: { kf: hold({ h: [110, 165], t: -90, A: [108, 173], f: [146, 170] }, { h: [104, 143], t: -118, n: 26, A: [108, 173], f: [146, 170] }), prop: 'mat' },
    catcow: { kf: hold(four({ c: 15, n: 45 }), four({ c: -11, n: -45 })), prop: 'mat' },
    birddog: { kf: [[0, four()], [.2, four({ f: [29, 128], a2: [48, -4], A2: null })], [.35, four({ f: [29, 128], a2: [48, -4], A2: null })], [.5, four()], [.7, four({ f2: [29, 128], ft2: 180, a: [48, -4], A: null, A2: [146, 173] })], [.85, four({ f2: [29, 128], ft2: 180, a: [48, -4], A: null, A2: [146, 173] })]], prop: 'mat' },
    deadbug: { kf: [[0, deadbug], [.2, { ...deadbug, f: [195, 158], ft: -40, a2: [-46, -10] }], [.32, { ...deadbug, f: [195, 158], ft: -40, a2: [-46, -10] }], [.5, deadbug], [.7, { ...deadbug, f2: [195, 158], ft2: -40, a: [-46, -10] }], [.82, { ...deadbug, f2: [195, 158], ft2: -40, a: [-46, -10] }]], prop: 'mat' },
    hollow: { kf: hold({ h: [112, 163], t: -68, a: [-42, -24], f: [182, 146], ft: -10 }, { h: [112, 163], t: -65, a: [-42, -26], f: [182, 143], ft: -10 }), prop: 'mat' },
    plank: { kf: hold(elbow(), elbow({ c: 2 })), prop: 'mat' },
    sideplank: { kf: hold(elbow({ a2: [2, -48], A2: null, ft: 40 }), elbow({ a2: [0, -48], A2: null, ft: 40, c: 1 })), prop: 'mat' },
    sideplankdip: { kf: hold(elbow({ a2: [2, -48], A2: null, ft: 40 }), elbow({ h: [117, 169], t: 63, a2: [2, -48], A2: null, ft: 40 })), prop: 'mat' },
    pushup: { kf: hold(plank(), line(38, 166, 160, { A: [153, 173] })), prop: 'mat' },
    shouldertap: { kf: [[0, plank()], [.2, plank({ A: [160, 132], A2: [153, 173] })], [.3, plank({ A: [160, 132], A2: [153, 173] })], [.5, plank()], [.7, plank({ A2: [160, 132] })], [.8, plank({ A2: [160, 132] })]], prop: 'mat' },
    burpee: { kf: [[0, P({})], [.16, crouch], [.3, plank()], [.42, line(38, 166, 163, { A: [153, 173] })], [.55, plank()], [.68, crouch], [.84, P({ h: [120, 86], a: [5, -48], f: [117, 158], f2: [123, 158], ft: 45 })]] },
    walkout: { kf: [[0, P({})], [.14, crouch], [.27, { ...crouch, h: [100, 134], f: [44, 164], ft: 60, ft2: 0 }], [.4, plank()], [.52, plank()], [.66, { ...crouch, h: [100, 134], f: [44, 164], ft: 60, ft2: 0 }], [.8, crouch]] },
    lunge: { kf: [[0, P({})], [.22, lungeA], [.3, lungeA], [.5, P({})], [.72, swap(lungeA)], [.8, swap(lungeA)]] },
    calfraise: { kf: hold(P({}), P({ h: [122, 87], f: [119, 160], f2: [125, 160], ft: 42 })) },
    stepup: { kf: [[0, P({ h: [96, 98], f: [94, 170], f2: [99, 170] })], [.18, P({ h: [104, 98], t: 12, f: [158, 142], f2: [99, 170], a: [-14, 45], a2: [26, 34] })], [.4, P({ h: [160, 70], f: [158, 142], f2: [163, 142] })], [.55, P({ h: [160, 70], f: [158, 142], f2: [163, 142] })], [.78, P({ h: [108, 98], t: 12, f: [158, 142], f2: [99, 170], ft2: 0 })]], prop: 'box' },
    row: { kf: [[0, { h: [114, 140], t: 24, A: [178, 104], f: [152, 152], ft: -30 }], [.2, { h: [82, 140], t: 8, A: [136, 100], f: [152, 152], ft: -30 }], [.36, { h: [80, 140], t: -20, A: [86, 112], f: [152, 152], ft: -30 }], [.44, { h: [80, 140], t: -20, A: [86, 112], f: [152, 152], ft: -30 }], [.62, { h: [82, 140], t: 14, A: [138, 106], f: [152, 152], ft: -30 }]], prop: 'rower' },
    bike: { kf: Array.from({ length: 8 }, (_, i) => { const s = Math.cos(i / 8 * 2 * Math.PI) * 7; return [i / 8, { h: [94, 91], t: 18, f: ped(i), f2: ped(i + 4), ft: 8, a: [35 + s, 16], a2: [35 - s, 16] }]; }), prop: 'bike', linear: 1 },
    run: { kf: gait([[140, 163, -12], [119, 170, 0], [94, 164, 38], [80, 142, 80], [96, 130, 70], [126, 146, 20]], p => { const s = Math.cos(p * 2 * Math.PI); return [4 - s * 22, 26 - s * 6]; }, 97, 9), linear: 1 },
    walk: { kf: gait([[140, 168, -14], [126, 170, 0], [112, 170, 0], [94, 163, 35], [104, 158, 25], [128, 164, 0]], p => [2 - Math.cos(p * 2 * Math.PI) * 17, 45], 98, 3), linear: 1 },
    quad: { kf: hold(P({ t: 5, f: [104, 104], ft: -150, A: [106, 100], a2: [42, 14], A2: null, f2: [121, 170], ft2: 0 }), P({ t: 3, f: [103, 101], ft: -150, A: [105, 98], a2: [42, 12], A2: null, f2: [121, 170], ft2: 0 })) },
    hamstring: { kf: hold(P({ h: [98, 103], t: 52, a: [6, 47], f: [154, 166], ft: -45, f2: [108, 170], ft2: 0 }), P({ h: [97, 104], t: 62, a: [6, 47], f: [154, 166], ft: -45, f2: [108, 170], ft2: 0 })) },
    chest: { kf: hold(P({ t: -2, a: [-24, 40] }), P({ t: -6, a: [-34, 32], n: -10 })) },
    shoulder: { front: 1, kf: hold(P({ a: [40, 8], a2: [-6, 9], al: .95, f: [110, 170], f2: [130, 170] }), P({ a: [44, 6], a2: [-2, 6], al: .95, f: [110, 170], f2: [130, 170] })) },
    lat: { front: 1, kf: hold(P({ t: 10, a: [22, -42], a2: [8, -46], f: [106, 170], f2: [134, 170] }), P({ h: [114, 98], t: 24, a: [34, -34], a2: [24, -40], f: [106, 170], f2: [134, 170] })) },
    hip9090: { kf: hold({ h: [106, 160], t: 8, a: [32, 32], f: [146, 172], ll: .72, f2: [68, 172], ft2: 180, ft: 0 }, { h: [106, 160], t: 32, a: [30, 26], f: [146, 172], ll: .72, f2: [68, 172], ft2: 180, ft: 0 }), prop: 'mat' },
    child: { kf: hold({ h: [88, 148], t: 98, A: [178, 173], f: [68, 172], ft: 180, n: 14, c: 5 }, { h: [85, 150], t: 98, A: [177, 173], f: [68, 172], ft: 180, n: 14, c: 8 }), prop: 'mat' },
    breath: { kf: [[0, { h: [122, 165], t: -90, A: [100, 155], a2: [-6, 8], A2: null, f: [160, 170], c: 0 }], ...[.333, .5].map(q => [q, { h: [122, 165], t: -90, A: [100, 148], a2: [-6, 8], A2: null, f: [160, 170], c: 7 }])], prop: 'mat' }
  };

  const mix = (a, b, q) => a + (b - a) * q, mix2 = (a, b, q) => [mix(a[0], b[0], q), mix(a[1], b[1], q)];
  const dir = t => [Math.sin(t * rad), -Math.cos(t * rad)];
  const shoulder = p => { const d = dir(p.t); return [p.h[0] + d[0] * L.torso, p.h[1] + d[1] * L.torso]; };
  function hand(p, two) { // elin mutlak konumu
    const abs = two ? (p.A2 === undefined ? p.A : p.A2) : p.A;
    if (abs) return abs;
    let r = two ? (p.a2 || p.a) : p.a; const s = shoulder(p);
    if (p.R) { const c = Math.cos(p.t * rad), n = Math.sin(p.t * rad); r = [r[0] * c - r[1] * n, r[0] * n + r[1] * c]; }
    return [s[0] + r[0], s[1] + r[1]];
  }
  const norm = p => ({ h: p.h, t: p.t, s: shoulder(p), w: hand(p), w2: hand(p, 1), f: p.f, f2: p.f2 || p.f, ft: p.ft || 0, ft2: p.ft2 ?? (p.ft || 0), n: p.n || 0, c: p.c || 0, al: p.al || 1, ll: p.ll || 1, e: p.e || -1 });
  for (const m of Object.values(M)) m.kf = m.kf.map(([t, p]) => [t, norm(p)]);

  function pose(m, ph) {
    ph = ((ph % 1) + 1) % 1;
    let i = m.kf.length - 1; while (i > 0 && m.kf[i][0] > ph) i--;
    const [t0, a] = m.kf[i], nx = m.kf[i + 1] || [1, m.kf[0][1]], b = nx[1];
    let q = (ph - t0) / (nx[0] - t0 || 1); if (!m.linear) q = q * q * (3 - 2 * q);
    const o = { e: a.e, t: mix(a.t, b.t, q), h: mix2(a.h, b.h, q) }, s = shoulder(o);
    // eller omuza göre karışır; böylece kol boyu korunur. Yerde/barda sabit eller mutlak kalır.
    const h = k => {
      const still = Math.hypot(a[k][0] - b[k][0], a[k][1] - b[k][1]) < 1; if (still) return a[k];
      const u = [a[k][0] - a.s[0], a[k][1] - a.s[1]], v = [b[k][0] - b.s[0], b[k][1] - b.s[1]];
      if (!m.polar) { const r = mix2(u, v, q); return [s[0] + r[0], s[1] + r[1]]; }
      let g = Math.atan2(v[1], v[0]) - Math.atan2(u[1], u[0]); // düz kolla yay çiz
      if (g > Math.PI) g -= 2 * Math.PI; if (g < -Math.PI) g += 2 * Math.PI;
      g = Math.atan2(u[1], u[0]) + g * q; const l = mix(Math.hypot(...u), Math.hypot(...v), q);
      return [s[0] + Math.cos(g) * l, s[1] + Math.sin(g) * l]; };
    o.s = s; o.w = h('w'); o.w2 = h('w2');
    o.f = mix2(a.f, b.f, q); o.f2 = mix2(a.f2, b.f2, q);
    for (const k of ['ft', 'ft2', 'n', 'c', 'al', 'll']) o[k] = mix(a[k], b[k], q);
    return o;
  }
  function ik(p, q, l1, l2, side) {
    let dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || .01;
    const m = Math.min(d, l1 + l2 - .01), end = [p[0] + dx / d * m, p[1] + dy / d * m];
    dx /= d; dy /= d; d = Math.max(m, Math.abs(l1 - l2) + .01);
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    return [[p[0] + dx * x + dy * h * side, p[1] + dy * x - dx * h * side], end];
  }
  const r1 = v => Math.round(v * 10) / 10;
  const ln = (a, b, w, c) => `<path d="M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}" stroke="${c}" stroke-width="${w}"/>`;
  const circ = (p, r, f, x = '') => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" fill="${f}" ${x}/>`;
  const K = { skin: '#e9a77c', far: '#b9754f', shirt: '#fff', shirtFar: '#d3d3d0', shorts: '#23262b', shortsFar: '#121417', shoe: '#ffc21a', shoeFar: '#c98f00', iron: '#1d2024', edge: '#8b9097', wood: '#d9b27a', wood2: '#a97f49' };

  function leg(hip, f, ft, ll, far, sg = 1) {
    const [kn, an] = ik(hip, f, L.thigh * ll, L.shin * ll, sg), mid = mix2(hip, kn, .62), a = ft * rad;
    const c = far ? K.far : K.skin, toe = [an[0] + Math.cos(a) * 13 * (sg < 0 ? -1 : 1), an[1] + Math.sin(a) * 13 + 3 * Math.cos(a)];
    return ln(hip, kn, 13, c) + ln(kn, an, 10.5, c) + ln(hip, mid, 16.5, far ? K.shortsFar : K.shorts) + ln([an[0], an[1] + 2 * Math.cos(a)], toe, 9, far ? K.shoeFar : K.shoe);
  }
  function arm(s, w, al, e, far) {
    const [el, ha] = ik(s, w, L.up * al, L.fore * al, e), c = far ? K.far : K.skin;
    return ln(s, el, 9.5, c) + ln(el, ha, 8, c) + ln(s, mix2(s, el, .5), 12, far ? K.shirtFar : K.shirt) + circ(ha, 4.8, c);
  }
  const plate = (p, r) => circ(p, r, K.iron) + circ(p, r - 4, 'none', `stroke="${K.edge}" stroke-width="1.5"`) + circ(p, r * .4, K.iron);
  const bell = (p, d) => { // çaydanlık: tutamak elde, gövde d yönünde
    const c = [p[0] + d[0] * 15, p[1] + d[1] * 15];
    return circ([p[0] + d[0] * 4, p[1] + d[1] * 4], 6.5, 'none', `stroke="${K.iron}" stroke-width="4"`) + circ(c, 10.5, K.iron) + circ([c[0] - 3, c[1] - 3], 3, '#5a6068');
  };

  function props(m, o, ph) {
    let b = '', f = '';
    const w = o.w, G = 178;
    if (m.prop === 'mat') b += `<rect x="18" y="${G - 1}" width="204" height="6" rx="3" fill="#0003"/>`;
    if (m.prop === 'bench') b += `<rect x="56" y="143" width="94" height="8" rx="4" fill="${K.iron}"/>` + ln([72, 150], [72, 175], 6, K.edge) + ln([136, 150], [136, 175], 6, K.edge);
    if (m.prop === 'box') b += `<rect x="142" y="150" width="62" height="${G - 150}" rx="2" fill="${K.wood}"/><path d="M142 164h62" stroke="${K.wood2}" stroke-width="1.5"/><rect x="142" y="150" width="62" height="5" fill="${K.wood2}"/>`;
    if (m.prop === 'rower') {
      b += ln([46, 158], [170, 158], 6, K.edge) + ln([54, 160], [54, 175], 5, K.iron) + circ([196, 140], 32, K.iron) + circ([196, 140], 25, 'none', `stroke="${K.edge}" stroke-width="2"`);
      for (let i = 0; i < 6; i++) { const a = ph * 12 + i * Math.PI / 3; b += ln([196, 140], [196 + 22 * Math.cos(a), 140 + 22 * Math.sin(a)], 3, K.edge); }
      b += `<rect x="${r1(o.h[0] - 14)}" y="149" width="28" height="7" rx="3.5" fill="${K.iron}"/>` + ln([150, 162], [160, 144], 5, K.iron) + ln(w, [186, 112], 1.8, K.iron);
      f += circ(w, 4.5, K.iron);
    }
    if (m.prop === 'bike') {
      b += circ([184, 138], 34, K.iron) + circ([184, 138], 28, 'none', `stroke="${K.edge}" stroke-width="2"`);
      for (let i = 0; i < 8; i++) { const a = ph * 6.283 + i * Math.PI / 4; b += ln([184, 138], [184 + 25 * Math.cos(a), 138 + 25 * Math.sin(a)], 3, K.edge); }
      b += ln([64, 175], [208, 175], 6, K.iron) + ln([90, 103], [104, 174], 6, K.edge) + ln([118, 146], [184, 138], 6, K.edge) + ln([136, 172], o.w2, 4, K.edge) + ln([80, 101], [104, 101], 8, K.iron) + circ([118, 148], 8, K.edge);
      f += ln([140, 168], w, 4, K.iron) + circ(w, 4.5, K.iron);
    }
    const post = (x, y) => ln([x, y], [x, 175], 7, K.iron);
    if (m.prop === 'seat' || m.prop === 'latseat') {
      if (m.prop === 'seat') b += `<rect x="28" y="60" width="24" height="116" rx="3" fill="${K.iron}"/>` + [0, 1, 2, 3, 4].map(i => ln([34, 112 + i * 12], [46, 112 + i * 12], 5, K.edge)).join('') + ln([82, 140], [78, 74], 9, K.iron);
      else b += post(196, -14) + ln([110, -14], [196, -14], 7, K.iron) + circ([146, 128], 7, K.iron) + ln([146, 128], [194, 128], 5, K.edge);
      b += `<rect x="76" y="141" width="50" height="8" rx="4" fill="${K.iron}"/>` + ln([98, 150], [98, 175], 7, K.edge);
      if (m.lever) { b += ln(m.lever, w, 5, K.edge) + ln([40, 62], m.lever, 5, K.edge); f += circ(w, 5, K.iron); }
      if (m.roll) { const q = o.ft * rad, p = [o.f[0] + Math.sin(q) * -2 + (m.roll > 0 ? 9 : -9) * Math.cos(q), o.f[1] - 7 + (m.roll > 0 ? 9 : -9) * Math.sin(q)]; b += ln([130, 140], p, 5, K.edge); f += circ(p, 7, K.iron); }
    }
    if (m.prop === 'incbench') b += ln([126, 153], [82, 116], 9, K.iron) + ln([126, 154], [152, 154], 9, K.iron) + ln([104, 138], [92, 175], 6, K.edge) + ln([140, 156], [140, 175], 6, K.edge);
    if (m.prop === 'sidebench') b += ln([128, 149], [212, 149], 9, K.iron) + ln([140, 154], [140, 175], 6, K.edge) + ln([200, 154], [200, 175], 6, K.edge);
    if (m.prop === 'backbench') b += ln([34, 150], [76, 150], 10, K.iron) + ln([40, 156], [40, 175], 6, K.edge) + ln([72, 156], [72, 175], 6, K.edge);
    if (m.prop === 'treadmill') b += `<path d="M84 188L196 172" stroke="${K.iron}" stroke-width="9"/>` + ln([188, 170], [178, 88], 6, K.edge) + ln([164, 88], [188, 82], 8, K.iron);
    if (m.eq === 'latbar') { b += ln([112, -14], w, 2, K.iron); f += circ(w, 5, K.iron); }
    if (m.eq === 'lowcable') b += post(22, 20) + ln(w, [24, 158], 2.5, K.iron);
    if (m.eq === 'hicable') { b += post(186, -14) + ln([160, -14], [186, -14], 6, K.iron) + ln([162, -12], w, 2.5, K.iron); f += circ(w, 4.5, K.iron); }
    const bellAt = (p, v) => { const e = q => [p[0] + (v ? 0 : q), p[1] + (v ? q : 0)]; return ln(e(-9), e(9), 4, K.edge) + ln(e(-10), e(-7), 13, K.iron) + ln(e(7), e(10), 13, K.iron); };
    if (m.eq === 'db') f += bellAt(w);
    if (m.eq === 'dbv') f += bellAt([w[0] + 3, w[1] + 4], 1);
    if (m.eq === 'bar') { b += plate(w, 20); f += circ(w, 4, K.edge); }
    if (m.eq === 'stick') f += circ(w, 4.6, K.wood, `stroke="${K.wood2}" stroke-width="1.5"`);
    if (m.eq === 'kb') { const d = [w[0] - o.s[0], w[1] - o.s[1]], n = Math.hypot(...d) || 1; f += bell(w, [d[0] / n, d[1] / n]); }
    if (m.eq === 'kbup') f += bell([w[0] + 2, w[1] - 2], [.25, .97]);
    if (m.eq === 'band') f += ln(o.w, o.w2, 4, K.iron);
    if (m.eq === 'cable') b += ln([222, 20], [222, 176], 7, K.iron) + ln(w, [222, m.anchor || 46], 3, K.iron);
    if (m.eq === 'rings') { b += ln([124, -20], w, 2.5, K.iron); f += circ(w, 6.5, 'none', `stroke="${K.wood}" stroke-width="3.5"`); }
    if (m.eq === 'pullbar') { b += ln([62, -2], [62, 176], 6, K.edge) + ln([62, -2], [122, -2], 6, K.edge); f += circ(w, 5, K.iron); }
    return [b, f];
  }

  /** id: hareket, ph: 0..1 döngü evresi → SVG içeriği */
  function draw(id, ph = 0) {
    const m = M[id] || M[EX[id].fig], o = pose(m, ph), d = dir(o.t), [back, fore] = props(m, o, ph);
    const s = o.s, nd = dir(o.t + o.n), head = [s[0] + d[0] * 6 + nd[0] * 14, s[1] + d[1] * 6 + nd[1] * 14], perp = [d[1], -d[0]];
    const mid = [(o.h[0] + s[0]) / 2 + perp[0] * o.c * 2, (o.h[1] + s[1]) / 2 + perp[1] * o.c * 2];
    const torso = `<path d="M${r1(o.h[0])} ${r1(o.h[1])}Q${r1(mid[0])} ${r1(mid[1])} ${r1(s[0])} ${r1(s[1])}" stroke="${K.shirt}" stroke-width="${m.front ? 30 : 21}"/>`;
    const neck = ln(s, head, 9, K.far), hair = [nd[0] * 3, nd[1] * 3];
    // saç: başın üstü ve arkası; bakış yönü okunur
    const face = m.front ? circ([head[0] + hair[0], head[1] + hair[1]], 11, '#3a2a20') + circ([head[0], head[1] + 1], 10, K.skin)
      : circ([head[0] + hair[0] * .9 + nd[1] * 2.6, head[1] + hair[1] * .9 - nd[0] * 2.6], 10.8, '#3a2a20') + circ([head[0] - nd[1] * 1.4, head[1] + nd[0] * 1.4], 10, K.skin);
    const shadow = `<ellipse cx="${r1((o.f[0] + o.f2[0] + o.h[0] * 2) / 4)}" cy="179" rx="${o.h[1] > 125 ? 70 : 42}" ry="4" fill="#0003"/>`;
    let body;
    if (m.front) {
      const c = Math.cos(o.t * rad), n = Math.sin(o.t * rad), sL = [s[0] - 15 * c, s[1] - 15 * n], sR = [s[0] + 15 * c, s[1] + 15 * n];
      const off = (w, x) => [w[0] - s[0] + x[0], w[1] - s[1] + x[1]], wl = off(o.w, sL), wr = off(o.w2, sR);
      const fr = m.eq === 'band' ? ln(wl, wr, 4, K.iron) : '';
      body = leg([o.h[0] - 7, o.h[1]], o.f, o.ft + 55, .99, 0, -1) + leg([o.h[0] + 7, o.h[1]], o.f2, o.ft2 + 55, .99, 0, 1) + neck + torso + ln(sL, sR, 14, K.shirt) + face + arm(sR, wr, o.al, 1, 0) + arm(sL, wl, o.al, -1, 0) + fr;
    } else body = arm(s, o.w2, o.al, o.e, 1) + leg(o.h, o.f2, o.ft2, o.ll, 1) + back + neck + torso + leg(o.h, o.f, o.ft, o.ll, 0) + face + arm(s, o.w, o.al, o.e, 0) + fore;
    return shadow + body;
  }
  const svg = (id, ph = .5, label = '') => `<svg class="fig" viewBox="8 -22 224 208" role="img" aria-label="${label}" fill="none" stroke-linecap="round" stroke-linejoin="round">${draw(id, ph)}</svg>`;
  return { draw, svg, ids: Object.keys(M) };
})();
if (typeof module !== 'undefined') module.exports = { Figure };
