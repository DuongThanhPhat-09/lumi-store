// Progressive studio renderer.
// Every image is the average of many frames. Each frame samples a different point on the
// softbox, sky dome and camera lens, which yields soft shadows, ambient occlusion,
// depth of field and anti-aliasing without a path tracer.
import * as THREE from 'three';

const IBL_DIFFUSE = 0.22; // the sampled dome replaces most of the (unoccluded) ambient term
THREE.ShaderChunk.lights_fragment_maps = THREE.ShaderChunk.lights_fragment_maps.replace(
  'iblIrradiance += getIBLIrradiance( geometryNormal );',
  `iblIrradiance += getIBLIrradiance( geometryNormal ) * ${IBL_DIFFUSE.toFixed(2)};`,
);

// Glossy surfaces take their highlights from the reflection map only. Otherwise every light
// sample would show up as a separate dot in the mirror-like lobe.
THREE.ShaderChunk.lights_physical_pars_fragment = THREE.ShaderChunk.lights_physical_pars_fragment
  .replace('clearcoatSpecularDirect += ccIrradiance', 'clearcoatSpecularDirect += 0.0 * ccIrradiance')
  .replace('reflectedLight.directSpecular += irradiance * specularBRDF', 'reflectedLight.directSpecular += smoothstep(0.3, 0.55, material.roughness) * irradiance * specularBRDF');

export const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setPixelRatio(1);
renderer.autoClear = false;

/* ---------- studio environment used for reflections ---------- */
function panel(scene, w, h, pos, intensity, color = '#ffffff') {
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.set(...pos);
  mesh.lookAt(0, 0, 0);
  scene.add(mesh);
}

const envCache = new Map();
export function environment(kind = 'studio') {
  if (envCache.has(kind)) return envCache.get(kind);
  const s = new THREE.Scene();
  const room = { studio: ['#b9b8b6', '#8d8c8a'], dark: ['#1c1c22', '#101014'], warm: ['#b5a89a', '#8a7d70'] }[kind];
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { a: { value: new THREE.Color(room[0]) }, b: { value: new THREE.Color(room[1]) } },
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 a,b; varying vec3 p; void main(){ gl_FragColor = vec4(mix(b,a,smoothstep(-.4,.7,p.y)),1.); }',
  })));
  if (kind === 'dark') {
    panel(s, 6, 34, [-26, 8, 10], 9, '#fff4e8');
    panel(s, 4, 30, [24, 6, -12], 7, '#cfd4ff');
    panel(s, 26, 8, [0, 28, 2], 4);
  } else {
    panel(s, 22, 26, [-26, 14, 12], 4.2);
    panel(s, 9, 32, [28, 8, 6], 2.6);
    panel(s, 30, 16, [0, 30, -4], 3.4);
    panel(s, 7, 26, [10, 4, -30], 2.4);
    panel(s, 9, 20, [-30, 0, -10], 0.02); // black flags give edges definition
    panel(s, 10, 22, [14, -2, 30], 0.03);
  }
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.045, 0.1, 100, { size: 512 }).texture;
  envCache.set(kind, tex);
  return tex;
}

/* ---------- fullscreen passes ---------- */
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
quad.frustumCulled = false;
const quadScene = new THREE.Scene();
quadScene.add(quad);
const VERT = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy,0.,1.); }';
const addMat = new THREE.ShaderMaterial({
  uniforms: { t: { value: null }, w: { value: 1 } },
  vertexShader: VERT,
  fragmentShader: 'uniform sampler2D t; uniform float w; varying vec2 u; void main(){ gl_FragColor = min(texture2D(t,u), vec4(24.))*w; }',
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true,
});
const outMat = new THREE.ShaderMaterial({
  uniforms: { t: { value: null }, exposure: { value: 1 } },
  vertexShader: VERT, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
  fragmentShader: `
    uniform sampler2D t; uniform float exposure; varying vec2 u;
    vec3 neutral(vec3 c){ // Khronos PBR Neutral: keeps product colours true
      float s = .8 - .04, d = .15, x = min(c.r,min(c.g,c.b));
      float o = .45*(x < .08 ? x - 6.25*x*x : .04); c -= o;
      float p = max(c.r,max(c.g,c.b)); if(p < s) return c;
      float k = 1.-s, np = 1. - k*k/(p + k - s); c *= np/p;
      float g = 1. - 1./(d*(p-np)+1.); return mix(c, vec3(np), g);
    }
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      vec4 s = texture2D(t,u); float a = clamp(s.a,0.,1.);
      vec3 c = a > .0005 ? s.rgb/a : vec3(0.);
      c = neutral(c*exposure);
      c = mix(12.92*c, 1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055, step(.0031308,c));
      float shade = 1. - smoothstep(0., .002, max(s.r, max(s.g, s.b))); // pure shadow: deepen contact, lighten falloff
      a = mix(a, a*(.34 + .66*a), shade);
      gl_FragColor = vec4(c + step(.999, s.a)*(hash(gl_FragCoord.xy)-.5)/255., a);
    }`,
});

