import { THREE, arc, circle, curve, face, group, ground, lathe, mat, mesh, mix, plate, poly, put, rr, slab, sweep, tube } from '../kit.js';
import { bandScreen, watchRound, watchSquare } from '../screens.js';

const { PI } = Math;

/** Strap modelled as the closed loop it forms on a display cushion (YZ plane, case at front). */
function strap(width, thick, material, { ry = 3.35, rz = 2.75, cy = 0, taper = 0.82, gap = 24 } = {}) {
  const path = arc(rz, ry, gap, 360 - gap, 140, (z, y) => [0, y + cy, z - rz]);
  const g = sweep(path, rr(thick, width, thick * 0.45, 8), [1, 0, 0]), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 - (1 - taper) * Math.min(1, Math.max(0, -p.getZ(i)) / (rz * 1.6)); p.setX(i, p.getX(i) * k); }
  return mesh(g, material);
}

function watchS2({ shell, band, accent, finish }) {
  const M = finish === 'gloss' ? mat.metal(shell, 0.16) : mat.anodized(shell, 0.32), B = mat.soft(band), w = 4.0, h = 4.7;
  return group(
    mesh(slab(w, h, 1.0, 1.25, 0.34, 20), M, [0, 0, 0.1]),
    mesh(slab(w - 0.22, h - 0.22, 0.34, 1.14, 0.17, 20), mat.glass('#050506'), [0, 0, 0.56]),
    mesh(face(w - 0.66, h - 0.66, 0.92), mat.screen(watchSquare(accent), 0.95), [0, 0, 0.7315]),
    mesh(lathe([[0, 0], [0.42, 0, 0.05], [0.42, 0.34, 0.1], [0, 0.34]], 40), mat.metal(mix(shell, '#fff', 0.2), 0.3), [w / 2 - 0.04, 0.75, 0.1], [0, 0, -PI / 2]),
    mesh(slab(0.14, 1.25, 0.32, 0.06, 0.05), M, [w / 2 + 0.01, -0.75, 0.1]),
    [1, -1].map((s) => mesh(slab(2.7, 0.9, 0.36, 0.17, 0.15), B, [0, s * (h / 2 + 0.05), -0.22], [s * -0.62, 0, 0])),
    put(strap(2.55, 0.27, B, { ry: 3.25, rz: 2.75, gap: 48 }), [0, 0, 0.32]),
  );
}
function watchClassic({ shell, band, dial, accent, ink, leather }) {
  const M = mat.metal(shell, 0.2), B = leather ? mat.leather(band) : mat.fabric(band, 0.14);
  const z = (g) => g.rotateX(PI / 2);
  return group(
    mesh(z(lathe([[0, -0.5], [1.9, -0.5, 0.2], [2.16, 0, 0.3], [2.16, 0.32, 0.08], [1.98, 0.56, 0.05], [1.86, 0.56, 0.02], [1.84, 0.46]])), M),
    mesh(face(3.72, 3.72, 1.86), mat.screen(watchRound(dial, accent, ink), 0.85), [0, 0, 0.47]),
    [1, -1].flatMap((s) => [1, -1].map((x) => mesh(slab(0.36, 1.15, 0.5, 0.17, 0.12), M, [x * 1.28, s * 1.98, -0.24], [s * -0.6, 0, 0]))),
    mesh(lathe([[0, 0], [0.32, 0], [0.32, 0.36, 0.08], [0, 0.36]], 32), M, [2.1, 0, 0], [0, 0, -PI / 2]),
    put(strap(2.1, 0.26, B, { ry: 3.1, rz: 2.7, gap: 44, taper: 0.78 }), [0, 0, 0.1]),
    [1, -1].map((s) => mesh(slab(2.1, 0.9, 0.3, 0.12, 0.12), B, [0, s * 2.3, -0.45], [s * -0.8, 0, 0])),
  );
}
function fitBand({ shell, band, accent }) {
  const B = mat.braid(band, 0.22);
  return group(
    mesh(slab(1.95, 4.4, 1.0, 0.95, 0.36, 18), mat.anodized(shell, 0.35), [0, 0, 0]),
    mesh(slab(1.78, 4.23, 0.3, 0.87, 0.15, 18), mat.glass('#050506'), [0, 0, 0.42]),
    mesh(face(1.42, 3.85, 0.7), mat.screen(bandScreen(accent), 0.95), [0, 0, 0.572]),
    put(strap(1.7, 0.24, B, { ry: 3.0, rz: 2.55, gap: 40, taper: 0.95 }), [0, 0, 0.2]),
  );
}
function ring(f, pose) {
  const one = () => {
    const M = mat.metal(f.shell, f.rough ?? 0.2);
    return group(
      mesh(lathe([[0.9, -0.36], [0.94, -0.4, 0.04], [1.1, -0.4, 0.16], [1.12, 0.4, 0.16], [0.94, 0.4, 0.04], [0.9, 0.36]], 160), M),
      mesh(lathe([[0.9, 0.37], [0.895, 0.3, 0.01], [0.895, -0.3, 0.01], [0.9, -0.37]], 160), mat.glass('#1a1a1e')),
      [-0.5, 0, 0.5].map((a, i) => mesh(slab(0.24, 0.3, 0.05, 0.1, 0.02), i === 1 ? mat.glow('#3bdc8c', 0.8) : mat.glass('#050506'), [Math.sin(a + PI) * 0.885, 0, Math.cos(a + PI) * 0.885], [0, a, 0])),
      mesh(lathe([[1.121, -0.05], [1.124, -0.05], [1.124, -0.02], [1.121, -0.02]], 160), mat.metal(mix(f.shell, '#000', 0.3), 0.4)),
    );
  };
  if (pose === 1) return ground(put(one(), [0, 0, 0], [PI / 2, 0, 0]));
  if (pose === 2) return ground(one());
  return group(ground(one(), [0.55, 0, -0.35]), ground(put(one(), [0, 0, 0], [PI / 2 - 0.32, 0, 0]), [-0.85, 0, 1.1], 0.55));
}
function glasses({ frame, lens, opacity, metal }, pose) {
  const F = frame.startsWith('t:') ? new THREE.MeshPhysicalMaterial({ color: frame.slice(2), roughness: 0.16, transparent: true, opacity: 0.86, clearcoat: 1 }) : mat.plastic(frame, 0.32);
  const o = [[2.55, 1.0], [2.5, 1.75], [1.4, 2.1], [0, 2.12], [-1.5, 2.02], [-2.45, 1.6], [-2.5, 0.6], [-2.2, -0.9], [-1.2, -1.9], [0.1, -2.12], [1.4, -1.85], [2.25, -0.8]].map(([x, y]) => [x, y * 0.98]);
  const pts = curve(o.map(([x, y]) => [x, y, 0]), 110, true);
  const lensShape = pts.map((p, i) => { const a = pts[(i + 109) % 110], b = pts[(i + 1) % 110], l = Math.hypot(b.x - a.x, b.y - a.y); return { x: p.x, y: p.y, nx: (b.y - a.y) / l, ny: -(b.x - a.x) / l }; });
  const rim = (s) => put(group(mesh(sweep(pts, rr(0.42, 0.42, 0.13, 6), [0, 0, 1], true), F), mesh(plate(lensShape.map((p) => ({ ...p })), 0.14, 0.02), mat.tinted(lens, opacity))), [s * 3.35, 0, 0], [0, s * 0.07, 0]);
  const right = rim(1); const left = rim(-1); left.scale.x = -1; left.traverse((n) => { if (n.isMesh) { n.material = n.material.clone(); n.material.side = THREE.DoubleSide; } });
  const temple = (s) => group(
    mesh(sweep(curve([[s * 6.1, 1.15, 0.05], [s * 6.45, 1.15, -0.8], [s * 6.55, 1.1, -4.5], [s * 6.35, 0.95, -9], [s * 6.1, 0.1, -11.3], [s * 5.9, -1.9, -13.3]], 90), rr(0.42, 1.05, 0.18, 6), [0, 1, 0]), F),
    mesh(slab(0.5, 0.7, 0.5, 0.1, 0.08), F, [s * 5.95, 1.15, 0.02]),
    mesh(lathe([[0, 0], [0.09, 0], [0.09, 0.03], [0, 0.03]]), mat.glass(), [s * 6.05, 1.35, 0.27], [PI / 2, 0, 0]),
    mesh(slab(0.5, 0.18, 1.6, 0.08, 0.06), mat.metal(metal, 0.3), [s * 6.52, 0.52, -4], [0, 0, 0]),
  );
  const g = group(right, left, mesh(sweep(curve([[-1.0, 0.62, 0.02], [-0.5, 0.92, 0.12], [0, 1.0, 0.15], [0.5, 0.92, 0.12], [1.0, 0.62, 0.02]], 40), rr(0.5, 0.42, 0.16, 6), [0, 0, 1]), F), temple(1), temple(-1));
  return ground(put(g, [0, 0, 0], [pose === 1 ? 0 : 0.02, 0, 0]));
}

