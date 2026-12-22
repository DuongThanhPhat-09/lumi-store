import { THREE, at, blob, plate, face, group, ground, instances, lathe, loft, mat, mesh, mix, poly, print, put, rr, slab, sweep, tube, curve } from '../kit.js';
import { desktopScreen, tabletScreen } from '../screens.js';

const { PI } = Math;
const flat = [-PI / 2, 0, 0];
const up = (g) => g.rotateX(-PI / 2);

/* ---------- laptops ---------- */
function keyDeck(rows, unit, color, y, zStart, gap = 0.14, height = 0.09) {
  const by = {};
  rows.forEach((row, j) => { let x = 0; row.forEach((u) => { (by[u] ??= []).push([x + (u * unit) / 2, zStart + j * unit]); x += u * unit; }); });
  const W = rows[0].reduce((a, b) => a + b, 0) * unit;
  return Object.entries(by).map(([u, list]) => instances(up(slab(u * unit - gap, unit - gap, height, 0.16, 0.035, 4)), mat.plastic(color, 0.55), list.map(([x, z]) => at(x - W / 2, y, z))));
}
const LAPTOP_ROWS = [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5], [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75], [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25], [1, 1, 1, 1.25, 5.5, 1.25, 1, 1.25, 1.25]];
function laptop({ shell, keys, wall }, { w, d, t, r, app, brand = 'morrowe', thin = false }, angle = 1.92) {
  const M = mat.anodized(shell, 0.4), top = t + 0.18, u = (w * 0.87) / 14.5;
  const lid = group(
    mesh(slab(w, d, 0.42, r, 0.14), M, [0, d / 2, 0]),
    mesh(slab(w - 0.2, d - 0.2, 0.08, r - 0.08, 0.04), mat.glass('#08080a'), [0, d / 2, 0.2]),
    mesh(face(w - 0.95, d - (thin ? 1.3 : 1.0), 0.35), mat.screen(desktopScreen(wall, { app }), 0.95), [0, d / 2 + 0.06, 0.246]),
    put(print(brand, 5.2, 1.3, mix(shell, '#ffffff', 0.55), { weight: 700 }), [0, d / 2, -0.215], [0, PI, 0]),
  );
  return group(
    mesh(up(slab(w, d, t, r, thin ? 0.3 : 0.18)), M, [0, 0.18 + t / 2, 0]),
    [-1, 1].flatMap((a) => [-1, 1].map((b) => mesh(slab(4, 0.8, 0.18, 0.4, 0.05), mat.soft('#222'), [a * (w / 2 - 4), 0.09, b * (d / 2 - 1.8)], flat))),
    mesh(up(slab(u * 14.5 + 0.35, u * 5 + 0.35, 0.05, 0.35, 0.02)), mat.plastic(mix(shell, '#000', thin ? 0.12 : 0.55), 0.7), [0, top + 0.002, -d / 2 + 2.1 + u * 2.5]),
    keyDeck(LAPTOP_ROWS, u, keys, top + 0.05, -d / 2 + 2.1 + u / 2),
    mesh(up(slab(w * 0.4, d * 0.33, 0.03, 0.5, 0.012)), mat.anodized(mix(shell, '#000', 0.06), 0.34), [0, top + 0.003, d / 2 - d * 0.19]),
    mesh(lathe([[0, -w * 0.4], [0.3, -w * 0.4, 0.05], [0.3, w * 0.4, 0.05], [0, w * 0.4]]), mat.plastic(mix(shell, '#000', 0.6)), [0, top - 0.02, -d / 2 + 0.25], [0, 0, PI / 2]),
    [-1, 1].map((s) => mesh(slab(0.3, 0.9, 0.05, 0.14, 0.02), mat.glass('#111'), [s * (w / 2), 0.18 + t / 2, -d / 2 + 4], [0, PI / 2, PI / 2])),
    put(lid, [0, top + 0.12, -d / 2 + 0.25], [-(angle - PI / 2), 0, 0]),
  );
}

