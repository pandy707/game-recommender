/* PIXEL KIT - the Galaxy Ships look, as small plain functions. Taken from Kingdom Projects
   games/galaxyships/art.js and game.js (K11-A). Plain script, no modules, works from file://.
   The starter and the concept template have this file pasted inside them, so each page is one file.
   Change colours and sprites for the new game; keep the rules (1 px outline, 5 x 7 font, panels, gold = "hot"). */

/* ---------- the look's fixed colours ---------- */
const OL = '#06070f';                 // outline and text shadow (every sprite and most text)
const GOLD = '#ffd23a';               // titles, the hot edge of a panel, main buttons
const DIM = '#a0a8d0';                // small print in menus
const MET = ['#4a5266', '#9aa3b5', '#d4dae6']; // metal: dark, mid, light
// team colours: [dark, mid, light] (Galaxy Ships GS.TEAMS). Team 0 is "you" (blue).
const TEAMS = [
  ['#1a5a9a', '#3aa8ff', '#a8e0ff'], ['#9a1a2a', '#ff4a5a', '#ffb0b8'], ['#1a7a3a', '#4ae07a', '#b8ffd0'], ['#5a1a9a', '#b05aff', '#e8c0ff'],
  ['#9a5a10', '#ffa23a', '#ffdcaa'], ['#8a1a6a', '#ff5ac8', '#ffc0ec'], ['#7a7a10', '#e8e03a', '#fffab0'], ['#107a7a', '#3ae0d8', '#b8fff8'],
];
// the title's gradient, top pixel row to bottom, and its drop shadow
const TITLE_ROWS = ['#ffffff', '#d8f0ff', '#9ad8ff', '#5ab0ff', '#3a80e0', '#2a5ab8', '#1a3a8a'], TITLE_SHADOW = '#3a1a6a';

/* ---------- pixel helpers ---------- */
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const P = (g, x, y, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
function ellipse(g, cx, cy, rx, ry, col) { cx = Math.round(cx); cy = Math.round(cy); g.fillStyle = col; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + 0.5) * (ry + 0.5))))); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
const disc = (g, cx, cy, r, col) => { r = Math.max(0, Math.round(r)); ellipse(g, cx, cy, r, r, col); };
// 4 x 4 Bayer dither: bay(x, y) is 0..1, so `bay(x, y) < f` picks a pixel pattern for f (soft shading with hard pixels)
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

/* ---------- the Galaxy Ships way to draw things (from its art.js): shapes, not text-row sprites ----------
   Build each object from a few filled shapes in its own space (x forward, y to the side), turn them with it,
   give every outer shape a 1 px OL outline, then fill. Bodies are layered discs: outline, dark, main, a light
   spot up-left, a bright core. That is why its ships look solid and turn smoothly at any angle. */
