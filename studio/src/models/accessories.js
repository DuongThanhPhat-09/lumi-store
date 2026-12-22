import { THREE, arc, curve, group, ground, lathe, loft, mat, mesh, mix, poly, print, put, rr, slab, sweep, tube } from '../kit.js';
import { phone } from './phones.js';

const { PI } = Math;
const flat = [-PI / 2, 0, 0];
const up = (g) => g.rotateX(-PI / 2);
const usbc = (m = mat.glass('#0a0a0c')) => group(mesh(slab(0.95, 0.36, 0.06, 0.17, 0.02), m), mesh(slab(0.62, 0.08, 0.08, 0.03, 0.01), mat.metal('#777', 0.4)));
const plug = (shell) => group(mesh(slab(1.15, 2.3, 0.62, 0.26, 0.14), mat.anodized(shell, 0.35)), mesh(slab(0.84, 0.75, 0.26, 0.05, 0.1), mat.metal('#d3d3d6', 0.25), [0, 1.45, 0]), mesh(lathe([[0.3, 0], [0.24, -1.2, 0.05], [0.2, -1.2]]), mat.soft('#2a2a2c'), [0, -1.1, 0]));

/** Places a USB-C plug so its strain relief meets `end` and it points along `dir`. */
function plugAt(shell, end, dir) {
  const d = new THREE.Vector3(...dir).normalize(), up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3().crossVectors(d, up).normalize();
  const g = group(plug(shell)); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, d, new THREE.Vector3().crossVectors(side, d)));
  g.position.set(...end).addScaledVector(d, 2.1); return g;
}

