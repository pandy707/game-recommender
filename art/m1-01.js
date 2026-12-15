(() => {
  const ID = 'm1-01';
  /* SLIDECROWN: a tiny 4X where the map is a sliding puzzle. Chunky hex tiles with a side, bright tribes, wooden panels. */

  // ---------- theme (wood + gold), set inside every draw and put back after ----------
  const MY = { edge: '#a8783e', fill: 'rgba(30,18,10,0.92)', hot: GOLD };
  const themed = (fn) => (g, t) => { const s = { edge: THEME.edge, fill: THEME.fill, hot: THEME.hot }; Object.assign(THEME, MY); try { fn(g, t); } finally { Object.assign(THEME, s); } };
  const C = {}; const once = (k, f) => C[k] || (C[k] = f());
  const CREAM = '#f4e4c0', MINT = '#5affd8', HEAD = '#3e2814';

  // ---------- tribes: [dark, main, light] ----------
  const TR = { you: ['#1a4aa0', '#3a9aff', '#b0e4ff'], red: ['#9a1a2a', '#ff4a5a', '#ffb0b8'], org: ['#9a5a10', '#ffa23a', '#ffdcaa'], vio: ['#5a1a9a', '#b05aff', '#e8c0ff'], grn: ['#1a7a3a', '#4ae07a', '#b8ffd0'] };
  const OWN = { y: 'you', r: 'red', o: 'org', v: 'vio' };

  // ---------- hex tiles: pointy top, 24 x 20 face, 3 px side, gaps between ----------
  const TER = {
    g: { top: ['#2e7a2a', '#55b83a', '#9ae060'], side: ['#9a6434', '#5a3418'] },
    f: { top: ['#2a6a28', '#4aa436', '#8ad858'], side: ['#9a6434', '#5a3418'] },
    m: { top: ['#4a7038', '#6a9446', '#a8c870'], side: ['#8a6a4a', '#4a3424'] },
    w: { top: ['#1a5a96', '#2a84c8', '#8ad8f4'], side: ['#1a4a70', '#0e2c48'] },
    s: { top: ['#b08a3a', '#e2c062', '#fff0a8'], side: ['#9a6434', '#5a3418'] },
    n: { top: ['#8aa0c0', '#d4e2f2', '#ffffff'], side: ['#6a7a9a', '#3a4662'] },
    N: { top: ['#8aa0c0', '#d4e2f2', '#ffffff'], side: ['#6a7a9a', '#3a4662'] },
    i: { top: ['#5a9ac8', '#9ad4f0', '#e8fcff'], side: ['#3a6a9a', '#1e3a5e'] },
    c: { top: ['#b07a10', '#ffc830', '#fff0a0'], side: ['#8a5a10', '#5a3a08'] },
    x: { top: ['#3a3a4a', '#5a5a6e', '#8a8aa0'], side: ['#4a3a30', '#2a2018'] }, // locked tech
  };
  const hw = (j) => (j < 6 ? 2 * j + 2 : j < 14 ? 12 : 2 * (19 - j) + 2);
  const inF = (i, j) => j >= 0 && j < 20 && i >= 12 - hw(j) && i < 12 + hw(j);
  const OX = 2, OY = 13; // face origin inside a tile picture (28 x 38)

  const PINE = ['..L..', '.LGD.', '.LGD.', 'LGGGD', '.LGD.', 'LGGDD', '..T..'];
  const pinePic = (snow) => sprite(PINE, snow ? { L: '#ffffff', G: '#d4e2f2', D: '#2a6a48', T: '#6a3a1a' } : { L: '#7ad050', G: '#2e8a34', D: '#1a5a24', T: '#6a3a1a' });

  function tilePic(k) {
    return once('tile' + k, () => {
      const d = TER[k] || TER.g, [c, x] = mk(28, 38), r = rng(k.charCodeAt(0) * 31 + 7);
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
      if (k === 'g' || k === 'f' || k === 'm') for (let n = 0; n < 7; n++) { const i = 4 + Math.floor(r() * 16), j = 4 + Math.floor(r() * 12); if (inner(i, j, 2)) { P(x, OX + i, OY + j, d.top[2]); P(x, OX + i + 1, OY + j - 1, d.top[2]); P(x, OX + i, OY + j + 1, d.top[0]); } }
      if (k === 's') for (let n = 0; n < 10; n++) { const i = 3 + Math.floor(r() * 18), j = 3 + Math.floor(r() * 14); if (inner(i, j, 2)) P(x, OX + i, OY + j, n % 2 ? d.top[0] : d.top[2]); }
      if (k === 'w') for (const [i, j] of [[6, 6], [13, 10], [8, 14], [15, 4]]) { R(x, OX + i, OY + j, 4, 1, d.top[2]); R(x, OX + i + 1, OY + j + 1, 3, 1, d.top[0]); }
      if (k === 'i') { for (const [i, j] of [[6, 8], [7, 9], [8, 9], [9, 10], [10, 10], [11, 11], [14, 6], [15, 7], [15, 8]]) P(x, OX + i, OY + j, d.top[0]); P(x, OX + 7, OY + 5, '#ffffff'); }
      if (k === 'n' || k === 'N') for (let n = 0; n < 6; n++) { const i = 4 + Math.floor(r() * 16), j = 4 + Math.floor(r() * 12); if (inner(i, j, 2)) P(x, OX + i, OY + j, '#a8c0dc'); }
      if (k === 'c') {
        for (let j = 0; j < 20; j++) for (let i = 0; i < 24; i++) if (inner(i, j, 3) && !inner(i, j, 4)) { P(x, OX + i, OY + j, d.top[0]); if (inF(i + 1, j + 1)) P(x, OX + i + 1, OY + j + 1, d.top[2]); }
        P(x, OX + 5, OY + 5, '#ffffff');
      }
      if (k === 'x') for (let j = 0; j < 20; j++) for (let i = 0; i < 24; i++) if (inner(i, j, 3) && !inner(i, j, 4)) P(x, OX + i, OY + j, d.top[0]);
      // things standing on the tile
      if (k === 'f' || k === 'N') { const p = pinePic(k === 'N'); for (const [a, b] of [[3, 2], [11, 0], [9, 7], [15, 5]]) x.drawImage(p, OX + a, OY + b - 3); }
      if (k === 'm') {
        polyOL(x, [[OX + 3, OY + 14], [OX + 10, OY + 1], [OX + 17, OY + 14]], '#8a8478');
        poly(x, [[OX + 10, OY + 1], [OX + 17, OY + 14], [OX + 11, OY + 14]], '#5a5450');
        poly(x, [[OX + 10, OY + 1], [OX + 6, OY + 8], [OX + 8, OY + 7], [OX + 10, OY + 9], [OX + 12, OY + 6], [OX + 14, OY + 8]], '#ffffff');
        polyOL(x, [[OX + 13, OY + 15], [OX + 17, OY + 7], [OX + 22, OY + 15]], '#7a7468');
        poly(x, [[OX + 17, OY + 7], [OX + 22, OY + 15], [OX + 18, OY + 15]], '#4a4440');
        P(x, OX + 9, OY + 4, '#ffffff');
      }
      return c;
    });
  }
  // a tribe border (or the gold "picked" ring) laid on a tile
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

  // ---------- sprites ----------
  const uPal = (tr) => { const T = TR[tr]; return { D: T[0], B: T[1], L: T[2], S: '#f4c48c', s: '#c4865a', K: '#2a1610', M: '#eef0f6', m: '#8a92a8', T: '#9a6430', t: '#5a3418', H: '#b8743a', h: '#6a3a1a', W: '#ffffff', Y: '#ffd23a' }; };
  const WARRIOR = [
    '....DBBD..M.',
    '...DBLLBD.W.',
    '...BLBBBB.M.',
    '...SSSSSs.T.',
    '...SKSSKs.T.',
    '....sSSs..T.',
    '.mm.DBBBDST.',
    'mLBmBLBBBDT.',
    'mBBmBLBBDDT.',
    'mBDmBBBBD.T.',
    '.mm.DDDDD.T.',
    '....tt.tt.T.',
    '....KK.KK...',
  ];
  const RIDER = [
    '....DBBD.......',
    '....BLLBD......',
    '....SSKSK......',
    '....sSSs....hh.',
    '...DBLBBD..hHHh',
    '...BLBBBDDhHHKH',
    '..hHLBBDHHHHHhh',
    '.hHHHHHHHHHHh..',
    '.hHHHHHHHHHHh..',
    '..hh.hh..hh.h..',
    '..h..h...h..h..',
    '..K..K...K..K..',
  ];
  const ARCHER = [
    '....DBBD...T.',
    '...DBLLBD..TT',
    '...SSSSSs..ML',
    '...SKSSKs...T',
    '....sSSs....T',
    '...DBLBBDSS.T',
    '..DBLBBBD...T',
    '..DBLBBBD..T.',
    '...DBBBD..T..',
    '...DDDDD.....',
    '....tt.tt....',
    '....KK.KK....',
  ];
  const unitPic = (kind, tr, fl) => once('u' + kind + tr + (fl ? 'f' : ''), () => { const p = sprite(kind === 'ride' ? RIDER : kind === 'arch' ? ARCHER : WARRIOR, uPal(tr)); return fl ? flip(p) : p; });
  const CITY = [
    '...........B.',
    '..........pBB',
    '..........p..',
    '...DD.....p..',
    '..DLLD...mMm.',
    '.DLLBBD..MMm.',
    'DLLBBBBD.MYm.',
    '.WWWWWw..MMm.',
    '.WYWWYw..MYm.',
    '.WWKKWw..MMm.',
    '.WWKKWw..MMm.',
  ];
  const cityPic = (tr) => once('city' + tr, () => sprite(CITY, { ...uPal(tr), W: '#f4e4c0', w: '#c8a070', Y: '#ffe070', K: '#4a2a14', M: '#c8ccd8', m: '#7a8296', p: '#5a3418' }));
  const GPAL = { L: '#fff0a0', Y: '#ffc830', D: '#b07a10', R: '#ff4a5a', B: '#3a9aff', W: '#ffffff' };
  const CROWN = ['.L...L...L.', 'LWL.LWL.LWL', '.Y...Y...Y.', '.LY.LYY.LY.', '.LYYYYYYYY.', '.LRYYBYYRD.', '.LYYYYYYYD.', '.DDDDDDDDD.'];
  const crownPic = () => sprite(CROWN, GPAL);
  const STAR = ['...L...', '..LYY..', 'LLYYYYD', '.LYYYD.', '..YYD..', '.YD.YD.', 'D.....D'];
  const starPic = () => sprite(STAR, GPAL);
  const CHEV = ['LL...', '.LY..', '..YY.', '...YD', '..YD.', '.YD..', 'DD...'];
  const chevPic = (rd) => once('chev' + (rd ? 'r' : ''), () => sprite(CHEV, rd ? { L: '#ffd0c0', Y: '#ff5a4a', D: '#9a1a2a' } : GPAL));
  const ICONS = {
    anchor: ['..QQQ..', '..Q.Q..', '..QQQ..', '...Q...', 'Q..Q..Q', 'QQ.Q.QQ', '.QQQQQ.'],
    dbl: ['Q..Q...', 'QQ.QQ..', 'QQQQQQ.', 'QQ.QQ..', 'Q..Q...'],
    boat: ['...Q...', '...QQ..', '...QQQ.', '...Q...', 'QQQQQQQ', '.qqqqq.'],
    horse: ['..QQ..', '.QQQQ.', 'QQKQQQ', '...QQQ', '..QQQQ', '..QQQ.', '.QQQQ.'],
    road: ['QQ.....', '.QQ....', '..QQQ..', '....QQ.', '.....QQ'],
    col: ['..Q..', '.QQQ.', 'QQQQQ', '..Q..', 'QQQQQ', '.QQQ.', '..Q..'],
    shield: ['QQQQQ', 'QqQqQ', 'QQQQQ', '.QQQ.', '..Q..'],
    ferry: ['Q.....Q', 'QQQQQQQ', '.qqqqq.', '.......', 'Q.Q.Q.Q'],
  };
  const iconPic = (n, col) => sprite(ICONS[n], { Q: col, q: '#a07040', K: '#2a1610' });

  // ---------- big crown for key art (shapes, outlined, lit from the top-left) ----------
  const bigCrown = () => once('bigcrown', () => {
    const [c, x] = mk(48, 36), o = 4;
    polyOL(x, [[o, 30], [o, 9], [o + 10, 18], [o + 20, 3], [o + 30, 18], [o + 40, 9], [o + 40, 30]], '#ffc830');
    poly(x, [[o + 20, 3], [o + 30, 18], [o + 40, 9], [o + 40, 30], [o + 22, 30]], '#e8a420');
    poly(x, [[o + 1, 11], [o + 3, 13], [o + 3, 22], [o + 1, 22]], '#fff0a0');
    poly(x, [[o + 19, 6], [o + 20, 5], [o + 15, 14], [o + 14, 13]], '#fff0a0');
    R(x, o, 22, 41, 9, OL); R(x, o + 1, 23, 39, 7, '#d8941a'); R(x, o + 1, 23, 39, 2, '#fff0a0'); R(x, o + 1, 28, 39, 2, '#9a6410');
    for (const [gx, col] of [[10, TR.red], [20, TR.you], [30, TR.red]]) orb(x, o + gx, 26, 2, col);
    for (const gx of [0, 20, 40]) orb(x, o + gx, gx === 20 ? 3 : 8, 2, ['#b07a10', '#ffd23a', '#ffffff']);
    return c;
  });

  // ---------- backdrops ----------
  const SEA = { base: '#0d3c54', blobs: ['#114862', '#09304a', '#155474'], specks: ['#17506a', '#123f58'], dots: [], seed: 11 };
  const wavePic = () => once('waves', () => { const [c, x] = mk(256, 256), r = rng(33); for (let i = 0; i < 150; i++) { const wx = Math.floor(r() * 252), wy = Math.floor(r() * 254) + 1, col = r() < 0.25 ? '#4a9ab8' : '#226c8c', w = 2 + Math.floor(r() * 3); R(x, wx + 1, wy, w, 1, col); P(x, wx, wy - 1, col); P(x, wx + w + 1, wy - 1, col); } return c; });
  const GL = once('glints', () => { const r = rng(5); return Array.from({ length: 40 }, () => [Math.floor(r() * 320), Math.floor(r() * 180), r() * 3]); });
  function sea(g, t, cx, cy) {
    ground(g, cx, cy, 320, 180, SEA);
    const wp = wavePic(), ox = -(((Math.round(cx * 0.65 + t * 3)) % 256) + 256) % 256, oy = -(((Math.round(cy * 0.65)) % 256) + 256) % 256;
    for (let x = ox; x < 320; x += 256) for (let y = oy; y < 180; y += 256) g.drawImage(wp, x, y);
    for (const [x, y, ph] of GL) { const k = (t * 0.7 + ph) % 3; if (k < 0.9) { R(g, x, y, k < 0.45 ? 3 : 2, 1, '#bfefff'); if (k < 0.3) P(g, x + 1, y - 1, '#ffffff'); } }
  }
  const cloudPic = (seed, w) => once('cloud' + seed + w, () => {
    const [c, x] = mk(w + 8, 30), r = rng(seed), puffs = [];
    for (let i = 0; i < 6; i++) puffs.push([6 + r() * (w - 8), 14 + r() * 6, 5 + r() * 6]);
    for (const [px, py, pr] of puffs) disc(x, px, py + 1, pr + 1, '#8ab8d8');
    for (const [px, py, pr] of puffs) disc(x, px, py, pr, '#dcecf8');
    for (const [px, py, pr] of puffs) disc(x, px - 1, py - 2, pr - 2, '#ffffff');
    return c;
  });
  const shadowPic = (w, h) => once('sh' + w + 'x' + h, () => { const [c, x] = mk(w, h); blob(x, w / 2, h / 2, w / 2, h / 2, '#03141e', 1.6); return c; });
  const glowPic = (r, col, k) => once('glow' + r + col + k, () => { const [c, x] = mk(r * 2 + 2, r * 2 + 2); blob(x, r + 1, r + 1, r, r, col, k || 1.1); return c; });

  // ---------- the board ----------
  // map: rows of terrain letters ('.' = none); o.own: rows of y/r/o/v; o.objs: [{ c, r, k, tr, fl, hp }]; o.slide: { row, off, rd }
  const tilePos = (bx, by, c, r) => [bx + c * 26 + (r & 1) * 13, by + r * 17];
  function drawObj(g, t, ob, X, Y) {
    const b = ob.still ? 0 : bob(t + ob.c * 0.7 + ob.r, 3, 1);
    if (ob.k === 'city' || ob.k === 'cap') { put(g, cityPic(ob.tr), X + 12, Y + 6); if (ob.k === 'cap') put(g, starPic(), X + 3, Y + 1); if (ob.lv) for (let i = 0; i < ob.lv; i++) { R(g, X + 5 + i * 4, Y + 14, 3, 3, OL); P(g, X + 6 + i * 4, Y + 15, TR[ob.tr][2]); } return; }
    if (ob.k === 'crown') { put(g, glowPic(12, '#fff0a0', 0.7), X + 12, Y + 2); put(g, crownPic(), X + 12, Y + 1 + bob(t, 2.5, 2)); if (anim(t, 3, 4) === 0) P(g, X + 8, Y - 2, '#ffffff'); return; }
    ellipse(g, X + 12, Y + 13, 5, 1, 'rgba(0,0,0,0.35)');
    const p = unitPic(ob.k, ob.tr, ob.fl); g.drawImage(p, Math.round(X + 12 - p.width / 2), Math.round(Y + 14 - p.height + b));
    if (ob.hp) { const w = 12; R(g, X + 6, Y + 16, w, 3, OL); R(g, X + 7, Y + 17, w - 2, 1, '#3a1a1a'); R(g, X + 7, Y + 17, Math.round((w - 2) * ob.hp), 1, ob.tr === 'you' ? '#5aff7a' : '#ff6a5a'); }
  }
  function drawBoard(g, t, bx, by, map, o) {
    o = o || {};
    for (let r = 0; r < map.length; r++) {
      const row = map[r], n = row.length, L = n * 26, sx = bx + (r & 1) * 13;
      const sl = o.slide && o.slide.row === r ? o.slide.off : 0, xs = (c) => { const v = c * 26 + sl; return sl ? [((v % L) + L) % L, ((v % L) + L) % L - L] : [v]; };
      if (sl) { g.save(); g.beginPath(); g.rect(sx - 1, by + r * 17 - 30, L - 1, 60); g.clip(); }
      for (let c = 0; c < n; c++) {
        const k = row[c]; if (k === '.') continue;
        for (const xx of xs(c)) {
          const X = sx + xx, Y = by + r * 17; g.drawImage(tilePic(k), X - 2, Y - 13);
          const w = o.own && o.own[r] && OWN[o.own[r][c]]; if (w) g.drawImage(rimPic(TR[w]), X - 2, Y - 13);
          if (o.pick && o.pick[0] === c && o.pick[1] === r && anim(t, 3, 2) === 0) g.drawImage(rimPic(['#c89a1a', GOLD, '#fff0a0']), X - 2, Y - 13);
        }
      }
      for (const ob of o.objs || []) if (ob.r === r) for (const xx of xs(ob.c)) drawObj(g, t, ob, sx + xx, by + r * 17);
      if (sl) g.restore();
      if (o.slide && o.slide.row === r && o.slide.arrows !== false) {
        const Y = by + r * 17 + 6, ph = anim(t, 6, 3), ch = chevPic(o.slide.rd), dir = o.slide.dir || 1;
        for (let i = 0; i < 2; i++) {
          const a = ph === i ? 0 : 1;
          const lx = sx - 12 + i * 5, rx2 = sx + L + 1 + i * 5;
          if (dir > 0) { if (a === 0 || anim(t, 2, 2) === 0) { g.drawImage(ch, lx, Y); g.drawImage(ch, rx2, Y); } }
          else { const f = flip(ch); if (a === 0 || anim(t, 2, 2) === 0) { g.drawImage(f, lx, Y); g.drawImage(f, rx2, Y); } }
        }
      }
    }
  }

  // ---------- UI bits ----------
  function btn(g, x, y, w, h, label, o) {
    o = o || {};
    if (o.main) return drawBtn(g, { x, y, w, h, label, main: true }, o.hot);
    panel(g, x, y, w, h, o.hot); R(g, x + 1, y + 1, w - 2, 1, o.hot ? '#7a5418' : '#5a3a1c');
    text(g, label, x + w / 2, y + Math.floor((h - 7) / 2), o.off ? '#6a5a48' : o.hot ? '#ffffff' : CREAM, { a: 'c', fit: w - 4 });
  }
  function hpanel(g, x, y, w, h, title, hot) { panel(g, x, y, w, h, hot); R(g, x + 1, y + 1, w - 2, 11, HEAD); R(g, x + 1, y + 12, w - 2, 1, '#6a4a24'); text(g, title, x + w / 2, y + 3, GOLD, { a: 'c', sh: OL, fit: w - 6 }); }
  function starCount(g, x, y, n, plus) {
    panel(g, x, y, 82, 15); R(g, x + 1, y + 1, 80, 1, '#5a3a1c'); g.drawImage(starPic(), x + 3, y + 3);
    text(g, String(n), x + 14, y + 4, GOLD); text(g, 'STARS', x + 15 + tw(String(n)) + 3, y + 4, CREAM, { sh: null });
    if (plus) text(g, '+' + plus, x + 78, y + 4, MINT, { a: 'r', sh: null });
  }
  function topBar(g, x, y, n, plus, turn) {
    panel(g, x, y, 140, 15); R(g, x + 1, y + 1, 138, 1, '#5a3a1c');
    R(g, x + 3, y + 3, 7, 9, OL); R(g, x + 4, y + 4, 5, 7, TR.you[1]); R(g, x + 4, y + 4, 2, 7, TR.you[2]); R(g, x + 4, y + 9, 5, 2, TR.you[0]);
    g.drawImage(starPic(), x + 14, y + 3); text(g, String(n), x + 25, y + 4, GOLD); text(g, '+' + plus, x + 30 + tw(String(n)), y + 4, MINT, { sh: null });
    R(g, x + 70, y + 3, 1, 9, '#6a4a24'); text(g, 'TURN ' + turn, x + 105, y + 4, '#ffffff', { a: 'c', fit: 64 });
  }
  function turnBox(g, x, y, turn, of) { panel(g, x, y, 64, 15); R(g, x + 1, y + 1, 62, 1, '#5a3a1c'); text(g, 'TURN ' + turn + (of ? '/' + of : ''), x + 32, y + 4, '#ffffff', { a: 'c', fit: 60 }); }
  function floatUp(g, t, str, x, y, col, per) { const k = (t % (per || 2)) / (per || 2); if (k > 0.85) return; text(g, str, x, y - Math.round(k * 12), col, { a: 'c' }); }
  function sparkles(g, t, cx, cy, rad, n, col) { for (let i = 0; i < n; i++) { const a = t * 1.3 + i * Math.PI * 2 / n, rr = rad + (i % 2) * 3, x = Math.round(cx + Math.cos(a) * rr), y = Math.round(cy + Math.sin(a) * rr * 0.6); if ((anim(t, 8, n) + i) % 3 === 0) { P(g, x, y - 1, col); P(g, x, y + 1, col); P(g, x - 1, y, col); P(g, x + 1, y, col); } P(g, x, y, '#ffffff'); } }

  // ---------- maps ----------
  const MAP_A = ['wwgfggw', 'wgfgmgg', 'gmggwfg', 'fggcggm', 'gsgwgfg', 'wgfgmgw', 'wwggfww'];
  const OWN_A = ['..yy...', '.yyy...', '.yy..rr', '.y...rr', '....rr.', '.oo....', '.ooo...'];

  // ---------- TITLE 1: morning sea, the board sliding behind the logo ----------
  function title1(g, t) {
    sea(g, t, t * 6, t * 2);
    for (const [s, w, sp, y, off] of [[3, 70, 5, 120, 30], [9, 54, 7, 150, 200]]) { const x = ((off + t * sp) % 420) - 60; g.drawImage(shadowPic(w, 14), Math.round(x + 10), y); }
    const bx = 116, by = 70;
    g.drawImage(shadowPic(220, 140), bx - 4, by - 2);
    const off = Math.round(Math.sin(t * 1.2) * 13);
    drawBoard(g, t, bx, by, MAP_A, { own: OWN_A, slide: { row: 3, off, dir: off >= 0 ? 1 : -1 }, objs: [
      { c: 2, r: 0, k: 'cap', tr: 'you', lv: 3 }, { c: 2, r: 1, k: 'war', tr: 'you' }, { c: 3, r: 3, k: 'crown' }, { c: 1, r: 3, k: 'ride', tr: 'you' },
      { c: 5, r: 2, k: 'city', tr: 'red', lv: 2 }, { c: 5, r: 3, k: 'war', tr: 'red', fl: 1 }, { c: 4, r: 4, k: 'arch', tr: 'red', fl: 1 }, { c: 2, r: 6, k: 'city', tr: 'org', lv: 1 }, { c: 2, r: 5, k: 'war', tr: 'org' }] });
    for (const [s, w, sp, y, off2] of [[3, 70, 5, 104, 30], [9, 54, 7, 132, 200], [4, 90, 3, 6, 120]]) { const x = ((off2 + t * sp) % 420) - 60; g.drawImage(cloudPic(s, w), Math.round(x), y - 14); }
    R(g, 0, 0, 320, 180, 'rgba(4,10,20,0.18)');
    bigText(g, 'SLIDECROWN', 160, 12, 3, RAMPS.honey, RAMPS.honeySh);
    const lx = 160 - (tw('SLIDECROWN', 3) + 4) / 2; put(g, crownPic(), lx + 2 + 7 * 18 + 7, 8 + bob(t, 2, 1));
    text(g, 'SLIDE THE MAP. TAKE THE CROWN.', 160, 42, '#fff0c0', { a: 'c' });
    btn(g, 14, 66, 90, 15, 'PLAY', { main: true });
    btn(g, 14, 85, 90, 13, 'CONTINUE');
    btn(g, 14, 101, 90, 13, 'HOW TO PLAY', { hot: true });
    btn(g, 14, 117, 90, 13, 'SETTINGS');
    panel(g, 14, 134, 90, 13); g.drawImage(starPic(), 17, 137); text(g, '38 STARS BANKED', 27, 137, MINT, { sh: null, fit: 74 });
    text(g, 'TURN 9 SAVED - TIDE VS 2 BOTS', 8, 166, DIM, { fit: 150 });
  }

  // ---------- TITLE 2: dusk, the crown island and four tribes ----------
  const duskSky = () => once('dusk', () => {
    const [c, x] = mk(320, 180);
    vgrad(x, 0, 0, 320, 104, ['#1a0e3a', '#3a1450', '#7a2a5a', '#d0504a', '#ff9a4a', '#ffd080']);
    disc(x, 160, 104, 26, '#ffe0a0'); disc(x, 160, 104, 22, '#fff4d0');
    for (let k = 0; k < 6; k++) R(x, 132, 82 + k * 4, 56, 1, k % 2 ? '#ff9a4a' : '#ffc070');
    vgrad(x, 0, 104, 320, 76, ['#5a2448', '#2a1438', '#120a24']);
    for (let j = 0; j < 70; j++) { const w = 30 - j * 0.3 + (j % 3) * 6; if (j % 2 === 0) R(x, 160 - w / 2 + ((j * 7) % 9) - 4, 105 + j, w, 1, j < 20 ? '#ffd080' : j < 45 ? '#d0604a' : '#7a2a4a'); }
    for (const [cx, cy, w] of [[50, 58, 80], [250, 26, 100], [110, 66, 60], [276, 70, 70]]) { ellipse(x, cx, cy + 1, w / 2, 3, '#5a1a48'); ellipse(x, cx, cy, w / 2 - 4, 2, '#ff8a6a'); ellipse(x, cx - 6, cy - 1, w / 4, 1, '#ffc0a0'); }
    return c;
  });
  function title2(g, t) {
    g.drawImage(duskSky(), 0, 0);
    for (let i = 0; i < 26; i++) { const r = rng(400 + i), x = Math.floor(r() * 320), y = 108 + Math.floor(r() * 70), k = (t * 0.9 + r() * 3) % 3; if (k < 1) R(g, x, y, 3, 1, y < 130 ? '#ffd080' : '#c0506a'); }
    // the crown island: the crown tile and its six neighbours
    const bx = 108, by = 80, isl = ['.fgg.', 'gmcsg', '.gwg.'];
    // far islands sitting on the horizon, as dark shapes
    for (const [fx, fy, k] of [[22, 92, 'f'], [44, 96, 'm'], [258, 90, 'f'], [282, 95, 'g'], [270, 99, 'm']]) g.drawImage(tint(tilePic(k), fy < 94 ? '#4a1a48' : '#3a1438'), fx, fy);
    g.drawImage(shadowPic(150, 70), bx - 10, by + 2);
    const pulse = anim(t, 4, 2);
    put(g, glowPic(40, pulse ? '#ffe080' : '#ffd060'), bx + 2 * 26 + 13 + 12, by + 17 + 4);
    drawBoard(g, t, bx, by, isl, { objs: [
      { c: 1, r: 0, k: 'war', tr: 'you' }, { c: 0, r: 1, k: 'arch', tr: 'grn' }, { c: 4, r: 1, k: 'war', tr: 'org', fl: 1 }, { c: 1, r: 2, k: 'ride', tr: 'red' }, { c: 3, r: 2, k: 'war', tr: 'grn', fl: 1 }] });
    const cx = bx + 2 * 26 + 13 + 12, cy = by + 17 - 14 + bob(t, 2, 2);
    put(g, bigCrown(), cx, cy); sparkles(g, t, cx, cy + 2, 30, 6, '#fff0a0');
    bigText(g, 'SLIDECROWN', 160, 5, 3, RAMPS.ember, RAMPS.emberSh);
    text(g, '4 TRIBES. 1 CROWN. NO MAP STAYS STILL.', 160, 38, '#ffe8c0', { a: 'c' });
    btn(g, 18, 156, 86, 13, 'HOW TO PLAY');
    btn(g, 117, 155, 86, 15, 'PLAY', { main: true, hot: anim(t, 2, 2) === 0 });
    btn(g, 216, 156, 86, 13, 'SETTINGS');
    text(g, 'HOLD THE CROWN 3 TURNS TO WIN', 160, 145, '#ffd0a0', { a: 'c' });
  }

  // ---------- TITLE 3: winter night, frozen rows, aurora ----------
  const nightSky = () => once('night', () => {
    const [c, x] = mk(360, 180), r = rng(21);
    vgrad(x, 0, 0, 360, 180, ['#04061a', '#0a1232', '#12244a', '#1a3258']);
    for (let i = 0; i < 140; i++) P(x, r() * 360, r() * 120, r() < 0.3 ? '#8a9ad0' : '#3a4a7a');
    for (let px = 0; px < 360; px++) { const cy = 70 + Math.sin(px * 0.028) * 12 + Math.sin(px * 0.071) * 5; for (let dy = -16; dy <= 16; dy++) { const f = 1 - Math.abs(dy) / 16, y = Math.round(cy + dy); if (bay(px, y) < f * 0.7) P(x, px, y, dy < -4 ? '#1a6a7a' : dy < 6 ? '#2ad0a0' : '#145a5a'); } }
    return c;
  });
  const FLAKES = once('flakes', () => { const r = rng(9); return Array.from({ length: 70 }, () => [r() * 320, r() * 190, 6 + r() * 10, r() * 6, r() < 0.3]); });
  function title3(g, t) {
    g.drawImage(nightSky(), -20 + Math.round(Math.sin(t * 0.3) * 6), 0);
    for (let i = 0; i < 12; i++) { const r = rng(90 + i), x = Math.floor(r() * 320), y = Math.floor(r() * 110); if (anim(t + r() * 3, 2, 3) === 0) { P(g, x, y, '#ffffff'); P(g, x - 1, y, '#8a9ad0'); P(g, x + 1, y, '#8a9ad0'); } }
    const map = ['nNnin', 'iNnnN', 'nincN', 'Nnnin', 'nNnnn'], own = ['.yy..', 'yyy..', '.y...', '.....', '.....'];
    const bx = 16, by = 92;
    g.drawImage(shadowPic(170, 110), bx - 6, by);
    const off = Math.round(Math.max(-26, Math.min(26, Math.sin(t * 0.9) * 34)));
    drawBoard(g, t, bx, by, map, { own, slide: { row: 2, off, dir: off >= 0 ? 1 : -1 }, objs: [
      { c: 1, r: 0, k: 'cap', tr: 'you', lv: 2 }, { c: 0, r: 2, k: 'ride', tr: 'you' }, { c: 3, r: 2, k: 'crown' }, { c: 2, r: 1, k: 'war', tr: 'you' }, { c: 3, r: 3, k: 'war', tr: 'red', fl: 1 }, { c: 4, r: 4, k: 'arch', tr: 'red', fl: 1 }] });
    for (const [x0, y0, sp, ph, big] of FLAKES) { const y = (y0 + t * sp) % 190 - 5, x = Math.round(x0 + Math.sin(t * 0.8 + ph) * 3); P(g, x, y, '#ffffff'); if (big) { P(g, x + 1, y, '#c8d8f0'); P(g, x, y + 1, '#c8d8f0'); } }
    bigText(g, 'SLIDECROWN', 104, 14, 3, RAMPS.sea, RAMPS.seaSh);
    text(g, 'THE ROWS FREEZE. THE CROWN WAITS.', 104, 44, '#d0fff8', { a: 'c' });
    panel(g, 214, 62, 98, 98); R(g, 215, 63, 96, 1, '#5a3a1c');
    text(g, 'WINTER MAP', 263, 67, GOLD, { a: 'c' });
    btn(g, 220, 79, 86, 15, 'PLAY', { main: true });
    btn(g, 220, 98, 86, 13, 'CONTINUE');
    btn(g, 220, 114, 86, 13, 'HOW TO PLAY');
    btn(g, 220, 130, 86, 13, 'SETTINGS', { hot: true });
    text(g, 'ICE TILES SLIDE 2', 263, 148, MINT, { a: 'c', sh: null, fit: 90 });
    text(g, 'SEASON 2 - FROZEN ROWS', 312, 170, DIM, { a: 'r' });
  }

  // ---------- MENU 1: new game lobby, pick a tribe ----------
  const TRIBES = [['you', 'TIDE', 'QUICK ROWS', 'ride'], ['red', 'EMBER', 'HARD RAIDS', 'war'], ['org', 'DUNE', 'MORE STARS', 'arch'], ['grn', 'MOSS', 'DEEP WOODS', 'war']];
  function menu1(g, t) {
    sea(g, t, t * 4, 0);
    R(g, 0, 0, 320, 180, 'rgba(4,4,12,0.35)');
    hpanel(g, 10, 6, 300, 168, 'NEW GAME - PICK YOUR TRIBE');
    const STATS = { you: [2, 4], red: [4, 2], org: [3, 3], grn: [3, 2] };
    TRIBES.forEach(([tr, name, trait, kind], i) => {
      const x = 18 + i * 72, y = 22, sel = i === 0, T = TR[tr];
      panel(g, x, y, 68, 74, sel); R(g, x + 1, y + 1, 66, 13, T[0]); R(g, x + 1, y + 1, 66, 1, T[2]); R(g, x + 1, y + 14, 66, 1, OL);
      text(g, name, x + 34, y + 4, '#ffffff', { a: 'c' });
      if (sel) g.drawImage(once('selglow', () => { const [c, xx] = mk(46, 26); blob(xx, 23, 13, 22, 12, '#2a4a7a', 0.5); return c; }), x + 11, y + 17);
      const X = x + 34 - 12, Y = y + 22;
      g.drawImage(tilePic(tr === 'org' ? 's' : tr === 'grn' ? 'f' : tr === 'red' ? 'm' : 'g'), X - 2, Y - 13);
      g.drawImage(rimPic(T), X - 2, Y - 13);
      drawObj(g, sel ? t : 0, { c: 0, r: 0, k: kind, tr, still: !sel }, X, Y);
      text(g, trait, x + 34, y + 48, sel ? GOLD : CREAM, { a: 'c', sh: null, fit: 62 });
      const [atk, mov] = STATS[tr];
      text(g, 'ATK', x + 8, y + 57, DIM, { sh: null, sm: true }); pips(g, x + 26, y + 56, atk, 5, T[1]);
      text(g, 'SLIDE', x + 8, y + 65, DIM, { sh: null, sm: true }); pips(g, x + 30, y + 64, mov, 5, T[2]);
      if (sel) { R(g, x + 46, y - 4, 22, 9, OL); R(g, x + 47, y - 3, 20, 7, GOLD); text(g, 'YOU', x + 57, y - 3, '#2a1a08', { a: 'c', sh: null, sm: true }); }
    });
    const rows = [['MODE: CROWN', 1], ['MAP: 7 X 7', 0], ['RIVALS: 3 BOTS', 0], ['BOTS: NORMAL', 0], ['TURN LIMIT: 30', 0], ['STARTING STARS: 5', 0]];
    rows.forEach(([l, h], i) => btn(g, 18 + (i % 2) * 146, 101 + Math.floor(i / 2) * 14, 140, 13, l, { hot: h }));
    text(g, 'HOLD THE CENTRE CROWN 3 TURNS TO WIN', 160, 146, DIM, { a: 'c', sh: null, fit: 284 });
    btn(g, 18, 157, 70, 13, 'BACK');
    btn(g, 214, 156, 88, 15, 'START', { main: true });
  }

  // ---------- PLAY scenes (also used behind menus) ----------
  const MAP_L = ['wgfgggw', 'gfggmgg', 'gmgsgfg', 'fggcgmg', 'ggfgwgg', 'wgmgfgw', 'wwgfgww'];
  const OWN_L = ['yyy..rr', 'yyy.rrr', 'yyy.rrr', 'yyy.rr.', 'yyy.oo.', '.yy.oo.', '..yooo.'];
  function lateScene(g, t, quiet) {
    sea(g, t, 40 + t * 3, 20);
    const bx = 62, by = 34;
    g.drawImage(shadowPic(220, 140), bx - 6, by - 2);
    const off = Math.round(Math.max(-18, Math.min(0, Math.sin(t * 1.4) * 28)));
    drawBoard(g, t, bx, by, MAP_L, { own: OWN_L, pick: [3, 3], slide: { row: 2, off, rd: 1, dir: -1, arrows: !quiet }, objs: [
      { c: 0, r: 1, k: 'cap', tr: 'you', lv: 4 }, { c: 1, r: 3, k: 'city', tr: 'you', lv: 2 }, { c: 0, r: 5, k: 'city', tr: 'you', lv: 1 },
      { c: 6, r: 1, k: 'cap', tr: 'red', lv: 3 }, { c: 5, r: 3, k: 'city', tr: 'red', lv: 1 }, { c: 5, r: 6, k: 'city', tr: 'org', lv: 2 },
      { c: 3, r: 3, k: 'war', tr: 'you', hp: 0.6 }, { c: 2, r: 3, k: 'arch', tr: 'you', hp: 1 }, { c: 3, r: 4, k: 'ride', tr: 'you', hp: 0.8 },
      { c: 4, r: 3, k: 'war', tr: 'red', fl: 1, hp: 0.9 }, { c: 4, r: 2, k: 'ride', tr: 'red', fl: 1, hp: 0.5 }, { c: 4, r: 4, k: 'war', tr: 'org', fl: 1, hp: 0.7 }, { c: 5, r: 2, k: 'arch', tr: 'red', fl: 1, hp: 1 }] });
    // the crown above the held tile
    const [cx, cy] = tilePos(bx, by, 3, 3);
    put(g, glowPic(14, '#fff0a0', 0.55), cx + 12, cy - 12); put(g, crownPic(), cx + 12, cy - 14 + bob(t, 2.5, 2)); sparkles(g, t, cx + 12, cy - 12, 12, 4, '#fff0a0');
    return [bx, by];
  }

  // ---------- MENU 2: settings over a live game ----------
  function menu2(g, t) {
    lateScene(g, t, true);
    R(g, 0, 0, 320, 180, 'rgba(4,4,12,0.7)');
    const x = 70, y = 8, w = 180;
    hpanel(g, x, y, w, 166, 'SETTINGS');
    ['GAME', 'SOUND', 'SCREEN', 'HUD'].forEach((l, i) => { const bx = x + 5 + i * 43, on = i === 0; panel(g, bx, y + 16, 41, 11, on); text(g, l, bx + 20.5, y + 18, on ? GOLD : '#c8b08a', { a: 'c', sh: null, fit: 38 }); });
    const rows = ['SLIDE SPEED: FAST', 'SLIDE PREVIEW: GHOST', 'CONFIRM SLIDE: ON', 'UNDO: 1 A TURN', 'BOT TURNS: QUICK', 'TILE BORDERS: BOLD', 'END TURN: ASK'];
    rows.forEach((l, i) => btn(g, x + 6, y + 30 + i * 13, w - 12, 12, l, { hot: i === 1 }));
    const ny = y + 30 + 7 * 13;
    btn(g, x + 6, ny, 14, 12, '-'); btn(g, x + 22, ny, w - 44, 12, 'MAP ZOOM: 2X'); btn(g, x + w - 20, ny, 14, 12, '+');
    R(g, x + 6, ny + 15, w - 12, 1, '#6a4a24');
    text(g, 'GHOST: SEE WHERE TILES LAND', x + w / 2, ny + 19, DIM, { a: 'c', sh: null, fit: w - 12 });
    btn(g, x + 6, y + 149, 56, 13, 'RESET'); btn(g, x + w - 62, y + 149, 56, 13, 'BACK');
  }

  // ---------- MENU 3: tech tree ----------
  const TECH = [
    { id: 'road', n: 'ROADS', x: 34, y: 44, s: 2, ic: 'road' }, { id: 'sail', n: 'SAILING', x: 34, y: 88, s: 2, ic: 'boat' }, { id: 'ride', n: 'RIDING', x: 34, y: 132, s: 2, ic: 'horse' },
    { id: 'dbl', n: '2X SLIDE', x: 96, y: 34, s: 1, cost: 8, ic: 'dbl', from: 'road' }, { id: 'anc', n: 'ANCHOR', x: 96, y: 78, s: 1, cost: 6, ic: 'anchor', from: 'sail', sel: 1 }, { id: 'cav', n: 'CAVALRY', x: 96, y: 122, s: 2, ic: 'horse', from: 'ride' },
    { id: 'col', n: 'COLUMNS', x: 158, y: 54, s: 0, cost: 12, ic: 'col', from: 'dbl' }, { id: 'fer', n: 'FERRY', x: 158, y: 98, s: 0, cost: 10, ic: 'ferry', from: 'anc' }, { id: 'grd', n: 'GUARDS', x: 158, y: 140, s: 1, cost: 9, ic: 'shield', from: 'cav' },
  ];
  function menu3(g, t) {
    sea(g, t, 200, 60);
    R(g, 0, 0, 320, 180, 'rgba(4,4,12,0.55)');
    hpanel(g, 4, 4, 204, 172, 'TECH');
    panel(g, 230, 6, 82, 15); g.drawImage(starPic(), 233, 9); text(g, '14', 244, 10, GOLD); text(g, '+5', 308, 10, MINT, { a: 'r', sh: null });
    const by = (id) => TECH.find((q) => q.id === id);
    for (const q of TECH) if (q.from) {
      const p = by(q.from), x0 = p.x + 14, y0 = p.y + 10, x1 = q.x - 2, y1 = q.y + 10, mx = Math.round((x0 + x1) / 2), lit = p.s === 2 && q.s >= 1, col = q.s === 2 ? TR.you[2] : lit ? GOLD : '#5a4a3a';
      R(g, x0, y0 - 1, mx - x0 + 1, 3, OL); R(g, mx - 1, Math.min(y0, y1) - 1, 3, Math.abs(y1 - y0) + 3, OL); R(g, mx, y1 - 1, x1 - mx, 3, OL);
      R(g, x0, y0, mx - x0, 1, col); R(g, mx, Math.min(y0, y1), 1, Math.abs(y1 - y0) + 1, col); R(g, mx, y1, x1 - mx, 1, col);
    }
    for (const q of TECH) {
      const X = q.x - 12, Y = q.y;
      g.drawImage(tilePic(q.s === 2 ? 'w' : q.s === 1 ? 'c' : 'x'), X - 2, Y - 13);
      if (q.s === 2) g.drawImage(rimPic(TR.you), X - 2, Y - 13);
      if (q.sel && anim(t, 3, 2) === 0) g.drawImage(rimPic(['#ffffff', '#ffffff', '#fff0a0']), X - 2, Y - 13);
      const ic = iconPic(q.ic, q.s === 2 ? '#ffffff' : q.s === 1 ? '#5a3208' : '#9a9ab0'); g.drawImage(ic, Math.round(X + 12 - ic.width / 2), Math.round(Y + 10 - ic.height / 2) + (q.sel ? bob(t, 4, 1) : 0));
      text(g, q.n, q.x, Y + 25, q.s === 2 ? TR.you[2] : q.s === 1 ? GOLD : '#7a6a5a', { a: 'c', sh: OL, fit: 58 });
      if (q.cost) { g.drawImage(starPic(), q.x + 13, Y - 2); text(g, String(q.cost), q.x + 22, Y - 1, q.s ? '#ffffff' : '#8a7a6a', { sh: OL }); }
    }
    ['TIER 1', 'TIER 2', 'TIER 3'].forEach((l, i) => text(g, l, 34 + i * 62, 19, '#8a6a4a', { a: 'c', sh: null, sm: true }));
    // info card
    hpanel(g, 212, 26, 100, 150, 'ANCHOR', true);
    g.drawImage(tilePic('g'), 248, 44); g.drawImage(rimPic(TR.you), 248, 44);
    const ap = iconPic('anchor', GOLD); const ab = bob(t, 3, 1); g.drawImage(ap, 262 - 3, 60 + ab);
    for (let i = 0; i < 4; i++) { const k = anim(t, 4, 4) === i; P(g, 252 + i * 7, 74, k ? GOLD : '#7a5418'); }
    ['PIN ONE TILE.', 'SLIDES PASS', 'IT BY. UNITS', 'ON IT STAY', 'PUT.'].forEach((l, i) => text(g, l, 216, 84 + i * 9, CREAM, { sh: null }));
    g.drawImage(starPic(), 216, 132); text(g, 'COST 6', 227, 133, GOLD, { sh: OL }); text(g, 'NEEDS SAILING', 216, 144, DIM, { sh: null, fit: 92, sm: true });
    btn(g, 217, 156, 90, 15, 'RESEARCH', { main: true, hot: anim(t, 2, 2) === 0 });
  }

  // ---------- PLAY 1: a row mid-slide, units riding along ----------
  function play1(g, t) {
    sea(g, t, 120 + t * 3, 40);
    const bx = 62, by = 36;
    g.drawImage(shadowPic(220, 140), bx - 6, by - 2);
    const k = (t * 0.55) % 1.3, e = Math.min(1, k / 0.9), off = Math.round((1 - (1 - e) * (1 - e)) * 26);
    const objs = [
      { c: 2, r: 0, k: 'cap', tr: 'you', lv: 3 }, { c: 2, r: 1, k: 'war', tr: 'you', hp: 1 },
      { c: 1, r: 4, k: 'ride', tr: 'you', hp: 1 }, { c: 3, r: 4, k: 'war', tr: 'you', hp: 0.7 }, { c: 5, r: 4, k: 'war', tr: 'red', fl: 1, hp: 1 },
      { c: 5, r: 2, k: 'city', tr: 'red', lv: 2 }, { c: 6, r: 3, k: 'arch', tr: 'red', fl: 1, hp: 0.6 }, { c: 3, r: 3, k: 'crown' }, { c: 2, r: 6, k: 'city', tr: 'org', lv: 1 }, { c: 1, r: 5, k: 'war', tr: 'org', hp: 1 }];
    const ry = by + 4 * 17, rx = bx, L = 7 * 26;
    // the row's rail: a gold dithered lane out past both ends
    g.drawImage(once('rail', () => { const [c, x] = mk(L + 44, 22); for (let i = 0; i < L + 44; i++) for (let j = 2; j < 22; j++) if (bay(i, j) < 0.22 + (j > 5 && j < 18 ? 0.18 : 0)) P(x, i, j, '#6a5a20'); return c; }), rx - 22, ry);
    drawBoard(g, t, bx, by, MAP_A, { own: OWN_A, slide: { row: 4, off }, objs });
    // riders leave speed lines while the row moves
    if (e < 1) for (const c of [1, 3, 5]) { const x = bx + c * 26 + off + 12; for (let d = 0; d < 3; d++) R(g, x - 10 - d * 4 - Math.round((1 - e) * 4), ry + 1 + d * 3, 4 - d, 1, c === 5 ? '#ffb0b8' : '#ffffff'); }
    const ch = chevPic(), ph = anim(t, 8, 3);
    for (let i = 0; i < 3; i++) if (ph === i || anim(t, 4, 2)) { g.drawImage(ch, rx - 30 + i * 6, ry + 6); g.drawImage(ch, rx + L + 4 + i * 6, ry + 6); }
    topBar(g, 4, 4, 12, 5, 9);
    panel(g, 160 - 80, 160, 160, 15, true); g.drawImage(ch, 86, 164); text(g, 'ROW 5 SLIDES ONE STEP', 164, 164, '#ffffff', { a: 'c', fit: 140 });
    btn(g, 250, 162, 66, 13, 'UNDO');
    if (e >= 1) text(g, 'SLID!', rx + L + 32, ry - 2 - Math.min(4, Math.round((k - 0.9) * 20)), MINT, { a: 'c' });
  }

  // ---------- PLAY 2: three cities lined up, an enemy cut off ----------
  const MAP_B = ['wwgfggw', 'wgfgmgg', 'ggggggg', 'fgmcgww', 'gsgwwgw', 'wgfgwww', 'wwggfww'];
  const OWN_B = ['..yy...', '.yyy...', '.yyyyy.', '.y.....', '.....r.', '.......', '.......'];
  function play2(g, t) {
    sea(g, t, 60 + t * 3, 80);
    const bx = 62, by = 36;
    g.drawImage(shadowPic(220, 140), bx - 6, by - 2);
    drawBoard(g, t, bx, by, MAP_B, { own: OWN_B, objs: [
      { c: 2, r: 0, k: 'cap', tr: 'you', lv: 3 }, { c: 1, r: 2, k: 'city', tr: 'you', lv: 2 }, { c: 3, r: 2, k: 'city', tr: 'you', lv: 2 }, { c: 5, r: 2, k: 'city', tr: 'you', lv: 1 },
      { c: 3, r: 3, k: 'crown' }, { c: 2, r: 1, k: 'war', tr: 'you', hp: 1 }, { c: 5, r: 4, k: 'war', tr: 'red', fl: 1, hp: 0.4 }, { c: 1, r: 4, k: 'ride', tr: 'you', hp: 1 }] });
    // the line: a glowing road across row 3
    const [x1, y1] = tilePos(bx, by, 1, 2), [x3] = tilePos(bx, by, 5, 2), ly = y1 + 16, ph = anim(t, 10, 6);
    R(g, x1 + 12, ly - 1, x3 - x1, 3, OL);
    for (let x = x1 + 12; x < x3 + 12; x++) P(g, x, ly, (x + ph) % 6 < 3 ? '#fff0a0' : GOLD);
    for (const c of [1, 3, 5]) { const [cx, cy] = tilePos(bx, by, c, 2); sparkles(g, t + c, cx + 12, cy + 4, 13, 3, '#fff0a0'); }
    floatUp(g, t, '+3', x3 + 30, y1 - 2, GOLD, 2); g.drawImage(starPic(), x3 + 38, y1 - 2 - Math.round(((t % 2) / 2) * 12));
    // the cut off enemy: water all round it, a red ring and a tag
    const [ex, ey] = tilePos(bx, by, 5, 4), rr = 14 + anim(t, 6, 3);
    for (let a = 0; a < 40; a++) { const an = a / 40 * Math.PI * 2; if (a % 2 === 0) P(g, ex + 12 + Math.cos(an) * rr, ey + 6 + Math.sin(an) * rr * 0.7, '#ff5a4a'); }
    panel(g, ex + 22, ey + 8, 52, 13, false); text(g, 'CUT OFF!', ex + 48, ey + 11, '#ff8a7a', { a: 'c', sh: null, fit: 48 });
    bigText(g, 'CITIES LINED!', 160, 5 + bob(t, 5, 1), 2, RAMPS.honey, RAMPS.honeySh);
    text(g, '3 IN A ROW - +3 STARS A TURN', 160, 26, '#fff0c0', { a: 'c' });
    topBar(g, 4, 162, 15, 8, 14);
    btn(g, 240, 162, 76, 15, 'END TURN', { main: true });
  }

  // ---------- PLAY 3: late game, the crown held and contested ----------
  function play3(g, t) {
    const [bx, by] = lateScene(g, t);
    // a warning: ember can slide row 3 and carry your units off the crown
    const [, ry] = tilePos(bx, by, 0, 2);
    panel(g, 4, ry - 4, 46, 22, true); text(g, 'EMBER', 27, ry - 1, '#ff8a7a', { a: 'c', sh: null }); text(g, 'CAN SLIDE', 27, ry + 8, CREAM, { a: 'c', sh: null, fit: 42 });
    // HUD: turn and crown hold (top), stars and END TURN (bottom)
    panel(g, 104, 3, 112, 28, true); R(g, 105, 4, 110, 1, '#7a5418');
    text(g, 'TURN 27/30', 160, 6, '#ffffff', { a: 'c' });
    text(g, 'HELD', 110, 18, GOLD, { sh: null });
    for (let i = 0; i < 3; i++) { const x = 140 + i * 22, lit = i < 2; if (lit || anim(t, 3, 2) === 0) g.drawImage(crownPic(), x, 16); else { { R(g, x + 1, 18, 11, 7, OL); R(g, x + 2, 19, 9, 5, '#3a2a14'); } } }
    starCount(g, 4, 162, 31, 11);
    if (anim(t, 2, 2) === 0) text(g, 'HOLD 1 MORE TURN!', 163, 166, '#fff0a0', { a: 'c' });
    btn(g, 240, 162, 76, 15, 'END TURN', { main: true, hot: anim(t, 2, 2) === 0 });
  }

  ART[ID] = { shots: [
    { kind: 'title', label: 'Title - Morning Sea', draw: themed(title1) },
    { kind: 'title', label: 'Title - Dusk Crown', draw: themed(title2) },
    { kind: 'title', label: 'Title - Winter Night', draw: themed(title3) },
    { kind: 'menu', label: 'New Game - Pick Tribe', draw: themed(menu1) },
    { kind: 'menu', label: 'Settings', draw: themed(menu2) },
    { kind: 'menu', label: 'Tech Tree', draw: themed(menu3) },
    { kind: 'play', label: 'Row Mid-Slide', draw: themed(play1) },
    { kind: 'play', label: 'Cities Lined Up', draw: themed(play2) },
    { kind: 'play', label: 'Crown Contested', draw: themed(play3) },
  ] };
})();
