// node tools/art-check.mjs m1-01  -> runs every draw() with a fake canvas: catches errors, checks 3 title + 3 menu + 3 play, times each one.
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), id = process.argv[2];
let ops = 0; const ctx = new Proxy({}, { get(t, k) { if (k in t) return t[k]; if (k === 'canvas') return { width: 320, height: 180 }; return (...a) => { ops++; return k === 'measureText' ? { width: 10 } : k === 'createLinearGradient' || k === 'createRadialGradient' ? { addColorStop() {} } : k === 'getImageData' ? { data: new Uint8ClampedArray(4) } : undefined; }; }, set(t, k, v) { t[k] = v; return true; } });
const canvas = () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get(t, k) { if (k in t) return t[k]; return (...a) => { ops++; return k === 'createLinearGradient' ? { addColorStop() {} } : k === 'getImageData' ? { data: new Uint8ClampedArray(4) } : undefined; }; }, set(t, k, v) { t[k] = v; return true; } }) });
const sb = { window: {}, document: { createElement: canvas }, Math, console, performance, ART: {} }; sb.window = sb; vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(dir, '../art/pixelkit.js'), 'utf8'), sb, { filename: 'pixelkit.js' });
vm.runInContext(fs.readFileSync(path.join(dir, '../art/' + id + '.js'), 'utf8'), sb, { filename: id + '.js' });
const A = sb.ART[id]; if (!A) { console.error('ART["' + id + '"] missing'); process.exit(1); }
const kinds = A.shots.map((s) => s.kind), want = { title: 3, menu: 3, play: 3 }; let bad = 0;
for (const k in want) if (kinds.filter((x) => x === k).length < want[k]) { console.error('need ' + want[k] + ' ' + k + ' shots'); bad = 1; }
A.shots.forEach((s, i) => { for (const t of [0, 1.37, 5.2]) { ops = 0; const t0 = performance.now(); try { s.draw(ctx, t); } catch (e) { console.error(i + ' ' + s.label + ' t=' + t + ': ' + e.stack.split('\n').slice(0, 3).join(' | ')); bad = 1; break; } const ms = performance.now() - t0; if (t === 1.37) console.log((i + 1) + '. [' + s.kind + '] ' + s.label + ' : ' + ms.toFixed(1) + ' ms, ' + ops + ' ops' + (ms > 25 ? '  <- SLOW, cache static layers' : '')); } });
process.exit(bad);
