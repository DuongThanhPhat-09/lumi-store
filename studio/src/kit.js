// Modelling kit. Units are centimetres, +Y is up and products face +Z.
// Geometry carries analytic normals so fillets and flat faces shade cleanly.
import * as THREE from 'three';
export { THREE };

const { cos, sin, PI, hypot, max, min, abs } = Math;

/* ---------- 2D paths with exact normals ---------- */
/** Polyline [[x, y, filletRadius?], ...] to points with outward normals (counter-clockwise). */
export function poly(pts, closed = false, seg = 14) {
  const out = [], n = pts.length;
  const dir = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const push = (x, y, d) => out.push({ x, y, nx: d[1], ny: -d[0] });
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    if (!closed && (i === 0 || i === n - 1)) { push(p[0], p[1], i === 0 ? dir(p, pts[1]) : dir(pts[n - 2], p)); continue; }
    const d1 = dir(pts[(i + n - 1) % n], p), d2 = dir(p, pts[(i + 1) % n]);
    const ang = Math.atan2(d1[0] * d2[1] - d1[1] * d2[0], d1[0] * d2[0] + d1[1] * d2[1]);
    const r = p[2] ?? 0;
    if (abs(ang) < 1e-4) { push(p[0], p[1], d1); continue; }
    if (r === 0) { push(p[0], p[1], d1); push(p[0], p[1], d2); continue; }
    const t = r * Math.tan(abs(ang) / 2), s = Math.sign(ang);
    const cx = p[0] - d1[0] * t - d1[1] * r * s, cy = p[1] - d1[1] * t + d1[0] * r * s;
    for (let k = 0; k <= seg; k++) {
      const c = cos((ang * k) / seg), q = sin((ang * k) / seg), d = [d1[0] * c - d1[1] * q, d1[0] * q + d1[1] * c];
      out.push({ x: cx + d[1] * r * s, y: cy - d[0] * r * s, nx: d[1], ny: -d[0] });
    }
  }
  return out;
}
/** Rounded rectangle. A zero radius still emits a fan of normals, so offsets become round. */
export function rr(w, h, r = 0, seg = 14) {
  const x = max(w / 2, 1e-4), y = max(h / 2, 1e-4);
  r = min(max(r, 1e-4), x, y);
  const out = [];
  [[x - r, y - r], [-x + r, y - r], [-x + r, -y + r], [x - r, -y + r]].forEach(([cx, cy], q) => {
    for (let k = 0; k <= seg; k++) { const a = ((q + k / seg) * PI) / 2; out.push({ x: cx + r * cos(a), y: cy + r * sin(a), nx: cos(a), ny: sin(a) }); }
  });
  return out;
}
export const circle = (r, seg = 96, sy = 1) => Array.from({ length: seg }, (_, i) => {
  const a = (i / seg) * 2 * PI, l = hypot(cos(a) * sy, sin(a));
  return { x: r * cos(a), y: r * sy * sin(a), nx: (cos(a) * sy) / l, ny: sin(a) / l };
});
/** Smooth closed outline through control points (counter-clockwise). */
export function blob(points, seg = 120) {
  const c = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'catmullrom', 0.5);
  return Array.from({ length: seg }, (_, i) => { const p = c.getPointAt(i / seg), t = c.getTangentAt(i / seg); return { x: p.x, y: p.y, nx: t.y, ny: -t.x }; });
}

/* ---------- surfaces ---------- */
function build(pos, nor, uv, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < idx.length; i += 3) { // orient every triangle to agree with its normals
    const p = idx[i] * 3, q = idx[i + 1] * 3, r = idx[i + 2] * 3;
    a.fromArray(pos, p); b.fromArray(pos, q).sub(a); c.fromArray(pos, r).sub(a); b.cross(c);
    n.set(nor[p] + nor[q] + nor[r], nor[p + 1] + nor[q + 1] + nor[r + 1], nor[p + 2] + nor[q + 2] + nor[r + 2]);
    if (b.dot(n) < 0) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  }
  g.setIndex(idx);
  return g;
}
const gridIndex = (rows, cols, W, idx) => { for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = j * W + i; idx.push(k, k + 1, k + W, k + 1, k + W + 1, k + W); } };

