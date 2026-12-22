import { THREE, arc, circle, face, group, ground, lathe, loft, mat, mesh, mix, poly, print, put, rr, slab, sweep, tex, texture, tube, canvas } from '../kit.js';
import { recordLabel } from '../screens.js';

const { PI } = Math;
const axisX = (side) => [0, 0, side > 0 ? -PI / 2 : PI / 2];
const flat = [-PI / 2, 0, 0];

/* ---------- over-ear headphones ---------- */
function overEar({ shell, accent, pad }) {
  const S = mat.soft(shell), M = mat.anodized(accent, 0.3), L = mat.leather(pad), dark = mat.fabric('#1b1b1d', 0.2);
  const cup = (side) => {
    const c = group(
      mesh(lathe([[0, 0], [3.8, 0, 0.5], [3.95, 1.6, 0.9], [2.9, 2.35, 0.25], [2.75, 2.2, 0.1], [0, 2.2]]), S),
      mesh(lathe([[3.6, 0.42], [3.98, 0.42, 0.05], [4.0, 0.62, 0.05], [3.6, 0.62]]), M),
      mesh(lathe([[0, 2.2], [2.5, 2.2], [2.5, 2.42, 0.08], [2.1, 2.36, 0.4], [0, 2.3]]), M),
      mesh(lathe([[2.0, 0], [1.9, -1.9, 0.8], [3.85, -1.9, 0.9], [3.85, 0, 0.3], [3.4, 0]]), L),
      mesh(lathe([[0, -0.5], [2.1, -0.5]]), dark),
      mesh(lathe([[0, 0], [0.16, 0], [0.16, 0.05, 0.02], [0, 0.05]]), mat.glass(), [-1.2, 2.33, 0]),
    );
    const turned = put(c, [0, 0, 0], axisX(side));
    turned.scale.set(1, 1.13, 1);
    const fork = arc(4.18, 4.72, -4, 184, 70, (z, y) => [0, y, z]);
    return put(group(
      turned,
      mesh(sweep(fork, rr(0.34, 0.8, 0.14, 6), [1, 0, 0]), M, [side * 0.95, 0, 0]),
      [1, -1].map((z) => mesh(lathe([[0, 0], [0.42, 0, 0.05], [0.42, 0.5, 0.12], [0, 0.5]]), M, [side * 0.95, 0, z * 3.8], [z > 0 ? PI / 2 : -PI / 2, 0, 0])),
    ), [side * 6.35, 0, 0], [0, side * -0.1, side * 0.05]);
  };
  return group(
    cup(1), cup(-1),
    [1, -1].map((s) => group(
      mesh(slab(0.26, 4.4, 0.9, 0.1, 0.08), M, [s * 7.42, 6.6, 0], [0, 0, s * 0.03]),
      mesh(slab(0.75, 2.4, 2.1, 0.3, 0.18), S, [s * 7.42, 8.6, 0], [0, 0, s * 0.04]),
    )),
    mesh(sweep(arc(7.4, 8.2, 4, 176, 120, (x, y) => [x, y + 9, 0]), rr(0.42, 2.3, 0.2, 8)), S),
    mesh(sweep(arc(6.95, 7.75, 24, 156, 100, (x, y) => [x, y + 8.95, 0]), rr(0.95, 2.75, 0.46, 10)), L),
  );
}

/* ---------- on-ear headphones ---------- */
function onEar({ shell, accent, pad }) {
  const S = mat.plastic(shell, 0.42), M = mat.metal(accent, 0.25), F = mat.fabric(pad, 0.16);
  const cup = (s) => group(
    put(group(
      mesh(lathe([[0, 0], [2.9, 0, 0.3], [2.9, 1.0, 0.45], [0, 1.15]]), S),
      mesh(lathe([[1.5, 1.1], [1.5, 1.2, 0.04], [1.35, 1.2, 0.04], [1.35, 1.1]]), M),
      mesh(lathe([[0, -1.5], [2.0, -1.5, 0.5], [3.0, -1.5, 0.75], [3.0, 0, 0.6], [2.4, 0]]), F),
    ), [0, 0, 0], axisX(s)),
    mesh(slab(0.7, 1.7, 1.2, 0.3, 0.2), S, [s * 0.75, 2.9, 0]),
  );
  return group(
    put(cup(1), [6.3, 0, 0], [0, -0.12, 0.05]), put(cup(-1), [-6.3, 0, 0], [0, 0.12, -0.05]),
    [0.32, -0.32].map((z) => mesh(tube([[6.95, 2.4, z], [7.25, 5.5, z], ...arc(7.25, 7.6, 10, 170, 18, (x, y) => [x, y + 6.6, z]), [-7.25, 5.5, z], [-6.95, 2.4, z]], 0.115, 260), M)),
    mesh(sweep(arc(6.95, 7.35, 38, 142, 90, (x, y) => [x, y + 6.6, 0]), rr(0.75, 2.1, 0.37, 10)), S),
  );
}

