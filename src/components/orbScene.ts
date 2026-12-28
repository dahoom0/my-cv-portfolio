import * as THREE from 'three';

export type Focus = -1 | 0 | 1 | 2; // none, security, AI, cloud

// The shaders write screen colours directly, so skip the linear conversion
THREE.ColorManagement.enabled = false;

const COLORS = ['#2b6bff', '#9a7dff', '#35e0ff'].map((c) => new THREE.Color(c));
const HUBS = [
  new THREE.Vector3(-0.72, 0.42, 0.62),
  new THREE.Vector3(0.74, 0.42, 0.56),
  new THREE.Vector3(0.02, -0.8, 0.6),
].map((v) => v.normalize());

// Shared by points and lines so both ripple together
const MOVE = /* glsl */ `
  uniform float uTime; uniform vec3 uMouse; uniform float uFocus;
  attribute float aZone;
  varying vec3 vColor; varying float vLit;
  vec3 move(vec3 p) {
    vec3 n = normalize(p);
    float w = sin(n.x * 4. + uTime * .7) * sin(n.y * 5. - uTime * .5) * sin(n.z * 4. + uTime * .6);
    p += n * w * .09;
    vec3 d = p - uMouse;
    p += normalize(d) * .26 * exp(-dot(d, d) * 5.);
    return p;
  }
  float lit() { return uFocus < -.5 ? 1. : (abs(aZone - uFocus) < .5 ? 1.75 : .22); }
`;