/* ---------- sampling helpers ---------- */
const r2 = (i, o = 0) => [(0.5 + o + i * 0.7548776662466927) % 1, (0.5 + o * 1.7 + i * 0.5698402909980532) % 1];
const disk = ([a, b]) => [Math.sqrt(a) * Math.cos(b * 2 * Math.PI), Math.sqrt(a) * Math.sin(b * 2 * Math.PI)];
const rad = THREE.MathUtils.degToRad;

/** Exact perspective fit: camera position/target such that all vertices fill `fill` of the frame. */
function fitCamera(cam, objects, { az, el, fill = 0.8, shift = [0, 0], dist = 1 }) {
  const a = rad(az), e = rad(el);
  const back = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
  const right = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a));
  const up = new THREE.Vector3().crossVectors(back, right);
  const ty = Math.tan(rad(cam.fov / 2)) * fill, tx = ty * cam.aspect;
  const m = [-1e9, -1e9, -1e9, -1e9], v = new THREE.Vector3(), im = new THREE.Matrix4(), t = new THREE.Matrix4();
  for (const o of objects) o.traverse((n) => {
    if (!n.isMesh || n.userData.noFit) return;
    const p = n.geometry.attributes.position, count = n.isInstancedMesh ? n.count : 1;
    const step = n.isInstancedMesh ? Math.max(1, p.count >> 4) : Math.max(1, Math.floor(p.count / 3000));
    for (let k = 0; k < count; k++) {
      im.copy(n.matrixWorld);
      if (n.isInstancedMesh) { n.getMatrixAt(k, t); im.multiply(t); }
      for (let i = 0; i < p.count; i += step) {
        v.fromBufferAttribute(p, i).applyMatrix4(im);
        const x = v.dot(right), y = v.dot(up), z = v.dot(back);
        m[0] = Math.max(m[0], x + tx * z); m[1] = Math.max(m[1], -x + tx * z);
        m[2] = Math.max(m[2], y + ty * z); m[3] = Math.max(m[3], -y + ty * z);
      }
    }
  });
  const D = Math.max((m[0] + m[1]) / (2 * tx), (m[2] + m[3]) / (2 * ty)) * dist;
  const cx = (m[0] - m[1]) / 2 - shift[0] * D * tx, cy = (m[2] - m[3]) / 2 - shift[1] * D * ty;
  const target = right.clone().multiplyScalar(cx).addScaledVector(up, cy);
  return { pos: target.clone().addScaledVector(back, D), target, right, up };
}

const LIGHTS = { key: [-0.75, 1.15, 0.7], keySize: 0.62, keyI: 2.5, keyC: '#fffaf4', domeI: 2.35, domeC: '#f6f7ff', fill: 0.3 };

/**
 * Renders `group` and returns raw RGBA pixels (straight alpha, bottom-up).
 * With `backdrop: false` the floor only receives shadow and the image stays transparent.
 */