function poly(g, pts, col) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } g.fillStyle = col; for (let py = Math.floor(y0); py <= Math.ceil(y1); py++) for (let px = Math.floor(x0); px <= Math.ceil(x1); px++) { const X = px + 0.5, Y = py + 0.5; let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins; } if (ins) g.fillRect(px, py, 1, 1); } }
const polyOL = (g, pts, col) => { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) poly(g, pts.map(([x, y]) => [x + dx, y + dy]), OL); poly(g, pts, col); };
const lp = (x, y, a, pts) => { const c = Math.cos(a), s = Math.sin(a); return pts.map(([lx, ly]) => [x + c * lx - s * ly, y + s * lx + c * ly]); };
// build(g, x, y, a, k, parts): parts = [[points, colour, inner?], ...] in the object's own space, scaled by k.
// All outlines go down first, then all fills, so parts join cleanly. inner: true = a detail on top (no outline).
function build(g, x, y, a, k, parts) {
  const P2 = parts.map(([pts, col, inner]) => [lp(x, y, a, pts.map(([u, v]) => [u * k, v * k])), col, inner]);
  for (const [p, , inner] of P2) if (!inner) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) poly(g, p.map(([px, py]) => [px + dx, py + dy]), OL);
  for (const [p, col] of P2) poly(g, p, col);
}
// orb(g, x, y, r, [dark, main, light]): a round body the Galaxy Ships way (rim, shade, light spot up-left, white core if core)
function orb(g, x, y, r, c, core) {
  const xr = Math.round(x), yr = Math.round(y), rr = Math.round(r);
  disc(g, xr, yr, rr + 1, OL); disc(g, xr, yr, rr, c[0]); disc(g, xr - 1, yr - 1, rr - 1, c[1]);
  disc(g, xr - Math.round(r / 2.6), yr - Math.round(r / 2.6), Math.max(1, Math.round(r / 4.5)), c[2]);
  if (core) { disc(g, xr, yr, Math.max(1, Math.round(r / 2.8)), c[0]); disc(g, xr, yr, Math.max(0, Math.round(r / 5)), '#ffffff'); }
}
// blob: a soft dithered patch (glow, shadow, light pool); vgrad: a dithered vertical gradient (skies, water, walls)
function blob(g, cx, cy, rx, ry, col, s) { g.fillStyle = col; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d < 1 && bay(x, y) < (1 - d) * (s || 1)) g.fillRect(x, y, 1, 1); } }
function vgrad(g, x, y, w, h, cols) { const n = cols.length - 1; for (let j = 0; j < h; j++) { const t = j / Math.max(1, h - 1) * n, i = Math.min(n - 1, Math.floor(t)), f = t - i; for (let k = 0; k < w; k++) { g.fillStyle = bay(x + k, y + j) < f ? cols[i + 1] : cols[i]; g.fillRect(x + k, y + j, 1, 1); } } }
// movement that reads as alive: anim(t, fps, n) picks an animation frame; bob is a 1 px up-down; squash for landings
const anim = (t, fps, n) => Math.floor(t * fps) % n;
const bob = (t, speed, px) => Math.round(Math.sin(t * (speed || 6)) * (px || 1));
// a white flash for a hit: draw the object again in one colour for a few frames (Galaxy Ships flashes hurt ships)
function tint(pic, col) { const key = col; pic._t = pic._t || {}; if (pic._t[key]) return pic._t[key]; const [c, x] = mk(pic.width, pic.height); x.drawImage(pic, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); pic._t[key] = c; return c; }
// a seeded random (same seed, same picture)
// rnd(o): the same numbers from a seed kept in o.s, so a saved round (o) keeps its luck when it is continued
function rnd(o) { o.s = o.s + 0x6D2B79F5 | 0; let t = Math.imul(o.s ^ o.s >>> 15, 1 | o.s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function rng(seed) { let s = seed | 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- a sprite from text rows, with a 1 px outline (kept once drawn) ----------
   sprite(['.B.', 'BWB'], { B: '#3aa8ff', W: '#fff' }). '.' is empty. The picture is 2 px bigger each way (the outline). */
const sprites = new Map();
function sprite(rows, pal) {
  const key = rows.join('|') + JSON.stringify(pal); let c = sprites.get(key); if (c) return c;
  const w = Math.max(...rows.map((r) => r.length)) + 2, h = rows.length + 2; let x; [c, x] = mk(w, h);
  const each = (f) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.' && pal[ch]) f(i + 1, j + 1, pal[ch]); }));
  each((i, j) => { for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P(x, i + p, j + q, OL); });
  each((i, j, col) => P(x, i, j, col));
  sprites.set(key, c); return c;
}
// draw a kept picture centred on x, y (whole pixels only)
const put = (g, pic, x, y) => g.drawImage(pic, Math.round(x - pic.width / 2), Math.round(y - pic.height / 2));
// a picture turned by angle a, kept per angle step (Galaxy Ships keeps 48 angles a ship): cheap to draw every frame
const turns = new Map();
function turned(pic, a, steps) {
  steps = steps || 48; const k = ((Math.round(a / (Math.PI * 2) * steps) % steps) + steps) % steps; let byPic = turns.get(pic); if (!byPic) turns.set(pic, (byPic = {})); let list = byPic[steps];
  if (!list) byPic[steps] = list = [];
  if (!list[k]) { const s = Math.ceil(Math.hypot(pic.width, pic.height)) + 2, [c, x] = mk(s, s); x.translate(s / 2, s / 2); x.rotate(k / steps * Math.PI * 2); x.drawImage(pic, -pic.width / 2, -pic.height / 2); list[k] = c; }
  return list[k];
}

/* ---------- the 5 x 7 pixel font (whole strings kept once drawn). Capitals, digits and the marks in FS below.
   Missing (they draw as a space): & = * " ; @ $ and lower case (made capitals). Write AND, IS, X. ---------- */
const FS = { A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000', G: '01110 10001 10000 10111 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001', I: '01110 00100 00100 00100 00100 00100 01110', J: '00111 00010 00010 00010 00010 10010 01100', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111', M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 10001 11001 10101 10011 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001', S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100', W: '10001 10001 10001 10101 10101 10101 01010', X: '10001 10001 01010 00100 01010 10001 10001', Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00010 00100 01000 11111', 3: '11110 00001 00001 01110 00001 00001 11110', 4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110', 6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000', 8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100', ' ': '00000 00000 00000 00000 00000 00000 00000',
  '!': '00100 00100 00100 00100 00100 00000 00100', ':': '00000 01100 01100 00000 01100 01100 00000', '-': '00000 00000 00000 11111 00000 00000 00000', '.': '00000 00000 00000 00000 00000 01100 01100', '/': '00001 00001 00010 00100 01000 10000 10000', "'": '00100 00100 01000 00000 00000 00000 00000', '?': '01110 10001 00001 00010 00100 00000 00100', '+': '00000 00100 00100 11111 00100 00100 00000', '>': '01000 00100 00010 00001 00010 00100 01000', '<': '00010 00100 01000 10000 01000 00100 00010', '_': '00000 00000 00000 00000 00000 00000 11111', ',': '00000 00000 00000 00000 01100 00100 01000', '(': '00010 00100 01000 01000 01000 00100 00010', ')': '01000 00100 00010 00010 00010 00100 01000', '[': '01110 01000 01000 01000 01000 01000 01110', ']': '01110 00010 00010 00010 00010 00010 01110', '%': '11001 11010 00010 00100 01000 01011 10011', '#': '01010 11111 01010 01010 01010 11111 01010' };
FS['&'] = '01100 10010 10100 01000 10101 10010 01101';
const FONT = {}; for (const k in FS) FONT[k] = FS[k].split(' ').map((v) => parseInt(v, 2));
// the 3 x 5 small font (4 px a letter), from Galaxy Ships: for TEXT SIZE: SMALL and for words that must fit a button
const FS3 = { A: '010 101 111 101 101', B: '110 101 110 101 110', C: '011 100 100 100 011', D: '110 101 101 101 110', E: '111 100 110 100 111', F: '111 100 110 100 100', G: '011 100 101 101 011', H: '101 101 111 101 101', I: '111 010 010 010 111', J: '001 001 001 101 010', K: '101 101 110 101 101', L: '100 100 100 100 111', M: '101 111 111 101 101', N: '110 101 101 101 101', O: '010 101 101 101 010', P: '110 101 110 100 100', Q: '010 101 101 110 011', R: '110 101 110 101 101', S: '011 100 010 001 110', T: '111 010 010 010 010', U: '101 101 101 101 111', V: '101 101 101 101 010', W: '101 101 111 111 101', X: '101 101 010 101 101', Y: '101 101 010 010 010', Z: '111 001 010 100 111', '0': '111 101 101 101 111', '1': '010 110 010 010 111', '2': '110 001 010 100 111', '3': '110 001 010 001 110', '4': '101 101 111 001 001', '5': '111 100 110 001 110', '6': '011 100 111 101 111', '7': '111 001 010 010 010', '8': '111 101 111 101 111', '9': '111 101 111 001 110', ' ': '000 000 000 000 000', '!': '010 010 010 000 010', ':': '000 010 000 010 000', '-': '000 000 111 000 000', '.': '000 000 000 000 010', '/': '001 001 010 100 100', '?': '110 001 010 000 010', '+': '000 010 111 010 000', '>': '100 010 001 010 100', '<': '001 010 100 010 001', '_': '000 000 000 000 111', ',': '000 000 000 010 100', '(': '010 100 100 100 010', ')': '010 001 001 001 010', '[': '110 100 100 100 110', ']': '011 001 001 001 011', '%': '101 001 010 100 101', 'x': '000 101 010 101 000', '#': '101 111 101 111 101' };
FS3["'"] = '010 010 000 000 000'; FS3['&'] = '010 101 010 101 011';
const FONT3 = {}; for (const k in FS3) FONT3[k] = FS3[k].split(' ').map((v) => parseInt(v, 2));
const tcache = new Map();
// a string as a picture: s = pixel size, sh = a 1 px shadow colour (or null)
function textPic(str, col, s, sh, sm) { // sm: the small font (size 1 only)
  str = String(str).toUpperCase(); s = s || 1; sm = !!sm && s === 1; const key = str + '|' + col + '|' + s + '|' + (sh || '') + (sm ? '|s' : ''); let c = tcache.get(key); if (c) return c;
  if (sm) { let g; [c, g] = mk(Math.max(1, str.length * 4), 8);
    const draw = (ox, oy, colr) => { let x = ox; g.fillStyle = colr; for (const ch of str) { const gl = FONT3[ch] || FONT3[' ']; for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) if (gl && gl[r] >> (2 - k) & 1) g.fillRect(x + k, oy + 1 + r, 1, 1); x += 4; } };
    if (sh) draw(1, 1, sh); draw(0, 0, col); if (tcache.size > 600) tcache.clear(); tcache.set(key, c); return c; }
  const w = Math.max(1, str.length * 6 * s - s + 1), h = 7 * s + 1; let g; [c, g] = mk(w, h);
  const draw = (ox, oy, colr) => { let x = ox; g.fillStyle = colr; for (const ch of str) { const gl = FONT[ch] || FONT[' ']; for (let r = 0; r < 7; r++) for (let k = 0; k < 5; k++) if (gl[r] >> (4 - k) & 1) g.fillRect(x + k * s, oy + r * s, s, s); x += 6 * s; } };
  if (sh) draw(1, 1, sh); draw(0, 0, col);
  if (tcache.size > 600) tcache.clear(); tcache.set(key, c); return c;
}
const tw = (str, s, sm) => (sm && (s || 1) === 1 ? String(str).length * 4 - 1 : String(str).length * 6 * (s || 1) - (s || 1)); // width of a string in pixels
// draw text. o: { a: 'l' | 'c' | 'r', s: size, sh: shadow colour (null = none; default OL), sm: small font,
//   fit: the most px it may take (Galaxy Ships K11-B: too long goes to the small font, and if still too long is squeezed, so words never spill out of a button) }
function text(g, str, x, y, col, o) {
  o = o || {}; const s = o.s || 1, sh = o.sh === undefined ? OL : o.sh; let sm = !!o.sm, w = tw(str, s, sm);
  if (o.fit > 0 && w > o.fit && s === 1 && !sm) { sm = true; w = tw(str, 1, true); }
  const c = textPic(str, col, s, sh, sm), dw = o.fit > 0 && w > o.fit ? Math.max(1, Math.floor(o.fit)) : w, lx = Math.round(o.a === 'c' ? x - dw / 2 : o.a === 'r' ? x - dw : x);
  if (dw === w) g.drawImage(c, lx, Math.round(y)); else g.drawImage(c, 0, 0, c.width, c.height, lx, Math.round(y), Math.round(c.width * dw / w), c.height);
}
// big title text: a gradient (one colour a pixel row), an 8-way outline and a drop shadow. x is the middle.
function bigText(g, str, x, y, s, rows, sh) {
  const key = 'big|' + str + s + rows.join(); let c = tcache.get(key);
  if (!c) { let gg; const w = tw(str, s) + 4, h = 7 * s + 4 + s; [c, gg] = mk(w, h); const up = String(str).toUpperCase();
    const draw = (ox, oy, colFn) => { let cx = ox; for (const ch of up) { const gl = FONT[ch] || FONT[' ']; for (let r = 0; r < 7; r++) for (let k = 0; k < 5; k++) if (gl[r] >> (4 - k) & 1) { gg.fillStyle = colFn(r); gg.fillRect(cx + k * s, oy + r * s, s, s); } cx += 6 * s; } };
    draw(2, 2 + s, () => sh); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) draw(2 + dx, 2 + dy, () => OL); draw(2, 2, (r) => rows[r]);
    tcache.set(key, c); }
  g.drawImage(c, Math.round(x - c.width / 2), Math.round(y));
}

/* ---------- UI pieces ---------- */
// a panel: 1 px edge (gold when hot), dark see-through inside
// THEME: a game's own panel colours (originality.md: its own accent). Change the values, not panel().
const THEME = { edge: '#5a6a9a', fill: 'rgba(8,10,28,0.9)', hot: GOLD };
function panel(g, x, y, w, h, hot) { R(g, x, y, w, h, hot ? THEME.hot : THEME.edge); R(g, x + 1, y + 1, w - 2, h - 2, THEME.fill); }
// a button { x, y, w, h, label, main, off }. main = the gold one (one a screen: the thing you most likely want)
function drawBtn(g, q, hot) {
  if (q.off) { panel(g, q.x, q.y, q.w, q.h, false); text(g, q.label, q.x + q.w / 2, q.y + 3, '#4a5272', { a: 'c', sh: null, fit: q.w - 4 }); return; }
  if (q.main) { R(g, q.x - 1, q.y - 1, q.w + 2, q.h + 2, OL); R(g, q.x, q.y, q.w, q.h, hot ? '#fff0a0' : GOLD); R(g, q.x, q.y + q.h - 2, q.w, 2, '#c89a1a'); text(g, q.label, q.x + q.w / 2, q.y + 5, '#2a1a08', { a: 'c', sh: null, fit: q.w - 4 }); return; }
  panel(g, q.x, q.y, q.w, q.h, hot); text(g, q.label, q.x + q.w / 2, q.y + 3, hot ? '#ffffff' : '#c8d0f0', { a: 'c', fit: q.w - 4 });
}

/* ---------- the starfield (two layers that scroll at different speeds) ---------- */
let farSky = null, nearSky = null;
function starsPic() { // (not called stars: a game function of that name would replace it)
  if (farSky) return;
  const r = rng(77); let g;
  [farSky, g] = mk(512, 512);
  g.fillStyle = '#05060f'; g.fillRect(0, 0, 512, 512);
  for (const [cx, cy, rx, ry, col] of [[130, 150, 170, 120, '#1c0e3a'], [390, 380, 160, 130, '#0a2434'], [140, 150, 90, 60, '#2c1456'], [380, 390, 80, 70, '#12384a'], [420, 90, 90, 70, '#1a1236']])
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { g.fillStyle = col; for (let y = Math.floor(cy + oy - ry); y <= cy + oy + ry; y++) for (let x = Math.floor(cx + ox - rx); x <= cx + ox + rx; x++) { const d = ((x - cx - ox) / rx) ** 2 + ((y - cy - oy) / ry) ** 2; if (d < 1 && bay(x, y) < (1 - d) * 1.4) g.fillRect(x, y, 1, 1); } }
  for (let i = 0; i < 520; i++) P(g, r() * 512, r() * 512, r() < 0.25 ? '#8a92c8' : '#3a3f6a');
  [nearSky, g] = mk(512, 512);
  for (let i = 0; i < 90; i++) { const x = Math.floor(r() * 512), y = Math.floor(r() * 512); P(g, x, y, '#ffffff'); if (r() < 0.2) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) P(g, x + a, y + b, '#8a92d0'); }
}
// fill the view (w x h) with stars seen from camera (cx, cy)
function space(g, cx, cy, w, h) {
  starsPic();
  for (const [img, k] of [[farSky, 0.3], [nearSky, 0.65]]) {
    const ox = ((-cx * k) % 512 + 512) % 512 - 512, oy = ((-cy * k) % 512 + 512) % 512 - 512;
    for (let x = ox; x < w; x += 512) for (let y = oy; y < h; y += 512) g.drawImage(img, Math.round(x), Math.round(y));
  }
}