function dock({ shell, pad, accent }, pose) {
  const M = mat.anodized(shell, 0.36), F = mat.soft(pad);
  return group(
    mesh(up(slab(20, 9.6, 1.3, 4.7, 0.4, 20)), M, [0, 0.65, 0]),
    mesh(lathe([[0, 0], [2.7, 0], [2.7, 0.14, 0.06], [0, 0.14]]), F, [6.2, 1.28, 0.2]),
    mesh(sweep(curve([[-4.6, 1.1, -2.6], [-4.6, 5, -3.3], [-4.6, 9.6, -3.1], [-4.6, 11.4, -2.3]], 60), rr(0.7, 2.3, 0.3, 8), [1, 0, 0]), M),
    put(group(mesh(lathe([[0, 0], [3.1, 0, 0.2], [3.1, 0.8, 0.25], [0, 0.8]]), M), mesh(lathe([[0, 0.78], [2.8, 0.78], [2.8, 0.9, 0.05], [0, 0.9]]), F), mesh(lathe([[2.1, 0.9], [2.1, 0.93], [1.98, 0.93], [1.98, 0.9]]), mat.plastic(mix(pad, '#fff', 0.35)))), [-4.6, 11.4, -2.5], [PI / 2 - 0.26, 0, 0]),
    group(mesh(sweep(curve([[1.1, 1.1, -2.6], [1.1, 4, -3], [1.1, 6.2, -2.4]], 40), rr(0.6, 1.6, 0.26, 8), [1, 0, 0]), M), put(group(mesh(lathe([[0, 0], [1.75, 0, 0.1], [1.75, 0.8, 0.2], [0, 0.8]]), M), mesh(lathe([[0, 0.8], [1.45, 0.8], [1.45, 0.92, 0.1], [0, 0.95]]), F)), [1.1, 6.3, -2.6], [PI / 2 - 0.26, 0, 0])),
    mesh(lathe([[0, 0], [0.12, 0], [0.12, 0.05], [0, 0.05]]), mat.glow('#fff', 1), [0, 0.65, 4.78], [PI / 2, 0, 0]),
    pose === 1 && put(phone({ w: 7.2, h: 15.1, d: 0.78, r: 1.25, back: '#e9e7e2', frame: '#cfd0d2', wall: 'mist', camera: () => null }), [-4.6, 11.6, -0.95], [-0.26, 0, 0]),
  );
}
function pad({ shell, top }) {
  return group(
    mesh(lathe([[0, 0], [4.9, 0, 0.25], [5, 0.75, 0.25], [4.7, 0.75]]), mat.anodized(shell, 0.34)),
    mesh(lathe([[0, 0.74], [4.72, 0.74], [4.66, 0.84, 0.08], [0, 0.84]].map((p) => p)), mat.fabric(top, 0.2)),
    mesh(tube([[0, 0.4, -4.9], [0, 0.35, -7], [2.8, 0.25, -9.4], [7.2, 0.25, -7.4], [8.6, 0.25, -2.6]], 0.2, 120), mat.braid(top, 0.18)),
    plugAt(shell, [8.6, 0.31, -2.7], [0, 0, 1]),
  );
}
function powerBank({ shell, accent }, pose) {
  const body = group(
    mesh(slab(6.8, 11.2, 1.7, 1.5, 0.5, 18), mat.soft(shell)),
    Array.from({ length: 9 }, (_, i) => mesh(slab(5.2, 0.1, 0.05, 0.04, 0.02), mat.plastic(mix(shell, '#000', 0.3)), [0, -3.6 + i * 0.36, 0.845])),
    put(print('plainwork', 4, 0.95, mix(shell, new THREE.Color(shell).getHSL({}).l > 0.5 ? '#000000' : '#ffffff', 0.6), { weight: 700 }), [0, 3.9, 0.852]),
    [0, 1, 2, 3].map((i) => mesh(lathe([[0, 0], [0.09, 0], [0.09, 0.03], [0, 0.03]]), i < 3 ? mat.glow('#fff', 1) : mat.plastic('#777'), [-0.6 + i * 0.4, 2.6, 0.84], [PI / 2, 0, 0])),
    put(usbc(), [-1.2, 5.6, 0], [-PI / 2, 0, 0]), put(usbc(), [1.2, 5.6, 0], [-PI / 2, 0, 0]),
    mesh(sweep(curve([[3.1, 4.9, 0], [4.0, 6.4, 0], [4.9, 7.2, 0], [5.4, 6.2, 0], [4.5, 4.9, 0], [3.2, 4.4, 0]], 70), rr(0.16, 0.8, 0.07, 6), [0, 0, 1]), mat.leather(accent)),
  );
  return ground(pose === 1 ? put(body, [0, 0, 0], [-PI / 2 + 0.001, 0, 0]) : put(body, [0, 0, 0], [-0.12, 0, 0]));
}
function charger({ shell }, pose) {
  const P = mat.plastic(shell, 0.38), g = group(
    mesh(slab(4.6, 4.6, 4.4, 0.95, 0.4, 14), P),
    mesh(slab(3.6, 2.5, 0.1, 0.4, 0.04), mat.plastic(mix(shell, '#000', 0.08), 0.6), [0, 0, 2.18]),
    put(usbc(), [-0.85, 0.35, 2.23]), put(usbc(), [0.85, 0.35, 2.23]),
    put(print('65W', 1.2, 0.5, '#8a8a86', { weight: 700 }), [0, -0.6, 2.24]),
    [-0.64, 0.64].map((x) => mesh(slab(0.16, 0.64, 1.7, 0.06, 0.05), mat.metal('#d8c8a0', 0.28), [x, 0.1, -2.9])),
    put(print('plainwork', 2.9, 0.7, '#a3a29d', { weight: 700 }), [2.305, 0, 0], [0, PI / 2, 0]),
  );
  return ground(pose === 1 ? put(g, [0, 0, 0], [0, PI, 0]) : g);
}
function cable({ jacket, shell }) {
  const pts = [], turns = 3.4;
  for (let i = 0; i <= 170; i++) { const a = (i / 170) * turns * 2 * PI, r = 5.2 + Math.sin(i * 0.31) * 0.16 + (i / 170) * 0.5; pts.push([Math.cos(a) * r, 0.24 + (i / 170) * turns * 0.4 + Math.sin(i * 0.2) * 0.03, Math.sin(a) * r]); }
  const end = pts.at(-1);
  pts.unshift([4.6, 0.26, -3.4], [3.0, 0.27, -6.4]); pts.unshift([1.4, 0.3, -8.6]);
  pts.push([end[0] - 1.6, 1.35, end[2] + 2.6], [end[0] - 0.6, 0.6, end[2] + 5.0], [end[0] + 1.8, 0.36, end[2] + 6.6]);
  const last = pts.at(-1);
  return group(
    mesh(tube(pts, 0.235, 900), mat.braid(jacket, 0.17)),
    plugAt(shell, last, [1, 0, 0.42]), plugAt(shell, pts[0], [-0.55, 0, -1]),
    mesh(sweep(arc(0.6, 1.05, 0, 360, 50, (x, y) => [5.45 + x, 0.75 + y, 0]).slice(0, 50), rr(0.1, 1.2, 0.04, 5), [0, 0, 1], true), mat.leather('#8a5a3b')),
  );
}
function stand({ shell }) {
  const M = mat.anodized(shell, 0.36), side = poly([[-11, 0], [10.4, 0, 2.2], [3.4, 13.4, 1.7], [-12.4, 8.6, 0.8], [-13, 10.4]], false, 16).map((p) => [0, p.y, -p.x]);
  const dense = []; side.forEach((p, i) => { if (!i) return dense.push(p); const q = side[i - 1], n = Math.max(1, Math.round(Math.hypot(p[1] - q[1], p[2] - q[2]) / 0.8)); for (let k = 1; k <= n; k++) dense.push([0, q[1] + ((p[1] - q[1]) * k) / n, q[2] + ((p[2] - q[2]) * k) / n]); });
  return ground(group(
    mesh(sweep(dense, rr(0.55, 22, 0.2, 6), [1, 0, 0]), M),
    [-7, 7].map((x) => mesh(slab(5.4, 1.1, 0.16, 0.5, 0.06), mat.soft('#2a2a2c'), [x, 10.1, 7.6], [-PI / 2 + 0.29, 0, 0])),
    put(print('plainwork', 5.4, 1.3, mix(shell, '#000', 0.4), { weight: 700 }), [0, 0.3, 6.6], flat),
  ));
}
function hub({ shell }) {
  const M = mat.anodized(shell, 0.36), dark = mat.glass('#0a0a0c'), blue = mat.plastic('#e8e8ea');
  const usbA = () => group(mesh(slab(1.35, 0.6, 0.06, 0.06, 0.02), dark), mesh(slab(1.05, 0.16, 0.08, 0.02, 0.01), blue, [0, 0.1, 0]));
  return group(
    mesh(up(slab(12.4, 5.2, 1.35, 1.0, 0.3, 14)), M, [0, 0.68, 0]),
    put(usbc(), [-4.6, 0.68, 2.6]), put(usbA(), [-2.7, 0.68, 2.6]), put(usbA(), [-0.7, 0.68, 2.6]), mesh(slab(1.6, 0.62, 0.06, 0.12, 0.02), dark, [1.5, 0.68, 2.6]), mesh(slab(2.6, 0.26, 0.06, 0.05, 0.02), dark, [4.1, 0.68, 2.6]),
    put(print('plainwork', 4, 0.95, mix(shell, '#000', 0.4), { weight: 700 }), [0, 1.362, 0], flat),
    mesh(tube([[-6.1, 0.68, 0], [-8.2, 0.68, 0], [-10.4, 0.5, -1.4], [-10.6, 0.4, -4.4], [-7.6, 0.34, -6.2], [-4, 0.34, -5.8]], 0.24, 140), mat.braid('#3a3a3e', 0.18)),
    plugAt(shell, [-4.1, 0.34, -5.8], [1, 0, 0.1]),
  );
}

