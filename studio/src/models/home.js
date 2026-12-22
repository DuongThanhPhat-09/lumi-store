import { THREE, face, group, ground, lathe, loft, mat, mesh, mix, poly, print, put, rr, slab, sweep, tube, curve, at, instances } from '../kit.js';
import { hubScreen, thermostatScreen } from '../screens.js';

const { PI } = Math;
const flat = [-PI / 2, 0, 0];
const up = (g) => g.rotateX(-PI / 2);

function lamp({ shell, glow = '#ffd2a0' }) {
  const M = mat.plastic(shell, 0.34), inner = mat.glow(glow, 1.25); inner.side = THREE.DoubleSide;
  const under = mat.glow(mix(glow, '#fff', 0.3), 0.8); under.side = THREE.DoubleSide;
  return group(
    mesh(lathe([[0, 0], [6.2, 0, 0.3], [6.2, 1.5, 0.4], [1.6, 1.7, 0.6], [1.15, 14, 0.2], [0, 14]]), M),
    mesh(lathe([[0, 13.0], [2.8, 13.0, 0.9], [4.4, 16.4, 1.8], [2.4, 20.6, 1.2], [0, 20.8]]), inner),
    mesh(lathe([[9.6, 15.6], [9.72, 15.5, 0.05], [9.9, 15.7, 0.05], [9.9, 24.1, 8.0], [0, 24.1]]), M),
    mesh(lathe([[0, 23.8], [9.6, 23.8, 7.8], [9.6, 15.62]]), under),
    mesh(lathe([[0, 0], [0.7, 0], [0.7, 0.16, 0.08], [0, 0.16]]), mat.metal(mix(shell, '#fff', 0.4), 0.25), [3.9, 1.62, 0]),
  );
}
function thermostat({ shell }) {
  const z = (g) => g.rotateX(PI / 2);
  return group(
    mesh(z(lathe([[0, 0], [4.0, 0, 0.1], [4.0, 0.6, 0.1], [0, 0.6]])), mat.plastic('#e9e7e2')),
    mesh(z(lathe([[0, 0.5], [4.25, 0.5, 0.2], [4.25, 2.3, 0.35], [3.75, 2.42, 0.1], [3.72, 2.3]])), mat.metal(shell, 0.24)),
    mesh(z(lathe([[3.74, 2.3], [3.6, 2.42, 0.08], [0, 2.46]])), mat.glass('#0a0a0c')),
    mesh(face(7.0, 7.0, 3.5), mat.screen(thermostatScreen(), 0.95), [0, 0, 2.47]),
  );
}
function camera({ shell, accent }) {
  const S = mat.plastic(shell, 0.36), z = (g) => g.rotateX(PI / 2);
  return group(
    mesh(lathe([[0, 0], [3.5, 0, 0.2], [3.5, 0.8, 0.35], [0.9, 1.0, 0.5], [0.72, 4.2, 0.2], [0, 4.2]]), S),
    put(group(
      mesh(z(lathe([[0, -3.0], [2.6, -2.9, 1.6], [3.15, 0, 1.6], [3.1, 1.9, 0.35], [2.85, 2.05, 0.05], [2.82, 1.95]])), S),
      mesh(z(lathe([[0, 1.96], [2.84, 1.96]].reverse())), mat.glass('#08080a')),
      put(group(mesh(z(lathe([[1.35, 0], [1.35, 0.14, 0.04], [1.15, 0.14, 0.04], [1.1, 0]])), mat.metal(accent, 0.3)), mesh(new THREE.SphereGeometry(0.9, 48, 24, 0, 2 * PI, 0, PI / 2), new THREE.MeshPhysicalMaterial({ color: '#0d1030', roughness: 0.03, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8 }), [0, 0, 0.02], [PI / 2, 0, 0], [1, 0.32, 1])), [0, 0.25, 1.98]),
      mesh(lathe([[0, 0], [0.1, 0], [0.1, 0.02], [0, 0.02]]), mat.glow('#9b95ff', 1), [0, -1.75, 1.97], [PI / 2, 0, 0]),
    ), [0, 6.4, 0.2], [-0.05, 0, 0]),
    mesh(tube([[0, 0.5, -3.3], [0, 0.3, -5.4], [-2.4, 0.2, -7.6]], 0.17, 60), mat.soft('#d8d6d0')),
  );
}
function hub({ fabric, shell }) {
  const side = [[-4.6, 0, 0.8], [4.2, 0, 1.0], [1.4, 11.4, 0.7], [-0.4, 11.4, 0.7]];
  const prof = poly(side, true, 10).map((p) => ({ x: p.x, y: p.y, nx: p.nx, ny: p.ny }));
  const body = loft(prof, poly([[-0.5, -9.6], [0, -9.6, 0.45], [0, 9.6, 0.45], [-0.5, 9.6]], false, 8));
  return group(
    mesh(body, mat.fabric(fabric, 0.3), [0, 0, 0], [0, -PI / 2, 0]),
    put(group(mesh(slab(20.8, 13, 0.8, 0.9, 0.28), mat.plastic(shell, 0.4)), mesh(slab(20.6, 12.8, 0.1, 0.8, 0.04), mat.glass('#08080a'), [0, 0, 0.38]), mesh(face(19.2, 11.5, 0.35), mat.screen(hubScreen(), 0.95), [0, 0, 0.436])), [0, 7.3, 3.0], [-0.24, 0, 0]),
  );
}
function purifier({ shell, base }) {
  const S = mat.plastic(shell, 0.42), r = 11.5, slats = [];
  for (let i = 0; i < 96; i++) { const a = (i / 96) * 2 * PI; slats.push(at(Math.cos(a) * r, 0, Math.sin(a) * r, 0, -a + PI / 2, 0)); }
  const vent = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * PI; vent.push(at(Math.cos(a) * 6.6, 42.4, Math.sin(a) * 6.6, 0, -a + 0.55, 0)); }
  return group(
    mesh(lathe([[0, 0], [r - 0.6, 0, 0.4], [r - 0.4, 20], [0, 20]]), mat.plastic('#1b1b1e', 0.9)),
    put(instances(slab(0.42, 19, 0.8, 0.12, 0.1, 4), mat.plastic(base, 0.5), slats), [0, 10.6, 0]),
    mesh(lathe([[0, 0], [r + 0.3, 0, 0.3], [r + 0.3, 1.2, 0.3], [0, 1.2]]), S),
    mesh(lathe([[r - 0.4, 20], [r + 0.3, 20, 0.15], [r + 0.3, 42.4, 1.4], [9.6, 42.8, 0.3], [9.2, 41.8, 0.2], [0, 41.8]]), S),
    instances(slab(5, 0.8, 0.14, 0.1, 0.05, 4), mat.plastic(mix(shell, '#000', 0.12), 0.5), vent),
    mesh(lathe([[0, 41.8], [4.1, 41.8], [4.1, 43, 0.2], [0, 43]]), S), mesh(lathe([[0, 43], [3.6, 43], [3.6, 43.06], [0, 43.06]]), mat.glass('#111114')),
    mesh(lathe([[r + 0.31, 21.6], [r + 0.33, 21.6], [r + 0.33, 21.85], [r + 0.31, 21.85]]), mat.glow('#8f8aff', 1)),
    put(print('hearthe', 5.4, 1.3, mix(shell, '#000', 0.45), { weight: 700 }), [0, 26, r + 0.32]),
  );
}
function bulb({ glow }, pose) {
  const one = (on) => {
    const thread = []; for (let i = 0; i <= 160; i++) { const a = (i / 160) * 5 * 2 * PI; thread.push([Math.cos(a) * 1.27, 0.75 + (i / 160) * 1.7, Math.sin(a) * 1.27]); }
    const G = on ? mat.glow(glow, 1.05) : new THREE.MeshPhysicalMaterial({ color: '#f4f2ee', roughness: 0.28, clearcoat: 0.6 });
    return group(
      mesh(lathe([[0, 0], [0.5, 0, 0.1], [0.62, 0.35, 0.05], [1.2, 0.6, 0.1], [1.25, 2.6, 0.1], [0, 2.6]]), mat.metal('#cfcfd1', 0.25)), mesh(tube(thread, 0.11, 500), mat.metal('#cfcfd1', 0.25)),
      mesh(lathe([[1.2, 2.5], [1.5, 2.6, 0.2], [2.4, 5.4, 0.6], [2.35, 5.6]]), mat.plastic('#e6e4df', 0.4)),
      mesh(lathe([[2.3, 5.5], [2.42, 5.55], [3.3, 8.0, 2.4], [3.3, 11.8, 3.2], [0, 11.8]]), G),
    );
  };
  if (pose === 1) return ground(put(one(true), [0, 0, 0], [0, 0, 0]));
  return group(ground(put(one(true), [0, 0, 0], [PI, 0, 0]), [-4.6, 0, -1.5]), ground(put(one(false), [0, 0, 0], [0.4, 0, 1.36]), [8.2, 0, 2.6], 0.55));
}