/** Sweeps `profile` (x = outward offset, y = height) around `outline`. Extrudes along +Z, UVs in cm. */
export function loft(outline, profile, { capStart = true, capEnd = true } = {}) {
  const pos = [], nor = [], uv = [], idx = [], N = outline.length, M = profile.length, per = [0], len = [0];
  for (let i = 1; i <= N; i++) { const a = outline[i % N], b = outline[i - 1]; per.push(per[i - 1] + hypot(a.x - b.x + (a.nx - b.nx) * 0.5, a.y - b.y + (a.ny - b.ny) * 0.5)); }
  for (let j = 1; j < M; j++) len.push(len[j - 1] + hypot(profile[j].x - profile[j - 1].x, profile[j].y - profile[j - 1].y));
  for (let j = 0; j < M; j++) for (let i = 0; i <= N; i++) {
    const o = outline[i % N], p = profile[j];
    pos.push(o.x + o.nx * p.x, o.y + o.ny * p.x, p.y); nor.push(o.nx * p.nx, o.ny * p.nx, p.ny); uv.push(per[i], len[j]);
  }
  gridIndex(M - 1, N, N + 1, idx);
  const cap = (p, nz) => {
    const base = pos.length / 3; let sx = 0, sy = 0;
    outline.forEach((o) => { const x = o.x + o.nx * p.x, y = o.y + o.ny * p.x; sx += x / N; sy += y / N; pos.push(x, y, p.y); nor.push(0, 0, nz); uv.push(x, y); });
    pos.push(sx, sy, p.y); nor.push(0, 0, nz); uv.push(sx, sy);
    for (let i = 0; i < N; i++) idx.push(base + i, base + ((i + 1) % N), base + N);
  };
  if (capStart) cap(profile[0], capStart === 'up' ? 1 : -1);
  if (capEnd) cap(profile[M - 1], capEnd === 'down' ? -1 : 1);
  return build(pos, nor, uv, idx);
}
const edgeProfile = (d, e) => poly([[0, -d / 2], [e, -d / 2, e * 0.999], [e, d / 2, e * 0.999], [0, d / 2]], false, 8);
/** Box with rounded outline (r) and rounded edges (e); depth along Z, centred. */
export function slab(w, h, d, r = 0.3, e = 0.1, seg = 12) {
  e = min(e, d / 2, w / 2, h / 2);
  return loft(rr(w - 2 * e, h - 2 * e, max(r - e, 0), seg), edgeProfile(d, e));
}
/** Extrusion of any star-shaped outline with rounded edges. */
export const plate = (outline, d, e = 0.05) => loft(outline.map((o) => ({ ...o, x: o.x - o.nx * e, y: o.y - o.ny * e })), edgeProfile(d, e));
/** Revolves [[radius, y, fillet]...] around Y. */
export function lathe(pts, seg = 128) {
  const o = Array.from({ length: seg }, (_, i) => ({ x: 0, y: 0, nx: cos((i / seg) * 2 * PI), ny: sin((i / seg) * 2 * PI) }));
  const g = loft(o, poly(pts, false, 12), { capStart: false, capEnd: false }), uv = g.attributes.uv, r = max(...pts.map((p) => p[0]));
  for (let i = 0; i < uv.count; i++) uv.setX(i, ((i % (seg + 1)) / seg) * 2 * PI * r);
  return g.rotateX(-PI / 2);
}
/** Sweeps a closed section along a path lying in a plane with normal `b`. Section x = in-plane, y = along b. */
export function sweep(path, section, b = [0, 0, 1], closed = false) {
  const P = path.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))), B = new THREE.Vector3(...b), N = P.length, S = section.length;
  const pos = [], nor = [], uv = [], idx = [], frames = [], per = [0], rows = closed ? N + 1 : N;
  let L = 0;
  for (let i = 1; i <= S; i++) per.push(per[i - 1] + hypot(section[i % S].x - section[i - 1].x, section[i % S].y - section[i - 1].y));
  const vert = (p, n, s) => pos.push(p.x + n.x * s.x + B.x * s.y, p.y + n.y * s.x + B.y * s.y, p.z + n.z * s.x + B.z * s.y);
  for (let j = 0; j < rows; j++) {
    const p = P[j % N], q0 = closed ? P[(j - 1 + N) % N] : P[max(0, j - 1)], q1 = closed ? P[(j + 1) % N] : P[min(N - 1, j + 1)];
    const t = q1.clone().sub(q0).normalize(), n = new THREE.Vector3().crossVectors(t, B).normalize();
    if (j) L += p.distanceTo(P[(j - 1) % N]);
    frames.push({ p, t, n });
    for (let i = 0; i <= S; i++) {
      const s = section[i % S]; vert(p, n, s);
      nor.push(n.x * s.nx + B.x * s.ny, n.y * s.nx + B.y * s.ny, n.z * s.nx + B.z * s.ny); uv.push(per[i], L);
    }
  }
  gridIndex(rows - 1, S, S + 1, idx);
  if (!closed) for (const [f, k] of [[frames[0], -1], [frames[N - 1], 1]]) {
    const base = pos.length / 3;
    section.forEach((s) => { vert(f.p, f.n, s); nor.push(f.t.x * k, f.t.y * k, f.t.z * k); uv.push(s.x, s.y); });
    pos.push(f.p.x, f.p.y, f.p.z); nor.push(f.t.x * k, f.t.y * k, f.t.z * k); uv.push(0, 0);
    for (let i = 0; i < S; i++) idx.push(base + i, base + ((i + 1) % S), base + S);
  }
  return build(pos, nor, uv, idx);
}
export const curve = (pts, n = 80, closed = false, tension = 0.5) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', tension).getSpacedPoints(n).slice(0, closed ? n : n + 1);
export const arc = (rx, ry, a0, a1, n = 90, map = (x, y) => [x, y, 0]) => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * PI) / 180; return map(rx * cos(a), ry * sin(a)); });
export function tube(pts, r, n = 160, closed = false) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))), closed, 'catmullrom', 0.5);
  const g = new THREE.TubeGeometry(c, n, r, 24, closed), L = c.getLength(), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * 2 * PI * r, uv.getX(i) * L);
  return g;
}
/** Flat face with 0-1 UVs, for screens and printed graphics. */
export function face(w, h, r = 0) {
  const g = loft(rr(w, h, r, 16), [{ x: 0, y: 0, nx: 1, ny: 0 }], { capStart: false }), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + 0.5, uv.getY(i) / h + 0.5);
  return g;
}