export default {
  'plainwork-trio-dock': { colors: { silver: { shell: '#d2d3d5', pad: '#edebe7' }, graphite: { shell: '#4a4b50', pad: '#2a2b2e' } }, build: dock, views: [{ az: 22, el: 20, fill: 0.78 }, { az: 26, el: 16, pose: 1, fill: 0.8 }, { az: -36, el: 34, fill: 0.8 }] },
  'plainwork-pad-charger': { colors: { sand: { shell: '#d6c6ab', top: '#cdbfa8' }, graphite: { shell: '#5b5c61', top: '#3a3b3f' }, indigo: { shell: '#6b69b5', top: '#46458f' } }, build: pad, views: [{ az: 20, el: 34, fill: 0.8 }, { az: -30, el: 16, fill: 0.8 }, { az: 0, el: 74, fill: 0.8 }] },
  'plainwork-powerbank-10k': { colors: { cloud: { shell: '#eceae5', accent: '#b98a5f' }, forest: { shell: '#3a5546', accent: '#caa878' }, clay: { shell: '#b8654a', accent: '#54291c' } }, build: powerBank, views: [{ az: 26, el: 14, fill: 0.76 }, { az: 24, el: 32, pose: 1, fill: 0.78 }, { az: -30, el: 40, fill: 0.76 }] },
  'plainwork-charger-65w': { colors: { cloud: { shell: '#f0eeea' }, black: { shell: '#28282b' } }, build: charger, views: [{ az: 34, el: 22, fill: 0.64 }, { az: 36, el: 24, pose: 1, fill: 0.66 }, { az: 0, el: 6, fill: 0.6 }] },
  'plainwork-braid-cable': { colors: { sand: { jacket: '#d3c2a4', shell: '#d6c6ab' }, black: { jacket: '#38383c', shell: '#5b5c61' }, indigo: { jacket: '#5e5cb0', shell: '#8b89c9' } }, build: cable, views: [{ az: 20, el: 40, fill: 0.8 }, { az: -50, el: 22, fill: 0.82 }, { az: 0, el: 80, fill: 0.82 }] },
  'plainwork-rise-stand': { colors: { silver: { shell: '#d2d3d5' }, graphite: { shell: '#56575c' } }, build: stand, views: [{ az: 40, el: 16, fill: 0.78 }, { az: 90, el: 4, fill: 0.78 }, { az: 215, el: 20, fill: 0.78, flip: true }] },
  'plainwork-link-hub': { colors: { silver: { shell: '#d2d3d5' }, graphite: { shell: '#56575c' } }, build: hub, views: [{ az: 28, el: 26, fill: 0.8 }, { az: 0, el: 8, fill: 0.84 }, { az: -34, el: 46, fill: 0.8 }] },
};