/* ---------- earbuds ---------- */
function bud(shell, accent, stem) {
  const S = mat.gloss(shell), tip = mat.soft(mix(shell, '#8c8c8c', 0.35));
  return group(
    mesh(new THREE.SphereGeometry(1, 64, 48), S, [0, 0, 0], [0, 0, 0], [0.92, 0.98, 0.78]),
    put(group(
      mesh(lathe([[0.5, 0], [0.42, 0.75, 0.1], [0.3, 0.75]]), S),
      mesh(lathe([[0.42, 0.5], [0.66, 0.55, 0.1], [0.52, 1.15, 0.24], [0.22, 1.2, 0.05], [0.2, 0.8]]), tip),
    ), [0.15, 0.1, -0.35], [-PI / 2 + 0.25, 0, -0.35]),
    stem
      ? mesh(slab(0.62, 3.0, 0.62, 0.31, 0.16), S, [-0.12, -1.35, 0.42], [0.1, 0, 0])
      : mesh(lathe([[0, 0], [0.56, 0, 0.04], [0.56, 0.12, 0.05], [0, 0.14]]), mat.metal(accent, 0.28), [0, 0.02, 0.7], [PI / 2 - 0.05, 0, 0]),
    stem && mesh(lathe([[0, 0], [0.31, 0], [0.31, 0.16, 0.05], [0, 0.16]]), mat.metal(accent, 0.3), [-0.12, -2.8, 0.275], [PI + 0.1, 0, 0]),
  );
}
function budCase({ shell, accent }, { w, d, h, open = true }) {
  const S = mat.soft(shell), inner = mat.plastic(mix(shell, '#151517', 0.55), 0.6), o = rr(w - d, 0.001, 0.0005, 20);
  const r = d / 2;
  const base = mesh(loft(o, poly([[0, 0], [r, 0, r * 0.62], [r, h, 0.05], [r - 0.16, h, 0.05], [r - 0.2, h - 0.22, 0.1], [0, h - 0.22]], false, 14)), [S, inner][0], [0, 0, 0], flat);
  const lid = mesh(loft(o, poly([[0, 0.25], [r - 0.2, 0.25, 0.1], [r - 0.16, 0, 0.05], [r, 0, 0.05], [r, 1.7, r * 0.72], [0, 1.7]], false, 14), { capStart: 'down' }), S, [0, 0, 0], flat);
  const lidG = open ? put(group(put(lid, [0, 0, r - 0.1])), [0, h + 0.03, -r + 0.1], [-1.75, 0, 0]) : put(lid, [0, h + 0.03, 0]);
  return group(base, lidG, mesh(lathe([[0, 0], [0.1, 0], [0.1, 0.03], [0, 0.03]]), mat.glow('#ffffff', 0.9), [0, h * 0.62, r - 0.005], [PI / 2, 0, 0]),
    mesh(slab(1.4, 0.2, 0.1, 0.1, 0.04), mat.metal(accent, 0.3), [0, h - 0.02, -r + 0.02]));
}
const budsPro = (f, pose) => pose === 2
  ? group(put(bud(f.shell, f.accent), [-1.25, 1.1, 0], [0.15, 0.6, 0.15]), put(bud(f.shell, f.accent), [1.3, 1.0, 0.7], [-0.25, -2.3, 0.1]))
  : group(ground(group(budCase(f, { w: 6.4, d: 2.9, h: 2.7 }), put(bud(f.shell, f.accent), [-1.45, 2.85, 0], [-0.9, 0, 0]), put(bud(f.shell, f.accent), [1.45, 2.85, 0], [-0.9, 0, 0]))),
    pose === 0 && ground(put(bud(f.shell, f.accent), [0, 0, 0], [0.15, 0.5, 0.35]), [4.6, 0, 1.9]));
