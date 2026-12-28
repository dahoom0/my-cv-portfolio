import * as THREE from 'three';

THREE.ColorManagement.enabled = false; // the shaders write screen colours directly

/** Shapes the particles can take. The order matches the shader attributes aP0 to aP6. */
export const SHAPES = ['orb', 'ai', 'security', 'cloud', 'field', 'tower', 'portal'] as const;
export type Shape = (typeof SHAPES)[number];
export type Place = 'hero' | 'about' | 'ai' | 'security' | 'cloud' | 'skills' | 'projects' | 'experience' | 'contact';

type V = THREE.Vector3;
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;

// Seeded random, so the world looks the same on every visit
let s0 = 7;
const rnd = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; };
const span = (r: number) => (rnd() - 0.5) * 2 * r;
const onSphere = () => { const y = span(1), a = rnd() * TAU, r = Math.sqrt(1 - y * y); return v(Math.cos(a) * r, y, Math.sin(a) * r); };
const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];

type Edge = [V, V];
type Curve = [V, V, V];
type Form = { point: (i: number, n: number) => V; edges: Edge[]; curves: Curve[] };

function orb(count: number): Form {
  const fold = (d: V) => 1.5 + 0.1 * Math.sin(d.x * 7 + 3 * Math.sin(d.y * 4)) * Math.cos(d.z * 6 + 2 * Math.sin(d.x * 5));
  const nodes: V[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count, r = Math.sqrt(1 - y * y);
    const d = v(Math.cos(golden * i) * r + span(0.04), y + span(0.04), Math.sin(golden * i) * r + span(0.04)).normalize();
    nodes.push(d.multiplyScalar(fold(d)));
  }
  const edges: Edge[] = [];
  nodes.forEach((p, i) => {
    const near: [number, V][] = [];
    for (let j = i + 1; j < Math.min(nodes.length, i + 260); j++) { const d = p.distanceToSquared(nodes[j]); if (d < 0.05) near.push([d, nodes[j]]); }
    near.sort((a, b) => a[0] - b[0]).slice(0, 3).forEach(([, q]) => edges.push([p, q]));
  });
  const curves: Curve[] = Array.from({ length: 46 }, () => {
    const a = pick(nodes), b = pick(nodes);
    return [a, a.clone().add(b).multiplyScalar(0.12).add(v(span(0.35), span(0.35), span(0.35))), b];
  });
  return {
    edges, curves,
    point(i, n) {
      const k = i / n;
      if (k < 0.2) return pick(nodes).clone().add(v(span(0.012), span(0.012), span(0.012)));
      if (k < 0.62) { const [a, b] = pick(edges); return a.clone().lerp(b, rnd()); }
      if (k < 0.78) { const [a, m, b] = pick(curves); return new THREE.QuadraticBezierCurve3(a, m, b).getPoint(rnd()).add(v(span(0.02), span(0.02), span(0.02))); }
      if (k < 0.9) return onSphere().multiplyScalar(0.42 + rnd() * 0.16);
      return onSphere().multiplyScalar(1.62 + rnd() * rnd() * 1.1);
    },
  };
}

function ai(): Form {
  const layers = [6, 10, 14, 10, 5].map((n, l) =>
    Array.from({ length: n }, (_, i) => {
      const ring = i / n, a = ring * TAU + l * 0.5, r = n > 6 && i % 2 ? 0.55 : 1;
      return v(-1.75 + l * 0.875, Math.sin(a) * r * (0.75 + n * 0.045), Math.cos(a) * r * (0.45 + n * 0.035));
    }));
  const edges: Edge[] = [];
  layers.slice(0, -1).forEach((layer, l) => layer.forEach((a) =>
    layers[l + 1].map((b) => [a.distanceTo(b) + rnd() * 0.5, b] as const).sort((x, y) => x[0] - y[0]).slice(0, 4).forEach(([, b]) => edges.push([a, b]))));
  const all = layers.flat();
  return {
    edges, curves: edges.filter((_, i) => i % 2 === 0).map(([a, b]) => [a, a.clone().lerp(b, 0.5), b]),
    point(i, n) {
      const k = i / n;
      if (k < 0.56) return onSphere().multiplyScalar(0.075 + rnd() * 0.02).add(pick(all));
      if (k < 0.9) { const [a, b] = pick(edges); return a.clone().lerp(b, rnd()); }
      return v(span(2.4), span(1.7), span(1.4));
    },
  };
}