/* ---------- any other backdrop: two dithered layers that scroll (a meadow, sea, sand, cave...) ----------
   o: { base, blobs: [colours of soft patches], specks: [colours of far bits], dots: [colours of near bits], seed, k: [far, near] speeds }
   ground(b, camX, camY, 320, 180, { base: '#16301a', blobs: ['#1f4a24', '#0f2412'], specks: ['#2c6a30'], dots: ['#ffe03a', '#ff8ad8'] }) */
const grounds = new Map();
function ground(g, cx, cy, w, h, o) {
  const key = JSON.stringify(o); let L = grounds.get(key);
  if (!L) {
    const r = rng(o.seed || 77); let far, near, x;
    [far, x] = mk(512, 512); x.fillStyle = o.base; x.fillRect(0, 0, 512, 512);
    (o.blobs || []).forEach((col, n) => { for (let k = 0; k < 3; k++) { const bx = r() * 512, by = r() * 512, rx = 60 + r() * 110, ry = 50 + r() * 90; x.fillStyle = col;
      for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) for (let y = Math.floor(by + oy - ry); y <= by + oy + ry; y++) for (let xx = Math.floor(bx + ox - rx); xx <= bx + ox + rx; xx++) { const d = ((xx - bx - ox) / rx) ** 2 + ((y - by - oy) / ry) ** 2; if (d < 1 && xx >= 0 && y >= 0 && xx < 512 && y < 512 && bay(xx, y) < (1 - d) * 1.4) x.fillRect(xx, y, 1, 1); } } });
    for (let i = 0; i < 520 && o.specks && o.specks.length; i++) P(x, r() * 512, r() * 512, o.specks[i % o.specks.length]);
    [near, x] = mk(512, 512);
    for (let i = 0; i < 90 && o.dots && o.dots.length; i++) P(x, r() * 512, r() * 512, o.dots[i % o.dots.length]);
    grounds.set(key, (L = [far, near]));
  }
  const K = o.k || [0.3, 0.65]; // how fast each layer follows the camera. Under a world with a camera use k: [1, 1] (the ground stays put under things)
  for (const [img, k] of [[L[0], K[0]], [L[1], K[1]]]) {
    const ox = ((-cx * k) % 512 + 512) % 512 - 512, oy = ((-cy * k) % 512 + 512) % 512 - 512;
    for (let xx = ox; xx < w; xx += 512) for (let y = oy; y < h; y += 512) g.drawImage(img, Math.round(xx), Math.round(y));
  }
}