export default {
  'hearthe-dome-lamp': { colors: { clay: { shell: '#b8573a' }, cloud: { shell: '#e6e3dc' }, forest: { shell: '#3a5546' } }, build: lamp, views: [{ az: 0, el: 6, fill: 0.8 }, { az: 30, el: 26, fill: 0.8 }, { az: 0, el: -6, fill: 0.86 }] },
  'hearthe-dial-thermostat': { colors: { silver: { shell: '#d6d7d9' }, gold: { shell: '#d6b98a' }, black: { shell: '#3c3c40' } }, build: thermostat, opt: { wall: true }, views: [{ az: 26, el: 12, fill: 0.62 }, { az: 0, el: 0, fill: 0.64 }, { az: -48, el: 18, fill: 0.62 }] },
  'hearthe-view-camera': { colors: { cloud: { shell: '#f0eeea', accent: '#c9cacc' }, black: { shell: '#28282b', accent: '#77787c' } }, build: camera, views: [{ az: 26, el: 12, fill: 0.72 }, { az: 0, el: 4, fill: 0.72 }, { az: 80, el: 14, fill: 0.74 }] },
  'hearthe-panel-hub': { colors: { sand: { fabric: '#cdbfa8', shell: '#efece6' }, graphite: { fabric: '#46474c', shell: '#2a2b2e' } }, build: hub, views: [{ az: 26, el: 12, fill: 0.8 }, { az: 0, el: 5, fill: 0.82 }, { az: 78, el: 14, fill: 0.72 }] },
  'hearthe-pure-air': { colors: { cloud: { shell: '#f0eeea', base: '#dedbd4' } }, build: purifier, views: [{ az: 16, el: 16, fill: 0.84 }, { az: 0, el: 46, fill: 0.86 }, { az: 40, el: 4, fill: 0.84 }] },
  'hearthe-glow-bulb': { colors: { warm: { glow: '#ffcf96' }, daylight: { glow: '#e9f0ff' } }, build: bulb, views: [{ az: 10, el: 14, fill: 0.72 }, { az: 0, el: 8, pose: 1, fill: 0.66 }, { az: -30, el: 30, fill: 0.72 }] },
};