function security(): Form {
  const top = 1.45, low = -1.75, shoulder = 0.35;
  const half = (y: number) => (y > shoulder ? 1.3 : 1.3 * Math.pow(Math.max(0, Math.cos(((shoulder - y) / (shoulder - low)) * (Math.PI / 2))), 0.72));
  const roof = (x: number) => top - 0.2 * Math.pow(Math.abs(x) / 1.3, 1.4);
  const lift = (x: number, y: number) => 0.5 * (1 - Math.pow(x / 1.35, 2)) * (1 - Math.pow((y + 0.1) / 2.3, 2)) - 0.1;
  const inside = (x: number, y: number) => y > low && y < roof(x) && Math.abs(x) < half(y);
  // Honeycomb clipped to the shield
  const edges: Edge[] = [];
  const R = 0.17;
  for (let q = -8; q <= 8; q++) for (let r = -13; r <= 13; r++) {
    const cx = R * Math.sqrt(3) * (q + (r & 1) / 2), cy = R * 1.5 * r;
    const c = Array.from({ length: 6 }, (_, k) => [cx + R * Math.cos(Math.PI / 6 + (k * Math.PI) / 3), cy + R * Math.sin(Math.PI / 6 + (k * Math.PI) / 3)]);
    for (let k = 0; k < 3; k++) {
      const [a, b] = [c[k], c[k + 1]];
      if (inside(a[0], a[1]) && inside(b[0], b[1])) edges.push([v(a[0], a[1], lift(a[0], a[1])), v(b[0], b[1], lift(b[0], b[1]))]);
    }
  }
  const rim: V[] = [];
  for (let i = 0; i <= 60; i++) { const y = low + ((roof(1.3) - low) * i) / 60; rim.push(v(half(y), y, lift(half(y), y))); }
  for (let i = 1; i < 40; i++) { const x = 1.3 - (2.6 * i) / 40; rim.push(v(x, roof(x), lift(x, roof(x)))); }
  for (let i = 60; i >= 0; i--) { const y = low + ((roof(1.3) - low) * i) / 60; rim.push(v(-half(y), y, lift(half(y), y))); }
  rim.forEach((p, i) => i && edges.push([rim[i - 1], p]));
  const lock = (): V => {
    if (rnd() < 0.45) { const a = rnd() * Math.PI, r = 0.21 + span(0.02); return v(Math.cos(a) * r, 0.2 + Math.sin(a) * r, 0.62); }
    return v(span(0.3), -0.02 + span(0.2), 0.62 + span(0.03));
  };
  const curves: Curve[] = Array.from({ length: 44 }, () => {
    const a = rnd() * TAU, far = v(Math.cos(a) * 3, Math.sin(a) * 2.4, 1 + rnd()), hit = pick(rim);
    return [far, far.clone().lerp(hit, 0.5).add(v(span(0.5), span(0.5), 0.3)), hit];
  });
  return {
    edges, curves,
    point(i, n) {
      const k = i / n;
      if (k < 0.55) { const [a, b] = pick(edges); return a.clone().lerp(b, rnd()); }
      if (k < 0.76) { const j = 1 + Math.floor(rnd() * (rim.length - 1)); return rim[j - 1].clone().lerp(rim[j], rnd()).add(v(span(0.025), span(0.025), span(0.05))); }
      if (k < 0.86) return lock();
      const a = rnd() * TAU, r = 1.95 + span(0.05);
      return v(Math.cos(a) * r, span(0.03) + Math.sin(a) * 0.5 - 0.1, Math.sin(a) * r);
    },
  };
}

function cloud(): Form {
  const edges: Edge[] = [], tops: V[] = [], base = -1.25;
  const sites: [number, number, number][] = [[0, 0, 6], [-1.15, 0.45, 4], [1.15, 0.4, 5], [-0.65, -1, 5], [0.75, -1.05, 3], [-0.25, 1.2, 3], [1.75, -0.6, 2], [-1.8, -0.5, 2]];
  sites.forEach(([x, z, h]) => {
    for (let k = 0; k < h; k++) {
      const y = base + k * 0.34, w = 0.31, t = 0.24;
      const c = [[-w, -w], [w, -w], [w, w], [-w, w]].map(([a, b]) => [v(x + a, y, z + b), v(x + a, y + t, z + b)]);
      c.forEach((p, i) => { const q = c[(i + 1) % 4]; edges.push([p[0], q[0]], [p[1], q[1]], [p[0], p[1]]); });
    }
    tops.push(v(x, base + h * 0.34, z));
  });
  const boxes = edges.length;
  sites.forEach(([x, z], i) => i && edges.push([v(0, base, 0), v(x, base, z)]));
  const curves: Curve[] = [];
  tops.forEach((a, i) => tops.slice(i + 1).forEach((b) => {
    if (a.distanceTo(b) < 2.3) { const m = a.clone().lerp(b, 0.5); m.y = Math.max(a.y, b.y) + 0.75; curves.push([a, m, b], [b, m, a]); }
  }));
  return {
    edges, curves,
    point(i, n) {
      const k = i / n;
      if (k < 0.66) { const [a, b] = edges[Math.floor(rnd() * boxes)]; return a.clone().lerp(b, rnd()); }
      if (k < 0.8) { const [a, m, b] = pick(curves); return new THREE.QuadraticBezierCurve3(a, m, b).getPoint(rnd()); }
      const g = 0.32; // floor grid
      return rnd() < 0.5 ? v(Math.round(span(2.6) / g) * g, base - 0.03, span(2.2)) : v(span(2.6), base - 0.03, Math.round(span(2.2) / g) * g);
    },
  };
}