const budsAir = (f, pose) => pose === 2
  ? group(put(bud(f.shell, f.accent, true), [-1.4, 3, 0], [0, 0.75, 0.12]), put(bud(f.shell, f.accent, true), [1.5, 3, 0.4], [0, -2.5, -0.1]))
  : group(put(budCase(f, { w: 5.4, d: 2.5, h: 3.6, open: pose === 1 }), [0, 0, 0]),
    pose === 1 && [-1.15, 1.15].map((x) => put(bud(f.shell, f.accent, true), [x, 4.35, -0.42], [-0.1, 0, 0])),
    pose === 0 && [ground(put(bud(f.shell, f.accent, true), [0, 0, 0], [1.35, 0.4, 0.5]), [4.4, 0, 1.4], 0.5), ground(put(bud(f.shell, f.accent, true), [0, 0, 0], [1.35, 0.1, -0.9]), [3.3, 0, 3.6], -0.6)]);

/* ---------- speakers ---------- */
function field({ fabric, trim, accent }) {
  const T = mat.soft(trim), F = mat.fabric(fabric, 0.3), r = 4.1;
  return group(
    mesh(lathe([[0, 0], [r - 0.2, 0, 0.5], [r, 1.3, 0.1], [r - 0.12, 1.32]]), T),
    mesh(lathe([[r - 0.1, 1.2], [r - 0.1, 14.8]]), F),
    mesh(lathe([[r - 0.12, 14.7], [r, 14.72, 0.05], [r, 16.1, 0.55], [2.9, 16.1, 0.2], [2.7, 15.85, 0.15], [0, 15.85]]), T),
    mesh(slab(0.75, 0.11, 0.06, 0.05, 0.02), mat.plastic('#fff'), [-1.35, 15.88, 0], flat), mesh(slab(0.75, 0.11, 0.06, 0.05, 0.02), mat.plastic('#fff'), [1.35, 15.88, 0], flat), mesh(slab(0.11, 0.75, 0.06, 0.05, 0.02), mat.plastic('#fff'), [1.35, 15.88, 0], flat),
    mesh(lathe([[0.42, 0], [0.42, 0.05], [0.33, 0.05], [0.33, 0]]), mat.plastic('#fff'), [0, 15.86, 0]),
    mesh(sweep(arc(2.95, 3.1, 0, 180, 70, (x, y) => [x, y + 15.9, 0]), rr(0.3, 1.25, 0.13, 6)), mat.fabric(accent, 0.12), [0, 0, 0], [0, 0.35, 0]),
    [1, -1].map((s) => mesh(slab(0.5, 0.7, 1.7, 0.2, 0.1), T, [s * 2.95 * Math.cos(0.35), 16.1, s * -2.95 * Math.sin(0.35)], [0, 0.35, 0])),
    put(print('halvorn', 3.4, 0.8, mix(trim, '#ffffff', 0.75), { weight: 700 }), [0, 0.68, r - 0.02]),
    mesh(slab(0.9, 0.42, 0.06, 0.1, 0.02), mat.metal('#d9d9d9', 0.35), [0, 2.4, r - 0.06]),
  );
}
function monolith({ fabric, wood, metal }) {
  const o = (k) => rr(17 * k, 12 * k, 5.6 * k, 24), M = mat.anodized(metal, 0.35);
  const y = (g) => g.rotateX(-PI / 2);
  return group(
    mesh(y(loft(o(0.9), poly([[0, 0], [0, 0.8]]))), mat.plastic('#141416')),
    mesh(y(loft(rr(15.8, 10.8, 5, 24), poly([[0, 0.7], [0.6, 0.7, 0.3], [0.6, 6, 0.1], [0, 6]]))), mat.wood(wood)),
    mesh(y(loft(rr(15.8, 10.8, 5, 24), poly([[0.4, 5.9], [0.4, 29.6]]))), mat.fabric(fabric, 0.36)),
    mesh(y(loft(rr(15.8, 10.8, 5, 24), poly([[0, 29.5], [0.6, 29.5, 0.05], [0.6, 30.3, 0.3], [0, 30.3]]))), M),
    mesh(lathe([[0, 0], [2.9, 0], [2.9, 0.1, 0.05], [0, 0.1]]), mat.glass('#111114'), [0, 30.3, 0]),
    mesh(lathe([[2.2, 0.1], [2.2, 0.13], [2.06, 0.13], [2.06, 0.1]]), mat.glow('#cfd0ff', 1.1), [0, 30.3, 0]),
    put(print('halvorn', 3.6, 0.9, '#e9e6df', { weight: 700 }), [0, 3.2, 6.02]),
  );
}
function soundbar({ fabric, metal }) {
  const M = mat.anodized(metal, 0.35), L = 62;
  const sec = rr(6.4, 7.6, 2.6, 20);
  const run = (a, b) => Array.from({ length: 24 }, (_, i) => [a + ((b - a) * i) / 23, 3.2, 0]);
  const cap = (s) => mesh(plateEnd(), M, [s * (L / 2 + 0.6), 3.2, 0], [0, PI / 2, 0]);
  const plateEnd = () => slab(7.6, 6.4, 1.3, 2.6, 0.3, 20);
  return group(
    mesh(sweep(run(-L / 2, L / 2), sec, [0, 0, 1]), mat.fabric(fabric, 0.42)), cap(1), cap(-1),
    mesh(slab(12, 2.6, 0.25, 0.5, 0.08), mat.glass('#121214'), [0, 6.42, 0], flat),
    [-3.4, -1.15, 1.15, 3.4].map((x, i) => mesh(lathe([[0, 0], [0.16, 0], [0.16, 0.03], [0, 0.03]]), mat.glow(i ? '#ffffff' : '#9b95ff', 0.9), [x, 6.55, 0])),
    put(print('halvorn', 5, 1.2, mix(fabric, '#fff', 0.75), { weight: 700 }), [L / 2 - 5, 3.1, 3.88]),
  );
}

