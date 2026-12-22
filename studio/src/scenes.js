// Composed sets: hero still life, editorial close-up, category tiles and the About image.
import { THREE, ground, group, lathe, mat, mesh, put, slab } from './kit.js';

const { PI } = Math;
const matte = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.92 });
const at = (m, slug, color, pos, rotY = 0, pose = 0, scale = 1) => put(ground(m[slug].build(m[slug].colors[color], pose, color)), pos, [0, rotY, 0], scale);
const block = (w, h, d, c, pos, r = 0.25, rotY = 0) => mesh(slab(w, h, d, r, 0.18), matte(c), [pos[0], pos[1] + h / 2, pos[2]], [0, rotY, 0]);
const drum = (r, h, c, pos) => mesh(lathe([[0, 0], [r, 0, 0.12], [r, h, 0.18], [0, h]]), matte(c), pos);

/** Seamless cyclorama: floor curving up into the wall. */
function cove(color, { back = -46, w = 900, h = 420, front = 420, r = 34 } = {}) {
  const pts = [];
  pts.push([front, 0]);
  for (let i = 0; i <= 28; i++) { const a = (i / 28) * (PI / 2); pts.push([back + r - r * Math.sin(a), r - r * Math.cos(a)]); }
  pts.push([back, h]);
  const pos = [], nor = [], idx = [];
  pts.forEach(([z, y], j) => {
    const p = pts[Math.max(0, j - 1)], q = pts[Math.min(pts.length - 1, j + 1)];
    let nz = q[1] - p[1], ny = -(q[0] - p[0]); const l = Math.hypot(nz, ny); nz /= l; ny /= l;
    if (j === 0) { nz = 0; ny = 1; } if (j === pts.length - 1) { nz = 1; ny = 0; }
    for (const x of [-w / 2, w / 2]) { pos.push(x, y, z); nor.push(0, ny, nz); }
    if (j) { const k = j * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = matte(color); m.side = THREE.DoubleSide;
  const c = mesh(g, m); c.userData.noFit = true; c.castShadow = false; return c;
}
/** Invisible window frame that only casts shadow, for slatted daylight. */
function gobo(pos, rot, { w = 120, h = 120, cols = 3, rows = 4, bar = 3.2, frame = 60 } = {}) {
  const m = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), out = [];
  const add = (sx, sy, x, y) => out.push(mesh(new THREE.BoxGeometry(sx, sy, 1), m, [x, y, 0]));
  for (let i = 1; i < cols; i++) add(bar, h, -w / 2 + (i * w) / cols, 0);
  for (let i = 1; i < rows; i++) add(w, bar, 0, -h / 2 + (i * h) / rows);
  add(frame, h + frame * 2, -w / 2 - frame / 2, 0); add(frame, h + frame * 2, w / 2 + frame / 2, 0); add(w, frame, 0, h / 2 + frame / 2); add(w, frame, 0, -h / 2 - frame / 2);
  const g = put(out, pos, rot); g.traverse((n) => { n.userData.noFit = true; }); return g;
}

const still = (m) => group(
  cove('#ece8e1'),
  block(30, 9, 24, '#e0dbd1', [6, 0, -6]),
  drum(9.5, 17, '#d9d2c6', [30, 0, -14]),
  block(17, 3.4, 17, '#e4dfd6', [-17, 0, 6], 0.25, 0.25),
  drum(6.4, 5, '#d3cbbe', [30, 0, 9]),
  at(m, 'arc-one-headphones', 'sand', [6, 9, -5], 0.5),
  at(m, 'hearthe-dome-lamp', 'clay', [30, 17, -14], 0, 0, 0.94),
  at(m, 'field-portable-speaker', 'sage', [-17, 3.4, 5.5], 0.1),
  at(m, 'ostrel-watch-round', 'gold', [30, 5, 9], -0.45, 0, 1.35),
  at(m, 'bud-pro-earbuds', 'cloud', [10.5, 0, 17], -0.35, 1, 1.25),
);
const DAY = { key: [-0.9, 0.86, 0.72], keySize: 0.085, keyI: 3.0, keyC: '#fff3e2', domeI: 2.0, domeC: '#f3f4ff', fill: 0.62, bounce: '#d9c9b4' };

const tile = (color, build, view, lights) => ({
  build: (m) => group(cove(color, { back: -30, r: 22 }), build(m)),
  opt: { width: 1400, height: 1400, lights: { ...DAY, keySize: 0.2, keyI: 2.7, domeI: 2.0, ...lights }, radius: 38, center: [0, 10, 0], view: { fov: 22, ...view } },
});

export const scenes = {
  hero: {
    build: (m) => group(still(m), gobo([-74, 82, 66], [-0.55, -0.88, 0.12], { w: 170, h: 170, cols: 4, rows: 5 })),
    opt: { width: 2800, height: 1500, lights: DAY, radius: 74, center: [4, 18, -4], shadowScale: 1.5, view: { fov: 24, pos: [4, 28, 134], target: [-14, 21, 0], focusAt: [6, 18, 0], aperture: 1.3 } },
  },
  'hero-mobile': {
    build: (m) => group(still(m), gobo([-74, 82, 66], [-0.55, -0.88, 0.12], { w: 170, h: 170, cols: 4, rows: 5 })),
    opt: { width: 1200, height: 1300, lights: DAY, radius: 74, center: [4, 18, -4], shadowScale: 1.5, view: { fov: 25, pos: [12, 28, 146], target: [8.5, 19.5, 0], focusAt: [6, 18, 0], aperture: 1.3 } },
  },
  editorial: {
    build: (m) => group(cove('#17171b', { back: -60 }), at(m, 'arc-one-headphones', 'graphite', [0, 0, 0], 0.62)),
    opt: { width: 2800, height: 1500, env: 'dark', envI: 1.25, exposure: 1.25, radius: 30, center: [0, 9, 0], lights: { key: [0.8, 0.9, -0.55], keySize: 0.35, keyI: 5.2, keyC: '#ffe9d6', domeI: 0.55, domeC: '#c9ccff', fill: 0.12, bounce: '#2a2a33' }, view: { fov: 20, pos: [-4, 17, 74], target: [-12.5, 12.4, 0], focusAt: [3, 9, 5], aperture: 0.9 } },
  },
  'editorial-mobile': {
    build: (m) => group(cove('#17171b', { back: -60 }), at(m, 'arc-one-headphones', 'graphite', [0, 0, 0], 0.62)),
    opt: { width: 1200, height: 1200, env: 'dark', envI: 1.25, exposure: 1.25, radius: 30, center: [0, 9, 0], lights: { key: [0.8, 0.9, -0.55], keySize: 0.35, keyI: 5.2, keyC: '#ffe9d6', domeI: 0.55, domeC: '#c9ccff', fill: 0.12, bounce: '#2a2a33' }, view: { fov: 20, pos: [-3, 17, 82], target: [0, 12.2, 0], focusAt: [3, 9, 5], aperture: 0.9 } },
  },
  about: {
    build: (m) => group(cove('#cfcac0'), block(44, 7, 24, '#c5bfb3', [2, 0, -4]), drum(8, 13, '#bdb6a8', [33, 0, -8]),
      at(m, 'rondo-turntable', 'walnut', [0, 7, -4], -0.12, 0, 0.92), at(m, 'monolith-home-speaker', 'oak', [-33, 0, -8], 0.3), at(m, 'hearthe-view-camera', 'cloud', [33, 13, -8], -0.5, 0, 1.15), at(m, 'plainwork-keys-75', 'cloud', [18, 0, 22], -0.35, 0, 0.8),
      gobo([-74, 82, 66], [-0.55, -0.88, 0.12], { w: 170, h: 170, cols: 4, rows: 5 })),
    opt: { width: 2400, height: 1350, lights: DAY, radius: 78, center: [0, 14, 0], shadowScale: 1.5, view: { fov: 26, pos: [6, 38, 150], target: [0, 13, 0], focusAt: [0, 12, 6], aperture: 1.2 } },
  },
  'category-audio': tile('#cdbfae', (m) => group(drum(11, 5, '#c0b09c', [0, 0, 0]), at(m, 'arc-one-headphones', 'sand', [0, 5, 0], 0.55)), { pos: [0, 25, 108], target: [0, 18.4, 0] }),
  'category-smartphones': tile('#b7bfb3', (m) => group(block(22, 4, 14, '#a8b1a3', [0, 0, 0]), at(m, 'veyra-one', 'sage', [0, 4, 0], 0.12, 0, 1.15)), { pos: [0, 21, 102], target: [0, 14.6, 0] }),
  'category-computing': tile('#b9c3cd', (m) => group(at(m, 'morrowe-air-13', 'sky', [0, 0, 0], 0.5)), { pos: [0, 44, 132], target: [0, 14.5, -2] }),
  'category-wearables': tile('#c9b3a4', (m) => group(drum(6, 5, '#bda594', [-4.4, 0, 0]), drum(5, 2.4, '#b99f8d', [6, 0, 3]), at(m, 'ostrel-watch-round', 'silver', [-4.4, 5, 0], 0.4, 0, 1.25), at(m, 'ostrel-ring', 'gold', [6, 2.4, 3], -0.1, 0, 1.6)), { pos: [0, 19, 70], target: [0.6, 9.8, 0] }),
  'category-accessories': tile('#d3cfc6', (m) => group(at(m, 'plainwork-powerbank-10k', 'clay', [-6, 0, -4], 0.35, 0, 1.15), at(m, 'plainwork-braid-cable', 'sand', [6.5, 0, 3], 0.4, 0, 0.95), at(m, 'plainwork-charger-65w', 'cloud', [7.5, 0, -7], 0.5, 0, 1.2)), { pos: [0, 40, 92], target: [0.6, 8.8, 0] }),
  'category-smart-home': tile('#b9a795', (m) => group(block(16, 4, 16, '#ab9884', [3, 0, -2], 0.25, 0.3), at(m, 'hearthe-dome-lamp', 'cloud', [3, 4, -2], 0), at(m, 'hearthe-view-camera', 'cloud', [-12.5, 0, 8], 0.35, 0, 0.95)), { pos: [0, 27, 126], target: [-1, 18.6, 0] }),
};