const field = (): Form => ({ edges: [], curves: [], point: () => v(span(5.2), span(3.2), -3.4 + rnd() * 5.4) });

/** A tall column of rings joined by fibres: one level on top of another. */
function tower(): Form {
  const rings = Array.from({ length: 13 }, (_, i) => ({ y: -3 + i * 0.5, r: 0.62 + 0.26 * Math.sin(i * 1.7) }));
  const on = (i: number, a: number) => v(Math.cos(a) * rings[i].r, rings[i].y, Math.sin(a) * rings[i].r);
  const edges: Edge[] = [], curves: Curve[] = [];
  rings.forEach((_, i) => {
    for (let k = 0; k < 40; k++) edges.push([on(i, (k / 40) * TAU), on(i, ((k + 1) / 40) * TAU)]);
    if (i) for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU, p = on(i - 1, a), q = on(i, a + 0.3);
      edges.push([p, q]); if (k % 3 === 0) curves.push([p, p.clone().lerp(q, 0.5), q]);
    }
  });
  return {
    edges, curves,
    point(i, n) {
      const k = i / n;
      if (k < 0.6) return on(Math.floor(rnd() * 13), rnd() * TAU).add(v(span(0.02), span(0.02), span(0.02)));
      if (k < 0.85) { const [a, b] = pick(edges); return a.clone().lerp(b, rnd()); }
      return v(span(1.6), span(3.2), span(1.6));
    },
  };
}

const portal = (): Form => ({
  edges: [],
  curves: Array.from({ length: 40 }, () => { const a = rnd() * TAU, f = (t: number, r: number) => v(Math.cos(t) * 2.5 * r, Math.sin(t) * 1.62 * r, span(0.2)); return [f(a, 1), f(a + 0.35, 1.06), f(a + 0.7, 1)]; }),
  point(i, n) {
    const a = rnd() * TAU, r = i / n < 0.7 ? 1 + span(0.035) + 0.03 * Math.sin(a * 9) : 1 + rnd() * rnd() * 0.75;
    return v(Math.cos(a) * 2.5 * r, Math.sin(a) * 1.62 * r, span(0.12) + (r - 1) * -1.6);
  },
});

const TINT: Record<Shape, string> = { orb: '#3f7bff', ai: '#a27fff', security: '#3d7dff', cloud: '#2fdcff', field: '#3a63c8', tower: '#35a5ff', portal: '#4c86ff' };

type Pose = { x: number; y: number; scale: number; tilt: number; light: number };
const POSES: Record<Place, { shape: Shape; wide: Pose; tall: Pose }> = {
  hero: { shape: 'orb', wide: { x: 1.2, y: 0.04, scale: 1.14, tilt: 0.1, light: 1 }, tall: { x: 0.08, y: 0.74, scale: 0.72, tilt: 0.1, light: 1 } },
  about: { shape: 'field', wide: { x: 0, y: 0, scale: 1, tilt: 0, light: 0.42 }, tall: { x: 0, y: 0, scale: 1, tilt: 0, light: 0.5 } },
  ai: { shape: 'ai', wide: { x: 1.5, y: 0, scale: 0.92, tilt: 0.18, light: 1 }, tall: { x: 0, y: 0.68, scale: 0.53, tilt: 0.18, light: 1.15 } },
  security: { shape: 'security', wide: { x: -1.5, y: 0, scale: 0.88, tilt: 0, light: 1 }, tall: { x: 0, y: 0.7, scale: 0.6, tilt: 0, light: 1.15 } },
  cloud: { shape: 'cloud', wide: { x: 1.62, y: 0.1, scale: 0.86, tilt: 0.42, light: 1 }, tall: { x: 0, y: 0.66, scale: 0.5, tilt: 0.42, light: 1.2 } },
  skills: { shape: 'field', wide: { x: 0, y: 0, scale: 1, tilt: 0, light: 0.22 }, tall: { x: 0, y: 0, scale: 1, tilt: 0, light: 0.2 } },
  projects: { shape: 'field', wide: { x: 0, y: 0, scale: 1.1, tilt: 0, light: 0.4 }, tall: { x: 0, y: 0, scale: 1, tilt: 0, light: 0.25 } },
  experience: { shape: 'tower', wide: { x: 2.3, y: 0, scale: 0.95, tilt: 0, light: 0.8 }, tall: { x: 0.86, y: 0, scale: 0.6, tilt: 0, light: 0.3 } },
  contact: { shape: 'portal', wide: { x: 0, y: 0.26, scale: 0.92, tilt: 0, light: 0.95 }, tall: { x: 0, y: 0.62, scale: 0.54, tilt: 0, light: 0.95 } },
};

