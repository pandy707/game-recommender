(() => {
  const ID = 'm2-01';
  /* MOLTWOOD - soft pixel creature taming in a forest that freezes a little more each day.
     Panels lean frost-blue, hot = gold. Shed skins are glassy and glitter. */
  const CREAM = '#eef8ff', SOFT = '#b8d0e4', MUTE = '#7890a8', OFFC = '#3a4a5e', GLIT = '#e8c8ff', LOST = '#ff8a8a';
  const MYTHEME = { edge: '#5a7a9a', fill: 'rgba(8,16,28,0.92)', hot: GOLD };
  const STRIP = '#16283a', HOTROW = '#24405a';
  const themed = (fn) => (g, t) => { const o = { edge: THEME.edge, fill: THEME.fill, hot: THEME.hot }; Object.assign(THEME, MYTHEME); try { fn(g, t); } finally { Object.assign(THEME, o); g.globalAlpha = 1; } };
  const btn = (g, x, y, w, h, label, main, hot) => drawBtn(g, { x, y, w, h, label, main }, hot);
  const ICE = ['#ffffff', '#e8f8ff', '#c0e8ff', '#8ac8f0', '#5a98d0', '#3a6aa8', '#24447a'], ICESH = '#0a1630';
  const FLEAF = ['#ffffff', '#e8fff4', '#c0f0d8', '#8ad8a0', '#5ab068', '#3a8a44', '#1e5a2a'], FLEAFSH = '#0a2014';
  const clamp = (v) => Math.max(0, Math.min(1, v));

  /* ---------- ramps ---------- */
  const RP = {
    kip: ['#2a6a3a', '#5ab85a', '#b8f0a0'], leaf: ['#1e5a2a', '#3a9a3a', '#9ae07a'],
    moth: ['#4a2a7a', '#8a5ad0', '#d8b8ff'], wing: ['#3a2a6a', '#6a5ab8', '#b8a0f0'],
    nib: ['#3a5a8a', '#8ab4e0', '#eaf6ff'], bark: ['#7a3a10', '#d07a2a', '#ffc070'], bug: ['#2a1a1a', '#4a3030', '#7a5a50'],
    rime: ['#24345e', '#4a6aa8', '#a0c0ec'], ice: ['#6a9ac8', '#c0e4ff', '#ffffff'],
  };
  // a shed skin: glassy, tinted by who shed it (GL is set per skin while it is drawn)
  const SKP = { kip: ['#3a7a6a', '#b0ecd0', '#ffffff'], kip2: ['#3a7a6a', '#b0ecd0', '#ffffff'], moth: ['#6a5aa8', '#dccaff', '#ffffff'], nib: ['#4a6a98', '#c0e0ff', '#ffffff'], bark: ['#8a6a4a', '#ffdcb0', '#ffffff'], rime: ['#4a6a98', '#c0e0ff', '#ffffff'] };
  let GL = SKP.nib;
  const NAMES = { kip: 'MOSSKIP', kip2: 'MOSSCALE', moth: 'DUSKMOTH', nib: 'FROSTNIB', bark: 'BARKBUG', rime: 'RIMEHORN' };

  /* ---------- icons ---------- */
  const ICO = {
    flake: sprite(['..w..', 'w.w.w', '.www.', 'wwcww', '.www.', 'w.w.w', '..w..'], { w: '#e8f8ff', c: '#8ac8f0' }),
    leaf: sprite(['...gg', '..glg', '.glg.', 'glg..', 'gg...'], { g: '#3a9a3a', l: '#a0e07a' }),
    heart: sprite(['rr.rr', 'rwrrr', 'rrrrr', '.rrr.', '..r..'], { r: '#ff5a6a', w: '#ffc0c8' }),
    shard: sprite(['..a.', '.abb', 'abbc', 'bbcc', '.cc.'], { a: '#ffffff', b: '#d8b8ff', c: '#8a6ad0' }),
    sun: sprite(['y.y.y', '.yyy.', 'yywyy', '.yyy.', 'y.y.y'], { y: '#ffc04a', w: '#fff4c0' }),
    moon: sprite(['.mmm', 'mm..', 'mm..', 'mm..', '.mmm'], { m: '#d8e8ff' }),
    lock: sprite(['.ooo.', 'o...o', 'ooooo', 'oyyyo', 'oywyo', 'ooooo'], { o: '#8aa8c8', y: '#4a6a8a', w: '#c8e0f0' }),
    paw: sprite(['p.p', '.p.', 'ppp'], { p: '#ffd890' }),
  };

  /* ---------- creatures: chubby shapes, cached per kind/size/blink/skin ---------- */
  function bod(x, cx, cy, rx, ry, c) {
    rx = Math.round(rx); ry = Math.round(ry);
    ellipse(x, cx, cy, rx + 1, ry + 1, OL); ellipse(x, cx, cy, rx, ry, c[0]); ellipse(x, cx - 1, cy - 1, rx - 1, ry - 1, c[1]);
    if (rx > 3 && ry > 3) for (let yy = -ry; yy <= ry; yy++) for (let xx = -rx; xx <= rx; xx++) {
      const d1 = (xx * xx) / (rx * rx) + (yy * yy) / (ry * ry), d2 = ((xx + 1) ** 2) / ((rx - 1) ** 2) + ((yy + 1) ** 2) / ((ry - 1) ** 2);
      if (d1 < 0.95 && d2 >= 0.62 && (xx + yy) > 0 && bay(cx + xx, cy + yy) < 0.5) P(x, cx + xx, cy + yy, c[0]);
    }
    ellipse(x, cx - Math.round(rx * 0.42), cy - Math.round(ry * 0.5), Math.max(1, Math.round(rx * 0.28)), Math.max(0, Math.round(ry * 0.16)), c[2]);
    P(x, cx - Math.round(rx * 0.62), cy - Math.round(ry * 0.5), '#ffffff');
  }
  function eye(x, ex, ey, s, blink, hollow) {
    if (hollow) { R(x, ex, ey, s + 1, s + 1, GL[0]); return; }
    if (blink) { R(x, ex - 1, ey + s, s + 3, 1, OL); return; }
    R(x, ex, ey, s + 1, s + 2, OL); P(x, ex, ey, '#ffffff'); if (s > 1) P(x, ex + 1, ey, '#ffffff');
  }
  function leafOL(x, bx, by, tx, ty, w, c) { const mx = (bx + tx) / 2, my = (by + ty) / 2, dx = ty - by, dy = bx - tx, L = Math.hypot(dx, dy) || 1, ox = dx / L * w, oy = dy / L * w;
    polyOL(x, [[bx, by], [mx - ox, my - oy], [tx, ty], [mx + ox, my + oy]], c[1]); poly(x, [[bx, by], [mx - ox * 0.6, my - oy * 0.6], [tx, ty]], c[2]); }
  const cp = new Map();
  function crit(kind, r, blink, skin) {
    const key = kind + '|' + r + '|' + (blink ? 1 : 0) + (skin ? 's' : ''); let c = cp.get(key); if (c) return c;
    const S = r * 5 + 12; let x; [c, x] = mk(S, S); if (skin) GL = SKP[kind];
    const cx = S >> 1, cy = (S >> 1) + Math.round(r * 0.4), k = (v) => Math.round(v * r), es = r >= 12 ? 2 : 1;
    const C = (n) => (skin ? GL : RP[n]);
    const E = (ex, ey) => eye(x, ex, ey, es, blink, skin);
    const blush = (px, py) => { if (!skin) R(x, px, py, 2, 1, '#ff8aa8'); };
    if (!skin) { x.globalAlpha = 0.35; ellipse(x, cx, cy + k(0.9), k(1.05), Math.max(1, k(0.16)), OL); x.globalAlpha = 1; }
    const feet = (pos, ry, col) => { for (const fx of pos) { ellipse(x, cx + k(fx), cy + ry - 1, k(0.3) + 1, Math.max(1, k(0.18)) + 1, OL); ellipse(x, cx + k(fx), cy + ry - 1, k(0.3), Math.max(1, k(0.18)), col); } };
    if (kind === 'kip' || kind === 'kip2') {
      const big = kind === 'kip2', rx = big ? k(1.15) : r, ry = k(big ? 0.9 : 0.82);
      polyOL(x, [[cx - k(0.6), cy + k(0.35)], [cx - k(1.45), cy + k(0.35)], [cx - k(1.8), cy - k(0.15)], [cx - k(1.55), cy - k(0.45)], [cx - k(1.35), cy + k(0.0)], [cx - k(0.7), cy - k(0.1)]], C('kip')[0]);
      P(x, cx - k(1.55), cy - k(0.4), C('kip')[2]);
      const top = cy - ry + 2;
      const crest = big ? [[-0.75, -0.9, 0.5], [-0.35, -0.55, 0.75], [0.05, -0.1, 0.85], [0.45, 0.4, 0.7], [0.8, 0.85, 0.45]] : [[-0.3, -0.5, 0.55], [0.05, 0.0, 0.7], [0.4, 0.45, 0.55]];
      for (const [bx, lean, len] of crest) { const by = top + k(Math.abs(bx) * Math.abs(bx) * 0.5); leafOL(x, cx + k(bx), by + 2, cx + k(bx + lean * 0.35), by - k(len), Math.max(1.5, r * 0.17), C('leaf')); }
      if (big) for (let i = 0; i < 4; i++) { const a = Math.PI * (0.98 - i * 0.1), bx = cx + Math.cos(a) * rx * 0.92, by = cy - Math.sin(a) * ry * 0.92; polyOL(x, [[bx, by - k(0.12)], [bx - k(0.4), by - k(0.15) + i], [bx + k(0.05), by + k(0.2)]], C('leaf')[0]); }
      feet([-0.5, 0.5], ry, C('kip')[0]);
      bod(x, cx, cy, rx, ry, C('kip'));
      ellipse(x, cx + k(0.25), cy + k(0.42), k(0.55), Math.max(1, k(0.24)), skin ? GL[2] : '#e8f0b0');
      if (big) for (const [px, py] of [[-0.6, 0.1], [-0.3, 0.35], [-0.8, 0.45], [-0.15, -0.05]]) { P(x, cx + k(px), cy + k(py), C('kip')[0]); P(x, cx + k(px) + 1, cy + k(py) + 1, C('kip')[0]); P(x, cx + k(px) + 2, cy + k(py), C('kip')[0]); }
      E(cx + k(0.1), cy - k(0.3)); E(cx + k(0.55), cy - k(0.3));
      if (!skin) R(x, cx + k(0.28), cy + k(0.06), Math.max(2, k(0.22)), 1, OL);
      blush(cx - k(0.15), cy - k(0.02)); blush(cx + k(0.75), cy - k(0.02));
    } else if (kind === 'moth') {
      const ry = k(0.82);
      polyOL(x, [[cx - k(0.1), cy - k(0.2)], [cx - k(0.9), cy - k(1.5)], [cx - k(1.75), cy - k(1.2)], [cx - k(1.65), cy - k(0.2)], [cx - k(0.6), cy + k(0.35)]], C('wing')[0]);
      poly(x, [[cx - k(0.35), cy - k(0.35)], [cx - k(0.95), cy - k(1.3)], [cx - k(1.55), cy - k(1.05)], [cx - k(1.45), cy - k(0.35)]], C('wing')[1]);
      disc(x, cx - k(1.1), cy - k(0.8), Math.max(1, k(0.2)), skin ? GL[2] : '#ffd23a'); disc(x, cx - k(1.1), cy - k(0.8), Math.max(0, k(0.08)), skin ? GL[0] : '#4a2a7a');
      polyOL(x, [[cx + k(0.1), cy - k(0.3)], [cx + k(0.6), cy - k(1.55)], [cx + k(1.5), cy - k(1.35)], [cx + k(1.4), cy - k(0.3)], [cx + k(0.6), cy + k(0.25)]], C('wing')[1]);
      poly(x, [[cx + k(0.4), cy - k(0.5)], [cx + k(0.72), cy - k(1.35)], [cx + k(1.28), cy - k(1.2)], [cx + k(1.18), cy - k(0.5)]], C('wing')[2]);
      disc(x, cx + k(0.95), cy - k(0.85), Math.max(1, k(0.17)), skin ? GL[2] : '#ffd23a'); disc(x, cx + k(0.95), cy - k(0.85), Math.max(0, k(0.07)), skin ? GL[0] : '#4a2a7a');
      for (const s of [-1, 1]) { const x0 = cx + s * k(0.2), y0 = cy - ry + 2, x1 = cx + s * k(0.55), y1 = cy - ry - k(0.6), n = Math.max(3, k(0.7));
        for (let j = 0; j <= n; j++) { const px = x0 + (x1 - x0) * j / n, py = y0 + (y1 - y0) * j / n; R(x, px - 1, py - 1, 3, 3, OL); }
        for (let j = 0; j <= n; j++) { const px = x0 + (x1 - x0) * j / n, py = y0 + (y1 - y0) * j / n; P(x, px, py, C('moth')[0]); }
        ellipse(x, x1, y1, Math.max(1, k(0.12)) + 1, Math.max(1, k(0.2)) + 1, OL); ellipse(x, x1, y1, Math.max(1, k(0.12)), Math.max(1, k(0.2)), C('moth')[2]); }
      feet([-0.4, 0.4], ry, C('moth')[0]);
      bod(x, cx, cy, r, ry, C('moth'));
      for (let i = -3; i <= 3; i++) disc(x, cx + i * k(0.17), cy + k(0.35) + (Math.abs(i) >> 1), Math.max(1, k(0.15)), skin ? GL[2] : '#f4ecff');
      for (let i = -3; i <= 3; i += 2) P(x, cx + i * k(0.17), cy + k(0.48), skin ? GL[1] : '#c8b0e8');
      E(cx - k(0.38), cy - k(0.3)); E(cx + k(0.18), cy - k(0.3));
      blush(cx - k(0.7), cy + k(0.0)); blush(cx + k(0.5), cy + k(0.0));
    } else if (kind === 'nib') {
      const rx = k(1.05), ry = k(0.8);
      for (let j = 0; j < k(0.7); j++) { R(x, cx - rx - j - 1, cy + k(0.35) - (j >> 2) - 1, 3, 3, OL); }
      for (let j = 0; j < k(0.7); j++) P(x, cx - rx - j, cy + k(0.35) - (j >> 2), skin ? GL[1] : '#e0a8c0');
      for (const [ex, ey] of [[-0.2, 0], [0.4, 1]]) { const px = cx + k(ex), py = cy - ry + 1 + ey, er = Math.max(2, k(0.28)); disc(x, px, py, er + 1, OL); disc(x, px, py, er, C('nib')[0]); disc(x, px, py, er - 1, skin ? GL[1] : '#f0b8cc'); }
      feet([-0.55, 0.45], ry, C('nib')[0]);
      bod(x, cx, cy, rx, ry, C('nib'));
      const sx = cx + rx - 1, sy = cy + k(0.12);
      ellipse(x, sx, sy, k(0.42) + 1, Math.max(1, k(0.24)) + 1, OL); ellipse(x, sx, sy, k(0.42), Math.max(1, k(0.24)), C('nib')[1]); P(x, sx - 1, sy - 1, C('nib')[2]);
      disc(x, sx + k(0.38), sy - 1, Math.max(1, k(0.12)), skin ? GL[0] : '#ff6a9a');
      if (!skin) { P(x, sx + k(0.1), sy + 2, OL); P(x, sx + k(0.2), sy + 3, OL); }
      polyOL(x, [[cx - k(0.3), cy - ry + 3], [cx - k(0.15), cy - ry - k(0.45)], [cx, cy - ry + 1], [cx + k(0.12), cy - ry - k(0.35)], [cx + k(0.28), cy - ry + 3]], skin ? GL[2] : '#ffffff');
      poly(x, [[cx - k(0.2), cy - ry + 3], [cx - k(0.15), cy - ry - k(0.2)], [cx - k(0.05), cy - ry + 3]], skin ? GL[1] : '#a8d8f8');
      E(cx + k(0.22), cy - k(0.32)); E(cx + k(0.62), cy - k(0.32));
      blush(cx + k(0.2), cy + k(0.08));
    } else if (kind === 'bark') {
      const rx = k(1.05), ry = k(0.78);
      for (const fx of [-0.6, -0.1, 0.4]) { R(x, cx + k(fx) - 1, cy + ry - 3, 3, k(0.3) + 3, OL); R(x, cx + k(fx), cy + ry - 2, 1, k(0.3) + 1, C('bug')[1]); }
      const hx = cx + rx - k(0.15), hy = cy + k(0.2);
      polyOL(x, [[hx + k(0.1), hy - k(0.3)], [hx + k(0.65), hy - k(1.0)], [hx + k(0.4), hy - k(0.1)]], C('bug')[2]);
      disc(x, hx, hy, k(0.45) + 1, OL); disc(x, hx, hy, k(0.45), C('bug')[1]); disc(x, hx - 1, hy - 1, Math.max(1, k(0.2)), C('bug')[2]);
      eye(x, hx + k(0.1), hy - k(0.15), 1, blink, skin);
      bod(x, cx - k(0.15), cy, rx, ry, C('bark'));
      R(x, cx - k(0.15), cy - ry + 1, 1, ry * 2 - 1, C('bark')[0]);
      for (const [px, py, pr] of [[-0.6, -0.1, 0.16], [0.3, 0.25, 0.13], [-0.35, 0.4, 0.1], [0.4, -0.35, 0.1]]) disc(x, cx + k(px), cy + k(py), Math.max(1, k(pr)), C('bark')[0]);
    } else if (kind === 'rime') {
      const rx = k(1.2), ry = k(0.85);
      for (let i = 0; i < 5; i++) { const a = Math.PI * (0.42 - i * 0.1), bx = cx + Math.cos(a) * rx * 0.85, by = cy - Math.sin(a) * ry * 0.85, ox = Math.cos(a), oy = -Math.sin(a), px = -oy, py = ox, L = k(0.5 + (i % 2) * 0.25);
        polyOL(x, [[bx - px * k(0.16), by - py * k(0.16)], [bx + ox * L, by + oy * L], [bx + px * k(0.16), by + py * k(0.16)]], C('ice')[1]); P(x, bx + ox * L * 0.5 - 1, by + oy * L * 0.5, C('ice')[2]); }
      feet([-0.75, -0.25, 0.3, 0.8], ry, C('rime')[0]);
      bod(x, cx, cy, rx, ry, C('rime'));
      for (let yy = -k(0.6); yy < 0; yy++) for (let xx = 0; xx < k(0.9); xx++) { const d = ((xx - k(0.4)) / k(0.5)) ** 2 + ((yy + k(0.45)) / k(0.3)) ** 2; if (d < 1 && bay(cx + xx, cy + yy) < 0.8 - d * 0.6) P(x, cx + xx, cy + yy, skin ? GL[2] : '#e0eeff'); }
      const sx = cx - rx + k(0.1), sy = cy + k(0.2);
      ellipse(x, sx, sy, k(0.36) + 1, Math.max(1, k(0.26)) + 1, OL); ellipse(x, sx, sy, k(0.36), Math.max(1, k(0.26)), '#c8d8f0'); P(x, sx - 2, sy, OL); P(x, sx + 1, sy, OL);
      for (const dx of [0, 0.45]) polyOL(x, [[sx + k(dx) + k(0.2), sy + k(0.2)], [sx + k(dx) - k(0.3), sy - k(0.45)], [sx + k(dx), sy + k(0.32)]], '#ffffff');
      for (const ex of [cx - k(0.55), cx - k(0.1)]) { const ey = cy - k(0.28); R(x, ex, ey, es + 1, es + 1, OL); P(x, ex, ey, '#ff4a5a'); R(x, ex - 1, ey - 2, 2, 1, OL); R(x, ex + 1, ey - 1, es + 1, 1, OL); }
    }
    if (skin) { // the split it was climbed out of, and a glassy sheen (stripes painted only over the skin)
      const top = cy - k(0.8); for (let j = -k(0.45); j <= k(0.45); j++) P(x, cx + j, top + (j & 1) + 1, GL[0]);
      x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.6;
      for (let d = -S; d < S; d += 6) for (let i = 0; i < S; i++) { P(x, d + i, i, '#ffffff'); if ((d / 6) % 2 === 0) P(x, d + i + 1, i, '#ffffff'); }
      x.globalAlpha = 0.25; for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) if (bay(px, py) < 0.13) P(x, px, py, GL[2]);
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    c._cy = cy; cp.set(key, c); return c;
  }
  function drawC(g, kind, r, x, y, t, seed, o) {
    o = o || {}; seed = seed || 0;
    const bl = !o.skin && (o.sleep || ((t * 1.1 + seed * 0.61) % 3.4) < 0.14), by = o.still ? 0 : bob(t + seed, 3 + (seed % 3) * 0.5, 1);
    const base = crit(kind, r, bl, o.skin); let pic = base; if (o.flip) pic = flip(pic); if (o.tint) pic = tint(pic, o.tint);
    if (o.alpha != null) g.globalAlpha = o.alpha;
    g.drawImage(pic, Math.round(x - pic.width / 2), Math.round(y + by - base._cy));
    g.globalAlpha = 1;
  }
  // a shed skin: the glass picture, a soft glow, and glitter that twinkles
  function glitter(g, x, y, rx, ry, t, seed, n, col) {
    const r = rng(seed); for (let i = 0; i < n; i++) { const px = x + (r() - 0.5) * rx * 2, py = y + (r() - 0.5) * ry * 2, ph = (t * 1.7 + r() * 3) % 3;
      if (ph < 0.25 || (ph > 0.5 && ph < 0.6)) P(g, px, py, '#ffffff'); else if (ph < 0.5) spark(g, px, py, 1 + (ph > 0.32 && ph < 0.44 ? 1 : 0), col || GLIT); }
  }
  function drawSkin(g, kind, r, x, y, t, seed, o) {
    o = o || {};
    if (!o.noGlow) glow(g, x, y + 1, Math.round(r * 1.7), Math.round(r * 1.2), '#a8d8ff', 0.4);
    drawC(g, kind, r, x, y, t * 0.5, seed, { skin: true, alpha: o.alpha == null ? 0.9 : o.alpha, still: o.still, flip: o.flip });
    glitter(g, x, y - r * 0.2, r * 1.1, r * 0.9, t, seed * 7 + r, o.n || Math.max(4, r >> 1), o.col);
  }

  /* ---------- glow, rings, sparkles, snow ---------- */
  const glows = new Map();
  function glowP(rx, ry, col, s) { const key = rx + '|' + ry + col + s; let c = glows.get(key); if (c) return c; let x; [c, x] = mk(rx * 2 + 2, ry * 2 + 2); blob(x, rx + 1, ry + 1, rx, ry, col, s); glows.set(key, c); return c; }
  const glow = (g, x, y, rx, ry, col, s) => { const c = glowP(rx, ry, col, s || 1); g.drawImage(c, Math.round(x - rx - 1), Math.round(y - ry - 1)); };
  function ring(g, cx, cy, r, col, sq) { g.fillStyle = col; const n = Math.max(8, Math.round(r * 6)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * (sq || 0.8)), 1, 1); } }
  function spark(g, x, y, s, col) { x = Math.round(x); y = Math.round(y); P(g, x, y, '#ffffff'); for (let i = 1; i <= s; i++) { const c = i === s ? col : '#f4f0ff'; P(g, x + i, y, c); P(g, x - i, y, c); P(g, x, y + i, c); P(g, x, y - i, c); } }
  function snow(g, t, n, seed, wind, y0, y1) {
    const r = rng(seed); y0 = y0 || 0; y1 = y1 || 180; const H = y1 - y0 + 20;
    for (let i = 0; i < n; i++) { const x0 = r() * 340, yy = r() * H, sp = 7 + r() * 9, sz = r() < 0.22 ? 2 : 1;
      const x = ((x0 + t * (wind || 4) + Math.sin(t * 1.3 + i) * 3) % 340 + 340) % 340 - 10, y = y0 + ((yy + t * sp) % H) - 10;
      R(g, x, y, sz, sz, sz > 1 ? '#ffffff' : '#d0e4f8'); }
  }
  function stream(g, t, x0, y0, x1, y1, cols, seed, n) { const r = rng(seed); for (let i = 0; i < n; i++) { const ph = (t * 0.7 + r()) % 1, wob = Math.sin(ph * Math.PI) * (r() * 24 - 12); const px = x0 + (x1 - x0) * ph, py = y0 + (y1 - y0) * ph - wob; const c = cols[i % cols.length]; R(g, px, py, ph < 0.8 ? 2 : 1, ph < 0.8 ? 2 : 1, c); P(g, px - (x1 - x0) * 0.03, py, OL); } }

  /* ---------- the forest at any frost level (cached whole) ---------- */
  const SNOWG = ['#e8f4ff', '#c8dcf0', '#9ab8d4'];
  function pine(x, px, by, h, w, cols, sf, ol) {
    R(x, px - 1, by - 3, 3, 5, ol ? OL : cols[0]); R(x, px, by - 3, 1, 4, '#3a2a1e');
    for (let i = 0; i < 3; i++) {
      const ty = by - h + i * h * 0.27, th = h * 0.42, hw = w * (0.4 + i * 0.3), tri = [[px, ty], [px - hw, ty + th], [px + hw, ty + th]];
      if (ol) polyOL(x, tri, cols[1]); else poly(x, tri, cols[1]);
      poly(x, [[px, ty], [px + hw, ty + th], [px + 1, ty + th]], cols[0]);
      poly(x, [[px, ty + 1], [px - hw * 0.6, ty + th * 0.65], [px - 1, ty + th * 0.65]], cols[2]);
      if (sf > 0.05) { const s = 0.2 + 0.55 * sf;
        poly(x, [[px, ty - 0.5], [px - hw * s, ty + th * s], [px + hw * s, ty + th * s]], cols[3]);
        poly(x, [[px, ty], [px + hw * s, ty + th * s], [px + 1, ty + th * s]], cols[4]);
        for (let j = Math.floor(-hw * s); j < hw * s; j++) if (bay(px + j, ty + th * s) < sf * 0.8) P(x, px + j, ty + th * s + 1, cols[4]); }
    }
  }
  const BGS = {
    dawn: { seed: 5, sky: ['#2a3a6a', '#4a6a9a', '#8aa8c8', '#d8c8c8', '#ffd8b0'], hz: 112, f: (px) => 0.1 + px / 320 * 0.75, sun: [64, 100, 12],
      ridge: ['#6a7aa0', '#c8d4e8'], far: ['#3a4a6a', '#4a5e80', '#6a80a0', '#c8d8ec', '#9aaccc'], mid: ['#1a3a2e', '#2a5a3e', '#4a8a52', '#f0f8ff', '#b8d0e8'], ground: ['#5a8a3a', '#3e6e2e', '#2a4e22'] },
    night: { seed: 9, sky: ['#05070f', '#0a1426', '#122440', '#1a3450', '#24405a'], hz: 116, f: 0.85, moon: [266, 28, 11], stars: true,
      ridge: ['#1a2a44', '#5a7aa0'], far: ['#0e1a2e', '#14243a', '#1e3450', '#6a88b0', '#4a6890'], mid: ['#08121e', '#0e2030', '#1a3448', '#a8c4e4', '#6a8ab0'], ground: ['#1e3a22', '#142a18', '#0c1a10'], snow: ['#8aa8d0', '#6a88b8', '#4a6a98'] },
    split: { seed: 3, sky: ['#4a7ab0', '#7aa8d0', '#a8cce0', '#d8e8ec'], hz: 100, f: (px) => (px - 150) / 50,
      ridge: ['#7a9ab8', '#e8f0f8'], far: ['#3a6a6a', '#4a8070', '#6aa080', '#e0ecf8', '#a8c0d8'], mid: ['#1e4a30', '#2e6a3a', '#5aa050', '#f4faff', '#b8d0e8'], ground: ['#5a9a3a', '#468030', '#2e5e24'] },
    snow: { seed: 4, sky: ['#5a7aa8', '#8aaad0', '#b8d0e8', '#e0ecf8'], hz: 96, f: 0.95,
      ridge: ['#8aa0c0', '#f0f6ff'], far: ['#4a6a8a', '#5a7a9a', '#7a9ab8', '#e8f2ff', '#b0c8e0'], mid: ['#1e3a40', '#2a4e50', '#4a7a6a', '#f4faff', '#b8d0e8'], ground: ['#5a8a3a', '#3e6e2e', '#2a4e22'] },
    green: { seed: 7, sky: ['#1e3a4a', '#2e5a6a', '#5a8a80', '#a0c8a0'], hz: 104, f: 0.08,
      ridge: ['#3a6a6a', '#9ac0c0'], far: ['#2a5050', '#3a6a5a', '#5a8a6a', '#c8dce8', '#9ab4c8'], mid: ['#163a26', '#245a32', '#4a8a46', '#f0f8ff', '#b8d0e8'], ground: ['#4a8a34', '#36702a', '#244e1e'] },
  };
  const bgs = {};
  function forest(name) {
    if (bgs[name]) return bgs[name];
    const o = BGS[name], [c, x] = mk(320, 180), r = rng(o.seed), F = (px) => clamp(typeof o.f === 'function' ? o.f(px) : o.f), SG = o.snow || SNOWG;
    vgrad(x, 0, 0, 320, o.hz + 12, o.sky);
    if (o.stars) for (let i = 0; i < 90; i++) P(x, r() * 320, r() * o.hz * 0.7, r() < 0.3 ? '#c8d8f0' : '#3a5070');
    if (o.sun) { const [sx, sy, sr] = o.sun; blob(x, sx, sy, sr * 3.4, sr * 2.2, '#ffe0c0', 0.7); disc(x, sx, sy, sr, '#fff0d8'); disc(x, sx - 2, sy - 2, sr - 4, '#fffaf0'); }
    if (o.moon) { const [mx, my, mr] = o.moon; blob(x, mx, my, mr * 3.2, mr * 3.2, '#2a4a6a', 0.9); disc(x, mx, my, mr + 1, '#0a1220'); disc(x, mx, my, mr, '#c8d8f0'); disc(x, mx - 1, my - 1, mr - 2, '#eef6ff'); disc(x, mx + 3, my + 2, 2, '#b0c4dc'); disc(x, mx - 3, my + 4, 1, '#b0c4dc'); }
    for (let px = 0; px < 320; px++) { const top = Math.round(o.hz - 16 - 9 * Math.sin(px * 0.021 + o.seed) - 5 * Math.sin(px * 0.057 + 1)); R(x, px, top, 1, o.hz + 12 - top, o.ridge[0]); if (F(px) > 0.2 || name === 'green') { R(x, px, top, 1, 2 + ((px * 7) % 3), o.ridge[1]); } }
    for (let i = 0; i < 36; i++) { const px = i * 9.4 + r() * 7 - 6; pine(x, px, o.hz + 8 - r() * 4, 16 + r() * 10, 6 + r() * 2, o.far, F(px), false); }
    const gy = o.hz + 16;
    for (let i = 0; i < 15; i++) { const px = i * 23 + r() * 12 - 8; pine(x, px, gy + 1, 28 + r() * 16, 10 + r() * 4, o.mid, F(px), true); }
    for (let y = gy; y < 180; y++) for (let px = 0; px < 320; px++) {
      const f = (y - gy) / (180 - gy), n = 0.5 + 0.5 * Math.sin(px * 0.09 + y * 0.23) * Math.cos(px * 0.037 - y * 0.15 + 1.7);
      const sn = bay(px, y) < F(px) * 1.3 - 0.18 + (n - 0.5) * 0.6, idx = Math.max(0, Math.min(2, Math.floor(f * 3 + bay(px + 1, y) * 0.9 - 0.45)));
      P(x, px, y, sn ? SG[idx] : o.ground[idx]);
    }
    for (let px = 0; px < 320; px++) { const h = 1 + ((px * 7 + (px >> 2) * 3) % 4); if (F(px) < 0.5) { R(x, px, gy - h, 1, h, o.ground[0]); if (h > 2) P(x, px, gy - h, '#8ac050'); } else { const hh = (px >> 3) % 2 + 1; R(x, px, gy - hh, 1, hh + 1, SG[0]); } }
    for (let i = 0; i < 40; i++) { const tx = r() * 320, ty = gy + 4 + r() * (172 - gy); if (F(tx) < 0.45) { R(x, tx, ty - 2, 1, 3, '#8ac050'); R(x, tx - 1, ty - 1, 1, 2, o.ground[0]); R(x, tx + 1, ty - 1, 1, 2, o.ground[0]); if (i % 5 === 0) { P(x, tx, ty - 3, i % 2 ? '#ff8ab0' : '#ffe07a'); } } else { P(x, tx, ty, '#ffffff'); if (i % 3 === 0) { P(x, tx + 1, ty, '#a8d8ff'); P(x, tx, ty - 1, '#a8d8ff'); } } }
    const trunk = (tx, tw2) => {
      const fr = F(tx + tw2 / 2);
      R(x, tx - 1, 0, tw2 + 2, 180, OL); R(x, tx, 0, tw2, 180, '#3a2a24'); R(x, tx, 0, Math.max(2, tw2 >> 2), 180, '#5a4436'); R(x, tx + tw2 - Math.max(2, tw2 / 3), 0, Math.max(2, tw2 / 3), 180, '#221812');
      for (let yy = 0; yy < 180; yy += 3) { const q = (yy * 7 + tx + 40) % 11; if (q < 3) R(x, tx + 2 + q * 2, yy, 1, 2 + q, '#221812'); }
      if (fr > 0.3) for (let yy = 0; yy < 180; yy++) if (bay(tx, yy) < fr * 0.8) P(x, tx, yy, '#d8ecff');
      polyOL(x, [[tx - 6, 181], [tx + 1, gy - 6], [tx + 4, 181]], '#3a2a24'); polyOL(x, [[tx + tw2 - 3, 181], [tx + tw2, gy - 6], [tx + tw2 + 7, 181]], '#221812');
      if (fr > 0.4) { ellipse(x, tx + tw2 / 2, gy + 2, tw2 * 0.8, 3, SG[0]); }
    };
    trunk(-4, 18); trunk(300, 26);
    for (let i = 0; i < 16; i++) { const tx = i * 22 + r() * 8, ty = -4 + r() * 8, tr = 10 + r() * 8, fr = F(tx);
      disc(x, tx, ty, tr + 1, OL); disc(x, tx, ty, tr, o.mid[0]); blob(x, tx - 3, ty + 1, tr * 0.6, tr * 0.6, o.mid[1], 0.8);
      if (fr > 0.35) for (let j = 0; j < 3; j++) { const ix = tx - tr * 0.6 + j * tr * 0.55 + r() * 3, iy = ty + Math.sqrt(Math.max(0, tr * tr - (ix - tx) ** 2)) - 1, ih = 2 + (r() * 4 | 0); R(x, ix - 1, iy, 3, ih + 1, OL); R(x, ix, iy, 1, ih, '#c0e4ff'); P(x, ix, iy, '#ffffff'); } }
    bgs[name] = c; return c;
  }
  const dims = {};
  function dimmed(name, col) { const k = name + col; if (dims[k]) return dims[k]; const [c, x] = mk(320, 180); x.drawImage(forest(name), 0, 0); x.fillStyle = col; x.fillRect(0, 0, 320, 180); dims[k] = c; return c; }

  /* ---------- props: ice shards, snowy log, mounds ---------- */
  const shards = new Map();
  function shardP(h, seed) {
    const key = h + '|' + seed; let c = shards.get(key); if (c) return c; const w = Math.round(h * 0.45) + 6; let x; [c, x] = mk(w, h + 4);
    const r = rng(seed), cx = w / 2 + (r() - 0.5) * 2, lean = (r() - 0.5) * h * 0.25;
    const pts = [[cx + lean, 1], [w - 2, h * 0.45], [cx + w * 0.22, h + 2], [cx - w * 0.22, h + 2], [2, h * 0.5]];
    polyOL(x, pts, RP.ice[1]); poly(x, [[cx + lean, 1], [w - 2, h * 0.45], [cx + w * 0.22, h + 2], [cx + 1, h + 2]], RP.ice[0]);
    poly(x, [[cx + lean - 1, 3], [cx - 1, h * 0.8], [3, h * 0.5]], '#e8f6ff'); P(x, cx + lean - 1, 4, '#ffffff'); P(x, cx + lean - 2, 6, '#ffffff');
    shards.set(key, c); return c;
  }
  const putShard = (g, h, seed, x, by) => { const c = shardP(h, seed); g.drawImage(c, Math.round(x - c.width / 2), Math.round(by - c.height)); };
  let logPic = null;
  function logP() {
    if (logPic) return logPic; let x; [logPic, x] = mk(150, 26);
    R(x, 4, 6, 140, 16, OL); R(x, 5, 7, 138, 14, '#5a3e2a'); R(x, 5, 7, 138, 3, '#7a5a3a'); R(x, 5, 17, 138, 4, '#3a2618');
    for (let px = 8; px < 140; px += 7) R(x, px, 10 + (px % 3), 4 + (px % 5), 1, '#3a2618');
    ellipse(x, 141, 14, 5, 8, OL); ellipse(x, 141, 14, 4, 7, '#c89060'); ellipse(x, 141, 14, 2, 4, '#a8784a'); P(x, 141, 14, '#7a5030');
    for (let px = 5; px < 143; px++) { const h = 2 + ((px * 5) % 3 === 0 ? 1 : 0); R(x, px, 6 - h + 1, 1, h, '#f0f8ff'); P(x, px, 6 - h, OL); if (bay(px, 7) < 0.5) P(x, px, 7, '#c8dcf0'); }
    for (const ix of [20, 46, 77, 104, 128]) { R(x, ix - 1, 21, 3, 4, OL); R(x, ix, 21, 1, 3, '#c0e4ff'); }
    return logPic;
  }

  /* ---------- small UI helpers ---------- */
  function hdrPanel(g, x, y, w, h, title, hot, right) { panel(g, x, y, w, h, hot); R(g, x + 1, y + 1, w - 2, 10, STRIP); text(g, title, x + 4, y + 3, GOLD, { sh: null, fit: w - 8 - (right ? tw(right) + 6 : 0) }); if (right) text(g, right, x + w - 4, y + 3, SOFT, { a: 'r', sh: null }); }
  function chip(g, x, y, w, label, col) { panel(g, x, y, w, 11, false); text(g, label, x + w / 2, y + 2, col || CREAM, { a: 'c', sh: null, fit: w - 4 }); }

  /* ================= TITLES ================= */
  const title1 = themed((g, t) => {
    g.drawImage(forest('dawn'), 0, 0);
    for (let i = 0; i < 3; i++) { const bx = ((t * 11 + i * 50) % 380) - 30, by = 66 + i * 6 + Math.sin(t * 2 + i) * 2, w = anim(t + i * 0.3, 4, 2); P(g, bx, by, OL); P(g, bx - 1, by - 1 + w, OL); P(g, bx - 2, by - 1 + w, OL); P(g, bx + 1, by - 1 + w, OL); P(g, bx + 2, by - 1 + w, OL); }
    glow(g, 92, 136, 84, 22, '#ffe0b0', 0.35);
    g.drawImage(logP(), 18, 136);
    drawC(g, 'kip', 10, 44, 130, t, 1); drawC(g, 'nib', 9, 76, 132, t, 2); drawC(g, 'bark', 8, 104, 133, t, 3);
    drawC(g, 'moth', 8, 136, 112 + bob(t, 2, 2), t, 4, { still: true });
    drawSkin(g, 'moth', 8, 140, 135, t, 5, { n: 6 });
    text(g, 'SHED!', 140, 150, GLIT, { a: 'c', sm: true });
    snow(g, t, 46, 11, -5);
    bigText(g, 'MOLTWOOD', 160, 9, 3, FLEAF, FLEAFSH);
    text(g, 'EVERY SKIN THEY SHED IS A NEW POWER', 160, 39, '#fff0e0', { a: 'c' });
    const bx = 214, bw = 94;
    btn(g, bx, 64, bw, 15, 'PLAY', true, false);
    btn(g, bx, 84, bw, 13, 'CONTINUE', false, false);
    btn(g, bx, 100, bw, 13, 'SKIN WARDROBE', false, false);
    btn(g, bx, 116, bw, 13, 'SETTINGS', false, false);
    panel(g, bx, 133, bw, 24, false);
    put(g, ICO.flake, bx + 7, 140); text(g, 'DAY 6 OF 12', bx + 14, 137, '#c8e8ff', { sh: null });
    text(g, 'BEST: 11 DAYS', bx + 14, 147, DIM, { sh: null });
  });

  const title2 = themed((g, t) => {
    g.drawImage(forest('night'), 0, 0);
    const sy = 92 + bob(t, 1.6, 3);
    for (let i = 0; i < 3; i++) { const ph = (t * 0.45 + i / 3) % 1; ring(g, 160, sy, 10 + ph * 34, ph < 0.4 ? '#e8d8ff' : ph < 0.7 ? '#8a7ac0' : '#3a3a6a', 0.7); }
    glow(g, 160, sy, 40, 30, '#8ab8e8', 0.5);
    drawSkin(g, 'moth', 13, 160, sy, t, 2, { n: 10 });
    for (let i = 0; i < 5; i++) { const a = t * 0.9 + i * 1.256, rr = 30 + Math.sin(t * 2 + i) * 3; spark(g, 160 + Math.cos(a) * rr, sy + Math.sin(a) * rr * 0.55, 1 + ((i + anim(t, 5, 2)) % 2), GLIT); }
    drawC(g, 'nib', 9, 118, 132, t, 1);
    drawC(g, 'moth', 8, 204, 128, t, 3, { flip: true });
    for (let i = 0; i < 2; i++) { const ph = (t * 0.5 + i / 2) % 1; text(g, '?', 128 + ph * 4, 112 - ph * 10, ph < 0.75 ? '#c8d8ff' : '#5a6a8a'); }
    snow(g, t, 40, 21, 3);
    bigText(g, 'MOLTWOOD', 160, 14, 3, ICE, ICESH);
    text(g, 'SHED. SHARE. OUTLAST THE FROST.', 160, 44, '#d8c8ff', { a: 'c' });
    btn(g, 42, 150, 74, 13, 'SETTINGS', false, false);
    btn(g, 123, 149, 74, 15, 'PLAY', true, false);
    btn(g, 204, 150, 74, 13, 'WARDROBE', false, false);
    text(g, '4 TAMED - 4 SKINS - 2 PATHS FROZEN', 160, 170, DIM, { a: 'c' });
  });

  const title3 = themed((g, t) => {
    g.drawImage(forest('split'), 0, 0);
    // the frost front: shards creeping over the grass line
    const fx = 172 + Math.round(Math.sin(t * 0.8) * 2);
    glow(g, fx, 128, 18, 10, '#e8f8ff', 0.6);
    putShard(g, 16, 1, fx - 7, 126); putShard(g, 22, 2, fx + 2, 124); putShard(g, 12, 3, fx + 10, 128); putShard(g, 10, 4, fx - 2, 160); putShard(g, 13, 5, fx + 6, 172);
    glitter(g, fx, 148, 8, 30, t, 3, 12, '#a8e0ff');
    const ph = (t * 0.6) % 1; ring(g, fx, 126, 6 + ph * 20, ph < 0.5 ? '#ffffff' : '#8ac8f0', 0.5);
    drawSkin(g, 'kip', 10, 212, 130, t, 4);
    drawC(g, 'kip2', 13, 262, 126, t, 2, { flip: false });
    text(g, '+', 236, 124, '#ffffff');
    snow(g, t, 30, 31, 4, 0, 180);
    bigText(g, 'MOLTWOOD', 90, 12, 3, FLEAF, FLEAFSH);
    text(g, 'THE FOREST FREEZES DAILY.', 90, 42, '#e0f8e0', { a: 'c' });
    text(g, 'PLAN WHO MOLTS.', 90, 51, '#c8e8ff', { a: 'c' });
    const bx = 40, bw = 100;
    btn(g, bx, 66, bw, 15, 'PLAY', true, false);
    btn(g, bx, 86, bw, 13, 'CONTINUE', false, false);
    btn(g, bx, 102, bw, 13, 'BESTIARY', false, false);
    btn(g, bx, 118, bw, 13, 'SETTINGS', false, false);
    panel(g, 186, 150, 108, 24, false);
    text(g, 'MOSSKIP GREW UP.', 240, 153, CREAM, { a: 'c', sh: null, fit: 100 });
    text(g, 'ITS SKIN STAYED.', 240, 163, GLIT, { a: 'c', sh: null, fit: 100 });
  });

  /* ================= MENUS ================= */
  const menuWardrobe = themed((g, t) => {
    g.drawImage(dimmed('snow', 'rgba(4,10,20,0.6)'), 0, 0);
    snow(g, t, 24, 41, 3);
    text(g, 'SKIN WARDROBE', 8, 6, GOLD, { s: 2 });
    text(g, 'DAY 6 - 4 SKINS', 312, 10, SOFT, { a: 'r' });
    // team
    hdrPanel(g, 6, 24, 88, 136, 'TEAM', false, '4/6');
    [['kip', 'MOSSKIP', 'LV 7', 0], ['nib', 'FROSTNIB', 'LV 5', 1], ['moth', 'DUSKMOTH', 'LV 8', 0], ['bark', 'BARKBUG', 'LV 4', 0]].forEach(([k, nm, lv, hot], i) => {
      const y = 38 + i * 30; panel(g, 9, y, 82, 27, !!hot); if (hot) R(g, 10, y + 1, 80, 25, HOTROW);
      drawC(g, k, 7, 23, y + 15, t, i, { still: !hot });
      text(g, nm, 36, y + 6, hot ? '#ffffff' : CREAM, { sh: null, fit: 52 });
      text(g, lv, 36, y + 16, MUTE, { sh: null, sm: true });
      if (hot) { put(g, ICO.shard, 82, y + 18); }
      if (k === 'moth') text(g, 'SHED', 62, y + 16, GLIT, { sh: null, sm: true });
    });
    // the chosen creature, trying a skin on
    hdrPanel(g, 98, 24, 112, 136, 'FROSTNIB', true, 'LV 5');
    R(g, 102, 37, 104, 58, '#10202e'); R(g, 102, 37, 104, 1, '#2a4a62');
    for (let i = 0; i < 18; i++) P(g, 104 + ((i * 37) % 100), 39 + ((i * 23) % 40), i % 3 ? '#1e3448' : '#2e4a66');
    ellipse(g, 154, 86, 34, 5, '#c8dcf0'); ellipse(g, 152, 85, 30, 3, '#e8f4ff');
    drawSkin(g, 'moth', 13, 150, 66, t, 3, { alpha: 0.75, n: 8 });
    drawC(g, 'nib', 11, 156, 72, t, 1);
    text(g, 'TRYING ON', 204, 89, MUTE, { a: 'r', sh: null, sm: true });
    text(g, 'MOVES', 104, 99, GOLD, { sh: null });
    text(g, 'NIBBLE', 112, 109, CREAM, { sh: null }); text(g, 'BURROW', 112, 118, CREAM, { sh: null });
    put(g, ICO.shard, 107, 130); text(g, 'DUST VEIL', 112, 127, GLIT, { sh: null });
    text(g, 'SKIN', 204, 128, '#a890d0', { a: 'r', sh: null, sm: true });
    text(g, 'DODGE', 104, 141, SOFT, { sh: null }); pips(g, 138, 141, 5, 7, GOLD); text(g, '+2', 204, 141, '#9ad8ff', { a: 'r', sh: null });
    // the skins
    hdrPanel(g, 214, 24, 100, 136, 'SHED SKINS', false, '4/6');
    const SK = ['moth', 'kip', 'bark', 'nib', null, null];
    SK.forEach((k, i) => { const cx = 218 + (i % 3) * 32, cy = 38 + ((i / 3) | 0) * 32, hot = i === 0;
      panel(g, cx, cy, 30, 30, hot); R(g, cx + 1, cy + 1, 28, 28, hot ? '#1e2c4a' : '#0e1a28');
      if (!k) { text(g, '-', cx + 15, cy + 11, OFFC, { a: 'c', sh: null }); return; }
      drawSkin(g, k, 7, cx + 15, cy + 18, t + i * 0.7, i + 1, { n: 3, noGlow: !hot, still: true }); });
    if (anim(t, 3, 2)) { R(g, 217, 37, 3, 1, GOLD); R(g, 217, 37, 1, 3, GOLD); R(g, 247, 68, 3, 1, GOLD); R(g, 249, 66, 1, 3, GOLD); }
    text(g, 'DUSKMOTH SKIN', 218, 106, GLIT, { sh: null, fit: 92 });
    text(g, 'GIVES: DUST VEIL', 218, 116, CREAM, { sh: null, fit: 92 });
    text(g, '+2 DODGE', 218, 126, '#9ad8ff', { sh: null });
    text(g, 'SHED ON DAY 4', 218, 138, MUTE, { sh: null, sm: true });
    text(g, 'ANY CREATURE CAN WEAR', 218, 147, MUTE, { sh: null, sm: true, fit: 92 });
    btn(g, 6, 164, 56, 13, 'BACK', false, false);
    text(g, 'A SKIN KEEPS THE MOVE ITS OWNER LOST', 145, 168, DIM, { a: 'c', sm: true });
    btn(g, 230, 163, 84, 15, 'WEAR', true, false);
  });

  // map (top-down), cached
  const MW = 198, MH = 148;
  const NODES = { den: [24, 116, 'DEN'], moss: [56, 64, 'MOSS HOLLOW'], bog: [62, 132, 'AMBER BOG'], stump: [102, 98, 'OLD STUMP'], thorn: [136, 56, 'THORN PASS'], ice: [172, 22, 'ICE FALLS'], oak: [164, 118, 'HOLLOW OAK'] };
  const PATHS = [['den', 'moss'], ['den', 'bog'], ['moss', 'stump'], ['bog', 'stump'], ['stump', 'thorn'], ['moss', 'thorn'], ['thorn', 'ice', 1], ['stump', 'oak'], ['oak', 'ice', 1]];
  const frostAt = (px, py) => clamp((px * 0.6 + (MH - py) * 0.8 - 140) / 30);
  let mapPic = null;
  function mapP() {
    if (mapPic) return mapPic; let x; [mapPic, x] = mk(MW, MH); const r = rng(61);
    for (let py = 0; py < MH; py++) for (let px = 0; px < MW; px++) { const fr = frostAt(px, py), n = 0.5 + 0.5 * Math.sin(px * 0.11 + py * 0.07) * Math.cos(px * 0.05 - py * 0.13), b = bay(px, py);
      P(x, px, py, b < fr * 1.2 - 0.1 + (n - 0.5) * 0.3 ? (b < 0.3 ? '#e8f4ff' : '#c4d8ec') : (b < n * 0.7 ? '#36662e' : '#2a5224')); }
    for (let py = 0; py < MH; py++) { const px = 118 + 12 * Math.sin(py * 0.07) + py * 0.15, fr = frostAt(px, py); R(x, px - 2, py, 5, 1, fr > 0.5 ? '#6a8ab0' : '#1e3a50'); R(x, px - 1, py, 3, 1, fr > 0.5 ? '#b8e0f8' : '#3a7ab8'); if ((py & 7) === 0) P(x, px, py, '#ffffff'); }
    for (let i = 0; i < 150; i++) { const px = r() * MW, py = r() * MH, fr = frostAt(px, py); if (Math.abs(px - 118 - 12 * Math.sin(py * 0.07) - py * 0.15) < 6) continue;
      let near = false; for (const k in NODES) { const [nx, ny] = NODES[k]; if (Math.hypot(nx - px, ny - py) < 11) near = true; } if (near) continue;
      disc(x, px, py, 3, OL); disc(x, px, py, 2, fr > 0.5 ? '#6a8aa8' : '#1e4a26'); P(x, px - 1, py - 1, fr > 0.5 ? '#ffffff' : '#5aa050'); if (fr > 0.5) P(x, px, py - 1, '#e8f4ff'); }
    const line = (a, b, frozen) => { const [ax, ay] = NODES[a], [bx, by] = NODES[b], L = Math.hypot(bx - ax, by - ay);
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < L; i++) { if (frozen && (i >> 2) % 2) continue; const px = ax + (bx - ax) * i / L, py = ay + (by - ay) * i / L + Math.sin(i * 0.2) * 1.5;
        if (pass === 0) R(x, px - 1, py - 1, 3, 3, OL); else { R(x, px, py, 1, 1, frozen ? '#a8d0f0' : '#d8a860'); } } };
    for (const [a, b, fz] of PATHS) line(a, b, fz);
    return mapPic;
  }
  const menuMap = themed((g, t) => {
    g.drawImage(dimmed('green', 'rgba(4,12,16,0.65)'), 0, 0);
    text(g, 'FOREST MAP', 8, 6, GOLD, { s: 2 });
    text(g, 'DAY 6 OF 12', 312, 10, CREAM, { a: 'r' });
    panel(g, 5, 23, 200, 150, false); g.drawImage(mapP(), 6, 24);
    const ox = 6, oy = 24;
    // the frost front: glitter along it
    for (let i = 0; i < 12; i++) { const px = 20 + i * 15, py = MH - (140 + 15 - px * 0.6) / 0.8; if (py > 2 && py < MH - 2) { const on = ((t * 2 + i * 0.37) % 1) < 0.35; if (on) spark(g, ox + px, oy + py, 1, '#a8e0ff'); else P(g, ox + px, oy + py, '#ffffff'); } }
    for (const k in NODES) {
      const [nx, ny, nm] = NODES[k], X = ox + nx, Y = oy + ny, frozen = k === 'ice', warn = k === 'thorn', here = k === 'stump';
      if (here) { const p = (t * 0.8) % 1; ring(g, X, Y, 5 + p * 7, p < 0.5 ? GOLD : '#a07a1a', 1); }
      disc(g, X, Y, 5, OL); disc(g, X, Y, 4, frozen ? '#8aa8c8' : warn ? '#c84a4a' : here ? GOLD : '#d8a860'); disc(g, X - 1, Y - 1, 2, frozen ? '#e8f4ff' : warn ? '#ff8a7a' : here ? '#fff0a0' : '#ffe0a0');
      if (frozen) put(g, ICO.lock, X, Y);
      if (warn && anim(t, 3, 2)) put(g, ICO.flake, X, Y);
      if (k === 'den') put(g, ICO.paw, X, Y);
      const lw = tw(nm, 1, true), lx = Math.max(ox + 2, Math.min(ox + MW - lw - 2, X - lw / 2));
      R(g, lx - 1, Y + 6, lw + 2, 8, 'rgba(6,12,22,0.7)'); text(g, nm, lx, Y + 7, frozen ? '#c8e0f8' : warn ? '#ffb0a0' : here ? GOLD : CREAM, { sm: true });
    }
    drawC(g, 'kip', 5, ox + 102, oy + 86, t, 1);
    // tonight's plan
    hdrPanel(g, 209, 23, 105, 150, 'TONIGHT', true);
    put(g, ICO.flake, 216, 41); text(g, 'FROST TAKES', 222, 38, SOFT, { sh: null });
    text(g, 'THORN PASS', 222, 47, '#ff9a8a', { sh: null, fit: 88 });
    R(g, 212, 57, 99, 1, STRIP);
    text(g, 'MOLT PLAN', 213, 60, GOLD, { sh: null });
    [['kip', 'MOSSKIP', 1, 'MOLT'], ['nib', 'FROSTNIB', 0.45, 'WAIT'], ['moth', 'DUSKMOTH', 1, 'DONE'], ['bark', 'BARKBUG', 0.7, 'WAIT']].forEach(([k, nm, f, st], i) => {
      const y = 70 + i * 17, hot = st === 'MOLT';
      if (hot) R(g, 211, y - 1, 101, 16, HOTROW);
      drawC(g, k, 5, 219, y + 8, t, i, { still: !hot });
      text(g, nm, 228, y, hot ? '#ffffff' : CREAM, { sh: null, sm: true });
      bar(g, 228, y + 8, 44, 4, f, f >= 1 ? GOLD : '#5aa8d8', '#14243a');
      if (hot) { R(g, 277, y + 1, 32, 11, OL); R(g, 278, y + 2, 30, 9, GOLD); text(g, 'MOLT', 293, y + 3, '#2a1a08', { a: 'c', sh: null, sm: true }); }
      else text(g, st, 293, y + 3, st === 'DONE' ? GLIT : MUTE, { a: 'c', sh: null, sm: true });
    });
    text(g, 'LOSES: LEAF FLICK', 213, 140, LOST, { sh: null, sm: true, fit: 96 });
    btn(g, 213, 154, 97, 15, 'END DAY', true, false);
  });

  const menuSettings = themed((g, t) => {
    g.drawImage(dimmed('snow', 'rgba(4,8,16,0.7)'), 0, 0);
    drawC(g, 'nib', 9, 34, 150, t, 1); drawSkin(g, 'kip', 8, 290, 150, t, 2);
    snow(g, t, 36, 51, 4);
    const X = 66, Y = 8, W = 188, Hh = 164;
    panel(g, X, Y, W, Hh, false);
    text(g, 'SETTINGS', 160, Y + 5, GOLD, { a: 'c' });
    ['GAME', 'FROST', 'SKINS', 'AUDIO'].forEach((nm, i) => { const tx = X + 6 + i * 45, on = i === 1; panel(g, tx, Y + 16, 42, 11, on); text(g, nm, tx + 21, Y + 18, on ? GOLD : MUTE, { a: 'c', sh: null, fit: 38 }); });
    const rows = [['FROST SPEED', 'GENTLE'], ['MOLT PROMPT', 'ASK FIRST'], ['LOST MOVE WARNING', 'ON'], ['SKIN GLITTER', 'FULL'], ['SNOWFALL', 'LIGHT'], ['DAY LENGTH', 'NORMAL'], ['HUD SIZE', 'NORMAL'], ['SCREEN SHAKE', 'LOW']];
    rows.forEach(([a, b], i) => { const ry = Y + 32 + i * 13, hot = i === 0, rx = X + 6, rw = W - 12;
      panel(g, rx, ry, rw, 12, hot); if (hot) R(g, rx + 1, ry + 1, rw - 2, 10, HOTROW);
      text(g, a + ':', rx + 4, ry + 3, hot ? '#ffffff' : SOFT, { sh: null }); text(g, b, rx + rw - 4, ry + 3, hot ? GOLD : CREAM, { a: 'r', sh: null });
      if (hot) { text(g, '<', rx + rw - 8 - tw(b) - 6, ry + 3, GOLD, { sh: null }); }
    });
    glitter(g, 160, 12, 60, 4, t, 9, 4);
    text(g, 'HOW FAST A PATH FREEZES EACH NIGHT', 160, Y + 138, MUTE, { a: 'c', sh: null, sm: true });
    btn(g, X + 6, Y + 147, 50, 13, 'RESET', false, false);
    btn(g, 125, Y + 147, 70, 14, 'BACK', false, false);
  });

  /* ================= PLAY ================= */
  let raysPic = null;
  function rays() {
    if (raysPic) return raysPic; let x; [raysPic, x] = mk(170, 170);
    for (let py = 0; py < 170; py++) for (let px = 0; px < 170; px++) { const dx = px - 85, dy = py - 85, d = Math.hypot(dx, dy); if (d > 84 || d < 6) continue; const a = (Math.atan2(dy, dx) / (Math.PI * 2) + 1) * 12 % 1;
      if (a < 0.4) { const f = 1 - d / 84; if (bay(px, py) < f * 0.9) P(x, px, py, d < 30 ? '#ffffff' : d < 55 ? '#c8f0d8' : '#6ab888'); } }
    return raysPic;
  }
  const playMolt = themed((g, t) => {
    g.drawImage(dimmed('green', 'rgba(2,10,8,0.6)'), 0, 0);
    const ox = 176, oy = 92, cyc = (t + 1.0) % 2.4;
    const rp = turned(rays(), t * 0.4, 48); g.drawImage(rp, Math.round(ox - rp.width / 2), Math.round(oy - rp.height / 2));
    glow(g, ox, oy, 46, 34, '#e0fff0', 0.85);
    for (let i = 0; i < 4; i++) { const ph = (t * 0.8 + i / 4) % 1; ring(g, ox, oy, 14 + ph * 58, ph < 0.4 ? '#ffffff' : ph < 0.7 ? '#8ad8a0' : '#2a6a3a'); }
    // the old skin, peeled off to the left, glittering
    for (let i = 0; i < 8; i++) { const f = i / 8; P(g, 98 + (ox - 20 - 98) * f, 100 - Math.sin(f * Math.PI) * 14, i % 2 ? '#c8e8ff' : GLIT); }
    drawSkin(g, 'kip', 11, 92, 104, t, 3, { n: 9 });
    text(g, 'MOSSKIP SKIN', 92, 120, GLIT, { a: 'c', sm: true });
    const r = rng(77); for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, sp = 30 + r() * 40, ph = (t * 0.9 + r()) % 1, d = 16 + ph * sp; const col = ['#ffffff', '#9ae07a', GLIT, '#c8f0ff'][i % 4]; if (ph < 0.85) R(g, ox + Math.cos(a) * d, oy + Math.sin(a) * d * 0.8, ph < 0.4 ? 2 : 1, ph < 0.4 ? 2 : 1, col); }
    drawC(g, 'kip2', 15, ox, oy + 4, t, 7, cyc < 0.08 ? { tint: '#ffffff' } : {});
    for (let i = 0; i < 6; i++) { const a = t * 1.1 + i * 1.047, rr = 40 + Math.sin(t * 3 + i) * 3; spark(g, ox + Math.cos(a) * rr, oy + 2 + Math.sin(a) * rr * 0.55, 1 + ((i + anim(t, 6, 2)) & 1), '#9ae07a'); }
    bigText(g, 'MOLT!', 160, 4 + bob(t, 8, 1), 3, FLEAF, FLEAFSH);
    text(g, 'MOSSKIP GREW INTO MOSSCALE', 160, 33, '#ffffff', { a: 'c', sh: '#1e5a2a' });
    panel(g, 6, 4, 58, 13, false); put(g, ICO.flake, 13, 10); text(g, 'DAY 6', 19, 7, CREAM, { sh: null });
    // what was lost
    hdrPanel(g, 6, 134, 206, 42, 'LOST FOR GOOD', true);
    put(g, ICO.leaf, 14, 151); text(g, 'LEAF FLICK', 20, 148, LOST, { sh: null }); R(g, 19, 151, tw('LEAF FLICK') + 2, 1, '#ff4a4a');
    text(g, 'HP +6  GUARD +2', 206, 148, '#9ae07a', { a: 'r', sh: null });
    put(g, ICO.shard, 14, 161); text(g, 'IT LIVES ON IN THE SHED SKIN', 20, 158, GLIT, { sh: null, fit: 186 });
    text(g, 'ANY CREATURE CAN WEAR IT', 20, 167, MUTE, { sh: null, sm: true });
    btn(g, 222, 140, 92, 15, 'KEEP SKIN', true, false);
    btn(g, 222, 160, 92, 13, 'SEE MOSSCALE', false, false);
  });

  let battleBG = null;
  const playBattle = themed((g, t) => {
    if (!battleBG) { let x; [battleBG, x] = mk(320, 180); x.drawImage(forest('snow'), 0, 0);
      for (const [px, py, rx, ry] of [[236, 104, 46, 10], [92, 138, 54, 12]]) { ellipse(x, px, py + 2, rx + 1, ry + 1, OL); ellipse(x, px, py + 2, rx, ry, '#7a98b8'); ellipse(x, px, py, rx, ry, '#c8dcf0'); ellipse(x, px - 2, py - 1, rx - 4, ry - 3, '#e8f4ff'); blob(x, px - rx * 0.3, py - 2, rx * 0.5, ry * 0.5, '#ffffff', 0.7); for (let i = 0; i < 10; i++) P(x, px - rx + 6 + ((i * 37) % (rx * 2 - 12)), py - ry + 3 + ((i * 13) % (ry * 2 - 5)), '#a8c4e0'); }
      x.fillStyle = 'rgba(20,30,60,0.12)'; x.fillRect(0, 0, 320, 180); }
    g.drawImage(battleBG, 0, 0);
    snow(g, t, 30, 61, 6);
    const cyc = (t + 0.3) % 1.8, hit = cyc < 0.6;
    const jx = hit ? (anim(t, 20, 2) ? 1 : -1) : 0;
    // dust cloud around the foe
    glow(g, 238, 86, 34, 22, '#b89ae8', 0.75);
    drawC(g, 'rime', 15, 240 + jx, 86, t, 3, hit && anim(t, 12, 2) ? { tint: '#ffffff' } : {});
    glitter(g, 238, 80, 30, 18, t, 12, 14);
    // our side: Frostnib wearing the moth skin
    drawC(g, 'bark', 7, 38, 132, t, 5);
    drawSkin(g, 'moth', 13, 92, 118, t, 2, { alpha: 0.75, n: 6 });
    drawC(g, 'nib', 12, 100, 124, t, 1);
    stream(g, t, 116, 112, 226, 84, [GLIT, '#ffffff', '#9a7ad8'], 5, 16);
    const fy = 76 - Math.min(1, cyc / 1.3) * 14; if (cyc < 1.4) text(g, '-6', 284, fy, '#ffffff', { s: 2, sh: '#4a2a7a' });
    bigText(g, 'DUST VEIL!', 192, 42 + bob(t, 6, 1), 2, ['#ffffff', '#f4e8ff', '#e0c8ff', '#c8a8ff', '#a888f0', '#8a6ad0', '#5a3a9a'], '#1a0a3a');
    hdrPanel(g, 8, 8, 124, 30, 'RIMEHORN', false, 'WILD');
    text(g, 'HP', 12, 22, SOFT, { sh: null }); bar(g, 26, 22, 102, 6, 31 / 60, '#e0503a', '#1a1a2a');
    put(g, ICO.flake, 15, 33); put(g, ICO.shard, 25, 33); text(g, 'BLINDED 2 TURNS', 31, 30, GLIT, { sh: null, sm: true });
    hdrPanel(g, 188, 106, 124, 37, 'FROSTNIB', true, 'LV 5');
    text(g, 'HP', 192, 119, SOFT, { sh: null }); bar(g, 206, 119, 80, 6, 27 / 34, '#5ad060', '#14243a'); text(g, '27', 308, 119, CREAM, { a: 'r', sh: null });
    put(g, ICO.shard, 196, 133); text(g, 'WEARING DUSKMOTH SKIN', 202, 130, GLIT, { sh: null, sm: true, fit: 106 });
    // move strip: who acts next, and the moves
    panel(g, 4, 146, 312, 31, false);
    text(g, 'FROSTNIB ACTS', 10, 150, CREAM, { sh: null });
    text(g, 'NEXT:', 10, 163, MUTE, { sh: null, sm: true });
    drawC(g, 'rime', 4, 36, 166, t, 0, { still: true }); drawC(g, 'bark', 4, 50, 166, t, 0, { still: true }); drawC(g, 'nib', 4, 64, 166, t, 0, { still: true });
    text(g, 'SNOW 3', 104, 163, '#c8e8ff', { sh: null, sm: true }); put(g, ICO.flake, 98, 166);
    btn(g, 150, 150, 44, 13, 'NIBBLE', false, false);
    btn(g, 197, 150, 44, 13, 'BURROW', false, false);
    btn(g, 244, 150, 68, 13, 'DUST VEIL', false, true);
    glitter(g, 278, 156, 34, 7, t, 31, 4);
    text(g, 'SKIN MOVE - FROM DUSKMOTH', 262, 167, '#a890d0', { a: 'c', sh: null, sm: true, fit: 100 });
  });

  let pathBG = null;
  const pathY = (px) => 150 - px * 0.07 + 5 * Math.sin(px * 0.03);
  const playFrost = themed((g, t) => {
    if (!pathBG) { let x; [pathBG, x] = mk(320, 180); x.drawImage(forest('split'), 0, 0);
      for (let px = 0; px < 320; px++) { const cy = pathY(px), w = 7 + px * -0.01, fr = clamp((px - 150) / 50);
        for (let y = Math.floor(cy - w); y <= cy + w; y++) { const e = Math.abs(y - cy) > w - 1, sn = bay(px, y) < fr * 1.2 - 0.1;
          P(x, px, y, e ? (sn ? '#8aa8c8' : '#3a2a18') : sn ? (bay(px + 2, y) < 0.3 ? '#e0ecf8' : '#c0d4e8') : (bay(px + 2, y) < 0.3 ? '#a8804a' : '#8a6438')); } }
      // signpost
      R(x, 191, 112, 4, 26, OL); R(x, 192, 112, 2, 26, '#6a4a2a'); R(x, 176, 108, 36, 12, OL); R(x, 177, 109, 34, 10, '#8a6438'); R(x, 177, 109, 34, 2, '#a8804a'); R(x, 177, 107, 34, 2, '#f0f8ff');
      for (let gq = 0; gq <= 4; gq++) { const gr = gq / 4; for (let i = 0; i < 6; i++) shardP(Math.round((14 + ((i * 7) % 12)) * (0.4 + 0.6 * gr)), 20 + i); shardP(Math.round(30 * (0.4 + 0.6 * gr)), 7); } }
    g.drawImage(pathBG, 0, 0);
    text(g, 'THORN', 194, 111, '#2a1a08', { a: 'c', sh: null, sm: true });
    // the ice wall closing the path
    const cyc = t % 3, grow = Math.round(Math.min(1, cyc / 0.6) * 4) / 4, wx = 236;
    for (let i = 0; i < 6; i++) { const by = pathY(wx) - 10 + i * 5, h = Math.round((14 + ((i * 7) % 12)) * (0.4 + 0.6 * grow)); putShard(g, h, 20 + i, wx - 8 + ((i * 11) % 18), by + 6); }
    putShard(g, Math.round(30 * (0.4 + 0.6 * grow)), 7, wx + 2, pathY(wx) + 4);
    glow(g, wx, pathY(wx) - 8, 30, 20, '#c8ecff', 0.6);
    if (cyc < 1.2) { const p = cyc / 1.2; ring(g, wx, pathY(wx) - 4, 8 + p * 40, p < 0.5 ? '#ffffff' : '#8ac8f0', 0.6); ring(g, wx, pathY(wx) - 4, 4 + p * 24, '#e8f8ff', 0.6); }
    const r = rng(9); for (let i = 0; i < 18; i++) { const a = -Math.PI * r(), d = 6 + ((cyc * 0.8 + r()) % 1) * 36; R(g, wx + Math.cos(a) * d, pathY(wx) - 8 + Math.sin(a) * d * 0.8, 2 - (i & 1), 2 - (i & 1), i % 3 ? '#ffffff' : '#a8e0ff'); }
    glitter(g, wx, pathY(wx) - 14, 16, 14, t, 4, 8, '#a8e0ff');
    // the party, stopped short
    const walk = (px, k, rr, s) => drawC(g, k, rr, px, pathY(px) - rr * 0.6, t, s);
    walk(150, 'kip2', 10, 1); walk(118, 'nib', 8, 2); walk(68, 'bark', 7, 4);
    drawC(g, 'moth', 7, 92, pathY(92) - 24 + bob(t, 2.5, 2), t, 3, { still: true });
    text(g, '!', 152, pathY(150) - 32 + bob(t, 8, 1), GOLD, { a: 'c', s: 2 });
    snow(g, t, 44, 71, 8);
    bigText(g, 'PATH FROZEN!', 160, 28 + bob(t, 7, 1), 2, ICE, ICESH);
    // HUD
    panel(g, 6, 4, 92, 20, false); text(g, 'DAY 6 - DUSK', 11, 7, CREAM, { sh: null });
    R(g, 11, 17, 72, 3, '#14243a'); R(g, 11, 17, 56, 3, '#e8a03a'); R(g, 67, 17, 2, 3, '#ffffff'); put(g, ICO.moon, 90, 18);
    panel(g, 238, 4, 76, 20, false); put(g, ICO.flake, 245, 13); text(g, 'PATHS OPEN', 252, 7, SOFT, { sh: null, sm: true }); text(g, '5/9', 252, 14, '#ffffff', { sh: null });
    text(g, '-1', 296, 14, LOST, { sh: null });
    panel(g, 40, 155, 240, 22, true); text(g, 'THORN PASS IS SHUT TILL SPRING', 160, 158, CREAM, { a: 'c', sh: null, fit: 232 });
    text(g, 'CAMP HERE TONIGHT AND PLAN WHO MOLTS', 160, 168, MUTE, { a: 'c', sh: null, sm: true });
  });

  ART[ID] = { shots: [
    { kind: 'title', label: 'Title - First Frost on the Log', draw: title1 },
    { kind: 'title', label: 'Title - A Skin in the Moonlight', draw: title2 },
    { kind: 'title', label: 'Title - Green Meets White', draw: title3 },
    { kind: 'menu', label: 'Skin Wardrobe', draw: menuWardrobe },
    { kind: 'menu', label: 'Forest Map - Day 6 Plan', draw: menuMap },
    { kind: 'menu', label: 'Settings - Frost Tab', draw: menuSettings },
    { kind: 'play', label: 'Molt - Mosskip Becomes Mosscale', draw: playMolt },
    { kind: 'play', label: 'Battle - Wearing a Moth Skin', draw: playBattle },
    { kind: 'play', label: 'Frost Closes Thorn Pass', draw: playFrost },
  ] };
})();
