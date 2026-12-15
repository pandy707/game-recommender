(() => {
  const ID = 'm1-03';
  const W = 320, H = 180;
  // ---------- cache: every static layer is painted once into its own canvas ----------
  const C = {};
  const once = (key, w, h, paint) => { let c = C[key]; if (!c) { let x; [c, x] = mk(w, h); paint(x, c); C[key] = c; } return c; };

  // ---------- palette: a grey city, neon echoes, a white runner ----------
  const CY = ['#0c5a70', '#22d8f0', '#d0fcff'], MG = ['#70105e', '#ff3ac8', '#ffd0f2'], LM = ['#1a6a2a', '#4ef05e', '#d4ffd4'];
  const RUN = ['#8a8ea0', '#e8eaf2', '#ffffff'], SC = ['#a83a10', '#ff7a2a', '#ffd0a0'];
  const MED = { gold: ['#a86a10', GOLD, '#fff0a0'], silver: ['#5a5e70', '#b8bccb', '#ffffff'], bronze: ['#6a3a1a', '#c8783a', '#ffd0a0'] };
  const SOFT = '#a8aab8', MUTE = '#6a6c7c', TXT = '#e8eaf2';
  // title / juice ramps (each its own row list, so bigText's cache never mixes shadows)
  const R_CM = ['#ffffff', '#d0fcff', '#7af0ff', '#2ad0f0', '#b04ae8', '#e83ac0', '#ff3a90'], R_CMs = '#24061e';
  const R_CY = ['#ffffff', '#e8feff', '#a8f6ff', '#50e2f8', '#22b8e0', '#1482aa', '#0a5272'], R_CYs = '#03141c';
  const R_MG = ['#ffffff', '#ffe4f6', '#ffa8e4', '#ff5ad0', '#e02ab0', '#a01a84', '#600c52'], R_MGs = '#1e0418';
  const R_LM = ['#ffffff', '#e8ffe8', '#b0ffb8', '#6af07a', '#38c84a', '#1e9030', '#0e5a1c'], R_LMs = '#04160a';

  const scene = (fn) => (g, t) => {
    const e = THEME.edge, f = THEME.fill, h = THEME.hot;
    THEME.edge = '#6c7082'; THEME.fill = 'rgba(10,11,16,0.92)'; THEME.hot = GOLD;
    g.save();
    try { fn(g, t); } finally { g.restore(); THEME.edge = e; THEME.fill = f; THEME.hot = h; }
  };

  // ---------- geometry ----------
  const lerp2 = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const seg = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy * w / 2, ny = ux * w / 2, e = w * 0.3;
    return [[a[0] - ux * e + nx, a[1] - uy * e + ny], [b[0] + ux * e + nx, b[1] + uy * e + ny], [b[0] + ux * e - nx, b[1] + uy * e - ny], [a[0] - ux * e - nx, a[1] - uy * e - ny]]; };
  const circ = (c, r, n) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); } return p; };

  // ---------- the runner: a skeleton per pose, built from outlined limb shapes ----------
  // local space: hip at 0,0, x forward, y down. About 22 px tall at k = 1.
  const POSE = {
    run1: { n: [2, -8], hd: [3, -11.5], eF: [-2, -5], hF: [-1.5, -2], eB: [4, -6], hB: [6.5, -8], kF: [4.5, 2.5], fF: [3, 7.5], kB: [-2.5, 3.5], fB: [-6.5, 5] },
    run2: { n: [2, -8], hd: [3, -11.5], eF: [4, -5.5], hF: [6.5, -7.5], eB: [-2, -5], hB: [-1.5, -2], kF: [-2, 3.5], fF: [-6, 6], kB: [4, 2.5], fB: [3.5, 7.5] },
    leap: { n: [3, -7.5], hd: [4.5, -10.8], eF: [6.5, -9], hF: [9, -11], eB: [-2, -6.5], hB: [-5, -5.5], kF: [5.5, -0.5], fF: [7.5, 4.5], kB: [-3, 3], fB: [-8.5, 3.5] },
    grind: { n: [1.5, -6.5], hd: [2.5, -10], eF: [-3, -5], hF: [-6.5, -6.5], eB: [4.5, -5], hB: [7.5, -6], kF: [4, 0], fF: [2.5, 4.5], kB: [-1.5, 1.5], fB: [-3, 4.5] },
    fall: { n: [-0.5, -8], hd: [-1, -11.5], eF: [-3.5, -10.5], hF: [-2.5, -14], eB: [3, -10], hB: [5.5, -13], kF: [3.5, 2], fF: [5, 6.5], kB: [-2.5, 3], fB: [-1.5, 7.5] },
    perch: { n: [2.2, -6.5], hd: [3.6, -9.8], eF: [5, -3.5], hF: [6.2, -0.6], eB: [0.5, -3], hB: [-1, 0], kF: [5, -1.2], fF: [4.5, 4.5], kB: [1.5, 4.5], fB: [-4, 4.5] },
    stand: { n: [0.3, -8], hd: [0.8, -11.5], eF: [0.8, -4.2], hF: [1.6, -1.2], eB: [-0.6, -4.3], hB: [-1, -1.2], kF: [0.8, 4], fF: [1, 8], kB: [-1, 4], fB: [-1.8, 8] },
  };
  function runnerParts(p, f, body, scarf, ghost) {
    const O = [0, 0], n = p.n, sh = lerp2(O, n, 0.86), h = p.hd, wv = f ? 0.8 : -0.4;
    const leg = ghost ? body : ['#4e5264', '#a8acbc', '#d4d8e4'], skin = ghost ? body : ['#9a5a40', '#e8b090', '#ffd8c0'], hair = ghost ? body[0] : '#3e3450';
    const shoe = (ft) => [[ft[0] - 1.2, ft[1] - 1.1], [ft[0] + 2.4, ft[1] - 0.6], [ft[0] + 2.4, ft[1] + 1], [ft[0] - 1.2, ft[1] + 1]];
    // the hood's tail direction: away from the face (back along -x of the head's own frame)
    const pony = [[h[0] - 1.5, h[1] - 2.6], [h[0] - 5, h[1] - 2.2 + wv], [h[0] - 7.6, h[1] - 0.6 + wv * 1.6], [h[0] - 5.4, h[1] + 0.2 + wv], [h[0] - 2, h[1] + 0.6]];
    const hairCap = [[h[0] + 0.6, h[1] - 0.4]]; for (let i = 0; i <= 8; i++) { const a = (150 + i * 24) * Math.PI / 180; hairCap.push([h[0] + Math.cos(a) * 3.4, h[1] + Math.sin(a) * 3.4]); }
    const parts = [
      [seg(sh, p.eB, 1.9), body[0]], [seg(p.eB, p.hB, 1.7), body[0]],
      [seg(O, p.kB, 2.8), leg[0]], [seg(p.kB, p.fB, 2.4), leg[0]], [shoe(p.fB), scarf[0]],
      [pony, hair],
      [seg(O, n, 4.6), body[1]],
      [seg(O, p.kF, 3), leg[1]], [seg(p.kF, p.fF, 2.6), leg[1]], [shoe(p.fF), scarf[1]],
      [seg(sh, p.eF, 2), body[1]], [seg(p.eF, p.hF, 1.8), body[1]],
      [circ(h, 3.2, 14), skin[1]],
      [seg(lerp2(O, n, 0.2), lerp2(O, n, 0.92), 1.4).map(([x, y]) => [x - 1.1, y - 0.3]), body[2], true],
      [seg(O, lerp2(O, p.kF, 0.8), 1).map(([x, y]) => [x - 0.6, y - 0.6]), leg[2], true],
      [seg(lerp2(O, n, 0.55), lerp2(O, n, 0.9), 1.6).map(([x, y]) => [x + 0.9, y]), scarf[1], true],
      [hairCap, hair, true],
      [circ([h[0] - 1.4, h[1] - 1.8], 1, 6), ghost ? body[2] : '#8a7aa8', true],
    ];
    if (!ghost) parts.push([[[h[0] + 1.3, h[1] - 0.6], [h[0] + 2.4, h[1] - 0.6], [h[0] + 2.4, h[1] + 0.5], [h[0] + 1.3, h[1] + 0.5]], '#161824', true]);
    return parts;
  }
  const qa = (a) => Math.round(a * 20) / 20;
  function runner(pose, k, a, f) {
    a = qa(a || 0); const S = Math.ceil(38 * k);
    return once('rn|' + pose + '|' + k + '|' + a + '|' + (f || 0), S, S, (x) => build(x, S / 2, S / 2, a, k, runnerParts(POSE[pose], f, RUN, SC)));
  }
  // a frozen echo of a past run: the runner in the echo's colours with scanlines
  function ghost(pose, k, a, ramp) {
    a = qa(a || 0); const S = Math.ceil(38 * k);
    return once('gh|' + pose + '|' + k + '|' + a + '|' + ramp[1], S, S, (x) => {
      build(x, S / 2, S / 2, a, k, runnerParts(POSE[pose], 0, [ramp[0], ramp[1], ramp[2]], [ramp[0], ramp[0], ramp[1]], true));
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(4,4,10,0.5)';
      for (let y = 0; y < S; y += 2) x.fillRect(0, y, S, 1);
      x.globalCompositeOperation = 'source-over';
    });
  }

  // ---------- echo trails: a frozen light path baked once (glow dither, dark rim, main tube, white-hot core) ----------
  function spline(pts, step) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const n = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
      for (let s = 0; s < n; s++) { const u = s / n, u2 = u * u, u3 = u2 * u;
        out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u3))); }
    }
    out.push(pts[pts.length - 1]); return out;
  }
  function paintTrails(x, w, h, list) {
    const F = list.map((tr) => {
      const sm = spline(tr.pts, 0.5), wd = tr.wd || 1, R0 = Math.ceil(7.5 * wd), d = new Float32Array(w * h).fill(99);
      for (const [px, py] of sm) { const cx = Math.round(px), cy = Math.round(py);
        for (let yy = Math.max(0, cy - R0); yy <= Math.min(h - 1, cy + R0); yy++) for (let xx = Math.max(0, cx - R0); xx <= Math.min(w - 1, cx + R0); xx++) {
          const dd = Math.hypot(xx + 0.5 - px, yy + 0.5 - py) / wd, i = yy * w + xx; if (dd < d[i]) d[i] = dd; } }
      return { d, ramp: tr.ramp, sm, wd };
    });
    for (const f of F) { x.fillStyle = f.ramp[0]; for (let i = 0; i < w * h; i++) { const dd = f.d[i]; if (dd > 2.6 && dd < 7.5) { const xx = i % w, yy = (i / w) | 0; if (bay(xx, yy) < 0.62 * (1 - (dd - 2.6) / 4.9)) x.fillRect(xx, yy, 1, 1); } } }
    for (const f of F) for (let i = 0; i < w * h; i++) { const dd = f.d[i]; if (dd <= 2.6) { x.fillStyle = dd <= 0.8 ? f.ramp[2] : dd <= 1.8 ? f.ramp[1] : f.ramp[0]; x.fillRect(i % w, (i / w) | 0, 1, 1); } }
    // frame ticks: little light rungs along the path, so it reads as a frozen recording, not a pipe
    for (const f of F) for (let i = 24; i < f.sm.length - 2; i += 22) { const a = f.sm[i - 1], b = f.sm[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, p = f.sm[i];
      for (const s of [-1, 1]) P(x, p[0] + nx * 3.6 * s * f.wd, p[1] + ny * 3.6 * s * f.wd, f.ramp[1]); }
  }
  // flowing light along a baked trail (S = samples 1 px apart)
  function flow(g, t, S, ramp, n, sp) { const L = S.length; for (let k = 0; k < n; k++) { const p = S[Math.floor((((t * sp / L) + k / n) % 1) * L)]; if (!p) continue; R(g, p[0] - 1, p[1], 3, 1, ramp[2]); R(g, p[0], p[1] - 1, 1, 3, ramp[2]); P(g, p[0], p[1], '#ffffff'); } }
  const samples = (pts) => spline(pts, 1);
  function ring(g, cx, cy, rad, col) { const n = Math.max(10, Math.round(rad * 6)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P(g, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, col); } }

  // ---------- the grey city ----------
  function sky(v) {
    return once('sky' + v, W, H, (x) => {
      const r = rng(30 + v);
      if (v === 3) vgrad(x, 0, 0, W, H, ['#08090c', '#0d0e13', '#121318', '#17181e', '#1c1d24']);
      else vgrad(x, 0, 0, W, H, ['#050609', '#090a0e', '#0e0f14', '#14151b', '#1b1c23']);
      if (v !== 3) for (let i = 0; i < 70; i++) P(x, r() * W, r() * 110, r() < 0.2 ? '#6a6c78' : '#2a2c34');
      if (v === 1) {
        const mx = 284, my = 50; blob(x, mx, my, 40, 40, '#121318', 1.2); blob(x, mx, my, 26, 26, '#1a1b22', 1.2);
        disc(x, mx, my, 14, OL); disc(x, mx, my, 13, '#7a7c88'); disc(x, mx - 1, my - 1, 12, '#b8bac6');
        disc(x, mx + 3, my + 3, 3, '#9a9ca8'); disc(x, mx - 5, my + 4, 2, '#a4a6b2'); disc(x, mx + 6, my - 4, 1, '#a4a6b2'); disc(x, mx - 5, my - 5, 3, '#dcdee6'); P(x, mx - 6, my - 6, '#ffffff');
      }
      if (v === 2) {
        blob(x, 160, 96, 76, 76, '#101116', 1.3); blob(x, 160, 96, 58, 58, '#16171d', 1.3);
        disc(x, 160, 96, 45, OL); disc(x, 160, 96, 44, '#34363f'); disc(x, 158, 94, 42, '#464853');
        blob(x, 146, 80, 26, 22, '#5a5c68', 1.2); blob(x, 142, 76, 12, 10, '#6e707c', 1.2);
        for (const [cx, cy, cr] of [[176, 104, 7], [150, 116, 5], [182, 80, 4], [136, 96, 3], [168, 124, 3], [190, 112, 2]]) { disc(x, cx, cy, cr, '#383a44'); disc(x, cx - 1, cy - 1, Math.max(0, cr - 1), '#2c2e36'); P(x, cx + cr - 1, cy + cr - 1, '#5a5c68'); }
      }
      if (v === 3) { for (const [cx, cy, rx, ry, col] of [[60, 20, 110, 18, '#15161c'], [230, 34, 130, 20, '#191a21'], [140, 54, 160, 14, '#16171d'], [290, 12, 70, 12, '#1d1e25']]) blob(x, cx, cy, rx, ry, col, 1.3); }
    });
  }
  // a skyline strip 640 wide that wraps, so it can scroll forever
  function strip(key, h, o) {
    return once(key, 640, h, (x) => {
      const r = rng(o.seed); let X = 0;
      const B = (X0, bw, bh, sd) => {
        const q = rng(sd), top = h - bh, kind = q();
        x.fillStyle = o.col; x.fillRect(X0, top, bw, bh);
        if (kind < 0.22) { x.fillRect(X0 + 2, top - 4, bw - 4, 4); R(x, X0 + 2, top - 4, 1, 4, o.edge); }
        else if (kind < 0.42) { x.fillRect(X0 + (bw >> 1), top - 12, 1, 12); x.fillRect(X0 + (bw >> 1) - 1, top - 5, 3, 5); }
        else if (kind < 0.5) poly(x, [[X0, top + 1], [X0 + bw / 2, top - bw * 0.7], [X0 + bw, top + 1]], o.col);
        else if (kind < 0.6) { x.fillRect(X0 + 3, top - 6, 6, 4); x.fillRect(X0 + 4, top - 2, 1, 2); x.fillRect(X0 + 7, top - 2, 1, 2); }
        R(x, X0, top, 1, bh, o.edge);
        for (let yy = top + 3; yy < h - 2; yy += o.ws) for (let xx = X0 + 2; xx < X0 + bw - 2; xx += o.wx) { const v = q(); if (v < o.on) R(x, xx, yy, o.wz, o.wz, q() < 0.25 ? o.hot : o.lit); else if (v < o.on + 0.4) R(x, xx, yy, o.wz, o.wz, o.off); }
      };
      while (X < 640) { const bw = o.w0 + ((r() * (o.w1 - o.w0)) | 0), bh = o.h0 + ((r() * (o.h1 - o.h0)) | 0), sd = (r() * 1e6) | 0; B(X, bw, bh, sd); if (X + bw > 640) B(X - 640, bw, bh, sd); X += bw + (r() < 0.35 ? 2 + ((r() * 7) | 0) : 0); }
    });
  }
  const far = () => strip('far', 110, { seed: 11, col: '#111217', edge: '#17181e', off: '#15161b', lit: '#22242c', hot: '#34363f', on: 0.1, ws: 4, wx: 3, wz: 1, w0: 14, w1: 34, h0: 30, h1: 96 });
  const mid = () => strip('mid', 90, { seed: 23, col: '#191a20', edge: '#26272e', off: '#1e1f25', lit: '#3a3c46', hot: '#7a7c88', on: 0.12, ws: 5, wx: 4, wz: 2, w0: 18, w1: 40, h0: 20, h1: 74 });
  const haze = () => once('haze', W, 30, (x) => { for (let j = 0; j < 30; j++) for (let i = 0; i < W; i++) if (bay(i, j) < 0.35 * (1 - Math.abs(j - 15) / 15)) P(x, i, j, '#1c1d24'); });
  function city(g, t, v, sp, fy, my) {
    g.drawImage(sky(v), 0, 0);
    const f = far(), m = mid(), of = Math.round(-((t * sp * 0.35) % 640)), om = Math.round(-((t * sp) % 640));
    g.drawImage(f, of, fy); g.drawImage(f, of + 640, fy);
    g.drawImage(haze(), 0, my + 10);
    g.drawImage(m, om, my); g.drawImage(m, om + 640, my);
  }

  // ---------- rooftops (the play layer's buildings): outlined, shaded, windowed, with roof props ----------
  function prop(x, k, px, Y, ant) {
    if (k === 'ac') { R(x, px - 1, Y - 10, 18, 10, OL); R(x, px, Y - 9, 16, 9, '#5a5c66'); R(x, px, Y - 9, 16, 1, '#a8aab6'); R(x, px, Y - 8, 1, 8, '#7a7c88'); R(x, px + 14, Y - 8, 2, 8, '#3a3b44');
      for (let i = 0; i < 4; i++) R(x, px + 3 + i * 2, Y - 7, 1, 5, '#2a2b32'); disc(x, px + 12, Y - 5, 2, '#3a3b44'); P(x, px + 11, Y - 6, '#9a9ca8'); }
    if (k === 'tank') { R(x, px + 1, Y - 7, 2, 7, OL); R(x, px + 9, Y - 7, 2, 7, OL); R(x, px + 4, Y - 7, 4, 1, OL);
      R(x, px - 1, Y - 23, 14, 17, OL); R(x, px, Y - 22, 12, 15, '#4a4c56'); R(x, px, Y - 22, 3, 15, '#6a6c78'); R(x, px + 1, Y - 22, 1, 15, '#8a8c98'); R(x, px + 9, Y - 22, 3, 15, '#34353e');
      R(x, px, Y - 17, 12, 1, '#24252c'); R(x, px, Y - 11, 12, 1, '#24252c'); polyOL(x, [[px - 1, Y - 22], [px + 6, Y - 29], [px + 13, Y - 22]], '#5e606b'); P(x, px + 4, Y - 25, '#a8aab6'); }
    if (k === 'ant') { R(x, px - 1, Y - 28, 3, 28, OL); R(x, px, Y - 27, 1, 27, '#8a8c98'); R(x, px - 4, Y - 21, 9, 3, OL); R(x, px - 3, Y - 20, 7, 1, '#6a6c78'); R(x, px - 3, Y - 13, 7, 3, OL); R(x, px - 2, Y - 12, 5, 1, '#6a6c78'); if (ant) ant.push([px, Y - 28]); }
    if (k === 'vent') { R(x, px - 1, Y - 8, 6, 8, OL); R(x, px, Y - 7, 4, 7, '#6a6c78'); R(x, px, Y - 7, 1, 7, '#9a9ca8'); R(x, px + 3, Y - 7, 1, 7, '#3a3b44'); R(x, px - 2, Y - 11, 8, 4, OL); R(x, px - 1, Y - 10, 6, 2, '#7a7c88'); R(x, px - 1, Y - 10, 6, 1, '#b8bac6'); }
    if (k === 'rail') { for (let i = 0; i < 6; i++) R(x, px + i * 5, Y - 6, 1, 6, '#4a4c56'); R(x, px, Y - 7, 26, 1, '#6a6c78'); }
  }
  function roof(x, X, Y, w, seed, props, ant) {
    const r = rng(seed), B = 190;
    for (const [k, px] of props || []) prop(x, k, X + px, Y, ant);
    R(x, X - 2, Y - 1, w + 4, 6, OL); R(x, X - 1, Y + 4, w + 2, B, OL);
    vgrad(x, X, Y + 5, w, Math.max(1, 182 - Y - 5), ['#34353e', '#2b2c34', '#23242b', '#1b1c22', '#141519']);
    R(x, X - 1, Y, w + 2, 1, '#a8aab6'); R(x, X - 1, Y + 1, w + 2, 2, '#5e606b'); R(x, X - 1, Y + 3, w + 2, 1, '#3e3f48');
    R(x, X, Y + 5, 1, B, '#4a4c56'); R(x, X + w - 2, Y + 5, 2, B, '#121317');
    for (let yy = Y + 11; yy < 178; yy += 13) for (let xx = X + 5; xx + 7 <= X + w - 4; xx += 11) {
      R(x, xx, yy, 7, 8, OL); const v = r();
      if (v < 0.2) { R(x, xx + 1, yy + 1, 5, 6, '#55575f'); R(x, xx + 1, yy + 1, 5, 2, '#8a8c98'); P(x, xx + 1, yy + 1, '#d8dae2'); }
      else { R(x, xx + 1, yy + 1, 5, 6, '#0e0f13'); P(x, xx + 1, yy + 1, '#2e3038'); P(x, xx + 2, yy + 1, '#24252c'); P(x, xx + 1, yy + 2, '#24252c'); }
      R(x, xx, yy + 8, 7, 1, '#44464f');
    }
  }
  function blink(g, t, ant) { const on = anim(t, 1.6, 2); for (const [x, y] of ant || []) { if (on) { P(g, x, y, '#ffffff'); P(g, x - 1, y, '#8a8c98'); P(g, x + 1, y, '#8a8c98'); P(g, x, y - 1, '#8a8c98'); } else P(g, x, y, '#5a5c66'); } }

  // ---------- small pieces ----------
  const icon = (rp) => once('ic' + rp[1], 11, 11, (x) => { polyOL(x, [[5.5, 1.5], [9, 5.5], [5.5, 9.5], [2, 5.5]], rp[1]); poly(x, [[5.5, 2.5], [5.5, 5.5], [3, 5.5]], rp[2]); poly(x, [[5.5, 5.5], [8, 5.5], [5.5, 8.5]], rp[0]); });
  const WHITE = ['#ffffff', '#ffffff', '#ffffff'];
  function medal(kind, r) {
    const cx = r + 4, cy = 2 * r + 4, h = cy + r + 3;
    return once('md' + kind + r, 2 * r + 8, h, (x) => {
      const top = cy - r, rw = Math.max(1.5, r * 0.45);
      build(x, 0, 0, 0, 1, [[[[cx - r * 0.95, 1], [cx - r * 0.95 + rw, 1], [cx + rw * 0.7, top + 1], [cx - rw * 0.3, top + 1]], MG[1]], [[[cx + r * 0.95 - rw, 1], [cx + r * 0.95, 1], [cx + rw * 0.3, top + 1], [cx - rw * 0.7, top + 1]], CY[1]]]);
      if (r >= 8) { poly(x, [[cx - r * 0.95, 1], [cx - r * 0.95 + 1.2, 1], [cx - rw * 0.3 + 1, top + 1], [cx - rw * 0.3, top + 1]], MG[2]); poly(x, [[cx + r * 0.95 - rw, 1], [cx + r * 0.95 - rw + 1.2, 1], [cx - rw * 0.7 + 1, top + 1], [cx - rw * 0.7, top + 1]], CY[2]); }
      const m = MED[kind]; orb(x, cx, cy, r, m);
      if (r >= 8) { const ir = Math.round(r * 0.58); disc(x, cx, cy, ir, m[0]); disc(x, cx - 1, cy - 1, ir - 1, m[1]);
        poly(x, [[cx - ir * 0.5, cy + ir * 0.45], [cx, cy - ir * 0.6], [cx + ir * 0.5, cy + ir * 0.45]], m[0]); P(x, cx - r + 3, cy - r + 3, '#ffffff'); }
    });
  }
  const pad = () => sprite(['.mmm.', 'm...m', 'm...m', 'LLLLL', 'LDLDL', 'LLLLL'], { m: '#8a8c98', L: '#6a6c78', D: '#2a2b32' });

  // ---------- the HUD: echoes used, the run timer, the medal still in reach ----------
  function hud(g, t, o) {
    panel(g, 4, 4, 80, 17); text(g, 'ECHOES', 8, 9, SOFT, { sh: null });
    o.ech.forEach((rp, i) => { const fl = o.fresh && i === o.ech.length - 1 && anim(t, 5, 2); put(g, icon(fl ? WHITE : rp), 51 + i * 8, 12); });
    panel(g, 112, 3, 96, 21); text(g, o.time, 160, 7, o.tc || '#ffffff', { a: 'c', s: 2 });
    if (o.split) text(g, o.split, 160, 27, o.sc || TXT, { a: 'c' });
    panel(g, 236, 4, 80, 17); put(g, medal(o.medal, 4), 247, 11); text(g, o.target, 258, 9, MED[o.medal][2], { sh: null });
  }
  function speedLines(g, t, seed, n, y0, y1) { const r = rng(seed); for (let i = 0; i < n; i++) { const y = (y0 + r() * (y1 - y0)) | 0, L = (8 + r() * 30) | 0, sp = 380 + r() * 220, x0 = r() * 420, c = r() < 0.35 ? '#e8eaf2' : '#4a4c58'; const x = ((x0 - t * sp) % 420 + 420) % 420 - 50; if (y > 56 && y < 94 && x + L > 186 && x < 290) continue; R(g, x, y, L, 1, c); } }
  function after(g, pic, pts) { pts.forEach(([x, y], i) => { g.globalAlpha = 0.45 - i * 0.12; put(g, tint(pic, i ? '#3a3c48' : '#6a6c7c'), x, y); }); g.globalAlpha = 1; }
  function tag(g, s, x, y, rp) { text(g, s, x, y, rp[1], { a: 'c', sm: true }); }
  function dim(g, a) { g.fillStyle = 'rgba(4,4,8,' + a + ')'; g.fillRect(0, 0, W, H); }
  const twinkle = (g, t, pts, col) => pts.forEach(([x, y], i) => { const f = anim(t + i * 0.37, 3, 4); if (f === 0) { P(g, x, y, '#ffffff'); P(g, x - 1, y, col); P(g, x + 1, y, col); P(g, x, y - 1, col); P(g, x, y + 1, col); } else if (f === 1) P(g, x, y, col); });

  // =================== PLAY 1: a run through three frozen echoes ===================
  const P1T = [
    { pts: [[52, 128], [74, 115], [92, 110], [104, 118], [110, 140], [112, 184]], ramp: CY },
    { pts: [[146, 113], [178, 90], [208, 80], [232, 88], [244, 112], [246, 184]], ramp: MG },
    { pts: [[24, 128], [60, 98], [110, 76], [160, 62], [214, 56], [262, 62], [300, 74], [336, 92]], ramp: LM },
  ];
  const P1 = () => once('p1', W, H, (x, c) => {
    c.ant = []; c.S = P1T.map((tr) => samples(tr.pts));
    roof(x, -2, 132, 96, 5, [['ac', 14], ['vent', 62]], c.ant);
    roof(x, 128, 118, 92, 6, [['ant', 12], ['tank', 64]], c.ant);
    roof(x, 262, 138, 64, 7, [['rail', 8]], c.ant);
    paintTrails(x, W, H, P1T);
  });
  function play1World(g, t) {
    city(g, t, 1, 10, 56, 96);
    const fg = P1(); g.drawImage(fg, 0, 0); blink(g, t, fg.ant);
    flow(g, t, fg.S[0], CY, 2, 40); flow(g, t, fg.S[1], MG, 2, 40); flow(g, t, fg.S[2], LM, 3, 50);
    put(g, ghost('fall', 1.2, 0.5, CY), 111, 152); put(g, ghost('fall', 1.2, -0.4, MG), 245, 148); put(g, ghost('leap', 1.2, -0.2, LM), 214, 44);
    tag(g, 'RUN 1', 111, 164, CY); tag(g, 'RUN 2', 245, 160, MG); tag(g, 'RUN 3', 242, 38, LM);
    // the live runner on roof B
    const f = anim(t, 10, 2), rx = 170;
    for (let k = 0; k < 3; k++) { const ph = (t * 3 + k / 3) % 1; R(g, rx - 8 - ph * 14, 116 - ph * 4, ph < 0.5 ? 2 : 1, 1, ph < 0.5 ? '#9a9ca8' : '#5a5c66'); }
    put(g, runner(f ? 'run2' : 'run1', 1.4, 0, f), rx, 105);
  }
  const play1 = scene((g, t) => {
    play1World(g, t);
    hud(g, t, { ech: [CY, MG, LM], time: '0:24.61', split: '-0.42', sc: '#c8f0d0', medal: 'silver', target: '0:45.00' });
  });

  // =================== PLAY 2: grinding an old echo at full speed ===================
  const P2T = [
    { pts: [[-12, 52], [50, 60], [120, 76], [190, 96], [250, 114], [300, 126], [336, 132]], ramp: CY, wd: 1.15 },
    { pts: [[30, 182], [60, 140], [110, 122], [160, 124], [196, 146], [206, 184]], ramp: MG },
    { pts: [[210, 30], [250, 34], [290, 46], [336, 66]], ramp: LM },
  ];
  const P2 = () => once('p2', W, H, (x, c) => {
    c.ant = []; c.S = P2T.map((tr) => samples(tr.pts));
    roof(x, -2, 154, 64, 8, [['vent', 30]], c.ant);
    roof(x, 232, 164, 92, 9, [['ac', 20], ['ant', 70]], c.ant);
    paintTrails(x, W, H, P2T);
  });
  const along = (S, px) => { let b = 1; for (let i = 1; i < S.length - 1; i++) if (Math.abs(S[i][0] - px) < Math.abs(S[b][0] - px)) b = i; const a = S[b - 1], c = S[b + 1]; return [S[b][0], S[b][1], Math.atan2(c[1] - a[1], c[0] - a[0])]; };
  const play2 = scene((g, t) => {
    city(g, t, 1, 60, 70, 104);
    const fg = P2(); g.drawImage(fg, 0, 0); blink(g, t, fg.ant);
    flow(g, t, fg.S[1], MG, 2, 40); flow(g, t, fg.S[2], LM, 2, 40); flow(g, t, fg.S[0], CY, 4, 120);
    speedLines(g, t, 5, 26, 30, 176);
    const [px, py, a] = along(fg.S[0], 120), nx = Math.sin(a), ny = -Math.cos(a), hx = px + nx * 10, hy = py + ny * 10;
    const pic = runner('grind', 1.4, a, anim(t, 12, 2));
    after(g, pic, [[hx - 12 * Math.cos(a), hy - 12 * Math.sin(a)], [hx - 22 * Math.cos(a), hy - 22 * Math.sin(a)], [hx - 32 * Math.cos(a), hy - 32 * Math.sin(a)]]);
    // sparks off the rail
    const fx = px - 2, fy = py - 2;
    for (let k = 0; k < 10; k++) { const ph = (t * 3.2 + k / 10) % 1, sx = fx - ph * (14 + (k % 3) * 6), sy = fy - Math.sin(ph * 3) * (5 + (k % 4)) + ph * ph * 10; R(g, sx, sy, 2, 1, ph < 0.35 ? '#ffffff' : ph < 0.7 ? CY[2] : CY[1]); if (ph < 0.3) P(g, sx, sy - 1, '#ffffff'); }
    put(g, pic, hx, hy);
    const by = 62 + bob(t, 8, 1);
    bigText(g, 'GRIND!', 236, by, 2, R_CY, R_CYs);
    text(g, 'RIDING RUN 1', 236, by + 21, CY[2], { a: 'c' });
    hud(g, t, { ech: [CY, MG, LM], time: '0:17.08', split: '-1.36', sc: '#c8f0d0', medal: 'silver', target: '0:45.00' });
  });

  // =================== PLAY 3: a fall, and the new echo freezes ===================
  const P3T = [
    { pts: [[96, 116], [130, 94], [170, 88], [200, 98], [210, 120], [212, 184]], ramp: CY },
    { pts: [[40, 116], [90, 82], [150, 62], [210, 58], [262, 70], [296, 96], [304, 106]], ramp: MG },
  ];
  const P3N = [{ pts: [[20, 115], [80, 115], [136, 115], [148, 109], [157, 112], [163, 124], [165, 138]], ramp: LM, wd: 1.1 }];
  const P3 = () => once('p3', W, H, (x, c) => {
    c.ant = []; c.S = P3T.map((tr) => samples(tr.pts));
    roof(x, -2, 120, 150, 10, [['ac', 20], ['tank', 70], ['vent', 118]], c.ant);
    roof(x, 222, 112, 104, 11, [['ant', 30], ['ac', 60]], c.ant);
    // the dark alley between them
    for (let j = 150; j < 180; j++) for (let i = 150; i < 220; i++) if (bay(i, j) < (j - 150) / 40) P(x, i, j, '#07080b');
    paintTrails(x, W, H, P3T);
  });
  const P3n = () => once('p3n', W, H, (x, c) => { c.S = samples(P3N[0].pts); paintTrails(x, W, H, P3N); });
  const play3 = scene((g, t) => {
    city(g, t, 1, 4, 56, 96);
    const fg = P3(); g.drawImage(fg, 0, 0); blink(g, t, fg.ant);
    put(g, ghost('fall', 1.2, 0.3, CY), 211, 152);
    dim(g, 0.45);
    const nt = P3n(); g.drawImage(nt, 0, 0); flow(g, t, nt.S, LM, 3, 70);
    const cx = 164, cy = 146, ph = (t * 1.4) % 1;
    ring(g, cx, cy, 5 + ph * 22, ph < 0.5 ? LM[2] : LM[1]); ring(g, cx, cy, 3 + ((ph + 0.5) % 1) * 22, (ph + 0.5) % 1 < 0.5 ? LM[2] : LM[0]);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3, d = 16 + ((t * 16 + k * 3) % 8), sx = cx + Math.cos(a) * d, sy = cy + Math.sin(a) * d * 0.8, c = k % 2 ? LM[2] : '#ffffff'; P(g, sx, sy, c); P(g, sx - 1, sy, LM[1]); P(g, sx + 1, sy, LM[1]); P(g, sx, sy - 1, LM[1]); P(g, sx, sy + 1, LM[1]); }
    put(g, runner('fall', 1.4, 0.6 + Math.floor(t * 6) % 4 * 0.05, anim(t, 8, 2)), cx, cy);
    const by = 44 + bob(t, 5, 1);
    bigText(g, 'ECHO SAVED', 160, by, 2, R_LM, R_LMs);
    text(g, 'RUN 4 IS FROZEN - RIDE IT NEXT TRY', 160, by + 22, LM[2], { a: 'c' });
    g.fillStyle = 'rgba(4,4,8,0.8)'; g.fillRect(0, 167, W, 13); if (anim(t, 2, 2)) text(g, 'R - RETRY NOW', 160, 170, TXT, { a: 'c' });
    hud(g, t, { ech: [CY, MG, CY, LM], fresh: true, time: '0:31.92', tc: '#ff8a8a', medal: 'bronze', target: '0:52.00' });
  });

  // =================== MENU 1: level select ===================
  const thumb = (i) => once('lt' + i, 48, 13, (x) => {
    const r = rng(90 + i), rp = [CY, MG, LM][i % 3];
    vgrad(x, 0, 0, 48, 13, ['#0c0d11', '#14151a', '#1c1d23']);
    let X = 0; while (X < 48) { const w = 6 + ((r() * 10) | 0), Y = 7 + ((r() * 4) | 0); R(x, X, Y, w - 2, 13, '#3a3b44'); R(x, X, Y, w - 2, 1, '#7a7c88'); X += w; }
    let py = 6; for (let k = 0; k < 48; k++) { py += Math.sin(k * 0.3 + i) * 0.6; P(x, k, py + 1, rp[0]); P(x, k, py, rp[1]); }
  });
  const PREV = [{ pts: [[-4, 34], [20, 30], [40, 18], [62, 14], [84, 22], [96, 52]], ramp: CY, wd: 0.6 }, { pts: [[10, 34], [44, 26], [74, 8], [100, 6], [122, 16]], ramp: MG, wd: 0.6 }];
  const preview = () => once('pv', 116, 46, (x) => {
    vgrad(x, 0, 0, 116, 46, ['#0a0b0f', '#101116', '#17181e', '#1e1f26']);
    const r = rng(4); for (let X = 0; X < 116; X += 7) { const h = 6 + ((r() * 16) | 0); R(x, X, 46 - h - 8, 6, h + 8, '#191a20'); }
    for (const [X, Y, w] of [[-2, 36, 34], [44, 32, 30], [90, 38, 30]]) { R(x, X - 1, Y - 1, w + 2, 20, OL); vgrad(x, X, Y, w, 12, ['#3a3b44', '#24252b']); R(x, X, Y, w, 1, '#9a9ca8'); }
    paintTrails(x, 116, 46, PREV);
  });
  const LV = [
    ['1-1', 'gold', '0:22.40'], ['1-2', 'gold', '0:31.08'], ['1-3', 'silver', '0:44.71'],
    ['1-4', 'gold', '0:28.55'], ['1-5', 'silver', '0:41.27'], ['1-6', 'bronze', '0:58.02'],
    ['1-7', null, '-:--.--'], ['1-8', 'lock'], ['1-9', 'lock'],
  ];
  const menuLevels = scene((g, t) => {
    city(g, t, 1, 6, 56, 96); dim(g, 0.6);
    text(g, 'SELECT COURSE', 8, 5, GOLD);
    put(g, medal('gold', 3), 242, 8); text(g, 'GOLDS 3/27', 312, 5, TXT, { a: 'r' });
    [['DOWNTOWN', 56], ['THE DOCKS', 60], ['SPIRES', 44], ['NEON MILE', 60]].reduce((x0, [s, w], i) => {
      if (i === 3) drawBtn(g, { x: x0, y: 17, w, h: 11, label: s, off: true }); else { panel(g, x0, 17, w, 11, i === 0); text(g, s, x0 + w / 2, 19, i === 0 ? GOLD : '#c8cad4', { a: 'c', sh: null, fit: w - 4 }); }
      return x0 + w + 3; }, 8);
    LV.forEach(([n, m, tm], i) => {
      const x0 = 8 + (i % 3) * 60, y0 = 32 + Math.floor(i / 3) * 44, sel = i === 4;
      if (m === 'lock') { panel(g, x0, y0, 56, 40); put(g, pad(), x0 + 28, y0 + 16); text(g, n, x0 + 4, y0 + 4, '#4a4c58', { sh: null }); text(g, 'LOCKED', x0 + 28, y0 + 28, '#4a4c58', { a: 'c', sh: null }); return; }
      panel(g, x0, y0, 56, 40, sel); if (sel) R(g, x0 + 1, y0 + 1, 54, 38, '#1c1e26');
      text(g, n, x0 + 4, y0 + 4, sel ? '#ffffff' : TXT, { sh: null });
      if (m) put(g, medal(m, 3), x0 + 48, y0 + 8); else text(g, 'NEW', x0 + 52, y0 + 4, CY[1], { a: 'r', sh: null, sm: true });
      R(g, x0 + 3, y0 + 13, 50, 15, OL); g.drawImage(thumb(i), x0 + 4, y0 + 14);
      text(g, tm, x0 + 28, y0 + 30, m ? '#c8cad4' : MUTE, { a: 'c', sh: null });
    });
    panel(g, 190, 32, 126, 136, true);
    text(g, '1-5 CRANE LINE', 253, 36, '#ffffff', { a: 'c', sh: null, fit: 118 });
    R(g, 194, 46, 118, 48, OL); g.drawImage(preview(), 195, 47);
    flow(g, t, PREV_S(), CY, 2, 30);
    const rows = [['BEST', '0:41.27', '#ffffff'], ['ECHOES USED', '2', MG[1]], ['GOLD TARGET', '0:38.00', GOLD], ['SILVER', '0:45.00', MED.silver[2]]];
    rows.forEach(([a, b, c], i) => { text(g, a, 196, 99 + i * 10, SOFT, { sh: null }); text(g, b, 310, 99 + i * 10, c, { a: 'r', sh: null }); });
    text(g, 'GOLD NEEDS ZERO ECHOES', 253, 139, CY[2], { a: 'c', sm: true });
    drawBtn(g, { x: 196, y: 148, w: 114, h: 15, label: 'RUN IT', main: true });
    text(g, 'TOTAL 4:06.03 - ESC BACK', 96, 170, MUTE, { a: 'c', sm: true });
  });
  const PREV_S = () => { const c = preview(); if (!c.S) c.S = samples(PREV[0].pts.map(([x, y]) => [x + 195, y + 47])).filter((p) => p[0] > 195 && p[0] < 311 && p[1] > 47 && p[1] < 93); return c.S; };

  // =================== MENU 2: settings overlay ===================
  const plusPix = (g, cx, cy, col) => { R(g, cx - 2, cy, 5, 1, col); R(g, cx, cy - 2, 1, 5, col); };
  const menuSettings = scene((g, t) => {
    play1World(g, t);
    dim(g, 0.7);
    panel(g, 70, 10, 180, 164);
    text(g, 'SETTINGS', 160, 14, GOLD, { a: 'c' });
    ['GAME', 'VIDEO', 'AUDIO', 'KEYS'].forEach((s, i) => { const x0 = 76 + i * 43; panel(g, x0, 25, 40, 11, i === 0); text(g, s, x0 + 20, 27, i === 0 ? GOLD : '#c8cad4', { a: 'c', sh: null }); });
    const rows = [['ECHO TRAILS', 'LAST 3'], ['ECHO GLOW', 'SOFT'], ['GHOST RACER', 'BEST RUN'], ['TIMER', '0.001 S'], ['SPLITS', 'ON'], ['AUTO RETRY', 'ON FALL'], ['SPEED LINES', 'ON'], ['SCREEN SHAKE', 'LOW']];
    rows.forEach(([a, b], i) => {
      const y = 40 + i * 13, hot = i === 2, step = i === 0, x0 = step ? 90 : 76, w = step ? 140 : 168;
      panel(g, x0, y, w, 12, hot); if (hot) R(g, x0 + 1, y + 1, w - 2, 10, '#262833');
      text(g, a + ':', x0 + 5, y + 3, hot ? '#ffffff' : SOFT, { sh: null }); text(g, b, x0 + w - 5, y + 3, hot ? GOLD : TXT, { a: 'r', sh: null });
      if (step) { panel(g, 76, y, 12, 12); R(g, 80, y + 6, 5, 1, TXT); panel(g, 232, y, 12, 12); plusPix(g, 238, y + 6, TXT); }
    });
    text(g, 'RACE A SEE-THRU COPY OF YOUR BEST', 160, 146, MUTE, { a: 'c', sm: true });
    drawBtn(g, { x: 76, y: 155, w: 80, h: 13, label: 'DEFAULTS' });
    drawBtn(g, { x: 164, y: 155, w: 80, h: 13, label: 'BACK' });
  });

  // =================== MENU 3: results ===================
  const RST = [
    { pts: [[-10, 150], [40, 120], [90, 132], [120, 184]], ramp: CY },
    { pts: [[-10, 40], [50, 30], [110, 44], [160, 30], [220, 12], [260, -4]], ramp: MG },
    { pts: [[-10, 176], [60, 166], [130, 172], [180, 160], [240, 170], [330, 160]], ramp: LM },
  ];
  const RS = () => once('rs', W, H, (x, c) => { c.S = RST.map((tr) => samples(tr.pts)); roof(x, -2, 160, 140, 12, [['ac', 30], ['ant', 100]], (c.ant = [])); paintTrails(x, W, H, RST); });
  const menuResults = scene((g, t) => {
    city(g, t, 2, 4, 62, 100);
    const fg = RS(); g.drawImage(fg, 0, 0); blink(g, t, fg.ant); fg.S.forEach((S, i) => flow(g, t, S, RST[i].ramp, 2, 40));
    dim(g, 0.3);
    const my = 62 + bob(t, 3, 2);
    blob(g, 74, my + 12, 30, 30, '#3a2a08', 0.8);
    put(g, medal('gold', 18), 74, my);
    twinkle(g, t, [[48, 40], [102, 52], [56, 96], [96, 92], [74, 22], [40, 70]], GOLD);
    bigText(g, 'GOLD!', 74, 106, 3, RAMPS.honey, RAMPS.honeySh);
    text(g, 'ZERO ECHO RUN', 74, 136, CY[2], { a: 'c' });
    panel(g, 150, 12, 164, 158);
    text(g, 'COURSE CLEAR', 232, 16, GOLD, { a: 'c' }); text(g, '1-5 CRANE LINE', 232, 26, SOFT, { a: 'c', sh: null });
    R(g, 156, 36, 152, 1, '#2a2c36');
    text(g, '0:37.84', 232, 41, '#ffffff', { a: 'c', s: 2 });
    if (anim(t, 2.5, 2)) text(g, 'NEW BEST  -3.43', 232, 59, GOLD, { a: 'c' }); else text(g, 'NEW BEST  -3.43', 232, 59, '#c89a1a', { a: 'c' });
    [['GOLD TARGET', '0:38.00', GOLD], ['ECHOES USED', '0', CY[1]], ['BEST BEFORE', '0:41.27', TXT], ['GHOST', 'SAVED', TXT]].forEach(([a, b, c], i) => { text(g, a, 158, 72 + i * 10, SOFT, { sh: null }); text(g, b, 306, 72 + i * 10, c, { a: 'r', sh: null }); });
    R(g, 156, 113, 152, 1, '#2a2c36');
    [['bronze', '0:52.00', 190], ['silver', '0:45.00', 232], ['gold', '0:38.00', 274]].forEach(([k, s, x0]) => { put(g, medal(k, 5), x0, 122); text(g, s, x0, 132, MED[k][2], { a: 'c', sm: true, sh: null }); });
    drawBtn(g, { x: 156, y: 148, w: 70, h: 15, label: 'NEXT', main: true });
    drawBtn(g, { x: 230, y: 149, w: 40, h: 13, label: 'RETRY' });
    drawBtn(g, { x: 274, y: 149, w: 34, h: 13, label: 'MAP' });
  });

  // =================== TITLE 1: mid-leap over the gap, centred menu ===================
  const T1T = [
    { pts: [[20, 140], [60, 120], [100, 116], [128, 128], [140, 160], [142, 184]], ramp: CY },
    { pts: [[-10, 132], [40, 106], [96, 96], [150, 104], [196, 120], [226, 132], [252, 128]], ramp: MG },
    { pts: [[-10, 120], [40, 98], [90, 84], [210, 80], [260, 96], [290, 120], [306, 184]], ramp: LM },
  ];
  const T1 = () => once('t1', W, H, (x, c) => {
    c.ant = []; c.S = T1T.map((tr) => samples(tr.pts));
    roof(x, 118, 160, 84, 13, [['vent', 40]], c.ant);
    roof(x, -2, 146, 60, 14, [['ac', 8], ['ant', 46]], c.ant);
    roof(x, 236, 136, 90, 15, [['tank', 20], ['ac', 56]], c.ant);
    paintTrails(x, W, H, T1T);
  });
  const title1 = scene((g, t) => {
    city(g, t, 1, 12, 50, 92);
    const fg = T1(); g.drawImage(fg, 0, 0); blink(g, t, fg.ant);
    fg.S.forEach((S, i) => flow(g, t, S, T1T[i].ramp, 3, 45));
    put(g, ghost('fall', 1.2, 0.4, CY), 141, 166); put(g, ghost('fall', 1.2, -0.3, LM), 305, 164);
    const ry = 112 + bob(t, 4, 2), pic = runner('leap', 2, -0.12, anim(t, 8, 2));
    after(g, pic, [[60, ry + 6], [48, ry + 12]]);
    put(g, pic, 72, ry);
    bigText(g, 'ECHO SPRINT', 160, 10, 3, R_CM, R_CMs);
    text(g, 'EVERY FALL LEAVES A ROAD.', 160, 40, '#c8fcff', { a: 'c' });
    drawBtn(g, { x: 116, y: 54, w: 88, h: 15, label: 'PLAY', main: true });
    drawBtn(g, { x: 116, y: 73, w: 88, h: 13, label: 'CONTINUE 1-6' });
    drawBtn(g, { x: 116, y: 89, w: 88, h: 13, label: 'HOW TO PLAY' });
    drawBtn(g, { x: 116, y: 105, w: 88, h: 13, label: 'SETTINGS' });
    g.fillStyle = 'rgba(4,4,8,0.8)'; g.fillRect(0, 167, W, 13); R(g, 0, 167, W, 1, '#2a2c36');
    text(g, 'DOWNTOWN 3/9 GOLD - BEST 4:06.03', 160, 170, SOFT, { a: 'c' });
  });

  // =================== TITLE 2: the echo skyline, runner on the spire, button row ===================
  const T2T = [
    { pts: [[-10, 150], [30, 124], [70, 108], [98, 112], [108, 134], [110, 184]], ramp: CY },
    { pts: [[330, 146], [290, 120], [250, 104], [222, 108], [212, 134], [210, 184]], ramp: MG },
    { pts: [[-10, 74], [50, 64], [110, 66], [170, 62], [230, 72], [270, 96], [286, 124], [290, 184]], ramp: LM },
    { pts: [[330, 70], [280, 62], [240, 58], [200, 66], [160, 84], [110, 96], [60, 126], [42, 184]], ramp: CY, wd: 0.8 },
  ];
  const T2 = () => once('t2', W, H, (x, c) => {
    c.ant = []; c.S = T2T.map((tr) => samples(tr.pts));
    paintTrails(x, W, H, T2T);
    roof(x, 150, 110, 20, 16, [], c.ant);
    roof(x, 140, 124, 40, 17, [['vent', 4], ['vent', 31]], c.ant);
    roof(x, -2, 160, 98, 18, [['ac', 30], ['ant', 80]], c.ant);
    roof(x, 224, 156, 100, 19, [['tank', 20], ['rail', 54]], c.ant);
  });
  const title2 = scene((g, t) => {
    city(g, t, 2, 8, 64, 100);
    const fg = T2(); g.drawImage(fg, 0, 0); blink(g, t, fg.ant);
    fg.S.forEach((S, i) => flow(g, t, S, T2T[i].ramp, 2, 40));
    put(g, ghost('fall', 1.2, 0.5, CY), 110, 140); put(g, ghost('fall', 1.2, -0.5, MG), 210, 140); put(g, ghost('leap', 1.2, 0.3, LM), 285, 112);
    put(g, runner('perch', 2, 0, anim(t, 5, 2)), 158, 99);
    bigText(g, 'ECHO SPRINT', 160, 12, 3, R_CY, R_CYs);
    text(g, 'FALL. FREEZE. RUN ON YOUR LAST TRY.', 160, 40, '#ffd0f2', { a: 'c' });
    drawBtn(g, { x: 18, y: 158, w: 84, h: 13, label: 'SETTINGS' });
    drawBtn(g, { x: 118, y: 157, w: 84, h: 15, label: 'PLAY', main: true });
    drawBtn(g, { x: 218, y: 158, w: 84, h: 13, label: 'HOW TO PLAY' });
  });

  // =================== TITLE 3: rain, a wall-run up a magenta echo ===================
  const T3T = [
    { pts: [[150, 146], [196, 146], [222, 140], [230, 120], [231, 80], [231, 44], [238, 20], [262, 8], [300, 2], [330, 0]], ramp: MG },
    { pts: [[128, 64], [156, 46], [178, 50], [190, 76], [192, 100], [188, 150]], ramp: CY, wd: 0.85 },
    { pts: [[-10, 168], [40, 160], [90, 160], [130, 150], [160, 134], [180, 140], [190, 160]], ramp: LM, wd: 0.85 },
  ];
  const T3 = () => once('t3', W, H, (x, c) => {
    c.ant = []; c.S = T3T.map((tr) => samples(tr.pts));
    roof(x, 236, 22, 90, 20, [['ant', 50]], c.ant);
    roof(x, -2, 150, 236, 21, [['ac', 150], ['vent', 196]], c.ant);
    paintTrails(x, W, H, T3T);
    // wet sheen: the echoes smear down the rain-dark wall below the roof line
    for (const [cx, rp] of [[226, MG], [188, CY], [166, LM]]) for (let j = 158; j < 180; j++) for (let i = cx - 4; i <= cx + 4; i++) if (bay(i, j * 2) < 0.4 * (1 - (j - 158) / 22) * (1 - Math.abs(i - cx) / 5)) P(x, i, j, rp[0]);
  });
  function rain(g, t, n, seed) { const r = rng(seed); for (let i = 0; i < n; i++) { const x0 = r() * 360, y0 = r() * 200, sp = 170 + r() * 90, c = r() < 0.3 ? '#8a8c98' : '#3e4049'; const y = ((y0 + t * sp) % 200) - 10, x = ((x0 - (y0 + t * sp) * 0.25) % 360 + 360) % 360 - 20; R(g, x, y, 1, 3, c); R(g, x - 1, y + 3, 1, 2, c); } }
  const title3 = scene((g, t) => {
    city(g, t, 3, 10, 54, 94);
    rain(g, t, 40, 8);
    const fg = T3(); g.drawImage(fg, 0, 0); blink(g, t, fg.ant);
    fg.S.forEach((S, i) => flow(g, t, S, T3T[i].ramp, 3, 55));
    put(g, ghost('fall', 1.2, 0.4, LM), 189, 160);
    const ry = 92, pic = runner(anim(t, 10, 2) ? 'run2' : 'run1', 2, -Math.PI / 2, anim(t, 10, 2));
    for (let k = 0; k < 7; k++) { const ph = (t * 3 + k / 7) % 1, lx = 202 + ((k * 5) % 22); R(g, lx, ry + 10 + ph * 40, 1, 6 + (k % 3) * 3, k % 2 ? '#e8eaf2' : '#5a5c68'); }
    put(g, pic, 212, ry);
    for (let k = 0; k < 6; k++) { const ph = (t * 2.5 + k / 6) % 1; P(g, 229 - ph * 6, ry + 12 + ph * 20, ph < 0.5 ? MG[2] : MG[1]); }
    rain(g, t, 50, 9);
    for (let i = 0; i < 10; i++) { const r = rng(40 + i), sx = (r() * 230) | 0, ph = (t * 2 + r()) % 1; if (ph < 0.25) { P(g, sx, 148, '#9a9ca8'); P(g, sx - 1, 147, '#6a6c78'); P(g, sx + 1, 147, '#6a6c78'); } }
    bigText(g, 'ECHO', 84, 10, 4, R_MG, R_MGs);
    bigText(g, 'SPRINT', 84, 44, 4, R_MG, R_MGs);
    text(g, 'YOUR FAILS BECOME THE ROAD.', 84, 82, '#d0fcff', { a: 'c' });
    drawBtn(g, { x: 34, y: 96, w: 100, h: 15, label: 'PLAY', main: true });
    drawBtn(g, { x: 34, y: 115, w: 100, h: 13, label: 'CONTINUE' });
    drawBtn(g, { x: 34, y: 131, w: 100, h: 13, label: 'SETTINGS' });
  });

  ART[ID] = { shots: [
    { kind: 'title', label: 'Title - Rooftop leap', draw: title1 },
    { kind: 'title', label: 'Title - Echo skyline', draw: title2 },
    { kind: 'title', label: 'Title - Rain wall-run', draw: title3 },
    { kind: 'menu', label: 'Level select', draw: menuLevels },
    { kind: 'menu', label: 'Settings', draw: menuSettings },
    { kind: 'menu', label: 'Results - gold medal', draw: menuResults },
    { kind: 'play', label: 'Run past three echoes', draw: play1 },
    { kind: 'play', label: 'Grinding an echo', draw: play2 },
    { kind: 'play', label: 'Fall - echo saved', draw: play3 },
  ] };
})();
