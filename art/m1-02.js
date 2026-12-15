/* m1-02 HAUNTED HAULERS - concept art. Movers vs. ghosts, side view, warm lamp light in a dark house. */
(() => {
  const ID = 'm1-02';
  const W = 320, H = 180, PI = Math.PI;
  const rc = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const circ = (cx, cy, r, n) => { n = n || 14; const o = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; };
  const memo = new Map();
  const cached = (key, w, h, fn) => { let c = memo.get(key); if (!c) { const [cv, x] = mk(w, h); fn(x); memo.set(key, (c = cv)); } return c; };

  /* ---------- palette ---------- */
  const SKIN = ['#a8603a', '#e8a070', '#ffd0a8'], SHIRT = '#f4e8d0', SHIRT2 = '#c8b898', BOOT = '#2a1a12', HAIR = '#4a2a1a';
  const MOV = [TEAMS[4], TEAMS[1], TEAMS[6], TEAMS[5]]; // orange, red, yellow, pink: movers are warm
  const GH = ['#107a7a', '#3ae0d8', '#b8fff8'], GLOW = '#0f3a44', GLOW2 = '#17545a'; // ghosts are cool teal
  const WD = ['#3a2014', '#6a3a20', '#9a5a30'], CB = ['#7a5428', '#b8884a', '#e8c080'], VEL = ['#5a1424', '#a02a3e', '#e0607a'];
  const LAMP = ['#a85a1a', '#ffb04a', '#ffe8a8'], TR = ['#8a7a68', '#e0d4b8', '#fff6e0'], ORA = ['#9a4a10', '#ff8a2a', '#ffc890'];
  const TIRE = ['#141018', '#2a2430', '#4a4450'];
  const CREAM = '#ffe8c8', SOFT = '#c8b8d8', MUTE = '#8a7a9a', MINT = '#5affd8';
  const NAMES = ['BOB', 'MAX', 'ZOE', 'JAY'];

  /* ---------- movers (side view, facing right, feet at 0,0) ---------- */
  function moverParts(c, pose, f) {
    const p = [], st = (pose === 'walk' || pose === 'carry' || pose === 'box') ? (f ? 1 : -1) : 0;
    const scared = pose === 'scared';
    // back arm (behind the body)
    if (pose === 'carry') p.push([rc(1, -16, 7, 2), SHIRT2]);
    else if (pose === 'box') p.push([rc(1, -14, 6, 2), SHIRT2]);
    else if (scared) p.push([rc(-7, -25, 2, 10), SHIRT2]);
    else p.push([rc(-2 + st, -14, 2, 6), SHIRT2]);
    p.push([rc(-3 - st, -7, 3, 7), c[0]], [rc(st, -7, 3, 7), c[0]]);
    p.push([rc(-4 - st, -2, 4, 2), BOOT], [rc(st, -2, 5, 2), BOOT]);
    p.push([rc(-5, -15, 10, 9), c[1]]);
    p.push([circ(0.5, -19.5, 4.3, 16), SKIN[1]]);
    if (!scared) p.push([[[-4.5, -21], [-3.5, -24.5], [3, -25], [4.5, -21]], c[1]], [rc(2, -22, 6, 1), c[0]]);
    else p.push([[[-4, -22], [-3, -27], [-1, -23], [1, -27], [2, -23], [4, -26], [4, -21]], HAIR]);
    // front arm
    if (pose === 'carry') p.push([rc(0, -15, 8, 2), SHIRT]);
    else if (pose === 'box') p.push([rc(0, -13, 7, 2), SHIRT]);
    else if (scared) p.push([rc(5, -25, 2, 10), SHIRT]);
    else p.push([rc(-1 - st, -14, 2, 6), SHIRT]);
    // inner details (no outline)
    p.push([rc(-4, -15, 8, 2), SHIRT, true], [rc(-4, -13, 1, 6), c[2], true], [rc(4, -14, 1, 8), c[0], true], [rc(-1, -11, 3, 2), c[0], true], [rc(1, -13, 1, 1), GOLD, true]);
    p.push([rc(-2, -22, 2, 1), SKIN[2], true], [rc(2, -17, 2, 1), SKIN[0], true], [rc(-4, -20, 2, 3), HAIR, true], [rc(-1, -19, 1, 2), SKIN[0], true]);
    if (scared) p.push([rc(1, -22, 3, 3), '#ffffff', true], [rc(2, -21, 1, 1), OL, true], [rc(2, -18, 2, 2), OL, true], [rc(5, -25, 2, 2), SKIN[1], true], [rc(-7, -25, 2, 2), SKIN[1], true]);
    else p.push([rc(2, -20, 1, 2), OL, true], [rc(3, -17, 2, 1), '#7a3a2a', true], [rc(-2, -24, 3, 1), c[2], true]);
    if (pose === 'carry') p.push([rc(7, -16, 2, 3), SKIN[1], true]);
    else if (pose === 'box') p.push([rc(6, -14, 2, 3), SKIN[1], true]);
    else if (!scared) p.push([rc(-1 - st, -10, 2, 2), SKIN[1], true]);
    return p;
  }
  const moverPic = (ci, pose, f, k) => cached('mv' + ci + pose + f + k, 30 * k, 36 * k, (x) => build(x, 15 * k, 33 * k, 0, k, moverParts(MOV[ci], pose, f ? 1 : 0)));
  function mover(g, ci, pose, f, x, y, k, left) { k = k || 1; let pic = moverPic(ci, pose, f, k); if (left) pic = flip(pic); g.drawImage(pic, Math.round(x - 15 * k), Math.round(y - 33 * k)); }

  /* ---------- ghosts (teal sheet, silly faces) ---------- */
  function ghostParts(face, f, cap) {
    const w = f ? 1 : 0, p = [], body = [];
    for (let i = 0; i <= 10; i++) { const a = PI + i / 10 * PI; body.push([Math.cos(a) * 7, -10 + Math.sin(a) * 7]); }
    body.push([7, -1 + w], [5, -3], [3, -w], [1, -3], [-1, w], [-3, -3], [-5, -w], [-7, -2]);
    const up = face === 1;
    const armB = up ? [[-5, -9], [-10, -16], [-8, -17], [-4, -12]] : [[-5, -9], [-11, -11], [-10, -8], [-5, -6]];
    const armF = up ? [[4, -10], [10, -17], [11, -15], [6, -8]] : [[4, -9], [11, -12], [11, -9], [5, -6]];
    p.push([armB, GH[0]], [body, GH[0]]);
    p.push([body.map(([x, y]) => [x * 0.8 - 1, -10 + (y + 10) * 0.8 - 1]), GH[1], true], [circ(-3, -14, 1.6, 8), GH[2], true]);
    p.push([armF, GH[1]]);
    p.push([rc(-1, -14, 3, 4), '#ffffff', true], [rc(3, -14, 3, 4), '#ffffff', true], [rc(0, -12, 2, 2), OL, true], [rc(4, -12, 2, 2), OL, true]);
    if (face === 0) p.push([rc(0, -8, 5, 2), OL, true], [rc(2, -7, 2, 2), '#ff6a9a', true]);
    else if (face === 1) p.push([rc(1, -9, 3, 4), OL, true], [rc(2, -8, 1, 2), '#5a1a2a', true]);
    else p.push([rc(-1, -8, 7, 1), OL, true], [rc(0, -7, 5, 1), OL, true], [rc(1, -8, 1, 1), '#ffffff', true], [rc(4, -8, 1, 1), '#ffffff', true]);
    if (cap) p.push([[[-4.5, -16], [-3.5, -19.5], [3, -20], [4.5, -16]], cap[1]], [rc(2, -17, 6, 1), cap[0]], [rc(-2, -19, 3, 1), cap[2], true]);
    return p;
  }
  const ghostPic = (face, f, k, ci) => cached('gh' + face + f + k + ci, 36 * k, 34 * k, (x) => {
    blob(x, 18 * k, 26 * k - 9 * k, 15 * k, 14 * k, GLOW, 0.9); blob(x, 18 * k, 26 * k - 9 * k, 10 * k, 9 * k, GLOW2, 0.7);
    build(x, 18 * k, 26 * k, 0, k, ghostParts(face, f, ci >= 0 ? MOV[ci] : null));
  });
  function ghost(g, face, f, x, y, k, left, ci) { k = k || 1; let pic = ghostPic(face, f ? 1 : 0, k, ci === undefined ? -1 : ci); if (left) pic = flip(pic); g.drawImage(pic, Math.round(x - 18 * k), Math.round(y - 26 * k)); }

  /* ---------- props ---------- */
  const couchPic = () => cached('couch', 56, 24, (x) => build(x, 28, 21, 0, 1, [
    [rc(-20, -17, 40, 9), VEL[1]], [rc(-21, -9, 42, 6), VEL[1]], [rc(-24, -13, 6, 10), VEL[1]], [rc(18, -13, 6, 10), VEL[1]],
    [rc(-20, -3, 3, 3), WD[1]], [rc(17, -3, 3, 3), WD[1]],
    [rc(-19, -16, 38, 1), VEL[2], true], [rc(-1, -16, 1, 8), VEL[0], true], [rc(-20, -9, 40, 1), VEL[2], true], [rc(-20, -5, 40, 1), VEL[0], true],
    [rc(-23, -12, 4, 1), VEL[2], true], [rc(19, -12, 4, 1), VEL[2], true], [rc(23, -12, 1, 8), VEL[0], true], [rc(-20, -14, 1, 4), VEL[2], true],
    [rc(-11, -13, 1, 1), VEL[0], true], [rc(9, -13, 1, 1), VEL[0], true],
  ]));
  const boxPic = (s) => cached('box' + s, 16 + s * 2, 14 + s * 2, (x) => { const w = 12 + s * 2, h = 10 + s * 2; build(x, (16 + s * 2) / 2, 12 + s * 2, 0, 1, [
    [rc(-w / 2, -h, w, h), CB[1]], [rc(-w / 2, -h, w, 1), CB[2], true], [rc(-w / 2, -h, 1, h), CB[2], true], [rc(w / 2 - 1, -h + 1, 1, h - 1), CB[0], true], [rc(-w / 2, -1, w, 1), CB[0], true],
    [rc(-1, -h, 2, h), '#e8d8b0', true], [rc(-w / 2 + 2, -h + 4, 3, 2), '#fff4dc', true]]); });
  const lampObjPic = () => cached('lampobj', 16, 24, (x) => build(x, 8, 22, 0, 1, [
    [rc(-1, -16, 2, 14), MET[1]], [rc(-4, -2, 8, 2), MET[0]], [[[-6, -15], [-3, -22], [3, -22], [6, -15]], LAMP[1]],
    [rc(-2, -21, 3, 1), LAMP[2], true], [rc(-5, -16, 11, 1), LAMP[0], true]]));
  // the wardrobe, plain or possessed by a ghost (eyes in the doors, a mouth, teal light in the gap)
  const wardrobePic = (poss, f) => cached('wr' + poss + f, 44, 56, (x) => {
    const ox = 22, oy = 50;
    if (poss) { blob(x, ox, oy - 20, 22, 28, GLOW, 1); blob(x, ox, oy - 20, 16, 22, GLOW2, 0.6); }
    const p = [[rc(-13, -41, 26, 5), WD[0]], [rc(-11, -37, 22, 35), WD[1]], [rc(-11, -2, 3, 2), WD[0]], [rc(8, -2, 3, 2), WD[0]],
      [rc(-13, -41, 26, 1), WD[2], true], [rc(-10, -36, 1, 33), WD[2], true], [rc(9, -36, 1, 33), WD[0], true],
      [rc(-9, -35, 8, 30), WD[0], true], [rc(-8, -34, 6, 28), WD[1], true], [rc(-8, -34, 1, 28), WD[2], true],
      [rc(1, -35, 8, 30), WD[0], true], [rc(2, -34, 6, 28), WD[1], true], [rc(2, -34, 1, 28), WD[2], true]];
    if (!poss) p.push([rc(-1, -35, 2, 30), OL, true], [rc(-3, -21, 1, 2), GOLD, true], [rc(2, -21, 1, 2), GOLD, true]);
    else {
      p.push([rc(-1, -35, 2, 30), GH[1], true], [rc(0, -35, 1, 30), GH[2], true]);
      p.push([rc(-8, -30, 5, 5), GH[2], true], [rc(3, -30, 5, 5), GH[2], true], [rc(-5 + f, -28, 2, 2), OL, true], [rc(5 + f, -28, 2, 2), OL, true]);
      p.push([[[-9, -33], [-3, -31], [-3, -30], [-9, -32]], OL, true], [[[9, -33], [3, -31], [3, -30], [9, -32]], OL, true]);
      p.push([rc(-8, -18 + f, 16, 7), OL, true], [rc(-6, -14 + f, 5, 3), '#ff6a9a', true]);
      for (let i = 0; i < 4; i++) p.push([rc(-7 + i * 4, -18 + f, 2, 2), '#ffffff', true], [rc(-5 + i * 4, -13 + f, 2, 2), '#ffffff', true]);
    }
    build(x, ox, oy, 0, 1, p);
  });
  // the moving truck, facing right (back of the box on the left). n = boxes seen in the cutaway (-1 = closed side with the logo)
  function truckPaint(x, ox, oy, k, n, glowSlot) {
    const q = (pts) => pts.map(([a, b]) => [a, b]);
    const parts = [[rc(-58, -58, 78, 47), TR[1]], [q([[22, -42], [38, -42], [50, -27], [55, -25], [55, -11], [22, -11]]), ORA[1]], [rc(-60, -13, 116, 3), '#2a2230'],
      [rc(-57, -57, 76, 1), TR[2], true], [rc(-57, -57, 1, 45), TR[2], true], [rc(18, -57, 1, 45), TR[0], true], [rc(-57, -13, 76, 1), TR[0], true],
      [q([[25, -39], [37, -39], [46, -28], [25, -28]]), '#2a4a6a', true], [rc(27, -38, 4, 1), '#9ad8ff', true], [rc(23, -41, 14, 1), ORA[2], true],
      [rc(24, -27, 1, 15), ORA[0], true], [rc(28, -25, 3, 1), MET[2], true], [rc(52, -23, 3, 3), '#fff0a0', true], [rc(46, -14, 10, 2), MET[1], true], [rc(54, -18, 1, 4), ORA[0], true]];
    if (n < 0) parts.push([rc(-57, -34, 76, 6), ORA[1], true], [rc(-57, -34, 76, 1), ORA[2], true], [rc(-57, -29, 76, 1), ORA[0], true]);
    else parts.push([rc(-55, -55, 72, 41), '#2a1a12', true], [rc(-55, -55, 72, 2), '#1a0e08', true], [rc(-55, -15, 72, 1), '#4a3020', true]);
    build(x, ox, oy, 0, k, parts);
    if (n >= 0) {
      const cols = 6, bw = 12, bh = 10;
      for (let i = 0; i < 12; i++) {
        const cx = -54 + (i % cols) * bw, cy = -15 - Math.floor(i / cols) * bh;
        if (i < n) build(x, ox, oy, 0, k, [[rc(cx + 1, cy - bh + 1, bw - 2, bh - 1), CB[1]], [rc(cx + 1, cy - bh + 1, bw - 2, 1), CB[2], true], [rc(cx + 5, cy - bh + 1, 2, bh - 1), '#e8d8b0', true], [rc(cx + bw - 2, cy - bh + 2, 1, bh - 2), CB[0], true]]);
        else if (glowSlot) { for (let yy = 0; yy < bh - 1; yy++) for (let xx = 0; xx < bw - 2; xx++) if (bay(xx, yy) < 0.5 || xx === 0 || yy === 0 || xx === bw - 3 || yy === bh - 2) P(x, ox + (cx + 1 + xx) * k, oy + (cy - bh + 1 + yy) * k, '#7a5a1a'); }
      }
      // a couch and a lamp on top of the stack
      build(x, ox, oy, 0, k, [[rc(-54, -48, 26, 7), VEL[1]], [rc(-54, -48, 26, 1), VEL[2], true], [rc(-41, -48, 1, 7), VEL[0], true]]);
      build(x, ox, oy, 0, k, [[rc(-20, -50, 2, 15), MET[1]], [[[-25, -48], [-22, -54], [-16, -54], [-13, -48]], LAMP[1]], [rc(-21, -53, 3, 1), LAMP[2], true]]);
    }
    for (const wx of [-42, -27, 38]) { orb(x, ox + wx * k, oy - 5 * k, 6 * k, TIRE); disc(x, ox + wx * k, oy - 5 * k, Math.max(1, Math.round(2.5 * k)), MET[1]); P(x, ox + wx * k - 1, oy - 5 * k - 1, MET[2]); }
    if (n < 0 && k === 1) { text(x, 'HAUNTED', ox - 19, oy - 52, ORA[1], { a: 'c', sh: OL }); text(x, 'HAULERS', ox - 19, oy - 44, ORA[1], { a: 'c', sh: OL }); text(x, 'WE MOVE ANYTHING', ox - 19, oy - 24, '#5a4a3a', { a: 'c', sh: null, sm: true }); }
  }
  const truckPic = (n, k, glow) => cached('tr' + n + k + glow, Math.ceil(124 * k), Math.ceil(68 * k), (x) => truckPaint(x, Math.round(62 * k), Math.round(66 * k), k, n, glow));
  const shadowPic = (rx) => cached('sh' + rx, rx * 2 + 2, 6, (x) => blob(x, rx + 1, 3, rx, 2.5, '#06040a', 1.1));

  /* ---------- the inside of the house: a room backdrop, cached ---------- */
  const TOP = 14, WAIN = 104, BASE = 130;
  function paintRoom(x, o) {
    vgrad(x, 0, 0, W, TOP, ['#06040a', '#120a16']);
    for (let y = TOP; y < WAIN; y++) for (let xx = 0; xx < W; xx++) {
      let c = (xx % 12) < 6 ? '#2a1c36' : '#24182e';
      const row = Math.floor((y - 6) / 14), dy = (y - 6) % 14, dx = (xx + (row % 2) * 6) % 12;
      if ((dx === 3 && (dy === 3 || dy === 5)) || ((dx === 2 || dx === 4) && dy === 4)) c = '#3a2a4c';
      if (bay(xx, y) < (1 - (y - TOP) / 34) * 0.85) c = '#150d1c';
      x.fillStyle = c; x.fillRect(xx, y, 1, 1);
    }
    R(x, 0, TOP - 1, W, 3, '#3a2630'); R(x, 0, TOP - 1, W, 1, '#5a3a40'); R(x, 0, TOP + 2, W, 1, OL);
    R(x, 0, WAIN, W, BASE - WAIN, WD[0]); R(x, 0, WAIN, W, 3, WD[1]); R(x, 0, WAIN, W, 1, WD[2]); R(x, 0, WAIN + 3, W, 1, OL);
    for (let px = 4; px < W; px += 40) { R(x, px, WAIN + 8, 32, 14, '#2c180e'); R(x, px, WAIN + 8, 32, 1, '#1a0e08'); R(x, px, WAIN + 8, 1, 14, '#1a0e08'); R(x, px, WAIN + 21, 32, 1, WD[1]); R(x, px + 31, WAIN + 8, 1, 14, WD[1]); }
    R(x, 0, BASE - 3, W, 3, '#1a0e08'); R(x, 0, BASE - 3, W, 1, WD[1]);
    for (let y = BASE; y < H; y++) for (let xx = 0; xx < W; xx++) {
      const row = Math.floor((y - BASE) / 6), ry = (y - BASE) % 6; let c = row % 2 ? '#3a2418' : '#422a1a';
      if (ry === 0) c = '#4e3220'; if (ry === 5 || (xx + row * 37) % 53 === 0) c = '#22140c';
      if (y < BASE + 5 && bay(xx, y) < 0.6 - (y - BASE) * 0.12) c = '#1a0e08';
      x.fillStyle = c; x.fillRect(xx, y, 1, 1);
    }
    const r = rng(o.seed || 3);
    if (o.win !== undefined) { // moonlight on the floor first
      for (let y = BASE; y < H; y++) for (let xx = 0; xx < 60; xx++) { const X = o.win - 6 + xx + (y - BASE) * 0.7; if (bay(X | 0, y) < 0.3 * (1 - (y - BASE) / 60)) P(x, X, y, '#3a3a5e'); }
    }
    if (o.lamp !== undefined) { const lx = o.lamp; blob(x, lx, 86, 78, 64, '#3a2630', 1.1); blob(x, lx, 86, 44, 38, '#523440', 1); blob(x, lx, 152, 70, 16, '#5a3a22', 1.2); blob(x, lx, 150, 36, 9, '#7a5030', 1); }
    if (o.lamp2 !== undefined) { const lx = o.lamp2; blob(x, lx, 60, 50, 44, '#3a2630', 1); blob(x, lx, 150, 50, 12, '#5a3a22', 1); }
    if (o.win !== undefined) { // window with moon and red curtains
      const wx = o.win, wy = 32;
      R(x, wx - 3, wy - 3, 42, 58, OL); R(x, wx - 2, wy - 2, 40, 56, WD[1]); R(x, wx - 2, wy - 2, 40, 1, WD[2]); R(x, wx - 2, wy - 2, 1, 56, WD[2]);
      vgrad(x, wx, wy, 36, 52, ['#08081e', '#141640', '#24285a']);
      disc(x, wx + 24, wy + 12, 7, '#e8e4c8'); disc(x, wx + 23, wy + 11, 5, '#ffffff'); disc(x, wx + 27, wy + 14, 1, '#c8c4a8'); disc(x, wx + 21, wy + 15, 1, '#d8d4b8');
      for (let i = 0; i < 9; i++) P(x, wx + 2 + r() * 32, wy + 2 + r() * 48, r() < 0.3 ? '#ffffff' : '#6a6ea8');
      for (let i = 0; i < 6; i++) P(x, wx + 6 + i, wy + 40 - i * 2, '#4a4e88'); // a dead branch
      R(x, wx + 17, wy, 2, 52, WD[1]); R(x, wx, wy + 25, 36, 2, WD[1]); R(x, wx + 17, wy, 1, 52, WD[2]);
      R(x, wx - 5, wy + 52, 46, 3, WD[2]); R(x, wx - 5, wy + 55, 46, 1, OL);
      R(x, wx - 8, wy - 7, 52, 2, MET[0]); R(x, wx - 8, wy - 7, 52, 1, MET[1]);
      polyOL(x, [[wx - 8, wy - 5], [wx + 6, wy - 5], [wx + 2, wy + 22], [wx + 4, wy + 58], [wx - 9, wy + 58]], VEL[1]);
      polyOL(x, [[wx + 30, wy - 5], [wx + 44, wy - 5], [wx + 45, wy + 58], [wx + 33, wy + 58], [wx + 35, wy + 22]], VEL[1]);
      for (const fx of [wx - 5, wx - 1, wx + 35, wx + 40]) for (let y = wy - 4; y < wy + 58; y++) P(x, fx + Math.round(Math.sin(y / 9) * 1), y, VEL[0]);
      for (let y = wy - 4; y < wy + 20; y++) { P(x, wx - 7, y, VEL[2]); P(x, wx + 31, y, VEL[2]); }
    }
    if (o.paint !== undefined) { // a portrait whose eyes follow you
      const px = o.paint, py = 34;
      polyOL(x, rc(px, py, 26, 32), '#c8962a'); R(x, px, py, 26, 1, '#ffd27a'); R(x, px, py, 1, 32, '#ffd27a'); R(x, px + 25, py, 1, 32, '#7a5a1a'); R(x, px, py + 31, 26, 1, '#7a5a1a');
      vgrad(x, px + 3, py + 3, 20, 26, ['#1a2a1e', '#0e1a12']);
      ellipse(x, px + 13, py + 14, 5, 6, '#c8b090'); ellipse(x, px + 12, py + 13, 4, 5, '#e0ccaa');
      R(x, px + 6, py + 22, 14, 7, '#2a1a2a'); R(x, px + 11, py + 22, 4, 3, '#e8e0d0');
      R(x, px + 9, py + 7, 9, 2, '#3a2a1a'); P(x, px + 11, py + 13, OL); P(x, px + 15, py + 13, OL); R(x, px + 11, py + 17, 4, 1, '#8a5a4a');
      R(x, px + 16, py + 15, 1, 4, '#5a4a3a'); R(x, px + 10, py + 15, 7, 1, '#3a2a1a');
    }
    if (o.door !== undefined) { // an open dark doorway
      const dx = o.door;
      R(x, dx - 3, 52, 34, BASE - 52, OL); R(x, dx - 2, 53, 32, BASE - 53, WD[1]); R(x, dx - 2, 53, 1, BASE - 53, WD[2]); R(x, dx - 2, 53, 32, 1, WD[2]);
      vgrad(x, dx + 1, 56, 26, BASE - 56, ['#020104', '#0a0610', '#140c1a']);
      for (let y = 100; y < BASE; y += 6) R(x, dx + 1, y, 26, 1, '#1a1020'); // stairs going down in the dark
    }
    if (o.clock !== undefined) { // grandfather clock
      const cx = o.clock;
      build(x, cx, BASE + 8, 0, 1, [[rc(-8, -82, 16, 6), WD[0]], [rc(-7, -76, 14, 74), WD[1]], [rc(-8, -3, 16, 3), WD[0]],
        [rc(-8, -82, 16, 1), WD[2], true], [rc(-6, -75, 1, 72), WD[2], true], [rc(5, -75, 1, 72), WD[0], true],
        [rc(-4, -48, 8, 30), '#1a0e08', true], [rc(-3, -47, 1, 28), '#2a1a10', true]]);
      orb(x, cx, BASE - 60, 5, ['#a89870', '#e8dcb8', '#ffffff']); R(x, cx, BASE - 64, 1, 4, OL); R(x, cx, BASE - 60, 3, 1, OL);
    }
    if (o.lamp !== undefined) { // floor lamp
      const lx = o.lamp;
      build(x, lx, BASE + 10, 0, 1, [[rc(-1, -42, 2, 40), MET[0]], [[[-6, -3], [6, -3], [7, 0], [-7, 0]], MET[0]], [[[-10, -40], [-6, -54], [6, -54], [10, -40]], LAMP[1]],
        [rc(-1, -42, 1, 40), MET[1], true], [rc(-5, -53, 4, 1), LAMP[2], true], [[[-9, -41], [-7, -50], [-6, -50], [-8, -41]], LAMP[2], true], [rc(-9, -41, 19, 1), LAMP[0], true]]);
      R(x, lx - 3, BASE - 30, 6, 1, '#fff4c8');
    }
    if (o.chand !== undefined) { // a dusty chandelier with candles
      const cx = o.chand;
      blob(x, cx, 52, 30, 18, '#3a2630', 1);
      for (let y = TOP + 3; y < 40; y++) P(x, cx, y, y % 2 ? MET[0] : MET[1]);
      build(x, cx, 44, 0, 1, [[[[-16, -2], [16, -2], [10, 4], [-10, 4]], '#8a6a2a'], [rc(-2, -6, 4, 14), '#8a6a2a'],
        [rc(-15, -2, 30, 1), '#e8b84a', true], [rc(-1, -5, 1, 12), '#e8b84a', true]]);
      for (const dx of [-14, -7, 7, 14]) { polyOL(x, rc(cx + dx - 1, 36, 2, 6), '#f4ecd8'); P(x, cx + dx, 34, '#ffd27a'); P(x, cx + dx, 33, '#fff4c8'); }
      for (let i = 0; i < 10; i++) { P(x, cx + 16 + i * 0.3, 42 + i, '#5a5468'); P(x, cx - 16 - i * 0.2, 42 + i * 0.8, '#5a5468'); }
    }
    if (o.boxes) for (const [bx, s] of o.boxes) put(x, boxPic(s), bx, BASE + 18 - (12 + s * 2) / 2 + 1);
    // cobwebs in the top corners
    for (let i = 0; i < 16; i++) { P(x, i, TOP + 3 + i, '#6a6478'); P(x, i * 1.6, TOP + 3, '#6a6478'); P(x, W - 1 - i, TOP + 3 + i, '#6a6478'); }
    for (let i = 0; i < 9; i++) { P(x, 3 + i * 0.5 + 5, TOP + 8 + i * 0.2, '#4a4458'); P(x, W - 14 + i * 0.4, TOP + 9, '#4a4458'); }
    // vignette
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) { const d = ((xx - 160) / 170) ** 2 + ((y - 95) / 105) ** 2; if (bay(xx, y) < (d - 0.55) * 1.4) P(x, xx, y, '#06040a'); }
  }
  const room = (key, o) => cached('room' + key, W, H, (x) => paintRoom(x, o));

  /* ---------- outside: night sky, dawn sky ---------- */
  function paintNight(x, h) {
    vgrad(x, 0, 0, W, h, ['#05040c', '#0b0a1e', '#151236', '#241a46']);
    const r = rng(9);
    for (let i = 0; i < 110; i++) P(x, r() * W, r() * h * 0.85, r() < 0.25 ? '#8a86c0' : '#3a3870');
  }
  function paintMoon(x, mx, my, mr) {
    blob(x, mx, my, mr * 3.2, mr * 3.2, '#1c1838', 1); blob(x, mx, my, mr * 2, mr * 2, '#2a2450', 1);
    orb(x, mx, my, mr, ['#a8a48a', '#e8e4c8', '#ffffff']);
    disc(x, mx + 4, my + 3, 2, '#c8c4a8'); disc(x, mx - 3, my + 5, 1, '#c8c4a8'); disc(x, mx + 2, my - 5, 1, '#d8d4b8');
  }
  const cloudPic = (col, lit, seed) => cached('cl' + col + seed, W, 60, (x) => {
    const r = rng(seed);
    for (let i = 0; i < 7; i++) { const cx = r() * W, cy = 18 + r() * 26, rx = 18 + r() * 26; blob(x, cx, cy, rx, 6 + r() * 4, col, 1.3); blob(x, cx - 4, cy - 3, rx * 0.6, 3, lit, 0.9); }
  });
  const fogPic = () => cached('fog', W, 26, (x) => { const r = rng(21); for (let i = 0; i < 9; i++) blob(x, r() * W, 13, 30 + r() * 30, 9, '#2a2a4c', 0.55); });
  const wrap = (g, pic, ox, y) => { const o = ((ox % W) + W) % W; g.drawImage(pic, Math.round(o - W), y); g.drawImage(pic, Math.round(o), y); };
  const BAT = [sprite(['B.....B', 'BB...BB', '.BBRBB.', '...B...'], { B: '#2a1a3a', R: '#ff5a5a' }), sprite(['...B...', '.BBRBB.', 'BB...BB', 'B.....B'], { B: '#2a1a3a', R: '#ff5a5a' })];

  /* ---------- the haunted house (title 1), cached ---------- */
  const HWA = ['#140e22', '#221a3a', '#3a2e58'], HRF = ['#0c0814', '#1a1228', '#2e2244'];
  const GHOST_WINS = [[18, 44, 14, 16], [118, 66, 14, 18], [90, 34, 10, 10]];
  function hwin(x, wx, wy, ww, wh, kind) {
    if (kind === 'warm') blob(x, wx + ww / 2, wy + wh / 2, ww * 1.3, wh * 1.1, '#3a2434', 1);
    R(x, wx - 2, wy - 2, ww + 4, wh + 4, OL); R(x, wx - 1, wy - 1, ww + 2, wh + 2, WD[1]); R(x, wx - 1, wy - 1, ww + 2, 1, WD[2]);
    if (kind === 'warm') vgrad(x, wx, wy, ww, wh, ['#ffe8a8', '#ffb04a', '#d0702a']);
    else if (kind === 'teal') vgrad(x, wx, wy, ww, wh, ['#0a2a34', '#124a54', '#1a6a70']);
    else vgrad(x, wx, wy, ww, wh, ['#05040a', '#0e0a18']);
    if (kind !== 'teal') { R(x, wx + Math.floor(ww / 2), wy, 1, wh, WD[0]); R(x, wx, wy + Math.floor(wh / 2), ww, 1, WD[0]); }
    R(x, wx - 3, wy + wh + 1, ww + 6, 2, WD[2]); R(x, wx - 3, wy + wh + 3, ww + 6, 1, OL);
    if (kind === 'board') { polyOL(x, [[wx - 1, wy + 2], [wx + ww + 1, wy + wh - 5], [wx + ww + 1, wy + wh - 2], [wx - 1, wy + 5]], WD[1]); polyOL(x, [[wx - 1, wy + wh - 4], [wx + ww + 1, wy + 3], [wx + ww + 1, wy + 6], [wx - 1, wy + wh - 1]], WD[2]); }
  }
  const housePic = () => cached('house', 176, 126, (x) => {
    polyOL(x, rc(134, 20, 10, 30), '#4a2420'); R(x, 134, 20, 10, 2, '#6a3a30'); R(x, 135, 22, 1, 26, '#6a3a30');
    polyOL(x, [[6, 38], [26, 2], [46, 38]], HRF[1]);
    polyOL(x, rc(10, 38, 32, 86), HWA[1]);
    polyOL(x, [[24, 60], [96, 18], [172, 60]], HRF[1]);
    polyOL(x, rc(30, 60, 136, 64), HWA[1]);
    for (let yy = 22; yy < 58; yy += 4) { const hw = (yy - 18) / 42 * 74; for (let xx = Math.ceil(96 - hw) + 1; xx < 96 + hw - 1; xx++) if ((xx + yy) % 3 === 0) P(x, xx, yy, HRF[0]); }
    for (let yy = 8; yy < 37; yy += 4) { const hw = (yy - 2) / 36 * 20; for (let xx = Math.ceil(26 - hw) + 1; xx < 26 + hw - 1; xx++) if ((xx + yy) % 3 === 0) P(x, xx, yy, HRF[0]); }
    for (let i = 0; i < 70; i++) P(x, 25 + i, 59 - i * 0.58, HRF[2]);
    for (let i = 0; i < 19; i++) P(x, 8 + i, 37 - i * 1.75, HRF[2]);
    for (let yy = 64; yy < 124; yy += 4) for (let xx = 31; xx < 165; xx++) if (bay(xx, yy) < 0.7) P(x, xx, yy, HWA[0]);
    for (let yy = 42; yy < 124; yy += 4) for (let xx = 11; xx < 41; xx++) if (bay(xx, yy) < 0.7) P(x, xx, yy, HWA[0]);
    R(x, 31, 61, 1, 62, HWA[2]); R(x, 11, 39, 1, 84, HWA[2]); R(x, 164, 61, 1, 62, HWA[0]);
    hwin(x, 18, 44, 14, 16, 'teal'); hwin(x, 18, 76, 14, 18, 'warm');
    hwin(x, 44, 66, 14, 18, 'warm'); hwin(x, 118, 66, 14, 18, 'teal'); hwin(x, 142, 66, 14, 18, 'board');
    hwin(x, 44, 98, 14, 16, 'warm'); hwin(x, 138, 98, 14, 16, 'dark');
    orb(x, 95, 39, 7, ['#2a2040', '#3a3060', '#4a4070']); disc(x, 95, 39, 5, '#124a54');
    // porch
    blob(x, 97, 112, 30, 16, '#4a3040', 1);
    R(x, 86, 98, 22, 26, OL); vgrad(x, 88, 100, 18, 24, ['#ffe8a8', '#ffb04a', '#c86a2a']); R(x, 88, 100, 4, 24, '#2a1a12'); R(x, 89, 101, 2, 22, WD[1]);
    polyOL(x, rc(68, 92, 58, 4), HRF[1]); R(x, 68, 92, 58, 1, HRF[2]);
    for (const px of [71, 120]) { polyOL(x, rc(px, 96, 3, 26), WD[1]); R(x, px, 96, 1, 26, WD[2]); }
    polyOL(x, rc(80, 120, 34, 3), WD[1]); R(x, 80, 120, 34, 1, WD[2]);
  });
  function houseGhosts(g, hx, hy, t) {
    GHOST_WINS.forEach(([wx, wy, ww, wh], i) => {
      g.save(); g.beginPath(); g.rect(hx + wx, hy + wy, ww, wh); g.clip();
      ghost(g, i % 3, anim(t + i, 3, 2), hx + wx + ww / 2 + (i === 2 ? 0 : 1), hy + wy + wh + 4 + bob(t + i * 2, 2, 2), 1, i === 1);
      g.restore();
    });
  }
  // a dead tree (silhouette with a moonlit edge)
  function paintTree(x, tx, ty) {
    const TC = '#120c1a';
    const br = [[[-3, 0], [3, 0], [2, -30], [10, -48], [8, -50], [0, -34], [-4, -52], [-7, -50], [-2, -30]], [[0, -24], [14, -34], [20, -33], [15, -31], [1, -20]], [[-2, -18], [-16, -26], [-20, -24], [-15, -23], [-2, -14]]];
    for (const b of br) polyOL(x, b.map(([a, c]) => [tx + a, ty + c]), TC);
    for (let i = 0; i < 28; i++) P(x, tx - 2 - i * 0.07, ty - i, '#2a2244');
  }
  const t1bg = () => cached('t1bg', W, H, (x) => {
    paintNight(x, 160); paintMoon(x, 286, 62, 15);
    // far hills
    for (let xx = 0; xx < W; xx++) { const hy = 142 - Math.sin(xx / 40) * 6 - Math.sin(xx / 13) * 2; R(x, xx, hy, 1, H - hy, '#110c1e'); }
    x.drawImage(housePic(), 120, 40);
    paintTree(x, 286, 160);
    // ground with grass and a path
    for (let y = 158; y < H; y++) for (let xx = 0; xx < W; xx++) { let c = bay(xx, y) < 0.5 ? '#141a22' : '#101620'; if (Math.abs(xx - 217 + (y - 158) * 2.4) < 6 + (y - 158) * 0.8) c = bay(xx, y) < 0.6 ? '#2a2234' : '#221c2c'; P(x, xx, y, c); }
    R(x, 0, 158, W, 1, '#1e2a30');
    for (let i = 0; i < 80; i++) { const gx = (i * 37) % W, gy = 158 + (i * 13) % 20; P(x, gx, gy, '#24343a'); P(x, gx + 1, gy - 1, '#24343a'); }
    blob(x, 217, 166, 40, 8, '#3a2434', 1);
    // a crooked fence
    for (let fx = 120; fx < 196; fx += 7) polyOL(x, [[fx, 158], [fx + 2, 158], [fx + 2 + (fx % 3 - 1), 146], [fx + 1, 144], [fx + (fx % 3 - 1), 146]], '#2a2234');
    R(x, 120, 150, 76, 1, '#3a3048');
    // gravestones
    for (const [gx, gy] of [[248, 160], [262, 163]]) { polyOL(x, [[gx - 4, gy], [gx + 4, gy], [gx + 4, gy - 8], [gx, gy - 11], [gx - 4, gy - 8]], '#3a3a50'); R(x, gx - 3, gy - 8, 1, 7, '#5a5a74'); R(x, gx - 1, gy - 7, 3, 1, '#24243a'); }
  });

  /* ---------- dawn (title 2 and the results screen) ---------- */
  const dawnSky = () => cached('dawn', W, H, (x) => {
    vgrad(x, 0, 0, W, 150, ['#1a1236', '#3a1a4a', '#7a2a5a', '#c04a5a', '#f07a4a', '#ffb05a']);
    const r = rng(4); for (let i = 0; i < 40; i++) P(x, r() * W, r() * 50, r() < 0.3 ? '#a090d0' : '#5a4a8a');
    blob(x, 262, 140, 90, 50, '#ffc070', 0.9); blob(x, 262, 140, 50, 30, '#ffe0a0', 1);
    disc(x, 262, 142, 20, '#ffe8a8'); disc(x, 261, 141, 17, '#fff8d8');
    for (let xx = 0; xx < W; xx++) { const hy = 128 - Math.sin(xx / 36 + 1) * 7 - Math.sin(xx / 11) * 2; R(x, xx, hy, 1, H - hy, '#5a2a50'); }
    // the house far away on the right hill, dark against the sun
    const HX = 232, HY = 126;
    polyOL(x, [[HX, HY - 18], [HX + 14, HY - 32], [HX + 28, HY - 18]], '#2a1430'); polyOL(x, rc(HX + 3, HY - 18, 22, 18), '#2a1430');
    polyOL(x, [[HX + 22, HY - 22], [HX + 28, HY - 40], [HX + 34, HY - 22]], '#2a1430'); polyOL(x, rc(HX + 24, HY - 22, 8, 22), '#2a1430');
    R(x, HX + 8, HY - 12, 4, 4, '#ffb04a'); R(x, HX + 17, HY - 12, 4, 4, '#3a2040');
    for (let xx = 0; xx < W; xx++) { const hy = 146 - Math.sin(xx / 50) * 5; for (let y = Math.floor(hy); y < H; y++) P(x, xx, y, bay(xx, y) < 0.35 ? '#4a2040' : '#3a1834'); }
    for (let y = 160; y < H; y++) for (let xx = 0; xx < W; xx++) P(x, xx, y, bay(xx, y) < 0.5 ? '#2a1428' : '#22102a');
    R(x, 0, 160, W, 1, '#5a3048');
  });

  /* ---------- HUD ---------- */
  const ICON_BOX = sprite(['CCCCC', 'CTTTC', 'CCTCC', 'CCTCC'], { C: CB[1], T: '#f4e0b0' });
  const ICON_MV = sprite(['.OOO.', 'OOOOO', 'SSSS.', 'SKSS.', 'SSSS.'], { O: ORA[1], S: SKIN[1], K: OL });
  const ICON_GH = sprite(['.TTT.', 'TWTWT', 'TTTTT', 'TTTTT', 'T.T.T'], { T: GH[1], W: '#ffffff' });
  const ICON_MOON = sprite(['.MMM.', 'MM...', 'M....', 'MM...', '.MMM.'], { M: '#e8e4c8' });
  const ICON_KEY = sprite(['GG....', 'G.GGGG', 'GG..G.'], { G: GOLD });
  function hudLoaded(g, x, y, n, max, hot) {
    panel(g, x, y, 98, 22, hot);
    put(g, ICON_BOX, x + 8, y + 7); text(g, 'LOADED', x + 15, y + 3, SOFT, { sh: null });
    text(g, n + '/' + max, x + 94, y + 3, hot ? GOLD : CREAM, { a: 'r', sh: null });
    for (let k = 0; k < max; k++) { const bx = x + 4 + k * 7.5; R(g, bx, y + 13, 6, 6, k < n ? CB[1] : '#2a2030'); if (k < n) { R(g, bx, y + 13, 6, 1, CB[2]); R(g, bx + 2, y + 13, 2, 6, '#f0dcb0'); } }
  }
  function hudDawn(g, x, y, s, f, hot) {
    panel(g, x, y, 92, 22, hot);
    put(g, ICON_MOON, x + 8, y + 7); text(g, 'DAWN IN', x + 15, y + 3, SOFT, { sh: null });
    text(g, Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), x + 88, y + 3, hot ? GOLD : CREAM, { a: 'r', sh: null });
    bar(g, x + 4, y + 13, 78, 6, f, hot ? '#ff8a4a' : '#ffb04a', '#1a1430');
    disc(g, x + 86, y + 15, 3, OL); disc(g, x + 86, y + 15, 2, '#ffd27a'); P(g, x + 85, y + 14, '#fff8d8');
  }
  function hudTeams(g, x, y, m, gh) {
    panel(g, x, y, 62, 13);
    put(g, ICON_MV, x + 8, y + 6); text(g, String(m), x + 14, y + 3, '#ffc890', { sh: null });
    text(g, 'VS', x + 31, y + 3, MUTE, { a: 'c', sh: null, sm: true });
    put(g, ICON_GH, x + 44, y + 6); text(g, String(gh), x + 50, y + 3, GH[1], { sh: null });
  }

  /* ---------- shared bits ---------- */
  const shadow = (g, x, y, rx) => put(g, shadowPic(rx || 7), x, y);
  const dim = (g, a) => { g.fillStyle = 'rgba(8,4,14,' + a + ')'; g.fillRect(0, 0, W, H); };
  function motes(g, t, cx, cy, rx, ry, seed) { const r = rng(seed); for (let i = 0; i < 14; i++) { const ph = (t * 0.08 + r()) % 1, x = cx + (r() - 0.5) * rx * 2 + Math.sin(t + i) * 3, y = cy + ry - ph * ry * 2; P(g, x, y, i % 3 ? '#8a6a48' : '#ffd8a0'); } }
  function flicker(g, t, lx) { if (anim(t, 9, 23) === 5) R(g, lx - 9, BASE - 43, 18, 12, 'rgba(6,4,10,0.35)'); }
  function bubble(g, x, y, str, col, edge) {
    const w = tw(str) + 8; R(g, x - 1, y - 1, w + 2, 13, OL); R(g, x, y, w, 11, edge || CREAM); R(g, x + 1, y + 1, w - 2, 9, '#fff8ec');
    poly(g, [[x + 4, y + 11], [x + 9, y + 11], [x + 3, y + 16]], OL); poly(g, [[x + 5, y + 10], [x + 8, y + 10], [x + 4, y + 14]], '#fff8ec');
    text(g, str, x + 4, y + 2, col || '#2a1a08', { sh: null });
  }
  function ring(g, cx, cy, r, col) { const n = Math.max(12, Math.round(r * 5)); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; P(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, col); } }
  function withTheme(fn) {
    let warm = false;
    return function (g, t) {
      const e = THEME.edge, f = THEME.fill, h = THEME.hot;
      THEME.edge = '#6a5480'; THEME.fill = 'rgba(16,9,22,0.92)'; THEME.hot = GOLD;
      try { g.imageSmoothingEnabled = false; if (!warm) { warm = true; for (let k = 0; k < 24; k++) fn(g, k * 0.083); } fn(g, t); } finally { THEME.edge = e; THEME.fill = f; THEME.hot = h; }
    };
  }
  const btn = (g, x, y, w, label, main, hot, h) => drawBtn(g, { x, y, w, h: h || (main ? 15 : 13), label, main }, hot);

  /* ================= TITLES ================= */
  function title1(g, t) { // the house at midnight
    g.drawImage(t1bg(), 0, 0);
    const r = rng(12); for (let i = 0; i < 16; i++) { const x = r() * W, y = r() * 120, on = anim(t + r() * 3, 2, 3) === 0; if (on) { P(g, x, y, '#ffffff'); P(g, x - 1, y, '#8a86c0'); P(g, x + 1, y, '#8a86c0'); P(g, x, y - 1, '#8a86c0'); P(g, x, y + 1, '#8a86c0'); } }
    wrap(g, cloudPic('#1e1838', '#2c2650', 5), t * 5, 46);
    houseGhosts(g, 120, 40, t);
    // a ghost drifting out of the chimney
    ghost(g, 2, anim(t, 4, 2), 262 + Math.sin(t * 1.3) * 3, 64 + bob(t, 2, 2), 1, false);
    for (let i = 0; i < 3; i++) { const bx = ((t * 26 + i * 120) % 380) - 30, by = 70 + i * 9 + Math.sin(t * 3 + i) * 4; put(g, BAT[anim(t + i * 0.3, 8, 2)], bx, by); }
    // two movers walking up to the door with a flashlight
    blob(g, 186, 160, 22, 5, '#3a2c30', 0.8);
    shadow(g, 150, 167); shadow(g, 166, 167);
    mover(g, 1, 'box', anim(t, 4, 2), 150, 167, 1); put(g, boxPic(0), 158, 153);
    mover(g, 0, 'walk', anim(t + 0.2, 4, 2), 168, 166, 1);
    wrap(g, fogPic(), t * 9, 150);
    bigText(g, 'HAUNTED HAULERS', 160, 9, 3, RAMPS.honey, RAMPS.honeySh);
    text(g, 'EMPTY THE HOUSE BEFORE DAWN. DIE AND HAUNT.', 160, 38, '#e8c0ff', { a: 'c' });
    const hot = anim(t, 1.5, 2) === 0;
    btn(g, 16, 66, 96, 'PLAY', true, hot);
    btn(g, 16, 85, 96, 'HOW TO PLAY', false, false);
    btn(g, 16, 101, 96, 'SETTINGS', false, false);
    text(g, 'NIGHT 1 - CREAKY COTTAGE', 64, 120, DIM, { a: 'c', fit: 110 });
    text(g, '2-4 FRIENDS - COUCH OR ONLINE', 160, 171, SOFT, { a: 'c' });
  }
  function title2(g, t) { // the truck at dawn
    g.drawImage(dawnSky(), 0, 0);
    wrap(g, cloudPic('#a04a6a', '#f0907a', 8), t * 4, 52);
    // ghosts fleeing the sunrise, fading
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.25 + i / 3) % 1; g.globalAlpha = Math.max(0, 1 - ph);
      ghost(g, i, anim(t + i, 4, 2), 240 + i * 12 - ph * 30, 116 - ph * 70 + bob(t + i, 3, 1), 1, true);
      g.globalAlpha = 1;
    }
    for (let i = 0; i < 4; i++) { const bx = ((t * 18 + i * 31) % 360) - 20, by = 76 + (i % 2) * 7 + Math.sin(t * 2 + i) * 2; const f = anim(t + i * 0.2, 6, 2); P(g, bx, by, '#2a1430'); P(g, bx - 1, by - f, '#2a1430'); P(g, bx + 1, by - f, '#2a1430'); P(g, bx - 2, by - 1 + f, '#2a1430'); P(g, bx + 2, by - 1 + f, '#2a1430'); }
    // the truck with an open side: nearly loaded
    shadow(g, 98, 172, 60);
    g.drawImage(truckPic(9, 1, 0), 98 - 62, 172 - 66);
    polyOL(g, [[36, 161], [40, 161], [22, 175], [16, 175]], MET[1]); R(g, 35, 161, 4, 1, MET[2]);
    shadow(g, 26, 175, 8);
    mover(g, 2, 'box', anim(t, 5, 2), 24, 172, 1); put(g, boxPic(1), 33, 157);
    mover(g, 3, 'carry', anim(t + 0.3, 5, 2), 156, 172, 1, true);
    put(g, lampObjPic(), 147, 154);
    bigText(g, 'HAUNTED', 82, 8, 3, RAMPS.ember, RAMPS.emberSh);
    bigText(g, 'HAULERS', 82, 34, 3, RAMPS.ember, RAMPS.emberSh);
    text(g, 'LOAD THE TRUCK.', 82, 64, '#ffe0c0', { a: 'c' });
    text(g, 'BEAT THE SUNRISE.', 82, 74, '#ffe0c0', { a: 'c' });
    panel(g, 196, 10, 116, 82);
    text(g, 'NIGHT 4 SAVED', 254, 15, GOLD, { a: 'c' });
    btn(g, 202, 27, 104, 'CONTINUE', true, anim(t, 1.5, 2) === 0);
    btn(g, 202, 46, 104, 'NEW GAME', false, false);
    btn(g, 202, 61, 104, 'SETTINGS', false, false);
    text(g, '3 OF 4 MOVERS LEFT', 254, 79, DIM, { a: 'c', fit: 108 });
  }
  const t3bg = () => cached('t3bg', W, H, (x) => {
    // clapboard siding outside, bluish in the night
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) { const ry = y % 7; let c = ry === 0 ? '#2c3658' : ry === 6 ? '#0e1222' : '#1a2238'; if (ry > 3 && bay(xx, y) < 0.5) c = '#161c30'; P(x, xx, y, c); }
    blob(x, 44, 66, 70, 60, '#3a2a30', 1); blob(x, 44, 66, 40, 34, '#5a3a34', 1);
    // the window's inside: a dark room with teal glow
    vgrad(x, 96, 54, 128, 90, ['#061a20', '#0a2a32', '#0e3a40']);
    blob(x, 160, 100, 60, 40, '#145058', 0.9);
    for (let y = 120; y < 144; y += 5) R(x, 96, y, 128, 1, '#0a2228');
    // porch lamp
    build(x, 44, 66, 0, 1, [[rc(-2, -18, 4, 6), MET[0]], [[[-5, -12], [5, -12], [4, 4], [-4, 4]], '#3a3040'], [rc(-6, 4, 12, 2), MET[0]],
      [rc(-3, -10, 6, 13), '#ffd27a', true], [rc(-2, -9, 2, 11), '#fff4c8', true], [rc(-1, -12, 1, 16), '#3a3040', true], [rc(-6, 4, 12, 1), MET[1], true]]);
    // ivy
    const r = rng(31); for (let i = 0; i < 70; i++) { const iy = r() * 160, ix = 300 + Math.sin(iy / 10) * 6 + r() * 6; R(x, ix, iy, 2, 2, r() < 0.4 ? '#2a4a2a' : '#1a321e'); }
    for (let i = 0; i < 40; i++) { const iy = 100 + r() * 70, ix = 8 + Math.sin(iy / 8) * 5 + r() * 5; R(x, ix, iy, 2, 2, r() < 0.4 ? '#2a4a2a' : '#1a321e'); }
  });
  const t3fg = () => cached('t3fg', W, H, (x) => {
    // frame, mullions, glass glints and shutters (drawn over the ghosts)
    polyOL(x, [[90, 48], [230, 48], [230, 150], [90, 150], [90, 48], [96, 54], [96, 144], [224, 144], [224, 54], [96, 54]], WD[1]);
    R(x, 91, 49, 138, 1, WD[2]); R(x, 91, 49, 1, 100, WD[2]); R(x, 229, 50, 1, 99, WD[0]); R(x, 92, 149, 137, 1, WD[0]);
    polyOL(x, rc(158, 54, 4, 90), WD[1]); R(x, 158, 54, 1, 90, WD[2]); polyOL(x, rc(96, 97, 128, 3), WD[1]); R(x, 96, 97, 128, 1, WD[2]);
    polyOL(x, rc(84, 150, 152, 5), WD[2]); R(x, 84, 150, 152, 1, '#c8885a');
    for (const [gx, gy] of [[100, 60], [164, 60], [100, 104], [164, 104]]) for (let i = 0; i < 10; i++) { P(x, gx + i, gy + 10 - i, 'rgba(200,255,250,0.5)'); if (i < 6) P(x, gx + 4 + i, gy + 10 - i, 'rgba(200,255,250,0.3)'); }
    const sh = (sx, a) => { build(x, sx, 50, a, 1, [[rc(0, 0, 22, 98), '#3a2a4a'], ...[0, 1, 2, 3, 4, 5].map((i) => [rc(2, 4 + i * 15, 18, 2), '#241a30', true]), [rc(0, 0, 1, 98), '#5a4a6a', true]]); };
    sh(64, 0); sh(236, 0.12);
    // cobweb in the corner of the window
    for (let i = 0; i < 12; i++) { P(x, 96 + i, 54 + i * 0.6, '#8a8aa0'); P(x, 96 + i * 0.5, 54 + i, '#8a8aa0'); }
  });
  function title3(g, t) { // ghosts pressed to the window
    g.drawImage(t3bg(), 0, 0);
    const f = anim(t, 4, 2);
    ghost(g, 1, f, 128, 104 + bob(t, 2, 2), 2, false);
    ghost(g, 0, f, 200, 112 + bob(t + 1, 2, 2), 2, true, 1); // a dead friend, still in a red cap
    ghost(g, 2, f, 162, 134 + bob(t + 2, 3, 1), 3, false);
    g.drawImage(t3fg(), 0, 0);
    if (anim(t, 6, 13) === 0) R(g, 51, 57, 2, 2, '#ffffff');
    for (let i = 0; i < 2; i++) { const bx = ((t * 30 + i * 170) % 380) - 30; put(g, BAT[anim(t + i * 0.4, 8, 2)], bx, 34 + i * 6 + Math.sin(t * 3 + i) * 3); }
    bigText(g, 'HAUNTED HAULERS', 160, 4, 3, RAMPS.sea, RAMPS.seaSh);
    text(g, 'WHEN A MOVER DIES, THEY JOIN THE HAUNTING.', 160, 33, '#d0fff8', { a: 'c' });
    // a scared mover peeking in from the bottom right
    blob(g, 282, 160, 16, 6, '#3a2a30', 0.8);
    mover(g, 0, 'scared', 0, 292, 176 + bob(t, 10, 1), 2, true);
    dim(g, 0); R(g, 0, 158, W, 22, 'rgba(6,4,12,0.6)');
    btn(g, 30, 162, 74, 'SETTINGS', false, false);
    btn(g, 112, 161, 74, 'PLAY', true, anim(t, 1.5, 2) === 0);
    btn(g, 194, 162, 74, 'HOW TO PLAY', false, false);
  }

  /* ================= MENUS ================= */
  function lobby(g, t) {
    g.drawImage(room('lobby', { lamp: 160, win: 30, paint: 254, seed: 5 }), 0, 0); dim(g, 0.62);
    text(g, 'LOBBY', 160, 5, GOLD, { a: 'c', s: 2 });
    text(g, 'NIGHT 1 - CREAKY COTTAGE - 6 ROOMS', 160, 22, SOFT, { a: 'c' });
    const slots = [[0, 'MOVER', true], [1, 'MOVER', true], [2, 'GHOST', false], [-1, '', false]];
    slots.forEach(([ci, role, ready], i) => {
      const x = 10 + i * 76, y = 34, w = 70, h = 104, sel = i === 2;
      panel(g, x, y, w, h, sel && anim(t, 2, 2) === 0);
      if (ci < 0) {
        for (let k = 0; k < 4; k++) R(g, x + 6 + k * 15, y + 14 + (k % 2) * 0, 8, 1, '#3a2a48');
        g.globalAlpha = 0.25 + 0.15 * Math.sin(t * 3); ghost(g, 2, anim(t, 3, 2), x + w / 2, y + 62 + bob(t, 2, 2), 2, false); g.globalAlpha = 1;
        text(g, 'P4', x + w / 2, y + 4, MUTE, { a: 'c', sh: null });
        text(g, 'PRESS A', x + w / 2, y + 74, CREAM, { a: 'c', fit: w - 6 }); text(g, 'TO JOIN', x + w / 2, y + 84, CREAM, { a: 'c', fit: w - 6 });
        return;
      }
      R(g, x + 1, y + 1, w - 2, 11, '#2a1a34');
      text(g, 'P' + (i + 1) + ' ' + NAMES[ci], x + w / 2, y + 3, i === 0 ? GOLD : CREAM, { a: 'c', sh: null });
      g.drawImage(cached('slot' + role, w - 8, 52, (q) => vgrad(q, 0, 0, w - 8, 52, role === 'GHOST' ? ['#06161c', '#0e2e36'] : ['#1a0e14', '#4a2e24'])), x + 4, y + 15);
      R(g, x + 4, y + 59, w - 8, 8, role === 'GHOST' ? '#0a2228' : '#3a2418'); R(g, x + 4, y + 59, w - 8, 1, role === 'GHOST' ? '#145058' : '#5a3a22');
      if (role === 'GHOST') ghost(g, 0, anim(t, 4, 2), x + w / 2, y + 58 + bob(t, 2, 2), 2, false, ci);
      else mover(g, ci, 'walk', 0, x + w / 2, y + 66, 2, false);
      const rc2 = role === 'GHOST' ? GH[1] : '#ffb04a';
      panel(g, x + 4, y + 71, w - 8, 13, sel);
      text(g, role, x + w / 2, y + 74, rc2, { a: 'c', sh: null });
      if (sel) { text(g, '-', x + 8, y + 74, GOLD, { sh: null }); text(g, '-', x + w - 13, y + 74, GOLD, { sh: null }); }
      R(g, x + 4, y + 87, w - 8, 13, ready ? '#1a4a2a' : '#2a2030'); R(g, x + 4, y + 87, w - 8, 1, ready ? '#4ae07a' : '#4a3a58');
      text(g, ready ? 'READY' : 'PICKING', x + w / 2, y + 90, ready ? '#b8ffd0' : MUTE, { a: 'c', sh: null });
    });
    text(g, 'GHOSTS AT START: 1. EVERY MOVER WHO DIES JOINS THEM.', 160, 143, DIM, { a: 'c', fit: 300 });
    btn(g, 10, 158, 64, 'BACK', false, false);
    btn(g, 80, 158, 76, 'INVITE', false, false);
    btn(g, 200, 157, 110, 'START NIGHT', true, anim(t, 1.5, 2) === 0);
  }
  // a live couch scene, reused behind the settings side panel
  function couchScene(g, t, key) {
    g.drawImage(room(key || 'couch', { win: 22, lamp: 176, door: 262, paint: 112, chand: 224, seed: 7, boxes: [[70, 0], [82, 1], [76, 0]] }), 0, 0);
    flicker(g, t, 176); motes(g, t, 176, 100, 40, 30, 3);
    // a ghost peeking out of the dark doorway
    g.save(); g.beginPath(); g.rect(263, 56, 26, 74); g.clip(); ghost(g, 0, anim(t, 3, 2), 270 + Math.round(Math.sin(t) * 2), 102 + bob(t, 2, 1), 1, true); g.restore();
    const f = anim(t, 3, 2), b = f ? -1 : 0, cx = 146;
    shadow(g, 112, 162, 8); shadow(g, 180, 162, 8); shadow(g, cx, 160, 26);
    mover(g, 0, 'carry', f, 112, 161 + b, 1, false);
    put(g, couchPic(), cx, 140 + b);
    mover(g, 1, 'carry', 1 - f, 180, 161 - 1 - b, 1, true);
    return f;
  }
  function settings(g, t) {
    couchScene(g, t, 'couchset'); dim(g, 0.35);
    const px = 168, pw = 148, py = 4, ph = 172;
    panel(g, px, py, pw, ph);
    text(g, 'SETTINGS', px + 8, py + 5, GOLD, { sh: null });
    text(g, 'SAVED', px + pw - 6, py + 5, '#4ae07a', { a: 'r', sh: null, sm: true });
    const tabs = ['GAME', 'GHOSTS', 'HUD', 'SOUND'];
    tabs.forEach((s, i) => { const tx = px + 4 + i * 35, hot = i === 1; panel(g, tx, py + 17, 34, 11, hot); text(g, s, tx + 17, py + 19, hot ? GOLD : '#c8d0f0', { a: 'c', sh: null, fit: 31 }); });
    const rows = ['DEAD PLAYERS: HAUNT', 'GHOST POWERS: ALL', 'POSSESS: WARDROBES', 'DOOR SLAMS: 3 A ROOM', 'HIDE KEYS: ON', 'SCARE METER: NORMAL', 'GHOST GLOW: BRIGHT', 'LAST MOVER: BOOST'];
    rows.forEach((s, i) => drawBtn(g, { x: px + 4, y: py + 32 + i * 12, w: pw - 8, h: 11, label: s }, i === 5));
    R(g, px + 4, py + 130, pw - 8, 1, '#3a2a48');
    text(g, 'HOW FAST A MOVER FILLS', px + pw / 2, py + 134, DIM, { a: 'c', sh: null, fit: pw - 8 });
    text(g, 'WITH FRIGHT. FULL - YOU HAUNT.', px + pw / 2, py + 143, DIM, { a: 'c', sh: null, fit: pw - 8 });
    btn(g, px + 4, py + ph - 16, 58, 'RESET', false, false, 12);
    btn(g, px + 66, py + ph - 16, 34, 'PEEK', false, false, 12);
    btn(g, px + 104, py + ph - 16, 40, 'BACK', false, false, 12);
  }
  function results(g, t) {
    g.drawImage(dawnSky(), 0, 0); dim(g, 0.55);
    bigText(g, 'MOVERS WIN!', 160, 3, 2, RAMPS.honey, RAMPS.honeySh);
    text(g, 'NIGHT 3 - THE GRIM GABLES - TRUCK FULL AT 5:58', 160, 25, '#ffe0c0', { a: 'c', fit: 304 });
    const lx = 8, ly = 36, lw = 196;
    panel(g, lx, ly, lw, 112);
    text(g, 'CREW', lx + 6, ly + 4, GOLD, { sh: null });
    text(g, 'ITEMS', lx + 140, ly + 4, DIM, { a: 'c', sh: null }); text(g, 'SCARES', lx + 176, ly + 4, DIM, { a: 'c', sh: null });
    const rows = [[0, 'BOB', 'MOVER', 7, 1, true], [1, 'MAX', 'GHOST AT 2:10', 2, 9, false], [2, 'ZOE', 'MOVER', 3, 2, false], [3, 'JAY', 'GHOST AT 4:41', 1, 4, false]];
    rows.forEach(([ci, name, role, it, sc, mvp], i) => {
      const y = ly + 15 + i * 24, gh = role !== 'MOVER';
      if (mvp) R(g, lx + 2, y, lw - 4, 23, '#2e2034');
      R(g, lx + 4, y + 2, 20, 20, gh ? '#0a2228' : '#3a2418');
      g.save(); g.beginPath(); g.rect(lx + 4, y + 2, 20, 20); g.clip();
      if (gh) ghost(g, 0, anim(t + i, 4, 2), lx + 14, y + 22 + bob(t + i, 2, 1), 1, false, ci); else mover(g, ci, 'walk', 0, lx + 14, y + 34, 1, false);
      g.restore();
      text(g, name, lx + 30, y + 4, CREAM, { sh: null });
      text(g, role, lx + 30, y + 13, gh ? GH[1] : '#ffb04a', { sh: null, sm: true });
      if (mvp) text(g, 'MVP', lx + 56, y + 4, GOLD, { sh: null });
      text(g, String(it), lx + 140, y + 8, CREAM, { a: 'c', sh: null }); text(g, String(sc), lx + 176, y + 8, gh ? GH[1] : CREAM, { a: 'c', sh: null });
    });
    const rx = 210, rw = 102;
    panel(g, rx, ly, rw, 112, true);
    text(g, 'THE TRUCK', rx + rw / 2, ly + 4, GOLD, { a: 'c', sh: null });
    g.drawImage(truckPic(12, 0.75, 0), Math.round(rx + rw / 2 - 47), ly + 13);
    text(g, '12/12 LOADED', rx + rw / 2, ly + 66, CREAM, { a: 'c', sh: null });
    text(g, '+340 TIPS', rx + rw / 2, ly + 77, MINT, { a: 'c', sh: null });
    R(g, rx + 4, ly + 88, rw - 8, 1, '#3a2a48');
    text(g, 'NEXT: NIGHT 4', rx + rw / 2, ly + 92, SOFT, { a: 'c', sh: null, fit: rw - 6 });
    text(g, '+3 ROOMS, 2 GHOSTS', rx + rw / 2, ly + 101, DIM, { a: 'c', sh: null, fit: rw - 6 });
    btn(g, 8, 156, 60, 'LOBBY', false, false);
    btn(g, 74, 156, 84, 'TRUCK SHOP', false, false);
    btn(g, 210, 155, 102, 'NEXT NIGHT', true, anim(t, 1.5, 2) === 0);
  }

  /* ================= PLAY ================= */
  function playCouch(g, t) {
    const f = couchScene(g, t);
    if (anim(t, 0.8, 2) === 0) bubble(g, 186, 106, 'PIVOT!');
    else bubble(g, 92, 108, 'LEFT! LEFT!');
    hudLoaded(g, 4, 4, 3, 12, false);
    hudDawn(g, 224, 4, 252, 0.3, false);
    hudTeams(g, 129, 4, 4, 0);
    return f;
  }
  function playScare(g, t) {
    g.drawImage(room('scare', { clock: 66, lamp2: 250, paint: 220, seed: 11, boxes: [[226, 1], [214, 0]] }), 0, 0);
    motes(g, t, 250, 90, 40, 30, 8);
    // the clock ghost lunges out
    const lunge = Math.round(Math.sin(t * 6) * 2);
    ghost(g, 1, anim(t, 6, 2), 104 + lunge, 138 + bob(t, 4, 1), 2, false);
    text(g, 'BOO!', 102, 76, GH[2], { a: 'c', s: 2 });
    // MAX jumps out of his skin
    const jx = 160, jump = Math.abs(Math.round(Math.sin(t * 9) * 3));
    shadow(g, jx, 162, 8);
    mover(g, 1, 'scared', 0, jx, 156 - jump, 1, true);
    // ... and his ghost rises out of him, red cap and all
    const ph = (t * 0.6) % 1;
    for (let i = 0; i < 6; i++) { const yy = 140 - jump - i * 5 - ph * 8; if (bay(i, yy | 0) < 0.8) { P(g, jx - 2 + (i % 3), yy, GH[1]); P(g, jx + 2 - (i % 2), yy - 2, GH[0]); } }
    ghost(g, 0, anim(t, 5, 2), jx + 2, 124 - jump - Math.round(ph * 6), 1, false, 1);
    // burst: rings and bits
    for (let k = 0; k < 2; k++) { const rr = 8 + ((t * 30 + k * 14) % 28); ring(g, jx, 140, rr, rr < 22 ? GH[1] : GH[0]); }
    const r = rng(41); for (let i = 0; i < 14; i++) { const a = r() * PI * 2, sp = 10 + r() * 22, q = (t * 1.2 + r()) % 1, d = sp * q; P(g, jx + Math.cos(a) * d, 140 + Math.sin(a) * d * 0.8 + q * q * 6, i % 3 ? GH[1] : '#ffffff'); }
    // his dropped box and cap
    put(g, boxPic(1), 184, 157); polyOL(g, [[176, 120 + jump], [181, 118 + jump], [183, 122 + jump], [178, 124 + jump]], MOV[1][1]);
    // ZOE runs for it
    const zf = anim(t, 8, 2); shadow(g, 262, 162, 7); mover(g, 2, 'box', zf, 262, 161, 1, false); put(g, boxPic(0), 270, 147);
    for (let i = 0; i < 3; i++) R(g, 240 - i * 2, 140 + i * 6, 8 - i * 2, 1, '#8a6a58');
    bigText(g, 'SPOOKED!', 160, 44 + bob(t, 5, 1), 2, RAMPS.sea, RAMPS.seaSh);
    text(g, 'MAX JOINS THE HAUNTING', 160, 64, GH[2], { a: 'c' });
    hudLoaded(g, 4, 4, 5, 12, false);
    hudDawn(g, 224, 4, 170, 0.55, false);
    hudTeams(g, 129, 4, 2, 2);
  }
  const p3bg = () => cached('p3bg', W, H, (x) => {
    x.drawImage(room('chase', { lamp: 130, win: 30, seed: 13 }), 0, 0);
    // cutaway: outside to the right of the front wall
    paintNight(x, 150); paintMoon(x, 270, 34, 9);
    x.drawImage(room('chase', { lamp: 130, win: 30, seed: 13 }), 0, 0, 214, H, 0, 0, 214, H);
    for (let y = 150; y < H; y++) for (let xx = 214; xx < W; xx++) P(x, xx, y, bay(xx, y) < 0.5 ? '#141a22' : '#101620');
    R(x, 214, 150, 106, 1, '#1e2a30');
    for (let i = 0; i < 30; i++) { const gx = 222 + (i * 37) % 98, gy = 151 + (i * 13) % 26; P(x, gx, gy, '#24343a'); P(x, gx + 1, gy - 1, '#24343a'); }
    // the front wall in cross-section with an open doorway, and the porch
    polyOL(x, rc(212, 0, 8, 86), HWA[1]); R(x, 212, 0, 1, 86, HWA[2]); R(x, 219, 0, 1, 86, HWA[0]);
    polyOL(x, rc(209, 84, 14, 4), WD[1]); R(x, 209, 84, 14, 1, WD[2]);
    for (let y = 152; y < 168; y++) for (let xx = 214; xx < 246; xx++) { const ry = (y - 152) % 4; P(x, xx, y, ry === 0 ? '#5a3a22' : ry === 3 ? '#22140c' : '#3e2818'); }
    R(x, 214, 152, 32, 1, WD[2]); polyOL(x, rc(242, 152, 4, 18), WD[0]);
    blob(x, 140, 150, 60, 12, '#5a3a22', 0.5);
  });
  function playChase(g, t) {
    g.drawImage(p3bg(), 0, 0);
    flicker(g, t, 130);
    // the truck outside: one slot left
    const tx = 312;
    shadow(g, tx, 176, 58);
    g.drawImage(truckPic(11, 1, 1), tx - 62, 176 - 66);
    polyOL(g, [[244, 160], [256, 163], [256, 166], [244, 163]], MET[1]);
    // the possessed wardrobe hops after the mover
    const hop = Math.abs(Math.sin(t * 7)) * 8, wx = 74 + Math.sin(t * 0.5) * 2;
    shadow(g, wx, 164, 12);
    g.drawImage(wardrobePic(1, anim(t, 7, 2)), Math.round(wx - 22), Math.round(164 - 50 - hop));
    if (hop < 2.5) { const r = rng(5); for (let i = 0; i < 8; i++) { const a = PI + r() * PI, d = 6 + r() * 10; P(g, wx + Math.cos(a) * d * 1.6, 162 + Math.sin(a) * d * 0.4, i % 2 ? '#8a6a58' : '#5a4038'); } }
    text(g, 'ZOE', wx, 102 - hop, GH[1], { a: 'c' }); put(g, ICON_GH, wx - 14, 105 - hop);
    // wisps
    for (let i = 0; i < 6; i++) { const ph = (t * 0.7 + i / 6) % 1; P(g, wx - 12 + i * 5, 140 - ph * 30 - hop, ph < 0.5 ? GH[1] : GH[0]); }
    // the mover sprints for the door with the last box
    const mf = anim(t, 10, 2), mx = 176;
    for (let i = 0; i < 4; i++) R(g, mx - 22 - i * 3, 142 + i * 5, 10 - i * 2, 1, '#c8a080');
    shadow(g, mx, 163, 7);
    mover(g, 0, 'box', mf, mx, 162 - mf, 1, false); put(g, boxPic(0), mx + 8, 148 - mf);
    text(g, '1 MORE!', 280, 92, anim(t, 3, 2) ? GOLD : '#fff0a0', { a: 'c' });
    hudLoaded(g, 4, 4, 11, 12, anim(t, 2, 2) === 0);
    hudDawn(g, 224, 4, 41, 0.92, true);
    panel(g, 129, 4, 62, 13); put(g, ICON_KEY, 137, 10); text(g, 'KEYS LOST', 145, 7, '#ff8a8a', { sh: null, sm: true });
  }

  ART[ID] = { shots: [
    { kind: 'title', label: 'Title - House at midnight', draw: withTheme(title1) },
    { kind: 'title', label: 'Title - Truck at dawn', draw: withTheme(title2) },
    { kind: 'title', label: 'Title - Ghosts at the window', draw: withTheme(title3) },
    { kind: 'menu', label: 'Lobby - movers and ghosts', draw: withTheme(lobby) },
    { kind: 'menu', label: 'Settings - ghost rules', draw: withTheme(settings) },
    { kind: 'menu', label: 'Night results', draw: withTheme(results) },
    { kind: 'play', label: 'Carrying the couch', draw: withTheme(playCouch) },
    { kind: 'play', label: 'Spooked - joins the ghosts', draw: withTheme(playScare) },
    { kind: 'play', label: 'Wardrobe chase to the truck', draw: withTheme(playChase) },
  ] };
})();