/* ---------- scene helpers ---------- */
export function mesh(geo, material, pos = [0, 0, 0], rot = [0, 0, 0], scale) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos); m.rotation.set(...rot);
  if (scale) m.scale.set(...(Array.isArray(scale) ? scale : [scale, scale, scale]));
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function group(...children) { const g = new THREE.Group(); children.flat(Infinity).filter(Boolean).forEach((c) => g.add(c)); return g; }
export function put(child, pos = [0, 0, 0], rot = [0, 0, 0], scale) { const w = group(child); w.position.set(...pos); w.rotation.set(...rot); if (scale) w.scale.setScalar(scale); return w; }
/** Wraps an object so its lowest point sits on y = 0. */
export function ground(g, pos = [0, 0, 0], rotY = 0) { g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g, true); const w = group(g); g.position.y -= b.min.y; return put(w, pos, [0, rotY, 0]); }
export function instances(geo, material, matrices) {
  const m = new THREE.InstancedMesh(geo, material, matrices.length);
  matrices.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = m.receiveShadow = true; return m;
}
export const at = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));

/* ---------- textures ---------- */
export function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
export function texture(c, { color = true, tile } = {}) {
  const t = new THREE.CanvasTexture(c); t.anisotropy = 16;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  if (tile) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / tile[0], 1 / tile[1]); }
  return t;
}
let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const memo = {};
const once = (k, f) => (memo[k] ??= f());
export const tex = {
  grain: () => once('grain', () => texture(canvas(512, 512, (x, w, h) => {
    const d = x.createImageData(w, h);
    for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 118 + rnd() * 20; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0);
  }), { color: false, tile: [4, 4] })),
  leather: () => once('leather', () => texture(canvas(512, 512, (x, w, h) => {
    x.fillStyle = '#999'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const px = rnd() * w, py = rnd() * h, r = 4 + rnd() * 8;
      for (const ox of [0, w, -w]) for (const oy of [0, h, -h]) {
        const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, r);
        g.addColorStop(0, 'rgba(210,210,210,.55)'); g.addColorStop(0.8, 'rgba(90,90,90,.35)'); g.addColorStop(1, 'rgba(90,90,90,0)');
        x.fillStyle = g; x.fillRect(px + ox - r, py + oy - r, r * 2, r * 2);
      }
    }
  }), { color: false, tile: [2.2, 2.2] })),
  weave: (size = 0.32) => once('weave' + size, () => texture(canvas(256, 256, (x) => {
    x.fillStyle = '#222'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const v = (i + j) % 2, cx = i * 64 + 32, cy = j * 64 + 32;
      const g = v ? x.createLinearGradient(cx - 32, 0, cx + 32, 0) : x.createLinearGradient(0, cy - 32, 0, cy + 32);
      g.addColorStop(0, '#444'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, '#444');
      x.fillStyle = g; x.beginPath(); x.roundRect(cx - (v ? 25 : 32), cy - (v ? 32 : 25), v ? 50 : 64, v ? 64 : 50, 16); x.fill();
    }
  }), { color: false, tile: [size, size] })),
  braid: (size = 0.3) => once('braid' + size, () => texture(canvas(256, 256, (x) => {
    x.fillStyle = '#333'; x.fillRect(0, 0, 256, 256); x.lineWidth = 34; x.lineCap = 'round';
    for (let j = -2; j < 6; j++) for (let i = 0; i < 2; i++) {
      const y = j * 64, l = i * 128, g = x.createLinearGradient(0, y, 0, y + 90);
      g.addColorStop(0, '#777'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, '#666');
      x.strokeStyle = g; x.beginPath();
      if (i) { x.moveTo(l + 14, y + 78); x.lineTo(l + 114, y + 14); } else { x.moveTo(l + 14, y + 14); x.lineTo(l + 114, y + 78); }
      x.stroke();
    }
  }), { color: false, tile: [size, size] })),
  dots: (pitch = 0.3, k = 0.3) => once('dots' + pitch + k, () => texture(canvas(128, 128, (x) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#0a0a0a';
    for (const [a, b] of [[32, 32], [96, 96]]) { x.beginPath(); x.arc(a, b, 64 * k, 0, 7); x.fill(); }
  }), { tile: [pitch, pitch] })),
  wood: (a, b) => once('wood' + a, () => texture(canvas(1024, 1024, (x, w, h) => {
    x.fillStyle = a; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const y = rnd() * h, amp = 4 + rnd() * 16, ph = rnd() * 6;
      x.strokeStyle = b; x.globalAlpha = 0.05 + rnd() * 0.16; x.lineWidth = 0.6 + rnd() * 3.4; x.beginPath();
      for (let t = 0; t <= w; t += 32) x.lineTo(t, y + sin((t / w) * 2 * PI + ph) * amp + sin((t / w) * 4 * PI) * 3);
      x.stroke();
    }
    x.globalAlpha = 0.28;
    for (let i = 0; i < 1800; i++) { x.fillStyle = b; x.fillRect(rnd() * w, rnd() * h, 10 + rnd() * 34, 1.2); }
  }), { tile: [22, 22] })),
};