/* ---------- tablet ---------- */
function tablet({ shell, frame }, pose) {
  const body = () => group(
    mesh(slab(17.6, 24.8, 0.56, 1.5, 0.12), mat.anodized(shell, 0.4)),
    mesh(slab(17.45, 24.65, 0.08, 1.42, 0.04), mat.glass('#08080a'), [0, 0, 0.26]),
    mesh(face(16.1, 23.3, 0.7), mat.screen(tabletScreen(), 0.9), [0, 0, 0.306]),
    put(group(print('morrowe', 4, 1, mix(shell, '#000', 0.35), { weight: 700 }), put(mesh(slab(1.7, 1.7, 0.2, 0.84, 0.07), mat.glass('#0b0b0d')), [6.9, 10.5, 0.05])), [0, 0, -0.29], [0, PI, 0]),
  );
  const pencil = () => group(mesh(lathe([[0, 0], [0.12, 0.05, 0.05], [0.42, 1.8, 0.2], [0.42, 15.6, 0.2], [0, 15.6]]), mat.plastic('#f2f1ee', 0.35)), mesh(lathe([[0.425, 13.4], [0.43, 13.4], [0.43, 13.7], [0.425, 13.7]]), mat.metal(frame, 0.25)));
  if (pose === 1) return group(put(body(), [0, 0.3, 0], flat), put(pencil(), [11.6, 0.72, -7.8], [PI / 2, 0, 0.12]));
  if (pose === 2) return ground(put(body(), [0, 0, 0], [0, PI, 0]));
  return group(ground(put(body(), [0, 0, 0], [-0.2, 0.32, 0])), put(pencil(), [5.6, 0.43, 9.4], [PI / 2, 0, 1.25]));
}

/* ---------- monitor, desktop ---------- */
function monitor({ shell }) {
  const M = mat.anodized(shell, 0.38), w = 61, h = 35.5, cy = 31;
  return group(
    mesh(slab(w, h, 1.5, 0.8, 0.4), M, [0, cy, 0]),
    mesh(slab(w - 0.3, h - 0.3, 0.12, 0.65, 0.05), mat.glass('#08080a'), [0, cy, 0.74]),
    mesh(face(w - 1.7, h - 1.7, 0.25), mat.screen(desktopScreen('dawn', { w: 2000, h: 1160 }), 0.95), [0, cy, 0.812]),
    mesh(slab(20, 16, 2.4, 2, 1), M, [0, cy, -1.4]),
    mesh(lathe([[0, 0], [2.1, 0, 0.1], [2.1, 30, 0.2], [0, 30]]), M, [0, 0.8, -4.6]),
    mesh(up(slab(24, 20, 0.9, 3.4, 0.25)), M, [0, 0.45, -2.4]),
    put(print('morrowe', 9, 2.2, mix(shell, '#000', 0.4), { weight: 700 }), [0, cy, -2.62], [0, PI, 0]),
    [0, 1, 2, 3].map((i) => mesh(slab(1.1, 0.5, 0.05, 0.2, 0.02), mat.glass('#111'), [-6 + i * 1.8, cy - 6, -2.6])),
  );
}
function desktop({ shell }) {
  const M = mat.anodized(shell, 0.38), o = rr(18.4, 18.4, 4.4, 20), dark = mat.plastic('#0f0f11', 0.8);
  const fins = Array.from({ length: 13 }, (_, i) => mesh(up(loft(rr(17.7, 17.7, 4.1, 20), poly([[0, 0], [0.42, 0, 0.1], [0.42, 0.24, 0.1], [0, 0.24]]))), M, [0, 0.9 + i * 0.44, 0]));
  return group(
    mesh(up(loft(rr(17, 17, 3.8, 20), poly([[0, 0], [0, 8]]))), dark), fins,
    mesh(up(loft(o, poly([[0, 6.6], [0.3, 6.6, 0.12], [0.3, 11.2, 0.55], [0, 11.2]]))), M),
    [-3.4, -1.7].map((x) => mesh(slab(0.95, 0.36, 0.06, 0.17, 0.02), mat.glass('#0c0c0e'), [x, 8.7, 9.5])),
    mesh(slab(1.4, 0.5, 0.06, 0.06, 0.02), mat.glass('#0c0c0e'), [0.5, 8.7, 9.5]),
    mesh(lathe([[0, 0], [0.13, 0], [0.13, 0.04], [0, 0.04]]), mat.glow('#fff', 1), [6.6, 8.7, 9.48], [PI / 2, 0, 0]),
    put(print('morrowe', 6, 1.5, mix(shell, '#000', 0.35), { weight: 700 }), [0, 11.212, 0], flat),
  );
}

