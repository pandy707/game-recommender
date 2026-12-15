/* m2-03 GUNBEAST - concept art. Co-op roguelite shooter, side view: living guns that eat what you kill, in a growing neon hive. */
(() => {
  const ID = 'm2-03';
  const W = 320, H = 180, PI = Math.PI;
  const rc = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const circ = (cx, cy, rx, ry, n) => { ry = ry === undefined ? rx : ry; n = n || 14; const o = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; };
  const memo = new Map();
  const cached = (key, w, h, fn) => { let c = memo.get(key); if (!c) { const [cv, x] = mk(w, h); fn(x, cv); memo.set(key, (c = cv)); } return c; };

  /* ---------- palette: green hive, pink flesh guns, painted armour ---------- */
  const NEON = ['#1a8a3a', '#3aff6a', '#c8ffb0'], WALL = ['#061a0c', '#0c3216', '#145a24'];
  const FL = ['#7a1a3a', '#e0507a', '#ffb0c8'], FLS = ['#4a3a5a', '#9a809e', '#d4c0d8']; // gun flesh, and starving (pale)
  const BONE = ['#8a7a5a', '#e8d8b0', '#fff8e0'], TEETH = '#fff4e0', MOUTH = '#3a0618', TONGUE = '#ff7aa0';
  const ACID = ['#5a8a10', '#c8ff3a', '#f4ffb0'], SHELL = ['#7a3a10', '#e08a2a', '#ffd090'];
  const SPIT = ['#3a1050', '#8a3ab0', '#d8a0f0'], TICK = ['#7a1020', '#e0384a', '#ffa0a8'];
  const BOOT = '#1e222c', JOINT = ['#2a2e3a', '#4a5060', '#6a7080'];
  const CREW = [TEAMS[0], TEAMS[6], ['#6a7080', '#e0e4ee', '#ffffff'], TEAMS[5]]; // blue, yellow, white, pink armour
  const NAMES = ['DOZER', 'KESS', 'RAVA', 'BOLT'];
  const GUNS = ['GNASH', 'DROOL', 'GULP', 'NIBS'];
  const TXT = '#e0ffe8', SOFT = '#9ac8a8', MUTE = '#5a8a6a', PINK = '#ffb0c8', RED = '#ff4a5a';
  const R_NEON = ['#ffffff', '#e8ffd8', '#b8ff9a', '#6aff5a', '#2ad040', '#14902a', '#0a5a1a'], R_NEONs = '#021a08';
  const R_FLESH = ['#ffffff', '#ffe0ea', '#ffb0c8', '#ff7aa0', '#e0507a', '#a82a50', '#6a1030'], R_FLESHs = '#24040e';
  const R_ACID = ['#ffffff', '#f8ffd0', '#e8ff8a', '#c8ff3a', '#8ad020', '#5a9a10', '#2a5a08'], R_ACIDs = '#0e1a02';

  /* ---------- the players: chunky armour, side view facing right, feet at 0,0 ---------- */
  function heroParts(c, pose, f) {
    const p = [], s = pose === 'walk' ? (f ? 1 : -1) : 0, air = pose === 'jump', hurt = pose === 'hurt', hx = hurt ? -1 : 0;
    p.push([rc(-10 + hx, -22, 5, 11), JOINT[1]]); // backpack
    if (air) p.push([rc(-5, -10, 4, 5), JOINT[0]], [rc(1, -11, 4, 5), JOINT[0]], [rc(-7, -6, 6, 3), BOOT], [rc(1, -7, 7, 3), BOOT]);
    else if (hurt) p.push([rc(-6, -9, 4, 7), JOINT[0]], [rc(1, -9, 4, 7), JOINT[0]], [rc(-8, -3, 6, 3), BOOT], [rc(1, -3, 7, 3), BOOT]);
    else p.push([rc(-4 - s, -9, 4, 7), JOINT[0]], [rc(1 + s, -9, 4, 7), JOINT[0]], [rc(-5 - s, -3, 6, 3), BOOT], [rc(1 + s, -3, 7, 3), BOOT]);
    p.push([rc(-6 + hx, -22, 13, 12), c[1]]); // torso
    p.push([rc(-6 + hx, -12, 13, 3), JOINT[1]]); // belt
    p.push([circ(0.5 + hx * 2, -26, 5.5, 5, 16), JOINT[2]]); // helmet
    p.push([[[-6 + hx, -23], [4 + hx, -23], [5 + hx, -18], [-6 + hx, -17]], c[1]]); // big shoulder pad
    if (hurt) p.push([rc(2, -13, 10, 3), JOINT[1]]); else p.push([rc(2, -13, 8, 3), JOINT[1]]); // arm to the gun (hip height)
    // inner details
    p.push([rc(2 + hx * 2, -29, 5, 3), c[2], true], [rc(6 + hx * 2, -29, 1, 3), c[1], true], [rc(3 + hx * 2, -29, 1, 1), '#ffffff', true]); // visor
    p.push([rc(-3 + hx * 2, -30, 3, 1), '#c8ccd8', true], [rc(-4 + hx * 2, -23, 9, 1), JOINT[0], true]);
    p.push([rc(-5 + hx, -16, 1, 4), c[2], true], [rc(6 + hx, -21, 1, 9), c[0], true], [rc(-2 + hx, -15, 6, 1), c[0], true], [rc(-1 + hx, -13, 4, 1), c[0], true]);
    p.push([rc(-5 + hx, -22, 8, 1), c[2], true], [rc(-5 + hx, -19, 9, 1), c[0], true]); // pad light and edge
    p.push([rc(-9 + hx, -21, 1, 9), JOINT[2], true], [rc(-9 + hx, -15, 2, 2), c[2], true]); // backpack light + lamp
    p.push([rc(hx, -11, 2, 1), GOLD, true]);
    if (!air) p.push([rc(1 + (hurt ? 0 : s), -7, 4, 1), JOINT[2], true], [rc(-4 - (hurt ? 2 : s), -7, 4, 1), JOINT[1], true]);
    if (hurt) p.push([rc(-1, -31, 2, 1), '#ffffff', true]);
    return p;
  }
  const heroPic = (pi, pose, f, k) => cached('hr' + pi + pose + f + k, 32 * k, 38 * k, (x) => build(x, 16 * k, 35 * k, 0, k, heroParts(CREW[pi], pose, f ? 1 : 0)));
  function hero(g, pi, pose, f, x, y, k, left, white) {
    k = k || 1; let pic = heroPic(pi, pose, f, k); if (white) pic = tint(pic, '#ffffff'); if (left) pic = flip(pic);
    g.drawImage(pic, Math.round(x - (left ? pic.width - 16 * k : 16 * k)), Math.round(y - 35 * k));
  }

  /* ---------- the gun-beasts: facing right, the hand (grip) at 0,0 ---------- */
  // mut: bit 1 = acid sacs (ate a spitter), bit 2 = beetle shell (ate a beetle). jaw 0..2. st = starving
  function gunParts(mut, jaw, st) {
    const F = st ? FLS : FL, j = jaw * 1.5, p = [];
    p.push([[[-2, -3], [2, -3], [1, 5], [-3, 5]], BONE[1]]); // bone grip
    p.push([[[-14, -6], [-7, -11], [-5, -2], [-12, -3]], F[0]]); // tail
    if (mut & 1) p.push([circ(-7, -2, 4.5, 3.5, 12), ACID[1]]);
    p.push([circ(1, -6, 10, 5.5, 18), F[1]]); // body
    p.push([[[-6, -10], [-4, -15], [-2, -10]], BONE[1]], [[[-1, -11], [1, -15 - (st ? 1 : 0)], [3, -11]], BONE[1]]); // spines
    p.push([[[7, -11], [15, -9 - j], [19, -6 - j], [9, -5]], F[1]]); // upper jaw
    p.push([[[7, -3], [17, -3 + j], [16, 0 + j], [6, 0]], F[0]]); // lower jaw
    // inner: mouth, teeth, eye, shine
    p.push([[[9, -5], [18, -6 - j], [17, -3 + j], [8, -3]], MOUTH, true]);
    if (jaw > 0) p.push([[[9, -4], [15, -4 + j * 0.3], [14, -3 + j * 0.6], [9, -3]], TONGUE, true]);
    for (const u of [0.15, 0.45, 0.75]) {
      const ux = 9 + u * 9, uy = -5 - j * u, lx = 8 + u * 9, ly = -3 + j * u;
      p.push([[[ux - 1, uy], [ux + 1, uy], [ux, uy + 2]], TEETH, true], [[[lx - 1, ly + 1], [lx + 1, ly + 1], [lx, ly - 1]], TEETH, true]);
    }
    p.push([circ(-2, -9, 5, 1.5, 10), F[2], true], [rc(-8, -2, 15, 1), F[0], true], [rc(8, -10, 6, 1), F[2], true]);
    p.push([circ(3, -8, 2.3, 2.3, 10), st ? '#ff3a3a' : '#ffe03a', true], [rc(3, -9, 1, 3), OL, true], [rc(1, -11, 5, 1), F[0], true], [rc(2, -9, 1, 1), '#ffffff', true]);
    p.push([rc(15, -8 - j, 1, 1), F[0], true], [rc(-1, 0, 1, 4), BONE[0], true], [rc(-2, -2, 1, 6), BONE[2], true]);
    if (st) p.push([rc(-4, -7, 1, 5), F[0], true], [rc(-1, -7, 1, 5), F[0], true], [rc(2, -5, 1, 4), F[0], true]); // ribs
    if (mut & 1) p.push([circ(-8, -3, 1.5, 1.2, 8), ACID[2], true], [rc(-9, -1, 4, 1), ACID[0], true], [circ(4, -3, 1.4, 1.4, 8), ACID[1], true], [rc(4, -4, 1, 1), ACID[2], true], [circ(-3, -4, 1, 1, 6), ACID[1], true]);
    const dr = mut & 1 ? ACID[1] : '#c8ffb0';
    p.push([rc(13, 0 + j, 1, 2 + jaw), dr, true]);
    return p;
  }
  function shellParts(st) {
    const S = st ? FLS : SHELL;
    return [[[[-9, -9], [-3, -13], [6, -13], [11, -10], [-8, -7]], S[1]], [[[12, -11], [21, -12], [21, -9], [13, -9]], S[1]],
      [rc(-2, -12, 1, 4), S[0], true], [rc(4, -12, 1, 3), S[0], true], [rc(-6, -10, 7, 1), S[2], true], [rc(13, -11, 6, 1), S[2], true], [rc(20, -11, 1, 2), OL, true]];
  }
  const gunPic = (mut, jaw, k, st) => cached('gn' + mut + jaw + k + st, 44 * k, 28 * k, (x) => {
    build(x, 18 * k, 21 * k, 0, k, gunParts(mut, jaw, st));
    if (mut & 2) build(x, 18 * k, 21 * k, 0, k, shellParts(st));
  });
  const GLOVE = sprite(['MMM', 'MDM'], { M: JOINT[2], D: JOINT[1] });
  function gun(g, x, y, mut, jaw, k, left, st, white) {
    k = k || 1; let pic = gunPic(mut, jaw, k, st ? 1 : 0); if (white) pic = tint(pic, '#ffffff'); if (left) pic = flip(pic);
    g.drawImage(pic, Math.round(x - (left ? pic.width - 18 * k : 18 * k)), Math.round(y - 21 * k));
  }
  // a trooper holding a gun. o: { mut, jaw, st, lunge, left, k, white }
  function trooper(g, pi, pose, f, x, y, o) {
    o = o || {}; const k = o.k || 1, d = o.left ? -1 : 1;
    hero(g, pi, pose, f, x, y, k, o.left, o.white);
    const hx = x + d * (9 + (pose === 'hurt' ? 2 : 0) + (o.lunge || 0)) * k, hy = y - 11 * k;
    gun(g, hx, hy, o.mut || 0, o.jaw || 0, k, o.left, o.st);
    if (k === 1) put(g, GLOVE, hx - d, hy); else { R(g, hx - 3 * k, hy - k, 5 * k, 4 * k, OL); R(g, hx - 2 * k, hy, 3 * k, 2 * k, JOINT[2]); }
    return [hx + d * 18 * k, hy - 5 * k]; // the mouth
  }

  /* ---------- the hive's bugs (facing right, feet at 0,0) ---------- */
  function spitterParts(f) {
    const p = [];
    for (const lx of [-5, -1, 3]) p.push([[[lx, -4], [lx + 2, -4], [lx + 3 + f, 0], [lx + 1 + f, 0]], SPIT[0]]);
    p.push([circ(0, -7, 6, 4, 14), SPIT[1]], [circ(-5, -12, 5, 5 - f * 0.5, 14), ACID[1]], [circ(6, -8, 3.5, 3, 10), SPIT[1]], [[[8, -10], [13, -11], [13, -7], [8, -6]], SPIT[0]]);
    p.push([circ(-6, -14, 1.8, 1.5, 8), ACID[2], true], [rc(-8, -9, 6, 1), ACID[0], true], [rc(-3, -11, 1, 3), ACID[0], true], [rc(-4, -9, 6, 1), SPIT[2], true], [rc(2, -4, 6, 1), SPIT[0], true]);
    p.push([rc(6, -10, 2, 2), '#ffe03a', true], [rc(7, -9, 1, 1), OL, true], [rc(12, -10, 1, 2), ACID[1], true], [rc(5, -11, 2, 1), SPIT[2], true]);
    return p;
  }
  function beetleParts(f) {
    const p = [];
    for (const lx of [-7, -2, 3]) p.push([[[lx, -3], [lx + 2, -3], [lx + 3 - f, 0], [lx + 1 - f, 0]], '#2a1408']);
    const dome = []; for (let i = 0; i <= 12; i++) { const a = PI + i / 12 * PI; dome.push([Math.cos(a) * 11 - 1, -3 + Math.sin(a) * 10]); }
    p.push([dome, SHELL[1]], [circ(10, -5, 4, 3.5, 12), SHELL[0]], [[[12, -7], [19, -12], [18, -8], [13, -4]], BONE[1]]);
    p.push([rc(-1, -12, 1, 9), SHELL[0], true], [[[-9, -8], [-5, -11], [-2, -12], [-2, -11], [-8, -7]], SHELL[2], true], [rc(-11, -4, 20, 1), SHELL[0], true], [rc(3, -10, 1, 1), SHELL[2], true]);
    p.push([rc(11, -7, 2, 2), '#ff3a3a', true], [rc(14, -8, 3, 1), BONE[2], true]);
    return p;
  }
  function tickParts(f) {
    return [[[[-4, -2], [-3, -2], [-5 + f, 0], [-6 + f, 0]], TICK[0]], [[[2, -2], [3, -2], [4 - f, 0], [3 - f, 0]], TICK[0]],
      [circ(0, -4, 4, 3, 12), TICK[1]], [circ(4, -4, 2, 2, 8), TICK[0]],
      [rc(-2, -6, 3, 1), TICK[2], true], [rc(4, -5, 1, 1), '#ffffff', true], [rc(-3, -2, 6, 1), TICK[0], true]];
  }
  const bugPic = (kind, f, k) => cached('bug' + kind + f + k, 44 * k, 30 * k, (x) => build(x, 22 * k, 27 * k, 0, k, (kind === 's' ? spitterParts : kind === 'b' ? beetleParts : tickParts)(f)));
  function bug(g, kind, f, x, y, k, left, white) {
    k = k || 1; let pic = bugPic(kind, f, k); if (white) pic = tint(pic, '#ffffff'); if (left) pic = flip(pic);
    g.drawImage(pic, Math.round(x - 22 * k), Math.round(y - 27 * k));
  }

  /* ---------- the hive: cached backdrops ---------- */
  const ceilY = (xx, o) => Math.round(o.c + Math.sin(xx / 17 + o.seed) * 4 + Math.sin(xx / 7.3) * 2 + Math.sin(xx / 31 + 2) * 3);
  const floorY = (xx, o) => Math.round(o.f + Math.sin(xx / 19 + o.seed) * 3 + Math.sin(xx / 8.1 + 1) * 1.5);
  function hexComb(x, hs, seed, dark) {
    const r = rng(seed), hw = hs * 1.5, hh = hs * Math.sqrt(3);
    const hex = (cx, cy, rr) => { const p = []; for (let i = 0; i < 6; i++) { const a = i * PI / 3; p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return p; };
    for (let col = -1; col * hw < W + hs; col++) for (let row = -1; row * hh < H + hs; row++) {
      const cx = col * hw, cy = row * hh + (col & 1 ? hh / 2 : 0), q = r();
      poly(x, hex(cx, cy, hs - 0.5), dark ? '#08190d' : '#0a2212');
      poly(x, hex(cx, cy, hs - 2), q < 0.1 ? '#0f3a1a' : q < 0.22 ? '#071a0e' : '#040d07');
      if (q < 0.1) { poly(x, hex(cx - 1, cy - 1, hs - 4), '#145a24'); P(x, cx - 3, cy - 3, '#2a8a3a'); }
    }
  }
  function veins(x, seed, col, core, zones) {
    const r = rng(seed);
    for (const [x0, x1, y0, y1, n] of zones) for (let i = 0; i < n; i++) {
      let vx = x0 + r() * (x1 - x0), vy = y0 + r() * (y1 - y0), a = r() * PI * 2;
      for (let s = 0; s < 40; s++) { a += (r() - 0.5) * 0.9; vx += Math.cos(a); vy += Math.sin(a) * 0.6; if (vy < y0 || vy > y1) a = -a; P(x, vx, vy, col); if (core && s % 3 === 0) P(x, vx, vy, core); }
    }
  }
  const EGG = ['#0f4a1e', '#2ac04a', '#b8ffb0'];
  function paintHive(x, o) {
    vgrad(x, 0, 0, W, H, ['#020604', '#04100a', '#071a0e', '#04100a', '#020604']);
    hexComb(x, o.hex || 9, o.seed + 1, false);
    const r = rng(o.seed + 7);
    for (let i = 0; i < 4; i++) { const bx = 30 + r() * 260, by = o.c + 25 + r() * (o.f - o.c - 50); blob(x, bx, by, 34, 22, '#0c2a14', 0.8); blob(x, bx, by, 14, 9, '#124a20', 0.7); }
    veins(x, o.seed + 3, '#0c3016', null, [[0, W, o.c + 10, o.f - 10, 6]]);
    // ceiling
    for (let xx = 0; xx < W; xx++) { const cy = ceilY(xx, o); for (let y = 0; y <= cy; y++) { const d = cy - y; P(x, xx, y, d === 0 ? NEON[0] : d < 8 ? (bay(xx, y) < 1 - d / 8 ? WALL[1] : WALL[0]) : (bay(xx, y) < 0.2 ? WALL[0] : '#030a05')); } }
    for (let i = 0; i < 9; i++) { const sx = 10 + i * 36 + r() * 14, cy = ceilY(sx, o), L = 6 + r() * 12; polyOL(x, [[sx - 4, cy - 1], [sx + 4, cy - 1], [sx + 1, cy + L]], WALL[1]); R(x, sx - 2, cy, 1, L * 0.5, WALL[2]); P(x, sx + 1, cy + L - 1, NEON[1]); }
    for (let i = 0; i < 4; i++) { const px = 40 + i * 78 + r() * 30, cy = ceilY(px, o), L = 6 + r() * 14; if (o.c < 0) break; R(x, px, cy, 1, L, WALL[2]); R(x, px + 1, cy, 1, L - 2, WALL[1]); blob(x, px, cy + L + 4, 11, 10, '#0e3a1a', 0.9); orb(x, px, cy + L + 4, 4, EGG); orb(x, px + 4, cy + L + 8, 2, EGG); }
    // floor
    for (let xx = 0; xx < W; xx++) { const fy = floorY(xx, o); for (let y = fy; y < H; y++) { const d = y - fy; P(x, xx, y, d === 0 ? NEON[1] : d === 1 ? NEON[0] : d < 5 ? (bay(xx, y) < 0.6 ? WALL[2] : WALL[1]) : d < 14 ? (bay(xx, y) < 1 - (d - 5) / 9 ? WALL[1] : WALL[0]) : (bay(xx, y) < 0.15 ? WALL[0] : '#030a05')); } }
    for (let i = 0; i < 7; i++) { const sx = 8 + i * 46 + r() * 20, fy = floorY(sx, o); polyOL(x, [[sx - 2, fy + 1], [sx + 2, fy + 1], [sx + r() * 2 - 1, fy - 5 - r() * 4]], WALL[2]); P(x, sx - 1, fy - 2, NEON[0]); }
    for (let i = 0; i < 5; i++) { const ex = 20 + i * 64 + r() * 24, fy = floorY(ex, o); orb(x, ex, fy - 2, 3, EGG); orb(x, ex + 6, fy - 1, 2, EGG); }
    if (o.ledge) {
      const top = (xx) => Math.round(o.ledge + Math.sin(xx / 9) * 1.5);
      polyOL(x, [[o.lx, o.ledge + 2], [o.lx + 8, o.ledge - 1], [W + 2, o.ledge - 1], [W + 2, o.ledge + 12], [o.lx + 30, o.ledge + 10], [o.lx + 12, o.ledge + 16]], WALL[1]);
      for (let xx = o.lx + 6; xx < W; xx++) { const ty = top(xx); P(x, xx, ty, NEON[1]); P(x, xx, ty + 1, NEON[0]); for (let y = ty + 2; y < ty + 10; y++) if (bay(xx, y) < 0.5 - (y - ty) / 22) P(x, xx, y, WALL[2]); }
      for (let i = 0; i < 4; i++) { const dx = o.lx + 20 + i * 28; R(x, dx, o.ledge + 11, 1, 4 + (i % 2) * 4, NEON[0]); P(x, dx, o.ledge + 15 + (i % 2) * 4, NEON[1]); }
    }
  }
  const hiveBG = (key, o) => cached('bg' + key, W, H, (x) => paintHive(x, o));
  const hiveGlow = (key, o) => cached('gl' + key, W, H, (x) => veins(x, o.seed + 3, NEON[0], NEON[1], [[0, W, 0, o.c - 2, 5], [0, W, o.f + 5, H, 6]]));
  const T_O = { c: 22, f: 150, seed: 2 }, L_O = { c: 20, f: 150, seed: 5, ledge: 106, lx: 180 }, C_O = { c: 4, f: 152, seed: 9, hex: 11 };
  function hive(g, t, key, o) { g.drawImage(hiveBG(key, o), 0, 0); g.globalAlpha = 0.45 + 0.4 * Math.sin(t * 2.4); g.drawImage(hiveGlow(key, o), 0, 0); g.globalAlpha = 1; drips(g, t, o); }
  function drips(g, t, o) { const r = rng(o.seed + 40); for (let i = 0; i < 6; i++) { const x = 15 + r() * 290, ph = (t * 0.5 + r()) % 1, y0 = ceilY(x, o) + 2, y = y0 + ph * ph * (o.f - y0); if (ph < 0.15) P(g, x, y0, NEON[1]); else { R(g, x, y - 1, 1, 2, NEON[1]); P(g, x, y - 2, NEON[0]); } } }
  // the shaft (title 2): vertical walls and the hive's mouth at the bottom
  const shaftBG = () => cached('shaft', W, H, (x) => {
    vgrad(x, 0, 0, W, H, ['#010302', '#030905', '#061a0e', '#0c3a1a', '#1a6a2a']);
    hexComb(x, 12, 21, true);
    blob(x, 160, 196, 150, 70, '#0e4a1c', 1); blob(x, 160, 190, 100, 44, '#1a7a30', 0.9); blob(x, 160, 186, 60, 24, '#3ac04a', 0.9);
    veins(x, 8, '#0c3016', null, [[60, 260, 20, 150, 7]]);
    const wl = (y) => 46 + Math.sin(y / 13) * 6 + Math.sin(y / 5) * 2, wr = (y) => 274 + Math.sin(y / 11 + 2) * 6 + Math.sin(y / 4) * 2;
    for (let y = 0; y < H; y++) {
      const a = Math.round(wl(y)), b = Math.round(wr(y));
      for (let xx = 0; xx <= a; xx++) { const d = a - xx; P(x, xx, y, d === 0 ? NEON[1] : d === 1 ? NEON[0] : d < 9 ? (bay(xx, y) < 1 - d / 9 ? WALL[2] : WALL[1]) : (bay(xx, y) < 0.25 ? WALL[1] : WALL[0])); }
      for (let xx = b; xx < W; xx++) { const d = xx - b; P(x, xx, y, d === 0 ? NEON[0] : d < 9 ? (bay(xx, y) < 1 - d / 9 ? WALL[1] : WALL[0]) : (bay(xx, y) < 0.2 ? WALL[1] : '#030a05')); }
    }
    const r = rng(13);
    for (let i = 0; i < 6; i++) { const y = 15 + i * 28 + r() * 10; orb(x, wl(y) - 6, y, 4, EGG); orb(x, wr(y) + 7, y + 8, 3, EGG); }
    // the maw: a ring of teeth around the glowing hole
    for (let i = 0; i < 15; i++) { const tx = 72 + i * 12.5, h = 14 + (i % 3) * 4 + (i === 0 || i === 14 ? 6 : 0); polyOL(x, [[tx - 4, 182], [tx + 4, 182], [tx + (i < 7 ? 2 : -2), 182 - h]], TEETH); R(x, tx - 2, 182 - h * 0.6, 1, h * 0.5, BONE[1]); }
    R(x, 60, 176, 200, 4, '#3a0618');
  });
  const shaftGlow = () => cached('shaftgl', W, H, (x) => veins(x, 17, NEON[0], NEON[1], [[0, 40, 0, H, 4], [282, W, 0, H, 4]]));
  // the hive creeping in: a wall of green flesh with teeth and eyes, 52 x 160
  const creepPic = () => cached('creep', 56, 160, (x) => {
    const ex = (y) => 36 + Math.sin(y / 9) * 6 + Math.sin(y / 4) * 2;
    for (let y = 0; y < 160; y++) { const e = Math.round(ex(y)); for (let xx = 0; xx <= e; xx++) { const d = e - xx; P(x, xx, y, d === 0 ? OL : d === 1 ? NEON[1] : d < 4 ? NEON[0] : d < 12 ? (bay(xx, y) < 1 - (d - 4) / 8 ? '#1a6a2a' : '#0f3a1a') : (bay(xx, y) < 0.3 ? '#0f3a1a' : '#08200e')); } }
    for (let y = 6; y < 160; y += 11) { const e = Math.round(ex(y)); polyOL(x, [[e, y - 2], [e, y + 2], [e + 5, y]], TEETH); }
    for (const [ey, er] of [[30, 4], [78, 5], [124, 3]]) { const e = ex(ey) - 10; disc(x, e, ey, er + 1, OL); disc(x, e, ey, er, TEETH); disc(x, e + 1, ey, er - 1, '#ffe03a'); R(x, e + 1, ey - er + 2, 1, er * 2 - 3, OL); P(x, e - 1, ey - 2, '#ffffff'); }
    for (const [py, pr] of [[52, 3], [100, 4], [146, 3]]) orb(x, ex(py) - 16, py, pr, ACID);
  });
  const vignette = () => cached('vig', W, H, (x) => { for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) { const d = Math.min(xx, W - 1 - xx, y * 1.6, (H - 1 - y) * 1.6); if (d < 22 && bay(xx, y) < (1 - d / 22) * 0.9) P(x, xx, y, d < 6 ? '#ff2a3a' : '#9a0a2a'); } });
  const glowPic = (r, a, b) => cached('glow' + r + a + b, r * 2 + 2, r * 2 + 2, (x) => { blob(x, r + 1, r + 1, r, r, a, 1); blob(x, r + 1, r + 1, r * 0.55, r * 0.55, b, 0.9); });
  const shadowPic = (rx) => cached('sh' + rx, rx * 2 + 2, 6, (x) => blob(x, rx + 1, 3, rx, 2.5, '#010402', 1.2));
  const shadow = (g, x, y, rx) => put(g, shadowPic(rx || 8), x, y);
  const glob = cached('glob', 9, 9, (x) => orb(x, 4, 4, 3, ACID));
  const shellShot = cached('shot', 12, 7, (x) => build(x, 7, 3, 0, 1, [[[[-5, -2], [2, -2], [4, 0], [2, 2], [-5, 2]], SHELL[1]], [rc(-4, -1, 5, 1), SHELL[2], true], [rc(-5, 1, 7, 1), SHELL[0], true]]));
  const spitGlob = cached('spg', 7, 7, (x) => orb(x, 3, 3, 2, [SPIT[0], ACID[1], ACID[2]]));

  /* ---------- juice ---------- */
  function ring(g, cx, cy, r, col, sq) { const n = Math.max(12, Math.round(r * 5)); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; P(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r * (sq || 1), col); } }
  function burst(g, x, y, p, seed, n, cols, spd, grav) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) { const a = r() * PI * 2, s = (0.4 + r() * 0.6) * spd, px = x + Math.cos(a) * s * p, py = y + Math.sin(a) * s * p + (grav || 0) * p * p; if (p > 0.8 && i % 2) continue; const z = p < 0.45 && i % 3 === 0 ? 2 : 1; R(g, px, py, z, z, cols[i % cols.length]); }
  }
  function star(g, x, y, s, col) { R(g, x - s, y, s * 2 + 1, 1, col); R(g, x, y - s, 1, s * 2 + 1, col); P(g, x - 1, y - 1, col); P(g, x + 1, y + 1, col); P(g, x + 1, y - 1, col); P(g, x - 1, y + 1, col); }
  function floatText(g, str, x, y, p, col, s) { if (p > 0.85) return; text(g, str, x, y - p * 12, col, { a: 'c', s: s || 1 }); }
  function bubble(g, x, y, str, col) { const w = tw(str) + 8; R(g, x - 1, y - 1, w + 2, 13, OL); R(g, x, y, w, 11, col); R(g, x + 1, y + 1, w - 2, 9, '#06120a'); poly(g, [[x + 4, y + 11], [x + 9, y + 11], [x + 3, y + 16]], OL); poly(g, [[x + 5, y + 10], [x + 8, y + 10], [x + 4, y + 13]], col); text(g, str, x + 4, y + 2, col, { sh: null }); }

  /* ---------- HUD ---------- */
  const ICON_HP = sprite(['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..'], { R: RED });
  const ICON_FOOD = sprite(['WWWWW', 'WWWWW', 'W.W.W'], { W: TEETH });
  const ICON_HIVE = sprite(['.GGG.', 'GGLGG', 'GGGGG', '.GGG.'], { G: NEON[0], L: NEON[2] });
  const ICON_ACID = sprite(['.A.', 'AAA', 'ALA', '.A.'], { A: ACID[1], L: ACID[2] });
  const ICON_SHELL = sprite(['.SSS.', 'SLSSS', 'S.S.S'], { S: SHELL[1], L: SHELL[2] });
  const ICON_WT = sprite(['.MM.', 'M..M', 'MMMM', 'MMMM'], { M: MET[1] });
  const ICON_SPIT = sprite(['AA..', 'AAPP', '.PPP', 'P.P.'], { A: ACID[1], P: SPIT[1] });
  const ICON_BEET = sprite(['.SS..', 'SSSSB', 'S.S..'], { S: SHELL[1], B: BONE[1] });
  const ICON_TICK = sprite(['.TT.', 'TTTT', 'T..T'], { T: TICK[1] });
  const helm = (pi) => sprite(['.MMM.', 'MMCCC', 'MMMMM', '.TTT.'], { M: '#c8ccd8', C: CREW[pi][2], T: CREW[pi][1] });
  function hudPlayer(g, x, y, pi, hp, food, wt, mut, t, starving) {
    const hot = starving && anim(t, 4, 2) === 0;
    panel(g, x, y, 118, 30, hot);
    put(g, helm(pi), x + 8, y + 7); text(g, NAMES[pi], x + 15, y + 3, CREW[pi][1], { sh: null });
    text(g, GUNS[pi], x + 114, y + 3, starving ? RED : PINK, { a: 'r', sh: null });
    put(g, ICON_HP, x + 6, y + 15); bar(g, x + 11, y + 12, 64, 6, hp, hp < 0.35 ? RED : NEON[1], '#0a1a10');
    put(g, ICON_FOOD, x + 6, y + 24); bar(g, x + 11, y + 21, 64, 6, food, starving ? (anim(t, 4, 2) ? RED : '#7a1020') : FL[1], '#1a0a14');
    text(g, starving ? 'EMPTY' : 'FOOD', x + 78, y + 20, starving ? RED : MUTE, { sh: null, sm: true });
    put(g, ICON_WT, x + 82, y + 14); pips(g, x + 88, y + 10, wt, 6, wt >= 5 ? SHELL[1] : MET[2]);
    if (mut & 1) put(g, ICON_ACID, x + 104, y + 24); if (mut & 2) put(g, ICON_SHELL, x + 112, y + 24);
  }
  function hudHive(g, x, y, s, f, t) {
    const hot = s < 10 && anim(t, 3, 2) === 0;
    panel(g, x, y, 106, 22, hot);
    put(g, ICON_HIVE, x + 8, y + 7); text(g, 'HIVE GROWS', x + 15, y + 3, SOFT, { sh: null });
    text(g, '0:' + String(s).padStart(2, '0'), x + 102, y + 3, hot ? GOLD : TXT, { a: 'r', sh: null });
    bar(g, x + 4, y + 13, 98, 6, f, hot ? GOLD : NEON[1], '#0a1a10');
    for (let k = 1; k < 4; k++) R(g, x + 4 + k * 24, y + 14, 1, 4, '#0a1a10');
  }
  function hudChip(g, x, y, pi, hp, food, mut) {
    panel(g, x, y, 76, 17);
    put(g, helm(pi), x + 7, y + 6); text(g, NAMES[pi], x + 13, y + 2, CREW[pi][1], { sh: null, sm: true });
    if (mut & 1) put(g, ICON_ACID, x + 62, y + 5); if (mut & 2) put(g, ICON_SHELL, x + 70, y + 5);
    bar(g, x + 13, y + 9, 46, 4, hp, hp < 0.35 ? RED : NEON[1], '#0a1a10'); bar(g, x + 13, y + 12, 46, 4, food, food < 0.2 ? RED : FL[1], '#1a0a14');
  }

  /* ---------- shared ---------- */
  const dim = (g, a) => { g.fillStyle = 'rgba(2,8,4,' + a + ')'; g.fillRect(0, 0, W, H); };
  const btn = (g, x, y, w, label, main, hot, h) => drawBtn(g, { x, y, w, h: h || (main ? 15 : 13), label, main }, hot);
  function tag(g, x, y, w, label, on) { R(g, x, y, w, 13, on ? '#0f4a1e' : '#0a1a10'); R(g, x, y, w, 1, on ? NEON[1] : '#2a4a32'); text(g, label, x + w / 2, y + 3, on ? NEON[2] : MUTE, { a: 'c', sh: null, fit: w - 4 }); }
  function logoDrips(g, x0, y, w, t) { const r = rng(99); for (let i = 0; i < 7; i++) { const x = x0 + r() * w, L = 2 + Math.floor(r() * 4), ph = (t * 0.6 + r()) % 1; R(g, x, y, 1, L, NEON[0]); P(g, x, y + L, NEON[1]); if (ph > 0.3) R(g, x, y + L + 2 + ph * ph * 30, 1, 2, NEON[1]); } }
  function withTheme(fn) {
    let warm = false;
    return function (g, t) {
      const e = THEME.edge, f = THEME.fill, h = THEME.hot;
      THEME.edge = '#2a6a3a'; THEME.fill = 'rgba(3,12,6,0.92)'; THEME.hot = GOLD;
      try { g.imageSmoothingEnabled = false; if (!warm) { warm = true; for (let k = 0; k < 24; k++) fn(g, k * 0.083); } fn(g, t); } finally { THEME.edge = e; THEME.fill = f; THEME.hot = h; }
    };
  }

  /* ================= TITLES ================= */
  function title1(g, t) { // the hero and their gun roaring in the hive
    hive(g, t, 'cave', C_O);
    const f = anim(t, 3, 2);
    // bugs far back on the floor and a spitter on the ceiling
    for (let i = 0; i < 3; i++) { const bx = 150 + ((t * 14 + i * 40) % 120); bug(g, 't', anim(t + i * 0.3, 8, 2), bx, 151, 1, true); }
    bug(g, 's', f, 128, 150, 1, false);
    // the hero: armour at 2x, the gun-beast roaring
    const jaw = anim(t, 2.5, 4), J = [0, 1, 2, 2][jaw];
    put(g, glowPic(34, '#0c3a18', '#165a26'), 258, 104);
    shadow(g, 222, 151, 18);
    const [mx, my] = trooper(g, 0, 'stand', 0, 214, 151, { k: 2, mut: 3, jaw: J });
    if (J === 2) { burst(g, mx + 4, my + 4, (t * 2.5 % 4) / 4 * 0.8 + 0.2, 5, 12, [ACID[1], ACID[2], '#c8ffb0'], 26, 10); text(g, 'GRAAH!', 290, 72, ACID[1], { a: 'c' }); }
    bug(g, 'b', anim(t, 5, 2), 300, 151, 1, true);
    bigText(g, 'GUNBEAST', 160, 6, 3, R_NEON, R_NEONs);
    logoDrips(g, 94, 28, 130, t);
    text(g, 'YOUR GUN IS ALIVE. FEED IT WHAT YOU KILL.', 160, 38, PINK, { a: 'c' });
    btn(g, 14, 60, 96, 'PLAY', true, anim(t, 1.5, 2) === 0);
    btn(g, 14, 79, 96, 'CO-OP LOBBY', false, false);
    btn(g, 14, 95, 96, 'SETTINGS', false, false);
    text(g, 'BEST: HIVE DEPTH 9', 62, 114, DIM, { a: 'c' });
    R(g, 0, 160, W, 20, 'rgba(2,6,3,0.55)');
    text(g, '1-4 PLAYERS - COUCH OR ONLINE', 160, 167, SOFT, { a: 'c' });
  }
  function title2(g, t) { // four troopers dropping down the shaft into the hive's mouth
    g.drawImage(shaftBG(), 0, 0);
    g.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2); g.drawImage(shaftGlow(), 0, 0); g.globalAlpha = 1;
    // speed lines rushing up
    const r = rng(3); for (let i = 0; i < 16; i++) { const x = 60 + r() * 200, y = ((r() * H - t * 160) % H + H) % H; R(g, x, y, 1, 8 + r() * 10, i % 3 ? '#0f3a1a' : '#1a6a2a'); }
    for (let i = 0; i < 18; i++) { const x = 64 + r() * 192 + Math.sin(t + i) * 4, y = ((150 - (t * (10 + r() * 14) + r() * 150)) % 150 + 150) % 150 + 20; P(g, x, y, i % 4 ? NEON[0] : NEON[2]); }
    const drop = [[86, 92, 0], [134, 128, 1], [190, 104, 2], [238, 138, 3]];
    drop.forEach(([x, y, pi], i) => {
      const yy = y + Math.round(Math.sin(t * 2 + i * 1.7) * 3);
      R(g, x - 1, 0, 1, yy - 34, '#4a5060'); R(g, x, 0, 1, yy - 34, '#8a90a0');
      trooper(g, pi, 'jump', 0, x, yy, { mut: [0, 1, 2, 3][i], jaw: anim(t + i * 0.4, 3, 2) });
      R(g, x - 4, yy - 42, 2, 4 + anim(t + i, 12, 2), NEON[2]); R(g, x - 4, yy - 40, 2, 1, '#ffffff');
    });
    bigText(g, 'GUNBEAST', 160, 6, 3, R_NEON, R_NEONs);
    logoDrips(g, 94, 28, 130, t + 0.4);
    text(g, 'DROP IN. KILL. FEED. MUTATE.', 160, 38, TXT, { a: 'c' });
    text(g, 'THE HIVE GROWS EVERY MINUTE', 160, 49, SOFT, { a: 'c', sm: true });
    btn(g, 110, 158, 100, 'PRESS START', true, anim(t, 1.5, 2) === 0);
  }
  const T3_O = { c: -20, f: 152, seed: 14, hex: 14 };
  // the armoured forearm reaching in from the bottom left (hand at 30, 8 in the picture), and its glove
  const armPic = () => cached('arm3', 80, 72, (x) => build(x, 56, 8, 0, 3, [
    [[[-3, -1], [3, -1], [1, 6], [-5, 6]], JOINT[1]],
    [[[-7, 3], [2, 3], [-1, 10], [-12, 20], [-19, 20], [-17, 11]], CREW[0][1]],
    [[[-6, 4], [1, 4], [0, 5], [-15, 12], [-16, 11]], CREW[0][2], true], [[[0, 6], [1, 6], [-11, 20], [-12, 20]], CREW[0][0], true],
    [rc(-9, 9, 6, 1), CREW[0][0], true], [rc(-13, 14, 5, 1), CREW[0][0], true], [rc(-11, 6, 2, 2), GOLD, true]]));
  const glovePic = () => cached('glove3', 24, 20, (x) => build(x, 12, 6, 0, 3, [[rc(-3, -1, 6, 4), JOINT[2]], [rc(-3, -1, 6, 1), '#9aa0b0', true], [rc(-2, 1, 1, 2), JOINT[1], true], [rc(1, 1, 1, 2), JOINT[1], true]]));
  function title3(g, t) { // close up: the gun-beast crunching a beetle
    hive(g, t, 'wall', T3_O);
    put(g, glowPic(54, '#0c3a18', '#165a26'), 172, 104);
    const ch = anim(t, 3, 3), J = [2, 1, 0][ch], HX = 148, HY = 124;
    // the beetle in its mouth, flashing as it is crunched
    bug(g, 'b', 0, 226 + (ch === 2 ? -2 : 0), 124 + (ch === 2 ? 1 : 0), 2, true);
    g.drawImage(armPic(), HX - 56, HY - 8);
    gun(g, HX, HY, 2, J, 3, false, false);
    g.drawImage(glovePic(), HX - 12, HY - 6);
    if (ch === 2) { const p = (t * 3 % 1); burst(g, 212, 106, 0.3 + p * 0.7, 9, 16, [SHELL[1], SHELL[2], TEETH], 38, 16); star(g, 214, 96, 3, '#ffffff'); }
    text(g, 'CRUNCH!', 266, 66, SHELL[2], { a: 'c', s: 2 });
    floatText(g, '+SHELL SHOT', 266, 92, (t * 0.5) % 1, SHELL[1]);
    // the next meal, nervous
    bug(g, 's', anim(t, 4, 2), 296, 152, 1, true); bug(g, 't', anim(t, 8, 2), 272 + Math.round(Math.sin(t * 3) * 3), 152, 1, true);
    bigText(g, 'GUNBEAST', 160, 4, 3, R_FLESH, R_FLESHs);
    text(g, 'IT EATS WHAT YOU KILL. IT BECOMES WHAT IT EATS.', 160, 33, TXT, { a: 'c' });
    // what it eats becomes what it shoots
    panel(g, 6, 50, 92, 56);
    text(g, 'FEED IT', 52, 54, GOLD, { a: 'c', sh: null });
    [[ICON_SPIT, 'ACID SPIT', ACID[1]], [ICON_BEET, 'SHELL SHOT', SHELL[1]], [ICON_TICK, 'LEECH BITE', TICK[2]]].forEach(([ic, name, col], i) => {
      const yy = 66 + i * 12; put(g, ic, 14, yy + 3); text(g, '>', 22, yy, MUTE, { sh: null }); text(g, name, 30, yy, col, { sh: null, fit: 64 });
    });
    text(g, 'RUN 3 SAVED - DEPTH 4', 52, 110, DIM, { a: 'c', sm: true });
    R(g, 0, 159, W, 21, 'rgba(2,6,3,0.65)');
    btn(g, 30, 164, 74, 'SETTINGS', false, false);
    btn(g, 112, 163, 96, 'CONTINUE', true, anim(t, 1.5, 2) === 0);
    btn(g, 216, 164, 74, 'NEW RUN', false, false);
  }

  /* ================= MENUS ================= */
  function lobby(g, t) {
    hive(g, t, 'tun', T_O); dim(g, 0.6);
    bigText(g, 'CO-OP LOBBY', 160, 3, 2, R_NEON, R_NEONs);
    text(g, 'HIVE 1 - THE SOFT NEST - PICK YOUR GUN-BEAST', 160, 24, SOFT, { a: 'c', fit: 300 });
    const st = [[6, 5, 2, 3, 'READY'], [2, 6, 5, 1, 'READY'], [3, 2, 1, 2, 'PICK']];
    for (let i = 0; i < 4; i++) {
      const x = 6 + i * 78, y = 36, w = 74, h = 114, cx = x + w / 2, sel = i === 2;
      panel(g, x, y, w, h, sel && anim(t, 2, 2) === 0);
      if (i === 3) {
        text(g, 'P4', cx, y + 4, MUTE, { a: 'c', sh: null });
        g.globalAlpha = 0.25 + 0.12 * Math.sin(t * 3); hero(g, 3, 'stand', 0, cx - 6, y + 66, 1); gun(g, cx + 2, y + 50, 0, 0, 1); g.globalAlpha = 1;
        text(g, 'PRESS A', cx, y + 76, TXT, { a: 'c' }); text(g, 'TO JOIN', cx, y + 86, TXT, { a: 'c' });
        continue;
      }
      R(g, x + 1, y + 1, w - 2, 11, '#0c2414');
      text(g, 'P' + (i + 1) + ' ' + NAMES[i], cx, y + 3, CREW[i][1], { a: 'c', sh: null });
      g.drawImage(cached('slotbg', w - 8, 44, (q) => { vgrad(q, 0, 0, w - 8, 44, ['#030a05', '#0a2a12']); blob(q, (w - 8) / 2, 28, 30, 18, '#124a20', 0.8); R(q, 0, 40, w - 8, 1, NEON[1]); R(q, 0, 41, w - 8, 3, WALL[1]); }), x + 4, y + 14);
      trooper(g, i, 'stand', 0, cx - 10, y + 54, { mut: 0, jaw: anim(t + i * 0.5, 2, 3) === 0 ? 1 : 0 });
      text(g, sel ? '< ' + GUNS[i] + ' >' : GUNS[i], cx, y + 61, sel ? GOLD : PINK, { a: 'c', sh: null });
      [['BITE', st[i][0]], ['SPIT', st[i][1]], ['GUT', st[i][2]], ['HUNGER', st[i][3]]].forEach(([lab, n], k) => {
        const yy = y + 70 + k * 7; text(g, lab, x + 5, yy + 1, SOFT, { sh: null, sm: true }); pips(g, x + 34, yy, n, 6, lab === 'HUNGER' ? FL[1] : NEON[1]);
      });
      tag(g, x + 4, y + 99, w - 8, st[i][4] === 'READY' ? 'READY' : 'PICKING', st[i][4] === 'READY');
    }
    btn(g, 6, 159, 64, 'BACK', false, false);
    btn(g, 76, 159, 84, 'GUN INFO', false, false);
    text(g, 'READY 2/3', 193, 162, SOFT, { a: 'c' });
    btn(g, 228, 158, 86, 'DROP IN', true, anim(t, 1.5, 2) === 0);
  }
  function settings(g, t) {
    hive(g, t, 'tun', T_O);
    // live preview on the left: a gun getting hungry as the bar drains, the hive creeping in
    g.drawImage(creepPic(), -22 + Math.round(Math.sin(t * 1.5) * 2), 0);
    const food = 1 - (t * 0.25 % 1), st = food < 0.25;
    shadow(g, 82, 151, 9);
    trooper(g, 1, 'stand', 0, 76, 151, { st, jaw: st ? anim(t, 6, 3) : 0, mut: 1 });
    bar(g, 74, 112, 34, 5, food, st ? RED : FL[1], '#1a0a14'); put(g, ICON_FOOD, 69, 114);
    if (st) text(g, 'GRR', 112, 104, RED, { a: 'c', sm: true });
    text(g, 'LIVE PREVIEW', 76, 30, MUTE, { a: 'c', sh: null, sm: true });
    for (let i = 0; i < 2; i++) bug(g, 't', anim(t + i * 0.3, 8, 2), 112 + i * 14 + Math.round(Math.sin(t * 2 + i) * 2), 151, 1, true);
    // the side panel
    panel(g, 148, 4, 168, 172);
    text(g, 'SETTINGS', 154, 8, GOLD, { sh: null });
    text(g, 'SAVED', 312, 9, NEON[1], { a: 'r', sh: null, sm: true });
    ['GAME', 'HIVE', 'GUNS', 'HUD'].forEach((s, i) => { const on = i === 2; R(g, 152 + i * 41, 18, 39, 11, on ? GOLD : '#1e4a2a'); R(g, 153 + i * 41, 19, 37, 9, on ? '#1a1608' : '#06140a'); text(g, s, 171 + i * 41, 20, on ? GOLD : SOFT, { a: 'c', sh: null, sm: true }); });
    const rows = ['GUN HUNGER: NORMAL', 'STARVED GUN: BITES YOU', 'FED WEIGHT: SLOWS YOU', 'MUTATION SLOTS: 3', 'GUNS EAT ALLIES: NEVER', 'HIVE SPREADS: EVERY 60S', 'FRIENDLY FIRE: OFF', 'SCREEN SHAKE: ON'];
    const hotRow = 0;
    rows.forEach((s, i) => { const y = 33 + i * 14; drawBtn(g, { x: 152, y, w: 160, h: 12, label: s }, i === hotRow && anim(t, 2, 2) === 0); if (i === hotRow) { text(g, '<', 156, y + 3, GOLD, { sh: null }); text(g, '>', 303, y + 3, GOLD, { sh: null }); } });
    text(g, 'HOW FAST A GUN GETS HUNGRY.', 232, 147, SOFT, { a: 'c', sm: true });
    text(g, 'EMPTY BELLY - IT BITES YOU.', 232, 154, SOFT, { a: 'c', sm: true });
    btn(g, 152, 161, 50, 'RESET', false, false, 12);
    btn(g, 207, 161, 50, 'PEEK', false, false, 12);
    btn(g, 262, 161, 50, 'BACK', false, false, 12);
  }
  function results(g, t) {
    hive(g, t, 'tun', T_O); dim(g, 0.62);
    bigText(g, 'HIVE WINS', 160, 3, 2, R_FLESH, R_FLESHs);
    text(g, 'DEPTH 7 - 6:12 - 3 MUTATIONS - 0 REVIVES LEFT', 160, 24, SOFT, { a: 'c', fit: 308 });
    // crew table
    panel(g, 6, 36, 154, 116);
    R(g, 7, 37, 152, 11, '#0c2414');
    text(g, 'CREW', 11, 39, GOLD, { sh: null });
    text(g, 'KILLS', 104, 40, SOFT, { a: 'c', sh: null, sm: true }); text(g, 'FED', 128, 40, SOFT, { a: 'c', sh: null, sm: true }); text(g, 'BIT', 149, 40, SOFT, { a: 'c', sh: null, sm: true });
    const crew = [[0, 'GNASH', 41, 12, 1, 'MVP'], [1, 'DROOL', 33, 9, 3, ''], [2, 'GULP', 18, 14, 0, ''], [3, 'NIBS', 22, 3, 6, '']];
    crew.forEach(([pi, gn, k, fd, bt, mvp], i) => {
      const y = 51 + i * 25;
      if (i === 0) R(g, 8, y - 1, 150, 24, '#10301a');
      g.drawImage(cached('port' + pi, 26, 22, (q) => { R(q, 0, 0, 26, 22, '#06140a'); build(q, 13, 37, 0, 1, heroParts(CREW[pi], 'stand', 0)); }), 10, y);
      text(g, NAMES[pi], 40, y + 2, CREW[pi][1], { sh: null });
      if (mvp) text(g, mvp, 40 + tw(NAMES[pi]) + 5, y + 2, GOLD, { sh: null });
      text(g, gn + (i === 3 ? ' STARVED' : ''), 40, y + 12, i === 3 ? RED : PINK, { sh: null, sm: true, fit: 52 });
      text(g, String(k), 104, y + 6, TXT, { a: 'c', sh: null }); text(g, String(fd), 128, y + 6, NEON[1], { a: 'c', sh: null }); text(g, String(bt), 149, y + 6, bt > 4 ? RED : TXT, { a: 'c', sh: null });
    });
    // the mutation log
    panel(g, 166, 36, 148, 116, anim(t, 2, 2) === 0);
    text(g, 'MUTATION LOG', 240, 40, GOLD, { a: 'c', sh: null });
    text(g, "DOZER'S GNASH", 240, 50, PINK, { a: 'c', sh: null, sm: true });
    put(g, glowPic(22, '#0c3a18', '#165a26'), 240, 76);
    gun(g, 232, 92, 3, anim(t, 2, 3) === 1 ? 1 : 0, 2);
    const log = [['0:42', ICON_SPIT, 'ACID SPIT', ACID[1]], ['1:58', ICON_BEET, 'SHELL SHOT', SHELL[1]], ['3:10', ICON_FOOD, 'STARVED - BIT', RED], ['4:31', ICON_BEET, 'HEAVY SHELL', SHELL[2]]];
    log.forEach(([tm, ic, name, col], i) => { const y = 104 + i * 11; text(g, tm, 171, y, MUTE, { sh: null }); put(g, ic, 203, y + 3); text(g, name, 212, y, col, { sh: null, fit: 98 }); });
    btn(g, 6, 159, 64, 'LOBBY', false, false);
    btn(g, 76, 159, 84, 'KEEP GUN', false, false);
    btn(g, 214, 158, 100, 'DROP AGAIN', true, anim(t, 1.5, 2) === 0);
  }

  /* ================= PLAY ================= */
  function play1(g, t) { // the gun eats a spitter and mutates
    hive(g, t, 'tun', T_O);
    const p = (t * 0.7) % 1, f = anim(t, 6, 2);
    // an ally behind, walking up
    shadow(g, 40, 151, 8); trooper(g, 1, 'walk', f, 36, 151, { mut: 0, jaw: 0 });
    // the main trooper: the gun lunges forward and swallows the spitter
    put(g, glowPic(30, '#124a20', '#1e7a30'), 138, 120);
    shadow(g, 112, 151, 9);
    const lunge = p < 0.5 ? Math.round(p * 10) : 5, J = p < 0.35 ? 2 : p < 0.5 ? 1 : 0;
    if (p < 0.4) bug(g, 's', 0, 150 - Math.round(p * 12), 147 - Math.round(p * 20), 1, true, anim(t, 12, 6) === 0);
    const [mx, my] = trooper(g, 0, 'stand', 0, 106, 151, { mut: p < 0.5 ? 0 : 1, jaw: J, lunge, white: false });
    if (p >= 0.45) {
      const q = (p - 0.45) / 0.55;
      ring(g, mx - 8, my, 6 + q * 30, q < 0.5 ? NEON[2] : NEON[1]); ring(g, mx - 8, my, 2 + q * 18, ACID[1]);
      burst(g, mx - 6, my, q, 4, 16, [ACID[1], ACID[2], SPIT[1], '#ffffff'], 34, 18);
      star(g, mx - 2, my - 10, 2, '#ffffff');
      floatText(g, '+1 FOOD', mx - 8, my - 22, q, PINK);
    }
    if (p >= 0.45) { bigText(g, 'MUTATION!', 160, 40, 2, R_ACID, R_ACIDs); text(g, 'GNASH NOW SPITS ACID', 160, 60, ACID[2], { a: 'c' }); }
    else { bigText(g, 'CHOMP!', 160, 40, 2, R_FLESH, R_FLESHs); text(g, 'GNASH IS EATING A SPITTER', 160, 60, PINK, { a: 'c' }); }
    // more bugs coming: a spitter on the right lobbing acid, ticks on the floor
    bug(g, 's', f, 268, 151, 1, true);
    const gp = (t * 0.9) % 1; put(g, spitGlob, 256 - gp * 70, 138 - Math.sin(gp * PI) * 24);
    for (let i = 0; i < 3; i++) bug(g, 't', anim(t + i * 0.2, 8, 2), 196 + i * 13 + Math.round(Math.sin(t * 2 + i) * 3), 151, 1, true);
    bug(g, 'b', 0, 300, 151, 1, true);
    // HUD
    hudPlayer(g, 4, 4, 0, 0.72, 0.45 + (p >= 0.45 ? 0.2 : 0), 3, p >= 0.5 ? 1 : 0, t, false);
    hudHive(g, 210, 4, 37, 0.38, t);
    panel(g, 4, 160, 96, 16); text(g, 'SLOTS', 8, 164, SOFT, { sh: null, sm: true });
    for (let k = 0; k < 3; k++) { const sx = 34 + k * 21; R(g, sx, 162, 18, 12, OL); R(g, sx + 1, 163, 16, 10, k === 0 && p >= 0.5 ? '#2a4a08' : '#0a1a10'); if (k === 0 && p >= 0.5) put(g, ICON_ACID, sx + 9, 168); }
  }
  function play2(g, t) { // four players hold the tunnel
    hive(g, t, 'ledge', L_O);
    const f = anim(t, 6, 2), sh = anim(t, 10, 6) === 0 ? 1 : 0;
    g.save(); g.translate(sh, 0);
    // bugs: a big beetle on the floor, spitters on the ledge, a tick swarm
    const bf = anim(t, 4, 2), hit = anim(t, 5, 3) === 0;
    bug(g, 'b', bf, 280, 151, 2, true, hit && anim(t, 10, 2) === 0);
    bug(g, 's', f, 290, 106, 1, true); bug(g, 's', 1 - f, 268, 106, 1, true);
    for (let i = 0; i < 5; i++) bug(g, 't', anim(t + i * 0.13, 8, 2), 176 + i * 12 + Math.round(Math.sin(t * 3 + i * 2) * 3), 151, 1, true, i === 2 && hit);
    // P1 lobs acid globs
    shadow(g, 40, 151, 8); const m1 = trooper(g, 0, 'stand', 0, 36, 151, { mut: 1, jaw: anim(t, 4, 2) * 2 });
    for (let i = 0; i < 3; i++) { const q = (t * 0.8 + i / 3) % 1; put(g, glob, m1[0] + q * 140, m1[1] - Math.sin(q * PI) * 40 + q * 10); }
    // P2 fires shells straight
    shadow(g, 92, 151, 8); const m2 = trooper(g, 1, 'walk', f, 88, 151, { mut: 2, jaw: anim(t, 5, 2) });
    for (let i = 0; i < 3; i++) { const q = (t * 1.4 + i / 3) % 1, sx = m2[0] + q * 150; if (sx < 252) { put(g, shellShot, sx, m2[1] + 2); P(g, sx - 9, m2[1] + 2, SHELL[0]); P(g, sx - 12, m2[1] + 2, SHELL[0]); } }
    // P3 on the ledge bites a spitter's acid ball out of the air
    shadow(g, 216, 107, 8); const m3 = trooper(g, 2, 'stand', 0, 212, 106, { mut: 3, jaw: anim(t, 3, 2) * 2, lunge: anim(t, 3, 2) * 3 });
    put(g, spitGlob, m3[0] + 8 + Math.round(Math.sin(t * 6) * 2), m3[1]);
    // P4 jumping over the ticks
    const jy = 118 - Math.abs(Math.sin(t * 2.4)) * 16; trooper(g, 3, 'jump', 0, 146, jy, { mut: 0, jaw: 1 });
    shadow(g, 150, 151, 6);
    // hits on the beetle
    const hp = (t * 1.4) % 1;
    burst(g, 254, 134, hp, 7, 12, [SHELL[1], SHELL[2], '#ffffff'], 18, 12);
    if (hit) star(g, 256, 128, 3, '#ffffff');
    floatText(g, '+3', 262, 112, hp, GOLD); floatText(g, 'CRACK!', 214, 136, (t * 0.7) % 1, SHELL[2], 1);
    burst(g, 196, 142, (t * 0.8) % 1, 3, 10, [ACID[1], ACID[2]], 12, 10);
    g.restore();
    // HUD (not shaken)
    hudHive(g, 107, 4, 8, 0.92, t);
    panel(g, 4, 4, 58, 22); text(g, 'DEPTH 3', 8, 7, TXT, { sh: null }); text(g, 'KILLS 41', 8, 16, SOFT, { sh: null, sm: true });
    [[0, 0.8, 0.6, 1], [1, 0.55, 0.85, 2], [2, 0.9, 0.95, 3], [3, 0.3, 0.12, 0]].forEach(([pi, hp2, fd, mt], i) => hudChip(g, 4 + i * 79, 161, pi, hp2, fd, mt));
  }
  function play3(g, t) { // the starving gun turns on its owner
    hive(g, t, 'tun', T_O);
    // the hive creeping in from the left
    g.drawImage(creepPic(), -6 + Math.round(Math.sin(t * 1.3) * 2), -4);
    const ch = anim(t, 5, 3), J = [2, 0, 1][ch], bite = ch === 1, sx = bite ? (anim(t, 20, 2) ? 1 : -1) : 0;
    // the trooper recoils; the pale gun turns round and chomps the arm
    shadow(g, 156, 151, 10);
    hero(g, 0, 'hurt', 0, 152 + sx, 151, 1, false, bite && anim(t, 12, 6) === 0);
    gun(g, 178 + sx, 141 - (bite ? 0 : 2), 0, J, 1, true, true);
    put(g, GLOVE, 164 + sx, 141);
    if (bite) { star(g, 158, 132, 3, '#ffffff'); star(g, 166, 142, 2, PINK); }
    const p = (t * 1.2) % 1;
    floatText(g, '-6', 134, 112, p, RED, 2);
    burst(g, 160, 136, p, 21, 10, ['#ffffff', PINK, FLS[2]], 16, 8);
    text(g, 'CHOMP!', 186, 112, PINK, { a: 'c' });
    // an ally nearby, and food: a tick the player should kill and feed
    shadow(g, 270, 151, 8); trooper(g, 2, 'walk', anim(t, 6, 2), 266, 151, { mut: 2, jaw: 0, left: true });
    bug(g, 't', anim(t, 8, 2), 206, 151, 1, true);
    if (anim(t, 2, 2) === 0) { text(g, 'FOOD', 206, 132, ACID[1], { a: 'c', sm: true }); text(g, 'V', 206, 139, ACID[1], { a: 'c', sm: true }); }
    // warning
    g.globalAlpha = 0.35 + 0.35 * Math.abs(Math.sin(t * 4)); g.drawImage(vignette(), 0, 0); g.globalAlpha = 1;
    const blink = anim(t, 3, 2) === 0;
    panel(g, 72, 38, 176, 38, blink);
    bigText(g, 'STARVING!', 160, 40, 2, RAMPS.ember, RAMPS.emberSh);
    text(g, 'FEED IT OR IT FEEDS ON YOU', 160, 64, PINK, { a: 'c', fit: 170 });
    // HUD
    hudPlayer(g, 4, 4, 0, 0.28, 0, 1, 0, t, true);
    hudHive(g, 210, 4, 4, 0.98, t);
  }

  ART[ID] = {
    shots: [
      { kind: 'title', label: 'Title - Gunbeast roars in the hive', draw: withTheme(title1) },
      { kind: 'title', label: 'Title - Drop into the hive', draw: withTheme(title2) },
      { kind: 'title', label: 'Title - Feed it a beetle', draw: withTheme(title3) },
      { kind: 'menu', label: 'Co-op lobby - pick a gun-beast', draw: withTheme(lobby) },
      { kind: 'menu', label: 'Settings - gun rules', draw: withTheme(settings) },
      { kind: 'menu', label: 'Run results - mutation log', draw: withTheme(results) },
      { kind: 'play', label: 'Gun eats a spitter and mutates', draw: withTheme(play1) },
      { kind: 'play', label: 'Four players hold the tunnel', draw: withTheme(play2) },
      { kind: 'play', label: 'Starving gun bites its owner', draw: withTheme(play3) },
    ],
  };
})();
