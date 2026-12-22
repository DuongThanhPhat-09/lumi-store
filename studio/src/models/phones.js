import { THREE, canvas, face, group, ground, lathe, loft, mat, mesh, mix, poly, print, put, rr, slab } from '../kit.js';
import { phoneScreen, wallpaper } from '../screens.js';

const { PI } = Math;

export function lens(r, ring = '#6d6e73') {
  return put(group(
    mesh(lathe([[0, 0], [r, 0], [r, 0.2, 0.05], [r * 0.88, 0.2, 0.03], [r * 0.84, 0.12]]), mat.metal(ring, 0.3)),
    mesh(lathe([[0, 0.13], [r * 0.86, 0.13]].map(([a, b]) => [a, b]).reverse()), mat.glass('#060608')),
    mesh(lathe([[r * 0.62, 0.135], [r * 0.62, 0.15], [r * 0.56, 0.15], [r * 0.56, 0.135]]), mat.plastic('#222226')),
    mesh(new THREE.SphereGeometry(r * 0.42, 40, 20, 0, 2 * PI, 0, PI / 2), new THREE.MeshPhysicalMaterial({ color: '#10122e', roughness: 0.03, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8 }), [0, 0.125, 0], [0, 0, 0], [1, 0.22, 1]),
  ), [0, 0, 0], [PI / 2, 0, 0]);
}
const disc = (r, h, m) => mesh(lathe([[0, 0], [r, 0], [r, h, 0.05], [0, h]]), m, [0, 0, 0], [PI / 2, 0, 0]);

/** Device body with screen on +Z and camera hardware on -Z. */
export function phone({ w = 7.3, h = 15.4, d = 0.78, r = 1.15, back, frame, wall, dark, camera, bezel = 0.16, brand = 'veyra' }) {
  const M = mat.metal(frame, 0.32), B = mat.satinGlass(back);
  const rear = group(
    mesh(slab(w - 0.16, h - 0.16, 0.14, r - 0.07, 0.07), B, [0, 0, -0.03]),
    camera(M, B, back),
    put(print(brand, 1.7, 0.42, mix(back, new THREE.Color(back).getHSL({}).l > 0.5 ? '#000000' : '#ffffff', 0.4), { weight: 700 }), [0, -h * 0.36, 0.045]),
  );
  return group(
    mesh(slab(w, h, d - 0.08, r, 0.2, 18), M),
    mesh(slab(w - 0.14, h - 0.14, 0.12, r - 0.06, 0.06), mat.glass('#070708'), [0, 0, d / 2 - 0.05]),
    mesh(face(w - 2 * bezel - 0.1, h - 2 * bezel - 0.1, r - bezel), mat.screen(phoneScreen(wall, { dark }), 0.92), [0, 0, d / 2 + 0.012]),
    put(rear, [0, 0, -d / 2 + 0.03], [0, PI, 0]),
    mesh(slab(0.12, 1.6, 0.24, 0.05, 0.04), M, [w / 2 + 0.01, h * 0.14, 0]), mesh(slab(0.12, 1.0, 0.24, 0.05, 0.04), M, [-w / 2 - 0.01, h * 0.2, 0]), mesh(slab(0.12, 1.0, 0.24, 0.05, 0.04), M, [-w / 2 - 0.01, h * 0.115, 0]),
    [0.27, -0.27].map((y) => mesh(slab(0.02, 0.09, d - 0.12, 0.004, 0.004), mat.plastic(mix(frame, '#555', 0.5)), [w / 2 + 0.001, h * (y > 0 ? 0.42 : -0.42), 0])),
  );
}

const cameras = {
  halo: (w, h) => (M, B) => put(group(disc(2.35, 0.16, M), put(disc(2.2, 0.06, mat.glass('#0c0c0f')), [0, 0, 0.15]), put(lens(0.78), [-0.86, 0.55, 0.16]), put(lens(0.78), [0.86, 0.55, 0.16]), put(lens(0.78), [0, -0.95, 0.16]), put(disc(0.2, 0.06, mat.glow('#fff3d6', 0.8)), [0, 1.45, 0.17])), [0, h * 0.27, 0.04]),
  pill: (w, h) => (M, B) => put(group(mesh(slab(1.9, 4.5, 0.36, 0.95, 0.12), B, [0, 0, 0.08]), put(lens(0.72), [0, 1.2, 0.2]), put(lens(0.72), [0, -0.55, 0.2]), put(disc(0.17, 0.05, mat.glow('#fff3d6', 0.8)), [0, -1.65, 0.25])), [-w / 2 + 1.55, h / 2 - 2.9, 0]),
  duo: (w, h) => () => group(put(lens(0.82), [-w / 2 + 1.35, h / 2 - 1.4, 0.03]), put(lens(0.82), [-w / 2 + 1.35, h / 2 - 3.35, 0.03]), put(disc(0.2, 0.05, mat.glow('#fff3d6', 0.8)), [-w / 2 + 2.75, h / 2 - 1.4, 0.03])),
  visor: (w, h) => (M) => put(group(mesh(slab(w - 0.5, 1.75, 0.34, 0.87, 0.1), mat.glass('#101013'), [0, 0, 0.08]), mesh(slab(w - 0.42, 1.83, 0.14, 0.9, 0.05), M, [0, 0, 0.03]), put(lens(0.6), [-1.9, 0, 0.18]), put(lens(0.6), [-0.45, 0, 0.18]), put(disc(0.17, 0.05, mat.glow('#fff3d6', 0.8)), [1.9, 0, 0.24])), [0, h / 2 - 2.5, 0]),
};
const pair = (make) => (f, pose) => {
  if (pose === 1) return put(make(f), [0, 8, 0], [0, 0.0, 0]);
  if (pose === 2) return put(make(f), [0, 8, 0], [0, PI, 0]);
  return group(ground(put(make(f), [0, 0, 0], [-0.06, 0.42, 0]), [3.5, 0, -3.2]), ground(put(make(f), [0, 0, 0], [0.07, PI + 0.36, 0]), [-2.6, 0, 1.6]));
};
const single = (size, cam, bezel) => (f) => phone({ ...size, ...f, bezel, camera: cameras[cam](size.w, size.h) });