export function shoot(group, opt) {
  const { width, height, samples = 220, view, env = 'studio', envI = 1, backdrop = false, exposure = 1, wall = false, shadow = 0.82 } = opt;
  const L = { ...LIGHTS, ...opt.lights };
  const scene = new THREE.Scene();
  scene.environment = environment(env);
  scene.environmentIntensity = envI;
  scene.add(group);
  group.updateMatrixWorld(true);

  const bounds = new THREE.Box3();
  group.traverse((n) => { if (n.isMesh && !n.userData.noFit) { n.geometry.computeBoundingBox(); if (n.isInstancedMesh) { n.computeBoundingBox(); bounds.union(n.boundingBox.clone().applyMatrix4(n.matrixWorld)); } else bounds.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld)); } });
  const center = opt.center ? new THREE.Vector3(...opt.center) : bounds.getCenter(new THREE.Vector3());
  const R = (opt.radius ?? bounds.getSize(new THREE.Vector3()).length() / 2) * 1.05;

  if (!backdrop) {
    const mat = new THREE.ShadowMaterial({ opacity: shadow, color: 0x000000 });
    // fade the shadow with distance so it never reaches the edge of the frame
    mat.onBeforeCompile = (s) => {
      s.uniforms.uC = { value: center }; s.uniforms.uR = { value: R };
      s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position,1.)).xyz;');
      s.fragmentShader = 'varying vec3 vW; uniform vec3 uC; uniform float uR;\n' + s.fragmentShader.replace('opacity * ( 1.0 - getShadowMask() )', `opacity * ( 1.0 - getShadowMask() ) * (1. - smoothstep(.55, 1.45, length((vW-uC)${wall ? '.xy' : '.xz'})/uR))`);
    };
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(R * 40, R * 40), mat);
    if (wall) floor.position.z = bounds.min.z - 0.001;
    else { floor.rotation.x = -Math.PI / 2; floor.position.y = bounds.min.y - 0.001; }
    floor.receiveShadow = true;
    scene.add(floor);
  }

  const mkLight = (color) => {
    const l = new THREE.DirectionalLight(color, 1);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const c = l.shadow.camera, S = R * (opt.shadowScale ?? 1.25);
    c.left = c.bottom = -S; c.right = c.top = S; c.near = 0.1; c.far = R * 12;
    l.shadow.bias = -0.0002; l.shadow.normalBias = R * 0.0009; l.shadow.radius = 3;
    l.target.position.copy(center);
    scene.add(l, l.target);
    return l;
  };
  const key = mkLight(L.keyC), dome = mkLight(L.domeC);
  scene.add(new THREE.HemisphereLight('#ffffff', L.bounce ?? '#e9e6e0', L.fill));

  const cam = new THREE.PerspectiveCamera(view.fov ?? 22, width / height, 0.5, 5000);
  let fit;
  if (view.pos) {
    const pos = new THREE.Vector3(...view.pos), target = new THREE.Vector3(...view.target);
    const back = pos.clone().sub(target).normalize();
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), back).normalize();
    fit = { pos, target, right, up: new THREE.Vector3().crossVectors(back, right) };
  } else {
    const f = view.focus && group.getObjectByName(view.focus);
    fit = fitCamera(cam, [f || group], view);
  }
  const viewDir = fit.target.clone().sub(fit.pos).normalize();
  const focusD = (view.focusAt ? new THREE.Vector3(...view.focusAt) : fit.target).clone().sub(fit.pos).dot(viewDir);
  const cd = fit.pos.distanceTo(center);
  cam.near = Math.max(0.3, cd - R * 6); cam.far = cd + R * 60;

  const rt = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples: 4 });
  const acc = new THREE.WebGLRenderTarget(width, height, { type: THREE.FloatType, depthBuffer: false });
  renderer.setClearColor(0x000000, 0);
  renderer.setRenderTarget(acc); renderer.clear();

  const keyDir = new THREE.Vector3(...L.key).normalize();
  const kx = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0.01), keyDir).normalize();
  const ky = new THREE.Vector3().crossVectors(keyDir, kx);
  cam.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fit.right, fit.up, viewDir.clone().negate()));
  const pxPerUnit = height / (2 * Math.tan(rad(cam.fov / 2)) * focusD);
  const ap = view.aperture ?? 0;
  for (let i = 0; i < samples; i++) {
    const [a, b] = disk(r2(i));
    key.position.copy(keyDir).addScaledVector(kx, a * L.keySize).addScaledVector(ky, b * L.keySize).normalize().multiplyScalar(R * 5).add(center);
    key.intensity = L.keyI;
    const [c, d] = disk(r2(i, 0.37));
    const h = Math.sqrt(Math.max(0.02, 1 - c * c - d * d));
    if (wall) dome.position.set(c, d * 0.7 + 0.3, h); else dome.position.set(c, h, d);
    dome.position.normalize().multiplyScalar(R * 5).add(center);
    dome.intensity = L.domeI * Math.min(2.2, 0.62 / Math.max(h, 0.28)); // undo the cosine weighting

    // move across the lens and shear the frustum so the focal plane stays fixed
    const [lx, ly] = disk(r2(i, 0.71)), [jx, jy] = r2(i, 0.13);
    cam.position.copy(fit.pos).addScaledVector(fit.right, lx * ap).addScaledVector(fit.up, ly * ap);
    cam.setViewOffset(width, height, jx - 0.5 - lx * ap * pxPerUnit, jy - 0.5 + ly * ap * pxPerUnit, width, height);
    cam.updateMatrixWorld();

    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam);
    addMat.uniforms.t.value = rt.texture; addMat.uniforms.w.value = 1 / samples; quad.material = addMat;
    renderer.setRenderTarget(acc); renderer.render(quadScene, quadCam);
  }
  const out = new THREE.WebGLRenderTarget(width, height, { depthBuffer: false });
  outMat.uniforms.t.value = acc.texture; outMat.uniforms.exposure.value = exposure; quad.material = outMat;
  renderer.setRenderTarget(out); renderer.clear(); renderer.render(quadScene, quadCam);
  const px = new Uint8Array(width * height * 4);
  renderer.readRenderTargetPixels(out, 0, 0, width, height, px);
  renderer.setRenderTarget(null);
  for (const t of [rt, acc, out]) t.dispose();
  key.dispose(); dome.dispose();
  group.traverse((n) => { if (n.isMesh) n.geometry.dispose(); });
  return px;
}