const V = [{ az: 30, el: 12, fill: 0.74 }, { az: 0, el: 3, fill: 0.72 }, { az: -58, el: 16, fill: 0.74 }];
export default {
  'ostrel-watch-s2': { colors: { graphite: { shell: '#4a4b50', band: '#2b2c30', accent: '#ff8a5c' }, silver: { shell: '#d6d7d9', band: '#e8e6e1', accent: '#8f8aff' }, midnight: { shell: '#2f3a58', band: '#26304c', accent: '#7fd6b5' } }, build: (f) => ground(watchS2(f)), views: V },
  'ostrel-watch-round': { colors: { silver: { shell: '#d3d3d3', band: '#8a5a3b', dial: '#f3f1ec', ink: '#1c1c1f', accent: '#c65f3f', leather: true }, black: { shell: '#3a3a3e', band: '#232326', dial: '#101114', ink: '#ffffff', accent: '#ff8a5c', leather: true }, gold: { shell: '#d6b98a', band: '#3f5145', dial: '#20352b', ink: '#f4e9d4', accent: '#e8c890', leather: true } }, build: (f) => ground(watchClassic(f)), views: V },
  'ostrel-band': { colors: { black: { shell: '#2a2a2d', band: '#39393d', accent: '#8f8aff' }, sage: { shell: '#b9bdb2', band: '#8e9b85', accent: '#a6d8b0' }, clay: { shell: '#caa892', band: '#b8654a', accent: '#ff9f7a' } }, build: (f) => ground(fitBand(f)), views: V },
  'ostrel-ring': { colors: { silver: { shell: '#d9d9db', rough: 0.14 }, gold: { shell: '#d9b77f', rough: 0.16 }, black: { shell: '#3c3c40', rough: 0.34 } }, build: ring, views: [{ az: 8, el: 24, fill: 0.7 }, { az: 38, el: 10, pose: 1, fill: 0.6 }, { az: 10, el: 46, pose: 2, fill: 0.62 }] },
  'ostrel-frame-glasses': { colors: { black: { frame: '#1d1d20', lens: '#15161a', opacity: 0.82, metal: '#b9babd' }, amber: { frame: 't:#7d4420', lens: '#4a3324', opacity: 0.62, metal: '#d6b98a' } }, build: glasses, views: [{ az: 32, el: 16, fill: 0.84 }, { az: 0, el: 4, pose: 1, fill: 0.84 }, { az: 74, el: 14, fill: 0.84 }] },
};
