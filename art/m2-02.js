(() => {
  const ID = 'm2-02';
  const W = 320, H = 180, PI = Math.PI, TAU = PI * 2, WT = 104; // WT: where the far river bank meets the water

  /* ---------- palette ---------- */
  const WD = ['#5a3016', '#a0642e', '#dc9a56'], WDH = '#ffd8a0';         // raft wood: dark, main, light, glint
  const LOG = ['#3a2010', '#5e3a1c', '#8a5a2e'], ROPE = ['#9a8860', '#e8d8a8'];
  const IRON = ['#262a36', '#4a5266', '#8a94a8'];
  const FINC = ['#2a3a4c', '#6a7e92', '#c0d0dc'];
  const SHK = ['#1e3448', '#466a84', '#8ab0c8'], BELLY = '#d8e4e8';
  const ROCK = ['#2a323c', '#56606e', '#8c98a6'], MOSS = '#4a8a3a';
  const CLOTH = ['#b8a482', '#efe2c4', '#fffaf0'];
  const SHIRT = '#f4f0e4', SHIRT2 = '#bcb6a8', STRIPE = '#2a3a7a', BOOT = '#4a2a18';
  const SKINS = [['#a8603a', '#e8a070', '#ffd0a8'], ['#6a3a20', '#a8683e', '#d8986a'], ['#b87850', '#f0c090', '#ffe4c4']];
  const TXT = '#f0f8ff', BTX = '#d8ecf4', SOFT = '#9ac0d0', TAG = '#ffe8b0', OKC = '#7aff9a', CYAN = '#8ae8ff', BAD = '#ff6a5a';
  const WOODR = ['#ffffff', '#fff0c8', '#ffd27a', '#f8a848', '#d8782a', '#a04a18', '#5a260c'], WOODSH = '#140806';
  const NAMES = ['ODA', 'REX', 'LULU', 'KIP', 'MAYA', 'BOZ', 'TESS', 'NIKO'];
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  /* ---------- small helpers ---------- */
  const rc = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const circ = (cx, cy, r, n) => { n = n || 14; const o = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; };
  const seg = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2; return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]; };
  function ln(g, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1; let e = dx + dy; g.fillStyle = c;
    for (let n = 0; n < 999; n++) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  function inside(pts, X, Y) { let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins; } return ins; }
  // a shaded, outlined shape: light rim top-left, dark rim bottom-right, main inside
  function sh3(g, pts, r, noOL) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    for (let py = Math.floor(y0) - 1; py <= Math.ceil(y1) + 1; py++) for (let px = Math.floor(x0) - 1; px <= Math.ceil(x1) + 1; px++) {
      const X = px + 0.5, Y = py + 0.5; let col;
      if (inside(pts, X, Y)) { if (!inside(pts, X - 1, Y) || !inside(pts, X, Y - 1)) col = r[2]; else if (!inside(pts, X + 1, Y) || !inside(pts, X, Y + 1)) col = r[0]; else col = r[1]; }
      else if (!noOL && (inside(pts, X + 1, Y) || inside(pts, X - 1, Y) || inside(pts, X, Y + 1) || inside(pts, X, Y - 1))) col = OL; else continue;
      g.fillStyle = col; g.fillRect(px, py, 1, 1);
    }
  }
  // per-pixel painting through ImageData (fast; init only). fn(x, y) -> '#rrggbb' or null
  const hexes = new Map();
  const rgb = (h) => { let v = hexes.get(h); if (!v) { v = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; hexes.set(h, v); } return v; };
  function paint(w, h, fn) {
    const [c, x] = mk(w, h); const id = x.createImageData ? x.createImageData(w, h) : null;
    if (!id || !id.data || id.data.length < w * h * 4) return c;
    const d = id.data;
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) { const col = fn(xx, y); if (!col) continue; const v = rgb(col), i = (y * w + xx) * 4; d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255; }
    x.putImageData(id, 0, 0); return c;
  }
  const hsh = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const grad = (cols, f, x, y) => { const n = cols.length - 1, tt = Math.max(0, Math.min(0.999, f)) * n, i = Math.floor(tt); return bay(x, y) < tt - i ? cols[Math.min(n, i + 1)] : cols[i]; };
  const S = (k, x) => Math.sin(TAU * k * x / 640); // periodic over 640 px
  function btn(g, x, y, w, h, label, main, hot) {
    if (main) { drawBtn(g, { x, y, w, h, label, main: true }, hot); return; }
    panel(g, x, y, w, h, hot); text(g, label, x + w / 2, y + Math.floor((h - 7) / 2), hot ? '#ffffff' : BTX, { a: 'c', fit: w - 4 });
  }
  const dim = (g, a) => { g.fillStyle = 'rgba(2,8,16,' + a + ')'; g.fillRect(0, 0, W, H); };
  const scroll = (g, pic, off, y) => { const o = -(((Math.round(off) % 640) + 640) % 640); g.drawImage(pic, o, y); g.drawImage(pic, o + 640, y); };

  /* ---------- the brawler: chunky sailor, striped shirt, team bandana with long tails, team cape ---------- */
  const PO = {
    idle: { fb: [-3, 0], ff: [2, 0], hb: [-4, -9], hf: [3, -9], cape: 'hang' },
    run0: { fb: [-6, -2], ff: [4, 0], hb: [-6, -12], hf: [5, -13], cape: 'stream', hx: 1 },
    run1: { fb: [-2, 0], ff: [3, -3], hb: [3, -12], hf: [-4, -11], cape: 'stream', hx: 1 },
    windup: { fb: [-5, 0], ff: [4, 0], hb: [-4, -24], hf: [-3, -25], cape: 'stream', tool: [[-3, -24], [-15, -37]] },
    whack: { fb: [-6, 0], ff: [5, 0], hb: [7, -15], hf: [8, -14], cape: 'stream', hx: 1, tool: [[7, -15], [26, -11]] },
    hammer0: { dy: 3, fb: [-5, 0], ff: [4, 0], hb: [2, -10], hf: [4, -22], cape: 'hang', mallet: 0 },
    hammer1: { dy: 3, fb: [-5, 0], ff: [4, 0], hb: [3, -9], hf: [8, -9], cape: 'hang', mallet: 1, hx: 1 },
    fly: { fb: [-5, -3], ff: [3, -6], hb: [-8, -24], hf: [6, -25], cape: 'up', rot: -0.7, oh: 1 },
    fall: { fb: [-5, -2], ff: [4, -1], hb: [-8, -25], hf: [7, -24], cape: 'up', oh: 1 },
    cheer: { fb: [-3, 0], ff: [3, 0], hb: [-5, -26], hf: [6, -26], cape: 'hang' },
    brace: { dy: 2, fb: [-7, 0], ff: [6, 0], hb: [-10, -16], hf: [10, -17], cape: 'stream' },
    hold: { fb: [-3, 0], ff: [2, 0], hb: [-1, -11], hf: [3, -12], cape: 'hang', tool: [[3, -12], [-5, -31]] },
  };
  const CAPES = {
    hang: (w) => [[-1, -18], [-5, -17], [-8, -7 + w], [-5, -5], [-1, -8]],
    stream: (w) => [[-1, -18], [-6, -18], [-12, -16 + w], [-16, -11 - w], [-11, -9], [-6, -10 + w], [-1, -11]],
    up: (w) => [[-1, -16], [-4, -19], [-5, -27 + w], [-10, -29], [-9, -22 - w], [-5, -14]],
  };
  const FW = 64, FH = 60, FX = 32, FY = 48;
  function brawlerParts(ci, pose, f) {
    const p = PO[pose], T = TEAMS[ci], SK = SKINS[ci % 3], dy = p.dy || 0, hx = p.hx || 0, w = f ? 1 : -1, o = (q) => [q[0], q[1]];
    const sb = [-2 + hx * 0.5, -16 + dy], sf = [1 + hx * 0.5, -16 + dy], hb = o(p.hb), hf = o(p.hf);
    const hipB = [-2, -7 + dy], hipF = [1, -7 + dy], hc = [0.5 + hx, -21 + dy];
    const parts = [];
    // cape (behind everything) + its fold
    const cp = CAPES[p.cape](w).map(([x, y]) => [x + hx * 0.5, y + dy]);
    parts.push([cp, T[1]]);
    { const mx = cp.reduce((a, q) => a + q[0], 0) / cp.length, my = cp.reduce((a, q) => a + q[1], 0) / cp.length; parts.push([cp.map(([x, y]) => [mx + (x - mx) * 0.55 - 0.7, my + (y - my) * 0.55 - 0.7]), T[2], true]); }
    // the back arm
    parts.push([seg(sb, hb, 2.4), SK[0]]);
    // tool behind (wind-up plank) goes behind the head
    if (p.tool && pose === 'windup') parts.push([seg(p.tool[0], p.tool[1], 4.4), WD[1]]);
    // legs and boots
    parts.push([seg(hipB, p.fb, 3), SK[0]], [seg(hipF, p.ff, 3), SK[1]]);
    parts.push([rc(p.fb[0] - 2, p.fb[1] - 2, 4, 2), BOOT], [rc(p.ff[0] - 1, p.ff[1] - 2, 5, 2), BOOT]);
    // body: shorts + striped shirt
    parts.push([rc(-4 + hx * 0.5, -9 + dy, 8, 4), T[0]]);
    parts.push([rc(-4 + hx * 0.5, -17 + dy, 8, 9), SHIRT]);
    // head + bandana + tails
    parts.push([circ(hc[0], hc[1], 4.6, 16), SK[1]]);
    parts.push([[[hc[0] - 5, hc[1] - 1], [hc[0] - 4, hc[1] - 4], [hc[0] - 1, hc[1] - 5.6], [hc[0] + 3, hc[1] - 5], [hc[0] + 5, hc[1] - 2], [hc[0] + 5, hc[1] - 1]], T[1]]);
    const tl = p.cape === 'up' ? [[hc[0] - 4, hc[1] - 3], [hc[0] - 7, hc[1] - 8 + w], [hc[0] - 5, hc[1] - 9], [hc[0] - 3, hc[1] - 4]]
      : [[hc[0] - 4, hc[1] - 3], [hc[0] - 10, hc[1] - 4 + w], [hc[0] - 10, hc[1] - 1 - w], [hc[0] - 4, hc[1] - 1]];
    parts.push([tl, T[1]]);
    // the front arm
    parts.push([seg(sf, hf, 2.4), SK[1]]);
    // tools in front
    if (p.tool && pose !== 'windup') parts.push([seg(p.tool[0], p.tool[1], 4.4), WD[1]]);
    if (p.mallet === 0) parts.push([seg([4, -21 + dy], [1, -31 + dy], 2), WD[1]], [rc(-3, -35 + dy, 8, 5), LOG[1]]);
    if (p.mallet === 1) parts.push([seg([8, -9 + dy], [13, -3 + dy], 2), WD[1]], [rc(10, -2 + dy - 1, 7, 5), LOG[1]]);
    // inner details (no outline)
    parts.push([rc(-4 + hx * 0.5, -17 + dy, 8, 1), '#ffffff', true]);
    for (const yy of [-15, -12]) parts.push([rc(-4 + hx * 0.5, yy + dy, 8, 1), STRIPE, true]);
    parts.push([rc(-4 + hx * 0.5, -9 + dy, 8, 1), T[2], true], [rc(-1 + hx * 0.5, -9 + dy, 2, 1), GOLD, true]);
    parts.push([rc(hc[0] - 3, hc[1] - 5, 5, 1), T[2], true], [rc(hc[0] - 5, hc[1] - 2, 2, 1), T[0], true]);
    parts.push([rc(hc[0] + 2, hc[1] - 1, 1, 2), OL, true], [rc(hc[0] - 3, hc[1] + 1, 2, 1), SK[0], true], [rc(hc[0] - 2, hc[1] - 3, 2, 1), SK[2], true]);
    if (p.oh) parts.push([rc(hc[0] + 2, hc[1] + 2, 2, 2), '#5a1a1a', true]); else parts.push([rc(hc[0] + 2, hc[1] + 2, 2, 1), '#7a3a2a', true]);
    if (p.tool) { const [a, b] = p.tool, n = [(b[0] - a[0]) * 0.1, (b[1] - a[1]) * 0.1]; parts.push([seg([a[0] + n[0] * 2, a[1] + n[1] * 2 - 1], [b[0] - n[0], b[1] - n[1] - 1], 1), WD[2], true], [rc(b[0] - n[0] * 2 - 0.5, b[1] - n[1] * 2 - 0.5, 1, 1), IRON[2], true], [seg([b[0] - n[0] * 0.6, b[1] - n[1] * 0.6], b, 3), WDH, true]); }
    if (p.mallet === 0) parts.push([rc(-3, -35 + dy, 8, 1), LOG[2], true], [rc(1, -35 + dy, 1, 5), IRON[2], true]);
    if (p.mallet === 1) parts.push([rc(10, -3 + dy, 7, 1), LOG[2], true], [rc(13, -3 + dy, 1, 5), IRON[2], true]);
    parts.push([rc(hf[0] - 1, hf[1] - 1, 2, 2), SK[2], true]);
    return parts;
  }
  const FIG = {}, FIGL = {};
  function fig(g, x, y, ci, pose, f, left) { const c = (left ? FIGL : FIG)[ci + pose + (f & 1)]; g.drawImage(c, Math.round(x) - FX, Math.round(y) - FY); }
  const runP = (t, ph) => (anim(t + ph, 8, 2) ? 'run1' : 'run0');
  const capeF = (t, ph) => anim(t + ph, 7, 2);

  /* ---------- the world caches ---------- */
  let K = null;
  const MOODS = {};
  const PAL = {
    day: { back: ['#7ad0ec', '#4ab0d8', '#2a88bc', '#1a6098', '#123e70'], front: ['#3aa0cc', '#2a80b4', '#1a6098', '#123e70', '#0c2a52'], foam: '#ffffff', foam2: '#c8f4ff', streak: '#a8e8fa', glint: '#ffffff' },
    dusk: { back: ['#f0a06a', '#c8687a', '#8a4a7a', '#4a3068', '#261c4a'], front: ['#9a5a7a', '#6a4074', '#46306a', '#2a2054', '#18143a'], foam: '#fff0d8', foam2: '#f8b8a0', streak: '#ffc890', glint: '#fff0c0' },
    gorge: { back: ['#5aa0aa', '#3a8094', '#24607a', '#164460', '#0c2c46'], front: ['#3a8a9a', '#286c84', '#1a506c', '#123a56', '#0a2440'], foam: '#ffffff', foam2: '#c0ecf4', streak: '#d0f4fa', glint: '#ffffff' },
  };
  function waterBack(P, rough) {
    return paint(640, 76, (x, y) => {
      const f = y / 76; let c = grad(P.back, f * 1.05, x, y);
      if (y < 2) c = y === 0 ? P.back[2] : (bay(x, y) < 0.5 ? P.back[1] : P.back[2]);
      const s = hsh(Math.floor(x / (10 + y * 0.4)), y);
      if (s < 0.06 + rough * 0.06 && (x + y * 7) % 5 !== 0) c = P.streak;
      else if (s > 0.985 - rough * 0.03) c = P.foam2;
      return c;
    });
  }
  function waterFront(P, fr, rough) {
    return paint(640, 64, (x, y) => {
      const top = 3 + Math.round(1.6 * Math.sin(TAU * 10 * x / 640 + fr * TAU / 3) + (0.9 + rough) * Math.sin(TAU * 23 * x / 640 - fr * TAU / 3));
      if (y < top) return null;
      const d = y - top;
      if (d === 0) return bay(x, y) < 0.8 ? P.foam : P.foam2;
      if (d === 1) return bay(x, y) < 0.5 + rough * 0.3 ? P.foam2 : P.front[0];
      if (d === 2 && rough && bay(x + fr, y) < 0.4) return P.foam2;
      let c = grad(P.front, (d - 2) / 58, x, y);
      const s = hsh(Math.floor((x + fr * 3) / (8 + d * 0.5)), y);
      if (s < 0.05 + rough * 0.07) c = d < 20 ? P.streak : P.front[1];
      return c;
    });
  }
  function skyDay() {
    const c = paint(W, WT + 8, (x, y) => grad(['#3a7ee0', '#56a8f4', '#86ccfa', '#c0eaff', '#e8f8ff'], y / (WT + 8), x, y));
    const g = c.getContext('2d');
    for (const [x, y, w] of [[50, 20, 26], [230, 14, 34], [140, 34, 18], [300, 40, 20]]) { blob(g, x, y + 3, w, 6, '#a8d4f0', 1.6); blob(g, x, y, w * 0.9, 7, '#ffffff', 1.5); blob(g, x - w * 0.3, y - 3, w * 0.45, 5, '#ffffff', 1.5); R(g, x - w * 0.7, y + 5, w * 1.3, 1, '#c8e4f8'); }
    return c;
  }
  function farDay() {
    return paint(640, WT, (x, y) => {
      const t2 = 40 + 8 * S(3, x) + 5 * S(7, x + 40) + 2 * S(17, x);
      const t1 = 58 + 9 * S(2, x) + 6 * S(5, x + 90) + 3 * S(13, x + 7), sl = (58 + 9 * S(2, x + 1) + 6 * S(5, x + 91) + 3 * S(13, x + 8)) - t1;
      if (y >= t1) {
        const d = y - t1; if (d < 1) return '#ffd8a0'; if (d < 3) return '#f0b070';
        let c = (Math.floor((y + S(4, x) * 3) / 6) & 1) ? '#c8784a' : '#d8885a';
        if (sl > 0.15 && bay(x, y) < 0.6) c = '#a85e3a';
        if (y > WT - 18 && bay(x, y) < (y - (WT - 18)) / 18 * 0.7) c = '#8a8aa8';
        return c;
      }
      if (y >= t2) return y - t2 < 1 ? '#d8ecf8' : (bay(x, y) < 0.4 ? '#a8c4e0' : '#94b4d6');
      return null;
    });
  }
  function nearDay(trees, bank) {
    const [c, g] = mk(640, WT); const r = rng(9);
    for (let i = 0; i < 64; i++) {
      const cx = i * 10 + r() * 6, h = 14 + r() * 18, b = WT - 5;
      for (const ox of [0, -640, 640]) {
        const x = cx + ox; if (x < -20 || x > 660) continue;
        for (let k = 0; k < 3; k++) { const ty = b - h + k * h * 0.28, wd = 4 + k * 2.2; polyOL(g, [[x, ty], [x + wd, ty + h * 0.42], [x - wd, ty + h * 0.42]], trees[0]); }
        for (let k = 0; k < 3; k++) { const ty = b - h + k * h * 0.28, wd = 4 + k * 2.2; poly(g, [[x, ty + 1], [x - wd + 1, ty + h * 0.42 - 0.5], [x - 0.5, ty + h * 0.42 - 0.5]], trees[1]); P(g, x - 1, ty + 2, trees[2]); }
        R(g, x - 1, b - 2, 2, 3, '#3a2414');
      }
    }
    R(g, 0, WT - 6, 640, 1, OL); R(g, 0, WT - 5, 640, 5, bank[1]); R(g, 0, WT - 5, 640, 1, bank[2]);
    for (let x = 0; x < 640; x++) { if (hsh(x, 3) < 0.3) P(g, x, WT - 3, bank[0]); if (hsh(x, 4) < 0.2) P(g, x, WT - 2, bank[2]); if (hsh(x, 5) < 0.25) P(g, x, WT - 6, trees[1]); }
    return c;
  }
  function skyDusk() {
    const c = paint(W, WT + 8, (x, y) => grad(['#1c1238', '#3a1a4a', '#7a2a5a', '#c84a4a', '#f88a4a', '#ffc070'], y / (WT + 8), x, y));
    const g = c.getContext('2d');
    blob(g, 214, 78, 46, 30, '#ffb060', 1); disc(g, 214, 82, 17, '#ffd890'); disc(g, 213, 81, 14, '#fff2c0');
    for (const [x, y, w] of [[60, 30, 40], [150, 18, 30], [280, 44, 36], [110, 56, 24]]) { blob(g, x, y, w, 4, '#5a2050', 1.4); R(g, x - w * 0.6, y + 2, w * 1.1, 1, '#e86a5a'); }
    return c;
  }
  function farDusk() {
    return paint(640, WT, (x, y) => {
      const t1 = 62 + 10 * S(2, x + 30) + 6 * S(6, x) + 2 * S(19, x), t2 = 50 + 7 * S(3, x + 200) + 4 * S(9, x);
      if (y >= t1) return y - t1 < 1 ? '#ff9a6a' : (bay(x, y) < 0.25 ? '#4a1e4a' : '#3e1a42');
      if (y >= t2) return y - t2 < 1 ? '#e86a6a' : (bay(x, y) < 0.5 ? '#7a3058' : '#6a2a52');
      return null;
    });
  }
  function skyGorge() { return paint(W, WT + 8, (x, y) => grad(['#5a7a8a', '#8aa8b0', '#bcd4d4'], y / (WT + 8), x, y)); }
  function farGorge() {
    return paint(640, WT, (x, y) => {
      const t1 = 8 + 10 * S(3, x) + 6 * S(8, x + 50) + 3 * S(21, x), sl = (8 + 10 * S(3, x + 1) + 6 * S(8, x + 51) + 3 * S(21, x + 1)) - t1;
      const fall = (x % 160) >= 60 && (x % 160) < 64 && y > t1 + 6;
      if (fall) return ((y + x) % 4 === 0) ? '#a8d0dc' : '#e8f8ff';
      if (y >= t1) {
        let c = (Math.floor(y / 9 + S(5, x)) & 1) ? '#3e5060' : '#46586a';
        if (hsh(Math.floor(x / 3), Math.floor(y / 7)) < 0.12) c = '#2a3a48';
        if (sl < -0.2 && bay(x, y) < 0.5) c = '#5e7284';
        if (y - t1 < 1) c = '#7a9070';
        if (y > WT - 24 && bay(x, y) < (y - (WT - 24)) / 24 * 0.9) c = '#9ab4bc';
        return c;
      }
      return null;
    });
  }
  function nearGorge() {
    const [c, g] = mk(640, WT); const r = rng(21);
    for (let i = 0; i < 26; i++) {
      const cx = i * 25 + r() * 10, w = 10 + r() * 12, h = 6 + r() * 10, b = WT - 2;
      for (const ox of [0, -640, 640]) { const x = cx + ox; if (x < -30 || x > 670) continue;
        sh3(g, [[x - w, b], [x - w * 0.7, b - h * 0.7], [x - w * 0.2, b - h], [x + w * 0.5, b - h * 0.8], [x + w, b]], ROCK); R(g, x - w * 0.5, b - h, w * 0.7, 1, MOSS); }
    }
    return c;
  }

  function init() {
    if (K) return; K = {};
    for (let ci = 0; ci < 8; ci++) for (const pose in PO) for (let f = 0; f < 2; f++) {
      const [c, g] = mk(FW, FH); build(g, FX, FY, PO[pose].rot || 0, 1, brawlerParts(ci, pose, f)); FIG[ci + pose + f] = c; FIGL[ci + pose + f] = flip(c);
    }
    // moods: sky, far, near, back water, 3 front water frames
    MOODS.day = { sky: skyDay(), far: farDay(), near: nearDay(['#1a4a30', '#2e7a44', '#6ab85a'], ['#5a4228', '#8a6a42', '#c8a070']) };
    MOODS.dusk = { sky: skyDusk(), far: farDusk(), near: nearDay(['#140c22', '#2a1a3a', '#8a4a6a'], ['#1a1020', '#3a2238', '#c86a5a']) };
    MOODS.gorge = { sky: skyGorge(), far: farGorge(), near: nearGorge() };
    for (const m in MOODS) { const rough = m === 'gorge' ? 1 : 0; MOODS[m].back = waterBack(PAL[m], rough); MOODS[m].front = [0, 1, 2].map((f) => waterFront(PAL[m], f, rough)); MOODS[m].P = PAL[m]; }
    // plank tiles (8 x 10: 3 rows of top face, then the end grain; OL seam on the right)
    const plank = (v) => { const [c, x] = mk(8, 10); R(x, 0, 0, 8, 10, OL); R(x, 0, 1, 7, 3, WD[2]); R(x, 0, 1, 7, 1, WDH);
      P(x, 1 + v * 2, 2, WD[1]); P(x, 2 + v * 2, 2, WD[1]); P(x, 5 - v, 3, WD[1]); R(x, 0, 4, 7, 5, WD[1]); R(x, 0, 4, 1, 5, WD[2]); R(x, 0, 4, 7, 1, '#c07a3a');
      R(x, 2, 5, 3, 3, WD[0]); P(x, 3, 6, v ? WD[2] : WD[1]); R(x, 0, 8, 7, 1, WD[0]); return c; };
    K.plank = [plank(0), plank(1)];
    { const [c, x] = mk(8, 10); x.drawImage(K.plank[1], 0, 0); ln(x, 1, 4, 3, 6, OL); ln(x, 3, 6, 2, 8, OL); P(x, 5, 3, OL); P(x, 4, 2, OL); P(x, 6, 0, WDH); P(x, 2, 7, WDH); K.crack = c; }
    { const [c, x] = mk(9, 12); x.drawImage(K.plank[0], 0, 0); R(x, 2, 10, 1, 2, IRON[2]); R(x, 5, 10, 1, 2, IRON[2]); K.loose = turned(c, -0.22, 48); }
    { const [c, x] = mk(8, 5); R(x, 0, 0, 8, 5, OL); R(x, 0, 0, 8, 4, LOG[1]); R(x, 0, 0, 8, 1, LOG[2]); P(x, 3, 2, LOG[0]); K.beam = c; }
    { const [c, x] = mk(8, 5); x.drawImage(K.beam, 0, 0); R(x, 2, 0, 3, 4, ROPE[1]); R(x, 4, 0, 1, 4, ROPE[0]); P(x, 2, 1, ROPE[0]); P(x, 3, 3, ROPE[0]); K.rope = c; }
    // a loose plank floating / a held plank icon
    { const [c, x] = mk(26, 8); sh3(x, rc(1, 2, 23, 4), WD); R(x, 3, 3, 18, 1, WDH); P(x, 21, 4, IRON[2]); P(x, 5, 5, WD[0]); K.drift = c; for (let k = 0; k < 12; k++) turned(c, k / 12 * TAU, 12); }
    K.plankIcon = sprite(['LLLLLLL', 'MMMDMMM', 'DDDDDDD'], { L: WDH, M: WD[2], D: WD[1] });
    // shark fin (moving right) and its wake
    { const [c, x] = mk(14, 12); sh3(x, [[2, 10], [3, 5], [3, 1], [5, 1], [8, 5], [12, 10]], FINC); P(x, 4, 3, '#ffffff'); R(x, 6, 7, 2, 1, '#e8a0a0'); K.fin = c; K.finL = flip(c); }
    K.wake = [0, 1].map((f) => { const [c, x] = mk(26, 5); for (let i = 0; i < 26; i++) { const yy = 2 + Math.round(Math.sin(i * 0.7 + f * 2) * 0.8); if ((i + f) % 3) P(x, i, yy, i > 18 ? '#ffffff' : '#d0f4ff'); if (i > 14 && (i + f) % 2) P(x, i, yy - 1, '#ffffff'); } R(x, 18, 3, 8, 1, '#ffffff'); return c; });
    K.wakeL = K.wake.map(flip);
    // the big shark (title 3)
    { const [c, g] = mk(126, 60), dx = 12, dy = 14, m = (pts) => pts.map(([x, y]) => [x + dx, y + dy]);
      build(g, 0, 0, 0, 1, [
        [m([[12, 20], [0, 4], [5, 3], [18, 17]]), SHK[1]], [m([[12, 21], [1, 36], [6, 36], [18, 24]]), SHK[0]],
        [m([[48, 7], [56, -10], [61, -10], [68, 6]]), SHK[1]],
        [m([[14, 20], [26, 12], [50, 6], [80, 8], [98, 15], [104, 20], [97, 26], [78, 31], [50, 32], [26, 29]]), SHK[1]],
        [m([[60, 27], [52, 41], [57, 41], [72, 29]]), SHK[0]],
        [m([[30, 25], [60, 28], [88, 25], [100, 22], [95, 27], [78, 31], [50, 32], [28, 29]]), BELLY, true],
        [m([[28, 14], [50, 8], [78, 10], [92, 14], [76, 12], [50, 11], [30, 16]]), SHK[2], true],
        [m([[58, -6], [60, -9], [61, 2], [59, 4]]), SHK[2], true],
        ...[76, 79, 82].map((gx) => [m(rc(gx, 15, 1, 7)), SHK[0], true]),
        [m(circ(91, 16, 2.6, 10)), '#ffffff', true], [m(rc(91, 15, 2, 2)), OL, true], [m([[86, 12], [94, 12], [94, 13], [86, 14]]), OL, true],
        [m([[84, 25], [101, 21], [101, 23], [86, 27]]), '#3a0a14', true],
        ...[86, 89, 92, 95, 98].map((tx) => [m([[tx, 25 - (tx - 84) * 0.22], [tx + 2, 25 - (tx - 84) * 0.22], [tx + 1, 27 - (tx - 84) * 0.22]]), '#ffffff', true]),
        [m([[40, 14], [46, 20], [45, 21], [39, 15]]), '#e8a0a8', true], [m([[45, 14], [39, 20], [40, 21], [46, 15]]), '#e8a0a8', true],
      ]); K.shark = c; }
    // splash (3 frames), foam collar (2), rocks
    K.splash = [0, 1, 2].map((f) => { const [c, g] = mk(30, 26), r = rng(5 + f);
      for (let i = 0; i < 16; i++) { const a = -PI / 2 + (r() - 0.5) * 2.2, d = 4 + r() * (10 + f * 4), x = 15 + Math.cos(a) * d * 0.9, y = 22 + Math.sin(a) * d * (1.1 - f * 0.15) + f * 2; R(g, x - 1, y - 1, 3, 3, OL); R(g, x, y, 2, 2, r() < 0.5 ? '#ffffff' : '#c8f4ff'); }
      sh3(g, [[5, 25], [9, 18 + f], [15, 14 + f * 2], [21, 18 + f], [25, 25]], ['#8ad8f0', '#d8f8ff', '#ffffff']); return c; });
    K.foam = [0, 1].map((f) => { const [c, g] = mk(36, 9); for (let y = 0; y < 9; y++) for (let x = 0; x < 36; x++) { const d = ((x - 18) / 18) ** 2 + ((y - 4.5) / 4.5) ** 2; if (d < 1 && d > 0.25 && bay(x + f * 2, y + f) < (1 - d) * 2) P(g, x, y, d > 0.6 ? '#d0f4ff' : '#ffffff'); } return c; });
    K.rock = [[[2, 16], [5, 6], [12, 1], [21, 3], [27, 10], [28, 16]], [[1, 14], [6, 5], [14, 3], [19, 8], [20, 14]]].map((pts, i) => { const [c, g] = mk(32, 18); sh3(g, pts, ROCK); R(g, 7 + i, 4 + i, 6, 1, MOSS); P(g, 10, 7, '#c0ccd8'); return c; });
    // props: sail, cannon, shark cage
    { const [c, g] = mk(34, 46); sh3(g, rc(6, 1, 3, 44), WD); sh3(g, rc(4, 4, 26, 3), WD);
      sh3(g, [[10, 8], [27, 8], [31, 18], [29, 30], [10, 34]], CLOTH);
      R(g, 11, 18, 18, 4, '#d84a3a'); R(g, 11, 18, 18, 1, '#ff7a6a'); R(g, 12, 22, 17, 1, '#8a2a1a');
      R(g, 14, 25, 6, 5, '#c89a5a'); for (let k = 0; k < 6; k += 2) { P(g, 14 + k, 25, '#6a4a2a'); P(g, 14 + k, 29, '#6a4a2a'); }
      ln(g, 12, 10, 12, 32, '#ffffff'); ln(g, 29, 8, 33, 44, ROPE[0]); P(g, 7, 2, WDH); K.sail = c; }
    { const [c, g] = mk(38, 26); sh3(g, [[6, 12], [30, 12], [32, 20], [4, 20]], WD); R(g, 8, 14, 20, 1, WDH);
      sh3(g, [[2, 7], [26, 3], [34, 3], [34, 12], [26, 12], [3, 14]], IRON); R(g, 26, 2, 3, 11, IRON[2]); R(g, 26, 2, 1, 11, '#ffffff'); R(g, 33, 5, 1, 5, OL); R(g, 8, 7, 14, 1, '#b8c0d0');
      orb(g, 10, 20, 4, LOG); orb(g, 26, 20, 4, LOG); P(g, 10, 20, IRON[2]); P(g, 26, 20, IRON[2]);
      R(g, 1, 6, 2, 2, '#ffd23a'); P(g, 0, 5, '#ffffff'); K.cannon = c; }
    { const [c, g] = mk(32, 36); sh3(g, rc(2, 4, 28, 30), IRON, false); R(g, 5, 7, 22, 24, 'rgba(0,0,0,0)'); g.clearRect(5, 7, 22, 24);
      for (let x = 7; x < 27; x += 4) { R(g, x - 1, 7, 3, 24, OL); R(g, x, 7, 1, 24, IRON[2]); }
      sh3(g, rc(1, 2, 30, 4), IRON); sh3(g, rc(1, 31, 30, 4), IRON); R(g, 3, 3, 26, 1, '#c8d0dc');
      sh3(g, rc(13, 16, 6, 6), ['#9a6a10', '#ffd23a', '#fff0a0']); P(g, 16, 19, OL); K.cage = c; }
    // juice: burst rays (2), impact star, ring
    K.burst = [0, 1].map((f) => paint(120, 120, (x, y) => { const dx = x - 60, dy = y - 60, d = Math.hypot(dx, dy) / 60; if (d > 1 || bay(x, y) > (1 - d) * 1.4) return null; const a = (Math.atan2(dy, dx) / TAU + 1) * 16 + f * 0.5; return (a % 1) < 0.45 ? ((Math.floor(a) & 1) ? '#ffd23a' : '#ffb04a') : null; }));
    { const [c, g] = mk(19, 19), pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, rr = i & 1 ? 3 : 8; pts.push([9.5 + Math.cos(a) * rr, 9.5 + Math.sin(a) * rr]); } sh3(g, pts, ['#ffb04a', '#fff0a0', '#ffffff']); K.star = c; }
    // HUD icons: team heads, devices
    K.head = (ci, out) => sprite(['.BBBB.', 'BBBBBB', 'SSSKS.', 'SSSSS.', '.SSS..'], out ? { B: '#3a4a5a', S: '#5a6a78', K: OL } : { B: TEAMS[ci][1], S: SKINS[ci % 3][1], K: OL });
    K.pad = sprite(['.GGGGG.', 'GWGGGRG', 'WWWGRGB', 'GWGGGYG', 'GG...GG'], { G: '#8aa0b0', W: '#e8f4f8', R: '#ff4a5a', B: '#3aa8ff', Y: '#e8e03a' });
    K.keys = sprite(['KKKKKKKKK', 'KWKWKWKWK', 'KKKKKKKKK', 'KKWWWWWKK'], { K: '#5a7080', W: '#e8f4f8' });
    K.drop = sprite(['.C.', 'CWC', '.C.'], { C: '#8ae8ff', W: '#ffffff' });
    // underwater (title 3)
    K.seat = paint(69, 44, (xx, yy) => yy < 30 ? grad(['#2a6a9a', '#3a88b8', '#5aa8d0'], yy / 30, xx, yy) : yy === 30 ? '#ffffff' : yy === 31 ? (bay(xx, yy) < 0.5 ? '#c8f4ff' : '#2a80b4') : grad(['#2a80b4', '#1a6098', '#123e70'], (yy - 31) / 13, xx, yy));
    K.cardBg = paint(88, 52, (xx, yy) => grad(['#3a1e44', '#5a2a52', '#7a3a5a'], yy / 52, xx, yy));
    { const [c, g] = mk(120, 110); blob(g, 60, 55, 56, 52, '#6a4410', 0.9); blob(g, 60, 50, 36, 34, '#8a5a14', 0.7); K.glow = c; }
    { const [c, g] = mk(120, 90); blob(g, 60, 60, 58, 26, '#ff9a5a', 0.55); blob(g, 60, 52, 30, 30, '#ffd27a', 0.2); K.glow2 = c; }
    K.sharkUp = turned(K.shark, -0.55, 48);
    { const [c, g] = mk(16, 16); orb(g, 8, 8, 6, LOG); R(g, 2, 6, 13, 1, IRON[1]); R(g, 2, 10, 13, 1, IRON[1]); P(g, 5, 4, WDH); K.barrel = c; }
    K.under = paint(W, 110, (x, y) => {
      let c = grad(['#2a90b8', '#1a6a98', '#0e4a78', '#08305a', '#061e40'], y / 110, x, y);
      const ray = ((x + y * 0.5) % 64 + 64) % 64; if (ray < 9 && bay(x, y) < 0.32 * (1 - y / 100)) c = '#5ac0e0';
      const bed = 96 + Math.round(3 * Math.sin(x * 0.07) + 2 * Math.sin(x * 0.19));
      if (y >= bed) { c = y === bed ? '#3a5a5a' : (hsh(x >> 1, y >> 1) < 0.2 ? '#2a4044' : '#16262e'); if (hsh(x, y) < 0.04) c = '#5a7a70'; }
      return c;
    });
    // waterfall overlay (title 2): the valley beyond, the lip and the drop; 3 frames
    K.falls = [0, 1, 2].map((f) => paint(72, 76, (x, y) => {
      const edge = 7 + Math.round(y * 0.16 + Math.sin(y * 0.35 + f) * 0.8);
      if (x > edge + 1) { // the valley far below, misty
        let c = grad(['#b8607a', '#8a4070', '#5e2a5e', '#3a1a48'], y / 76, x, y);
        const tl = 44 + Math.round(3 * Math.sin(x * 0.4) + 2 * Math.sin(x * 1.3));
        if (y > tl) c = (hsh(x >> 1, y) < 0.3) ? '#3a1e44' : '#2a1636';
        const m = Math.max(0, 1 - (x - edge) / 30) * Math.max(0, (y - 30) / 46);
        if (bay(x, y) < m * 1.3) c = m > 0.5 ? '#fff0e8' : '#f0b8b0';
        return c;
      }
      if (x > edge) return '#ffffff';
      if (x < 2) return x === 0 ? OL : '#6a3058';
      const s2 = ((y - f * 3 + Math.floor(hsh(x, 1) * 9)) % 9 + 9) % 9;
      let c = s2 < 3 ? '#fff4e8' : s2 < 6 ? '#f8c0a8' : '#c8788a';
      if (y > 56 && bay(x, y) < (y - 56) / 14) c = '#ffffff';
      return c;
    }));
  }

  /* ---------- the raft ----------
     list: one char a plank. '1','2' whole, 'c' cracked, 'l' loose (lifted), '0' gone. tilt: px down per plank.
     returns the deck-top y per plank (feet go there). */
  function raft(g, x, y, list, tilt, t) {
    const n = list.length, tops = []; tilt = tilt || 0;
    for (let i = 0; i < n; i++) tops.push(Math.round(y + tilt * (i - (n - 1) / 2)));
    // beams under each run
    for (let i = 0; i < n; i++) { if (list[i] === '0') continue; const px = x + i * 8; g.drawImage((i % 3 === 1) ? K.rope : K.beam, px, tops[i] + 9); if (i === 0 || list[i - 1] === '0') R(g, px - 2, tops[i] + 9, 2, 5, OL); if (i === n - 1 || list[i + 1] === '0') R(g, px + 8, tops[i] + 9, 2, 5, OL); }
    for (let i = 0; i < n; i++) {
      const ch = list[i], px = x + i * 8, py = tops[i];
      if (ch === '0') { P(g, px + 2, py + 9, IRON[2]); P(g, px + 5, py + 10, IRON[1]); continue; }
      if (ch === 'l') { const lift = 2 + (anim(t, 5, 2)); put(g, K.loose, px + 4, py + 5 - lift); continue; }
      g.drawImage(ch === 'c' ? K.crack : K.plank[ch === '2' ? 1 : 0], px, py);
      if (i === 0 || list[i - 1] === '0' || list[i - 1] === 'l') R(g, px - 1, py, 1, 10, OL);
    }
    return tops.map((v) => v + 3);
  }
  const deckCount = (list) => [...list].filter((c) => c !== '0').length;

  /* ---------- scene pieces ---------- */
  function river(g, t, mood, spd, dy) {
    const M = MOODS[mood]; dy = dy || 0;
    g.drawImage(M.sky, 0, 0);
    scroll(g, M.far, t * 3 * spd, dy); scroll(g, M.near, t * 9 * spd, dy);
    scroll(g, M.back, t * 16 * spd, WT + dy);
    const r = rng(3); for (let i = 0; i < 10; i++) { const x = ((r() * 360 - t * 30 * spd) % 360 + 360) % 360 - 20, y = WT + dy + 4 + r() * 30; if (anim(t + i * 0.3, 3, 2)) R(g, x, y, 3, 1, M.P.glint); }
  }
  const front = (g, t, mood, wl, spd) => { const M = MOODS[mood]; scroll(g, M.front[anim(t, 6, 3)], t * 30 * spd, wl - 3); };
  function fin(g, cx, cy, rx, ry, t, ph, sp) {
    const a = t * sp + ph, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, right = Math.sin(a) < 0;
    g.drawImage((right ? K.wakeL : K.wake)[anim(t + ph, 6, 2)], Math.round(x) - (right ? 22 : 4), Math.round(y) - 3);
    g.drawImage(right ? K.fin : K.finL, Math.round(x) - 7, Math.round(y) - 11);
    R(g, x - 6, y, 12, 1, '#ffffff');
  }
  const finsBack = (g, t, cx, cy, rx, ry, list) => list.forEach(([ph, sp]) => { if (Math.sin(t * sp + ph) < 0) fin(g, cx, cy, rx, ry, t, ph, sp); });
  const finsFront = (g, t, cx, cy, rx, ry, list) => list.forEach(([ph, sp]) => { if (Math.sin(t * sp + ph) >= 0) fin(g, cx, cy, rx, ry, t, ph, sp); });
  function splinters(g, cx, cy, t, seed, n, sp) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) { const a = -PI * 0.1 - r() * PI * 0.9, v = (0.4 + r() * 0.8) * sp, ph = r(), age = ((t * 1.6 + ph) % 1), x = cx + Math.cos(a) * v * age * 30, y = cy + Math.sin(a) * v * age * 30 + age * age * 26;
      const c = r() < 0.5 ? WD[2] : WDH; if (r() < 0.5) { R(g, x - 1, y - 1, 4, 3, OL); R(g, x, y, 2, 1, c); } else { R(g, x - 1, y - 1, 3, 4, OL); R(g, x, y, 1, 2, c); } }
  }
  function drips(g, cx, cy, t, seed, n) { const r = rng(seed); for (let i = 0; i < n; i++) { const ph = r(), x = cx + (r() - 0.5) * 12, age = (t * 1.3 + ph) % 1; P(g, x, cy + age * 14, age < 0.6 ? '#c8f4ff' : '#5ac0e0'); } }
  function ring(g, cx, cy, rx, ry, col, n) { for (let i = 0; i < n; i++) { const a = i / n * TAU; P(g, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, col); } }
  function plus(g, x, y, c) { R(g, x - 2, y, 5, 1, c); R(g, x, y - 2, 1, 5, c); }

  /* ---------- HUD pieces ---------- */
  function aliveBox(g, x, y, out, blink, t) {
    const n = 8 - out.length; panel(g, x, y, 80, 22);
    text(g, 'ALIVE', x + 4, y + 3, GOLD, { sm: true, sh: null }); text(g, n + '/8', x + 76, y + 3, TXT, { a: 'r', sm: true, sh: null });
    for (let ci = 0; ci < 8; ci++) { const o = out.includes(ci), xx = x + 3 + ci * 9, yy = y + 12;
      if (ci === blink && anim(t, 4, 2)) continue;
      g.drawImage(K.head(ci, o), xx, yy); if (o) { ln(g, xx + 1, yy + 1, xx + 6, yy + 6, BAD); ln(g, xx + 6, yy + 1, xx + 1, yy + 6, BAD); } }
  }
  function roundBox(g, x, y, rnd, speed, t) {
    panel(g, x, y, 72, 22); text(g, 'ROUND ' + rnd, x + 4, y + 3, GOLD, { sh: null }); text(g, 'OF 5', x + 68, y + 4, SOFT, { a: 'r', sm: true, sh: null });
    const k = anim(t, 8, 6);
    for (let i = 0; i < 4; i++) { const cx = x + 5 + i * 5, col = i === k % 4 ? '#ffffff' : CYAN; R(g, cx, y + 13, 1, 5, col); R(g, cx + 1, y + 14, 1, 3, col); P(g, cx + 2, y + 15, col); }
    text(g, 'RIVER ' + speed, x + 68, y + 13, CYAN, { a: 'r', sm: true, sh: null });
  }
  function raftBar(g, x, y, n, hot, t) {
    const h = hot && anim(t, 3, 2); panel(g, x, y, 150, 13, h);
    g.drawImage(K.plankIcon, x + 3, y + 4); text(g, 'RAFT', x + 14, y + 3, h ? GOLD : TXT, { sh: null });
    for (let k = 0; k < 24; k++) R(g, x + 42 + k * 3, y + 4, 2, 5, k < n ? (n <= 4 ? '#ff8a4a' : WD[2]) : '#1e3240');
    text(g, n + '/24', x + 146, y + 3, n <= 4 ? BAD : TXT, { a: 'r', sh: null });
  }

  const TH = (f) => (g, t) => {
    const e = THEME.edge, fi = THEME.fill, h = THEME.hot;
    THEME.edge = '#7a5a3a'; THEME.fill = 'rgba(6,18,28,0.92)';
    try { init(); g.imageSmoothingEnabled = false; g.globalAlpha = 1; f(g, t); } finally { THEME.edge = e; THEME.fill = fi; THEME.hot = h; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  };

  /* ---------- the round-4 raft (play shots), kept one list so the counts match the HUD ---------- */
  const R4A = '12121c2l1201212102c1212';      // plank swing
  const R4L = '2121c', R4R = 'l21c12';         // split in the rapids
  const R4T = '1c2';                           // last two

  ART[ID] = { shots: [
    { kind: 'title', label: 'Title - Rapids at noon', draw: TH((g, t) => {
      const spd = 1, wl = 146;
      river(g, t, 'day', spd);
      finsBack(g, t, 214, 150, 96, 9, [[0.6, 0.9], [3.5, 0.9]]);
      const by = bob(t, 2.4, 1), tops = raft(g, 132, 136 + by, '12121c2l121c21', 0, t);
      g.drawImage(K.sail, 140, tops[1] - 45);
      fig(g, 152, tops[2], 4, 'hold', capeF(t, 0.2));
      fig(g, 180, tops[6], 0, 'whack', capeF(t, 0));
      const fx = 214 + bob(t, 5, 1), fy = tops[10] - 10 - Math.abs(bob(t, 4, 2));
      fig(g, fx, fy, 1, 'fly', capeF(t, 0.4), true);
      g.drawImage(K.star, 199, tops[6] - 30 + bob(t, 18, 1));
      splinters(g, 206, tops[6] - 22, t, 7, 8, 1);
      fig(g, 236, tops[12], 3, anim(t, 4, 2) ? 'hammer1' : 'hammer0', capeF(t, 0.7), true);
      fig(g, 254, tops[13], 6, 'cheer', capeF(t, 0.5));
      front(g, t, 'day', wl, spd);
      finsFront(g, t, 214, 150, 96, 9, [[0.6, 0.9], [3.5, 0.9]]);
      put(g, turned(K.drift, t * 0.8, 12), 270 + ((t * 12) % 30), 166 + bob(t, 2, 1));
      bigText(g, 'RAFTBRAWL', 160, 8, 3, WOODR, WOODSH);
      text(g, 'EVERY PLANK YOU RIP SINKS EVERYONE.', 160, 38, TAG, { a: 'c' });
      btn(g, 14, 62, 100, 15, 'PLAY', true);
      btn(g, 14, 81, 100, 13, 'HOW TO PLAY');
      btn(g, 14, 97, 100, 13, 'SETTINGS');
      text(g, '2-8 PLAYERS - ONE COUCH', 14, 168, TXT);
    }) },
    { kind: 'title', label: 'Title - Over the falls at sunset', draw: TH((g, t) => {
      const spd = 1.4, wl = 132;
      river(g, t, 'dusk', spd);
      const by = bob(t, 3, 1), tops = raft(g, 168, 123 + by, '2121c121l2', 0.6, t);
      g.drawImage(K.cannon, 168, tops[0] - 24);
      fig(g, 206, tops[4], 0, 'brace', capeF(t, 0.1));
      fig(g, 222, tops[6], 4, 'windup', capeF(t, 0.3), true);
      fig(g, 190, tops[2] - 2 - Math.abs(bob(t, 5, 2)), 5, 'cheer', capeF(t, 0.6));
      finsBack(g, t, 96, 158, 60, 6, [[1, 0.8]]);
      front(g, t, 'dusk', wl, spd);
      finsFront(g, t, 96, 158, 60, 6, [[1, 0.8]]);
      put(g, turned(K.drift, 0.1 + t * 0.3, 12), 150 + ((t * 9) % 40), 150 + bob(t, 2, 1));
      g.drawImage(K.falls[anim(t, 10, 3)], 250, WT);
      const fy = 118 + ((t * 26) % 30), fx = 272 + ((t * 8) % 8);
      fig(g, fx, fy, 1, 'fall', capeF(t * 2, 0), true);
      fig(g, 296, 100 + ((t * 22 + 12) % 34), 7, 'fly', capeF(t * 2, 0.5));
      put(g, turned(K.drift, t * 3, 12), 262 + ((t * 10) % 14), 128 + ((t * 30) % 40));
      bigText(g, 'RAFTBRAWL', 94, 10, 3, WOODR, WOODSH);
      text(g, 'BUILD IT. BREAK IT. DONT FALL IN.', 10, 40, TAG);
      btn(g, 14, 58, 104, 15, 'PLAY', true);
      btn(g, 14, 77, 104, 13, 'CONTINUE');
      btn(g, 14, 93, 104, 13, 'SETTINGS');
      g.drawImage(K.head(0), 14, 168); text(g, 'BEST STREAK: ODA - 3 ROUNDS', 24, 168, TAG, { sm: true });
    }) },
    { kind: 'title', label: 'Title - Under the raft', draw: TH((g, t) => {
      const wl = 90, dy = wl - WT - 8;
      river(g, t, 'day', 0.8, dy);
      const tops = raft(g, 168, wl - 9 + bob(t, 2.4, 1), '121c12l21', 0, t);
      fig(g, 184, tops[2], 2, 'brace', capeF(t, 0));
      fig(g, 206, tops[5], 5, 'whack', capeF(t, 0.3), true);
      fig(g, 226, tops[7], 3, 'hold', capeF(t, 0.5), true);
      front(g, t, 'day', wl, 0.8);
      g.drawImage(K.under, 0, wl + 6);
      R(g, 0, wl + 6, W, 1, '#5ac0e0');
      // under the raft: barrel floats and a trailing rope
      const ry = wl + 6 + bob(t, 2.4, 1);
      [176, 200, 224].forEach((bx, i) => g.drawImage(K.barrel, bx, ry - 2 + (i & 1)));
      for (let k = 0; k < 22; k++) P(g, 244 + Math.round(Math.sin(t * 2 + k * 0.4) * (k / 7)) + k * 0.3, ry + 4 + k, k & 1 ? ROPE[0] : ROPE[1]);
      // seaweed
      for (const [sx, h] of [[16, 22], [24, 14], [292, 26], [300, 16], [6, 12], [312, 18]]) for (let k = 0; k < h; k++) P(g, sx + Math.round(Math.sin(t * 2 + k * 0.3 + sx) * (k / 8)), 178 - k, k % 3 ? '#2a7a4a' : '#4aa85a');
      // sinking planks and a sinking brawler (REX), bubbles up
      put(g, turned(K.drift, 0.5 + Math.sin(t) * 0.2, 12), 100, 116 + bob(t, 1.5, 2));
      put(g, turned(K.drift, 2.4 + Math.sin(t * 0.8) * 0.2, 12), 270, 128 + bob(t + 1, 1.2, 2));
      put(g, turned(K.drift, 1.2, 12), 300, 144);
      const sy = 124 + bob(t, 1.8, 2); fig(g, 62, sy, 1, 'fall', capeF(t, 0.2));
      const r = rng(8); for (let i = 0; i < 10; i++) { const ph = r(), age = (t * 0.7 + ph) % 1, bx = 64 + Math.sin(age * 9 + i) * 3 + (i % 3) * 2, byy = sy - 30 - age * 36; if (byy > wl + 9) { R(g, bx - 1, byy - 1, 3, 3, '#5ac0e0'); P(g, bx, byy, '#ffffff'); } }
      // the shark patrols below
      const ph = t * 0.45, sxx = 150 + Math.sin(ph) * 70, right = Math.cos(ph) > 0, spic = right ? K.shark : flip(K.shark);
      g.drawImage(spic, Math.round(sxx - 63), 104 + bob(t, 1.2, 2));
      bigText(g, 'RAFTBRAWL', 160, 6, 3, RAMPS.sea, RAMPS.seaSh);
      text(g, 'FALL IN AND YOU ARE OUT.', 160, 35, TAG, { a: 'c' });
      btn(g, 34, 158, 80, 13, 'HOW TO PLAY');
      btn(g, 120, 157, 80, 15, 'PLAY', true);
      btn(g, 206, 158, 80, 13, 'SETTINGS');
    }) },

    { kind: 'menu', label: 'Lobby - 8 seats on the raft', draw: TH((g, t) => {
      river(g, t, 'day', 0.5); front(g, t, 'day', 150, 0.5); dim(g, 0.62);
      panel(g, 6, 4, 308, 172);
      text(g, 'CREW', 14, 9, GOLD, { s: 2 });
      text(g, '7 OF 8 READY', 306, 13, SOFT, { a: 'r' });
      const devs = ['pad', 'pad', 'keys', 'pad', 'pad', 'pad', 'keys', 'pad'], ready = [1, 1, 1, 0, 1, 1, 1, 1];
      const poses = ['brace', 'cheer', 'idle', 'idle', 'run0', 'cheer', 'idle', 'brace'];
      for (let i = 0; i < 8; i++) {
        const x = 12 + (i % 4) * 75, y = 28 + Math.floor(i / 4) * 61, w = 71, hh = 57, T = TEAMS[i];
        panel(g, x, y, w, hh, i === 0);
        g.drawImage(K.seat, x + 1, y + 12);
        const b = bob(t + i * 0.4, 2.5, 1), tops = raft(g, x + 20, y + 34 + b, i % 2 ? '1c21' : '2l12', 0, t + i * 0.2);
        if (i === 3) { fig(g, x + w / 2, tops[1], i, 'idle', capeF(t, i * 0.3));
          const bl = anim(t, 3, 2); text(g, '<', x + 6, y + 22 + bl, GOLD); text(g, '>', x + w - 11, y + 22 + bl, GOLD); }
        else fig(g, x + w / 2 + 2, tops[1], i, poses[i], capeF(t, i * 0.3), i % 2 === 1 && poses[i] === 'hold');
        R(g, x + 1, y + 1, w - 2, 11, T[0]); R(g, x + 1, y + 1, w - 2, 1, T[1]);
        text(g, 'P' + (i + 1) + ' ' + NAMES[i], x + 4, y + 3, '#ffffff', { fit: 52 });
        const ic = devs[i] === 'pad' ? K.pad : K.keys; g.drawImage(ic, x + w - ic.width - 3, y + 3);
        if (ready[i]) { const ty = y + 48; R(g, x + 2, ty - 1, w - 4, 9, '#123a1e'); R(g, x + 14, ty + 3, 1, 2, OKC); R(g, x + 15, ty + 4, 1, 2, OKC); R(g, x + 16, ty + 1, 1, 4, OKC); R(g, x + 17, ty, 1, 2, OKC); text(g, 'READY', x + w / 2 + 5, ty, OKC, { a: 'c', sh: null }); }
        else { R(g, x + 2, y + 47, w - 4, 9, '#3a2a10'); text(g, anim(t, 2, 2) ? 'PICK CAPE' : 'PRESS A', x + w / 2, y + 48, TAG, { a: 'c', sh: null }); }
      }
      btn(g, 12, 155, 62, 13, 'ROUNDS: 5');
      btn(g, 78, 155, 92, 13, 'RIVER: PINE RUN');
      btn(g, 174, 155, 40, 13, 'BACK');
      btn(g, 220, 154, 88, 15, 'CAST OFF', true);
    }) },
    { kind: 'menu', label: 'Settings - river rules', draw: TH((g, t) => {
      river(g, t, 'day', 1);
      const tops = raft(g, 84, 136, R4A, 0, 0.4);
      fig(g, 120, tops[4], 4, 'run0', 0); fig(g, 172, tops[11], 0, 'windup', 1); fig(g, 228, tops[18], 5, 'brace', 0, true);
      front(g, t, 'day', 146, 1);
      dim(g, 0.68);
      panel(g, 74, 6, 172, 168);
      text(g, 'SETTINGS', 160, 11, GOLD, { a: 'c' });
      ['RULES', 'AUDIO', 'VIDEO', 'PADS'].forEach((s, i) => { const x = 78 + i * 41; panel(g, x, 21, 39, 11, i === 0); text(g, s, x + 19, 23, i === 0 ? GOLD : SOFT, { a: 'c', sh: null, fit: 35 }); });
      const rows = ['RIVER SPEED-UP: +20%', 'START RAFT: 24 PLANKS', 'ROUNDS: 5', 'LOOSE PLANKS: SOME', 'SHARKS: CIRCLING', 'NEW PART: LOSER PICKS', 'SCREEN SHAKE: ON'];
      rows.forEach((s, i) => {
        const y = 37 + i * 13, hot = i === 0;
        if (i === 2) { btn(g, 80, y, 12, 12, '-'); btn(g, 228, y, 12, 12, ''); plus(g, 234, y + 5, BTX); btn(g, 95, y, 130, 12, s); return; }
        btn(g, 80, y, 160, 12, s, false, hot);
        if (hot) { R(g, 76, y + 3, 2, 6, GOLD); P(g, 78, y + 5, GOLD); P(g, 78, y + 6, GOLD); }
      });
      // a tiny preview of the hot row: the river speeding up round by round
      panel(g, 80, 139, 160, 14);
      ['1', '2', '3', '4', '5'].forEach((n, i) => { const x = 84 + i * 31; text(g, 'R' + n, x, 142, i === 3 ? GOLD : SOFT, { sm: true, sh: null }); const len = 4 + i * 3; R(g, x + 10, 145, len, 1, i === 3 ? '#ffffff' : CYAN); P(g, x + 10 + len, 144, CYAN); P(g, x + 10 + len, 146, CYAN); });
      text(g, 'THE RIVER GETS FASTER EACH ROUND.', 160, 129, SOFT, { a: 'c', sm: true, sh: null });
      btn(g, 80, 157, 56, 13, 'RESET');
      btn(g, 184, 157, 56, 13, 'BACK');
    }) },
    { kind: 'menu', label: 'Loser picks the next raft part', draw: TH((g, t) => {
      river(g, t, 'dusk', 0.6); front(g, t, 'dusk', 160, 0.6); dim(g, 0.55);
      bigText(g, 'LULU PICKS', 160, 4, 2, RAMPS.leaf, RAMPS.leafSh);
      text(g, 'LULU SANK FIRST IN ROUND 3. BOLT ON A PART.', 160, 25, TAG, { a: 'c', fit: 300 });
      const cards = [['SAIL', K.sail, 'WIND SHOVES THE RAFT', 'GRAB THE MAST'], ['CANNON', K.cannon, '1 SHOT A ROUND', 'KNOCKS PLANKS LOOSE'], ['SHARK CAGE', K.cage, 'HIDE INSIDE FOR 5 S', 'ONE AT A TIME']];
      const hotI = 1;
      cards.forEach(([nm, pic, l1, l2], i) => {
        const x = 12 + i * 102, y = 38 + (i === hotI ? bob(t, 3, 1) - 2 : 0), w = 94, h = 98, hot = i === hotI;
        if (hot) g.drawImage(K.glow, x + w / 2 - 60, y - 6);
        panel(g, x, y, w, h, hot);
        R(g, x + 1, y + 1, w - 2, 11, hot ? '#5a4010' : '#1a3040');
        text(g, nm, x + w / 2, y + 3, hot ? GOLD : TXT, { a: 'c', sh: null });
        
        g.drawImage(K.cardBg, x + 3, y + 14);
        for (let k = 0; k < 3; k++) g.drawImage(K.plank[k & 1], x + w / 2 - 12 + k * 8, y + 56);
        R(g, x + w / 2 - 13, y + 56, 1, 10, OL);
        g.drawImage(pic, Math.round(x + w / 2 - pic.width / 2), y + 58 - pic.height);
        text(g, l1, x + w / 2, y + 71, BTX, { a: 'c', sm: true, sh: null, fit: w - 6 });
        text(g, l2, x + w / 2, y + 80, SOFT, { a: 'c', sm: true, sh: null, fit: w - 6 });
        text(g, hot ? 'PICKED' : i === 0 ? 'ON RAFT: 1' : 'NEW', x + w / 2, y + 88, hot ? OKC : '#6a8a9a', { a: 'c', sm: true, sh: null });
      });
      if (anim(t, 3, 2)) { const x = 12 + hotI * 102; R(g, x - 3, 36 + bob(t, 3, 1), 3, 3, GOLD); R(g, x + 94, 36 + bob(t, 3, 1), 3, 3, GOLD); }
      // LULU, soaked, and the timer
      panel(g, 12, 142, 92, 32);
      fig(g, 30, 170, 2, 'idle', capeF(t, 0)); drips(g, 30, 146, t, 4, 5);
      text(g, 'LULU', 44, 147, TEAMS[2][2], { sh: null }); text(g, 'SOAKED', 44, 157, SOFT, { sm: true, sh: null });
      text(g, 'PICK IN 0:07', 158, 150, TXT, { a: 'c' });
      text(g, 'WINS: ODA 1 REX 1 MAYA 1', 158, 163, SOFT, { a: 'c', sm: true });
      btn(g, 216, 148, 92, 15, 'BOLT IT ON', true);
    }) },

    { kind: 'play', label: 'Plank swing - WHACK!', draw: TH((g, t) => {
      const spd = 1.6, wl = 144, fk = (t * 1.4) % 1, shake = fk < 0.25 ? (anim(t, 16, 2) ? 1 : -1) : 0;
      river(g, t, 'day', spd);
      finsBack(g, t, 160, 150, 120, 10, [[1, 0.8], [4.2, 0.8]]);
      g.save(); g.translate(shake, 0);
      const by = bob(t, 2.4, 1), tops = raft(g, 68, 134 + by, R4A, 0, t);
      g.drawImage(K.sail, 76, tops[1] - 45);
      g.drawImage(flip(K.cannon), 212, tops[20] - 24);
      g.drawImage(K.burst[anim(t, 6, 2)], 184 - 60, tops[11] - 20 - 60);
      fig(g, 54 + 34, tops[2], 4, runP(t, 0), capeF(t, 0.1));
      fig(g, 128, tops[7] + 1, 3, anim(t, 4, 2) ? 'hammer1' : 'hammer0', capeF(t, 0.4), true);
      if (anim(t, 4, 2)) { put(g, K.star, 116, tops[7] + 2); text(g, '+1 PLANK', 124, tops[7] + 14 - ((t * 10) % 4), '#ffffff', { a: 'c', sm: true }); }
      fig(g, 156, tops[11], 0, 'whack', capeF(t, 0));
      const fx = 190 + fk * 22, fy = tops[13] - 24 - fk * 18;
      fig(g, fx, fy, 1, 'fly', capeF(t * 2, 0.3), true);
      g.drawImage(K.star, 174, tops[11] - 30 + bob(t, 20, 1));
      splinters(g, 184, tops[11] - 22, t, 11, 12, 1.2);
      fig(g, 200, tops[16], 5, 'windup', capeF(t, 0.6), true);
      fig(g, 250, tops[22], 6, 'brace', capeF(t, 0.2), true); if (anim(t, 8, 2)) { P(g, 250, tops[20] - 19, '#ffffff'); P(g, 251, tops[20] - 20, GOLD); }
      g.restore();
      front(g, t, 'day', wl, spd);
      finsFront(g, t, 160, 150, 120, 10, [[1, 0.8], [4.2, 0.8]]);
      // LULU and NIKO already out: one in the water by the raft
      g.drawImage(K.splash[anim(t, 6, 3)], 34, 140); fig(g, 49, 166, 7, 'fall', capeF(t, 0.5));
      front(g, t + 0.3, 'day', 162, spd);
      bigText(g, 'WHACK!', 184, 56 + bob(t, 5, 1), 3, RAMPS.honey, RAMPS.honeySh);
      aliveBox(g, 3, 3, [2, 7], 1, t);
      roundBox(g, 245, 3, 4, 'X1.6', t);
      raftBar(g, 85, 164, deckCount(R4A), false, t);
    }) },
    { kind: 'play', label: 'Raft snaps apart in the rapids', draw: TH((g, t) => {
      const spd = 2.2, wl = 140;
      river(g, t, 'gorge', spd);
      // rocks in the back
      g.drawImage(K.rock[1], 136, 118); g.drawImage(K.foam[anim(t, 5, 2)], 128, 130);
      const bl = bob(t, 3, 1), br = bob(t + 1, 3, 1);
      const tl = raft(g, 40, 126 + bl, R4L, -1.4, t), tr = raft(g, 196, 132 + br, R4R, 1.2, t);
      fig(g, 54, tl[1], 4, 'brace', capeF(t * 1.5, 0));
      fig(g, 210, tr[0] + 1, 3, anim(t, 4, 2) ? 'hammer1' : 'hammer0', capeF(t, 0.4));
      text(g, '+1 PLANK', 214, tr[0] - 38 - ((t * 10) % 6), '#ffffff', { a: 'c', sm: true });
      fig(g, 246, tr[4], 0, 'windup', capeF(t * 1.5, 0.2), true);
      // BOZ falls into the crack between the halves
      const fy = 122 + ((t * 18) % 16);
      fig(g, 120, fy, 5, 'fall', capeF(t * 2, 0.5));
      splinters(g, 110, 128, t, 21, 12, 1);
      splinters(g, 182, 132, t + 0.4, 22, 10, 1);
      front(g, t, 'gorge', wl, spd);
      g.drawImage(K.splash[anim(t, 7, 3)], 104, 122);
      g.drawImage(K.rock[0], 282, 140); g.drawImage(K.foam[anim(t + 0.2, 5, 2)], 280, 152);
      g.drawImage(K.rock[1], 6, 150); g.drawImage(K.foam[anim(t + 0.4, 5, 2)], 0, 160);
      // speed streaks
      const r = rng(41); for (let i = 0; i < 16; i++) { const x = ((r() * 380 - t * 140) % 380 + 380) % 380 - 30, y = 148 + r() * 28; R(g, x, y, 8 + r() * 10, 1, '#d0f4fa'); }
      bigText(g, 'SNAP!', 150, 48 + bob(t, 6, 1), 3, RAMPS.ember, RAMPS.emberSh);
      panel(g, 108, 6, 104, 13, true); g.drawImage(K.head(5), 112, 9); text(g, 'BOZ IS OUT!', 166, 9, TXT, { a: 'c', sh: null });
      aliveBox(g, 3, 3, [1, 2, 6, 7], 5, t);
      roundBox(g, 245, 3, 4, 'X1.6', t);
      raftBar(g, 85, 164, deckCount(R4L + R4R), false, t);
    }) },
    { kind: 'play', label: 'Last two on a tiny raft - sharks circling', draw: TH((g, t) => {
      const spd = 1.6, wl = 134, cx = 160, cy = 138;
      river(g, t, 'dusk', spd);
      const r = rng(13); for (let i = 0; i < 5; i++) { const x = ((r() * 360 - t * 26) % 360 + 360) % 360 - 20, y = 112 + r() * 14 + bob(t + i, 2, 1); if (Math.abs(x - cx) > 40) put(g, K.drift, x, y); }
      const sh = [[0, 1.1], [2.1, 1.1], [4.2, 1.1]];
      finsBack(g, t, cx, cy, 92, 12, sh);
      // shrinking danger ring
      g.drawImage(K.glow2, cx - 60, cy - 60);
      const k = (t * 0.6) % 1; ring(g, cx, cy, 80 - k * 40, 10 - k * 4, k < 0.7 ? '#ffd23a' : '#ff8a4a', 48);
      ring(g, cx, cy, 81 - k * 40, 11 - k * 4, k < 0.7 ? '#c89a1a' : '#a84a2a', 48);
      const up = 0.55 + 0.45 * Math.sin(t * 1.3), sxb = 238, syb = wl + 4 + Math.round((1 - up) * 14);
      put(g, K.sharkUp, sxb, syb);
      const tops = raft(g, cx - 12, 125 + bob(t, 3, 1), R4T, 0, t);
      fig(g, cx - 10, tops[0], 0, 'brace', capeF(t, 0));
      fig(g, cx + 11, tops[2], 4, anim(t, 1.5, 2) ? 'windup' : 'hold', capeF(t, 0.4), true);
      front(g, t, 'dusk', wl, spd);
      finsFront(g, t, cx, cy, 92, 12, sh);
      g.drawImage(K.splash[anim(t, 8, 3)], sxb - 20, wl - 22); g.drawImage(K.splash[anim(t + 0.2, 8, 3)], sxb + 14, wl - 20);
      if (up > 0.5) text(g, 'CHOMP!', sxb + 40, syb - 52 + bob(t, 8, 1), BAD, { a: 'c' });
      const r2 = rng(17); for (let i = 0; i < 4; i++) { const x = ((r2() * 360 - t * 40) % 360 + 360) % 360 - 20, y = 150 + r2() * 20 + bob(t + i, 2, 1); put(g, K.drift, x, y); }
      bigText(g, 'LAST TWO!', 160, 32 + bob(t, 4, 1), 2, RAMPS.honey, RAMPS.honeySh);
      text(g, 'ODA VS MAYA', 160, 54, TAG, { a: 'c' });
      aliveBox(g, 3, 3, [1, 2, 3, 5, 6, 7], -1, t);
      roundBox(g, 245, 3, 4, 'X1.6', t);
      raftBar(g, 85, 164, deckCount(R4T), true, t);
    }) },
  ] };
})();
