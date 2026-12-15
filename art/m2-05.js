(() => {
  const ID = 'm2-05';
  const W = 320, H = 180;

  /* ---------- palette: a sunny city park, bright runner kits, a hot pink leash, a red danger edge ---------- */
  const FITS = [ // runner outfits [dark, mid, light]
    ['#a8281a', '#ff5a3a', '#ffb89a'], ['#0a6a6a', '#22d0c0', '#b0fff0'], ['#3a8a10', '#8ae02a', '#e0ffa0'], ['#5a2aa8', '#a66aff', '#e8d0ff'],
    ['#b87a0a', '#ffc82a', '#fff0a0'], ['#a81a6a', '#ff4ab0', '#ffc8e8'], ['#1a3aa8', '#3a7aff', '#b0c8ff'], ['#22223a', '#4a4a6a', '#9a9ac0'],
  ];
  const FITN = ['CORAL', 'TEAL', 'LIME', 'VIOLET', 'SUNNY', 'PINK', 'COBALT', 'INK'];
  const NAMES = ['NOVA', 'PIKE', 'JUNO', 'MAGS']; // P1..P4, outfits 0..3 in play
  const SKIN = [['#8a4a2a', '#d08a5a', '#f8c090'], ['#4a2414', '#7a4428', '#b07048'], ['#a86a4a', '#f0c098', '#fff0d8'], ['#6a3a20', '#a86a3a', '#e0a46a']];
  const HAIR = ['#2a1a1a', '#1a1420', '#e8c050', '#c84a1a'];
  const SHORTS = ['#1a1a30', '#33335a', '#5a5a8a'];
  const LEASH = ['#ff2a9a', '#ff8ad4', '#fff4fc'];
  const HOT = ['#a8140e', '#ff3a22', '#ffd07a'];
  const WOOD = ['#7a4420', '#b8743a', '#f0b070'];
  const CONE = ['#b8400a', '#ff7a1a', '#ffc070'];
  const STONE = ['#6a6e84', '#a8acc0', '#dcdff0'];
  const BR = ['#3a1a24', '#6a2e34', '#8a4040', '#a85a4c'];
  const TXT = '#f4f8ff', BTX = '#d0def8', SOFT = '#a4b8d8', TAG = '#ffd0ec', OKC = '#7aff9a';
  const LR = ['#ffffff', '#fff0f8', '#ffc0e0', '#ff86c4', '#ff4aa0', '#c82a7a', '#7a124a'], LRS = '#2a0a3a'; // title ramp: leash pink
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  /* ---------- small helpers ---------- */
  function walk(x0, y0, x1, y1, f) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (let n = 0; n < 999; n++) { f(x0, y0); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  const ln = (g, x0, y0, x1, y1, c) => { g.fillStyle = c; walk(x0, y0, x1, y1, (x, y) => g.fillRect(x, y, 1, 1)); };
  // limbs: outlines first, then colour. wide = 2 px limbs (legs), else 1 px (arms, tails)
  function limbs(g, segs, col, wide) {
    g.fillStyle = OL;
    for (const [a, b] of segs) walk(a[0], a[1], b[0], b[1], wide ? (x, y) => g.fillRect(x - 1, y - 1, 4, 4) : (x, y) => { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); });
    g.fillStyle = col;
    for (const [a, b] of segs) walk(a[0], a[1], b[0], b[1], wide ? (x, y) => g.fillRect(x, y, 2, 2) : (x, y) => g.fillRect(x, y, 1, 1));
  }
  function inside(pts, X, Y) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins; }
    return ins;
  }
  // shaded outlined shape: light rim top-left, dark rim bottom-right, 1 px OL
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
  function box(g, x, y, w, h, r) { R(g, x - 1, y - 1, w + 2, h + 2, OL); R(g, x, y, w, h, r[1]); R(g, x, y, w, 1, r[2]); R(g, x, y, 1, h, r[2]); R(g, x, y + h - 1, w, 1, r[0]); R(g, x + w - 1, y + 1, 1, h - 1, r[0]); }
  function bricks(g, x0, y0, w, h, rp, seed, bw, bh) {
    const r = rng(seed); R(g, x0, y0, w, h, rp[0]);
    for (let j = 0; j * bh < h; j++) {
      const off = (j & 1) ? bw >> 1 : 0, by = y0 + j * bh, bh1 = Math.min(bh - 1, y0 + h - by);
      for (let i = 0; i * bw - off < w; i++) {
        const bx = x0 + i * bw - off, sx = Math.max(bx, x0), ex = Math.min(bx + bw - 1, x0 + w); if (ex <= sx) continue;
        R(g, sx, by, ex - sx, bh1, r() < 0.2 ? rp[1] : rp[2]); R(g, sx, by, ex - sx, 1, rp[3]); R(g, sx, by + bh1 - 1, ex - sx, 1, rp[1]);
      }
    }
  }
  function darken(g, x, y, w, h, f0, f1, col) {
    g.fillStyle = col;
    for (let j = 0; j < h; j++) { const f = f0 + (f1 - f0) * j / Math.max(1, h - 1); for (let i = 0; i < w; i++) if (bay(x + i, y + j) < f) g.fillRect(x + i, y + j, 1, 1); }
  }
  function btn(g, x, y, w, h, label, main, hot) {
    if (main) { drawBtn(g, { x, y, w, h, label, main: true }, hot); return; }
    panel(g, x, y, w, h, hot); text(g, label, x + w / 2, y + Math.floor((h - 7) / 2), hot ? '#ffffff' : BTX, { a: 'c', fit: w - 4 });
  }
  const dim = (g, a) => { g.fillStyle = 'rgba(4,8,20,' + a + ')'; g.fillRect(0, 0, W, H); };
  function ring(g, cx, cy, r, col) { const n = Math.max(8, Math.round(r * 6)); g.fillStyle = col; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1); } }
  const C = {};
  const once = (key, w, h, paint) => { let c = C[key]; if (!c) { let x; [c, x] = mk(w, h); paint(x, c); C[key] = c; } return c; };

  /* ---------- the runner: side view, headband with tails, tank top with a bib, 2 px legs, white sneakers ---------- */
  const FW = 32, FH = 28, FX = 14, FY = 25;
  const PO = {
    stand: { H: [0, -17], N: [0, -13], B: [0, -7], kb: [-1, -4], fb: [-1, 0], kf: [1, -4], ff: [1, 0], eb: [-1, -10], hb: [-2, -7], ef: [1, -10], hf: [2, -7] },
    run0: { H: [2, -17], N: [1, -13], B: [0, -7], kf: [3, -4], ff: [5, -1], kb: [-2, -4], fb: [-5, -2], ef: [-2, -10], hf: [-4, -8], eb: [3, -11], hb: [5, -13] },
    run1: { H: [2, -18], N: [1, -14], B: [0, -8], kf: [2, -5], ff: [0, -2], kb: [0, -4], fb: [-2, -1], ef: [0, -11], hf: [2, -9], eb: [-1, -11], hb: [-2, -9] },
    run2: { H: [2, -17], N: [1, -13], B: [0, -7], kf: [-2, -4], ff: [-5, -2], kb: [3, -4], fb: [5, -1], ef: [3, -11], hf: [5, -13], eb: [-2, -10], hb: [-4, -8] },
    run3: { H: [2, -18], N: [1, -14], B: [0, -8], kf: [0, -4], ff: [-2, -1], kb: [2, -5], fb: [0, -2], ef: [-1, -11], hf: [-2, -9], eb: [0, -11], hb: [2, -9] },
    jump: { H: [1, -18], N: [1, -14], B: [0, -8], kf: [3, -7], ff: [2, -3], kb: [-2, -6], fb: [-5, -4], ef: [3, -16], hf: [5, -19], eb: [-2, -16], hb: [-3, -19] },
    brake: { H: [-3, -16], N: [-2, -12], B: [0, -7], kf: [3, -4], ff: [6, -1], kb: [1, -3], fb: [3, 0], ef: [-5, -14], hf: [-7, -17], eb: [-4, -12], hb: [-7, -11] },
    trip: { H: [2, -16], N: [1, -12], B: [-1, -7], kf: [0, -4], ff: [1, 0], kb: [-5, -5], fb: [-9, -2], ef: [4, -12], hf: [6, -15], eb: [-1, -10], hb: [-3, -8] },
    fall: { H: [9, -6], N: [6, -7], B: [0, -6], kf: [-3, -9], ff: [-6, -12], kb: [-4, -6], fb: [-8, -8], ef: [9, -3], hf: [12, -1], eb: [8, -6], hb: [11, -6] },
    tumble: { H: [0, -17], N: [0, -13], B: [0, -7], kf: [3, -4], ff: [6, -2], kb: [-3, -4], fb: [-6, -2], ef: [4, -15], hf: [7, -18], eb: [-4, -15], hb: [-7, -18] },
    cheer: { H: [0, -17], N: [0, -13], B: [0, -7], kb: [-2, -4], fb: [-2, 0], kf: [2, -4], ff: [2, 0], eb: [-3, -16], hb: [-4, -20], ef: [3, -16], hf: [4, -20] },
    wave: { H: [0, -17], N: [0, -13], B: [0, -7], kb: [-1, -4], fb: [-1, 0], kf: [1, -4], ff: [2, 0], eb: [-1, -10], hb: [-2, -7], ef: [3, -15], hf: [5, -19] },
    sad: { H: [1, -11], N: [0, -8], B: [-1, -3], kf: [3, -5], ff: [5, -1], kb: [2, -4], fb: [4, 0], ef: [2, -6], hf: [3, -4], eb: [1, -6], hb: [2, -4] },
  };
  function buildRunner(fi, who, pose, f) {
    const p = PO[pose], [c, g] = mk(FW, FH), o = (q) => [FX + q[0], FY + q[1]];
    const F = FITS[fi], S = SKIN[who], Hd = o(p.H), N = o(p.N), B = o(p.B), w = f ? 1 : 0;
    // headband tails (behind everything)
    limbs(g, [[[Hd[0] - 3, Hd[1] - 1], [Hd[0] - 7, Hd[1] - 2 + w]], [[Hd[0] - 3, Hd[1]], [Hd[0] - 6, Hd[1] + 1 + w]]], F[1], false);
    // back arm, back leg + shoe
    limbs(g, [[N, o(p.eb)], [o(p.eb), o(p.hb)]], S[0], false);
    const fb = o(p.fb), ff = o(p.ff);
    R(g, fb[0] - 2, fb[1] - 1, 6, 4, OL);
    limbs(g, [[B, o(p.kb)], [o(p.kb), fb]], S[0], true);
    R(g, fb[0] - 1, fb[1], 4, 2, '#c8ccdc'); R(g, fb[0] - 1, fb[1] + 1, 4, 1, F[0]);
    // front leg + shoe
    R(g, ff[0] - 2, ff[1] - 1, 6, 4, OL);
    limbs(g, [[B, o(p.kf)], [o(p.kf), ff]], S[1], true);
    R(g, ff[0] - 1, ff[1], 4, 2, '#ffffff'); R(g, ff[0] - 1, ff[1] + 1, 4, 1, F[1]); P(g, ff[0] + 2, ff[1], '#e4e8f4');
    // shorts, then tank top with a bib number
    sh3(g, [[B[0] - 3, B[1] - 1], [B[0] + 3, B[1] - 1], [B[0] + 3, B[1] + 2], [B[0] - 3, B[1] + 2]], SHORTS);
    sh3(g, [[N[0] - 2, N[1] - 1], [N[0] + 3, N[1] - 1], [B[0] + 3, B[1]], [B[0] - 2, B[1]]], F);
    const mx = Math.round((N[0] + B[0]) / 2), my = Math.round((N[1] + B[1]) / 2);
    R(g, mx, my - 1, 2, 3, '#ffffff'); P(g, mx + 1, my, F[0]);
    // front arm
    limbs(g, [[N, o(p.ef)], [o(p.ef), o(p.hf)]], S[1], false);
    // head: skin orb, hair cap, headband, eye
    orb(g, Hd[0], Hd[1], 3, S);
    R(g, Hd[0] - 2, Hd[1] - 3, 5, 2, HAIR[who]); R(g, Hd[0] - 3, Hd[1] - 2, 2, 1, HAIR[who]); P(g, Hd[0] - 1, Hd[1] - 3, who === 2 ? '#fff0a0' : '#5a4a5a');
    R(g, Hd[0] - 3, Hd[1] - 1, 7, 1, F[1]); P(g, Hd[0] - 2, Hd[1] - 1, F[2]);
    R(g, Hd[0] - 3, Hd[1], 2, 2, HAIR[who]);
    P(g, Hd[0] + 1, Hd[1], OL); P(g, Hd[0] + 1, Hd[1] + 1, OL);
    return c;
  }
  const RC = new Map(), BIG = new Map();
  function rpic(fi, who, pose, f) { const k = fi + '|' + who + '|' + pose + '|' + f; let c = RC.get(k); if (!c) { c = buildRunner(fi, who, pose, f); RC.set(k, c); } return c; }
  function big(pic) { let c = BIG.get(pic); if (!c) { let x; [c, x] = mk(pic.width * 2, pic.height * 2); x.imageSmoothingEnabled = false; x.drawImage(pic, 0, 0, pic.width * 2, pic.height * 2); BIG.set(pic, c); } return c; }
  // draw runner with feet at x, y. ci = runner identity (outfit = ci unless fi given)
  function runner(g, x, y, ci, pose, f, left, k, fi) {
    let c = rpic(fi === undefined ? ci : fi, ci, pose, f % 2); if (left) c = flip(c); k = k || 1; if (k === 2) c = big(c);
    g.drawImage(c, Math.round(x - (left ? FW - FX : FX) * k), Math.round(y - FY * k));
  }
  const hip = (x, y, pose, left, k) => [x + (left ? -1 : 1) * PO[pose].B[0] * (k || 1), y + (PO[pose].B[1] + 1) * (k || 1)];
  const runP = (t, ph) => 'run' + anim(t + ph, 12, 4);
  const tailF = (t, ph) => anim(t + ph, 9, 2);

  /* ---------- props and effects (all cached) ---------- */
  let K = null;
  function init() {
    if (K) return; K = {};
    for (let ci = 0; ci < 4; ci++) for (const p in PO) for (let f = 0; f < 2; f++) rpic(ci, ci, p, f);
    K.head = (ci, out) => sprite(['.HHH.', 'HHHHH', 'BBBBB', 'HSSES', '.SSS.'], out ? { H: '#4a4e62', B: '#6a6e84', S: '#8a8ea4', E: OL } : { H: HAIR[ci], B: FITS[ci][1], S: SKIN[ci][1], E: OL });
    K.cam = sprite(['..DD....', 'DDDDDDDR', 'DLKKLDDD', 'DKWKKDDD', 'DLKKLDDD', 'DDDDDDDD'], { D: '#d4dae6', L: '#9aa3b5', K: '#2a3050', W: '#ffffff', R: '#ff3a3a' });
    K.pad = sprite(['.GGGGG.', 'GWGGGRG', 'WWWGRGB', 'GWGGGYG', 'GG...GG'], { G: '#8a90a8', W: '#e8ecf8', R: '#ff4a5a', B: '#3aa8ff', Y: '#e8e03a' });
    K.keys = sprite(['KKKKKKKKK', 'KWKWKWKWK', 'KKKKKKKKK', 'KKWWWWWKK'], { K: '#6a6e84', W: '#e8ecf8' });
    K.flagS = sprite(['WKWK', 'KWKW', 'WKWK', 'P...', 'P...'], { W: '#ffffff', K: '#1a1a2a', P: '#c8ccdc' });
    K.xmark = sprite(['R...R', '.R.R.', '..R..', '.R.R.', 'R...R'], { R: '#ff3a3a' });
    // warning triangle
    K.warn = once('warn', 17, 16, (g) => { sh3(g, [[8.5, 0.5], [16, 14.5], [1, 14.5]], HOT); R(g, 8, 5, 1, 5, '#ffffff'); R(g, 8, 11, 1, 2, '#ffffff'); });
    K.warn2 = once('warn2', 17, 16, (g) => { sh3(g, [[8.5, 0.5], [16, 14.5], [1, 14.5]], ['#ff3a22', '#ff8a4a', '#fff0a0']); R(g, 8, 5, 1, 5, OL); R(g, 8, 11, 1, 2, OL); });
    // impact star
    K.star = once('star', 19, 19, (g) => { const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i & 1 ? 3.5 : 8.5; pts.push([9.5 + Math.cos(a) * rr, 9.5 + Math.sin(a) * rr]); } sh3(g, pts, ['#ffb04a', '#fff0a0', '#ffffff']); });
    // burst rays (2 frames), pink and white
    K.burst = [0, 1].map((f) => once('burst' + f, 160, 160, (g) => {
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + f * Math.PI / 14; poly(g, [[80, 80], [80 + Math.cos(a - 0.09) * 82, 80 + Math.sin(a - 0.09) * 82], [80 + Math.cos(a + 0.09) * 82, 80 + Math.sin(a + 0.09) * 82]], i & 1 ? '#ffd0ec' : '#ff6ac0'); }
      for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) { const d = Math.hypot(x - 80, y - 80) / 80; if (bay(x, y) > (1 - d) * 1.3) g.clearRect(x, y, 1, 1); }
    }));
    // crate, cone, hurdle, bench, lamp
    K.crate = once('crate', 16, 16, (g) => { sh3(g, rect(1, 1, 14, 14), WOOD); R(g, 3, 3, 10, 10, WOOD[1]); ln(g, 3, 3, 12, 12, WOOD[0]); ln(g, 3, 4, 11, 12, WOOD[2]); R(g, 2, 2, 12, 1, WOOD[2]); P(g, 2, 2, '#fff0d0'); });
    K.cone = once('cone', 11, 14, (g) => { sh3(g, [[5.5, 0.5], [9, 11], [2, 11]], CONE); R(g, 3, 6, 5, 2, '#ffffff'); P(g, 4, 6, '#ffffff'); sh3(g, rect(1, 11, 9, 2), ['#5a2a0a', '#8a3a0a', '#c8600a']); });
    K.hurdle = once('hurdle', 24, 16, (g) => { sh3(g, rect(2, 3, 2, 12), STONE); sh3(g, rect(20, 3, 2, 12), STONE); R(g, 0, 1, 24, 5, OL); for (let x = 1; x < 23; x++) { R(g, x, 2, 1, 3, ((x >> 2) & 1) ? '#ff4a3a' : '#ffffff'); } R(g, 1, 4, 22, 1, '#a82a1a'); sh3(g, rect(0, 14, 6, 1), STONE); sh3(g, rect(18, 14, 6, 1), STONE); });
    K.lamp = once('lamp', 12, 50, (g) => { R(g, 4, 6, 4, 44, OL); R(g, 5, 6, 2, 44, '#3a4a5a'); R(g, 5, 6, 1, 44, '#6a7a8a'); sh3(g, [[1, 2], [10, 2], [9, 6], [2, 6]], ['#2a3440', '#4a5a6a', '#8a9aaa']); R(g, 3, 6, 6, 2, '#fff0b0'); sh3(g, rect(3, 44, 6, 5), ['#2a3440', '#4a5a6a', '#8a9aaa']); });
    K.bench = once('bench', 30, 14, (g) => { sh3(g, rect(1, 1, 28, 3), WOOD); sh3(g, rect(1, 6, 28, 2), WOOD); sh3(g, rect(3, 8, 2, 5), STONE); sh3(g, rect(25, 8, 2, 5), STONE); });
    K.ac = once('ac', 22, 16, (g) => { sh3(g, rect(1, 3, 20, 12), STONE); for (let x = 4; x < 18; x += 2) R(g, x, 6, 1, 7, STONE[0]); disc(g, 15, 9, 3, STONE[0]); sh3(g, rect(3, 0, 6, 3), STONE); });
    K.tank = once('tank', 24, 34, (g) => { sh3(g, rect(4, 22, 2, 11), STONE); sh3(g, rect(18, 22, 2, 11), STONE); sh3(g, [[3, 6], [21, 6], [21, 22], [3, 22]], WOOD); for (let y = 10; y < 22; y += 5) R(g, 3, y, 18, 1, STONE[0]); sh3(g, [[2, 6], [12, 0], [22, 6]], ['#3a2a3a', '#5a3a4a', '#8a5a5a']); });
  }

  /* ---------- skies and city backdrops ---------- */
  const SKIES = {
    day: { sky: ['#3a84e0', '#5aa2f0', '#86c2fa', '#b4dcff', '#dcf2ff'], far: '#a6c4e6', farW: '#c6dcf2', mid: '#7a9acc', midS: '#6682b6', midW: '#a6c4ec', tree: ['#2a6a44', '#3a8a4e', '#5aac5a'], sun: [276, 30, '#fff2b0', '#fffce8', 10], cl: ['#ffffff', '#e4f2ff', '#b8d4f0'] },
    sunset: { sky: ['#2e2468', '#6a2e80', '#c24a6a', '#ff8a4e', '#ffcc70'], far: '#9a4a78', farW: '#ff9a6a', mid: '#5a2a62', midS: '#4a2256', midW: '#ffc860', tree: ['#2a1838', '#3a2048', '#58305a'], sun: [206, 112, '#ffd890', '#fff4d0', 18], cl: ['#ffd8b8', '#ff9a8a', '#c0607a'] },
    gold: { sky: ['#2e64c0', '#5a8cd8', '#a8acd0', '#f4b890', '#ffe0a0'], far: '#b89ab0', farW: '#ffe8c0', mid: '#706c9c', midS: '#5e5a8a', midW: '#ffd890', tree: ['#2e5a3a', '#3e7a44', '#6a9c50'], sun: [160, 116, '#ffe8a0', '#fffae0', 14], cl: ['#fff4e0', '#ffd8b8', '#d8a8b8'] },
  };
  function sky(m) {
    return once('sky' + m, W, H, (g) => {
      const S = SKIES[m], r = rng(m.length * 31 + 7);
      vgrad(g, 0, 0, W, 142, S.sky); R(g, 0, 142, W, 38, S.tree[0]);
      const [sx, sy, sc, sc2, sr] = S.sun; blob(g, sx, sy, sr * 3, sr * 2.4, sc, 0.9); disc(g, sx, sy, sr, sc); disc(g, sx - 1, sy - 1, sr - 3, sc2);
      // far skyline
      for (let x = -6; x < W;) { const w = 12 + Math.floor(r() * 18), h = 26 + Math.floor(r() * 34), top = 134 - h; R(g, x, top, w, h + 10, S.far);
        for (let yy = top + 3; yy < 132; yy += 4) for (let xx = x + 2; xx < x + w - 2; xx += 3) if (r() < 0.45) P(g, xx, yy, S.farW);
        if (r() < 0.3) R(g, x + (w >> 1), top - 6, 1, 6, S.far); x += w + Math.floor(r() * 4); }
      darken(g, 0, 112, W, 24, 0, 0.5, S.sky[S.sky.length - 1]);
      // mid skyline with lit windows, roof tanks and a little shading
      for (let x = -4; x < W;) { const w = 18 + Math.floor(r() * 22), h = 16 + Math.floor(r() * 30), top = 140 - h;
        R(g, x, top, w, h + 4, S.mid); R(g, x + w - 3, top, 3, h + 4, S.midS); R(g, x, top, w, 1, S.farW);
        for (let yy = top + 4; yy < 136; yy += 5) for (let xx = x + 3; xx < x + w - 4; xx += 4) if (r() < 0.55) R(g, xx, yy, 2, 2, S.midW);
        if (r() < 0.35) { const tx = x + 4 + Math.floor(r() * (w - 10)); R(g, tx, top - 7, 6, 5, S.midS); R(g, tx + 1, top - 2, 1, 2, S.midS); R(g, tx + 4, top - 2, 1, 2, S.midS); R(g, tx, top - 8, 6, 1, S.mid); }
        x += w + 1 + Math.floor(r() * 6); }
      // park tree line
      for (let x = -6; x < W + 6; x += 7 + Math.floor(r() * 5)) { const y = 140 + Math.floor(r() * 4), rr = 6 + Math.floor(r() * 4); disc(g, x, y, rr, S.tree[0]); disc(g, x - 1, y - 1, rr - 1, S.tree[1]); for (let k = 0; k < 5; k++) P(g, x - 3 + Math.floor(r() * 4), y - rr + 2 + Math.floor(r() * 3), S.tree[2]); }
    });
  }
  function clouds(m) {
    return once('cl' + m, 480, 60, (g) => {
      const c = SKIES[m].cl, r = rng(m.length * 13 + 1);
      for (let i = 0; i < 6; i++) { const cx = 20 + i * 80 + r() * 30, cy = 18 + r() * 26, n = 3 + Math.floor(r() * 3);
        const puffs = []; for (let k = 0; k < n; k++) puffs.push([cx + k * 7 - n * 3.5, cy - (k > 0 && k < n - 1 ? 3 + r() * 4 : 0), 5 + r() * 4]);
        for (const [x, y, rr] of puffs) ellipse(g, x, y + 1, rr + 1, rr, c[2]);
        for (const [x, y, rr] of puffs) disc(g, x, y, rr, c[1]);
        for (const [x, y, rr] of puffs) disc(g, x - 1, y - 1, rr - 2, c[0]);
        R(g, cx - n * 3.5 - 4, cy + 4, n * 7 + 6, 2, c[2]); }
    });
  }
  const drift = (g, m, t, y, sp) => { const c = clouds(m), ox = -Math.round((t * sp) % 480); g.drawImage(c, ox, y); g.drawImage(c, ox + 480, y); };

  /* ---------- course pieces ---------- */
  function track(g, y, x0, x1) { // ground: grass lip, red running track face with lanes, curb, grass
    const w = x1 - x0;
    R(g, x0, y - 1, w, 1, OL); R(g, x0, y, w, 3, '#5ac83a'); R(g, x0, y, w, 1, '#b0f08a');
    for (let x = x0; x < x1; x += 3) P(g, x + ((x >> 2) & 1), y + 2, '#3a9a2a');
    R(g, x0, y + 3, w, 1, OL); R(g, x0, y + 4, w, 14, '#c8583a'); R(g, x0, y + 4, w, 1, '#e88a60');
    darken(g, x0, y + 5, w, 13, 0.08, 0.35, '#9a3a24');
    R(g, x0, y + 9, w, 1, '#f8ece4'); R(g, x0, y + 14, w, 1, '#f8ece4');
    R(g, x0, y + 18, w, 1, OL); R(g, x0, y + 19, w, 2, '#d8dce8'); R(g, x0, y + 21, w, 1, '#8a8ea4');
    R(g, x0, y + 22, w, H - y - 22, '#2e7a2e'); darken(g, x0, y + 22, w, H - y - 22, 0.1, 0.7, '#1a4a1e');
    const r = rng(x0 + y); for (let i = 0; i < w / 6; i++) P(g, x0 + r() * w, y + 23 + r() * (H - y - 23), r() < 0.5 ? '#4a9a3a' : '#ffe07a');
  }
  function plank(g, x, y, w) {
    for (const bx of [x + 4, x + w - 7]) { R(g, bx - 1, y + 5, 5, 4, OL); R(g, bx, y + 5, 3, 3, STONE[1]); P(g, bx, y + 5, STONE[2]); }
    R(g, x - 1, y - 1, w + 2, 7, OL); R(g, x, y, w, 5, WOOD[1]); R(g, x, y, w, 1, WOOD[2]); R(g, x, y + 4, w, 1, WOOD[0]);
    for (let i = 12; i < w; i += 13) R(g, x + i, y + 1, 1, 3, WOOD[0]);
    for (let i = 3; i < w; i += 13) P(g, x + i, y + 2, STONE[2]);
    // a chevron strip on the front edge: the course paint
    for (let i = 0; i < w; i += 4) P(g, x + i, y + 3, '#ffe07a');
  }
  function bunting(g, x0, y0, x1, y1, sag, seed) {
    const n = Math.round((x1 - x0) / 9);
    for (let i = 0; i <= n * 3; i++) { const s = i / (n * 3), x = x0 + (x1 - x0) * s, y = y0 + (y1 - y0) * s + Math.sin(s * Math.PI) * sag; P(g, x, y, '#3a3a4a'); }
    for (let i = 0; i < n; i++) { const s = (i + 0.5) / n, x = x0 + (x1 - x0) * s, y = y0 + (y1 - y0) * s + Math.sin(s * Math.PI) * sag, F = FITS[(i + seed) % 8];
      sh3(g, [[x - 3, y], [x + 3, y], [x, y + 6]], F); }
  }
  function arch(g, x0, x1, gy) { // finish arch: striped poles, checkered banner
    for (const x of [x0, x1]) { R(g, x - 2, gy - 66, 5, 66, OL); for (let y = gy - 65; y < gy; y++) R(g, x - 1, y, 3, 1, ((y >> 2) & 1) ? '#ffffff' : '#ff4a3a'); R(g, x - 1, gy - 65, 1, 65, 'rgba(255,255,255,0.35)'); }
    R(g, x0 - 5, gy - 72, x1 - x0 + 11, 15, OL);
    for (let y = 0; y < 13; y++) for (let x = 0; x < x1 - x0 + 9; x++) P(g, x0 - 4 + x, gy - 71 + y, (((x / 3) | 0) + ((y / 3) | 0)) & 1 ? '#1a1a2a' : '#ffffff');
    const mid = (x0 + x1) / 2; R(g, mid - 22, gy - 70, 44, 11, OL); R(g, mid - 21, gy - 69, 42, 9, GOLD); R(g, mid - 21, gy - 69, 42, 1, '#fff0a0'); R(g, mid - 21, gy - 61, 42, 1, '#c89a1a');
    text(g, 'FINISH', mid, gy - 68, '#2a1a08', { a: 'c', sh: null });
    for (let y = 0; y < 18; y++) for (let x = 0; x < 4; x++) P(g, x0 + 10 + x, gy + 1 + y, ((x >> 1) + (y >> 1)) & 1 ? '#1a1a2a' : '#ffffff');
  }
  function roof(g, x, y, w, seed) { // a rooftop seen from the side, down to the bottom
    R(g, x - 1, y - 1, w + 2, H - y + 1, OL); bricks(g, x, y, w, H - y, BR, seed, 12, 5);
    R(g, x - 2, y - 4, w + 4, 5, OL); R(g, x - 1, y - 3, w + 2, 3, '#d89a7a'); R(g, x - 1, y - 3, w + 2, 1, '#ffd0a8'); R(g, x - 1, y - 1, w + 2, 1, '#8a4a40');
    for (let yy = y + 10; yy < H - 6; yy += 14) for (let xx = x + 5; xx < x + w - 8; xx += 12) { R(g, xx - 1, yy - 1, 7, 8, OL); R(g, xx, yy, 5, 6, (xx + yy) % 3 ? '#ffd27a' : '#5a3048'); R(g, xx, yy, 5, 1, '#fff0b0'); R(g, xx + 2, yy, 1, 6, '#8a4a30'); }
    darken(g, x, y + 2, w, H - y - 2, 0.05, 0.55, '#1a0816');
  }

  /* ---------- the screen edge: red glow, hazard stripes, crackling bolts (cached frames) ---------- */
  const EW = 40;
  function edgePic(hi, f) {
    return once('edge' + hi + f, EW, H, (g) => {
      const r = rng(50 + f * 7 + hi * 100);
      for (let y = 0; y < H; y++) for (let x = 0; x < EW - 6; x++) { const d = x / (EW - 7), fl = 0.8 + 0.2 * Math.sin(y * 0.17 + f * 2.1);
        const a = hi ? d * d * 1.05 * fl : d * d * d * 0.55 * fl; if (bay(x + f, y) < a) P(g, x, y, hi && d > 0.75 && bay(x, y + f) < 0.5 ? '#ffb04a' : '#ff3a22'); }
      R(g, EW - 6, 0, 1, H, OL);
      for (let y = 0; y < H; y++) for (let x = EW - 5; x < EW; x++) P(g, x, y, (((x + y + f * 2) >> 2) & 1) ? HOT[1] : '#fff4e8');
      const nb = hi ? 6 : 2;
      for (let b = 0; b < nb; b++) { let x = EW - 6, y = 6 + r() * (H - 12); const L = (hi ? 10 : 4) + r() * (hi ? 22 : 8), pts = [[x, y]];
        while (x > EW - 6 - L) { x -= 2 + r() * 4; y += (r() - 0.5) * 9; pts.push([x, y]); }
        for (let i = 1; i < pts.length; i++) { const [a, c] = [pts[i - 1], pts[i]]; ln(g, a[0], a[1] - 1, c[0], c[1] - 1, '#ff8a3a'); ln(g, a[0], a[1] + 1, c[0], c[1] + 1, '#ff8a3a'); }
        for (let i = 1; i < pts.length; i++) ln(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], '#ffffff');
        if (hi) for (let k = 0; k < 3; k++) P(g, pts[pts.length - 1][0] - r() * 5, pts[pts.length - 1][1] + (r() - 0.5) * 8, '#ffe0a0'); }
    });
  }
  const edge = (g, t, hi) => g.drawImage(edgePic(hi ? 1 : 0, anim(t, hi ? 14 : 6, 3)), W - EW, 0);

  /* ---------- the leash: glowing pink line, leader back to last place, with pulses running along it ---------- */
  function leash(g, x0, y0, x1, y1, t, sag, k) {
    k = k || 1; const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(6, Math.ceil(len / 1.5)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag, sh = anim(t, 10, 4);
    const pts = new Array(n + 1);
    for (let i = 0; i <= n; i++) { const s = i / n, a = (1 - s) * (1 - s), b = 2 * (1 - s) * s, c = s * s, vib = sag < 6 ? Math.sin(s * Math.PI) * Math.sin(t * 31 + s * 22) * 0.8 : 0;
      pts[i] = [Math.round(a * x0 + b * mx + c * x1), Math.round(a * y0 + b * my + c * y1 + vib)]; }
    const gr = 2 * k + 1; g.fillStyle = LEASH[0];
    for (const [X, Y] of pts) for (let dy = -gr; dy <= gr; dy++) { const f = (1 - Math.abs(dy) / (gr + 1)) * 0.5; if (bay(X + sh, Y + dy) < f) g.fillRect(X, Y + dy, 1, 1); }
    g.fillStyle = LEASH[1]; for (const [X, Y] of pts) g.fillRect(X, Y - k, 1, 2 * k + 1);
    g.fillStyle = LEASH[2]; for (const [X, Y] of pts) g.fillRect(X, Y - (k > 1 ? 1 : 0), 1, k);
    for (let q = 0; q < 4; q++) { const s = (t * 0.7 + q / 4) % 1, [X, Y] = pts[Math.round(s * n)]; R(g, X - 2, Y - 1, 5, 3, LEASH[1]); R(g, X - 1, Y - 2, 3, 5, LEASH[1]); R(g, X - 1, Y - 1, 3, 3, '#ffffff'); }
    for (const [X, Y] of [[x0, y0], [x1, y1]]) { R(g, X - 2, Y - 2, 5, 5, OL); R(g, X - 1, Y - 1, 3, 3, LEASH[1]); P(g, X - 1, Y - 1, '#ffffff'); }
  }

  /* ---------- juice ---------- */
  function sparks(g, x, y, t, n, seed, cols, sp, grav) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, v = (0.4 + r() * 0.6) * sp, per = 0.5 + r() * 0.4, life = ((t + r() * per) % per) / per;
      const px = x + Math.cos(a) * v * life, py = y + Math.sin(a) * v * life + (grav || 0) * life * life, c = cols[Math.min(cols.length - 1, Math.floor(life * cols.length))];
      if (life < 0.35) R(g, px, py, 2, 2, c); else P(g, px, py, c); }
  }
  function dust(g, x, y, t, ph) {
    for (let k = 0; k < 3; k++) { const life = (t * 2.5 + ph + k / 3) % 1, px = x - 4 - life * 9, py = y - 2 - life * 4;
      R(g, px, py, life < 0.4 ? 2 : 1, life < 0.4 ? 2 : 1, life < 0.5 ? '#fff0dc' : '#d8b8a0'); }
  }
  function speed(g, x, y, t, col) { for (let k = 0; k < 3; k++) { const o = (t * 70 + k * 9) % 14; R(g, x - 16 - o, y - 14 + k * 4, 5 - (o > 9 ? 2 : 0), 1, col); } }
  function pill(g, x, y, str, col) { const w = tw(str, 1, true); R(g, x - w / 2 - 2, y - 1, w + 4, 8, OL); text(g, str, x - w / 2, y, col, { sm: true, sh: null }); }
  function camTag(g, x, y, t) { const b = bob(t, 5, 1); g.drawImage(K.cam, x - 5, y - 22 + b); pill(g, x + 1, y - 13 + b, 'LAST', '#ffffff'); }
  function warnAt(g, x, y, t) { const k = anim(t, 6, 4); g.drawImage(k === 0 ? tint(K.warn, '#ffffff') : k === 2 ? K.warn2 : K.warn, x - 8, y - 8); }
  const ribbon = (g, y, w, str, col) => { R(g, 160 - w / 2, y, w, 11, OL); R(g, 160 - w / 2 + 1, y + 1, w - 2, 9, 'rgba(20,10,40,0.85)'); R(g, 160 - w / 2 + 1, y + 1, w - 2, 1, LEASH[0]); R(g, 160 - w / 2 + 1, y + 9, w - 2, 1, LEASH[0]); text(g, str, 160, y + 2, col, { a: 'c', sh: null }); };

  /* ---------- HUD ---------- */
  function raceStrip(g, x, y, w, list, last) { // list: [[ci, progress 0..1, out?]]
    panel(g, x, y, w, 16);
    const x0 = x + 8, x1 = x + w - 14; for (let xx = x0; xx < x1; xx += 2) P(g, xx, y + 10, '#5a6a9a'); R(g, x0, y + 8, 1, 5, SOFT);
    g.drawImage(K.flagS, x + w - 12, y + 3);
    list.forEach(([ci, f, out]) => { const hx = Math.round(x0 + f * (x1 - x0)); g.drawImage(K.head(ci, out), hx - 3, y + 6); if (out) g.drawImage(K.xmark, hx - 3, y + 6); });
    const L = list.find((q) => q[0] === last); if (L) { const hx = Math.round(x0 + L[1] * (x1 - x0)); g.drawImage(K.cam, hx - 4, y - 3); }
  }
  function timer(g, x, y, tm, sub) { panel(g, x, y, 56, 26); text(g, tm, x + 28, y + 3, TXT, { a: 'c', s: 2 }); text(g, sub, x + 28, y + 18, SOFT, { a: 'c', sm: true, sh: null, fit: 52 }); }

  /* ---------- scenes (static layers cached once) ---------- */
  const dayPark = () => once('w7', W, H, (g) => {
    // (transparent: the sky and drifting clouds are drawn first)
    g.drawImage(K.lamp, 14, 100); g.drawImage(K.lamp, 206, 100);
    track(g, 150, 0, W);
    plank(g, 66, 118, 48); plank(g, 148, 102, 42);
    g.drawImage(K.bench, 112, 137); g.drawImage(K.crate, 234, 135); g.drawImage(K.crate, 250, 135); g.drawImage(K.crate, 242, 120);
    g.drawImage(K.cone, 196, 137);
  });

  const TH = (f) => (g, t) => {
    const e = THEME.edge, fi = THEME.fill, h = THEME.hot, sm = g.imageSmoothingEnabled;
    THEME.edge = '#5a7ab8'; THEME.fill = 'rgba(8,14,34,0.92)';
    try { init(); g.imageSmoothingEnabled = false; g.globalAlpha = 1; f(g, t); } finally { THEME.edge = e; THEME.fill = fi; THEME.hot = h; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = sm; }
  };

  // the race at the edge (shot 7, and behind the settings)
  function edgeRace(g, t) {
    g.drawImage(sky('day'), 0, 0); drift(g, 'day', t, 18, 5); g.drawImage(dayPark(), 0, 0);
    edge(g, t, true);
    const pM = runP(t, 0), pP = runP(t, 0.3), jy = Math.round(Math.abs(Math.sin(t * 3.2)) * 10);
    const hn = hip(290, 150, 'brake'), hm = hip(40, 150, pM);
    leash(g, hn[0], hn[1], hm[0], hm[1], t, 3);
    dust(g, 40, 150, t, 0); speed(g, 40, 150, t, '#ffffff');
    runner(g, 40, 150, 3, pM, tailF(t, 0));
    runner(g, 94, 118, 1, pP, tailF(t, 0.3)); dust(g, 94, 118, t, 0.4);
    runner(g, 168, 102 - jy, 2, 'jump', tailF(t, 0.6));
    runner(g, 290, 150, 0, 'brake', tailF(t, 0.1));
    sparks(g, 298, 149, t, 10, 3, ['#ffffff', '#ffd07a', '#ff7a3a'], 12, -6);
    camTag(g, 41, 130, t);
    pill(g, 289, 124, '1ST', FITS[0][2]);
  }

  ART[ID] = { shots: [
    { kind: 'title', label: 'Title - Leash across the park', draw: TH((g, t) => {
      g.drawImage(sky('day'), 0, 0); drift(g, 'day', t, 46, 6);
      g.drawImage(once('w1', W, H, (x) => {
        x.drawImage(K.lamp, 112, 60); x.drawImage(K.lamp, 306, 60);
        bunting(x, 118, 64, 312, 64, 10, 0);
        track(x, 150, 0, W);
        plank(x, 150, 112, 46); plank(x, 226, 98, 34);
        x.drawImage(K.cone, 252, 137); x.drawImage(K.crate, 114, 135); x.drawImage(K.hurdle, 196, 135);
      }), 0, 0);
      edge(g, t, anim(t, 1.5, 2) === 1);
      const pM = runP(t, 0), pJ = runP(t, 0.25), jy = Math.round(Math.abs(Math.sin(t * 3)) * 9);
      const hn = hip(290, 150, 'brake'), hm = hip(140, 150, pM);
      leash(g, hn[0], hn[1], hm[0], hm[1], t, 3);
      runner(g, 140, 150, 3, pM, tailF(t, 0)); dust(g, 140, 150, t, 0);
      runner(g, 174, 112 - jy, 1, 'jump', tailF(t, 0.2));
      runner(g, 228, 150, 2, pJ, tailF(t, 0.4)); dust(g, 228, 150, t, 0.5); speed(g, 228, 150, t, '#ffffff');
      runner(g, 290, 150, 0, 'brake', tailF(t, 0.1)); sparks(g, 298, 149, t, 8, 9, ['#ffffff', '#ffd07a', '#ff7a3a'], 10, -5);
      warnAt(g, 288, 116, t); camTag(g, 141, 130, t);
      bigText(g, 'LEASHRUN', 160, 7, 3, LR, LRS);
      ribbon(g, 37, 228, 'THE CAMERA ONLY WATCHES WHO IS LAST.', TAG);
      btn(g, 12, 90, 92, 15, 'PLAY', true);
      btn(g, 12, 109, 92, 13, 'HOW TO PLAY');
      btn(g, 12, 125, 92, 13, 'SETTINGS');
      text(g, '2-4 PLAYERS - ONE SCREEN - NO MERCY', 8, 172, '#e8f4ff');
    }) },
    { kind: 'title', label: 'Title - Sunset rooftops', draw: TH((g, t) => {
      g.drawImage(sky('sunset'), 0, 0); drift(g, 'sunset', t, 50, 4);
      const RF = [[-4, 128, 78], [90, 114, 62], [168, 132, 68], [252, 108, 72]];
      g.drawImage(once('w2', W, H, (x) => {
        RF.forEach(([rx, ry, rw], i) => roof(x, rx, ry, rw, i * 17 + 3));
        x.drawImage(K.ac, 22, 112); x.drawImage(K.tank, 94, 80); x.drawImage(K.ac, 206, 116);
        R(x, 300, 64, 1, 44, '#3a2030'); R(x, 296, 70, 9, 1, '#3a2030'); R(x, 297, 76, 7, 1, '#3a2030'); P(x, 300, 63, '#ff3a3a');
      }), 0, 0);
      edge(g, t, true);
      const pM = runP(t, 0), pJ = runP(t, 0.5), ph = (t * 0.8) % 1, gx = 150 + ph * 26, gy = 112 - Math.sin(ph * Math.PI) * 22 + ph * 18;
      const hn = hip(292, 108, 'brake'), hm = hip(44, 128, pM);
      leash(g, hn[0], hn[1], hm[0], hm[1], t, 12);
      runner(g, 44, 128, 3, pM, tailF(t, 0)); dust(g, 44, 128, t, 0);
      runner(g, 124, 114, 1, pJ, tailF(t, 0.3)); speed(g, 124, 114, t, '#ffd8b8');
      runner(g, gx, gy, 2, 'jump', tailF(t, 0.6));
      runner(g, 292, 108, 0, 'brake', tailF(t, 0.2)); sparks(g, 300, 107, t, 8, 4, ['#ffffff', '#ffd07a', '#ff7a3a'], 10, -5);
      warnAt(g, 290, 74, t); camTag(g, 45, 108, t);
      bigText(g, 'LEASHRUN', 160, 8, 4, RAMPS.ember, RAMPS.emberSh);
      ribbon(g, 46, 194, 'OUTRUN THEM. NOT TOO FAR.', TAG);
      btn(g, 34, 160, 80, 13, 'HOW TO PLAY');
      btn(g, 120, 159, 80, 15, 'PLAY', true);
      btn(g, 206, 160, 80, 13, 'SETTINGS');
    }) },
    { kind: 'title', label: 'Title - Too far ahead', draw: TH((g, t) => {
      g.drawImage(sky('gold'), 0, 0); drift(g, 'gold', t, 40, 5);
      g.drawImage(once('w3', W, H, (x) => { track(x, 150, 0, W); x.drawImage(K.lamp, 90, 100); x.drawImage(K.lamp, 222, 100); x.drawImage(K.bench, 140, 137); }), 0, 0);
      edge(g, t, true);
      const pM = runP(t * 0.9, 0), hn = hip(266, 150, 'brake', false, 2), hm = hip(52, 150, pM, false, 2);
      leash(g, hn[0], hn[1], hm[0], hm[1], t, 7, 2);
      for (let k = 0; k < 4; k++) { const o = (t * 80 + k * 11) % 20; R(g, 20 - o, 112 + k * 7, 8 - (o > 14 ? 4 : 0), 1, '#fff4e0'); }
      runner(g, 52, 150, 3, pM, tailF(t, 0), false, 2);
      for (let k = 0; k < 3; k++) { const life = (t * 2.5 + k / 3) % 1; R(g, 40 - life * 14, 146 - life * 6, 3 - life * 2, 3 - life * 2, '#fff0dc'); }
      runner(g, 266, 150, 0, 'brake', tailF(t, 0.1), false, 2);
      sparks(g, 280, 148, t, 14, 21, ['#ffffff', '#ffe07a', '#ff7a3a'], 18, -8);
      warnAt(g, 262, 96, t); pill(g, 262, 82, 'TOO FAR!', anim(t, 4, 2) ? '#ffffff' : '#ff6a4a');
      bigText(g, 'LEASHRUN', 160, 8, 3, LR, LRS);
      ribbon(g, 37, 204, 'TOO FAR AHEAD AND YOU ARE OUT.', TAG);
      btn(g, 110, 56, 100, 15, 'PLAY', true);
      btn(g, 110, 75, 100, 13, 'CONTINUE');
      btn(g, 110, 91, 100, 13, 'HOW TO PLAY');
      btn(g, 110, 107, 100, 13, 'SETTINGS');
      text(g, 'LONGEST WIN STREAK: JUNO - 4 RACES', 160, 170, '#fff4e0', { a: 'c', sm: true });
    }) },

    { kind: 'menu', label: 'Lobby - 4 runners pick outfits', draw: TH((g, t) => {
      g.drawImage(sky('day'), 0, 0); drift(g, 'day', t, 30, 5); dim(g, 0.62);
      panel(g, 4, 3, 312, 174);
      text(g, 'LOBBY', 12, 8, GOLD, { s: 2 });
      text(g, '3 OF 4 READY', 308, 12, SOFT, { a: 'r' });
      const mini = once('mini', 70, 62, (x) => { vgrad(x, 0, 0, 70, 50, SKIES.day.sky); for (let i = 0; i < 9; i++) { const h = 8 + ((i * 37) % 17); R(x, i * 8 - 2, 46 - h, 7, h + 4, SKIES.day.mid); for (let yy = 49 - h; yy < 46; yy += 4) P(x, i * 8 + 1, yy, SKIES.day.midW); }
        R(x, 0, 49, 70, 1, OL); R(x, 0, 50, 70, 2, '#5ac83a'); R(x, 0, 50, 70, 1, '#b0f08a'); R(x, 0, 52, 70, 1, OL); R(x, 0, 53, 70, 9, '#c8583a'); R(x, 0, 56, 70, 1, '#f8ece4'); });
      const seats = [[0, 'pad', 1, 0], [1, 'keys', 1, 1], [2, 'pad', 0, 2], [3, 'pad', 1, 3]];
      seats.forEach(([ci, dev, ready, sel], i) => {
        const x = 9 + i * 76, y = 26, w = 72, h = 122, F = FITS[sel];
        panel(g, x, y, w, h, i === 2);
        R(g, x + 1, y + 1, w - 2, 11, F[0]); R(g, x + 1, y + 1, w - 2, 1, F[1]);
        text(g, 'P' + (i + 1) + ' ' + NAMES[ci], x + 4, y + 3, '#ffffff', { fit: 50 });
        const ic = dev === 'pad' ? K.pad : K.keys; g.drawImage(ic, x + w - ic.width - 3, y + 3);
        g.drawImage(mini, x + 1, y + 12);
        blob(g, x + w / 2, y + 44, 20, 18, F[1], 0.35);
        const pose = ready ? (anim(t + i * 0.4, 1.5, 2) ? 'cheer' : 'wave') : 'stand';
        runner(g, x + w / 2 + 1, y + 63 + (ready ? 0 : bob(t, 3, 1) * 0), ci, pose, tailF(t, i * 0.3), false, 2, sel);
        // outfit picker
        const ar = i === 2 && anim(t, 3, 2) ? GOLD : SOFT;
        text(g, '<', x + 4, y + 77, ar, { sh: null }); text(g, '>', x + w - 9, y + 77, ar, { sh: null });
        text(g, FITN[sel], x + w / 2, y + 77, F[2], { a: 'c', sh: null });
        for (let k = 0; k < 8; k++) { const sx = x + 5 + k * 8, sy = y + 89;
          if (k === sel) R(g, sx - 2, sy - 2, 9, 9, GOLD);
          R(g, sx - 1, sy - 1, 7, 7, OL); R(g, sx, sy, 5, 5, FITS[k][1]); R(g, sx, sy, 5, 1, FITS[k][2]); R(g, sx + 4, sy + 1, 1, 4, FITS[k][0]);
          if (k !== sel && k < 4) { P(g, sx + 1, sy + 1, OL); P(g, sx + 3, sy + 3, OL); P(g, sx + 2, sy + 2, OL); } }
        const sy = y + 104;
        if (ready) { R(g, x + 2, sy - 1, w - 4, 11, '#123a1e'); R(g, x + 13, sy + 4, 1, 2, OKC); R(g, x + 14, sy + 5, 1, 2, OKC); R(g, x + 15, sy + 2, 1, 4, OKC); R(g, x + 16, sy + 1, 1, 2, OKC); text(g, 'READY', x + w / 2 + 5, sy + 1, OKC, { a: 'c', sh: null }); }
        else { R(g, x + 2, sy - 1, w - 4, 11, '#3a2a10'); text(g, anim(t, 2, 2) ? 'PRESS A' : 'PICK KIT', x + w / 2, sy + 1, GOLD, { a: 'c', sh: null }); }
      });
      btn(g, 9, 155, 106, 13, 'COURSE: CITY PARK');
      btn(g, 119, 155, 64, 13, 'RACES: 5');
      btn(g, 187, 155, 44, 13, 'BACK');
      btn(g, 235, 154, 76, 15, 'START', true);
    }) },
    { kind: 'menu', label: 'Settings', draw: TH((g, t) => {
      edgeRace(g, t); dim(g, 0.68);
      panel(g, 74, 8, 172, 164);
      text(g, 'SETTINGS', 160, 13, GOLD, { a: 'c' });
      ['GAME', 'AUDIO', 'VIDEO', 'PADS'].forEach((s, i) => { const x = 78 + i * 41; panel(g, x, 24, 39, 11, i === 0); text(g, s, x + 19, 26, i === 0 ? GOLD : SOFT, { a: 'c', sh: null, fit: 35 }); });
      const rows = ['LEASH: 1 SCREEN', 'EDGE WARNING: CRACKLE', 'CAMERA: FOLLOW LAST', 'RUN OFF EDGE: OUT', 'TRIPS: LAST 50 M', 'CATCH-UP PULL: LOW', 'SCREEN SHAKE: ON'];
      rows.forEach((s, i) => {
        const y = 40 + i * 13, hot = i === 1;
        if (i === 0) { btn(g, 80, y, 12, 12, '-'); btn(g, 228, y, 12, 12, '+'); btn(g, 95, y, 130, 12, s); return; }
        btn(g, 80, y, 160, 12, s, false, hot);
        if (hot) { R(g, 76, y + 3, 2, 6, GOLD); P(g, 78, y + 5, GOLD); P(g, 78, y + 6, GOLD); }
      });
      // a live sample of the warning, right on the panel
      panel(g, 80, 132, 160, 14); g.drawImage(edgePic(1, anim(t, 14, 3)), EW - 20, 40, 20, 12, 219, 133, 20, 12);
      text(g, 'HOW LOUD THE EDGE WARNS THE LEADER', 83, 135, SOFT, { sm: true, sh: null });
      btn(g, 80, 152, 60, 13, 'RESET');
      btn(g, 180, 152, 60, 13, 'BACK');
    }) },
    { kind: 'menu', label: 'Race results podium', draw: TH((g, t) => {
      g.drawImage(sky('sunset'), 0, 0); drift(g, 'sunset', t, 40, 4);
      g.drawImage(once('w6', W, H, (x) => {
        track(x, 150, 0, W);
        const pod = [[86, 106, '1', [GOLD, '#c89a1a', '#fff0a0']], [46, 120, '2', ['#b8bccb', '#5a5e70', '#ffffff']], [126, 128, '3', ['#c8783a', '#6a3a1a', '#ffd0a0']]];
        blob(x, 86, 118, 64, 40, '#ffd890', 0.45);
        for (const [cx, top, n, md] of pod) { box(x, cx - 18, top, 36, 150 - top, STONE); R(x, cx - 18, top, 36, 3, '#c8583a'); R(x, cx - 18, top, 36, 1, '#e88a60');
          sh3(x, rect(cx - 7, top + 7, 14, 15), [md[1], md[0], md[2]]); text(x, n, cx + 1, top + 8, OL, { a: 'c', s: 2, sh: null }); }
      }), 0, 0);
      const cf = rng(4); for (let i = 0; i < 46; i++) { const x0 = cf() * W, y0 = cf() * 200, sp = 18 + cf() * 26, ci = Math.floor(cf() * 8), ph = cf() * 6;
        const y = ((y0 + t * sp) % 200) - 10, x = x0 + Math.sin(t * 3 + ph) * 4; if (anim(t + ph, 6, 2)) R(g, x, y, 2, 1, FITS[ci][2]); else R(g, x, y, 1, 2, FITS[ci][1]); }
      runner(g, 86, 106, 2, 'cheer', tailF(t, 0)); runner(g, 46, 120, 1, 'wave', tailF(t, 0.3)); runner(g, 126, 128, 3, 'stand', tailF(t, 0.5));
      runner(g, 162, 150, 0, 'sad', 0, true);
      for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; P(g, 162 + Math.cos(a) * 5, 136 + Math.sin(a) * 2, '#ffe07a'); }
      pill(g, 162, 152, 'OUT', '#ff6a4a');
      text(g, 'RACE 3 OF 5', 86, 8, GOLD, { a: 'c', s: 2 });
      text(g, 'JUNO TAKES IT!', 86, 26, TAG, { a: 'c' });
      panel(g, 182, 6, 132, 138);
      text(g, 'RESULTS', 248, 11, GOLD, { a: 'c' });
      text(g, 'WINS', 250, 22, SOFT, { a: 'c', sm: true, sh: null }); text(g, 'TIME', 309, 22, SOFT, { a: 'r', sm: true, sh: null });
      const rows = [[2, '1:12.4', 2], [1, '1:13.0', 1], [3, '1:15.8', 0], [0, 'OUT', 0]];
      rows.forEach(([ci, tm, wins], i) => { const y = 32 + i * 14; if (i === 0) R(g, 184, y - 3, 128, 13, '#3a2a14');
        text(g, String(i + 1), 188, y, i === 0 ? GOLD : SOFT, { sh: null }); g.drawImage(K.head(ci, tm === 'OUT'), 196, y);
        text(g, NAMES[ci], 206, y, i === 0 ? GOLD : FITS[ci][2], { sh: null });
        for (let k = 0; k < 3; k++) R(g, 244 + k * 5, y + 2, 3, 3, k < wins ? FITS[ci][1] : '#2a3050');
        text(g, tm, 309, y, tm === 'OUT' ? '#ff6a4a' : TXT, { a: 'r', sh: null }); });
      R(g, 186, 88, 124, 1, '#2a3a6a');
      text(g, 'AWARDS', 248, 92, GOLD, { a: 'c', sm: true, sh: null });
      [['BEST TRIP', 'JUNO', 2], ['MOST DRAGGED', 'MAGS', 3], ['RAN OFF EDGE', 'NOVA', 0]].forEach(([a, n, ci], i) => { const y = 102 + i * 10;
        text(g, a, 188, y, SOFT, { sm: true, sh: null }); text(g, n, 309, y, FITS[ci][2], { a: 'r', sm: true, sh: null }); });
      text(g, 'NEXT: ROOFTOPS', 248, 134, TXT, { a: 'c', sm: true, sh: null });
      btn(g, 182, 151, 132, 15, 'REMATCH', true);
      btn(g, 8, 160, 44, 13, 'QUIT');
    }) },

    { kind: 'play', label: 'Leader at the crackling edge', draw: TH((g, t) => {
      edgeRace(g, t);
      warnAt(g, 288, 108, t);
      if (anim(t, 3, 2)) bigText(g, 'TOO FAR!', 238, 62, 2, RAMPS.ember, RAMPS.emberSh);
      else bigText(g, 'TOO FAR!', 238, 63, 2, RAMPS.honey, RAMPS.honeySh);
      timer(g, 3, 3, '0:42', 'BEST 1:08');
      raceStrip(g, 64, 3, 150, [[3, 0.42], [1, 0.5], [2, 0.6], [0, 0.78]], 3);
      panel(g, 3, 158, 140, 19, anim(t, 4, 2) === 1); g.drawImage(K.head(0), 7, 164);
      text(g, 'EDGE', 16, 163, '#ffb89a', { sh: null });
      bar(g, 43, 162, 70, 10, 0.92, anim(t, 8, 2) ? '#ff3a22' : '#ff7a3a', '#2a1420'); R(g, 44, 163, 63, 1, '#ffd07a');
      text(g, '92%', 139, 163, '#ffffff', { a: 'r', sh: null });
    }) },
    { kind: 'play', label: 'Knocked off the edge - OUT', draw: TH((g, t) => {
      const cyc = (t * 0.9) % 1, shk = Math.round(Math.sin(t * 57) * 2 * Math.max(0, 1 - cyc * 2.5));
      const world = once('w8', W, H, (x) => {

        x.drawImage(K.lamp, 104, 100);
        track(x, 150, 0, W);
        plank(x, 36, 116, 54); plank(x, 128, 124, 40); plank(x, 196, 100, 50);
        x.drawImage(K.cone, 172, 137); x.drawImage(K.crate, 270, 135); x.drawImage(K.hurdle, 10, 135);
      });
      g.drawImage(sky('day'), 0, 0); drift(g, 'day', t, 20, 5);
      g.drawImage(world, shk, 0);
      edge(g, t, true);
      g.drawImage(K.burst[anim(t, 5, 2)], 318 - 80, 116 - 80);
      ring(g, 310, 118, 6 + cyc * 46, cyc < 0.5 ? '#ffffff' : LEASH[1]); ring(g, 310, 118, 3 + cyc * 26, LEASH[0]);
      // the snapped leash end whipping by the edge
      for (let i = 0; i < 6; i++) { const x = 300 - i * 5, y = 128 + Math.sin(t * 18 + i) * (2 + i) + i * 2; R(g, x, y - 1, 4, 3, LEASH[0]); R(g, x, y, 4, 1, LEASH[2]); }
      sparks(g, 298, 132, t, 10, 31, ['#ffffff', LEASH[1], LEASH[0]], 14, 10);
      // the leash now runs from JUNO, the new leader
      const pJ = runP(t, 0.2), pP = runP(t, 0.5), jy = Math.round(Math.abs(Math.sin(t * 3.4)) * 10);
      const hj = hip(226 + shk, 100, pJ), hm = hip(58 + shk, 116 - jy, 'jump');
      leash(g, hj[0], hj[1], hm[0], hm[1], t, 10);
      runner(g, 58 + shk, 116 - jy, 3, 'jump', tailF(t, 0));
      runner(g, 146 + shk, 124, 1, pP, tailF(t, 0.4)); dust(g, 146 + shk, 124, t, 0.3);
      runner(g, 226 + shk, 100, 2, pJ, tailF(t, 0.7)); speed(g, 226 + shk, 100, t, '#ffffff');
      camTag(g, 59 + shk, 96 - jy, t); pill(g, 226 + shk, 74, 'NEW 1ST', FITS[2][2]);
      // NOVA flies off: tumbling, flashing white at first
      const nx = 290 + cyc * 22, ny = 118 - cyc * 30 + cyc * cyc * 44, tp = turned(rpic(0, 0, 'tumble', anim(t, 9, 2)), cyc * 9, 16);
      put(g, cyc < 0.15 || anim(t, 16, 2) && cyc < 0.3 ? tint(tp, '#ffffff') : tp, nx, ny);
      bigText(g, 'OUT!', 226, 24, 4, RAMPS.ember, RAMPS.emberSh);
      text(g, 'NOVA RAN TOO FAR', 226, 62, '#ffffff', { a: 'c' });
      timer(g, 3, 3, '0:51', 'BEST 1:08');
      raceStrip(g, 64, 3, 110, [[3, 0.5], [1, 0.58], [2, 0.66], [0, 0.8, 1]], 3);
      panel(g, 3, 159, 94, 18); text(g, '3 LEFT', 7, 164, TXT, { sh: null });
      for (let ci = 0; ci < 4; ci++) { g.drawImage(K.head(ci, ci === 0), 46 + ci * 12, 164); if (ci === 0) g.drawImage(K.xmark, 46, 164); }
    }) },
    { kind: 'play', label: 'Final sprint - the trip', draw: TH((g, t) => {
      g.drawImage(sky('sunset'), 0, 0); drift(g, 'sunset', t, 46, 4);
      g.drawImage(once('w9', W, H, (x) => {
        const r = rng(88);
        for (let i = 0; i < 14; i++) { const cx = 234 + i * 6.5 + r() * 3, cy = 136 + r() * 4, F = FITS[Math.floor(r() * 8)], S = SKIN[Math.floor(r() * 4)];
          R(x, cx - 3, cy, 7, 10, OL); R(x, cx - 2, cy + 1, 5, 9, F[1]); R(x, cx - 2, cy + 1, 1, 9, F[2]); disc(x, cx, cy - 3, 3, OL); disc(x, cx, cy - 3, 2, S[1]); P(x, cx - 1, cy - 4, S[2]);
          if (r() < 0.35) { R(x, cx + 2, cy - 9, 1, 6, OL); P(x, cx + 2, cy - 10, F[2]); } }
        for (let bx = 230; bx < W; bx += 18) { R(x, bx - 1, 140, 18, 10, OL); for (let k = 0; k < 16; k++) R(x, bx + k, 141, 1, 8, ((k >> 2) & 1) ? '#ff4a3a' : '#ffffff'); R(x, bx, 141, 16, 1, '#ffd0c8'); }
        track(x, 150, 0, W);
        arch(x, 252, 304, 150);
        bunting(x, 0, 60, 252, 82, 14, 2);
        x.drawImage(K.lamp, 30, 100); x.drawImage(K.cone, 120, 137);
      }), 0, 0);
      edge(g, t, false);
      const pM = runP(t, 0), cyc = (t * 0.8) % 1;
      const hj = hip(214, 150, 'trip'), hm = hip(64, 150, pM);
      leash(g, hj[0], hj[1], hm[0], hm[1], t, 6);
      runner(g, 64, 150, 3, pM, tailF(t, 0)); dust(g, 64, 150, t, 0); speed(g, 64, 150, t, '#ffd8b8');
      runner(g, 214, 150, 2, 'trip', tailF(t, 0.4));
      // PIKE goes flying over the stuck-out leg
      put(g, K.star, 204, 145 + bob(t, 18, 1));
      ring(g, 204, 147, 4 + cyc * 22, cyc < 0.5 ? '#fff0a0' : '#ffb04a');
      sparks(g, 204, 147, t, 10, 12, ['#ffffff', '#ffe07a', '#ffb04a'], 16, 8);
      const px = 186 + cyc * 22, py = 140 - Math.sin(cyc * Math.PI) * 6;
      runner(g, px, py, 1, 'fall', tailF(t, 0.2));
      for (let k = 1; k < 4; k++) R(g, px - 8 - k * 5, py - 6 + k, 4, 1, '#ffd8b8');
      for (let k = 0; k < 4; k++) { const life = (t * 2 + k / 4) % 1; R(g, 196 - life * 14 + k * 3, 148 - life * 5, 2, 2, life < 0.5 ? '#fff0dc' : '#d8b8a0'); }
      bigText(g, 'TRIP!', 196, 94 - Math.round(Math.abs(Math.sin(t * 5)) * 2), 3, RAMPS.honey, RAMPS.honeySh);
      pill(g, 230, 116, '1ST', FITS[2][2]);
      camTag(g, 65, 130, t);
      timer(g, 3, 3, '1:11', 'BEST 1:08');
      raceStrip(g, 64, 3, 150, [[0, 0.8, 1], [3, 0.8], [1, 0.94], [2, 0.95]], 3);
      const hot = anim(t, 3, 2) === 1; panel(g, 90, 160, 140, 16, hot);
      text(g, 'FINAL 50 M - TRIPS ON!', 160, 164, hot ? GOLD : TXT, { a: 'c', sh: null });
    }) },
  ] };
})();