const COMMON = /* glsl */ `
  uniform float uTime, uBurst, uPush, uAspect; uniform vec2 uMouse; uniform float uW[7]; uniform vec3 uTint[7];
  // A band of light that crosses the shape: outward on the orb, left to right in the AI network, downward on the shield, upward in the cloud
  float band(vec3 p, float t) {
    float c = uW[0] * (length(p) - 1.) + uW[1] * p.x / 1.8 - uW[2] * p.y / 1.7 + uW[3] * p.y / 1.4 + uW[6] * p.x / 2.6;
    float d = (c - mix(-1.35, 1.35, t)) * 6.; return exp(-d * d);
  }
  float glow(vec3 p) {
    float g = uBurst < 0. ? 0. : band(p, uBurst) * 1.7;
    return g + uW[2] * band(p, fract(uTime * .24)) * 1.7 + uW[1] * band(p, fract(uTime * .3)) * .8 + uW[3] * band(p, fract(uTime * .2)) * .7;
  }
  vec4 place(vec4 mv) {
    vec4 clip = projectionMatrix * mv;
    vec2 d = clip.xy / clip.w - uMouse; d.x *= uAspect;
    mv.xy += normalize(d + 1e-4) * .3 * uPush * exp(-dot(d, d) * 16.);
    return mv;
  }
`;

// How much room each shape needs around its centre [half width, half height], used to fit it into its section on narrow screens
const ROOM: Partial<Record<Shape, [number, number]>> = { orb: [1.05, 1.12], ai: [1.8, 1.25], security: [1.32, 1.68], cloud: [1.95, 1.95], portal: [1.6, 1.62] };