/* ---------- more sprite and title tools ---------- */
// a picture mirrored left-right (side-view things: bees, fish, birds; turned() would put them upside down)
const flips = new Map();
function flip(pic) { let c = flips.get(pic); if (c) return c; let x; [c, x] = mk(pic.width, pic.height); x.translate(pic.width, 0); x.scale(-1, 1); x.drawImage(pic, 0, 0); flips.set(pic, c); return c; }
// title gradients for other themes (7 rows, top to bottom) and their drop shadows: bigText(b, NAME, 160, 16, 3, RAMPS.honey, RAMPS.honeySh)
const RAMPS = {
  sky: TITLE_ROWS, skySh: TITLE_SHADOW,
  honey: ['#ffffff', '#fff4b0', '#ffe03a', '#ffc04a', '#e89a1a', '#b86a10', '#7a4208'], honeySh: '#3a1a08',
  leaf: ['#ffffff', '#d8ffd0', '#a0f090', '#5ad060', '#30a040', '#1a7a2a', '#0f4a1a'], leafSh: '#0a2a14',
  ember: ['#ffffff', '#ffe0c0', '#ffb07a', '#ff7a4a', '#e04a2a', '#a82a1a', '#6a120e'], emberSh: '#2a0808',
  rose: ['#ffffff', '#ffe0f0', '#ffb0d8', '#ff7ac0', '#e04aa0', '#a82a7a', '#6a124a'], roseSh: '#2a0a24',
  sea: ['#ffffff', '#d0fff8', '#90f0e8', '#4ad8d0', '#20a8b0', '#147a8a', '#0a4a5a'], seaSh: '#06202a',
};

