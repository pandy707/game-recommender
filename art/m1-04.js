(() => {
  const ID = 'm1-04';
  /* NESTWISE - soft warm forest pixel art. Panels lean bark-brown, hot = gold. */
  const CREAM = '#fff4d8', SOFT = '#e0d4a8', MUTE = '#a89c78', OFFC = '#5a5240';
  const MYTHEME = { edge: '#8a6a3a', fill: 'rgba(26,20,10,0.92)', hot: GOLD };
  const HOTROW = '#4a3a18', STRIP = '#3e3016';
  const themed = (fn) => (g, t) => { const o = { edge: THEME.edge, fill: THEME.fill, hot: THEME.hot }; Object.assign(THEME, MYTHEME); try { fn(g, t); } finally { Object.assign(THEME, o); } };
  const btn = (g, x, y, w, h, label, main, hot) => drawBtn(g, { x, y, w, h, label, main }, hot);

  /* ---------- ramps ---------- */
  const RP = {
    pup: ['#a8401a', '#f07a2a', '#ffc070'], fl: ['#e0501a', '#ffb02a', '#fff0a0'],
    toad: ['#2a6a2a', '#5ab04a', '#b0e07a'], moss: ['#1e4a1e', '#3a8a2a', '#8ad04a'],
    cind: ['#4a5a1a', '#8aa03a', '#d0d870'],
    dew: ['#2a5a8a', '#5aa8d8', '#b8e8ff'], cap: ['#8a2a5a', '#e05a8a', '#ffb8d0'], cream: ['#a08a6a', '#e8d8b0', '#fff4e0'],
    owl: ['#4a4450', '#8a8290', '#cac4cc'], hog: ['#4a2a1a', '#8a5a3a', '#c8945a'], thorn: ['#1a3a1a', '#3a6a2a', '#7aa04a'],
  };
  const NAMES = { pup: 'EMBERPUP', toad: 'MOSSTOAD', cind: 'CINDERTOAD', dew: 'DEWBUN', spore: 'SPORELET', owl: 'PEBBLOWL', hog: 'BRAMBLEHOG' };

  /* ---------- icons (tiny, outlined) ---------- */
  const ICO = {
    fire: sprite(['..o..', '.oo..', '.oyo.', 'oyyyo', 'oywyo', '.ooo.'], { o: '#f07a2a', y: '#ffd23a', w: '#fff0a0' }),
    leaf: sprite(['...gg', '..glg', '.glg.', 'glg..', 'gg...'], { g: '#3a8a2a', l: '#a0e07a' }),
    drop: sprite(['..b..', '.bbb.', 'bwbbb', 'bwbbb', 'bbbbd', '.bdd.'], { b: '#5aa8d8', w: '#e8f8ff', d: '#2a5a8a' }),
    spore: sprite(['.ppp.', 'pwppp', 'ppppp', '..c..', '.ccc.'], { p: '#e05a8a', w: '#ffd0e0', c: '#e8d8b0' }),
    stone: sprite(['.sss.', 'swsss', 'sssds', '.ddd.'], { s: '#9a92a0', w: '#d8d0e0', d: '#5a5262' }),
    heart: sprite(['rr.rr', 'rwrrr', 'rrrrr', '.rrr.', '..r..'], { r: '#ff5a5a', w: '#ffc0c0' }),
    berry: sprite(['...g.', '.rgr.', 'rwrrr', 'rrrrr', '.rrr.'], { r: '#c83a6a', w: '#ffb0d0', g: '#5ab04a' }),
    thorn: sprite(['t....', 'tt...', '.tlt.', '..tt.', '...tt'], { t: '#3a6a2a', l: '#9ad06a' }),
  };
  const leafBits = [sprite(['gl', 'gg'], { g: '#c86a2a', l: '#ffb05a' }), sprite(['ll', 'g.'], { g: '#a84a1a', l: '#e8903a' }), sprite(['gl'], { g: '#7a8a2a', l: '#c8c050' })];

  /* ---------- creatures: chubby shapes, cached per kind/size/blink ---------- */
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
  function eye(x, ex, ey, s, blink) {
    if (blink) { R(x, ex - 1, ey + s, s + 3, 1, OL); return; }
    R(x, ex, ey, s + 1, s + 2, OL); P(x, ex, ey, '#ffffff'); if (s > 1) P(x, ex + 1, ey, '#ffffff');
  }
  function mossy(x, cx, cy, rx, ry) { for (let yy = -ry; yy <= ry; yy++) for (let xx = -rx; xx <= rx; xx++) { const d = (xx * xx) / (rx * rx + 0.1) + (yy * yy) / (ry * ry + 0.1); if (d < 1) { const b = bay(cx + xx, cy + yy); if (b < 0.75 - d * 0.4) P(x, cx + xx, cy + yy, b < 0.2 ? RP.moss[2] : b < 0.45 ? RP.moss[1] : RP.moss[0]); } } }
  function flame(x, cx, by, k, big) { // a flame standing on (cx, by)
    const h = big ? 0.9 : 0.6;
    polyOL(x, [[cx - k(0.3), by + 1], [cx - k(0.28), by - k(h * 0.6)], [cx - k(0.08), by - k(h * 0.35)], [cx + k(0.05), by - k(h)], [cx + k(0.22), by - k(h * 0.45)], [cx + k(0.34), by - k(h * 0.6)], [cx + k(0.32), by + 1]], RP.fl[1]);
    poly(x, [[cx - k(0.14), by], [cx + k(0.04), by - k(h * 0.6)], [cx + k(0.18), by]], RP.fl[2]);
  }
  const cp = new Map();
  function crit(kind, r, blink) {
    const key = kind + '|' + r + '|' + (blink ? 1 : 0); let c = cp.get(key); if (c) return c;
    const S = r * 5 + 10; let x; [c, x] = mk(S, S);
    const cx = S >> 1, cy = (S >> 1) + Math.round(r * 0.5), k = (v) => Math.round(v * r), es = r >= 12 ? 2 : 1;
    x.globalAlpha = 0.35; ellipse(x, cx, cy + k(0.88), k(1.05), Math.max(1, k(0.16)), OL); x.globalAlpha = 1;
    const feet = (pos, ry, col) => { for (const fx of pos) { ellipse(x, cx + k(fx), cy + ry - 1, k(0.3) + 1, Math.max(1, k(0.18)) + 1, OL); ellipse(x, cx + k(fx), cy + ry - 1, k(0.3), Math.max(1, k(0.18)), col); } };
    if (kind === 'pup') {
      const ry = k(0.85);
      polyOL(x, [[cx - k(0.7), cy + k(0.2)], [cx - k(1.5), cy - k(0.5)], [cx - k(1.22), cy - k(0.05)], [cx - k(1.75), cy + k(0.0)], [cx - k(1.2), cy + k(0.38)], [cx - k(0.6), cy + k(0.5)]], RP.fl[1]);
      poly(x, [[cx - k(0.8), cy + k(0.25)], [cx - k(1.3), cy - k(0.05)], [cx - k(1.1), cy + k(0.32)]], RP.fl[2]);
      feet([-0.5, 0.45], ry, RP.pup[0]);
      polyOL(x, [[cx - k(0.7), cy - k(0.35)], [cx - k(0.5), cy - k(1.4)], [cx - k(0.05), cy - k(0.65)]], RP.pup[0]);
      polyOL(x, [[cx + k(0.12), cy - k(0.7)], [cx + k(0.6), cy - k(1.4)], [cx + k(0.82), cy - k(0.3)]], RP.pup[1]);
      poly(x, [[cx + k(0.32), cy - k(0.7)], [cx + k(0.58), cy - k(1.12)], [cx + k(0.66), cy - k(0.55)]], RP.fl[1]);
      bod(x, cx, cy, r, ry, RP.pup);
      flame(x, cx - k(0.05), cy - ry + 1, k, false);
      ellipse(x, cx + k(0.45), cy + k(0.22), k(0.38), Math.max(1, k(0.24)), '#ffe4b8');
      R(x, cx + k(0.72), cy + k(0.04), 2, 1, OL);
      eye(x, cx + k(0.02), cy - k(0.3), es, blink); eye(x, cx + k(0.5), cy - k(0.3), es, blink);
      R(x, cx - k(0.3), cy + k(0.12), 2, 1, '#ff6a5a');
    } else if (kind === 'toad' || kind === 'cind') {
      const fuse = kind === 'cind', ry = k(fuse ? 0.82 : 0.78), rx = k(1.2), c0 = fuse ? RP.cind : RP.toad;
      if (fuse) { polyOL(x, [[cx - k(0.9), cy + k(0.1)], [cx - k(1.7), cy - k(0.6)], [cx - k(1.4), cy - k(0.1)], [cx - k(1.9), cy + k(0.05)], [cx - k(1.3), cy + k(0.45)], [cx - k(0.8), cy + k(0.5)]], RP.fl[1]); poly(x, [[cx - k(1.0), cy + k(0.25)], [cx - k(1.45), cy + k(0.0)], [cx - k(1.25), cy + k(0.35)]], RP.fl[2]); }
      feet([-0.85, 0.85], ry, c0[0]);
      bod(x, cx, cy, rx, ry, c0);
      mossy(x, cx - k(0.45), cy - k(0.3), k(0.5), k(0.28));
      if (fuse) mossy(x, cx + k(0.6), cy - k(0.15), k(0.3), k(0.2));
      ellipse(x, cx + k(0.08), cy + k(0.42), k(0.7), Math.max(1, k(0.26)), fuse ? '#ffb060' : '#e8e0a0');
      ellipse(x, cx - k(0.1), cy + k(0.36), k(0.35), Math.max(0, k(0.1)), fuse ? '#ffe0a0' : '#fff8d0');
      if (fuse) for (const [ex, ey] of [[-0.2, -0.05], [0.25, 0.1], [0.7, 0.2], [-0.7, 0.15]]) { R(x, cx + k(ex), cy + k(ey), 2, 1, '#ff7a2a'); P(x, cx + k(ex), cy + k(ey), '#ffe070'); }
      const my = cy + k(0.12); R(x, cx - k(0.45), my, k(0.9), 1, OL); P(x, cx - k(0.45) - 1, my - 1, OL); P(x, cx + k(0.45), my - 1, OL);
      R(x, cx - k(0.8), cy - k(0.02), 2, 1, '#ff8a8a'); R(x, cx + k(0.68), cy - k(0.02), 2, 1, '#ff8a8a');
      if (fuse) flame(x, cx, cy - ry + 2, k, true);
      else { R(x, cx, cy - ry - k(0.4), 1, k(0.42), '#1e4a1e'); polyOL(x, [[cx, cy - ry - k(0.32)], [cx - k(0.42), cy - ry - k(0.6)], [cx - k(0.12), cy - ry - k(0.22)]], RP.moss[2]); polyOL(x, [[cx + 1, cy - ry - k(0.3)], [cx + k(0.42), cy - ry - k(0.55)], [cx + k(0.15), cy - ry - k(0.2)]], RP.moss[1]); }
      for (const sx of [-0.55, 0.55]) { const ex = cx + k(sx), ey = cy - ry + k(0.08), er = k(0.34); disc(x, ex, ey, er + 1, OL); disc(x, ex, ey, er, c0[0]); disc(x, ex - 1, ey - 1, er - 1, c0[1]); eye(x, ex - (es > 1 ? 1 : 0), ey - 1, es, blink); }
    } else if (kind === 'dew') {
      const ry = k(0.9);
      for (const [sx, lean] of [[-0.42, -1], [0.38, 1]]) { const ex = cx + k(sx) + lean, ey = cy - ry - k(0.3); ellipse(x, ex, ey, k(0.22) + 1, k(0.62) + 1, OL); ellipse(x, ex, ey, k(0.22), k(0.62), RP.dew[0]); ellipse(x, ex - 1, ey - 1, Math.max(1, k(0.18)), k(0.56), RP.dew[1]); ellipse(x, ex, ey + 1, Math.max(0, k(0.08)), k(0.38), '#ffc0d8'); }
      feet([-0.45, 0.45], ry, RP.dew[0]);
      bod(x, cx, cy, r, ry, RP.dew);
      const dx = cx - 1, dy = cy - k(0.6); R(x, dx, dy - 2, 1, 2, '#e8f8ff'); disc(x, dx, dy + 1, Math.max(1, k(0.13)), '#e8f8ff'); P(x, dx - 1, dy + 1, '#ffffff');
      eye(x, cx - k(0.45), cy - k(0.15), es, blink); eye(x, cx + k(0.3), cy - k(0.15), es, blink);
      const mx = cx - 1, my = cy + k(0.2); P(x, mx - 1, my, OL); P(x, mx, my + 1, OL); P(x, mx + 1, my, OL); P(x, mx + 2, my + 1, OL); P(x, mx + 3, my, OL);
      R(x, cx - k(0.75), cy + k(0.1), 2, 1, '#ff8aa8'); R(x, cx + k(0.6), cy + k(0.1), 2, 1, '#ff8aa8');
    } else if (kind === 'spore') {
      const by = cy + k(0.2);
      feet([-0.35, 0.35], k(0.62), RP.cream[0]);
      bod(x, cx, by, k(0.78), k(0.62), RP.cream);
      const cyy = cy - k(0.45);
      ellipse(x, cx, cyy, k(1.15) + 1, k(0.6) + 1, OL); ellipse(x, cx, cyy, k(1.15), k(0.6), RP.cap[0]); ellipse(x, cx - 1, cyy - 1, k(1.15) - 1, k(0.6) - 1, RP.cap[1]);
      ellipse(x, cx, cyy + k(0.48), k(0.85), Math.max(1, k(0.1)), '#a85a6a'); R(x, cx - k(0.85), cyy + k(0.48) + Math.max(1, k(0.1)) + 1, k(1.7) + 1, 1, OL);
      for (const [px, py, pr] of [[-0.5, -0.2, 0.17], [0.25, -0.32, 0.13], [0.65, 0.0, 0.1], [-0.05, 0.05, 0.09]]) disc(x, cx + k(px), cyy + k(py), Math.max(1, k(pr)), '#fff0f4');
      P(x, cx - k(0.7), cyy - k(0.25), '#ffffff');
      eye(x, cx - k(0.35), by - k(0.1), es, blink); eye(x, cx + k(0.2), by - k(0.1), es, blink);
      R(x, cx - k(0.6), by + k(0.15), 2, 1, '#ff8aa8'); R(x, cx + k(0.45), by + k(0.15), 2, 1, '#ff8aa8');
    } else if (kind === 'owl') {
      const ry = k(0.95);
      polyOL(x, [[cx - k(0.8), cy - k(0.4)], [cx - k(0.72), cy - k(1.3)], [cx - k(0.25), cy - k(0.8)]], RP.owl[0]);
      polyOL(x, [[cx + k(0.8), cy - k(0.4)], [cx + k(0.72), cy - k(1.3)], [cx + k(0.25), cy - k(0.8)]], RP.owl[1]);
      for (const fx of [-0.35, 0.3]) { R(x, cx + k(fx) - 1, cy + ry - 1, 4, 3, OL); R(x, cx + k(fx), cy + ry - 1, 2, 2, '#e8a030'); }
      bod(x, cx, cy, r, ry, RP.owl);
      ellipse(x, cx + k(0.82), cy + k(0.2), Math.max(1, k(0.2)) + 1, k(0.45) + 1, OL); ellipse(x, cx + k(0.82), cy + k(0.2), Math.max(1, k(0.2)), k(0.45), RP.owl[0]);
      ellipse(x, cx, cy + k(0.42), k(0.48), k(0.32), '#e8e0d8');
      for (const [px, py] of [[-0.25, 0.3], [0.1, 0.45], [0.3, 0.3], [-0.1, 0.6]]) P(x, cx + k(px), cy + k(py), '#a89aa8');
      for (const sx of [-0.36, 0.36]) { disc(x, cx + k(sx), cy - k(0.22), k(0.3), RP.owl[2]); eye(x, cx + k(sx) - (es > 1 ? 1 : 0), cy - k(0.22) - 1, es, blink); }
      P(x, cx, cy - k(0.02), '#e8a030'); R(x, cx - 1, cy - k(0.08), 3, 1, '#e8a030'); P(x, cx, cy + k(0.06), '#a86a1a');
    } else if (kind === 'hog') {
      const rx = k(1.15), ry = k(0.8);
      for (let i = 0; i < 6; i++) { const a = Math.PI * (1.12 + i * 0.15), bx = cx + Math.cos(a) * rx * 0.8, by2 = cy + Math.sin(a) * ry * 0.8, ox = Math.cos(a), oy = Math.sin(a), px2 = -oy, py2 = ox;
        polyOL(x, [[bx - px2 * k(0.18), by2 - py2 * k(0.18)], [bx + ox * k(0.75), by2 + oy * k(0.75)], [bx + px2 * k(0.18), by2 + py2 * k(0.18)]], i % 2 ? RP.thorn[1] : RP.thorn[0]);
        P(x, bx + ox * k(0.45), by2 + oy * k(0.45), RP.thorn[2]); }
      feet([-0.7, 0.7], ry, RP.hog[0]);
      bod(x, cx, cy, rx, ry, RP.hog);
      mossy(x, cx + k(0.3), cy - k(0.35), k(0.45), k(0.2));
      ellipse(x, cx - k(1.0), cy + k(0.15), k(0.3) + 1, Math.max(1, k(0.22)) + 1, OL); ellipse(x, cx - k(1.0), cy + k(0.15), k(0.3), Math.max(1, k(0.22)), '#e8a888');
      P(x, cx - k(1.1), cy + k(0.15), OL); P(x, cx - k(0.9), cy + k(0.15), OL); P(x, cx - k(0.75), cy + k(0.42), '#fff4e0'); P(x, cx - k(0.75), cy + k(0.5), '#fff4e0');
      for (const ex of [cx - k(0.55), cx - k(0.05)]) { const ey = cy - k(0.25); R(x, ex, ey, es + 1, es + 1, OL); P(x, ex, ey, '#ff4a3a'); R(x, ex - 1, ey - 2, 2, 1, OL); R(x, ex + 1, ey - 1, es + 1, 1, OL); }
    }
    cp.set(key, c); return c;
  }
  // draw a creature centred on its body at (x, y); idle bob and a blink every few seconds
  function drawC(g, kind, r, x, y, t, seed, o) {
    o = o || {}; seed = seed || 0;
    const bl = o.sleep || ((t * 1.1 + seed * 0.61) % 3.4) < 0.14, by = o.still ? 0 : bob(t + seed, 3 + (seed % 3) * 0.5, 1);
    let pic = crit(kind, r, bl); if (o.flip) pic = flip(pic); if (o.tint) pic = tint(pic, o.tint);
    g.drawImage(pic, Math.round(x - pic.width / 2), Math.round(y + by - pic.height / 2 - r * 0.5));
  }

  /* ---------- woven nests (back + front pictures; creatures sit between) ---------- */
  const NC = ['#2a180a', '#5a3a1a', '#8a5a2a', '#c8904a'];
  const nests = new Map();
  function nestP(rx, ry, dep) {
    const key = rx + '|' + ry + '|' + dep; let n = nests.get(key); if (n) return n;
    const Wd = rx * 2 + 7, Hd = ry * 2 + dep + 7, cx = rx + 3, cy = ry + 3;
    const [b, bx] = mk(Wd, Hd), [f, fx] = mk(Wd, Hd);
    const hrx = rx - Math.max(3, Math.round(rx * 0.14)), hry = Math.max(2, ry - Math.max(2, Math.round(ry * 0.32)));
    const inB = (px, py) => { const dx = (px - cx) / rx, dy = (py - cy) / ry; if (dx * dx + dy * dy <= 1) return true; if (py >= cy) { const d2 = (py - cy) / (ry + dep); return dx * dx + d2 * d2 <= 1; } return false; };
    const inH = (px, py) => { const dx = (px - cx) / hrx, dy = (py - cy + 1) / hry; return dx * dx + dy * dy <= 1; };
    const twig = (px, py) => { const a = (px + py * 2) & 7, q = (px * 2 - py + 640) % 9; return a === 0 ? NC[3] : q === 0 ? NC[0] : a < 3 ? NC[2] : NC[1]; };
    const M = new Uint8Array(Wd * Hd), F = new Uint8Array(Wd * Hd), Hh = new Uint8Array(Wd * Hd);
    for (let py = 0; py < Hd; py++) for (let px = 0; px < Wd; px++) { const i = py * Wd + px, m = inB(px, py), h = m && inH(px, py); M[i] = m; Hh[i] = h; F[i] = m && !(h && py < cy + hry * 0.35); }
    const at = (A, px, py) => px >= 0 && py >= 0 && px < Wd && py < Hd && A[py * Wd + px];
    for (let py = 0; py < Hd; py++) for (let px = 0; px < Wd; px++) {
      const i = py * Wd + px;
      if (M[i]) {
        let col;
        if (Hh[i]) col = py < cy - hry * 0.3 ? (bay(px, py) < 0.4 ? NC[1] : NC[0]) : bay(px, py) < 0.15 ? NC[1] : '#1a0e06';
        else { col = twig(px, py); if (py > cy + ry * 0.7 && bay(px, py) < (py - cy) / (ry + dep)) col = NC[0]; if (!at(Hh, px, py + 1) && at(Hh, px, py + 2)) col = NC[3]; }
        P(bx, px, py, col);
        if (F[i]) { let fc = Hh[i] ? (bay(px, py) < 0.5 ? NC[1] : NC[0]) : col; if (Hh[i] && !at(F, px, py - 1)) fc = NC[2]; P(fx, px, py, fc); }
      } else if (at(M, px - 1, py) || at(M, px + 1, py) || at(M, px, py - 1) || at(M, px, py + 1)) { P(bx, px, py, OL); if (at(F, px - 1, py) || at(F, px + 1, py) || at(F, px, py - 1) || at(F, px, py + 1)) P(fx, px, py, OL); }
      if (M[i] && !F[i] && at(F, px, py + 1)) P(fx, px, py, OL);
    }
    // a few stray twigs
    const r = rng(rx * 7 + ry);
    for (let i = 0; i < Math.round(rx / 6); i++) { const a = Math.PI * (0.1 + r() * 0.8), x0 = cx + Math.cos(a) * rx * 0.95, y0 = cy + Math.sin(a) * (ry + dep * 0.5), dir = r() < 0.5 ? -1 : 1;
      for (let j = 0; j < 4; j++) { P(fx, x0 + dir * j, y0 + (j >> 1), OL); P(fx, x0 + dir * j, y0 + (j >> 1) - 1, NC[3]); } }
    n = { b, f, cx, cy }; nests.set(key, n); return n;
  }
  const nestBack = (g, n, x, y) => g.drawImage(n.b, Math.round(x - n.cx), Math.round(y - n.cy));
  const nestFront = (g, n, x, y) => g.drawImage(n.f, Math.round(x - n.cx), Math.round(y - n.cy));

  /* ---------- glow, rings, sparkles ---------- */
  const glows = new Map();
  function glowP(rx, ry, col, s) { const key = rx + '|' + ry + col + s; let c = glows.get(key); if (c) return c; let x; [c, x] = mk(rx * 2 + 2, ry * 2 + 2); blob(x, rx + 1, ry + 1, rx, ry, col, s); glows.set(key, c); return c; }
  const glow = (g, x, y, rx, ry, col, s) => { const c = glowP(rx, ry, col, s || 1); g.drawImage(c, Math.round(x - rx - 1), Math.round(y - ry - 1)); };
  function ring(g, cx, cy, r, col) { g.fillStyle = col; const n = Math.max(8, Math.round(r * 6)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.8), 1, 1); } }
  function spark(g, x, y, s, col) { x = Math.round(x); y = Math.round(y); P(g, x, y, '#ffffff'); for (let i = 1; i <= s; i++) { const c = i === s ? col : '#fff8c0'; P(g, x + i, y, c); P(g, x - i, y, c); P(g, x, y + i, c); P(g, x, y - i, c); } }
  function firefly(g, x, y, on) { x = Math.round(x); y = Math.round(y); if (on) { P(g, x - 1, y, '#8ac04a'); P(g, x + 1, y, '#8ac04a'); P(g, x, y - 1, '#8ac04a'); P(g, x, y + 1, '#8ac04a'); P(g, x, y, '#fffaa0'); } else P(g, x, y, '#5a7a3a'); }
  function flies(g, t, n, seed, x0, y0, w, h) { const r = rng(seed); for (let i = 0; i < n; i++) { const bx = x0 + r() * w, by = y0 + r() * h, ph = r() * 6; firefly(g, bx + Math.sin(t * 0.7 + ph) * 7, by + Math.cos(t * 0.9 + ph * 1.3) * 4, Math.sin(t * 3 + ph * 2.1) > -0.3); } }

  /* ---------- forest backdrops (cached whole) ---------- */
  const BGS = {
    sunset: { seed: 5, sky: ['#2a1a40', '#5a2a52', '#a8404a', '#e8703a', '#ffb050', '#ffe0a0'], hz: 120, far: ['#6a3a4a', '#9a5a50'], mid: ['#3a2232', '#5a3240'], trunk: ['#1a1018', '#2e1c22', '#4a2e2e'], ground: ['#4a3a22', '#2e2a18', '#1a1a10'], grass: ['#4a5a2a', '#7a7a3a'], sun: [196, 104, 15] },
    night: { seed: 9, sky: ['#05070f', '#0a1222', '#10203a', '#183040', '#1e3a3a'], hz: 112, far: ['#122428', '#1c3832'], mid: ['#0a1618', '#12262a'], trunk: ['#06090a', '#0e1414', '#1c2622'], ground: ['#14261a', '#0e1c12', '#08120a'], grass: ['#1e3a22', '#2e5230'], moon: [56, 30, 11], stars: true },
    glade: { seed: 3, sky: ['#1e1a3a', '#2e2a52', '#3a4a62', '#4a7a6a', '#8ab07a'], hz: 118, far: ['#2a4a42', '#4a6a52'], mid: ['#1a3028', '#2a4a36'], trunk: ['#140e0e', '#2a1e1a', '#4a3a2a'], ground: ['#2e4e2a', '#1e3a1e', '#122612'], grass: ['#3a6a2a', '#6a9a3a'], stars: true },
    day: { seed: 4, sky: ['#4a8ab8', '#6aaad0', '#98cce0', '#c8e8d8'], hz: 96, far: ['#4a8a6a', '#7ab88a'], mid: ['#2a5a3a', '#4a8a4a'], trunk: ['#2a1a12', '#4a3020', '#7a5636'], ground: ['#5a8a3a', '#4a7a30', '#36602a'], grass: ['#7ab048', '#a0d060'] },
  };
  const bgs = {};
  function forest(name) {
    if (bgs[name]) return bgs[name];
    const o = BGS[name], [c, x] = mk(320, 180), r = rng(o.seed);
    vgrad(x, 0, 0, 320, o.hz + 6, o.sky);
    if (o.stars) for (let i = 0; i < 80; i++) P(x, r() * 320, r() * o.hz * 0.7, r() < 0.3 ? '#a8c0c8' : '#3a5068');
    if (o.sun) { const [sx, sy, sr] = o.sun; blob(x, sx, sy, sr * 3.2, sr * 2.2, '#ffd890', 0.8); disc(x, sx, sy, sr, '#ffe8b0'); disc(x, sx - 2, sy - 2, sr - 4, '#fff6dc'); for (let i = 0; i < 4; i++) R(x, sx - sr - 10 + i * 6, sy - 6 + i * 5, sr * 2 + 20 - i * 12, 1, '#ffc070'); }
    if (o.moon) { const [mx, my, mr] = o.moon; blob(x, mx, my, mr * 3, mr * 3, '#1e3a48', 0.9); disc(x, mx, my, mr + 1, '#0a1220'); disc(x, mx, my, mr, '#c8dcc8'); disc(x, mx - 1, my - 1, mr - 2, '#e8f4e0'); disc(x, mx + 3, my + 2, 2, '#b0c8b8'); disc(x, mx - 3, my + 4, 1, '#b0c8b8'); disc(x, mx + 1, my - 4, 1, '#c0d4c4'); }
    const crowns = (n, y0, ys, r0, rs, col, lit, fill) => {
      const L = []; for (let i = 0; i < n; i++) L.push([i * (340 / n) - 10 + r() * 10, y0 - r() * ys, r0 + r() * rs]);
      for (const [tx, ty, tr] of L) disc(x, tx, ty, tr, col);
      R(x, 0, y0, 320, fill, col);
      for (const [tx, ty, tr] of L) blob(x, tx - tr * 0.35, ty - tr * 0.4, tr * 0.6, tr * 0.45, lit, 0.9);
    };
    crowns(30, o.hz - 10, 22, 8, 9, o.far[0], o.far[1], 30);
    crowns(18, o.hz + 4, 16, 11, 10, o.mid[0], o.mid[1], 40);
    const gy = o.hz + 16;
    vgrad(x, 0, gy, 320, 180 - gy, o.ground);
    for (let px = 0; px < 320; px++) { const h = 1 + ((px * 7 + (px >> 2) * 3) % 4); R(x, px, gy - h, 1, h, o.grass[0]); if (h > 2) P(x, px, gy - h, o.grass[1]); }
    for (let i = 0; i < 160; i++) P(x, r() * 320, gy + 2 + r() * (178 - gy), r() < 0.5 ? o.ground[0] : o.grass[0]);
    for (let i = 0; i < 18; i++) { const tx = r() * 320, ty = gy + 4 + r() * (170 - gy), h = 2 + (r() * 3 | 0); R(x, tx, ty - h, 1, h, o.grass[1]); R(x, tx + 1, ty - h + 1, 1, h - 1, o.grass[0]); R(x, tx - 1, ty - h + 1, 1, h - 1, o.grass[0]); }
    for (let i = 0; i < 6; i++) { const tx = r() * 320, ty = gy + 8 + r() * (165 - gy); R(x, tx - 1, ty - 1, 4, 3, OL); R(x, tx, ty, 1, 2, '#e8d8b0'); R(x, tx - 1, ty - 2, 4, 2, OL); R(x, tx - 1, ty - 1, 3, 1, i % 2 ? '#e0503a' : '#e8a03a'); }
    const trunk = (tx, tw2) => {
      R(x, tx - 1, 0, tw2 + 2, 180, OL); R(x, tx, 0, tw2, 180, o.trunk[1]); R(x, tx, 0, Math.max(2, tw2 >> 2), 180, o.trunk[2]); R(x, tx + tw2 - Math.max(2, tw2 / 3), 0, Math.max(2, tw2 / 3), 180, o.trunk[0]);
      for (let yy = 0; yy < 180; yy += 3) { const q = (yy * 7 + tx) % 11; if (q < 3) R(x, tx + 2 + q * 2, yy, 1, 2 + q, o.trunk[0]); }
      polyOL(x, [[tx - 6, 181], [tx + 1, gy - 6], [tx + 4, 181]], o.trunk[1]); polyOL(x, [[tx + tw2 - 3, 181], [tx + tw2, gy - 6], [tx + tw2 + 7, 181]], o.trunk[0]);
      mossy(x, tx + 3, gy - 14, 4, 6);
    };
    trunk(-4, 18); trunk(300, 26);
    for (let i = 0; i < 16; i++) { const tx = i * 22 + r() * 8, ty = -4 + r() * 8, tr = 10 + r() * 8; disc(x, tx, ty, tr + 1, OL); disc(x, tx, ty, tr, o.mid[0]); blob(x, tx - 3, ty + 1, tr * 0.6, tr * 0.6, o.mid[1], 0.8); }
    bgs[name] = c; return c;
  }
  const dims = {};
  function dimmed(name, a, col) { const k = name + a; if (dims[k]) return dims[k]; const [c, x] = mk(320, 180); x.drawImage(forest(name), 0, 0); x.fillStyle = col || 'rgba(6,4,2,' + a + ')'; x.fillRect(0, 0, 320, 180); dims[k] = c; return c; }

  /* ---------- stump pedestal ---------- */
  const stumps = new Map();
  function stumpP(rx) {
    let c = stumps.get(rx); if (c) return c; let x; const ry = Math.round(rx * 0.32), h = 9; [c, x] = mk(rx * 2 + 6, ry * 2 + h + 6); const cx = rx + 3, cy = ry + 2;
    ellipse(x, cx, cy + h, rx + 1, ry + 1, OL); R(x, cx - rx - 1, cy, rx * 2 + 3, h, OL);
    ellipse(x, cx, cy + h, rx, ry, '#2e1c10'); R(x, cx - rx, cy, rx * 2 + 1, h, '#4a3020');
    for (let px = cx - rx + 3; px < cx + rx; px += 4) R(x, px, cy + 2, 1, h - 1 + ((px & 4) ? 2 : 0), '#2e1c10');
    R(x, cx - rx, cy, 2, h + 2, '#6a4a2e'); R(x, cx + rx - 3, cy, 3, h + 2, '#2e1c10');
    ellipse(x, cx, cy, rx + 1, ry + 1, OL); ellipse(x, cx, cy, rx, ry, '#c8904a'); ellipse(x, cx, cy, rx - 2, Math.max(1, ry - 1), '#a8783e'); ellipse(x, cx, cy, rx - 5, Math.max(1, ry - 2), '#c8904a'); ellipse(x, cx, cy, rx - 8, Math.max(0, ry - 3), '#a8783e');
    for (let px = -rx; px <= rx; px++) for (let py = -ry; py <= 0; py++) { const d = (px * px) / (rx * rx) + (py * py) / (ry * ry + 0.1); if (d < 1 && d > 0.55 && px < 0 && bay(cx + px, cy + py) < 0.6) P(x, cx + px, cy + py, bay(cx + px, cy + py) < 0.25 ? RP.moss[2] : RP.moss[1]); }
    stumps.set(rx, c); return c;
  }
  const putStump = (g, rx, x, y) => { const c = stumpP(rx), ry = Math.round(rx * 0.32); g.drawImage(c, Math.round(x - rx - 3), Math.round(y - ry - 2)); };

  /* ---------- the 3x3 nest grid scene ---------- */
  const GX = 12, GY = 28, CW = 44, CH = 38, GAP = 6;
  const cell = (r, c) => [GX + c * (CW + GAP) + CW / 2, GY + r * (CH + GAP) + CH / 2];
  const GRID = [['dew', 'spore', 'owl'], ['toad', 'pup', null], [null, 'cind', 'dew']];
  const LINKS = [[[1, 0], [1, 1], 'fire', 1], [[0, 0], [1, 0], 'drop'], [[0, 1], [1, 1], 'spore'], [[0, 1], [0, 2], 'stone'], [[0, 0], [0, 1], 'drop'], [[1, 1], [2, 1], 'fire'], [[2, 1], [2, 2], 'leaf']];
  let gridPic = null;
  function gridBG() {
    if (gridPic) return gridPic; let x; [gridPic, x] = mk(320, 180);
    x.drawImage(dimmed('glade', 0.45), 0, 0);
    // a big mossy branch platform under the grid
    R(x, GX - 5, GY - 5, 3 * CW + 2 * GAP + 10, 3 * CH + 2 * GAP + 10, OL);
    vgrad(x, GX - 4, GY - 4, 3 * CW + 2 * GAP + 8, 3 * CH + 2 * GAP + 8, ['#5a3e22', '#4a3020', '#3a2416']);
    for (let yy = GY - 4; yy < GY + 3 * CH + 2 * GAP + 4; yy += 2) { const q = (yy * 13) % 17; R(x, GX - 4 + q * 5, yy, 6 + q, 1, '#2e1c10'); if (q % 3 === 0) R(x, GX + q * 7, yy, 4, 1, '#6a4a2e'); }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const x0 = GX + c * (CW + GAP), y0 = GY + r * (CH + GAP);
      R(x, x0 - 1, y0 - 1, CW + 2, CH + 2, OL); vgrad(x, x0, y0, CW, CH, ['#2e4a22', '#24381a', '#1a2a14']);
      R(x, x0, y0, CW, 1, '#4a6a30'); R(x, x0, y0, 1, CH, '#3e5a28');
      for (let i = 0; i < 14; i++) P(x, x0 + 2 + ((i * 17 + r * 5 + c * 11) % (CW - 4)), y0 + 2 + ((i * 11 + c * 7) % (CH - 4)), i % 3 ? '#3a5a2a' : '#5a7a3a');
      P(x, x0 - 1, y0 - 1, '#3a2416'); P(x, x0 + CW, y0 - 1, '#3a2416'); P(x, x0 - 1, y0 + CH, '#3a2416'); P(x, x0 + CW, y0 + CH, '#3a2416');
      const [cx, cy] = cell(r, c);
      if (GRID[r][c]) nestBack(x, nestP(16, 5, 5), cx, cy + 10);
      else { for (let i = -6; i <= 6; i += 2) { P(x, cx + i, cy, '#5a7a3a'); P(x, cx, cy + i, '#5a7a3a'); } text(x, 'EMPTY', cx, cy + 10, '#5a7a3a', { a: 'c', sh: null, sm: true }); }
    }
    return gridPic;
  }
  function linkBar(g, a, b, icon, t, strong) {
    const [ax, ay] = cell(a[0], a[1]), [bx, by] = cell(b[0], b[1]), hz = ay === by;
    const mx = (ax + bx) / 2, my = (ay + by) / 2 + (hz ? -2 : 0), L = 14;
    const c1 = strong ? '#ffd23a' : icon === 'fire' ? '#f07a2a' : icon === 'leaf' ? '#8ad04a' : icon === 'drop' ? '#5aa8d8' : icon === 'spore' ? '#e05a8a' : '#a8a0b0';
    const c2 = strong ? '#fff0a0' : '#ffffff';
    if (strong) glow(g, mx, my, 16, 12, '#ffd23a', 0.7);
    for (let i = -L / 2; i < L / 2; i++) {
      const px = hz ? mx + i : mx, py = hz ? my : my + i, on = ((i - Math.floor(t * 18)) & 3) === 0;
      if (hz) { P(g, px, py - 2, OL); P(g, px, py + 2, OL); R(g, px, py - 1, 1, 3, on ? c2 : c1); }
      else { P(g, px - 2, py, OL); P(g, px + 2, py, OL); R(g, px - 1, py, 3, 1, on ? c2 : c1); }
    }
    const ic = ICO[icon]; disc(g, mx, my, 5, OL); disc(g, mx, my, 4, strong ? '#5a4210' : '#2a2010'); put(g, ic, mx, my);
  }
  function nestScene(g, t, sel) {
    g.drawImage(gridBG(), 0, 0);
    let s = 0;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const k = GRID[r][c]; if (!k) continue; const [cx, cy] = cell(r, c); drawC(g, k, k === 'cind' ? 10 : 9, cx, cy + 3, t, ++s); nestFront(g, nestP(16, 5, 5), cx, cy + 10); }
    for (const [a, b, ic, st] of LINKS) linkBar(g, a, b, ic, t, st);
    if (sel) { const [cx, cy] = cell(sel[0], sel[1]), x0 = cx - CW / 2 - 2, y0 = cy - CH / 2 - 2, w = CW + 3, h = CH + 3, p = anim(t, 3, 2);
      for (const [qx, qy, dx, dy] of [[x0 - p, y0 - p, 1, 1], [x0 + w + p, y0 - p, -1, 1], [x0 - p, y0 + h + p, 1, -1], [x0 + w + p, y0 + h + p, -1, -1]]) { R(g, Math.min(qx, qx + dx * 5), qy, 6, 1, GOLD); R(g, qx, Math.min(qy, qy + dy * 5), 1, 6, GOLD); } }
  }

  /* ---------- fusion rays ---------- */
  let raysPic = null;
  function rays() {
    if (raysPic) return raysPic; let x; [raysPic, x] = mk(170, 170);
    for (let py = 0; py < 170; py++) for (let px = 0; px < 170; px++) { const dx = px - 85, dy = py - 85, d = Math.hypot(dx, dy); if (d > 84 || d < 6) continue; const a = (Math.atan2(dy, dx) / (Math.PI * 2) + 1) * 14 % 1;
      if (a < 0.42) { const f = 1 - d / 84; if (bay(px, py) < f * 0.9) P(x, px, py, d < 30 ? '#fff0a0' : d < 55 ? '#ffd23a' : '#e8a030'); } }
    return raysPic;
  }
  function stream(g, t, x0, y0, x1, y1, cols, seed, n) { const r = rng(seed); for (let i = 0; i < n; i++) { const ph = (t * 0.7 + r()) % 1, wob = Math.sin(ph * Math.PI) * (r() * 24 - 12); const px = x0 + (x1 - x0) * ph, py = y0 + (y1 - y0) * ph - wob; const c = cols[i % cols.length]; R(g, px, py, ph < 0.8 ? 2 : 1, ph < 0.8 ? 2 : 1, c); P(g, px - (x1 - x0) * 0.03, py, OL); } }

  /* ---------- small UI helpers ---------- */
  function hdrPanel(g, x, y, w, h, title, hot, right) { panel(g, x, y, w, h, hot); R(g, x + 1, y + 1, w - 2, 10, STRIP); text(g, title, x + 4, y + 3, GOLD, { sh: null, fit: w - 8 - (right ? tw(right) + 6 : 0) }); if (right) text(g, right, x + w - 4, y + 3, SOFT, { a: 'r', sh: null }); }
  function falling(g, t, n, seed) { const r = rng(seed); for (let i = 0; i < n; i++) { const x0 = r() * 340, y0 = r() * 200, sp = 10 + r() * 8; const x = ((x0 + t * 9 + Math.sin(t * 1.6 + i) * 6) % 340) - 10, y = ((y0 + t * sp) % 200) - 10; put(g, leafBits[i % 3], x, y); } }

  /* ================= TITLES ================= */
  const title1 = themed((g, t) => {
    g.drawImage(forest('sunset'), 0, 0);
    // birds
    for (let i = 0; i < 3; i++) { const bx = ((t * 12 + i * 40) % 380) - 30, by = 70 + i * 7 + Math.sin(t * 2 + i) * 2, w = anim(t + i * 0.3, 4, 2); P(g, bx, by, OL); P(g, bx - 1, by - 1 + w, OL); P(g, bx - 2, by - 1 + w, OL); P(g, bx + 1, by - 1 + w, OL); P(g, bx + 2, by - 1 + w, OL); }
    const N = nestP(66, 13, 15), nx = 104, ny = 142;
    glow(g, nx, ny - 6, 80, 30, '#ffc070', 0.35);
    nestBack(g, N, nx, ny);
    drawC(g, 'owl', 9, 106, 119, t, 1); drawC(g, 'dew', 8, 52, 133, t, 2); drawC(g, 'spore', 8, 154, 132, t, 3);
    drawC(g, 'toad', 11, 80, 132, t, 4); drawC(g, 'pup', 10, 128, 130, t, 5);
    nestFront(g, N, nx, ny);
    falling(g, t, 12, 41);
    flies(g, t, 6, 7, 20, 100, 280, 50);
    bigText(g, 'NESTWISE', 160, 9, 3, RAMPS.leaf, RAMPS.leafSh);
    text(g, 'WHO THEY SIT NEXT TO IS WHO THEY BECOME', 160, 39, '#ffe0c0', { a: 'c' });
    const bx = 214, bw = 94;
    btn(g, bx, 70, bw, 15, 'PLAY', true, false);
    btn(g, bx, 90, bw, 13, 'CONTINUE', false, false);
    btn(g, bx, 106, bw, 13, 'HOW TO PLAY', false, false);
    btn(g, bx, 122, bw, 13, 'SETTINGS', false, false);
    put(g, ICO.berry, bx + 6, 147); text(g, '37 BERRIES', bx + 12, 144, '#ffb0d0');
    text(g, 'BEST: NEST 9 OF 12', 258, 166, DIM, { a: 'c' });
  });

  const title2 = themed((g, t) => {
    g.drawImage(forest('night'), 0, 0);
    // glowing eyes in the bushes
    const eyes = [[30, 118], [74, 128], [236, 120], [280, 132], [196, 110], [120, 112]];
    eyes.forEach(([ex, ey], i) => { const cl = ((t * 0.9 + i * 0.73) % 3.6) < 0.18; if (cl) { R(g, ex, ey + 1, 2, 1, '#8a7a30'); R(g, ex + 5, ey + 1, 2, 1, '#8a7a30'); } else { R(g, ex, ey, 2, 2, '#ffe060'); R(g, ex + 5, ey, 2, 2, '#ffe060'); P(g, ex, ey, '#fff8c0'); P(g, ex + 5, ey, '#fff8c0'); } });
    flies(g, t, 16, 13, 10, 70, 300, 80);
    // the sleeping pup in a little nest, its flame lighting the grass
    const fl = anim(t, 6, 2);
    glow(g, 160, 124, 46 + fl, 22, '#ffb050', 0.55); glow(g, 160, 124, 26, 12, '#ffe0a0', 0.5);
    const N = nestP(20, 5, 6); nestBack(g, N, 160, 130);
    drawC(g, 'pup', 11, 160, 123, t, 0, { sleep: true });
    nestFront(g, N, 160, 130);
    for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; text(g, 'Z', 176 + ph * 14 + i * 2, 108 - ph * 22, ph < 0.8 ? '#c8d8ff' : '#5a6a8a', { sh: OL }); }
    bigText(g, 'NESTWISE', 160, 30, 3, RAMPS.honey, RAMPS.honeySh);
    text(g, 'RAISE A NEST. GROW A LEGEND.', 160, 60, '#c8e8a8', { a: 'c' });
    btn(g, 42, 150, 74, 13, 'SETTINGS', false, false);
    btn(g, 123, 149, 74, 15, 'PLAY', true, false);
    btn(g, 204, 150, 74, 13, 'HOW TO PLAY', false, false);
    text(g, '4 RUNS - 31 CREATURES MET', 160, 170, DIM, { a: 'c' });
  });

  const title3 = themed((g, t) => {
    g.drawImage(forest('glade'), 0, 0);
    const ox = 246, oy = 84;
    const rp = turned(rays(), t * 0.35, 48); g.drawImage(rp, Math.round(ox - rp.width / 2), Math.round(oy - rp.height / 2));
    glow(g, ox, oy, 30, 26, '#ffe0a0', 0.9);
    for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; ring(g, ox, oy, 12 + ph * 34, ph < 0.5 ? '#fff0a0' : '#c8a040'); }
    putStump(g, 18, 196, 140); putStump(g, 20, 292, 142);
    drawC(g, 'pup', 10, 196, 128, t, 1); drawC(g, 'toad', 10, 292, 129, t, 2);
    stream(g, t, 204, 118, ox - 6, oy + 4, ['#ffb02a', '#ff7a2a', '#fff0a0'], 3, 10);
    stream(g, t + 0.3, 284, 120, ox + 6, oy + 4, ['#8ad04a', '#3a8a2a', '#d8ffb0'], 8, 10);
    const pul = anim(t, 4, 2);
    drawC(g, 'cind', 12, ox, oy + 2, t, 0, { tint: pul ? '#4a2a08' : '#6a3a0a' }); text(g, '?', ox, oy - 4, '#fff0a0', { a: 'c', s: 2 });
    for (let i = 0; i < 5; i++) { const a = t * 1.3 + i * 1.256, rr = 26 + Math.sin(t * 2 + i) * 4; spark(g, ox + Math.cos(a) * rr, oy + Math.sin(a) * rr * 0.75, 1 + ((i + anim(t, 5, 2)) % 2), '#ffd23a'); }
    text(g, '+', 222, 106, '#ffffff'); text(g, '+', 266, 106, '#ffffff');
    bigText(g, 'NESTWISE', 92, 12, 3, RAMPS.honey, RAMPS.honeySh);
    text(g, 'TWO NEIGHBOURS.', 92, 42, '#e0f0c0', { a: 'c' });
    text(g, 'ONE NEW FRIEND.', 92, 51, '#ffd890', { a: 'c' });
    const bx = 42, bw = 100;
    btn(g, bx, 68, bw, 15, 'PLAY', true, false);
    btn(g, bx, 88, bw, 13, 'CONTINUE', false, false);
    btn(g, bx, 104, bw, 13, 'JOURNAL', false, false);
    btn(g, bx, 120, bw, 13, 'SETTINGS', false, false);
    text(g, 'FIRE PUP + MOSS TOAD ...', 246, 160, SOFT, { a: 'c' });
    text(g, 'WHAT GROWS?', 246, 169, GOLD, { a: 'c' });
  });

  /* ================= MENUS ================= */
  const menuStarter = themed((g, t) => {
    g.drawImage(dimmed('glade', 0.4), 0, 0);
    text(g, 'CHOOSE A STARTER', 160, 7, GOLD, { a: 'c', s: 2 });
    const cards = [
      { k: 'toad', ic: 'leaf', tr: 'MOSS', st: [5, 2, 2], note: 'SHIELDS NEIGHBOURS' },
      { k: 'pup', ic: 'fire', tr: 'FIRE', st: [3, 5, 4], note: 'WARMS NEIGHBOURS' },
      { k: 'dew', ic: 'drop', tr: 'DEW', st: [3, 3, 5], note: 'HEALS NEIGHBOURS' },
    ];
    cards.forEach((q, i) => {
      const x = 14 + i * 100, y = 28, w = 92, h = 114, hot = i === 1, lift = hot ? -2 : 0;
      panel(g, x, y + lift, w, h, hot); R(g, x + 1, y + 1 + lift, w - 2, 46, hot ? '#3a3216' : '#2a2412');
      if (hot) glow(g, x + w / 2, y + 36 + lift, 34, 16, '#ffc070', 0.6);
      putStump(g, 22, x + w / 2, y + 42 + lift);
      drawC(g, q.k, 11, x + w / 2, y + 29 + lift + (hot ? bob(t, 7, 2) - 1 : 0), t, i + 3, { still: hot });
      text(g, NAMES[q.k], x + w / 2, y + 58 + lift, hot ? '#ffffff' : CREAM, { a: 'c', sh: null, fit: w - 6 });
      put(g, ICO[q.ic], x + w / 2 - 14, y + 71 + lift); text(g, q.tr, x + w / 2 - 8, y + 68 + lift, SOFT, { sh: null });
      ['HP', 'ATK', 'SPD'].forEach((nm, j) => { const yy = y + 76 + j * 8 + lift; text(g, nm, x + 8, yy, MUTE, { sh: null }); pips(g, x + 32, yy, q.st[j], 5, hot ? GOLD : '#c8a060'); });
      text(g, q.note, x + w / 2, y + 104 + lift, hot ? '#ffd890' : MUTE, { a: 'c', sh: null, sm: true, fit: w - 6 });
      if (hot) { const ay = y - 8 + bob(t, 5, 1); R(g, x + w / 2 - 3, ay, 7, 1, GOLD); R(g, x + w / 2 - 2, ay + 1, 5, 1, GOLD); P(g, x + w / 2, ay + 2, GOLD); }
    });
    btn(g, 14, 150, 60, 13, 'BACK', false, false);
    text(g, 'RUN 5 - 12 NESTS - MILD', 148, 153, DIM, { a: 'c' });
    btn(g, 222, 149, 84, 15, 'START RUN', true, false);
  });

  const menuSettings = themed((g, t) => {
    nestScene(g, t, [1, 0]);
    R(g, 0, 0, 320, 180, 'rgba(8,6,2,0.72)');
    const X = 66, Y = 8, W = 188, Hh = 164;
    panel(g, X, Y, W, Hh, false);
    text(g, 'SETTINGS', 160, Y + 5, GOLD, { a: 'c' });
    ['GAME', 'NEST', 'BATTLE', 'AUDIO'].forEach((nm, i) => { const tx = X + 6 + i * 45, on = i === 1; panel(g, tx, Y + 16, 42, 11, on); text(g, nm, tx + 21, Y + 18, on ? GOLD : MUTE, { a: 'c', sh: null, fit: 38 }); });
    const rows = [['NEIGHBOUR LINKS', 'ALWAYS'], ['TRAIT ICONS', 'ON'], ['FUSE PROMPT', 'ASK FIRST'], ['AUTO-ARRANGE', 'OFF'], ['GRID SNAP', 'SOFT'], ['LINK GLOW', 'PULSE'], ['HUD SIZE', 'NORMAL'], ['SCREEN SHAKE', 'LOW']];
    rows.forEach(([a, b], i) => { const ry = Y + 32 + i * 13, hot = i === 0, rx = X + 6, rw = W - 12;
      panel(g, rx, ry, rw, 12, hot); if (hot) R(g, rx + 1, ry + 1, rw - 2, 10, HOTROW);
      text(g, a + ':', rx + 4, ry + 3, hot ? '#ffffff' : SOFT, { sh: null }); text(g, b, rx + rw - 4, ry + 3, hot ? GOLD : CREAM, { a: 'r', sh: null });
      if (hot) { text(g, '<', rx + rw - 8 - tw(b) - 6, ry + 3, GOLD, { sh: null }); } });
    text(g, 'SHOW TRAIT LINKS BETWEEN NEIGHBOURS', 160, Y + 138, MUTE, { a: 'c', sh: null, sm: true });
    btn(g, X + 6, Y + 147, 50, 13, 'RESET', false, false);
    btn(g, 125, Y + 147, 70, 14, 'BACK', false, false);
  });

  const menuJournal = themed((g, t) => {
    g.drawImage(dimmed('glade', 0.45), 0, 0);
    text(g, 'NEST JOURNAL', 10, 6, GOLD, { s: 2 });
    text(g, 'MET 9 OF 24', 310, 10, SOFT, { a: 'r' });
    // left: the grid of entries
    panel(g, 8, 24, 140, 136, false);
    const list = ['pup', 'toad', 'dew', 'spore', 'owl', 'cind', 'hog', null, 'x:toad', null, 'x:owl', null];
    list.forEach((k, i) => { const c = i % 4, r = (i / 4) | 0, x = 13 + c * 33, y = 29 + r * 42, hot = k === 'cind';
      panel(g, x, y, 31, 38, hot); R(g, x + 1, y + 27, 29, 10, hot ? HOTROW : '#2a2212');
      text(g, String(i + 1).padStart(2, '0'), x + 15, y + 29, hot ? GOLD : MUTE, { a: 'c', sh: null });
      if (!k) { text(g, '?', x + 15, y + 11, OFFC, { a: 'c', sh: null, s: 2 }); return; }
      const sil = k.startsWith('x:'), kk = sil ? k.slice(2) : k;
      drawC(g, kk, kk === 'cind' || kk === 'hog' ? 7 : 7, x + 15, y + 15, t, i, sil ? { tint: '#3a3020', still: true } : { still: !hot });
    });
    // right: the chosen entry
    const X = 154, Y = 24, W = 158;
    hdrPanel(g, X, Y, W, 136, 'NO. 06  CINDERTOAD', true);
    R(g, X + 4, Y + 14, 60, 56, '#1e2a14'); R(g, X + 4, Y + 14, 60, 1, '#3a5a2a');
    glow(g, X + 34, Y + 48, 30, 18, '#ffb050', 0.5);
    putStump(g, 22, X + 34, Y + 60);
    drawC(g, 'cind', 12, X + 34, Y + 46, t, 2);
    put(g, ICO.fire, X + 74, Y + 19); text(g, 'FIRE', X + 80, Y + 16, '#ffb070', { sh: null });
    put(g, ICO.leaf, X + 112, Y + 19); text(g, 'MOSS', X + 118, Y + 16, '#a0e07a', { sh: null });
    text(g, 'A FUSION', X + 70, Y + 27, MUTE, { sh: null });
    [['HP', 6], ['ATK', 5], ['DEF', 4], ['SPD', 2]].forEach(([nm, v], j) => { const yy = Y + 37 + j * 8; text(g, nm, X + 70, yy, SOFT, { sh: null }); pips(g, X + 92, yy, v, 8, GOLD); });
    R(g, X + 4, Y + 74, W - 8, 1, STRIP);
    text(g, 'GROWS FROM', X + 6, Y + 78, GOLD, { sh: null });
    drawC(g, 'pup', 6, X + 20, Y + 96, 0, 0, { still: true }); text(g, '+', X + 34, Y + 92, CREAM, { sh: null });
    drawC(g, 'toad', 6, X + 50, Y + 96, 0, 0, { still: true }); text(g, 'SIDE BY SIDE', X + 66, Y + 92, SOFT, { sh: null, fit: W - 70 });
    text(g, 'SMOULDER: BURNS FOES', X + 6, Y + 108, '#ffb070', { sh: null, fit: W - 12 });
    text(g, 'THAT HIT IT. LIKES DEW.', X + 6, Y + 117, SOFT, { sh: null, fit: W - 12 });
    text(g, 'CAUGHT: NEST 4', X + 6, Y + 126, MUTE, { sh: null });
    btn(g, 8, 165, 60, 13, 'BACK', false, false);
    text(g, 'ALL / FUSIONS / WILD', 160, 168, DIM, { a: 'c', sm: true });
  });

  /* ================= PLAY ================= */
  const playNest = themed((g, t) => {
    nestScene(g, t, [1, 0]);
    // the strong link: a little GROW tag
    const [ax, ay] = cell(1, 0), [bx] = cell(1, 1), mx = (ax + bx) / 2;
    const tg = bob(t, 4, 1), ty = GY + 2 * CH + GAP + GAP / 2 - 5;
    panel(g, mx - 25, ty + tg, 42, 11, true); text(g, 'GROW 2/3', mx - 4, ty + 2 + tg, GOLD, { a: 'c', sh: null, fit: 38 });
    for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1; spark(g, mx + Math.cos(a) * 12, ay - 4 + Math.sin(a) * 8, 1, '#ffd23a'); }
    // top bar
    panel(g, 6, 4, 308, 17, false);
    put(g, ICO.leaf, 14, 12); text(g, 'NEST 4/12', 20, 9, CREAM, { sh: null });
    text(g, 'MOSSY HOLLOW', 160, 9, '#a0e07a', { a: 'c', sh: null });
    put(g, ICO.berry, 236, 12); text(g, '37', 242, 9, '#ffb0d0', { sh: null });
    put(g, ICO.heart, 266, 12); text(g, '7/9', 272, 9, CREAM, { sh: null });
    // right: the picked creature
    const X = 170, Y = 26, W = 144;
    hdrPanel(g, X, Y, W, 124, 'MOSSTOAD', false, 'LV 6');
    R(g, X + 4, Y + 14, 36, 30, '#24381a'); R(g, X + 4, Y + 14, 36, 1, '#4a6a30');
    drawC(g, 'toad', 9, X + 22, Y + 30, t, 3);
    put(g, ICO.leaf, X + 48, Y + 18); text(g, 'MOSS', X + 54, Y + 15, '#a0e07a', { sh: null });
    text(g, 'HP', X + 46, Y + 26, SOFT, { sh: null }); bar(g, X + 60, Y + 26, 54, 6, 34 / 40, '#5ad060', '#1e2a14'); text(g, '34', X + W - 4, Y + 26, CREAM, { a: 'r', sh: null });
    text(g, 'DEF', X + 46, Y + 35, SOFT, { sh: null }); pips(g, X + 66, Y + 35, 4, 6, GOLD); text(g, '+1', X + W - 4, Y + 35, '#5aa8d8', { a: 'r', sh: null });
    R(g, X + 4, Y + 47, W - 8, 1, STRIP);
    text(g, 'NEIGHBOURS', X + 6, Y + 50, GOLD, { sh: null });
    const nb = [['fire', 'EMBERPUP', 'WARMS', '#ffb070'], ['drop', 'DEWBUN', '+1 DEF', '#9ad8ff']];
    nb.forEach(([ic, nm, fx, col], j) => { const yy = Y + 60 + j * 10; put(g, ICO[ic], X + 9, yy + 3); text(g, nm, X + 16, yy, CREAM, { sh: null }); text(g, fx, X + W - 4, yy, col, { a: 'r', sh: null }); });
    R(g, X + 4, Y + 81, W - 8, 1, STRIP);
    text(g, 'GROWS INTO', X + 6, Y + 84, GOLD, { sh: null });
    drawC(g, 'cind', 7, X + 20, Y + 104, t, 0, { tint: '#3a3020', still: true }); text(g, '?', X + 19, Y + 99, '#ffd890', { sh: OL });
    text(g, '1 MORE FIGHT', X + 36, Y + 95, CREAM, { sh: null }); bar(g, X + 36, Y + 105, W - 42, 6, 2 / 3, GOLD, '#2a2010');
    text(g, 'DRAG TO SWAP - LINKS SHARE TRAITS', 86, 164, SOFT, { a: 'c', fit: 160 });
    btn(g, 214, 158, 98, 15, 'FIGHT', true, false);
  });

  let fuseBG = null;
  const playFuse = themed((g, t) => {
    if (!fuseBG) { let x; [fuseBG, x] = mk(320, 180); x.drawImage(gridBG(), 0, 0); x.fillStyle = 'rgba(10,6,0,0.55)'; x.fillRect(0, 0, 320, 180); }
    g.drawImage(fuseBG, 0, 0);
    const ox = 160, oy = 86, cyc = (t + 1.2) % 2.4;
    const rp = turned(rays(), t * 0.5, 48); g.drawImage(rp, Math.round(ox - rp.width / 2), Math.round(oy - rp.height / 2));
    glow(g, ox, oy, 44, 34, '#fff0a0', 0.9);
    for (let i = 0; i < 4; i++) { const ph = (t * 0.8 + i / 4) % 1; ring(g, ox, oy, 14 + ph * 60, ph < 0.4 ? '#ffffff' : ph < 0.7 ? '#ffd23a' : '#a86a1a'); }
    // the two parents fading in from the sides
    const pn = nestP(16, 5, 5);
    nestBack(g, pn, 40, 120); drawC(g, 'pup', 9, 40, 112, t, 1); nestFront(g, pn, 40, 120);
    nestBack(g, pn, 280, 120); drawC(g, 'toad', 9, 280, 113, t, 2); nestFront(g, pn, 280, 120);
    stream(g, t, 52, 106, ox - 14, oy + 6, ['#ffb02a', '#ff7a2a', '#fff0a0'], 4, 12);
    stream(g, t + 0.5, 268, 108, ox + 14, oy + 6, ['#8ad04a', '#3a8a2a', '#d8ffb0'], 9, 12);
    // burst particles
    const r = rng(77); for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, sp = 30 + r() * 40, ph = (t * 0.9 + r()) % 1, d = 14 + ph * sp; const col = ['#fff0a0', '#ffd23a', '#ff9a2a', '#8ad04a'][i % 4]; if (ph < 0.85) R(g, ox + Math.cos(a) * d, oy + Math.sin(a) * d * 0.8, ph < 0.4 ? 2 : 1, ph < 0.4 ? 2 : 1, col); }
    drawC(g, 'cind', 16, ox, oy + 6, t, 7, cyc < 0.06 ? { tint: '#ffffff' } : {});
    for (let i = 0; i < 6; i++) { const a = t * 1.1 + i * 1.047, rr = 36 + Math.sin(t * 3 + i) * 3; spark(g, ox + Math.cos(a) * rr, oy + 4 + Math.sin(a) * rr * 0.6, 1 + ((i + anim(t, 6, 2)) & 1), '#ffd23a'); }
    // juice word
    bigText(g, 'NEW FORM!', 160, 6 + bob(t, 8, 1), 3, RAMPS.honey, RAMPS.honeySh);
    text(g, 'CINDERTOAD', 160, 34, '#ffffff', { a: 'c', s: 2, sh: '#7a4208' });
    // bottom card
    hdrPanel(g, 8, 140, 200, 36, 'EMBERPUP + MOSSTOAD', true);
    put(g, ICO.fire, 16, 158); text(g, 'NEW TRAIT: SMOULDER', 22, 155, '#ffb070', { sh: null, fit: 180 });
    text(g, 'BURNS FOES THAT HIT IT', 22, 165, SOFT, { sh: null, fit: 180 });
    btn(g, 222, 152, 90, 15, 'NICE!', true, false);
    text(g, 'NEST 4/12', 312, 140, MUTE, { a: 'r' });
  });

  let battleBG = null;
  const playBattle = themed((g, t) => {
    if (!battleBG) { let x; [battleBG, x] = mk(320, 180); x.drawImage(forest('day'), 0, 0);
      for (const [px, py, rx, ry] of [[236, 102, 44, 10], [92, 136, 52, 12]]) { ellipse(x, px, py + 2, rx + 1, ry + 1, OL); ellipse(x, px, py + 2, rx, ry, '#5a3e22'); ellipse(x, px, py, rx, ry, '#4a7a30'); ellipse(x, px - 2, py - 1, rx - 4, ry - 3, '#6aa040'); blob(x, px - rx * 0.3, py - 2, rx * 0.5, ry * 0.5, '#a0d060', 0.7); for (let i = 0; i < 12; i++) P(x, px - rx + 6 + ((i * 37) % (rx * 2 - 12)), py - ry + 3 + ((i * 13) % (ry * 2 - 5)), '#36602a'); }
      x.fillStyle = 'rgba(20,40,30,0.12)'; x.fillRect(0, 0, 320, 180); }
    g.drawImage(battleBG, 0, 0);
    const cyc = (t + 0.25) % 1.6, hit = cyc < 0.5;
    // shake only the world: enemy jolts when hit
    const jx = hit ? (anim(t, 20, 2) ? 1 : -1) : 0;
    if (hit) glow(g, 236, 84, 30, 22, '#ffd23a', 0.6);
    drawC(g, 'hog', 14, 238 + jx, 84, t, 3, hit && anim(t, 12, 2) ? { tint: '#ffffff' } : {});
    drawC(g, 'dew', 7, 40, 126, t, 5, { flip: true });
    drawC(g, 'cind', 13, 98, 120, t, 1, { });
    // ember slam: a flame trail and hit sparks
    if (hit) { const r = rng(5); for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, d = 4 + cyc * 60 * (0.5 + r()); R(g, 232 + Math.cos(a) * d, 86 + Math.sin(a) * d * 0.7, 2, 2, ['#fff0a0', '#ffb02a', '#ff5a2a'][i % 3]); } }
    const fy = 60 - Math.min(1, cyc / 1.2) * 16; if (cyc < 1.3) { text(g, '-14', 252, fy, '#ffffff', { s: 2, sh: '#a8281a' }); text(g, 'BURN!', 214, fy + 4, '#ffb02a'); }
    // enemy panel (top left)
    hdrPanel(g, 8, 8, 124, 30, 'BRAMBLEHOG', false, 'LV 7');
    text(g, 'HP', 12, 22, SOFT, { sh: null }); bar(g, 26, 22, 102, 6, 23 / 60, '#e0503a', '#2a1a10');
    put(g, ICO.thorn, 15, 33); put(g, ICO.fire, 24, 33); text(g, 'BURNING', 30, 30, '#ffb070', { sh: null, sm: true });
    // player panel
    hdrPanel(g, 188, 103, 124, 39, 'CINDERTOAD', true, 'LV 6');
    text(g, 'HP', 192, 116, SOFT, { sh: null }); bar(g, 206, 116, 80, 6, 42 / 58, '#5ad060', '#1e2a14'); text(g, '42', 308, 116, CREAM, { a: 'r', sh: null });
    text(g, 'XP', 192, 125, MUTE, { sh: null }); bar(g, 206, 126, 102, 4, 0.55, '#5aa8d8', '#1e2a2a');
    put(g, ICO.fire, 196, 136); put(g, ICO.leaf, 205, 136); text(g, '+2 FROM NEST', 212, 133, '#ffd890', { sh: null, sm: true });
    // action menu
    panel(g, 4, 145, 312, 32, false);
    text(g, 'CINDERTOAD - YOUR MOVE', 10, 150, CREAM, { sh: null, fit: 150 });
    text(g, 'DEWBUN IS NEXT IN LINE', 10, 160, MUTE, { sh: null, sm: true });
    text(g, 'TURN 3', 10, 168, MUTE, { sh: null, sm: true });
    const acts = ['SLAM', 'TRAITS', 'SWAP', 'RUN'];
    acts.forEach((a, i) => { const bx = 166 + (i % 2) * 74, by = 148 + ((i / 2) | 0) * 14; btn(g, bx, by, 70, 12, a, false, i === 0); });
    const ax = 160 + bob(t, 8, 1); R(g, ax, 151, 1, 5, GOLD); R(g, ax + 1, 152, 1, 3, GOLD); P(g, ax + 2, 153, GOLD);
  });

  ART[ID] = { shots: [
    { kind: 'title', label: 'Title - Sunset Nest', draw: title1 },
    { kind: 'title', label: 'Title - Night Watch', draw: title2 },
    { kind: 'title', label: 'Title - Fusion Glow', draw: title3 },
    { kind: 'menu', label: 'Pick a Starter', draw: menuStarter },
    { kind: 'menu', label: 'Settings - Nest Tab', draw: menuSettings },
    { kind: 'menu', label: 'Nest Journal', draw: menuJournal },
    { kind: 'play', label: 'Nest Grid - Neighbour Links', draw: playNest },
    { kind: 'play', label: 'Fusion - Pup + Toad', draw: playFuse },
    { kind: 'play', label: 'Battle - Ember Slam', draw: playBattle },
  ] };
})();