/* ---------- materials ---------- */
const P = (o) => new THREE.MeshPhysicalMaterial(o);
const tint = (c, k) => new THREE.Color(c).lerp(new THREE.Color('#fff'), k);
const WOOD = { oak: ['#c9a477', '#8a6238'], walnut: ['#6b4a33', '#33200f'], ash: ['#dcc7a6', '#a88a60'] };
export const mat = {
  plastic: (c, rough = 0.5) => P({ color: c, roughness: rough, bumpMap: tex.grain(), bumpScale: 0.25 }),
  gloss: (c) => P({ color: c, roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.06 }),
  soft: (c) => P({ color: c, roughness: 0.72, sheen: 0.25, sheenRoughness: 0.6, sheenColor: tint(c, 0.4), bumpMap: tex.grain(), bumpScale: 0.35 }),
  metal: (c, rough = 0.3) => P({ color: c, metalness: 1, roughness: rough }),
  anodized: (c, rough = 0.42) => P({ color: tint(c, 0.12), metalness: 0.82, roughness: rough, bumpMap: tex.grain(), bumpScale: 0.12 }),
  glass: (c = '#0b0b0d') => P({ color: c, roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.03 }),
  satinGlass: (c) => P({ color: c, roughness: 0.34, metalness: 0.08, clearcoat: 0.35, clearcoatRoughness: 0.3 }),
  tinted: (c, o = 0.6) => P({ color: c, roughness: 0.05, transparent: true, opacity: o, clearcoat: 1 }),
  leather: (c) => P({ color: c, roughness: 0.58, bumpMap: tex.leather(), bumpScale: 1.2 }),
  fabric: (c, s) => P({ color: c, roughness: 0.95, bumpMap: tex.weave(s), bumpScale: 2.6, sheen: 0.5, sheenRoughness: 0.5, sheenColor: tint(c, 0.25) }),
  braid: (c, s) => P({ color: c, roughness: 0.8, bumpMap: tex.braid(s), bumpScale: 3 }),
  perforated: (c, pitch, k, metal = 0.6) => P({ color: c, map: tex.dots(pitch, k), metalness: metal, roughness: 0.45 }),
  wood: (kind = 'oak') => P({ map: tex.wood(...WOOD[kind]), roughness: 0.55 }),
  glow: (c, i = 1) => P({ color: '#fff', emissive: c, emissiveIntensity: i, roughness: 0.35 }),
  screen: (cv, i = 1) => P({ color: '#050506', emissive: '#fff', emissiveMap: texture(cv), emissiveIntensity: i, roughness: 0.08, clearcoat: 0.6, clearcoatRoughness: 0.02 }),
};
/** Printed wordmark on a transparent plane. */
export function print(text, w, h, color = '#fff', { weight = 600, size = 0.62, spacing = 0, opacity = 1 } = {}) {
  const alpha = canvas(1024, Math.round((1024 * h) / w), (x, W, H) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.letterSpacing = `${spacing * H * size}px`; x.font = `${weight} ${H * size}px Manrope, "Segoe UI", sans-serif`; x.fillText(text, W / 2, H * 0.54);
  });
  const m = mesh(face(w, h), new THREE.MeshPhysicalMaterial({ color, alphaMap: texture(alpha, { color: false }), transparent: true, opacity, roughness: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.castShadow = false; m.userData.noFit = true;
  return m;
}
export const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