/* ---------- .io HUD pieces (sizes from Galaxy Ships) ---------- */
// a bar: f is 0..1. XP and health bars are 5-8 px high
function bar(g, x, y, w, h, f, col, back) { R(g, x, y, w, h, OL); R(g, x + 1, y + 1, w - 2, h - 2, back || '#2a3050'); R(g, x + 1, y + 1, Math.round((w - 2) * Math.max(0, Math.min(1, f))), h - 2, col); }
// stat pips: 2 px wide with a 1 px gap (3 px a pip), 5 px high, n of max lit. Drawn from y + 1, so pass the same y as the text row
function pips(g, x, y, n, max, col) { for (let k = 0; k < max; k++) R(g, x + k * 3, y + 1, 2, 5, k < n ? col : '#2a3050'); }
// the scoreboard (top right, 92-126 px wide; a row is 8 px). rows: [{ name, score, col, you }]
function board(g, x, y, w, title, rows) {
  const h = 13 + rows.length * 8; panel(g, x, y, w, h); text(g, title, x + w / 2, y + 3, GOLD, { a: 'c' });
  rows.forEach((q, i) => { const yy = y + 12 + i * 8; if (q.you) R(g, x + 2, yy - 1, w - 4, 8, '#2a3a6a'); text(g, (i + 1) + ' ' + q.name, x + 4, yy, q.col || '#ffffff', { sh: null }); text(g, String(q.score), x + w - 4, yy, q.you ? GOLD : '#c8d0f0', { a: 'r', sh: null }); });
  return h;
}
// the minimap (a bottom corner; 46 px wide, 70 for BIG). world: { w, h }. dots: [{ x, y, col, you }] in world units
function minimap(g, x, y, w, world, dots) {
  const h = Math.round(w * world.h / world.w); panel(g, x, y, w, h);
  for (const d of dots) { const px = x + 1 + d.x / world.w * (w - 2), py = y + 1 + d.y / world.h * (h - 2); if (d.you) { R(g, px - 1, py - 1, 3, 3, '#ffffff'); P(g, px, py, d.col || GOLD); } else P(g, px, py, d.col || '#c8d0f0'); }
  return h;
}