/* ---------- foldable ---------- */
function fold(f, pose) {
  const half = (s) => {
    const w = 7.0, h = 15.2, d = 0.5, M = mat.metal(f.frame, 0.3), rear = pose !== 1;
    const g = group(
      mesh(slab(w, h, d, 0.7, 0.14), M),
      mesh(slab(w - 0.12, h - 0.12, 0.1, 0.62, 0.05), mat.glass('#070708'), [0, 0, d / 2 - 0.03]),
      put(group(mesh(slab(w - 0.12, h - 0.12, 0.1, 0.62, 0.05), mat.satinGlass(f.back), [0, 0, -0.02]),
        s > 0 && put(group(mesh(slab(1.9, 5.6, 0.34, 0.95, 0.12), mat.glass('#0d0d10'), [0, 0, 0.08]), [1.7, 0, -1.7].map((y) => put(lens(0.66), [0, y, 0.2]))), [-w / 2 + 1.6, h / 2 - 3.5, 0]),
        s > 0 && put(print('veyra', 1.7, 0.42, mix(f.back, '#ffffff', 0.5), { weight: 700 }), [0, -h * 0.36, 0.04]),
        s < 0 && mesh(face(w - 0.5, h - 0.5, 0.45), mat.screen(phoneScreen(f.wall), 0.9), [0, 0, 0.04])), [0, 0, -d / 2], [0, PI, 0]),
    );
    const scr = face(w - 0.3, h - 0.5, 0.0), uv = scr.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (s > 0 ? 0.5 : 0));
    g.add(mesh(scr, mat.screen(canvas(1400, 1500, (x, a, b) => wallpaper(x, a, b, f.wall, 1)), 0.92), [s * -0.12, 0, d / 2 + 0.025]));
    return put(g, [s * (w / 2 + 0.02), 0, 0]);
  };
  const a = pose === 1 ? 0.06 : 0.42;
  const g = group(put(half(1), [0, 0, 0], [0, -a, 0]), put(half(-1), [0, 0, 0], [0, a, 0]), mesh(lathe([[0, -7.55], [0.24, -7.55, 0.05], [0.24, 7.55, 0.05], [0, 7.55]]), mat.metal(f.frame, 0.25), [0, 0, -0.12]));
  return ground(pose === 2 ? put(g, [0, 0, 0], [0, PI, 0]) : g);
}

const S = { pro: { w: 7.6, h: 16, d: 0.82, r: 1.2 }, one: { w: 7.2, h: 15.1, d: 0.78, r: 1.25 }, mini: { w: 6.5, h: 13.3, d: 0.8, r: 1.2 }, lite: { w: 7.5, h: 16.2, d: 0.86, r: 0.95 } };
const V = [{ az: 0, el: 7, fill: 0.84 }, { az: 24, el: 4, pose: 1, fill: 0.82 }, { az: -26, el: 8, pose: 2, fill: 0.82 }];
export default {
  'veyra-one-pro': { colors: { titanium: { back: '#9b958b', frame: '#b5aea3', wall: 'dune' }, black: { back: '#232326', frame: '#55565b', wall: 'ink' }, midnight: { back: '#2a3552', frame: '#6b7694', wall: 'dawn' } }, build: pair(single(S.pro, 'halo', 0.13)), views: V },
  'veyra-one': { colors: { cloud: { back: '#e9e7e2', frame: '#cfd0d2', wall: 'mist' }, sage: { back: '#a2ae98', frame: '#bcc5b3', wall: 'moss' }, blush: { back: '#dfb9ad', frame: '#e6c9bf', wall: 'rose' } }, build: pair(single(S.one, 'pill', 0.16)), views: V },
  'veyra-mini': { colors: { indigo: { back: '#55549f', frame: '#8583c4', wall: 'dawn' }, black: { back: '#232326', frame: '#55565b', wall: 'mist' } }, build: pair(single(S.mini, 'duo', 0.17)), views: V },
  'veyra-fold': { colors: { graphite: { back: '#3b3c41', frame: '#7b7c81', wall: 'dawn' }, sand: { back: '#cdbda3', frame: '#d6c39f', wall: 'dune' } }, build: fold, views: [{ az: 16, el: 9, fill: 0.84 }, { az: 0, el: 4, pose: 1, fill: 0.84 }, { az: 14, el: 10, pose: 2, fill: 0.84 }] },
  'veyra-lite': { colors: { sky: { back: '#a9bfd3', frame: '#bccbd9', wall: 'mist' }, graphite: { back: '#3b3c41', frame: '#6b6c71', wall: 'moss' } }, build: pair(single(S.lite, 'visor', 0.22)), views: V },
};