/* ---------- keyboard, mouse ---------- */
const KB = [
  [[1, 'a'], [1], [1], [1], [1], [1, 'm'], [1, 'm'], [1, 'm'], [1, 'm'], [1], [1], [1], [1], [1, 'm'], [0], [0]],
  [[1], [1], [1], [1], [1], [1], [1], [1], [1], [1], [1], [1], [1], [2, 'm'], [1, 'm']],
  [[1.5, 'm'], [1], [1], [1], [1], [1], [1], [1], [1], [1], [1], [1], [1], [1.5, 'm'], [1, 'm']],
  [[1.75, 'm'], [1], [1], [1], [1], [1], [1], [1], [1], [1], [1], [1], [2.25, 'a'], [1, 'm']],
  [[2.25, 'm'], [1], [1], [1], [1], [1], [1], [1], [1], [1], [1], [1.75, 'm'], [1, 'm'], [1, 'm']],
  [[1.25, 'm'], [1.25, 'm'], [1.25, 'm'], [6.25], [1, 'm'], [1, 'm'], [1, 'm'], [1, 'm'], [1, 'm'], [1, 'm']],
];
function keyboard({ shell, caps, mod, accent }) {
  const U = 1.905, W = 16 * U, D = 6 * U + 0.35, colors = { undefined: caps, m: mod, a: accent }, buckets = {};
  KB.forEach((row, j) => { let x = 0; row.forEach(([u, k]) => { if (!u) return; (buckets[`${u}|${k}`] ??= []).push([x + (u * U) / 2, j * U + (j ? 0.35 : 0) + U / 2, j]); x += u * U; }); });
  const cap = (u) => up(loft(rr(u * U - 0.75, U - 0.75, 0.12, 6), poly([[0.28, 0], [0.28, 0.12], [0.02, 0.92, 0.14], [-0.25, 0.86]], false, 6)));
  const keys = Object.entries(buckets).map(([k, list]) => { const [u, m] = k.split('|'); return instances(cap(+u), mat.plastic(colors[m], 0.5), list.map(([x, z, j]) => at(x - W / 2, 1.02 + (j - 3) * -0.02, z - D / 2, 0.03 - (3 - j) * 0.012))); });
  return put(group(
    mesh(up(slab(W + 1.6, D + 1.6, 2.0, 0.9, 0.3)), mat.anodized(shell, 0.4), [0, 0.6, 0]),
    mesh(up(slab(W + 0.25, D + 0.25, 0.1, 0.35, 0.03)), mat.plastic('#17171a', 0.8), [0, 1.57, 0]),
    put(keys, [0, 0.55, 0]),
    mesh(lathe([[0, 0], [1.0, 0], [1.0, 1.25, 0.12], [0, 1.25]]), mat.metal(accent, 0.3), [W / 2 - U * 1.0, 1.6, -D / 2 + U / 2]),
    mesh(tube([[0, 0.9, -D / 2 - 0.6], [0, 0.6, -D / 2 - 3], [2.5, 0.35, -D / 2 - 5]], 0.22, 60), mat.braid(shell, 0.2)),
  ), [0, 0.6, 0], [0.06, 0, 0]);
}
function mouse({ shell, accent, wheel }, pose) {
  const N = 110, M = 44, pos = [], idx = [], uv = [];
  const foot = (a) => { const s = Math.sin(a), c = Math.cos(a); return [3.15 * Math.sign(c) * Math.abs(c) ** 0.86 * (1 - 0.07 * Math.cos(2 * a) - 0.06 * s), 5.6 * Math.sign(s) * Math.abs(s) ** 0.92]; };
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const t = (j / M) * (PI / 2), k = Math.sin(t) ** 0.8, [x, z] = foot((i / N) * 2 * PI);
    const zz = z * k, hump = 3.7 - 0.028 * (zz - 1.1) ** 2 - 0.05 * Math.max(0, -zz) ** 1.25;
    pos.push(x * k, 0.45 + Math.max(0.2, hump - 0.45) * Math.cos(t) ** 0.62, zz); uv.push(x * k, zz);
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const q = j * (N + 1) + i; idx.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const top = (z) => 3.7 - 0.028 * (z - 1.1) ** 2 - 0.05 * Math.max(0, -z) ** 1.25;
  const skin = mat.soft(shell); skin.side = THREE.DoubleSide;
  const seam = Array.from({ length: 30 }, (_, i) => { const z = -0.9 - i * 0.142; const t = Math.asin(Math.min(1, (Math.abs(z) / 5.6) ** 1.25)); return [0, 0.45 + (top(z) - 0.45) * Math.cos(t) ** 0.62 - 0.005, z]; });
  return put(group(
    mesh(g, skin),
    mesh(up(plate(blob(Array.from({ length: 40 }, (_, i) => { const [x, y] = foot((i / 40) * 2 * PI); return [x * 0.965, -y * 0.97]; }).reverse()), 0.6, 0.12)), mat.metal(mix(accent, '#000', 0.25), 0.35), [0, 0.3, 0]),
    mesh(tube(seam, 0.03, 60), mat.plastic('#0b0b0c')),
    mesh(lathe([[0, -0.36], [0.78, -0.36, 0.14], [0.78, 0.36, 0.14], [0, 0.36]]), mat.metal(wheel, 0.35), [0, 2.72, -3.0], [0, 0, PI / 2]),
    mesh(slab(0.9, 0.16, 0.1, 0.07, 0.03), mat.metal(accent, 0.3), [0, 3.68, 0.3], [-PI / 2, 0, 0]),
  ), [0, 0, 0], [0, pose === 1 ? PI : 0, 0]);
}