/* ---------- sound made in code (no files) ---------- */
const SOUND = { sound: true, music: true }; // the game sets these from its settings
let audioCtx = null;
// tone(freq, seconds, 'triangle' | 'square' | 'sawtooth' | 'sine', volume, { delay, slide, music })
function tone(f, d, type, v, o) {
  o = o || {}; if (!(o.music ? SOUND.music : SOUND.sound)) return;
  try {
    const a = audioCtx || (audioCtx = new (window.AudioContext || window.webkitAudioContext)()), t0 = a.currentTime + (o.delay || 0), os = a.createOscillator(), gn = a.createGain();
    os.type = type || 'triangle'; os.frequency.setValueAtTime(f, t0); if (o.slide) os.frequency.linearRampToValueAtTime(Math.max(20, f + o.slide), t0 + d);
    gn.gain.setValueAtTime(v || 0.05, t0); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    os.connect(gn).connect(a.destination); os.start(t0); os.stop(t0 + d + 0.02);
  } catch (e) { /* no sound: fine */ }
}
// noise(seconds, volume, { delay, f, q, music }): f is the filter pitch in Hz (default 1200), q how narrow (default 0.8);: a burst of noise through a filter, for steps, claps, rain, splashes, hits
function noise(d, v, o) {
  o = o || {}; if (!(o.music ? SOUND.music : SOUND.sound)) return;
  try {
    const a = audioCtx || (audioCtx = new (window.AudioContext || window.webkitAudioContext)()), t0 = a.currentTime + (o.delay || 0), n = Math.ceil(a.sampleRate * d), bf = a.createBuffer(1, n, a.sampleRate), ch = bf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource(), fl = a.createBiquadFilter(), gn = a.createGain(); src.buffer = bf;
    fl.type = 'bandpass'; fl.frequency.value = o.f || 1200; fl.Q.value = o.q || 0.8;
    gn.gain.setValueAtTime(v || 0.05, t0); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    src.connect(fl).connect(gn).connect(a.destination); src.start(t0); src.stop(t0 + d + 0.02);
  } catch (e) { /* no sound: fine */ }
}
// the Galaxy Ships sounds
const SFX = {
  click: () => tone(660, 0.05, 'square', 0.03),
  move: () => tone(520, 0.03, 'square', 0.02),
  coin: () => { tone(988, 0.06, 'square', 0.04); tone(1319, 0.18, 'square', 0.04, { delay: 0.06 }); },
  ding: () => { tone(1175, 0.07, 'triangle', 0.06); tone(1568, 0.14, 'triangle', 0.05, { delay: 0.05 }); },
  thud: () => tone(130, 0.14, 'square', 0.06, { slide: 60 }),
  zap: () => tone(1200, 0.14, 'sawtooth', 0.04, { slide: 240 }),
  buy: () => [659, 784, 1046].forEach((f, i) => tone(f, 0.12, 'square', 0.04, { delay: i * 0.08 })),
  no: () => tone(160, 0.1, 'square', 0.03),
  step: () => noise(0.04, 0.03, { f: 500 }),
  clap: () => noise(0.12, 0.09, { f: 1800, q: 0.6 }),
  splash: () => noise(0.25, 0.05, { f: 700, q: 0.5 }),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.18, 'triangle', 0.05, { delay: i * 0.14 })),
};