export function createOrb(canvas: HTMLCanvasElement, count: number) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20);
  camera.position.z = 3.75;
  const group = new THREE.Group();
  scene.add(group);

  const pts: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  const core = Math.floor(count * 0.16);
  for (let i = 0; i < count; i++) {
    const inner = i < core;
    const n = inner ? core : count - core;
    const k = inner ? i : i - core;
    const y = 1 - (2 * (k + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const radius = inner ? 0.42 : 1 + (Math.random() - 0.5) * 0.1;
    pts.push(new THREE.Vector3(Math.cos(golden * k) * r, y, Math.sin(golden * k) * r).multiplyScalar(radius));
  }
  const zoneOf = (p: THREE.Vector3) => {
    const n = p.clone().normalize();
    const d = HUBS.map((h) => h.dot(n));
    return d.indexOf(Math.max(...d));
  };
  const zones = pts.map(zoneOf);

  const pos: number[] = [], zone: number[] = [], col: number[] = [], size: number[] = [], seed: number[] = [];
  const addPoint = (p: THREE.Vector3, z: number, s: number) => {
    pos.push(p.x, p.y, p.z); zone.push(z); size.push(s); seed.push(Math.random());
    const c = COLORS[z]; col.push(c.r, c.g, c.b);
  };
  pts.forEach((p, i) => addPoint(p, zones[i], Math.random() < 0.07 ? 5 : 1 + Math.random()));
  HUBS.forEach((h, z) => addPoint(h.clone().multiplyScalar(1.04), z, 24));

  const uniforms = {
    uTime: { value: 0 }, uMouse: { value: new THREE.Vector3(9, 9, 9) }, uFocus: { value: -1 },
    uScale: { value: 1 },
  };
  const attr = (g: THREE.BufferGeometry, name: string, data: number[], n: number) =>
    g.setAttribute(name, new THREE.Float32BufferAttribute(data, n));

  const pg = new THREE.BufferGeometry();
  attr(pg, 'position', pos, 3); attr(pg, 'aZone', zone, 1); attr(pg, 'aColor', col, 3); attr(pg, 'aSize', size, 1); attr(pg, 'aSeed', seed, 1);
  const pm = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: MOVE + /* glsl */ `
      attribute vec3 aColor; attribute float aSize; attribute float aSeed; uniform float uScale;
      void main() {
        vec4 mv = modelViewMatrix * vec4(move(position), 1.);
        float depth = smoothstep(-4.9, -2.7, mv.z);
        vLit = lit() * mix(.16, 1., depth) * (.7 + .3 * sin(uTime * 1.6 + aSeed * 40.));
        vColor = mix(aColor, vec3(1.), aSize > 3. ? .45 : .08);
        gl_PointSize = (aSize * 1.5 + 2.6) * uScale * 3.75 / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vColor; varying float vLit;
      void main() {
        float d = length(gl_PointCoord - .5) * 2.;
        float a = pow(max(0., 1. - d), 1.5);
        gl_FragColor = vec4(vColor * vLit, a);
      }`,
  });
  group.add(new THREE.Points(pg, pm));

  // Connections: each point to its nearest neighbours, plus arcs from hub to hub through the core
  const lp: number[] = [], lz: number[] = [], lc: number[] = [], lt: number[] = [], ls: number[] = [];
  const addLine = (a: THREE.Vector3, b: THREE.Vector3, za: number, zb: number, t0: number, t1: number, s: number) => {
    lp.push(a.x, a.y, a.z, b.x, b.y, b.z); lz.push(za, zb); lt.push(t0, t1); ls.push(s, s);
    for (const z of [za, zb]) { const c = COLORS[z]; lc.push(c.r, c.g, c.b); }
  };
  for (let i = 0; i < pts.length; i++) {
    let a = -1, b = -1, da = 9, db = 9;
    for (let j = i + 1; j < pts.length; j++) {
      const d = pts[i].distanceToSquared(pts[j]);
      if (d < da) { b = a; db = da; a = j; da = d; } else if (d < db) { b = j; db = d; }
    }
    if (a > 0 && da < 0.06) addLine(pts[i], pts[a], zones[i], zones[a], 0, 1, Math.random());
    if (b > 0 && db < 0.06) addLine(pts[i], pts[b], zones[i], zones[b], 0, 1, Math.random());
  }
  HUBS.forEach((h, z) => {
    for (const other of [(z + 1) % 3]) {
      for (let k = 0; k < 5; k++) {
        const mid = new THREE.Vector3((Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7);
        const curve = new THREE.QuadraticBezierCurve3(h.clone(), mid, HUBS[other].clone());
        const p = curve.getPoints(28), s = 2 + Math.random();
        for (let i = 0; i < 28; i++) addLine(p[i], p[i + 1], i < 14 ? z : other, i < 14 ? z : other, i / 28, (i + 1) / 28, s);
      }
    }
  });
  const lg = new THREE.BufferGeometry();
  attr(lg, 'position', lp, 3); attr(lg, 'aZone', lz, 1); attr(lg, 'aColor', lc, 3); attr(lg, 'aT', lt, 1); attr(lg, 'aSeed', ls, 1);
  const lm = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: MOVE + /* glsl */ `
      attribute vec3 aColor; attribute float aT; attribute float aSeed; varying float vT; varying float vSeed;
      void main() {
        vec4 mv = modelViewMatrix * vec4(move(position), 1.);
        vLit = lit() * mix(.07, .42, smoothstep(-4.8, -2.7, mv.z));
        vColor = aColor; vT = aT; vSeed = aSeed;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec3 vColor; varying float vLit; varying float vT; varying float vSeed;
      void main() {
        float arc = step(2., vSeed);
        float head = fract(uTime * mix(.35, .22, arc) + vSeed * 7.);
        float pulse = exp(-pow((vT - head) * mix(3., 14., arc), 2.)) * mix(step(.86, vSeed), 1., arc);
        gl_FragColor = vec4(mix(vColor, vec3(1.), pulse * .5), vLit * (mix(.75, .35, arc) + pulse * 2.4));
      }`,
  });
  group.add(new THREE.LineSegments(lg, lm));

  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const target = { x: 0, y: 0, active: false };
  const plane = new THREE.Vector3();
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    uniforms.uScale.value = renderer.getPixelRatio() * Math.max(0.8, h / 620);
  };
  resize();
  const render = (t: number) => {
    uniforms.uTime.value = t;
    group.rotation.y += (Math.sin(t * 0.16) * 0.4 + target.x * 0.45 - group.rotation.y) * 0.05;
    group.rotation.x += (-target.y * 0.3 - group.rotation.x) * 0.05;
    if (target.active) {
      plane.set(target.x * 1.05 * camera.aspect, target.y * 1.05, 0.75);
      group.updateMatrixWorld(); group.worldToLocal(plane);
    } else plane.set(5, 5, 5);
    uniforms.uMouse.value.lerp(plane, 0.09);
    renderer.render(scene, camera);
  };
  return {
    resize, render,
    pointer(x: number, y: number, active: boolean) { target.x = x; target.y = y; target.active = active; },
    focus(z: Focus) { uniforms.uFocus.value = z; },
    dispose() { pg.dispose(); lg.dispose(); pm.dispose(); lm.dispose(); renderer.dispose(); },
  };
}
