(() => {
  const ID = 'm2-04';
  /* CLAIMSTONE: hex tactics for 4 tribes. Plant a claimstone and the land around it repaints into your tribe's ground.
     The unit that planted it is stuck until it pulls the stone back up. Link your stones to the centre crown to win.
     Same look family as Slidecrown (chunky hex tiles, tiny tribe units, dithered sea), mossy stone panels instead of wood. */

  // ---------- theme (moss stone + gold), set inside every draw and put back after ----------
  const MY = { edge: '#7a9a62', fill: 'rgba(10,20,16,0.92)', hot: GOLD };
  const themed = (fn) => (g, t) => { const s = { edge: THEME.edge, fill: THEME.fill, hot: THEME.hot }; Object.assign(THEME, MY); try { fn(g, t); } finally { Object.assign(THEME, s); } };
  const C = {}; const once = (k, f) => C[k] || (C[k] = f());
  const CREAM = '#eef2d6', MINT = '#5affd8', HEAD = '#1e3420', HL = '#3e5e34';
  const hsh = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const clamp = (v) => Math.max(0, Math.min(1, v));

  // ---------- tribes: [dark, main, light]; each tribe's ground letter ----------
  const TR = { tide: ['#1a4aa0', '#3a9aff', '#b0e4ff'], moss: ['#1a6a2a', '#4ad05a', '#b8ffc0'], dune: ['#9a5a10', '#ffa23a', '#ffdcaa'], ember: ['#9a1a2a', '#ff4a5a', '#ffb0b8'] };
  const GT = { T: 'tide', M: 'moss', D: 'dune', E: 'ember' };
  const TG = { tide: 'T', moss: 'M', dune: 'D', ember: 'E' };
  const TN = { tide: 'TIDE', moss: 'MOSS', dune: 'DUNE', ember: 'EMBER' };
  const ORDER = ['tide', 'moss', 'dune', 'ember'];
  const BITS = { M: ['#8ae070', '#3a9a3a'], D: ['#ffe0a0', '#eaa848'], T: ['#ffffff', '#a0e4ff'], E: ['#ffd04a', '#ff7a2a'] };

  // ---------- hex tiles: pointy top, 24 x 20 face, 3 px side (the Slidecrown tile shape) ----------
  const TER = {
    p: { top: ['#6a7a3a', '#9cac5a', '#d0dc92'], side: ['#8a6a3a', '#4e3a1e'] }, // wild land (nobody's)
    h: { top: ['#64743a', '#94a456', '#c8d48a'], side: ['#8a6a3a', '#4e3a1e'] }, // wild hills
    k: { top: ['#585c66', '#8a8e98', '#c4c8d2'], side: ['#6a6058', '#3a342e'] }, // bare rock (never repaints)
    M: { top: ['#164a22', '#2a7a34', '#5ab84e'], side: ['#6a4a2a', '#3a2814'] }, // moss: forest
    D: { top: ['#b0702a', '#eaa848', '#ffe0a0'], side: ['#9a6434', '#5a3418'] }, // dune: sand
    T: { top: ['#145e9a', '#2e94d8', '#a0e4ff'], side: ['#1a4a70', '#0e2c48'] }, // tide: flooded
    E: { top: ['#24161a', '#44282a', '#744234'], side: ['#3a2420', '#1e1210'] }, // ember: burnt
    c: { top: ['#b07a10', '#ffc830', '#fff0a0'], side: ['#8a5a10', '#5a3a08'] }, // the crown tile
  };
  const hw = (j) => (j < 6 ? 2 * j + 2 : j < 14 ? 12 : 2 * (19 - j) + 2);
  const inF = (i, j) => j >= 0 && j < 20 && i >= 12 - hw(j) && i < 12 + hw(j);
  const OX = 2, OY = 13; // face origin inside a tile picture (28 x 38)
  const TREE = ['..LL..', '.LLGD.', 'LGGGGD', 'LGGGDD', '.GDDD.', '..TT..'];
  const treePic = () => sprite(TREE, { L: '#8ae070', G: '#3a9a3a', D: '#1a5a24', T: '#5a3a1a' });

  function tilePic(k, fr) {
    fr = k === 'E' ? (fr || 0) : 0;
    return once('tile' + k + fr, () => {
      const d = TER[k] || TER.p, [c, x] = mk(28, 38), r = rng(k.charCodeAt(0) * 31 + 7);
      const filled = new Set(), key = (i, j) => i + ',' + j;
      for (let j = 0; j < 20; j++) for (let i = 0; i < 24; i++) if (inF(i, j)) filled.add(key(i, j));
      const side = [];
      for (let i = 0; i < 24; i++) { let yb = -1; for (let j = 19; j >= 0; j--) if (inF(i, j)) { yb = j; break; } for (let s = 1; s <= 3; s++) { side.push([i, yb + s, s]); filled.add(key(i, yb + s)); } }
      for (const kk of filled) { const [i, j] = kk.split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!filled.has(key(i + a, j + b))) P(x, OX + i + a, OY + j + b, OL); }
      for (const [i, j, s] of side) P(x, OX + i, OY + j, s === 3 ? d.side[1] : i < 12 ? (bay(i, j) < 0.3 ? d.side[1] : d.side[0]) : (bay(i, j) < 0.7 ? d.side[1] : d.side[0]));
      for (let j = 0; j < 20; j++) for (let i = 0; i < 24; i++) {
        if (!inF(i, j)) continue;
        let col = d.top[1];
        if (j > 12 && bay(i, j) < (j - 12) / 14) col = d.top[0];
        if (j < 6 && bay(i, j) < (6 - j) / 10) col = d.top[2];
        if (!inF(i - 1, j) || !inF(i, j - 1)) col = d.top[2];
        else if (!inF(i + 1, j) || !inF(i, j + 1)) col = d.top[0];
        P(x, OX + i, OY + j, col);
      }
      const inner = (i, j, n) => inF(i - n, j) && inF(i + n, j) && inF(i, j - n) && inF(i, j + n);
      const Q = (i, j, col) => P(x, OX + i, OY + j, col);
      if (k === 'p' || k === 'h') for (let n = 0; n < 7; n++) { const i = 4 + Math.floor(r() * 15), j = 4 + Math.floor(r() * 12); if (inner(i, j, 2)) { Q(i, j, d.top[2]); Q(i + 2, j, d.top[2]); Q(i + 1, j + 1, d.top[0]); } }
      if (k === 'h') for (const [cx, cy, rx] of [[8, 10, 5], [16, 13, 4]]) { ellipse(x, OX + cx, OY + cy, rx + 1, 3, OL); ellipse(x, OX + cx, OY + cy, rx, 2, d.top[0]); ellipse(x, OX + cx - 1, OY + cy - 1, rx - 1, 1, d.top[1]); Q(cx - 2, cy - 2, d.top[2]); Q(cx - 1, cy - 2, d.top[2]); }
      if (k === 'k') {
        polyOL(x, [[OX + 4, OY + 15], [OX + 6, OY + 7], [OX + 11, OY + 3], [OX + 18, OY + 5], [OX + 21, OY + 15]], '#8a8e98');
        poly(x, [[OX + 13, OY + 4], [OX + 18, OY + 5], [OX + 21, OY + 15], [OX + 14, OY + 15]], '#5a5e68');
        poly(x, [[OX + 6, OY + 8], [OX + 10, OY + 5], [OX + 10, OY + 7], [OX + 7, OY + 10]], '#c4c8d2'); Q(9, 5, '#ffffff');
      }
      if (k === 'M') {
        for (let n = 0; n < 6; n++) { const i = 3 + Math.floor(r() * 18), j = 4 + Math.floor(r() * 13); if (inner(i, j, 2)) { Q(i, j, d.top[2]); Q(i + 1, j, d.top[0]); } }
        Q(18, 15, '#ff5a4a'); Q(18, 16, '#f4e4c0'); Q(6, 14, '#ff5a4a'); Q(6, 15, '#f4e4c0');
        const tp = treePic(); for (const [a, b] of [[2, 1], [12, -1], [8, 6], [15, 5]]) x.drawImage(tp, OX + a, OY + b - 2);
      }
      if (k === 'D') for (const jj of [4, 8, 12, 16]) for (let i = 1; i < 23; i++) { const j = jj + Math.round(Math.sin(i * 0.55 + jj) * 1.2); if (inner(i, j, 1) && (i + jj) % 9 < 6) { Q(i, j, d.top[0]); Q(i, j - 1, d.top[2]); } }
      if (k === 'D') { R(x, OX + 17, OY + 6, 2, 5, '#3a8a3a'); P(x, OX + 16, OY + 7, '#3a8a3a'); P(x, OX + 19, OY + 8, '#3a8a3a'); P(x, OX + 17, OY + 6, '#7ad070'); }
      if (k === 'T') {
        for (const [i, j] of [[5, 6], [12, 11], [7, 15], [15, 4]]) { R(x, OX + i, OY + j, 4, 1, d.top[2]); R(x, OX + i + 1, OY + j + 1, 3, 1, d.top[0]); }
        for (const [i, j] of [[18, 9], [19, 10], [4, 11]]) { R(x, OX + i, OY + j - 3, 1, 4, '#3a9a3a'); P(x, OX + i, OY + j - 4, '#8ae070'); P(x, OX + i, OY + j + 1, '#0e3a5a'); }
        ellipse(x, OX + 11, OY + 4, 2, 1, '#2a7a3a'); P(x, OX + 10, OY + 3, '#6ac85a');
      }
      if (k === 'E') {
        const cracks = [[[3, 8], [6, 9], [8, 7], [11, 9], [13, 8]], [[12, 14], [15, 13], [17, 15], [20, 14]], [[7, 15], [9, 13], [10, 16]], [[15, 4], [17, 6], [19, 5]]];
        cracks.forEach((cr, n) => { for (let s = 0; s < cr.length - 1; s++) { const [a1, b1] = cr[s], [a2, b2] = cr[s + 1], m = Math.max(Math.abs(a2 - a1), Math.abs(b2 - b1)); for (let q = 0; q <= m; q++) { const i = Math.round(a1 + (a2 - a1) * q / m), j = Math.round(b1 + (b2 - b1) * q / m); Q(i, j, (n + fr) % 2 ? '#ff7a2a' : '#c8401a'); if ((q + n + fr) % 3 === 0) Q(i, j, '#ffd04a'); } } });
        for (let n = 0; n < 8; n++) { const i = 3 + Math.floor(r() * 18), j = 3 + Math.floor(r() * 14); if (inner(i, j, 1)) Q(i, j, '#6a5a5a'); }
      }
      if (k === 'c') { for (let j = 0; j < 20; j++) for (let i = 0; i < 24; i++) if (inner(i, j, 3) && !inner(i, j, 4)) { Q(i, j, d.top[0]); if (inF(i + 1, j + 1)) Q(i + 1, j + 1, d.top[2]); } Q(5, 5, '#ffffff'); }
      return c;
    });
  }
  // a tribe border laid on a tile (also the gold "picked" ring and the red "danger" ring)
  function rimPic(cols) {
    return once('rim' + cols.join(), () => {
      const [c, x] = mk(28, 38);
      for (let j = 0; j < 20; j++) for (let i = 0; i < 24; i++) {
        if (!inF(i, j)) continue;
        const e1 = !inF(i - 1, j) || !inF(i + 1, j) || !inF(i, j - 1) || !inF(i, j + 1);
        const e2 = !e1 && (!inF(i - 2, j) || !inF(i + 2, j) || !inF(i, j - 2) || !inF(i, j + 2));
        if (e1) P(x, OX + i, OY + j, (!inF(i + 1, j) || !inF(i, j + 1)) ? cols[0] : cols[1]);
        else if (e2 && bay(i, j) < 0.55) P(x, OX + i, OY + j, cols[2]);
      }
      return c;
    });
  }
  const GOLDR = ['#c89a1a', GOLD, '#fff0a0'], REDR = ['#9a1a1a', '#ff3a3a', '#ffb0a0'];
  // one tile half repainted: old ground below, new ground wiped in from the top, a white scan line at the edge
  const scratch = once('scr', () => mk(28, 38));
  function paintTile(g, X, Y, from, to, f, fr) {
    if (f <= 0) { g.drawImage(tilePic(from, fr), X - 2, Y - 13); return; }
    if (f >= 1) { g.drawImage(tilePic(to, fr), X - 2, Y - 13); return; }
    const [sc, sx] = scratch, h = Math.round(4 + f * 32), b = tilePic(to, fr);
    sx.clearRect(0, 0, 28, 38); sx.drawImage(tilePic(from, fr), 0, 0); sx.clearRect(0, 0, 28, h); sx.drawImage(b, 0, 0, 28, h, 0, 0, 28, h);
    sx.drawImage(tint(b, '#ffffff'), 0, h - 1, 28, 2, 0, h - 1, 28, 2);
    g.drawImage(sc, X - 2, Y - 13);
  }

  // ---------- sprites: tiny hooded tribe folk, claimstones, camps, the crown ----------
  const uPal = (tr) => { const T = TR[tr]; return { D: T[0], B: T[1], L: T[2], S: '#f4c48c', s: '#c4865a', K: '#2a1610', M: '#eef0f6', m: '#8a92a8', T: '#9a6430', t: '#5a3418', G: '#c8ccd6', g: '#6e7280', W: '#ffffff' }; };
  const SPEAR = [
    '.....D....M.',
    '....DBD..MWm',
    '...DBLBD..T.',
    '...SSSSs..T.',
    '...SKSKs..T.',
    '...DsSsD..T.',
    '..DBLBBBDST.',
    '..BLBBBBD.T.',
    '..DLBGBBD.T.',
    '...DBBBD..T.',
    '...DDDDD..T.',
    '....t..t....',
    '...KK..KK...',
  ];
  const SLING = [
    '.....D......',
    '....DBD.....',
    '...DBLBD....',
    '...SSSSs....',
    '...SKSKs..K.',
    '...DsSsD.K.K',
    '..DBLBBBSK..',
    '..BLBBBBD...',
    '..DLBGBBD...',
    '...DBBBD....',
    '...DDDDD....',
    '....t..t....',
    '...KK..KK...',
  ];
  const CARRY = [
    '.ggg..D.....',
    'gGGGg.DBD...',
    'gGLGgDBLBD..',
    'gLWLgSSSSs..',
    'gGLGgSKSKs..',
    'gGLGgDsSsD..',
    'gGGGgBLBBBS.',
    'gGGgBLBBBBD.',
    '.gggDLBGBBD.',
    '....DBBBBD..',
    '....DDDDDD..',
    '.....t..t...',
    '....KK..KK..',
  ];
  const KNEEL = [
    '....D.....',
    '...DBD....',
    '..DBLBD...',
    '..SSSSs...',
    '..SKSKs...',
    '..DsSsD...',
    '.DBLBBBSS.',
    '.BLBBBBD..',
    '.DLBGBBD..',
    '.ttDBBBD..',
    'KKttDDDD..',
  ];
  const unitPic = (kind, tr, fl) => once('u' + kind + tr + (fl ? 'f' : ''), () => { const p = sprite(kind === 'sling' ? SLING : kind === 'carry' ? CARRY : kind === 'kneel' ? KNEEL : SPEAR, uPal(tr)); return fl ? flip(p) : p; });
  const CAMP = [
    '......t.WW..',
    '......tWLL..',
    '......t.....',
    '....DDDt....',
    '...DLLBBD...',
    '..DLLBBBBD..',
    '.DLLBBBBBBD.',
    '.DLBBKKBBBD.',
    '.DBBBKKBBDD.',
    '..ttTKKTtt..',
  ];
  const campPic = (tr) => once('camp' + tr, () => sprite(CAMP, { ...uPal(tr), W: '#ffffff', L: TR[tr][2] }));
  // a claimstone: a standing stone with a tribe rune; k = pixel scale of its shape (outline stays 1 px)
  const stonePic = (tr, k) => once('st' + tr + k, () => {
    const o = 2, [c, x] = mk(8 * k + 5, 14 * k + 5), S = (pts) => pts.map(([a, b]) => [o + a * k, o + b * k]), T = TR[tr];
    polyOL(x, S([[1, 14], [0, 5], [1, 1.5], [4, 0], [7, 1.5], [8, 5], [8, 14]]), '#8a8e9a');
    poly(x, S([[5, 0.6], [7, 1.5], [8, 5], [8, 14], [5.6, 14], [6, 4]]), '#585c6a');
    poly(x, S([[1, 2.4], [2.6, 1], [2.6, 11], [1, 12]]), '#c8ccd6');
    if (k > 1) { poly(x, S([[0.2, 11], [3, 12], [5, 14], [0.5, 14]]), '#3a8a3a'); poly(x, S([[0.3, 12], [2, 12.8], [3, 14], [0.5, 14]]), '#7ad070'); P(x, o + 2 * k, o + 1 * k + 1, '#ffffff'); }
    else P(x, o + 2, o + 2, '#ffffff');
    for (const [a, b, col] of [[4, 4, T[2]], [3, 5, T[1]], [5, 5, T[1]], [4, 6, '#ffffff'], [4, 7, T[2]], [4, 8, T[1]], [3, 9, T[1]], [5, 9, T[1]], [4, 10, T[0]]]) R(x, o + a * k - (k > 1 ? 1 : 0), o + b * k, k > 1 ? k + 1 : 1, k, col);
    return c;
  });
  const CROWN = ['L....L....L', 'YL..LYL..LY', 'YYL.YYY.LYY', 'YYYYYYYYYYD', 'YRYYYBYYYRD', 'YYYYYYYYYYD', 'DDDDDDDDDDD'];
  const crownPic = () => sprite(CROWN, { L: '#fff0a0', Y: '#ffc830', D: '#b07a10', R: '#ff4a5a', B: '#3a9aff' });
  const bigCrown = () => once('bigcrown', () => {
    const [c, x] = mk(40, 32), o = 3;
    polyOL(x, [[o, 26], [o, 8], [o + 8, 16], [o + 17, 3], [o + 26, 16], [o + 34, 8], [o + 34, 26]], '#ffc830');
    poly(x, [[o + 17, 3], [o + 26, 16], [o + 34, 8], [o + 34, 26], [o + 19, 26]], '#e0a020');
    poly(x, [[o + 1, 10], [o + 3, 12], [o + 3, 19], [o + 1, 19]], '#fff0a0');
    R(x, o, 19, 35, 8, OL); R(x, o + 1, 20, 33, 6, '#d8941a'); R(x, o + 1, 20, 33, 2, '#fff0a0'); R(x, o + 1, 24, 33, 2, '#9a6410');
    for (const [gx, tr] of [[6, 'moss'], [13, 'tide'], [21, 'dune'], [28, 'ember']]) orb(x, o + gx, 23, 2, TR[tr]);
    for (const gx of [0, 17, 34]) orb(x, o + gx, gx === 17 ? 3 : 8, 2, ['#b07a10', '#ffd23a', '#ffffff']);
    return c;
  });
  const LOCK = ['.KKK.', 'K...K', 'K...K', 'YYYYY', 'YYkYY', 'YYkYY', 'YYYYY'];
  const lockPic = () => sprite(LOCK, { K: '#c8ccd6', Y: GOLD, k: '#5a3a08' });
  const SHARD = ['..L..', '.LMm.', 'LMMmm', 'LMMmm', '.Mmm.', '..m..'];
  const shardPic = () => sprite(SHARD, { L: '#e0fff4', M: MINT, m: '#1a9a8a' });
  const MH = ['..LLB..', '.LLBBB.', 'LLBBBBD', 'LBBBBDD', 'BBBBDDD', '.BBDDD.', '..DDD..'];
  const miniHex = (cols) => once('mh' + cols.join(), () => sprite(MH, { L: cols[2], B: cols[1], D: cols[0] }));
  const MINI = { p: TER.p.top, h: TER.h.top, k: TER.k.top, M: ['#164a22', '#2e8a38', '#6ac85a'], D: ['#b0702a', '#eaa848', '#ffe0a0'], T: ['#145e9a', '#3a9ae0', '#a0e4ff'], E: ['#3a1a1a', '#7a3020', '#ff7a2a'], c: TER.c.top };

  // ---------- backdrops ----------
  const SEA = { base: '#0c3850', blobs: ['#10465e', '#082e46', '#145270'], specks: ['#164e68', '#113c56'], dots: [], seed: 41 };
  const wavePic = () => once('waves', () => { const [c, x] = mk(256, 256), r = rng(57); for (let i = 0; i < 150; i++) { const wx = Math.floor(r() * 250), wy = Math.floor(r() * 254) + 1, col = r() < 0.25 ? '#4a9ab8' : '#226c8c', w = 2 + Math.floor(r() * 3); R(x, wx + 1, wy, w, 1, col); P(x, wx, wy - 1, col); P(x, wx + w + 1, wy - 1, col); } return c; });
  const GL = once('glints', () => { const r = rng(15); return Array.from({ length: 40 }, () => [Math.floor(r() * 320), Math.floor(r() * 180), r() * 3]); });
  function sea(g, t, cx, cy) {
    ground(g, cx, cy, 320, 180, SEA);
    const wp = wavePic(), ox = -(((Math.round(cx * 0.65 + t * 3)) % 256) + 256) % 256, oy = -(((Math.round(cy * 0.65)) % 256) + 256) % 256;
    for (let x = ox; x < 320; x += 256) for (let y = oy; y < 180; y += 256) g.drawImage(wp, x, y);
    for (const [x, y, ph] of GL) { const k = (t * 0.7 + ph) % 3; if (k < 0.9) { R(g, x, y, k < 0.45 ? 3 : 2, 1, '#bfefff'); if (k < 0.3) P(g, x + 1, y - 1, '#ffffff'); } }
  }
  const shadowPic = (w, h) => once('sh' + w + 'x' + h, () => { const [c, x] = mk(w, h); blob(x, w / 2, h / 2, w / 2, h / 2, '#03141e', 1.6); return c; });
  const glowPic = (r, col, k) => once('glow' + r + col + k, () => { const [c, x] = mk(r * 2 + 2, r * 2 + 2); blob(x, r + 1, r + 1, r, r, col, k || 1.1); return c; });

  // ---------- the board ----------
  const tilePos = (bx, by, c, r) => [bx + c * 26 + (r & 1) * 13, by + r * 17];
  const cube = (c, r) => { const x = c - (r - (r & 1)) / 2; return [x, r, -x - r]; };
  const hdist = (a, b) => { const p = cube(a[0], a[1]), q = cube(b[0], b[1]); return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])); };
  // a glowing link: dark 4 px bed, a 2 px core with light marching along it. frac < 1 draws it part way (growing)
  function link(g, x0, y0, x1, y1, T, t, frac, dim) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.abs(dx), Math.abs(dy)), m = Math.round(n * (frac === undefined ? 1 : clamp(frac)));
    if (m < 1) return;
    g.fillStyle = OL; for (let i = 0; i <= m; i++) g.fillRect(Math.round(x0 + dx * i / n) - 1, Math.round(y0 + dy * i / n) - 1, 4, 4);
    const sh = Math.floor(t * 18);
    for (let i = 0; i <= m; i++) { const ph = ((i - sh) % 9 + 9) % 9; if (dim && ph > 1 && i % 4 > 1) continue; g.fillStyle = dim ? T[0] : ph < 2 ? '#ffffff' : ph < 4 ? T[2] : T[1]; g.fillRect(Math.round(x0 + dx * i / n), Math.round(y0 + dy * i / n), 2, 2); }
    if (m < n) { const x = Math.round(x0 + dx * m / n), y = Math.round(y0 + dy * m / n); put(g, glowPic(6, T[2], 0.9), x + 1, y + 1); R(g, x - 1, y, 4, 2, '#ffffff'); R(g, x, y - 1, 2, 4, '#ffffff'); }
  }
  function drawObj(g, t, ob, X, Y) {
    const b = ob.still ? 0 : bob(t + ob.c * 0.7 + ob.r, 3, 1);
    if (ob.k === 'crown') { put(g, glowPic(12, '#fff0a0', 0.7), X + 12, Y + 3); put(g, crownPic(), X + 12, Y + 2 + bob(t, 2.5, 1)); if (anim(t, 3, 4) === 0) P(g, X + 8, Y - 1, '#ffffff'); return; }
    if (ob.k === 'camp') { const p = campPic(ob.tr); g.drawImage(p, X + 12 - (p.width >> 1), Y + 14 - p.height); return; }
    if (ob.k === 'stone' || ob.k === 'plant') {
      const sx = ob.k === 'plant' ? X + 17 : X + 12, sp = stonePic(ob.tr, 1);
      if (ob.lit !== false) put(g, glowPic(9, TR[ob.tr][1], anim(t, 3, 2) ? 0.55 : 0.75), sx, Y + 6);
      ellipse(g, sx, Y + 13, 4, 1, 'rgba(0,0,0,0.35)');
      g.drawImage(sp, sx - (sp.width >> 1), Y + 15 - sp.height);
      if (ob.k === 'stone') return;
      // the planter, kneeling with a hand on the stone: rooted to the tile
      const kp = unitPic('kneel', ob.tr), ux = X + 8;
      R(g, ux - 6, Y + 13, 3, 1, '#5a3418'); R(g, ux + 3, Y + 13, 3, 1, '#5a3418'); P(g, ux - 7, Y + 14, '#5a3418'); P(g, ux + 6, Y + 14, '#5a3418'); P(g, ux - 2, Y + 14, '#3a2010');
      const fl = ob.flash && anim(t, 12, 2) === 0;
      g.drawImage(fl ? tint(kp, '#ffffff') : kp, Math.round(ux - kp.width / 2), Y + 14 - kp.height);
      if (ob.lock !== false) g.drawImage(lockPic(), ux - 3, Y - 12 + bob(t, 3, 1));
      if (ob.hp !== undefined) hpBar(g, X + 3, Y + 16, ob.hp, ob.tr === 'tide');
      return;
    }
    ellipse(g, X + 12, Y + 13, 5, 1, 'rgba(0,0,0,0.35)');
    const p = unitPic(ob.k, ob.tr, ob.fl), fl = ob.flash && anim(t, 12, 2) === 0, dx = ob.dx || 0;
    g.drawImage(fl ? tint(p, '#ffffff') : p, Math.round(X + 12 - p.width / 2 + dx), Math.round(Y + 14 - p.height + b));
    if (ob.hp !== undefined) hpBar(g, X + 6, Y + 16, ob.hp, ob.tr === 'tide');
  }
  function hpBar(g, x, y, f, you) { const w = 12; R(g, x, y, w, 3, OL); R(g, x + 1, y + 1, w - 2, 1, '#3a1a1a'); R(g, x + 1, y + 1, Math.round((w - 2) * f), 1, you ? '#5aff7a' : '#ff6a5a'); }
  // map: rows of ground letters ('.' = sea). o.paint: { c, r, to, p, rad } repaints a ring; o.links: [[c, r, c2, r2, tribe, frac, dim]];
  // o.objs: [{ c, r, k, tr }]; o.rings: [[c, r, cols]] extra rims; o.noRim: tribe borders off
  function drawBoard(g, t, bx, by, map, o) {
    o = o || {}; const fr = anim(t, 3, 2), pp = o.paint, fx = [];
    for (let r = 0; r < map.length; r++) for (let c = 0; c < map[r].length; c++) {
      const k = map[r][c]; if (k === '.') continue;
      const [X, Y] = tilePos(bx, by, c, r); let to = k, f = 1;
      if (pp && k !== 'c' && k !== 'k') { const d = hdist([c, r], [pp.c, pp.r]); if (d <= pp.rad) { to = pp.to; f = clamp((pp.p - 0.2 - d * 0.35) / 0.4); fx.push([X, Y, d, c, r]); } }
      paintTile(g, X, Y, k, to, f, fr);
      const own = GT[f >= 1 ? to : k]; if (own && !o.noRim) g.drawImage(rimPic(TR[own]), X - 2, Y - 13);
    }
    for (const [c, r, cols, blink] of o.rings || []) if (!blink || anim(t, 3, 2) === 0) { const [X, Y] = tilePos(bx, by, c, r); g.drawImage(rimPic(cols), X - 2, Y - 13); }
    for (const [c, r, c2, r2, tr, frac, dim] of o.links || []) { const [x0, y0] = tilePos(bx, by, c, r), [x1, y1] = tilePos(bx, by, c2, r2); link(g, x0 + 12, y0 + 8, x1 + 12, y1 + 8, TR[tr], t, frac, dim); }
    for (let r = 0; r < map.length; r++) for (const ob of o.objs || []) if (ob.r === r) { const [X, Y] = tilePos(bx, by, ob.c, ob.r); drawObj(g, t, ob, X, Y); }
    // repaint juice: a ring of light spreading out, bits of the new ground popping up off each tile as it turns
    if (pp) {
      const [sx, sy] = tilePos(bx, by, pp.c, pp.r), T = TR[GT[pp.to]], bits = BITS[pp.to];
      const rr = (pp.p - 0.15) * 70; if (rr > 0 && rr < 80) for (let a = 0; a < 56; a++) { const an = a / 56 * Math.PI * 2; if ((a + anim(t, 12, 2)) % 2) continue; R(g, sx + 12 + Math.cos(an) * rr, sy + 9 + Math.sin(an) * rr * 0.62, 2, 1, rr < 40 ? '#ffffff' : T[2]); }
      for (const [X, Y, d, c, r] of fx) {
        const age = pp.p - (0.6 + d * 0.35); if (age < 0 || age > 0.8) continue;
        for (let i = 0; i < 6; i++) { const h1 = hsh(i + c * 7 + r * 13), h2 = hsh(i * 3 + c + r * 5 + 1), px = X + 12 + (h1 - 0.5) * 20 * (0.4 + age), py = Y + 8 - age * (14 + h2 * 14) + age * age * 18; if (age > 0.6 && i % 2) continue; R(g, px, py, h2 < 0.5 ? 2 : 1, h2 < 0.5 ? 2 : 1, bits[i % 2]); }
      }
    }
  }

  // ---------- UI bits ----------
  function btn(g, x, y, w, h, label, o) {
    o = o || {};
    if (o.main) return drawBtn(g, { x, y, w, h, label, main: true }, o.hot);
    panel(g, x, y, w, h, o.hot); R(g, x + 1, y + 1, w - 2, 1, o.hot ? '#7a5418' : HL);
    text(g, label, x + w / 2, y + Math.floor((h - 7) / 2), o.off ? '#5a6a58' : o.hot ? '#ffffff' : CREAM, { a: 'c', fit: w - 4 });
  }
  function hpanel(g, x, y, w, h, title, hot) { panel(g, x, y, w, h, hot); R(g, x + 1, y + 1, w - 2, 11, HEAD); R(g, x + 1, y + 12, w - 2, 1, HL); text(g, title, x + w / 2, y + 3, GOLD, { a: 'c', sh: OL, fit: w - 6 }); }
  // top bar: your tribe, shards (the stone-making currency) and the turn
  function topBar(g, x, y, tr, n, plus, turn) {
    panel(g, x, y, 146, 15); R(g, x + 1, y + 1, 144, 1, HL);
    g.drawImage(miniHex(TR[tr]), x + 3, y + 3); text(g, TN[tr], x + 13, y + 4, TR[tr][2], { sh: OL });
    const sx = x + 15 + tw(TN[tr]); g.drawImage(shardPic(), sx, y + 3); text(g, String(n), sx + 9, y + 4, MINT); text(g, '+' + plus, sx + 11 + tw(String(n)), y + 4, '#a8ffe8', { sh: null });
    R(g, x + 100, y + 3, 1, 9, HL); text(g, 'TURN ' + turn, x + 123, y + 4, '#ffffff', { a: 'c', fit: 42 });
  }
  // ground meter: how much of the island each tribe owns (a stacked bar)
  function groundBar(g, x, y, w, sh, you) {
    panel(g, x, y, w, 24); text(g, 'GROUND', x + 4, y + 3, GOLD, { sh: null }); text(g, Math.round(sh[you] * 100) + '%', x + w - 4, y + 3, TR[you][2], { a: 'r', sh: null });
    R(g, x + 3, y + 13, w - 6, 8, OL); let cx = x + 4; const W = w - 8;
    for (const tr of ORDER) { const ww = Math.round(W * sh[tr]); R(g, cx, y + 14, ww, 6, TR[tr][1]); R(g, cx, y + 14, ww, 1, TR[tr][2]); R(g, cx, y + 19, ww, 1, TR[tr][0]); cx += ww; }
    R(g, cx, y + 14, x + 4 + W - cx, 6, '#4a5a3a');
  }
  function floatUp(g, t, str, x, y, col, per, s) { const k = (t % (per || 2)) / (per || 2); if (k > 0.85) return; text(g, str, x, y - Math.round(k * 12), col, { a: 'c', s: s || 1 }); }
  function sparkles(g, t, cx, cy, rad, n, col) { for (let i = 0; i < n; i++) { const a = t * 1.3 + i * Math.PI * 2 / n, rr = rad + (i % 2) * 3, x = Math.round(cx + Math.cos(a) * rr), y = Math.round(cy + Math.sin(a) * rr * 0.6); if ((anim(t, 8, n) + i) % 3 === 0) { P(g, x, y - 1, col); P(g, x, y + 1, col); P(g, x - 1, y, col); P(g, x + 1, y, col); } P(g, x, y, '#ffffff'); } }
  function tag(g, x, y, str, col, edge) { const w = tw(str, 1, true) + 6; R(g, x - (w >> 1) - 1, y - 1, w + 2, 10, OL); R(g, x - (w >> 1), y, w, 8, edge || '#1a2a1a'); text(g, str, x, y + 1, col, { a: 'c', sh: null, sm: true }); }

  // ---------- TITLE 1: one stone, the island repaints tribe after tribe ----------
  const ISL1 = ['.pphp.', 'pppppp', 'phppkp', 'pppphp', '.pppp.'];
  function title1(g, t) {
    sea(g, t, t * 6, t * 2);
    const cyc = Math.floor(t / 3), p = t % 3, tr = ORDER[cyc % 4], prev = ORDER[(cyc + 3) % 4];
    const bx = 126, by = 64, st = [2, 2];
    g.drawImage(shadowPic(200, 120), bx - 14, by - 10);
    // the island as it was after the last tribe's turn
    const map = ISL1.map((row, r) => [...row].map((k, c) => (k !== '.' && k !== 'k' && hdist([c, r], st) <= 2 ? TG[prev] : k)).join(''));
    drawBoard(g, t, bx, by, map, { paint: { c: st[0], r: st[1], to: TG[tr], p, rad: 2 }, objs: [
      { c: 2, r: 2, k: 'plant', tr, lock: false }, { c: 4, r: 1, k: 'spear', tr: prev, fl: 1 }, { c: 0, r: 3, k: 'camp', tr: prev }, { c: 1, r: 0, k: 'sling', tr }] });
    R(g, 0, 0, 320, 180, 'rgba(4,10,20,0.12)');
    bigText(g, 'CLAIMSTONE', 160, 10, 3, RAMPS.leaf, RAMPS.leafSh);
    text(g, 'PLANT A STONE. THE LAND TURNS YOURS.', 160, 40, '#e8ffd8', { a: 'c' });
    btn(g, 14, 64, 92, 15, 'PLAY', { main: true });
    btn(g, 14, 83, 92, 13, 'CONTINUE');
    btn(g, 14, 99, 92, 13, 'HOW TO PLAY', { hot: true });
    btn(g, 14, 115, 92, 13, 'SETTINGS');
    panel(g, 14, 132, 92, 13); g.drawImage(shardPic(), 17, 135); text(g, '24 SHARDS', 27, 135, MINT, { sh: null, fit: 76 });
    const [sx, sy] = tilePos(bx, by, 2, 2);
    if (p > 0.6 && p < 2.4) floatUp(g, p - 0.6, TN[tr] + ' GROUND!', sx + 16, sy - 20, TR[tr][2], 2.4);
    text(g, 'TURN 14 SAVED - TIDE VS 3 BOTS', 8, 168, DIM, { fit: 200 });
  }

  // ---------- TITLE 2: dusk, four grounds linked to the crown ----------
  const duskSky = () => once('dusk', () => {
    const [c, x] = mk(320, 60);
    vgrad(x, 0, 0, 320, 60, ['#1a0e3a', '#3a1450', '#7a2a5a', '#c8504a', '#ff9a4a']);
    disc(x, 296, 60, 18, '#ffd080'); disc(x, 296, 60, 14, '#fff4d0');
    for (const [cx, cy, w] of [[50, 40, 80], [180, 22, 110], [290, 34, 60]]) { ellipse(x, cx, cy + 1, w / 2, 3, '#5a1a48'); ellipse(x, cx, cy, w / 2 - 4, 2, '#ff8a6a'); ellipse(x, cx - 6, cy - 1, w / 4, 1, '#ffc0a0'); }
    R(x, 0, 58, 320, 2, '#ffb070');
    return c;
  });
  const ISL2 = ['.MMpEE.', 'MMMhEEE', 'MMpcpEE', 'TTTpDDD', '.TTpDD.'];
  function title2(g, t) {
    sea(g, t, t * 4, 20);
    R(g, 0, 60, 320, 120, 'rgba(70,20,60,0.28)');
    g.drawImage(duskSky(), 0, 0);
    for (let i = 0; i < 18; i++) { const x = Math.floor(hsh(i) * 320), y = 64 + Math.floor(hsh(i + 50) * 110), k = (t * 0.9 + hsh(i + 9) * 3) % 3; if (k < 1) R(g, x, y, 3, 1, y < 100 ? '#ffd080' : '#c0506a'); }
    const bx = 62, by = 70;
    g.drawImage(shadowPic(230, 110), bx - 18, by - 8);
    const links = [[1, 1, 3, 2, 'moss'], [5, 1, 3, 2, 'ember'], [1, 3, 3, 2, 'tide'], [5, 3, 3, 2, 'dune']].map((l, i) => [...l, clamp(((t + i * 0.7) % 4) / 1.2)]);
    drawBoard(g, t, bx, by, ISL2, { links, objs: [
      { c: 1, r: 1, k: 'plant', tr: 'moss', lock: false }, { c: 5, r: 1, k: 'plant', tr: 'ember', lock: false }, { c: 1, r: 3, k: 'plant', tr: 'tide', lock: false }, { c: 5, r: 3, k: 'plant', tr: 'dune', lock: false },
      { c: 0, r: 2, k: 'camp', tr: 'moss' }, { c: 6, r: 2, k: 'camp', tr: 'ember' }, { c: 2, r: 4, k: 'spear', tr: 'tide' }, { c: 4, r: 4, k: 'sling', tr: 'dune', fl: 1 }] });
    const [cx0, cy0] = tilePos(bx, by, 3, 2), cx = cx0 + 12, cy = cy0 - 10 + bob(t, 2, 2);
    put(g, glowPic(26, anim(t, 4, 2) ? '#ffe080' : '#ffd060', 0.8), cx, cy + 4);
    put(g, bigCrown(), cx, cy); sparkles(g, t, cx, cy + 2, 24, 6, '#fff0a0');
    bigText(g, 'CLAIMSTONE', 160, 4, 3, RAMPS.ember, RAMPS.emberSh);
    text(g, '4 TRIBES. 4 GROUNDS. 1 CROWN.', 160, 34, '#ffe8c0', { a: 'c' });
    text(g, 'LINK A STONE TO THE CROWN TO WIN', 160, 46, '#ffd0a0', { a: 'c', sh: OL });
    btn(g, 18, 162, 86, 13, 'HOW TO PLAY');
    btn(g, 117, 161, 86, 15, 'PLAY', { main: true, hot: anim(t, 2, 2) === 0 });
    btn(g, 216, 162, 86, 13, 'SETTINGS');
  }

  // ---------- TITLE 3: night, the links are the only light ----------
  const nightSky = () => once('night', () => {
    const [c, x] = mk(320, 52), r = rng(23);
    vgrad(x, 0, 0, 320, 52, ['#04061a', '#0a1232', '#12244a', '#0c2a40']);
    for (let i = 0; i < 90; i++) P(x, r() * 320, r() * 44, r() < 0.3 ? '#8a9ad0' : '#3a4a7a');
    disc(x, 280, 16, 7, '#e8f0ff'); disc(x, 282, 14, 6, '#0a1232'); R(x, 0, 51, 320, 1, '#1e4a6a');
    return c;
  });
  const ISL3 = ['.MMpEE.', 'MMMhEEE', 'MMpcpEE', 'TTpphDD', 'TTTpDDD', '.TTpDD.'];
  const STONES3 = [[1, 1, 'moss'], [0, 2, 'moss'], [5, 1, 'ember'], [1, 4, 'tide'], [2, 3, 'tide'], [5, 4, 'dune']];
  function title3(g, t) {
    sea(g, t, 30 + t * 2, 10);
    g.drawImage(nightSky(), 0, 0);
    const bx = 8, by = 64;
    drawBoard(g, t, bx, by, ISL3, { objs: [{ c: 1, r: 1, k: 'spear', tr: 'moss' }, { c: 6, r: 2, k: 'camp', tr: 'ember' }, { c: 0, r: 4, k: 'camp', tr: 'tide' }, { c: 4, r: 5, k: 'spear', tr: 'dune', fl: 1 }, { c: 3, r: 4, k: 'sling', tr: 'tide' }] });
    R(g, 0, 52, 320, 128, 'rgba(4,6,24,0.62)');
    for (const [c, r, tr] of STONES3) { const [X, Y] = tilePos(bx, by, c, r); put(g, glowPic(14, TR[tr][1], anim(t + c, 2, 2) ? 0.6 : 0.8), X + 12, Y + 8); }
    const [kx, ky] = tilePos(bx, by, 3, 2); put(g, glowPic(20, '#ffd060', 0.7), kx + 12, ky + 6);
    const L = [[0, 2, 1, 1, 'moss', 1], [1, 1, 3, 2, 'moss', clamp(((t * 0.5) % 2) / 1.2)], [1, 4, 2, 3, 'tide', 1], [2, 3, 3, 2, 'tide', 1], [5, 4, 4, 3, 'dune', 1, 1], [5, 1, 3, 2, 'ember', 1, 1]];
    for (const [c, r, c2, r2, tr, f, dim] of L) { const [x0, y0] = tilePos(bx, by, c, r), [x1, y1] = tilePos(bx, by, c2, r2); link(g, x0 + 12, y0 + 8, x1 + 12, y1 + 8, TR[tr], t, f, dim); }
    for (const [c, r, tr] of STONES3) { const [X, Y] = tilePos(bx, by, c, r), sp = stonePic(tr, 1); g.drawImage(sp, X + 12 - (sp.width >> 1), Y + 15 - sp.height); }
    put(g, crownPic(), kx + 12, ky + 1 + bob(t, 2, 1)); sparkles(g, t, kx + 12, ky + 2, 13, 4, '#fff0a0');
    for (let i = 0; i < 14; i++) { const x = Math.round(hsh(i + 3) * 200 + Math.sin(t * 0.7 + i) * 6), y = Math.round(70 + hsh(i + 30) * 100 + Math.cos(t * 0.9 + i * 2) * 4); if ((anim(t, 3, 4) + i) % 4) { P(g, x, y, '#e8ff8a'); if (i % 3 === 0) P(g, x + 1, y, '#8ab040'); } }
    bigText(g, 'CLAIMSTONE', 110, 6, 3, RAMPS.sea, RAMPS.seaSh);
    text(g, 'LINK THE STONES. LIGHT THE CROWN.', 110, 36, '#d0fff8', { a: 'c' });
    hpanel(g, 214, 60, 98, 100, 'NIGHT ISLAND');
    btn(g, 220, 78, 86, 15, 'PLAY', { main: true });
    btn(g, 220, 97, 86, 13, 'CONTINUE');
    btn(g, 220, 113, 86, 13, 'HOW TO PLAY');
    btn(g, 220, 129, 86, 13, 'SETTINGS', { hot: true });
    text(g, 'FOG: STONES ONLY', 263, 147, MINT, { a: 'c', sh: null, fit: 90 });
    text(g, 'SEASON 2 - DARK TIDES', 312, 170, DIM, { a: 'r' });
  }

  // ---------- MENU 1: new match, pick a tribe ----------
  const TRIBES = [['tide', 'FLOOD', 'HEAL +1 HP', 'T', [2, 3]], ['moss', 'FOREST', 'HIDE +1 DEF', 'M', [1, 4]], ['dune', 'SAND', 'RUN +1 MOVE', 'D', [3, 2]], ['ember', 'ASH', 'BURN +1 ATK', 'E', [2, 2]]];
  function menu1(g, t) {
    sea(g, t, t * 4, 0);
    R(g, 0, 0, 320, 180, 'rgba(4,4,12,0.35)');
    hpanel(g, 10, 6, 300, 168, 'NEW MATCH - PICK YOUR TRIBE');
    TRIBES.forEach(([tr, gname, buff, gk, [reach, stones]], i) => {
      const x = 18 + i * 72, y = 22, sel = i === 0, T = TR[tr];
      panel(g, x, y, 68, 84, sel); R(g, x + 1, y + 1, 66, 13, T[0]); R(g, x + 1, y + 1, 66, 1, T[2]); R(g, x + 1, y + 14, 66, 1, OL);
      text(g, TN[tr], x + 34, y + 4, '#ffffff', { a: 'c' });
      if (sel) g.drawImage(once('selglow', () => { const [c, xx] = mk(50, 28); blob(xx, 25, 14, 24, 13, '#2a4a7a', 0.6); return c; }), x + 9, y + 18);
      const X = x + 22, Y = y + 26;
      g.drawImage(tilePic(gk, anim(t, 3, 2)), X - 2, Y - 13); g.drawImage(rimPic(T), X - 2, Y - 13);
      drawObj(g, sel ? t : 0, { c: 0, r: 0, k: 'plant', tr, lock: false, still: !sel }, X, Y);
      text(g, gname, x + 34, y + 50, sel ? GOLD : CREAM, { a: 'c', sh: null, fit: 62 });
      text(g, buff, x + 34, y + 59, T[2], { a: 'c', sh: null, sm: true, fit: 62 });
      text(g, 'REACH', x + 6, y + 66, DIM, { sh: null, sm: true }); pips(g, x + 32, y + 65, reach, 4, T[1]);
      text(g, 'STONES', x + 6, y + 74, DIM, { sh: null, sm: true }); pips(g, x + 32, y + 73, stones, 5, T[2]);
      if (sel) { R(g, x + 46, y - 4, 22, 9, OL); R(g, x + 47, y - 3, 20, 7, GOLD); text(g, 'YOU', x + 57, y - 3, '#2a1a08', { a: 'c', sh: null, sm: true }); }
    });
    const rows = [['MAP: ISLAND 7 X 7', 1], ['RIVALS: 3 BOTS', 0], ['BOTS: NORMAL', 0], ['WIN: LINK THE CROWN', 0]];
    rows.forEach(([l, h], i) => btn(g, 18 + (i % 2) * 146, 112 + Math.floor(i / 2) * 15, 140, 13, l, { hot: h }));
    text(g, 'YOUR GROUND BUFFS YOU. FOES ARE SLOWED ON IT.', 160, 145, DIM, { a: 'c', sh: null, fit: 284 });
    btn(g, 18, 157, 70, 13, 'BACK');
    btn(g, 214, 156, 88, 15, 'START', { main: true });
  }

  // ---------- a late match (play 3 and behind the settings menu) ----------
  const MAP_L = ['.TTMMM.', 'TTTMMhM', 'TTTTMEE', 'TTTcEEE', 'DTTpEEE', '.DDpDEE', '..DDDE.'];
  const OBJ_L = [
    { c: 0, r: 2, k: 'camp', tr: 'tide' }, { c: 1, r: 4, k: 'stone', tr: 'tide' }, { c: 2, r: 3, k: 'plant', tr: 'tide', hp: 0.7 }, { c: 1, r: 1, k: 'spear', tr: 'tide', hp: 1 }, { c: 3, r: 4, k: 'sling', tr: 'tide', hp: 0.5 },
    { c: 6, r: 3, k: 'camp', tr: 'ember' }, { c: 5, r: 4, k: 'stone', tr: 'ember' }, { c: 4, r: 2, k: 'plant', tr: 'ember', hp: 0.6, lock: false }, { c: 5, r: 2, k: 'spear', tr: 'ember', fl: 1, hp: 0.9 },
    { c: 4, r: 0, k: 'plant', tr: 'moss', lock: false }, { c: 6, r: 1, k: 'camp', tr: 'moss' }, { c: 1, r: 6, k: 'camp', tr: 'dune' }, { c: 4, r: 5, k: 'sling', tr: 'dune', fl: 1, hp: 0.8 }, { c: 3, r: 3, k: 'crown' }];
  const LINK_L = [[0, 2, 1, 4, 'tide', 1], [1, 4, 2, 3, 'tide', 1], [6, 3, 5, 4, 'ember', 1], [5, 4, 4, 2, 'ember', 1, 1], [6, 1, 4, 0, 'moss', 1, 1]];

  // ---------- MENU 2: settings over a live match ----------
  function menu2(g, t) {
    sea(g, t, 40 + t * 3, 20);
    drawBoard(g, t, 62, 34, MAP_L, { objs: OBJ_L, links: LINK_L });
    R(g, 0, 0, 320, 180, 'rgba(4,4,12,0.7)');
    const x = 70, y = 8, w = 180;
    hpanel(g, x, y, w, 166, 'SETTINGS');
    ['GAME', 'SOUND', 'SCREEN', 'HUD'].forEach((l, i) => { const bx = x + 5 + i * 43, on = i === 0; panel(g, bx, y + 16, 41, 11, on); text(g, l, bx + 20.5, y + 18, on ? GOLD : '#b8c8a0', { a: 'c', sh: null, fit: 38 }); });
    const rows = ['REPAINT ANIM: FULL', 'LINK LINES: GLOW', 'ROOTED MARK: LOCK', 'GROUND BUFFS: SHOW', 'CONFIRM PLANT: ON', 'BOT TURNS: QUICK', 'END TURN: ASK'];
    rows.forEach((l, i) => btn(g, x + 6, y + 30 + i * 13, w - 12, 12, l, { hot: i === 1 }));
    const ny = y + 30 + 7 * 13;
    btn(g, x + 6, ny, 14, 12, '-'); btn(g, x + 22, ny, w - 44, 12, 'MAP ZOOM: 2X'); btn(g, x + w - 20, ny, 14, 12, '+');
    R(g, x + 6, ny + 15, w - 12, 1, HL);
    // live sample of the setting under the cursor
    link(g, x + 10, ny + 21, x + 52, ny + 21, TR.tide, t, 1); text(g, 'GLOW', x + 57, ny + 19, TR.tide[2], { sh: null });
    link(g, x + 96, ny + 21, x + 138, ny + 21, TR.ember, t, 1, 1); text(g, 'DIM', x + 143, ny + 19, TR.ember[2], { sh: null });
    btn(g, x + 6, y + 149, 56, 13, 'RESET'); btn(g, x + w - 62, y + 149, 56, 13, 'BACK');
  }

  // ---------- MENU 3: end of match recap map ----------
  const RECAP = once('recap', () => {
    const W = 12, H = 12, m = [];
    for (let r = 0; r < H; r++) { let row = ''; for (let c = 0; c < W; c++) {
      const x = c + (r & 1) * 0.5 - 5.75, y = (r - 5.5) * 0.85, d = (x * x) / 36 + (y * y) / 30 + hsh(c * 13 + r) * 0.18;
      if (d > 1.05) { row += '.'; continue; }
      if (c === 6 && r === 6) { row += 'c'; continue; }
      if (hsh(c * 7 + r * 3) < 0.1) { row += 'p'; continue; }
      const a = Math.atan2(y + 0.4, x - 0.3) + hsh(c + r * 11) * 0.5;
      row += a < -1.6 ? 'M' : a < 0 ? 'E' : a < 1.9 ? 'D' : 'T';
    } m.push(row); }
    // tide pushed its way to the crown: a tide arm through the middle
    for (const [c, r] of [[3, 7], [4, 7], [4, 6], [5, 6], [5, 7], [2, 6], [3, 6], [4, 5]]) m[r] = m[r].slice(0, c) + 'T' + m[r].slice(c + 1);
    return m;
  });
  const mpos = (x0, y0, c, r) => [x0 + c * 8 + (r & 1) * 4, y0 + r * 6];
  function menu3(g, t) {
    sea(g, t, 200, 60);
    R(g, 0, 0, 320, 180, 'rgba(4,4,12,0.55)');
    hpanel(g, 4, 4, 312, 172, 'MATCH RECAP - TURN 31');
    // the final map in small hexes, every stone and link
    const x0 = 16, y0 = 22;
    panel(g, 10, 18, 116, 90);
    RECAP.forEach((row, r) => [...row].forEach((k, c) => { if (k === '.') return; const [X, Y] = mpos(x0, y0, c, r); g.drawImage(miniHex(MINI[k]), X, Y); }));
    const mlinks = [[1, 8, 2, 7, 'tide'], [2, 7, 4, 6, 'tide'], [4, 6, 6, 6, 'tide'], [9, 8, 8, 6, 'dune'], [2, 3, 4, 3, 'moss'], [9, 3, 8, 4, 'ember'], [8, 4, 7, 5, 'ember']];
    for (const [c, r, c2, r2, tr] of mlinks) { const [ax, ay] = mpos(x0, y0, c, r), [bx2, by2] = mpos(x0, y0, c2, r2), L = TR[tr], n = Math.max(Math.abs(bx2 - ax), Math.abs(by2 - ay)), sh = Math.floor(t * 12);
      for (let i = 0; i <= n; i++) { const px = Math.round(ax + 4 + (bx2 - ax) * i / n), py = Math.round(ay + 4 + (by2 - ay) * i / n); R(g, px - 1, py - 1, 3, 3, OL); }
      for (let i = 0; i <= n; i++) { const px = Math.round(ax + 4 + (bx2 - ax) * i / n), py = Math.round(ay + 4 + (by2 - ay) * i / n); P(g, px, py, tr === 'tide' && ((i - sh) % 6 + 6) % 6 < 2 ? '#ffffff' : L[2]); } }
    for (const [c, r, tr] of [[1, 8, 'tide'], [2, 7, 'tide'], [4, 6, 'tide'], [9, 8, 'dune'], [2, 3, 'moss'], [4, 3, 'moss'], [9, 3, 'ember'], [8, 4, 'ember'], [7, 5, 'ember']]) { const [X, Y] = mpos(x0, y0, c, r); R(g, X + 2, Y, 5, 7, OL); R(g, X + 3, Y + 1, 3, 5, '#8a8e9a'); P(g, X + 4, Y + 2, TR[tr][2]); P(g, X + 3, Y + 1, '#c8ccd6'); }
    const [kx, ky] = mpos(x0, y0, 6, 6); put(g, glowPic(9, '#fff0a0', 0.8), kx + 4, ky + 3); put(g, crownPic(), kx + 4, ky + 1 + bob(t, 2, 1));
    // ground over time: a stacked chart, one column a turn
    panel(g, 10, 111, 116, 61); text(g, 'GROUND BY TURN', 68, 114, GOLD, { a: 'c', sh: null, sm: true });
    const cx0 = 14, cy0 = 124, ch = 44;
    R(g, cx0 - 1, cy0 - 1, 31 * 3 + 2 + 14, ch + 2, OL);
    for (let i = 0; i < 31 + 4; i++) {
      const k = i / 34, sh = { tide: 0.05 + 0.27 * k + 0.03 * Math.sin(i * 0.7), moss: 0.06 + 0.12 * k, dune: 0.05 + 0.18 * k - 0.02 * Math.sin(i), ember: 0.05 + 0.2 * k * (1.2 - k) };
      let y = cy0 + ch; const shown = true, cur = i === Math.floor((t * 8) % 35);
      for (const tr of ORDER) { const h = Math.round(sh[tr] * ch); if (shown) R(g, cx0 + i * 3, y - h, 3, h, (i & 1) ? TR[tr][1] : TR[tr][0]); y -= h; }
      if (shown) R(g, cx0 + i * 3, cy0, 3, y - cy0, (i & 1) ? '#2e3e26' : '#26341e'); if (cur) R(g, cx0 + i * 3, cy0, 3, ch, 'rgba(255,255,255,0.35)');
    }
    text(g, 'T1', cx0 + 1, cy0 + 1, '#ffffff', { sh: OL, sm: true }); text(g, 'T31', cx0 + 105, cy0 + 1, '#ffffff', { a: 'r', sh: OL, sm: true });
    // winner and the table
    panel(g, 132, 18, 178, 30, true); R(g, 133, 19, 176, 28, '#14284a');
    put(g, bigCrown(), 152, 33 + bob(t, 3, 1)); sparkles(g, t, 152, 33, 14, 3, '#fff0a0');
    text(g, 'TIDE WINS', 228, 23, GOLD, { a: 'c', s: 2 });
    text(g, 'CROWN LINKED ON TURN 31', 228, 38, TR.tide[2], { a: 'c', sh: null, fit: 128 });
    const tx = 134; text(g, 'TRIBE', tx + 14, 54, DIM, { sh: null, sm: true }); text(g, 'GROUND', 212, 54, DIM, { a: 'c', sh: null, sm: true }); text(g, 'STONES', 268, 54, DIM, { a: 'c', sh: null, sm: true }); text(g, 'LINKS', 299, 54, DIM, { a: 'c', sh: null, sm: true });
    [['tide', 38, 6, 4], ['ember', 24, 5, 2], ['dune', 21, 3, 1], ['moss', 17, 4, 1]].forEach(([tr, pc, st, ln], i) => {
      const y = 63 + i * 15, T = TR[tr]; if (i === 0) R(g, 133, y - 3, 176, 14, '#1e3a5a');
      g.drawImage(miniHex(T), tx, y - 1); text(g, TN[tr], tx + 12, y, T[2], { sh: OL });
      R(g, 190, y + 1, 40, 6, OL); R(g, 191, y + 2, Math.round(38 * pc / 40), 4, T[1]); R(g, 191, y + 2, Math.round(38 * pc / 40), 1, T[2]);
      text(g, pc + '%', 233, y, '#ffffff', { sh: null, sm: true });
      text(g, String(st), 268, y, '#ffffff', { a: 'c', sh: null }); text(g, String(ln), 299, y, i === 0 ? GOLD : '#ffffff', { a: 'c', sh: null });
    });
    panel(g, 132, 124, 178, 22); text(g, 'BEST MOVE: TURN 27', 221, 127, CREAM, { a: 'c', sh: null, fit: 170 }); text(g, 'PLANTED NEXT TO THE CROWN, HELD 4 TURNS', 221, 136, DIM, { a: 'c', sh: null, sm: true, fit: 170 });
    btn(g, 132, 156, 54, 13, 'MENU'); btn(g, 190, 156, 54, 13, 'SAVE MAP');
    btn(g, 248, 155, 62, 15, 'REMATCH', { main: true, hot: anim(t, 2, 2) === 0 });
  }

  // ---------- PLAY 1: planting a stone, the land repaints around it ----------
  const MAP_1 = ['.TTpph.', 'TTTppEE', 'TTpphEE', 'TphcpEE', 'pppppkE', 'DpppppE', 'DDDpp..'];
  function play1(g, t) {
    const p = (t + 0.0) % 3.2;
    sea(g, t, 120 + t * 3, 40);
    const shk = p > 0.2 && p < 0.5 ? (anim(t, 20, 2) ? 1 : -1) : 0, bx = 62 + shk, by = 34;
    g.drawImage(shadowPic(220, 140), bx - 6, by - 2);
    const done = p > 1.45, lf = clamp((p - 1.45) / 0.5);
    drawBoard(g, t, bx, by, MAP_1, { paint: { c: 2, r: 4, to: 'T', p, rad: 1 }, links: [[0, 2, 1, 1, 'tide', 1], [1, 1, 2, 4, 'tide', lf], [6, 2, 5, 2, 'ember', 1, 1]], objs: [
      { c: 0, r: 2, k: 'camp', tr: 'tide' }, { c: 1, r: 1, k: 'stone', tr: 'tide' }, { c: 1, r: 2, k: 'spear', tr: 'tide', hp: 1 },
      { c: 2, r: 4, k: 'plant', tr: 'tide', hp: 1, lock: p > 0.5 }, { c: 6, r: 2, k: 'camp', tr: 'ember' }, { c: 5, r: 2, k: 'plant', tr: 'ember', lock: false }, { c: 5, r: 3, k: 'sling', tr: 'ember', fl: 1, hp: 0.8 },
      { c: 0, r: 6, k: 'camp', tr: 'dune' }, { c: 0, r: 5, k: 'spear', tr: 'dune', hp: 1 }, { c: 3, r: 3, k: 'crown' }] });
    const [sx, sy] = tilePos(bx, by, 2, 4);
    if (p < 0.35) { put(g, glowPic(16, '#ffffff', 1.2 - p * 3), sx + 17, sy + 4); }
    if (p > 0.9 && p < 2.8) floatUp(g, p - 0.9, '+6 GROUND', sx + 10, sy + 36, TR.tide[2], 2.2);
    if (done && p < 2.8) { const [lx, ly] = tilePos(bx, by, 1, 1); tag(g, (lx + sx) / 2 - 14, (ly + sy) / 2 + 4, 'LINKED', '#ffffff', TR.tide[0]); }
    // HUD
    topBar(g, 4, 4, 'tide', 7, 3, 12);
    const own = done ? 0.27 : 0.21;
    groundBar(g, 228, 4, 88, { tide: own, moss: 0.0, dune: 0.12, ember: 0.18 }, 'tide');
    panel(g, 4, 162, 200, 15, true); g.drawImage(lockPic(), 8, 165); text(g, 'PLANTED - THE PLANTER CAN\'T MOVE', 108, 166, '#ffffff', { a: 'c', fit: 180 });
    btn(g, 240, 162, 76, 15, 'END TURN', { main: true });
  }

  // ---------- PLAY 2: a rooted planter under attack ----------
  const MAP_2 = ['.TTpEE.', 'TTTTEEE', 'TTTTEEE', 'pTTcEEp', 'pphhEEp', '.DDppp.', '..DDp..'];
  function play2(g, t) {
    const ph = t % 1.6, hit = ph > 0.35 && ph < 0.7;
    sea(g, t, 60 + t * 3, 80);
    const shk = hit && ph < 0.5 ? (anim(t, 20, 2) ? 1 : -1) : 0, bx = 62 + shk, by = 34;
    g.drawImage(shadowPic(220, 140), bx - 6, by - 2);
    const lunge = ph < 0.35 ? -Math.round(ph / 0.35 * 4) : ph < 0.7 ? -4 + Math.round((ph - 0.35) / 0.35 * 4) : 0;
    drawBoard(g, t, bx, by, MAP_2, { rings: [[2, 2, REDR, true]], links: [[0, 3, 2, 2, 'tide', 1], [6, 2, 5, 1, 'ember', 1], [5, 1, 4, 3, 'ember', 1, 1]], objs: [
      { c: 0, r: 3, k: 'camp', tr: 'tide' }, { c: 2, r: 2, k: 'plant', tr: 'tide', hp: hit ? 0.4 : 0.55, flash: hit }, { c: 1, r: 1, k: 'sling', tr: 'tide', hp: 1 },
      { c: 3, r: 2, k: 'spear', tr: 'ember', fl: 1, hp: 0.8, dx: lunge }, { c: 5, r: 0, k: 'sling', tr: 'ember', fl: 1, hp: 1 }, { c: 6, r: 2, k: 'camp', tr: 'ember' }, { c: 5, r: 1, k: 'plant', tr: 'ember', lock: false },
      { c: 3, r: 3, k: 'crown' }, { c: 1, r: 6, k: 'camp', tr: 'dune' }] });
    const [ux, uy] = tilePos(bx, by, 2, 2), [ex, ey] = tilePos(bx, by, 3, 2), [sx2, sy2] = tilePos(bx, by, 5, 0);
    // the spear's slash
    if (hit) { for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.35 + (ph - 0.35) * 3; R(g, ux + 10 + Math.cos(a) * 9, uy + 4 + Math.sin(a) * 9, 2, 2, i < 2 ? '#ffd0c0' : '#ffffff'); } }
    if (hit) floatUp(g, ph - 0.35, '-2', ux + 6, uy - 14, '#ff6a5a', 1);
    // a sling stone arcing in
    const sk = ((t + 0.8) % 1.6) / 1.2; if (sk < 1) { const px = sx2 + 8 + (ux + 10 - sx2 - 8) * sk, py = sy2 + 2 + (uy + 2 - sy2 - 2) * sk - Math.sin(sk * Math.PI) * 18; R(g, px - 1, py - 1, 4, 4, OL); R(g, px, py, 2, 2, '#c8ccd6'); P(g, px - 3, py + 1, '#8a8e9a'); }
    // ground effects: the ember spear stands on tide ground (slowed), the planter gets tide's defence
    tag(g, ex + 14, ey + 18, 'SLOWED', '#a0e4ff', '#0e2c48');
    tag(g, ux + 2, uy - 22, 'ROOTED', GOLD, '#3a2a08');
    tag(g, ux - 12, uy + 20, '+1 DEF', '#b0e4ff', '#14284a');
    // HUD: whose turn (top), your planter's card with the choice (bottom)
    topBar(g, 4, 4, 'tide', 5, 2, 13);
    panel(g, 206, 4, 110, 15, true); R(g, 207, 5, 108, 13, '#4a1414'); text(g, 'EMBER TURN', 261, 8, '#ffb0b8', { a: 'c' });
    panel(g, 4, 140, 214, 37, true); R(g, 5, 141, 212, 11, HEAD);
    g.drawImage(lockPic(), 8, 142); text(g, 'PLANTER IS ROOTED', 17, 143, GOLD, { sh: OL });
    text(g, 'HP', 140, 143, DIM, { sh: null, sm: true }); pips(g, 150, 142, hit ? 2 : 3, 6, '#5aff7a');
    text(g, 'PULL UP TO MOVE. THE TILES STAY TIDE', 9, 155, CREAM, { sh: null, sm: true, fit: 204 });
    btn(g, 8, 163, 96, 12, 'PULL UP STONE');
    btn(g, 116, 162, 96, 14, 'HOLD GROUND', { main: true, hot: anim(t, 2, 2) === 0 });
  }

  // ---------- PLAY 3: the last link reaches the crown ----------
  function play3(g, t) {
    const p = t % 4, f = clamp((p - 0.2) / 1.2), won = f >= 1;
    sea(g, t, 40 + t * 3, 20);
    const bx = 62, by = 34;
    g.drawImage(shadowPic(220, 140), bx - 6, by - 2);
    drawBoard(g, t, bx, by, MAP_L, { objs: OBJ_L, links: [...LINK_L, [2, 3, 3, 3, 'tide', f]], rings: won ? [[3, 3, GOLDR]] : [] });
    const [kx, ky] = tilePos(bx, by, 3, 3), cx = kx + 12, cy = ky + 2;
    if (won) {
      const a0 = t * 0.8; for (let i = 0; i < 12; i++) { const a = a0 + i * Math.PI / 6; for (let s = 14; s < 30; s += 2) if ((s + i) % 4 < 2) P(g, cx + Math.cos(a) * s, cy + Math.sin(a) * s * 0.7, i % 2 ? '#fff0a0' : GOLD); }
      put(g, glowPic(18, '#fff0a0', 0.8), cx, cy); put(g, crownPic(), cx, cy - 2 + bob(t, 4, 2)); sparkles(g, t, cx, cy, 16, 6, '#ffffff');
      bigText(g, 'CROWN LINKED!', 160, 22 + bob(t, 5, 1), 2, RAMPS.honey, RAMPS.honeySh);
    }
    // HUD: top bar, the chain meter, the claim button
    topBar(g, 4, 4, 'tide', 11, 4, 31);
    panel(g, 210, 4, 106, 15, won); text(g, 'CHAIN', 214, 8, GOLD, { sh: null });
    for (let i = 0; i < 4; i++) { const x = 248 + i * 16, lit = i < 3 || won; R(g, x, 7, 9, 9, OL); if (i === 3) { if (lit) { R(g, x + 1, 8, 7, 7, GOLD); P(g, x + 2, 9, '#ffffff'); } else if (anim(t, 3, 2) === 0) R(g, x + 1, 8, 7, 7, '#5a4a20'); else R(g, x + 1, 8, 7, 7, '#2a2a1a'); } else { R(g, x + 1, 8, 7, 7, lit ? TR.tide[1] : '#2a3050'); P(g, x + 2, 9, TR.tide[2]); } if (i < 3) R(g, x + 9, 11, 7, 1, TR.tide[2]); }
    if (won) { panel(g, 4, 162, 150, 15); text(g, 'EMBER WAS 1 STONE AWAY', 79, 166, '#ffb0b8', { a: 'c', sh: null, fit: 144 }); }
    else { panel(g, 4, 162, 150, 15, true); text(g, 'LINKING TO THE CROWN...', 79, 166, '#ffffff', { a: 'c', fit: 144 }); }
    btn(g, 222, 161, 94, 15, won ? 'CLAIM CROWN' : 'WAIT', won ? { main: true, hot: anim(t, 2, 2) === 0 } : { off: true });
  }

  ART[ID] = { shots: [
    { kind: 'title', label: 'Title - The Land Repaints', draw: themed(title1) },
    { kind: 'title', label: 'Title - Four Grounds at Dusk', draw: themed(title2) },
    { kind: 'title', label: 'Title - Night Links', draw: themed(title3) },
    { kind: 'menu', label: 'New Match - Pick Tribe', draw: themed(menu1) },
    { kind: 'menu', label: 'Settings', draw: themed(menu2) },
    { kind: 'menu', label: 'Match Recap Map', draw: themed(menu3) },
    { kind: 'play', label: 'Planting a Stone', draw: themed(play1) },
    { kind: 'play', label: 'Rooted Under Attack', draw: themed(play2) },
    { kind: 'play', label: 'The Last Link', draw: themed(play3) },
  ] };
})();