/* ---------- turntable ---------- */
function turntable({ wood, metal, accent, plinth }) {
  const M = mat.metal(metal, 0.25), body = wood ? mat.wood(wood) : mat.plastic(plinth, 0.35);
  const grooves = texture(canvas(4, 1024, (x, w, h) => { for (let i = 0; i < h; i++) { const v = 105 + ((i * 7919) % 90); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, i, w, 1); } }), { color: false, tile: [1, 12] });
  const vinyl = new THREE.MeshPhysicalMaterial({ color: '#0c0c0e', roughness: 0.32, bumpMap: grooves, bumpScale: 1.4, clearcoat: 0.5, clearcoatRoughness: 0.25 });
  const px = -4.2, y = 7.2, ax = 16.2, az = -10.5;
  return group(
    mesh(slab(44, 34, 5, 1.6, 0.35), body, [0, 4.4, 0], flat),
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => mesh(lathe([[0, 0], [2.1, 0, 0.3], [1.9, 2, 0.1], [0, 2]]), mat.soft('#1a1a1c'), [a * 18, 0, b * 13])),
    mesh(lathe([[0, 0], [15.2, 0, 0.1], [15.2, 1.3, 0.25], [0, 1.3]]), M, [px, y - 0.3, 0]),
    mesh(lathe([[0, 0], [14.7, 0], [14.7, 0.22, 0.08], [5.2, 0.22]]), vinyl, [px, y + 1.0, 0]),
    mesh(face(10.2, 10.2, 5.1), new THREE.MeshPhysicalMaterial({ map: texture(recordLabel(accent)), roughness: 0.6 }), [px, y + 1.24, 0], [-PI / 2, 0, 0.6]),
    mesh(lathe([[0, 0], [0.32, 0], [0.32, 1.1, 0.25], [0, 1.1]]), M, [px, y + 1.1, 0]),
    mesh(lathe([[0, 0], [3.1, 0, 0.1], [3.1, 1.2, 0.3], [2.1, 1.3, 0.1], [2.1, 3.0, 0.3], [0, 3.0]]), M, [ax, y - 0.4, az]),
    mesh(tube([[ax + 1.6, y + 3.3, az - 4.6], [ax, y + 3.3, az], [ax - 1.6, y + 3.1, az + 9], [ax - 5.6, y + 2.0, az + 16.4]], 0.36, 120), M),
    mesh(lathe([[0, 0], [1.35, 0, 0.2], [1.35, 2.6, 0.2], [0, 2.6]]), mat.soft('#1c1c1f'), [ax + 1.35, y + 3.3, az - 3.7], [-PI / 2, 0, -0.33]),
    mesh(slab(1.5, 3.2, 0.7, 0.3, 0.12), mat.plastic('#1c1c1f'), [ax - 6.2, y + 1.75, az + 17.4], [-PI / 2 + 0.12, 0, 0.5]),
    mesh(lathe([[0, 0], [1.7, 0], [1.7, 1.1, 0.2], [0, 1.1]]), M, [17.4, y - 0.3, 12.6]),
    mesh(lathe([[0, 0], [0.16, 0], [0.16, 0.05], [0, 0.05]]), mat.glow('#ff9a5f', 1), [13.6, y - 0.3, 12.8]),
  );
}