const book = (size) => (f, pose) => laptop(f, size, pose === 2 ? 1.75 : 1.94);
export default {
  'morrowe-book-14': { colors: { graphite: { shell: '#5b5c61', keys: '#1c1c1f', wall: 'dawn' }, silver: { shell: '#cfd0d2', keys: '#1f1f22', wall: 'ink' } }, build: book({ w: 31.2, d: 21.8, t: 1.05, r: 1.1, app: true }), views: [{ az: 28, el: 22, fill: 0.86 }, { az: 200, el: 20, fill: 0.84, flip: true }, { az: -16, el: 52, fill: 0.92 }] },
  'morrowe-air-13': { colors: { sand: { shell: '#d6c6ab', keys: '#efe8db', wall: 'dune' }, sky: { shell: '#a9bfd3', keys: '#e8eef3', wall: 'mist' }, silver: { shell: '#cfd0d2', keys: '#f1f1f0', wall: 'rose' } }, build: book({ w: 29.4, d: 20.6, t: 0.72, r: 1.6, thin: true }), views: [{ az: -30, el: 20, fill: 0.86 }, { az: 158, el: 22, fill: 0.84, flip: true }, { az: 14, el: 54, fill: 0.92 }] },
  'morrowe-slate-11': { colors: { silver: { shell: '#cfd0d2', frame: '#c4c5c8' }, graphite: { shell: '#5b5c61', frame: '#8b8c90' } }, build: tablet, views: [{ az: 0, el: 14, fill: 0.82 }, { az: 24, el: 42, pose: 1, fill: 0.86 }, { az: -28, el: 10, pose: 2, fill: 0.8 }] },
  'morrowe-view-27': { colors: { silver: { shell: '#d2d3d5' } }, build: monitor, views: [{ az: 22, el: 8, fill: 0.86 }, { az: 206, el: 12, fill: 0.84, flip: true }, { az: 0, el: 3, fill: 0.88 }] },
  'morrowe-core-desktop': { colors: { silver: { shell: '#cfd0d2' }, graphite: { shell: '#56575c' } }, build: desktop, views: [{ az: 32, el: 24, fill: 0.72 }, { az: 0, el: 8, fill: 0.74 }, { az: -40, el: 52, fill: 0.76 }] },
  'plainwork-keys-75': { colors: { cloud: { shell: '#dcdad4', caps: '#f3f1ec', mod: '#c9c5bb', accent: '#c65f3f' }, graphite: { shell: '#4a4b50', caps: '#37383d', mod: '#26272a', accent: '#6d66f0' } }, build: keyboard, views: [{ az: 26, el: 34, fill: 0.9 }, { az: -52, el: 22, fill: 0.88 }, { az: 0, el: 74, fill: 0.92 }] },
  'plainwork-glide-mouse': { colors: { cloud: { shell: '#eceae5', accent: '#c9a77c', wheel: '#c9a77c' }, black: { shell: '#28282b', accent: '#9a9ba0', wheel: '#9a9ba0' }, sage: { shell: '#97a48d', accent: '#d2c7a9', wheel: '#d2c7a9' } }, build: mouse, views: [{ az: 145, el: 26, fill: 0.68 }, { az: 90, el: 8, fill: 0.72 }, { az: 180, el: 68, fill: 0.72 }] },
};