export function createScene(canvas: HTMLCanvasElement, phone: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: phone ? 'low-power' : 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = false;
  let ratio = Math.min(devicePixelRatio, phone ? 2 : 1.35);
  const scene = new THREE.Scene(), group = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 40);
  scene.add(group);

  const u = {
    uTime: { value: 0 }, uBurst: { value: -1 }, uPush: { value: 0 }, uAspect: { value: 1 }, uMouse: { value: new THREE.Vector2(9, 9) },
    uW: { value: new Array(7).fill(0) as number[] }, uTint: { value: SHAPES.map((k) => new THREE.Color(TINT[k])) },
    uPx: { value: 1 }, uDot: { value: phone ? 0.74 : 1 }, uLight: { value: 0 }, uFar: { value: 6 },
  };
  const additive = { transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending } as const;
  const set = (g: THREE.BufferGeometry, name: string, d: Float32Array | number[], n: number) => g.setAttribute(name, new THREE.Float32BufferAttribute(d, n));

  /* 1. Backdrop: slow fog, a light behind the shape and soft shafts from it */
  const bg = {
    uTime: u.uTime, uAspect: u.uAspect, uLight: u.uLight, uAt: { value: new THREE.Vector2() }, uCol: { value: new THREE.Color('#3f7bff') }, uSize: { value: 1 }, uScroll: { value: 0 },
  };
  const backScene = new THREE.Scene();
  backScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: bg, depthTest: false, depthWrite: false, defines: { OCT: 3 },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: /* glsl */ `
      varying vec2 vP; uniform float uTime, uAspect, uLight, uSize, uScroll; uniform vec2 uAt; uniform vec3 uCol;
      float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < OCT; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
      void main() {
        vec2 p = vec2(vP.x * uAspect, vP.y), c = p - vec2(uAt.x * uAspect, uAt.y);
        float r = length(c) / uSize;
        vec2 q = p * 1.1 + vec2(uTime * .012, -uScroll * .22);
        float fog = fbm(q + fbm(q * 1.4 - uTime * .02) * 1.3);
        vec3 col = mix(vec3(.012,.03,.1), vec3(.05,.03,.13), n(p * .7 + 3.)) * smoothstep(.34, .85, fog) * 1.25;
        float a = atan(c.y, c.x);
        float shafts = pow(n(vec2(a * 5. + uTime * .03, uTime * .05)) * n(vec2(a * 11. - uTime * .04, 3.)), 1.3);
        col += uCol * uLight * (.2 * exp(-r * r * 1.5) + .3 * shafts * exp(-r * 1.15) * smoothstep(.15, .8, r));
        col *= 1. - .35 * dot(vP, vP) * .5;
        gl_FragColor = vec4(col, 1.);
      }`,
  })));
  const flat = new THREE.Camera();
  // The backdrop is soft, so it is drawn small, every other frame, and stretched to fit
  const soft = new THREE.WebGLRenderTarget(64, 36, { type: THREE.HalfFloatType, depthBuffer: false });
  const blit = new THREE.Scene();
  blit.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { uT: { value: soft.texture } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D uT; varying vec2 vU;
      void main(){ float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); gl_FragColor = vec4(texture2D(uT, vU).rgb + (n - .5) / 160., 1.); }`,
  })));
  let even = false;

  /* 2. Stars at several depths, for parallax */
  const starGeo = new THREE.BufferGeometry(), starN = phone ? 600 : 900, sp: number[] = [], ss: number[] = [];
  for (let i = 0; i < starN; i++) { sp.push(span(11), span(8), -1 - rnd() * 12); ss.push(rnd()); }
  set(starGeo, 'position', sp, 3); set(starGeo, 'aSeed', ss, 1);
  const stars = new THREE.Points(starGeo, new THREE.ShaderMaterial({
    uniforms: u, ...additive,
    vertexShader: `uniform float uTime, uPx; attribute float aSeed; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); vA = .25 + .5 * aSeed * (.6 + .4 * sin(uTime * (.4 + aSeed) + aSeed * 60.));
      gl_PointSize = uPx * (1.2 + aSeed * aSeed * 2.6); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.62,.76,1.) * vA * max(0., 1. - d), 1.); }',
  }));
  scene.add(stars);

  /* 3. The particles that take every shape */
  const forms = [orb(phone ? 1100 : 1700), ai(), security(), cloud(), field(), tower(), portal()];
  const N = phone ? 8500 : 12000;
  const pg = new THREE.BufferGeometry();
  forms.forEach((f, k) => {
    const d = new Float32Array(N * 3);
    // shuffled order, so drawing fewer particles still leaves whole shapes
    for (let i = 0; i < N; i++) f.point((i * 7919) % N, N).toArray(d, i * 3);
    set(pg, k ? `aP${k}` : 'position', d, 3);
  });
  const seeds: number[] = [];
  for (let i = 0; i < N; i++) seeds.push(rnd(), rnd() < 0.05 ? 2.4 + rnd() * 1.6 : 0.7 + rnd() * 0.8, rnd());
  set(pg, 'aSeed', seeds, 3);
  const dots = new THREE.Points(pg, new THREE.ShaderMaterial({
    uniforms: u, ...additive,
    vertexShader: COMMON + /* glsl */ `
      attribute vec3 aP1, aP2, aP3, aP4, aP5, aP6, aSeed; uniform float uPx, uLight, uFar, uDot; varying vec3 vCol; varying float vA;
      void main() {
        // each particle leaves and arrives at its own pace
        float e = mix(.55, 2.6, aSeed.x), w[7], sum = 0.;
        for (int i = 0; i < 7; i++) { w[i] = pow(uW[i], e); sum += w[i]; }
        vec3 p = (position*w[0] + aP1*w[1] + aP2*w[2] + aP3*w[3] + aP4*w[4] + aP5*w[5] + aP6*w[6]) / sum;
        float top = 0.; for (int i = 0; i < 7; i++) top = max(top, w[i] / sum);
        float loose = 1. - top;
        vec3 q = p * 1.6 + aSeed * 5.;
        p += vec3(sin(q.y + uTime), sin(q.z + uTime * 1.1), sin(q.x - uTime * .9)) * (loose * .85 + .012 + uW[4] * .12);
        float g = glow(p);
        vec3 t = vec3(0.); for (int i = 0; i < 7; i++) t += uTint[i] * uW[i];
        vec3 alt = aSeed.z < .4 ? vec3(.17,.42,1.) : (aSeed.z < .72 ? vec3(.21,.88,1.) : vec3(.65,.5,1.));
        // on the orb the three fields own a region each: AI, security, cloud
        vec3 d = normalize(position);
        vec3 zone = d.y < -.25 ? vec3(.16,.85,1.) : (d.x < .1 ? vec3(.2,.47,1.) : vec3(.64,.48,1.));
        t = mix(mix(t, alt, .22), zone, uW[0] * .8);
        float threat = step(.968, aSeed.x) * uW[2];
        t = mix(t, vec3(1.,.36,.46), threat * min(1., g * 1.4));
        vec4 mv = place(modelViewMatrix * vec4(p, 1.));
        float z = -mv.z, blur = abs(z - uFar) * .5;                     // depth of field
        float size = aSeed.y * (1. + blur * 1.5) * (1. + min(g, 1.4) * .5 * uDot);
        gl_PointSize = min(uPx * uDot * (size * 2.1 + 1.1) * 6. / z, 60. * uPx);
        vA = uLight * (.5 + .22 * sin(uTime * 1.5 + aSeed.x * 50.) + g * .9) / (1. + blur * blur * 3.2) * smoothstep(.4, 1.6, z) * mix(1., .42, smoothstep(uFar - .3, uFar + 1.7, z));
        vCol = mix(t, vec3(1.), clamp(step(2.3, aSeed.y) * .45 + g * .22, 0., .8));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: 'varying vec3 vCol; varying float vA; void main(){ float d = max(0., 1. - length(gl_PointCoord - .5) * 2.); gl_FragColor = vec4(vCol * vA * (d * d + .25 * d), 1.); }',
  }));
  dots.frustumCulled = false;
  group.add(dots);

  /* 4. Connections and energy streams, one set for each shape */
  const layers: { obj: THREE.Object3D; k: number; a: { value: number } }[] = [];
  forms.forEach((f, k) => {
    if (f.edges.length) {
      const g = new THREE.BufferGeometry(), pos: number[] = [], t: number[] = [];
      f.edges.forEach(([a, b]) => { const s = rnd(); pos.push(a.x, a.y, a.z, b.x, b.y, b.z); t.push(0, s, 1, s); });
      set(g, 'position', pos, 3); set(g, 'aT', t, 2);
      const a = { value: 0 };
      const obj = new THREE.LineSegments(g, new THREE.ShaderMaterial({
        uniforms: { ...u, uA: a, uCol: { value: new THREE.Color(TINT[SHAPES[k]]) }, uOrb: { value: k ? 0 : 1 }, uBase: { value: (k === 0 ? 0.5 : k === 3 ? 0.6 : 0.34) * (phone ? 1.7 : 1) } }, ...additive,
        vertexShader: COMMON + `attribute vec2 aT; uniform float uFar, uA, uLight, uOrb; uniform vec3 uCol; varying vec2 vT; varying vec3 vC; varying float vG;
          void main(){ vec4 mv = place(modelViewMatrix * vec4(position, 1.)); vG = glow(position); vT = aT; vec3 d = normalize(position);
          vC = mix(uCol, d.y < -.25 ? vec3(.16,.85,1.) : (d.x < .1 ? vec3(.2,.47,1.) : vec3(.64,.48,1.)), uOrb * .85) * uA * uLight * mix(1., .16, smoothstep(uFar - .8, uFar + 1.2, -mv.z));
          gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform float uTime, uBase; varying vec2 vT; varying vec3 vC; varying float vG;
          void main(){ float d = (vT.x - fract(uTime * .35 + vT.y * 9.) * 1.6 + .3) * 4.; float pulse = exp(-d * d) * step(.72, vT.y);
          gl_FragColor = vec4(vC * (uBase + vG * .8) + (vC + .25 * length(vC)) * pulse, 1.); }`,
      }));
      obj.frustumCulled = false; group.add(obj); layers.push({ obj, k, a });
    }
    if (f.curves.length) {
      const per = phone ? 14 : 22, g = new THREE.BufferGeometry(), a0: number[] = [], a1: number[] = [], a2: number[] = [], t: number[] = [];
      f.curves.forEach(([a, m, b]) => {
        const start = rnd(), speed = 0.09 + rnd() * 0.12;
        for (let i = 0; i < per; i++) { a0.push(a.x, a.y, a.z); a1.push(m.x, m.y, m.z); a2.push(b.x, b.y, b.z); t.push(start - i * 0.011, speed, 1 - i / per); }
      });
      set(g, 'position', a0, 3); set(g, 'aM', a1, 3); set(g, 'aB', a2, 3); set(g, 'aT', t, 3);
      const a = { value: 0 };
      const obj = new THREE.Points(g, new THREE.ShaderMaterial({
        uniforms: { ...u, uA: a, uCol: { value: new THREE.Color(TINT[SHAPES[k]]) } }, ...additive,
        vertexShader: COMMON + `attribute vec3 aM, aB, aT; uniform float uPx, uA, uLight; uniform vec3 uCol; varying vec3 vC;
          void main(){ float s = fract(uTime * aT.y + aT.x + 1.); vec3 p = mix(mix(position, aM, s), mix(aM, aB, s), s);
          vec4 mv = place(modelViewMatrix * vec4(p, 1.)); float head = aT.z * aT.z;
          gl_PointSize = uPx * (1.6 + head * 6.) * 6. / -mv.z; vC = mix(uCol, vec3(.85,.95,1.), head * .75) * uA * uLight * head * smoothstep(0., .08, s) * smoothstep(1., .92, s) * 1.15;
          gl_Position = projectionMatrix * mv; }`,
        fragmentShader: 'varying vec3 vC; void main(){ float d = max(0., 1. - length(gl_PointCoord - .5) * 2.); gl_FragColor = vec4(vC * (d * d + .3 * d), 1.); }',
      }));
      obj.frustumCulled = false; group.add(obj); layers.push({ obj, k, a });
    }
  });

  /* 5. A lit core inside the orb */
  const coreA = { value: 0 };
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 32), new THREE.ShaderMaterial({
    uniforms: { uTime: u.uTime, uA: coreA }, ...additive,
    vertexShader: 'varying vec3 vN, vV, vP; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = position; gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform float uTime, uA; varying vec3 vN, vV, vP;
      void main(){ float rim = pow(1. - abs(dot(vN, vV)), 2.); vec3 q = vP * 9.;
      for (int i = 0; i < 4; i++) q += sin(q.yzx * 1.7 + uTime * .5 + float(i)) * .75;   // fold the field into fine plasma threads
      float t = pow(1. - abs(sin(q.x + q.y * .6)), 9.) + .6 * pow(1. - abs(sin(q.z * 1.4 + 1.)), 12.);
      float heart = pow(max(0., dot(vN, vV)), 5.);
      gl_FragColor = vec4((vec3(.16,.42,1.) * rim * .9 + vec3(.35,.8,1.) * t * (.25 + rim) + vec3(.35,.45,1.) * heart * .55) * uA, 1.); }`,
  }));
  group.add(core);

  /* Motion state */
  let place: Place = 'hero', preview: Shape | null = null, burst = -1, time = 0, intro = 0, scroll = 0, slow = 16, frames = 0, level = 0;
  const w1 = new Array(7).fill(0), w2 = new Array(7).fill(0); w1[4] = w2[4] = 1; // everything starts scattered
  const pose: Pose = { ...POSES.hero.wide, light: 0 };
  const aim = { x: 0, y: 0 }, look = { x: 0, y: 0 };
  let pushing = 0;

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); soft.setSize(Math.ceil(w / 5), Math.ceil(h / 5));
    camera.aspect = u.uAspect.value = w / h; camera.updateProjectionMatrix();
    u.uPx.value = ratio * Math.min(1.25, Math.max(0.72, h / 900));
  };
  /** On narrow screens the page reports where the current section wants its shape (in pixels). */
  let spot: () => { middle: number; height: number } | null = () => null;
  const settle = (dt: number) => {
    const shape = (place === 'hero' && preview) || POSES[place].shape;
    const k = 1 - Math.exp(-dt * 5.6);
    let sum = 0;
    SHAPES.forEach((name, i) => { w1[i] += ((name === shape ? 1 : 0) - w1[i]) * k; w2[i] += (w1[i] - w2[i]) * k; sum += w2[i]; });
    SHAPES.forEach((_, i) => { u.uW.value[i] = Math.max(1e-4, w2[i] / sum); });
    const to = POSES[place][camera.aspect > 0.95 ? 'wide' : 'tall'], p = 1 - Math.exp(-dt * 4.2);
    // On narrower wide screens, keep the shape from leaving the edge
    const fit = camera.aspect > 0.95 ? Math.min(1, camera.aspect / 1.55) : 1;
    const calm = place === 'hero' && preview, aside = calm && camera.aspect > 0.95; // keep the previews clear of the hero text
    const goal = { ...to, x: (aside ? 1.62 : calm ? 0 : to.x) * fit, y: calm && !aside ? 0.88 : to.y, scale: (aside ? 0.92 : calm ? 0.49 : to.scale) * (POSES[place].shape === 'field' ? 1 : 0.4 + 0.6 * fit) };
    const at = camera.aspect > 0.95 ? null : spot(), room = ROOM[shape];
    if (at && room) {
      const half = 6 * Math.tan((35 / 2) * (Math.PI / 180)), px = (2 * half) / canvas.clientHeight;
      goal.x = 0; goal.y = half - at.middle * px;
      if (shape === 'cloud') goal.y += 0.1; // the towers stand on a floor, so their centre sits low
      goal.scale = Math.min((half * camera.aspect * 1.04) / room[0], (at.height * px) / 2 / room[1], 0.78);
    }
    (Object.keys(pose) as (keyof Pose)[]).forEach((key) => { pose[key] += (goal[key] - pose[key]) * (at && room && key === 'y' ? 1 - Math.exp(-dt * 11) : p); });
  };
  const render = (dt: number) => {
    time += dt; intro = Math.min(1, intro + dt / 1.7);
    settle(dt);
    if (burst >= 0) { burst += dt / 1.1; if (burst > 1) burst = -1; }
    u.uTime.value = time; u.uBurst.value = burst;
    const e = 1 - Math.pow(1 - intro, 3), m = 1 - Math.exp(-dt * 4);
    look.x += ((aim.x || (phone ? Math.sin(time * 0.5) * 0.55 : 0)) - look.x) * m; look.y += ((aim.y || (phone ? Math.cos(time * 0.37) * 0.3 : 0)) - look.y) * m;
    u.uMouse.value.set(look.x, look.y); u.uPush.value += (pushing - u.uPush.value) * m;
    u.uLight.value = pose.light * e;
    // camera: dolly in at the start, then lean with the pointer
    camera.position.set(look.x * 0.32, look.y * 0.2, 6 + (1 - e) * 3.4);
    camera.lookAt(look.x * 0.06, look.y * 0.04, 0);
    u.uFar.value = camera.position.z - 0.35;
    stars.position.y = (scroll * 0.22) % 3; stars.rotation.z = scroll * 0.012;
    group.position.set(pose.x, pose.y, 0); group.scale.setScalar(pose.scale);
    const W = u.uW.value, spin = W[0] + W[5];
    group.rotation.y = Math.sin(time * 0.22) * 0.28 + look.x * 0.22 + (time * 0.09 + scroll * 0.35) * spin + W[3] * (0.55 + scroll * 0.12) + W[1] * -0.35;
    group.rotation.x = pose.tilt - look.y * 0.14;
    group.rotation.z = W[6] * Math.sin(time * 0.3) * 0.05;
    layers.forEach(({ obj, k, a }) => { a.value = Math.max(0, (W[k] - 0.55) / 0.45); obj.visible = a.value > 0.01; });
    coreA.value = Math.pow(W[0], 3) * u.uLight.value; core.visible = coreA.value > 0.01; core.rotation.y = time * 0.3;
    const at = group.position.clone().project(camera);
    bg.uAt.value.set(at.x, at.y); bg.uSize.value = 0.35 + pose.scale * 0.62; bg.uScroll.value = scroll;
    bg.uCol.value.setRGB(0, 0, 0); u.uTint.value.forEach((c, i) => { bg.uCol.value.r += c.r * W[i]; bg.uCol.value.g += c.g * W[i]; bg.uCol.value.b += c.b * W[i]; });
    if ((even = !even)) { renderer.setRenderTarget(soft); renderer.render(backScene, flat); renderer.setRenderTarget(null); }
    renderer.render(blit, flat); renderer.render(scene, camera);
  };
  resize();
  return {
    resize, render,
    /** Move the animation forward without drawing. Used to take still pictures. */
    skip(sec: number) { for (let i = 0; i < sec * 20; i++) { time += 0.05; intro = Math.min(1, intro + 0.02); settle(0.05); } },
    /** Call with real frame times. Lowers the resolution when a device can't keep up. */
    watch(ms: number) {
      slow = slow * 0.95 + ms * 0.05;
      if (++frames < 40 || slow < 20 || level >= 4) return;
      level++; frames = 0; slow = 16;
      if (level % 2) { ratio = Math.max(0.7, ratio * 0.78); resize(); } else pg.setDrawRange(0, Math.round(N * (level === 2 ? 0.65 : 0.4)));
    },
    go(p: Place) { place = p; },
    preview(sh: Shape | null) { preview = sh; },
    burst() { burst = 0; },
    follow(f: typeof spot) { spot = f; },
    busy: () => intro < 1 || burst >= 0 || Math.max(...u.uW.value) < 0.985,
    scrollTo(y: number) { scroll = y; },
    pointer(x: number, y: number, on: boolean) { aim.x = on ? x : 0; aim.y = on ? y : 0; pushing = on ? 1 : 0; },
    dispose() { renderer.dispose(); renderer.forceContextLoss(); },
  };
}
export type World = ReturnType<typeof createScene>;