const ears = {
  graphite: { shell: '#36373b', accent: '#8b8c90', pad: '#28292c' },
  sand: { shell: '#d8cbb6', accent: '#c9a77c', pad: '#b79f7f' },
  indigo: { shell: '#3f3f86', accent: '#a5a4c9', pad: '#2d2d5c' },
};
export default {
  'arc-one-headphones': { colors: ears, build: overEar, views: [{ az: 34, el: 9 }, { az: 88, el: 4 }, { az: -28, el: 30, fill: 0.88 }] },
  'arc-lite-headphones': {
    colors: { black: { shell: '#232326', accent: '#b9babd', pad: '#1b1b1d' }, cloud: { shell: '#eceae5', accent: '#d4d5d7', pad: '#c5c2bb' }, clay: { shell: '#b8654a', accent: '#d9cdbd', pad: '#7d3f2e' } },
    build: onEar, views: [{ az: -36, el: 10 }, { az: 84, el: 5 }, { az: 22, el: 34, fill: 0.88 }],
  },
  'bud-pro-earbuds': {
    colors: { graphite: { shell: '#34353a', accent: '#a7a8ac' }, cloud: { shell: '#efede8', accent: '#cfae82' }, forest: { shell: '#35513f', accent: '#cdb98f' } },
    build: budsPro, views: [{ az: 18, el: 20, fill: 0.72 }, { az: -30, el: 28, pose: 1, fill: 0.7 }, { az: 10, el: 12, pose: 2, fill: 0.66 }],
  },
  'bud-air-earbuds': {
    colors: { cloud: { shell: '#f2f0ec', accent: '#c4c5c8' }, black: { shell: '#1f1f22', accent: '#77787c' } },
    build: budsAir, views: [{ az: 16, el: 26, fill: 0.7 }, { az: -24, el: 20, pose: 1, fill: 0.72 }, { az: 8, el: 8, pose: 2, fill: 0.68 }],
  },
  'field-portable-speaker': {
    colors: { graphite: { fabric: '#4a4b50', trim: '#232326', accent: '#7a7b80' }, clay: { fabric: '#b8654a', trim: '#5a2f24', accent: '#e0b9a0' }, sage: { fabric: '#8e9b85', trim: '#3c453a', accent: '#d5d9c9' } },
    build: field, views: [{ az: 14, el: 16 }, { az: -30, el: 48, fill: 0.86 }, { az: 60, el: 6 }],
  },
  'monolith-home-speaker': {
    colors: { oak: { fabric: '#d3cdc2', wood: 'oak', metal: '#cfcac1' }, walnut: { fabric: '#3a3a3d', wood: 'walnut', metal: '#4a4a4e' } },
    build: monolith, views: [{ az: 28, el: 14 }, { az: -20, el: 52, fill: 0.9 }, { az: 0, el: 5 }],
  },
  'stage-soundbar': {
    colors: { graphite: { fabric: '#3a3b3f', metal: '#5a5b60' }, silver: { fabric: '#c9c7c2', metal: '#dadbdd' } },
    build: soundbar, views: [{ az: 52, el: 20, fill: 0.86 }, { az: -64, el: 16, fill: 0.9 }, { az: 20, el: 34, fill: 0.92 }],
  },
  'rondo-turntable': {
    colors: { walnut: { wood: 'walnut', metal: '#cfcfd1', accent: '#b8573a' }, white: { plinth: '#eeece7', metal: '#cfcfd1', accent: '#4f46e5' } },
    build: turntable, views: [{ az: 24, el: 30, fill: 0.84 }, { az: -34, el: 48, fill: 0.86 }, { az: 58, el: 14, fill: 0.84 }],
  },
};
