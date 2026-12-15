(() => {
  const ID = 'm1-05';
  const W = 320, H = 180;

  /* ---------- palette ---------- */
  const BW = ['#0b0712', '#171022', '#201830', '#2c2340'];            // back wall: mortar, dark, main, light
  const FG = ['#120c1c', '#3a3052', '#554a74', '#7a70a0', '#a69cd0']; // fg stone: mortar, dark, main, light, cap
  const ST = ['#080a12', '#1c2236', '#2a3250', '#414c74', '#6a78a8']; // storm stone
  const WOOD = ['#6a3418', '#a0582a', '#d88a4a'];
  const RED = ['#7a1022', '#c82a40', '#ff7a8a'];
  const GLD = ['#9a6a10', '#ffd23a', '#fff0a0'];
  const TRAP = ['#5a0e0e', '#b82a1a', '#ff7a4a'];
  const METR = [MET[0], MET[1], MET[2]];
  const FIRE = ['#c8301a', '#ff8a2a', '#ffe07a'];
  const SKIN = ['#9a92b8', '#e8e4f8', '#ffffff'];
  const LIMB = '#f4f0ff', LIMB2 = '#b0a8c8';
  const TXT = '#fff4e0', BTX = '#f0dcc0', SOFT = '#c0a0a8', TAG = '#ffd8a0', OKC = '#7aff9a';
  const NAMES = ['ROOK', 'BEA', 'MOSS', 'VIO', 'EMBER', 'PIP', 'SOL', 'TIDE'];
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  /* ---------- small drawing helpers ---------- */
  function ln(g, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1; let e = dx + dy; g.fillStyle = c;
    for (let n = 0; n < 999; n++) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  // limbs: all outlines first, then the colour (joints stay clean)
  function limbs(g, segs, col) {
    for (const [a, b] of segs) for (const [dx, dy] of DIRS) ln(g, a[0] + dx, a[1] + dy, b[0] + dx, b[1] + dy, OL);
    for (const [a, b] of segs) ln(g, a[0], a[1], b[0], b[1], col);
  }
  function inside(pts, X, Y) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins; }
    return ins;
  }
  // a shaded, outlined shape: light rim top-left, dark rim bottom-right, main inside, 1 px OL outline
  function sh3(g, pts, r, noOL) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    for (let py = Math.floor(y0) - 1; py <= Math.ceil(y1) + 1; py++) for (let px = Math.floor(x0) - 1; px <= Math.ceil(x1) + 1; px++) {
      const X = px + 0.5, Y = py + 0.5; let col;
      if (inside(pts, X, Y)) {
        if (!inside(pts, X - 1, Y) || !inside(pts, X, Y - 1)) col = r[2];
        else if (!inside(pts, X + 1, Y) || !inside(pts, X, Y + 1)) col = r[0];
        else col = r[1];
      } else if (!noOL && (inside(pts, X + 1, Y) || inside(pts, X - 1, Y) || inside(pts, X, Y + 1) || inside(pts, X, Y - 1))) col = OL;
      else continue;
      g.fillStyle = col; g.fillRect(px, py, 1, 1);
    }
  }
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function bricks(g, x0, y0, w, h, rp, seed, bw, bh) {
    const r = rng(seed); R(g, x0, y0, w, h, rp[0]);
    for (let j = 0; j * bh < h; j++) {
      const off = (j & 1) ? bw >> 1 : 0, by = y0 + j * bh, bh1 = Math.min(bh - 1, y0 + h - by);
      for (let i = 0; i * bw - off < w; i++) {
        const bx = x0 + i * bw - off, sx = Math.max(bx, x0), ex = Math.min(bx + bw - 1, x0 + w); if (ex <= sx) continue;
        const v = r(), main = v < 0.2 ? rp[1] : rp[2];
        R(g, sx, by, ex - sx, bh1, main); R(g, sx, by, ex - sx, 1, rp[3]); if (sx === bx) R(g, sx, by, 1, bh1, rp[3]);
        R(g, sx, by + bh1 - 1, ex - sx, 1, rp[1]);
        if (r() < 0.6) P(g, sx + 1 + Math.floor(r() * Math.max(1, ex - sx - 2)), by + 1 + Math.floor(r() * Math.max(1, bh1 - 2)), rp[1]);
        if (r() < 0.25) P(g, sx + 1 + Math.floor(r() * Math.max(1, ex - sx - 2)), by + 1 + Math.floor(r() * Math.max(1, bh1 - 2)), rp[3]);
      }
    }
  }
  // a foreground stone ledge: outline, bricks, a bright capstone row
  function ledge(g, x, y, w, h, seed, rp) {
    rp = rp || FG; R(g, x - 1, y - 1, w + 2, h + 2, OL); bricks(g, x, y, w, h, rp, seed, 16, 8);
    R(g, x, y, w, 1, rp[4]); R(g, x, y + 1, w, 1, rp[3]);
    for (let i = x; i < x + w; i += 2) P(g, i, y + 2, rp[2]);
  }
  function darken(g, x, y, w, h, f0, f1, col) { // dithered vertical fade from f0 to f1
    g.fillStyle = col || '#05030a';
    for (let j = 0; j < h; j++) { const f = f0 + (f1 - f0) * j / Math.max(1, h - 1); for (let i = 0; i < w; i++) if (bay(x + i, y + j) < f) g.fillRect(x + i, y + j, 1, 1); }
  }
  function btn(g, x, y, w, h, label, main, hot) {
    if (main) { drawBtn(g, { x, y, w, h, label, main: true }, hot); return; }
    panel(g, x, y, w, h, hot); text(g, label, x + w / 2, y + Math.floor((h - 7) / 2), hot ? '#ffffff' : BTX, { a: 'c', fit: w - 4 });
  }
  const dim = (g, a) => { g.fillStyle = 'rgba(6,2,10,' + a + ')'; g.fillRect(0, 0, W, H); };

  /* ---------- the caped stick figure (cached per colour, pose and cape frame) ---------- */
  const FW = 38, FH = 36, FX = 21, FY = 30;
  const POSES = {
    idle: { H: [0, -16], N: [0, -12], B: [0, -6], kb: [-1, -3], fb: [-2, 0], kf: [1, -3], ff: [2, 0], eb: [-2, -9], hb: [-3, -6], ef: [2, -9], hf: [3, -6], cape: 'hang' },
    run0: { H: [1, -16], N: [1, -12], B: [0, -6], kb: [-2, -3], fb: [-5, -1], kf: [3, -4], ff: [3, 0], eb: [-1, -9], hb: [-3, -7], ef: [3, -10], hf: [6, -12], cape: 'stream' },
    run1: { H: [1, -16], N: [1, -12], B: [0, -6], kb: [2, -3], fb: [1, 0], kf: [-1, -3], ff: [-4, -2], eb: [-2, -10], hb: [-4, -12], ef: [2, -9], hf: [5, -7], cape: 'stream' },
    jump: { H: [0, -17], N: [0, -13], B: [0, -7], kb: [-3, -5], fb: [-5, -2], kf: [3, -6], ff: [2, -2], eb: [-3, -15], hb: [-4, -18], ef: [3, -15], hf: [5, -18], cape: 'stream' },
    shove: { H: [4, -15], N: [3, -11], B: [-1, -6], kb: [-3, -3], fb: [-6, 0], kf: [2, -3], ff: [3, 0], eb: [6, -12], hb: [9, -12], ef: [6, -10], hf: [9, -10], cape: 'stream' },
    fall: { H: [-3, -15], N: [-2, -11], B: [0, -6], kb: [2, -4], fb: [5, -2], kf: [-1, -3], ff: [0, 0], eb: [-5, -14], hb: [-6, -18], ef: [1, -14], hf: [3, -17], cape: 'up' },
    sit: { H: [0, -15], N: [0, -11], B: [0, -5], kb: [4, -5], fb: [5, 0], kf: [4, -4], ff: [4, 0], eb: [2, -8], hb: [5, -7], ef: [2, -8], hf: [5, -7], cape: 'hang' },
    situp: { H: [0, -15], N: [0, -11], B: [0, -5], kb: [4, -5], fb: [5, 0], kf: [4, -4], ff: [4, 0], eb: [-3, -14], hb: [-4, -18], ef: [3, -14], hf: [4, -18], cape: 'hang' },
    cheer: { H: [0, -16], N: [0, -12], B: [0, -6], kb: [-1, -3], fb: [-3, 0], kf: [1, -3], ff: [3, 0], eb: [-3, -15], hb: [-4, -19], ef: [3, -15], hf: [4, -19], cape: 'hang' },
  };
  const CAPE = {
    hang: (w) => [[2, -1], [-1, -2], [-4, 3], [-6 + w, 9], [-5, 11], [-1, 10 + (w > 0 ? 1 : 0)], [1, 8], [1, 2]],
    stream: (w) => [[1, -1], [-2, -2], [-7, -2 + w], [-13, -w], [-15, 3 + w], [-11, 6], [-6, 7 + w], [-1, 6], [1, 3]],
    up: (w) => [[1, 0], [-1, -2], [-3, -8 + w], [-7, -11], [-9, -7 - w], [-6, -2], [-2, 3]],
  };
  function buildFig(ci, pose, f) {
    const p = POSES[pose], [c, g] = mk(FW, FH), o = (q) => [FX + q[0], FY + q[1]], N = o(p.N), B = o(p.B), Hd = o(p.H), T = TEAMS[ci];
    limbs(g, [[N, o(p.eb)], [o(p.eb), o(p.hb)], [B, o(p.kb)], [o(p.kb), o(p.fb)]], LIMB2);
    const w = [0, 1, -1][f], pts = CAPE[p.cape](w).map(([x, y]) => [N[0] + x, N[1] + y]);
    sh3(g, pts, T);
    ln(g, pts[2][0], pts[2][1] + 2, pts[4][0] + 2, pts[4][1] - 1, T[0]); // a fold
    limbs(g, [[N, B], [B, o(p.kf)], [o(p.kf), o(p.ff)], [N, o(p.ef)], [o(p.ef), o(p.hf)]], LIMB);
    orb(g, Hd[0], Hd[1], 3, SKIN); P(g, Hd[0] + 2, Hd[1], OL);
    return c;
  }
  const FIG = {}, FIGL = {};
  const CROWN = () => sprite(['L.L.L', 'YRYBY', 'YYYYY', 'DDDDD'], { L: '#fff0a0', Y: GOLD, R: '#ff4a5a', B: '#3aa8ff', D: '#c89a1a' });
  function fig(g, x, y, ci, pose, f, left, crown) {
    const c = (left ? FIGL : FIG)[ci + pose + (f % 3)]; x = Math.round(x); y = Math.round(y);
    g.drawImage(c, left ? x - (FW - FX) : x - FX, y - FY);
    if (crown) { const h = POSES[pose].H; put(g, CROWN(), x + (left ? -h[0] : h[0]), y + h[1] - 6); }
  }
  const runP = (t, ph) => (anim(t + ph, 9, 2) ? 'run1' : 'run0');
  const capeF = (t, ph) => anim(t + ph, 11, 3);

  /* ---------- props (all cached) ---------- */
  let K = null;
  function init() {
    if (K) return; K = {};
    for (let ci = 0; ci < 8; ci++) for (const pose in POSES) for (let f = 0; f < 3; f++) { const c = buildFig(ci, pose, f); FIG[ci + pose + f] = c; FIGL[ci + pose + f] = flip(c); }
    // window
    { const [c, g] = mk(22, 36), [ic, ix] = mk(22, 36);
      disc(g, 11, 11, 10, OL); R(g, 1, 11, 20, 22, OL); disc(g, 11, 11, 9, FG[2]); R(g, 2, 11, 18, 21, FG[2]); disc(g, 10, 10, 8, FG[3]); R(g, 3, 11, 2, 20, FG[3]);
      disc(ix, 11, 11, 7, '#fff'); R(ix, 4, 11, 14, 19, '#fff'); ix.globalCompositeOperation = 'source-in'; vgrad(ix, 0, 0, 22, 36, ['#0a0c28', '#1a2458', '#3a4890']);
      ix.globalCompositeOperation = 'source-over'; P(ix, 7, 8, '#ffffff'); P(ix, 15, 14, '#c8d0ff'); P(ix, 8, 24, '#8a92c8'); disc(ix, 14, 9, 2, '#f0f0d8'); P(ix, 13, 8, '#ffffff');
      g.drawImage(ic, 0, 0); R(g, 10, 4, 2, 26, FG[1]); R(g, 4, 18, 14, 1, FG[1]);
      R(g, -1, 31, 24, 5, OL); R(g, 0, 32, 22, 3, FG[3]); R(g, 0, 32, 22, 1, FG[4]); K.win = c; }
    // banners
    K.ban = [];
    for (let ci = 0; ci < 8; ci++) { const [c, g] = mk(18, 44); const T = TEAMS[ci];
      sh3(g, [[3, 4], [14, 4], [14, 38], [8.5, 31], [3, 38]], T); R(g, 5, 6, 1, 26, T[2]);
      R(g, 6, 13, 6, 3, GOLD); P(g, 6, 12, GOLD); P(g, 8, 11, GOLD); P(g, 9, 11, GOLD); P(g, 11, 12, GOLD); R(g, 6, 16, 6, 1, '#c89a1a');
      R(g, 0, 1, 18, 4, OL); R(g, 1, 2, 16, 2, GLD[0]); R(g, 1, 2, 16, 1, GLD[1]); P(g, 1, 2, GLD[2]); K.ban[ci] = c; }
    // torch: bracket and 3 flame frames
    { const [c, g] = mk(9, 12); sh3(g, [[2, 3], [7, 3], [6, 7], [3, 7]], METR); sh3(g, rect(3.5, 7, 2, 4), [WOOD[0], WOOD[1], WOOD[2]]); K.torch = c; }
    K.flame = [0, 1, 2].map((f) => { const [c, g] = mk(11, 13); const w = [0, 1, -1][f];
      sh3(g, [[5.5 + w, 0], [9, 7], [8, 11], [3, 11], [2, 7]], FIRE); R(g, 4, 7, 3, 3, '#ffe07a'); P(g, 5, 8, '#ffffff'); return c; });
    // spikes
    K.spikes = (n) => { K['sp' + n] = K['sp' + n] || (() => { const [c, g] = mk(n * 6 + 4, 13);
      for (let i = 0; i < n; i++) { sh3(g, [[i * 6 + 1, 9], [i * 6 + 4, 1], [i * 6 + 7, 9]], METR); P(g, i * 6 + 4, 2, '#ff4a3a'); P(g, i * 6 + 4, 3, TRAP[1]); }
      sh3(g, rect(1, 8, n * 6 + 1, 3), TRAP); return c; })(); return K['sp' + n]; };
    // trap door: closed / open
    K.door = [0, 1].map((open) => { const [c, g] = mk(30, 18);
      if (!open) { sh3(g, rect(1, 1, 27, 5), WOOD); for (let x = 7; x < 28; x += 6) R(g, x, 2, 1, 3, WOOD[0]); for (let x = 2; x < 28; x += 4) { R(g, x, 6, 2, 1, TRAP[1]); } P(g, 3, 3, MET[2]); P(g, 25, 3, MET[2]); }
      else { R(g, 3, 1, 23, 14, '#05030a'); for (let y = 1; y < 15; y++) for (let x = 3; x < 26; x++) if (bay(x, y) < 0.3 * (1 - y / 15)) P(g, x, y, '#2a1a30'); sh3(g, rect(1, 1, 4, 14), WOOD); sh3(g, rect(24, 1, 4, 14), WOOD); R(g, 2, 2, 1, 12, TRAP[1]); R(g, 26, 2, 1, 12, TRAP[1]); P(g, 3, 2, MET[2]); P(g, 26, 2, MET[2]); }
      return c; });
    // barrel + turned frames
    { const [c, g] = mk(16, 18); sh3(g, [[4, 1], [11, 1], [14, 4], [14, 13], [11, 16], [4, 16], [1, 13], [1, 4]], WOOD);
      R(g, 6, 2, 1, 14, WOOD[0]); R(g, 9, 2, 1, 14, WOOD[0]); for (const y of [4, 12]) { R(g, 1, y, 14, 2, MET[0]); R(g, 1, y, 14, 1, MET[2]); }
      P(g, 4, 3, '#ffe0b0'); K.barrel = c; for (let k = 0; k < 8; k++) turned(c, k / 8 * Math.PI * 2, 8); }
    // swinging axe: 17 angle frames, pivot at (70, 3)
    K.axe = [];
    for (let k = 0; k <= 16; k++) { const a = -0.75 + k / 16 * 1.5, [c, g] = mk(140, 92), L = 44, q = (pts) => lp(70, 3, a, pts);
      for (let s = 2; s < L; s += 3) { const [[x, y]] = q([[0, s]]); R(g, x - 1, y - 1, 3, 3, OL); P(g, x, y, (s / 3 & 1) ? MET[2] : MET[1]); }
      sh3(g, q(rect(-1.5, L, 3, 24)), WOOD);
      sh3(g, q([[-1, L + 12], [-9, L + 8], [-13, L + 17], [-9, L + 27], [-1, L + 22]]), METR);
      sh3(g, q([[1, L + 12], [9, L + 8], [13, L + 17], [9, L + 27], [1, L + 22]]), METR);
      for (const [x, y] of q([[-10, L + 16], [10, L + 18], [-9, L + 20]])) P(g, x, y, '#c82a2a');
      sh3(g, q(rect(-2.5, L - 1, 5, 3)), GLD);
      R(g, 66, 0, 9, 4, OL); R(g, 67, 1, 7, 2, MET[1]); R(g, 67, 1, 7, 1, MET[2]);
      K.axe[k] = c; }
    // throne
    { const [c, g] = mk(50, 66);
      sh3(g, [[8, 62], [8, 18], [12, 10], [18, 6], [24, 0], [30, 6], [36, 10], [40, 18], [40, 62]], GLD);
      sh3(g, [[12, 44], [12, 20], [16, 14], [24, 8], [32, 14], [36, 20], [36, 44]], RED);
      for (let y = 18; y < 43; y += 4) for (let x = 15 + ((y / 4) & 1) * 2; x < 34; x += 4) if (inside([[12, 44], [12, 20], [16, 14], [24, 8], [32, 14], [36, 20], [36, 44]], x + 0.5, y + 0.5)) P(g, x, y, '#e04a5a');
      orb(g, 24, 4, 2, ['#8a0a1a', '#ff3a4a', '#ffc0c8']);
      sh3(g, rect(5, 44, 38, 6), RED); sh3(g, rect(3, 50, 42, 6), GLD);
      sh3(g, rect(1, 36, 9, 14), GLD); sh3(g, rect(38, 36, 9, 14), GLD); orb(g, 5, 35, 2, GLD); orb(g, 43, 35, 2, GLD);
      sh3(g, rect(5, 56, 5, 8), GLD); sh3(g, rect(38, 56, 5, 8), GLD); K.throne = c; }
    // burst rays (2 frames)
    K.burst = [0, 1].map((f) => { const [c, g] = mk(180, 180);
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + f * Math.PI / 16; poly(g, [[90, 90], [90 + Math.cos(a - 0.08) * 92, 90 + Math.sin(a - 0.08) * 92], [90 + Math.cos(a + 0.08) * 92, 90 + Math.sin(a + 0.08) * 92]], i & 1 ? '#ffd23a' : '#ffb04a'); }
      for (let y = 0; y < 180; y++) for (let x = 0; x < 180; x++) { const d = Math.hypot(x - 90, y - 90) / 90; if (bay(x, y) > (1 - d) * 1.3) g.clearRect(x, y, 1, 1); }
      return c; });
    // flags (3 frames per colour)
    K.flag = (ci, f) => { const k = 'fl' + ci + f; if (!K[k]) { const [c, g] = mk(18, 12); const w = [0, 1, -1][f];
      sh3(g, [[1, 1], [7, 2 + w], [15, 1 - w], [11, 4.5], [15, 8 - w], [7, 8 + w], [1, 8]], TEAMS[ci]); K[k] = c; } return K[k]; };
    for (const ci of [0, 1, 4, 6]) for (let f = 0; f < 3; f++) K.flag(ci, f);
    // lightning bolt
    { const [c, g] = mk(70, 120), r = rng(31); let x = 40, y = 0; const pts = [[x, y]];
      while (y < 116) { x += (r() - 0.5) * 18; y += 6 + r() * 8; pts.push([x, Math.min(y, 118)]); }
      for (let i = 1; i < pts.length; i++) { for (const [dx, dy] of [[1, 0], [-1, 0], [2, 0], [-2, 0]]) ln(g, pts[i - 1][0] + dx, pts[i - 1][1] + dy, pts[i][0] + dx, pts[i][1] + dy, '#5a78c8'); }
      for (let i = 1; i < pts.length; i++) { ln(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], '#ffffff'); ln(g, pts[i - 1][0] + 1, pts[i - 1][1], pts[i][0] + 1, pts[i][1], '#d0e0ff'); }
      K.bolt = c; }
    // impact star
    { const [c, g] = mk(17, 17), pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, rr = i & 1 ? 3 : 7.5; pts.push([8.5 + Math.cos(a) * rr, 8.5 + Math.sin(a) * rr]); }
      sh3(g, pts, ['#ffb04a', '#fff0a0', '#ffffff']); K.star = c; }
    // ui icons
    K.chip = (ci) => sprite(['LMM', 'MMD', 'MDD'], { L: TEAMS[ci][2], M: TEAMS[ci][1], D: TEAMS[ci][0] });
    K.crownS = sprite(['Y.Y.Y', 'YYYYY', 'DDDDD'], { Y: GOLD, D: '#c89a1a' });
    K.crownOff = sprite(['Y.Y.Y', 'YYYYY', 'DDDDD'], { Y: '#4a3a4a', D: '#3a2a3a' });
    K.pad = sprite(['.GGGGG.', 'GWGGGRG', 'WWWGRGB', 'GWGGGYG', 'GG...GG'], { G: '#8a8aa0', W: '#e8e8f8', R: '#ff4a5a', B: '#3aa8ff', Y: '#e8e03a' });
    K.keys = sprite(['KKKKKKKKK', 'KWKWKWKWK', 'KKKKKKKKK', 'KKWWWWWKK'], { K: '#6a6a80', W: '#e8e8f8' });
  }

  /* ---------- backdrops ---------- */
  function torchAt(g, x, y) { blob(g, x + 4, y, 26, 22, '#2a1626', 1.2); blob(g, x + 4, y, 14, 12, '#43242a', 1.1); g.drawImage(K.torch, x, y); }
  const TORCH_L = [[108, 56], [212, 62], [58, 112], [264, 112]];
  function levelBg() {
    if (K.level) return K.level; const [c, g] = mk(W, H);
    bricks(g, 0, 0, W, H, BW, 11, 16, 8);
    darken(g, 0, 0, W, 40, 0.75, 0, '#06040c');
    g.drawImage(K.win, 30, 34); g.drawImage(K.win, 262, 42);
    for (const [cx, ex] of [[40, 70], [272, 300]]) for (let y = 70; y < 140; y++) for (let x = cx + (y - 70) * 0.35; x < ex + (y - 70) * 0.35; x++) if (bay(x | 0, y) < 0.22 * (1 - (y - 70) / 70)) P(g, x, y, '#3a3a64');
    g.drawImage(K.ban[1], 122, 8); g.drawImage(K.ban[4], 182, 8);
    for (const [x, y] of TORCH_L) torchAt(g, x, y);
    ledge(g, 0, 0, W, 8, 3); darken(g, 0, 8, W, 4, 0.6, 0.1, OL);
    // pit with spikes
    vgrad(g, 132, 140, 56, 40, ['#0e0818', '#05030a']);
    g.drawImage(K.spikes(9), 131, 166);
    ledge(g, 0, 140, 132, 40, 5); ledge(g, 188, 140, 132, 40, 6);
    ledge(g, 0, 88, 100, 8, 7); ledge(g, 218, 96, 102, 8, 8);
    for (const x of [16, 70]) sh3(g, [[x, 96], [x + 10, 96], [x + 5, 104]], FG.slice(1, 4));
    for (const x of [236, 292]) sh3(g, [[x, 104], [x + 10, 104], [x + 5, 112]], FG.slice(1, 4));
    // chains hanging from the ceiling
    for (const x of [60, 254]) for (let y = 9; y < 30; y += 2) P(g, x, y, (y & 2) ? MET[1] : MET[0]);
    return (K.level = c);
  }
  function hallBg(tx, mode) {
    const key = 'hall' + tx + mode; if (K[key]) return K[key]; const [c, g] = mk(W, H);
    bricks(g, 0, 0, W, H, BW, 21, 16, 8);
    darken(g, 0, 0, W, 50, 0.8, 0, '#06040c');
    const cols = [20, 92, 228, 300].filter((x) => mode === 'plain' || (Math.abs(x - tx) > 40 && !(mode === 'throne' && x < 110)));
    // tall windows with moonbeams
    for (const wx of [mode === 'throne' ? -99 : 52, 260, mode === 'plain' ? 156 : -99]) if (wx > 0) {
      g.drawImage(K.win, wx - 11, 26);
      for (let y = 60; y < 150; y++) for (let x = wx - 8 + (y - 60) * 0.4; x < wx + 8 + (y - 60) * 0.4; x++) if (bay(x | 0, y) < 0.25 * (1 - (y - 60) / 90)) P(g, x, y, '#34345e');
    }
    for (const x of cols) { R(g, x - 8, 0, 16, 150, OL); bricks(g, x - 7, 0, 14, 150, FG, x, 14, 6); R(g, x - 7, 0, 2, 150, FG[3]); R(g, x + 5, 0, 2, 150, FG[1]); sh3(g, rect(x - 9, 18, 18, 4), FG.slice(1, 4)); sh3(g, rect(x - 9, 142, 18, 6), FG.slice(1, 4)); }
    if (mode === 'plain') { g.drawImage(K.ban[3], 66, 6); g.drawImage(K.ban[1], 236, 6); } else if (mode === 'throne') { g.drawImage(K.ban[3], tx - 52, 6); g.drawImage(K.ban[1], Math.min(tx + 46, 280), 6); }
    if (mode === 'plain') { g.drawImage(K.ban[2], 120, 6); g.drawImage(K.ban[0], 180, 6); }
    // floor: checked tiles
    R(g, 0, 149, W, 1, OL);
    for (let y = 150; y < H; y += 6) for (let x = ((y / 6) & 1) * 8; x < W; x += 16) { R(g, x, y, 8, 6, FG[2]); R(g, x + 8, y, 8, 6, FG[1]); R(g, x, y, 8, 1, FG[3]); }
    R(g, 0, 150, W, 1, FG[4]); darken(g, 0, 160, W, 20, 0, 0.6, OL);
    if (mode !== 'plain') {
      blob(g, tx, 96, 56, 50, '#2e1a2c', 1.2); blob(g, tx, 96, 34, 34, '#4a2a2c', 1.1);
      for (const [i, w] of [[0, 92], [1, 72], [2, 52]]) { const y = 144 - i * 6; R(g, tx - w / 2 - 1, y - 1, w + 2, 8 + i * 0, OL); bricks(g, tx - w / 2, y, w, 6 + (i === 0 ? 1 : 0), FG, 40 + i, 12, 6); R(g, tx - w / 2, y, w, 1, GLD[1]); R(g, tx - w / 2 + 6, y + 1, w - 12, 2, RED[1]); R(g, tx - w / 2 + 6, y + 1, w - 12, 1, RED[2]); }
      torchAt(g, tx - 44, 92); torchAt(g, tx + 36, 92);
      if (mode === 'throne') g.drawImage(K.throne, tx - 25, 132 - 64);
      // red carpet runner on the floor leading to the steps
      R(g, 0, 150, tx - 46, 3, RED[1]); R(g, 0, 150, tx - 46, 1, RED[2]); for (let x = 0; x < tx - 46; x += 4) P(g, x, 152, GOLD);
    } else {
      for (const [x, y] of [[100, 92], [212, 92]]) torchAt(g, x, y);
    }
    return (K[key] = c);
  }
  function sunsetBg() {
    if (K.sunset) return K.sunset; const [c, g] = mk(W, H);
    vgrad(g, 0, 0, W, 130, ['#1e1038', '#3e1848', '#7a2648', '#c8483a', '#ff9238', '#ffc860']);
    blob(g, 176, 100, 60, 40, '#ffb04a', 1); disc(g, 176, 100, 18, '#ffd27a'); disc(g, 175, 99, 15, '#fff0b0');
    for (const y of [104, 108, 112]) R(g, 156, y, 40, 1, '#ffb04a');
    for (const [x, y, w] of [[40, 60, 50], [250, 40, 40], [120, 76, 36], [300, 82, 30]]) { blob(g, x, y, w, 6, '#5a1c46', 1.4); blob(g, x - 4, y - 2, w * 0.7, 3, '#b8404a', 1); }
    const hf = (x) => 116 + Math.sin(x * 0.03) * 5 + Math.sin(x * 0.011 + 1) * 7;
    for (let x = 0; x < W; x++) { const y = Math.round(hf(x)); R(g, x, y, 1, H - y, '#3a1636'); P(g, x, y, '#7a2c44'); }
    const hy = (x) => (x < 40 ? 180 : x < 200 ? 180 - (x - 40) * 0.525 : 96);
    for (let x = 0; x < W; x++) { const y = Math.round(hy(x)); R(g, x, y, 1, H - y, '#200c24'); P(g, x, y, '#c85a3a'); P(g, x, y + 1, '#6a2a34'); if (bay(x, y + 2) < 0.5) P(g, x, y + 2, '#4a1e30'); }
    for (let x = 40; x < W; x++) { const y0 = Math.round(hy(x)); for (let d = 3; d < 12; d++) if (bay(x, y0 + d) < (1 - d / 12) * 0.55) P(g, x, y0 + d, '#3a1630'); }
    const r = rng(5);
    for (let i = 0; i < 14; i++) { const x = 30 + r() * 290, y0 = Math.round(hy(x)), yy = y0 + 10 + r() * 50; if (yy > 176) continue; const s2 = 2 + r() * 4; sh3(g, [[x, yy], [x + s2, yy - s2 * 0.8], [x + s2 * 2.2, yy - s2 * 0.3], [x + s2 * 2, yy + 1]], ['#1a0a1c', '#2e1430', '#5a2a3a']); }
    for (let i = 0; i < 40; i++) { const x = 40 + r() * 280, y = Math.round(hy(x)); P(g, x, y - 1, '#2a1028'); P(g, x + 1, y - 2, '#2a1028'); P(g, x + 2, y - 1, '#2a1028'); }
    for (const x of [112, 172]) { const y = Math.round(hy(x)); blob(g, x, y - 12, 14, 10, '#4a2030', 1); R(g, x - 1, y - 11, 3, 12, OL); R(g, x, y - 10, 1, 11, WOOD[0]); R(g, x - 2, y - 12, 5, 2, MET[0]); }
    // the castle on the hill, backlit
    const S = '#1a0a1e', RIM = '#ff9a5a';
    const part = (x, y, w, h) => { R(g, x, y, w, h, S); for (let yy = y + 4, k = 0; yy < y + h; yy += 5, k++) { for (let xx = x + 2; xx < x + w; xx += 2) P(g, xx, yy, '#261030'); for (let xx = x + 3 + (k & 1) * 4; xx < x + w; xx += 8) R(g, xx, yy - 4, 1, 4, '#221028'); }
      R(g, x, y, 1, h, RIM); R(g, x, y, w, 1, RIM); for (let i = x; i < x + w; i += 4) { R(g, i, y - 3, 2, 3, S); P(g, i, y - 3, RIM); } };
    part(222, 62, 76, 34); part(212, 40, 18, 56); part(288, 46, 18, 50); part(250, 24, 22, 72);
    poly(g, [[249, 24], [261, 13], [273, 24]], S); ln(g, 249, 24, 261, 13, RIM);
    poly(g, [[211, 40], [221, 28], [231, 40]], S); ln(g, 211, 40, 221, 28, RIM);
    disc(g, 261, 86, 7, '#0a0410'); R(g, 254, 86, 15, 10, '#0a0410'); for (let x = 256; x < 268; x += 3) R(g, x, 80, 1, 16, '#3a2030');
    for (const [x, y] of [[218, 50], [218, 62], [258, 36], [264, 36], [258, 52], [294, 58], [294, 70], [236, 74], [280, 74]]) { R(g, x, y, 2, 3, '#ffd27a'); P(g, x, y, '#fff0b0'); }
    for (const [x, y] of [[221, 28], [261, 13], [297, 46]]) R(g, x, y - 12, 1, 12, '#3a2a30');
    return (K.sunset = c);
  }
  function stormBg(lit) {
    const key = 'storm' + (lit ? 1 : 0); if (K[key]) return K[key]; const [c, g] = mk(W, H), dk = lit ? 0.12 : 1;
    vgrad(g, 0, 0, W, H, lit ? ['#3a4a80', '#5a6aa8', '#7a8ac8', '#4a5a90', '#1a2240'] : ['#04060e', '#0a1224', '#121e38', '#1a2a48', '#10182c']);
    for (const [x, y, w, h] of [[60, 14, 90, 16], [220, 10, 110, 18], [150, 30, 70, 10], [300, 40, 60, 12]]) { blob(g, x, y, w, h, lit ? '#8a9ad0' : '#1e2842', 1.5); blob(g, x - 6, y - 4, w * 0.7, h * 0.5, lit ? '#c0ccf0' : '#2a3858', 1.2); }
    for (let x = 0; x < W; x++) { const y = Math.round(118 + Math.sin(x * 0.025) * 6 + Math.sin(x * 0.07) * 2); R(g, x, y, 1, H - y, '#070a14'); }
    // keep tower behind the title
    const tw0 = 118, tw1 = 202;
    R(g, tw0 - 1, 20, tw1 - tw0 + 2, 140, OL); bricks(g, tw0, 21, tw1 - tw0, 140, ST, 9, 12, 6); R(g, tw0, 21, 2, 140, ST[3]); darken(g, tw0, 21, tw1 - tw0, 140, 0.35 * dk, 0.35 * dk, '#04060e');
    for (let x = tw0 - 2; x < tw1 + 2; x += 10) { R(g, x - 1, 12, 8, 10, OL); bricks(g, x, 13, 6, 9, ST, x, 6, 3); R(g, x, 13, 6, 1, ST[4]); }
    for (const x of [134, 156, 178]) blob(g, x + 3, 82, 10, 10, '#2a2030', 0.9);
    for (const x of [134, 156, 178]) { R(g, x, 76, 6, 10, OL); R(g, x + 1, 77, 4, 9, '#ffb04a'); R(g, x + 1, 77, 4, 2, '#ffe07a'); R(g, x + 3, 77, 1, 9, '#8a4a1a'); }
    R(g, 160, -1, 1, 13, MET[1]);
    // side towers
    for (const [x, w, y] of [[22, 34, 56], [262, 38, 48]]) { R(g, x - 1, y - 1, w + 2, H, OL); bricks(g, x, y, w, H, ST, x, 12, 6); R(g, x, y, 2, H, ST[3]); darken(g, x, y, w, H - y, 0.5 * dk, 0.5 * dk, '#04060e');
      poly(g, [[x - 4, y], [x + w / 2, y - 22], [x + w + 4, y]], OL); sh3(g, [[x - 2, y], [x + w / 2, y - 20], [x + w + 2, y]], ['#1a1e3a', '#2a3060', '#4a5490'], true);
      R(g, x + w / 2 - 2, y + 14, 4, 6, '#ffb04a'); R(g, x + w / 2 - 2, y + 14, 4, 1, '#ffe07a'); R(g, x + w / 2, y - 34, 1, 14, MET[1]); }
    // the wall walk in front
    ledge(g, 0, 136, W, 44, 13, ST);
    for (let x = 4; x < W; x += 40) { R(g, x - 1, 123, 16, 14, OL); bricks(g, x, 124, 14, 13, ST, x + 1, 7, 4); R(g, x, 124, 14, 1, ST[4]); R(g, x, 125, 1, 11, ST[3]); }
    darken(g, 0, 150, W, 30, 0.1, 0.7, '#02030a');
    return (K[key] = c);
  }
  function blueprint() {
    if (K.bp) return K.bp; const [c, g] = mk(W, H);
    g.fillStyle = '#0a0618'; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bay(x, y) < 0.5) g.fillRect(x, y, 1, 1);
    g.fillStyle = '#4a3a8a'; for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 2) g.fillRect(x, y, 1, 1);
    for (let x = 0; x < W; x += 8) for (let y = 0; y < H; y += 2) g.fillRect(x, y, 1, 1);
    return (K.bp = c);
  }

  /* ---------- shared live bits ---------- */
  const flames = (g, t, list) => list.forEach(([x, y], i) => g.drawImage(K.flame[anim(t + i * 0.37, 8, 3)], x - 1, y - 11));
  const axeAt = (g, t, px, py) => { const a = 0.75 * Math.sin(t * 2.4), k = Math.max(0, Math.min(16, Math.round((a + 0.75) / 1.5 * 16))); g.drawImage(K.axe[k], px - 70, py - 3); };
  function confetti(g, t, n, seed) {
    const r = rng(seed); for (let i = 0; i < n; i++) { const x0 = r() * W, y0 = r() * 200, sp = 18 + r() * 26, ci = Math.floor(r() * 8), ph = r() * 6;
      const y = ((y0 + t * sp) % 200) - 10, x = x0 + Math.sin(t * 3 + ph) * 4, T = TEAMS[ci];
      if (anim(t + ph, 6, 2)) R(g, x, y, 2, 1, T[2]); else R(g, x, y, 1, 2, T[1]); }
  }
  function crownStrip(g, x, y, scores, hiCi) {
    const w = 12 + scores.length * 13; panel(g, x, y, w, 13);
    g.drawImage(K.crownS, x + 3, y + 4);
    scores.forEach(([ci, n], i) => { const xx = x + 12 + i * 13; if (ci === hiCi) R(g, xx - 1, y + 2, 13, 9, '#5a3a14'); g.drawImage(K.chip(ci), xx, y + 4); text(g, String(n), xx + 6, y + 3, ci === hiCi ? GOLD : TXT, { sh: null }); });
  }
  function timerBox(g, x, y, w, tm, sub, subCi) {
    panel(g, x, y, w, 26); text(g, tm, x + w / 2, y + 4, TXT, { a: 'c', s: 2 });
    if (subCi >= 0) { g.drawImage(K.chip(subCi), x + 4, y + 18); text(g, sub, x + 11, y + 18, SOFT, { sm: true, sh: null, fit: w - 14 }); }
    else text(g, sub, x + w / 2, y + 18, SOFT, { a: 'c', sm: true, sh: null, fit: w - 6 });
  }
  const plus = (g, x, y, c) => { R(g, x - 2, y, 5, 1, c); R(g, x, y - 2, 1, 5, c); };

  /* ---------- the scenes ---------- */
  function corridorWorld(g, t) {
    g.drawImage(levelBg(), 0, 0);
    flames(g, t, TORCH_L.map(([x, y]) => [x, y]));
    axeAt(g, t, 160, 8);
    g.drawImage(K.door[anim(t, 0.6, 2)], 244, 140);
    const bx = 312 - ((t * 26) % 70); put(g, turned(K.barrel, -bx / 7, 8), bx, 87);
  }
  function corridorFighters(g, t) {
    for (let i = 0; i < 3; i++) R(g, 22 - i * 4, 126 + i * 4, 6, 1, '#6a6290');
    fig(g, 40, 140, 2, runP(t, 0), capeF(t, 0));
    fig(g, 108, 140, 1, 'shove', capeF(t, 0.3));
    const fy = 126 - Math.round(Math.abs(Math.sin(t * 3)) * 2);
    fig(g, 130, fy, 0, 'fall', capeF(t, 0.6), true);
    put(g, K.star, 121, 124 + bob(t, 20, 1));
    text(g, 'SHOVE!', 96, 98 + bob(t, 4, 1), GOLD, { a: 'c' });
    fig(g, 184, 78 + bob(t, 3, 1), 3, 'jump', capeF(t, 0.1));
    fig(g, 70, 88, 6, runP(t, 0.2), capeF(t, 0.5));
    fig(g, 238, 90 + bob(t, 4, 2), 7, 'jump', capeF(t, 0.9));
    fig(g, 290, 140, 5, runP(t, 0.4), capeF(t, 0.2), true);
    for (let i = 0; i < 3; i++) R(g, 300 + i * 4, 126 + i * 4, 6, 1, '#6a6290');
  }

  const TH = (f) => (g, t) => {
    const e = THEME.edge, fi = THEME.fill, h = THEME.hot;
    THEME.edge = '#8a5a48'; THEME.fill = 'rgba(24,10,20,0.92)';
    try { init(); g.globalAlpha = 1; f(g, t); } finally { THEME.edge = e; THEME.fill = fi; THEME.hot = h; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  };

  ART[ID] = { shots: [
    { kind: 'title', label: 'Title - Race to the castle', draw: TH((g, t) => {
      g.drawImage(sunsetBg(), 0, 0);
      [[221, 16, 1], [261, 1, 4], [297, 34, 6]].forEach(([x, y, ci], i) => g.drawImage(K.flag(ci, anim(t + i * 0.3, 7, 3)), x + 1, y - 1));
      const hy = (x) => (x < 200 ? Math.round(180 - (x - 40) * 0.525) : 96);
      for (const [x, y] of [[112, hy(112) - 12], [172, hy(172) - 12]]) g.drawImage(K.flame[anim(t + x, 8, 3)], x - 5, y - 11);
      for (let i = 0; i < 3; i++) { const bx = Math.round(((30 + t * 9 + i * 34) % 340) - 10), by = 56 + i * 6 + bob(t + i, 3, 1), up = anim(t + i * 0.3, 5, 2);
        P(g, bx, by, OL); P(g, bx - 1, by - up, OL); P(g, bx + 1, by - up, OL); P(g, bx - 2, by - 1 + up * 0, OL); P(g, bx + 2, by - 1, OL); }
      const xs = [[130, 1, 'run'], [150, 2, 'run'], [168, 0, 'shove'], [178, 3, 'fall'], [198, 5, 'jump'], [226, 6, 'run']];
      xs.forEach(([x, ci, p], i) => { const pose = p === 'run' ? runP(t, i * 0.21) : p, y = hy(x) - (p === 'jump' ? 9 + bob(t, 4, 2) : p === 'fall' ? 6 + bob(t, 6, 1) : 0); fig(g, x, y, ci, pose, capeF(t, i * 0.4), false); });
      put(g, K.star, 174, hy(174) - 12);
      bigText(g, 'KINGSHOVE', 160, 8, 3, RAMPS.honey, RAMPS.honeySh);
      text(g, 'ONE PLAYER IS THE CASTLE.', 160, 38, TAG, { a: 'c' });
      btn(g, 14, 96, 100, 15, 'PLAY', true);
      btn(g, 14, 115, 100, 13, 'HOW TO PLAY');
      btn(g, 14, 131, 100, 13, 'SETTINGS');
      text(g, '2-8 PLAYERS - ONE COUCH', 14, 166, SOFT);
    }) },
    { kind: 'title', label: 'Title - The throne room', draw: TH((g, t) => {
      g.drawImage(hallBg(236, 'throne'), 0, 0);
      flames(g, t, [[192, 92], [272, 92]]);
      blob(g, 236, 98, 22, 20, anim(t, 2, 2) ? '#ffd23a' : '#ffb04a', 0.25);
      g.drawImage(K.throne, 211, 68);
      fig(g, 234, 118, 3, 'sit', capeF(t, 0), false, true);
      fig(g, 176, 104 + bob(t, 3, 2), 1, 'jump', capeF(t, 0.2));
      fig(g, 140, 150, 2, runP(t, 0), capeF(t, 0.5));
      fig(g, 196, 138, 0, 'shove', capeF(t, 0.1));
      fig(g, 212, 132 - Math.abs(bob(t, 5, 2)), 5, 'fall', capeF(t, 0.7), true);
      put(g, K.star, 205, 125);
      bigText(g, 'KINGSHOVE', 88, 12, 3, RAMPS.ember, RAMPS.emberSh);
      text(g, 'SHOVE. CLIMB. SIT. RULE.', 14, 42, TAG);
      btn(g, 14, 60, 104, 15, 'PLAY', true);
      btn(g, 14, 79, 104, 13, 'CONTINUE');
      btn(g, 14, 95, 104, 13, 'HOW TO PLAY');
      btn(g, 14, 111, 104, 13, 'SETTINGS');
      g.drawImage(K.crownS, 14, 168); text(g, 'LONGEST REIGN: VIO - 4 ROUNDS', 24, 167, TAG, { sm: true });
    }) },
    { kind: 'title', label: 'Title - Storm on the walls', draw: TH((g, t) => {
      const ph = (t + 3.0) % 3.7, flash = ph < 0.15 || (ph > 0.22 && ph < 0.3);
      stormBg(true); g.drawImage(stormBg(flash), 0, 0);
      if (flash || ph < 0.5) g.drawImage(K.bolt, 222, -4);
      g.drawImage(K.flag(0, anim(t, 14, 3)), 161, -1); g.drawImage(K.flag(1, anim(t, 13, 3)), 40, 9); g.drawImage(K.flag(6, anim(t, 15, 3)), 282, 1);
      g.drawImage(K.flame[anim(t, 8, 3)], 105, 113); g.drawImage(K.torch, 106, 124);
      fig(g, 66, 136, 0, 'shove', capeF(t * 1.6, 0));
      fig(g, 84, 132 - Math.abs(bob(t, 6, 2)), 1, 'fall', capeF(t * 1.6, 0.4), true);
      put(g, K.star, 76, 124);
      fig(g, 170, 116 + bob(t, 3, 2), 2, 'jump', capeF(t * 1.6, 0.2));
      fig(g, 232, 136, 6, runP(t, 0.1), capeF(t * 1.6, 0.8), true);
      fig(g, 284, 123, 5, 'cheer', capeF(t * 1.6, 0.5), false, true);
      { const r = rng(77); g.fillStyle = flash ? '#c0d0ff' : '#4a5c8c'; for (let i = 0; i < 70; i++) { const x0 = r() * 360, y0 = r() * H, sp = 180 + r() * 80; const y = Math.floor((y0 + t * sp) % H), x = Math.floor(((x0 - t * sp * 0.3) % 360 + 360) % 360) - 20; g.fillRect(x, y, 1, 2); g.fillRect(x - 1, y + 2, 1, 2); g.fillRect(x - 2, y + 4, 1, 1); } }
      bigText(g, 'KINGSHOVE', 160, 24, 4, RAMPS.honey, RAMPS.honeySh);
      text(g, 'HOLD THE THRONE. BECOME THE CASTLE.', 160, 64, TAG, { a: 'c' });
      btn(g, 34, 158, 80, 13, 'HOW TO PLAY');
      btn(g, 120, 157, 80, 15, 'PLAY', true, flash);
      btn(g, 206, 158, 80, 13, 'SETTINGS');
    }) },

    { kind: 'menu', label: 'Lobby - 8 seats', draw: TH((g, t) => {
      g.drawImage(hallBg(236, 'throne'), 0, 0); dim(g, 0.72);
      panel(g, 6, 4, 308, 172);
      text(g, 'LOBBY', 14, 9, GOLD, { s: 2 });
      text(g, '5 OF 6 READY', 306, 13, SOFT, { a: 'r' });
      const seats = [[0, 'pad', 1], [1, 'pad', 1], [2, 'keys', 1], [3, 'pad', 0], [4, 'pad', 1], [5, 'pad', 1], [6, null], [7, null]];
      seats.forEach(([ci, dev, ready], i) => {
        const x = 12 + (i % 4) * 75, y = 28 + Math.floor(i / 4) * 60, w = 71, hh = 56, T = TEAMS[ci];
        panel(g, x, y, w, hh, i === 0);
        if (!K.slot) { const [sc, sg] = mk(w - 2, hh - 13); bricks(sg, 0, 0, w - 2, hh - 13, BW, 3, 12, 6); darken(sg, 0, 0, w - 2, hh - 13, 0.6, 0.2, '#100814'); K.slot = sc; }
        if (dev) { g.drawImage(K.slot, x + 1, y + 12); blob(g, x + w / 2, y + 30, 18, 14, TEAMS[ci][0], 0.5); }
        if (!dev) {
          for (let k = 0; k < 6; k++) R(g, x + 30 + k, y + 18 + (k & 1), 1, 1, '#4a3a4a');
          text(g, 'P' + (i + 1), x + 4, y + 4, '#5a4a5a', { sh: null });
          text(g, 'JOIN', x + w / 2, y + 18, '#6a5a6a', { a: 'c', s: 2, sh: null });
          if (anim(t, 2, 2)) text(g, 'PRESS A', x + w / 2, y + 40, SOFT, { a: 'c', sh: null });
          return;
        }
        R(g, x + 1, y + 1, w - 2, 11, T[0]); R(g, x + 1, y + 1, w - 2, 1, T[1]);
        text(g, 'P' + (i + 1) + ' ' + NAMES[ci], x + 4, y + 3, '#ffffff', { fit: 52 });
        const ic = dev === 'pad' ? K.pad : K.keys; g.drawImage(ic, x + w - ic.width - 3, y + 3);
        ledge(g, x + 12, y + 40, w - 24, 4, i + 30);
        fig(g, x + w / 2 + 4, y + 40, ci, ready ? (i === 4 ? 'cheer' : 'idle') : 'idle', capeF(t, i * 0.3), false, i === 4);
        if (i === 4) text(g, 'CASTLE', x + 4, y + 15, GOLD, { sm: true });
        if (ready) { const ty = y + 47; R(g, x + 2, ty - 1, w - 4, 9, '#123a1e'); R(g, x + 16, ty + 3, 1, 2, OKC); R(g, x + 17, ty + 4, 1, 2, OKC); R(g, x + 18, ty + 1, 1, 4, OKC); R(g, x + 19, ty, 1, 2, OKC); text(g, 'READY', x + w / 2 + 6, ty, OKC, { a: 'c', sh: null }); }
        else if (anim(t, 2, 2)) text(g, 'PRESS A', x + w / 2, y + 47, TAG, { a: 'c', sh: null });
        else text(g, 'PICK CAPE', x + w / 2, y + 47, SOFT, { a: 'c', sh: null });
      });
      btn(g, 12, 154, 62, 13, 'CROWNS: 5');
      btn(g, 78, 154, 92, 13, 'MAP: OLD KEEP');
      btn(g, 174, 154, 40, 13, 'BACK');
      btn(g, 220, 153, 88, 15, 'START', true);
    }) },
    { kind: 'menu', label: 'Settings', draw: TH((g, t) => {
      corridorWorld(g, t); corridorFighters(g, 0.4); dim(g, 0.7);
      panel(g, 78, 12, 164, 156);
      text(g, 'SETTINGS', 160, 17, GOLD, { a: 'c' });
      ['GAME', 'AUDIO', 'VIDEO', 'PADS'].forEach((s, i) => { const x = 82 + i * 39; panel(g, x, 28, 37, 11, i === 0); text(g, s, x + 18, 30, i === 0 ? GOLD : SOFT, { a: 'c', sh: null, fit: 33 }); });
      const rows = ['ROUND TIME: 90 S', 'CROWNS TO WIN: 5', 'TRAP ENERGY: NORMAL', 'SHOVE POWER: STRONG', 'CASTLE BUILDS: LIVE', 'FALL RESPAWN: 3 S', 'SCREEN SHAKE: ON'];
      rows.forEach((s, i) => {
        const y = 44 + i * 13, hot = i === 3;
        if (i === 1) { btn(g, 84, y, 12, 12, '-'); btn(g, 224, y, 12, 12, ''); plus(g, 230, y + 5, BTX); btn(g, 99, y, 122, 12, s); return; }
        btn(g, 84, y, 152, 12, s, false, hot);
        if (hot) { R(g, 80, y + 3, 2, 6, GOLD); P(g, 82, y + 5, GOLD); P(g, 82, y + 6, GOLD); }
      });
      text(g, 'HOW FAR A SHOVE SENDS PEOPLE FLYING.', 160, 137, SOFT, { a: 'c', sm: true, sh: null });
      btn(g, 84, 150, 56, 13, 'RESET');
      btn(g, 180, 150, 56, 13, 'BACK');
    }) },
    { kind: 'menu', label: 'Round results podium', draw: TH((g, t) => {
      g.drawImage(hallBg(0, 'plain'), 0, 0); dim(g, 0.35);
      confetti(g, t, 50, 4);
      text(g, 'ROUND 9', 96, 8, GOLD, { a: 'c', s: 2 });
      text(g, 'BEA SAT ON THE THRONE!', 96, 26, TAG, { a: 'c', fit: 180 });
      const pod = [[96, 104, 1, '1', GLD], [56, 120, 2, '2', METR], [136, 130, 0, '3', ['#6a3a1a', '#c87a3a', '#ffb07a']]];
      if (!K.pod) { const [pc, pg] = mk(W, H); K.pod = pc; blob(pg, 96, 110, 60, 46, '#3a2420', 1); for (const [cx, top, , n, rp] of pod) {
        R(pg, cx - 19, top - 1, 38, 159 - top, OL); bricks(pg, cx - 18, top, 36, 158 - top, FG, cx, 12, 6); R(pg, cx - 18, top, 36, 1, FG[4]);
        sh3(pg, rect(cx - 7, top + 6, 14, 15), rp); text(pg, n, cx, top + 7, OL, { a: 'c', s: 2, sh: null }); } }
      g.drawImage(K.pod, 0, 0);
      for (const [cx, top, ci] of pod) fig(g, cx + 2, top, ci, ci === 1 ? 'cheer' : 'idle', capeF(t, ci * 0.3), false, ci === 1);
      panel(g, 190, 8, 124, 130);
      text(g, 'CROWNS', 252, 13, GOLD, { a: 'c' });
      const tally = [[1, 3, 1], [2, 2], [0, 2], [4, 1, 0, 1], [3, 1], [5, 0], [6, 0], [7, 0]];
      tally.forEach(([ci, n, nw, cast], i) => {
        const y = 24 + i * 14; if (nw) R(g, 192, y - 2, 120, 12, '#4a2a14');
        g.drawImage(K.chip(ci), 195, y + 1); text(g, NAMES[ci], 203, y, nw ? GOLD : TXT, { sh: null });
        for (let k = 0; k < 5; k++) g.drawImage(k < n ? K.crownS : K.crownOff, 244 + k * 8, y + 1);
        if (nw) text(g, 'NEW', 309, y + 1, OKC, { a: 'r', sm: true, sh: null });
        if (cast) text(g, 'CASTLE', 309, y + 1, SOFT, { a: 'r', sm: true, sh: null });
      });
      text(g, 'NEXT CASTLE:', 192, 142, SOFT); g.drawImage(K.chip(1), 268, 143); text(g, 'BEA', 275, 142, TEAMS[1][2]);
      btn(g, 190, 156, 124, 15, 'NEXT ROUND', true);
      btn(g, 8, 162, 44, 13, 'QUIT');
    }) },

    { kind: 'play', label: 'Corridor brawl', draw: TH((g, t) => {
      corridorWorld(g, t); corridorFighters(g, t);
      crownStrip(g, 3, 3, [[4, 1], [1, 3], [2, 2], [0, 2], [3, 1], [5, 0], [6, 0], [7, 0]], -1);
      timerBox(g, 250, 3, 67, '1:24', 'CASTLE: EMBER', 4);
    }) },
    { kind: 'play', label: 'Castle view - placing a trap', draw: TH((g, t) => {
      g.drawImage(levelBg(), 0, 0);
      flames(g, t, TORCH_L);
      g.drawImage(blueprint(), 0, 0);
      axeAt(g, t, 160, 8); g.drawImage(K.door[0], 244, 140);
      put(g, turned(K.barrel, t * 2, 8), 300, 87);
      fig(g, 34, 140, 2, runP(t, 0), capeF(t, 0)); fig(g, 70, 140, 1, runP(t, 0.3), capeF(t, 0.3));
      fig(g, 52, 88, 0, 'jump', capeF(t, 0.1)); fig(g, 114, 140, 3, 'shove', capeF(t, 0.6)); fig(g, 128, 132, 6, 'fall', capeF(t, 0.2), true);
      fig(g, 200, 140, 5, runP(t, 0.5), capeF(t, 0.5)); fig(g, 210, 86, 7, 'jump', capeF(t, 0.8));
      // the ghost trap and the gold cursor
      const cx = 238, cy = 84, bl = anim(t, 3, 2);
      g.globalAlpha = bl ? 0.75 : 0.5; g.drawImage(K.spikes(5), cx + 1, cy + 2); g.globalAlpha = 1;
      for (let x = cx; x < cx + 34; x += 2) P(g, x, 96, GOLD);
      const c4 = (x, y, sx, sy) => { R(g, x + 1, y + 1, 5 * sx || 1, 1, OL); R(g, x, y, sx > 0 ? 5 : -4, 1, GOLD); R(g, x, y, 1, sy > 0 ? 5 : -4, GOLD); };
      const o = bl ? 0 : 1; c4(cx - 3 - o, cy - 6 - o, 1, 1); c4(cx + 35 + o, cy - 6 - o, -1, 1); c4(cx - 3 - o, cy + 16 + o, 1, -1); c4(cx + 35 + o, cy + 16 + o, -1, -1);
      text(g, 'SPIKES - 3', cx + 16, cy - 16, GOLD, { a: 'c' });
      // HUD: energy, timer, trap tray
      panel(g, 3, 3, 118, 22); text(g, 'TRAP ENERGY', 7, 6, GOLD, { sm: true, sh: null }); text(g, '6/10', 117, 6, TXT, { a: 'r', sm: true, sh: null });
      bar(g, 7, 14, 110, 8, 0.6, '#ff7a3a', '#2a1420'); R(g, 8, 15, 64, 1, '#ffc07a');
      if (bl) R(g, 8 + 32, 15, 33, 6, '#ffe07a');
      for (let k = 1; k < 10; k++) R(g, 7 + k * 11, 15, 1, 6, OL);
      timerBox(g, 250, 3, 67, '1:24', 'YOU ARE CASTLE', -1);
      panel(g, 70, 148, 180, 30);
      const tray = [['SPIKES', 3], ['AXE', 5], ['DOOR', 4], ['BARREL', 2]];
      tray.forEach(([nm, cost], i) => { const x = 73 + i * 44, y = 151, hot = i === 0; panel(g, x, y, 42, 24, hot);
        if (i === 0) g.drawImage(K.spikes(2), x + 7, y + 3);
        if (i === 1) { sh3(g, rect(x + 9, y + 6, 2, 9), WOOD); sh3(g, [[x + 5, y + 3], [x + 10, y + 4], [x + 10, y + 9], [x + 5, y + 10]], METR); }
        if (i === 2) g.drawImage(K.door[1], x + 2, y + 2);
        if (i === 3) g.drawImage(K.barrel, x + 4, y + 1);
        text(g, String(cost), x + 38, y + 3, hot ? GOLD : TXT, { a: 'r', sh: null });
        text(g, nm, x + 21, y + 16, hot ? '#ffffff' : SOFT, { a: 'c', sm: true, sh: null, fit: 38 }); });
    }) },
    { kind: 'play', label: 'New castle!', draw: TH((g, t) => {
      g.drawImage(hallBg(160, 'nothrone'), 0, 0);
      g.drawImage(K.burst[anim(t, 4, 2)], 70, 10);
      flames(g, t, [[116, 92], [196, 92]]);
      g.drawImage(K.throne, 135, 68);
      blob(g, 158, 106, 12, 12, '#fff0a0', 0.5);
      fig(g, 158, 118, 2, 'situp', capeF(t, 0), false, true);
      for (let i = 0; i < 8; i++) { const a = t * 2 + i * Math.PI / 4; P(g, 158 + Math.cos(a) * 11, 97 + Math.sin(a) * 5, i & 1 ? '#ffffff' : GOLD); }
      fig(g, 92, 126 + bob(t, 4, 1), 1, 'fall', capeF(t, 0.3), false);
      fig(g, 226, 128 + bob(t, 4, 1), 0, 'fall', capeF(t, 0.6), true);
      fig(g, 262, 150, 3, 'fall', capeF(t, 0.1), true);
      for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; P(g, 258 + Math.cos(a) * 6, 128 + Math.sin(a) * 2, '#fff0a0'); }
      fig(g, 48, 150, 5, 'cheer', capeF(t, 0.4));
      confetti(g, t, 70, 9);
      bigText(g, 'NEW CASTLE!', 160, 22, 3, RAMPS.honey, RAMPS.honeySh);
      crownStrip(g, 3, 3, [[4, 1], [1, 3], [2, 3], [0, 2], [3, 1], [5, 0], [6, 0], [7, 0]], 2);
      panel(g, 66, 160, 188, 16, true); g.drawImage(K.chip(2), 72, 165);
      text(g, 'MOSS BUILDS THE NEXT ROUND', 164, 164, TXT, { a: 'c', fit: 172, sh: null });
    }) },
  ] };
})();
