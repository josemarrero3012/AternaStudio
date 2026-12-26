// El cielo (WebGL 1): un fondo pintado en el shader de fragmentos (cielo,
// astro, niebla y cuatro sierras) y, encima, partículas que se suman como en
// el árbol de la portada: las crestas encendidas por el sol, las estrellas y
// el propio árbol, visto de lejos en una loma.
//
// La altura de las sierras (RIDGE) la calculan los dos shaders con la misma
// función: así las partículas caen justo en el filo.

import { createProgram } from "@/lib/gl";
import { buildDistantTree } from "@/lib/tree/shapes";
import { HORIZON, NIGHT, lightAt, orbAt, skyCounts } from "./config";

// x va en alturas de pantalla desde el centro; i es la sierra (0 la más
// lejana, 3 la loma del árbol). Devuelve la altura del filo desde abajo.
const RIDGE = `
float ridge(float x, float i) {
  float s = i * 13.7 + 2.0;
  float far = 1.0 - i * 0.26;
  float n = sin(x * (1.7 + far * 1.1) + s) * 0.5
    + sin(x * (3.9 + far * 2.2) + s * 1.7) * 0.27
    + sin(x * (8.3 + far * 5.0) + s * 2.3) * 0.12 * far
    + sin(x * (17.0 + far * 9.0) + s * 3.1) * 0.05 * far;
  float base = ${HORIZON.toFixed(3)} + 0.045 - i * 0.052;
  return base + n * (0.052 - i * 0.008);
}
`;

const BG_VERT = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const BG_FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uAspect;
uniform float uPx; // un píxel, en alturas
uniform float uTime;
uniform float uPan;
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uLow;
uniform vec3 uOrb;
uniform vec4 uOrbAt; // x, y, radio, 1 si es la luna
uniform float uGlow;
uniform vec3 uNight;
uniform vec4 uEdge; // y (en alturas, desde arriba) donde empieza y acaba el cielo, y cuánto tarda en fundirse
${RIDGE}
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.31, 289.17))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.64 + noise(p * 2.13 + 7.1) * 0.36; }
void main() {
  float y = vUv.y;
  float x = (vUv.x - 0.5) * uAspect;
  float hor = ${HORIZON.toFixed(3)};

  // El cielo: tres colores, con el horizonte concentrado abajo.
  float up = clamp((y - hor) / (1.0 - hor), 0.0, 1.0);
  vec3 col = mix(uLow, uMid, smoothstep(0.0, 0.34, up));
  col = mix(col, uTop, smoothstep(0.22, 0.95, up));

  // El resplandor: uno ancho, tumbado sobre el horizonte, y otro pegado al astro.
  vec2 o = vec2((uOrbAt.x - 0.5) * uAspect, uOrbAt.y);
  vec2 d = vec2(x, y) - o;
  float dist = length(d);
  float wide = exp(-dot(d * vec2(0.8, 1.7), d * vec2(0.8, 1.7)) * 5.0);
  float near = exp(-dist / (uOrbAt.z * 2.4));
  float low = 1.0 - smoothstep(0.0, 0.5, uOrbAt.y - hor);
  col += (uLow * 0.4 + uOrb * 0.08) * wide * uGlow * mix(0.2, 0.62, low);
  col += uOrb * near * uGlow * mix(0.3, 0.2, uOrbAt.w);

  // Nubes finas y tumbadas, encendidas cerca del astro.
  float c = fbm(vec2(x * 1.5 + uTime * 0.008 + uPan, y * 9.0 - uTime * 0.004));
  float bank = smoothstep(0.52, 0.86, c) * smoothstep(0.02, 0.18, up) * (1.0 - smoothstep(0.35, 0.8, up));
  col += (uLow * 0.5 + uOrb * 0.35 * exp(-dist * 2.6)) * bank * 0.42;

  // El disco. El sol, liso y con el borde blando; la luna, con sus mares.
  float disc = 1.0 - smoothstep(uOrbAt.z - max(uPx * 1.5, uOrbAt.z * mix(0.1, 0.05, uOrbAt.w)), uOrbAt.z + uPx, dist);
  vec3 face = mix(uOrb, vec3(1.0, 0.98, 0.98), 0.35 * (1.0 - smoothstep(0.0, uOrbAt.z, dist)));
  if (disc > 0.0) {
    if (uOrbAt.w > 0.5) face *= 0.98 - smoothstep(0.42, 0.72, fbm(d / uOrbAt.z * 1.7 + 4.2)) * 0.22 - dist / uOrbAt.z * 0.1;
    col = mix(col, face, disc * 0.95);
  }

  // Las sierras, de lejos a cerca: cada una más oscura, con niebla en el
  // valle y el filo encendido donde le da el sol.
  for (int k = 0; k < 4; k++) {
    float i = float(k);
    float r = ridge(x + uPan * (0.25 + i * 0.35), i);
    if (y > r + uPx) continue;
    float inside = smoothstep(uPx, -uPx, y - r);
    float depth = (i + 1.0) / 4.0;
    vec3 body = mix(uLow * 0.62 + uMid * 0.3, uNight * 0.72, pow(depth, 0.62));
    float under = max(0.0, r - y);
    float fog = smoothstep(0.0, 0.11, under) * (1.0 - depth * 0.82);
    fog *= 0.75 + 0.5 * noise(vec2(x * 2.2 - uTime * 0.012 * (i + 1.0), y * 6.0 + i * 5.0));
    body = mix(body, uLow * 0.78 + uMid * 0.22, fog * 0.72);
    float rim = exp(-under * mix(120.0, 200.0, depth)) * exp(-abs(x - o.x) * mix(2.6, 3.6, depth));
    body += (uOrb * 0.5 + uLow * 0.4) * rim * uGlow * mix(0.55, 0.3, depth) * (1.0 - uOrbAt.w * 0.45);
    col = mix(col, body, inside);
  }

  // Abajo del todo, la noche de la página.
  col = mix(col, uNight, smoothstep(0.13, -0.02, y) * 0.85);

  // Arriba y abajo de la sección, el cielo nace de la noche y vuelve a ella.
  float fromTop = 1.0 - y;
  float edge = smoothstep(uEdge.x, uEdge.x + uEdge.z, fromTop) * smoothstep(uEdge.y, uEdge.y - uEdge.w, fromTop);
  col = mix(uNight, col, edge);

  col += (hash(gl_FragCoord.xy) - 0.5) / 200.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

const POINTS_VERT = `
precision highp float;
attribute vec3 aPos;
attribute vec4 aRand;
uniform float uKind; // 0 árbol, 1 crestas, 2 estrellas
uniform float uAspect;
uniform float uTime;
uniform float uPan;
uniform float uSize;
uniform float uQuality;
uniform vec4 uTree; // x (0 a 1), base (alturas), alto (alturas), cuánto se ve
uniform vec3 uLow;
uniform vec3 uOrb;
uniform vec4 uOrbAt;
uniform float uGlow;
uniform float uStars;
uniform vec4 uEdge;
varying vec3 vColor;
varying float vAlpha;
${RIDGE}
vec3 brand(float g) {
  vec3 blue = vec3(0.16, 0.32, 1.0);
  vec3 violet = vec3(0.6, 0.3, 1.0);
  vec3 rose = vec3(1.0, 0.24, 0.56);
  return g < 0.5 ? mix(blue, violet, g * 2.0) : mix(violet, rose, (g - 0.5) * 2.0);
}
void main() {
  vec2 p; // en alturas: x desde el centro, y desde abajo
  vec3 color;
  float alpha;
  float size = uSize * aRand.z;
  float twinkle = 0.72 + 0.28 * sin(uTime * (0.7 + aRand.y * 2.3) + aRand.y * 40.0);
  vec2 o = vec2((uOrbAt.x - 0.5) * uAspect, uOrbAt.y);
  if (uKind < 0.5) {
    float leaf = aRand.w;
    float hgt = clamp(aPos.y * 0.5 + 0.5, 0.0, 1.0);
    float wind = sin(uTime * 0.55 + aPos.y * 1.1) * 0.6 + sin(uTime * 0.23 + 1.7) * 0.4;
    vec3 q = aPos;
    q.x += wind * hgt * hgt * 0.035;
    float f = uTime * (1.3 + aRand.y * 1.4) + aRand.x * 40.0;
    q.xy += vec2(sin(f), cos(f * 0.8)) * 0.009 * leaf;
    float half_ = uTree.z * 0.5;
    p = vec2((uTree.x - 0.5) * uAspect - uPan * 0.6 + q.x * half_, uTree.y + (q.y + 1.0) * half_);
    float g = clamp(aPos.y * 0.42 + 0.5 + aPos.x * 0.1, 0.0, 1.0);
    color = mix(mix(vec3(0.24, 0.32, 0.95), vec3(0.56, 0.34, 1.0), g), brand(clamp(0.36 + g * 0.6 + (aRand.x - 0.5) * 0.3, 0.0, 1.0)), leaf);
    // La luz de la hora: por el lado del astro, el árbol toma su color.
    float lit = exp(-length(p - o) * 3.2) * uGlow;
    color = mix(color, uOrb * 1.15, clamp(lit * 1.1 * (0.4 + aRand.y * 0.6), 0.0, 0.8));
    alpha = twinkle * mix(1.0, 0.82, leaf) * uTree.w * (1.0 + lit * 0.5);
    // Las raíces entran en la loma.
    alpha *= mix(0.35, 1.0, smoothstep(-0.95, -0.55, aPos.y));
    alpha *= clamp(0.82 + aPos.z * 0.5, 0.5, 1.12);
    size *= clamp(uTree.z * 1.9, 0.62, 1.5);
  } else if (uKind < 1.5) {
    // Las crestas: aPos.x a lo ancho, aPos.y bajo el filo, aPos.z la sierra.
    float x = aPos.x * (uAspect * 0.5 + 0.1);
    float r = ridge(x + uPan * (0.25 + aPos.z * 0.35), aPos.z);
    float drift = sin(uTime * 0.35 * (0.5 + aRand.y) + aRand.x * 30.0);
    p = vec2(x, r - aPos.y * aPos.y * 0.075 + drift * 0.0016);
    float lit = exp(-abs(x - o.x) * 2.3) * uGlow;
    color = mix(uLow * 1.15 + vec3(0.1, 0.1, 0.24), uOrb, clamp(lit * 0.9, 0.0, 0.85));
    alpha = twinkle * (0.12 + lit * 0.62) * mix(1.0, 0.24, aPos.y) * mix(0.55, 1.0, aPos.z / 3.0);
    size *= mix(0.55, 0.95, aPos.z / 3.0);
  } else {
    p = vec2(aPos.x * uAspect * 0.5, mix(${HORIZON.toFixed(3)} + 0.08, 1.0, aPos.y));
    color = mix(vec3(0.72, 0.76, 1.0), vec3(1.0, 0.93, 1.0), aRand.x);
    alpha = twinkle * twinkle * uStars * (0.35 + aRand.w * 0.65) * smoothstep(0.0, 0.3, aPos.y);
    alpha *= smoothstep(uOrbAt.z * 1.2, uOrbAt.z * 4.0, length(p - o));
    size *= 0.7 + aRand.w * aRand.w * 1.3;
  }
  float fromTop = 1.0 - p.y;
  alpha *= smoothstep(uEdge.x, uEdge.x + uEdge.z, fromTop) * smoothstep(uEdge.y, uEdge.y - uEdge.w, fromTop);
  gl_Position = vec4(p.x / (uAspect * 0.5), p.y * 2.0 - 1.0, 0.0, 1.0);
  gl_PointSize = clamp(size, 1.0, 40.0);
  // Un punto no baja de un píxel: con menos definición ocuparía más y el árbol se quemaría.
  float covered = min(size, 1.0) / min(size / uQuality, 1.0);
  alpha *= covered * covered;
  vColor = color;
  vAlpha = alpha;
}
`;

const POINTS_FRAG = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d2 = dot(c, c) * 4.0;
  if (d2 > 1.0) discard;
  float halo = 1.0 - d2;
  gl_FragColor = vec4(vColor * (exp(-d2 * 5.5) * 0.85 + halo * halo * 0.2) * vAlpha, 0.0);
}
`;

export type SkyState = {
  time: number; // s
  hour: number;
  /** Alrededor de qué x (0 a 1) se queda el astro; sin ella, cruza todo el cielo. */
  sun?: number;
  /** Lo más alto que llega el astro a la izquierda, donde va el texto (alturas desde abajo). */
  lid?: number;
  /** El árbol: x (0 a 1), base y alto (en alturas de pantalla), y cuánto se ve. */
  tree: [number, number, number, number];
  /** Dónde empieza y acaba la sección (alturas, desde arriba del lienzo) y cuánto tarda en fundirse cada borde. */
  edge: [number, number, number, number];
};

const UNIFORMS = ["uAspect", "uPx", "uTime", "uPan", "uTop", "uMid", "uLow", "uOrb", "uOrbAt", "uGlow", "uNight", "uEdge", "uKind", "uSize", "uQuality", "uTree", "uStars"] as const;
type Uniforms = Partial<Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>>;
type Cloud = { kind: number; count: number; position: WebGLBuffer; rand: WebGLBuffer };

function random(seed: number) {
  let a = seed;
  return () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
}

export class SkyRenderer {
  private gl: WebGLRenderingContext;
  private bg!: WebGLProgram;
  private points!: WebGLProgram;
  private bgU: Uniforms = {};
  private ptU: Uniforms = {};
  private quad!: WebGLBuffer;
  private clouds: Cloud[] = [];
  private lost = false;
  private data: { kind: number; position: Float32Array; rand: Float32Array }[];

  constructor(readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("Sin WebGL");
    this.gl = gl;
    const counts = skyCounts(window.innerWidth);
    const r = random(20261227);
    const cloud = (n: number, at: () => [number, number, number], bright: () => number) => {
      const position = new Float32Array(n * 3);
      const rand = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) {
        position.set(at(), i * 3);
        rand.set([r(), r(), 0.55 + Math.pow(r(), 3) * 1.1, bright()], i * 4);
      }
      return { position, rand };
    };
    this.data = [
      { kind: 2, ...cloud(counts.stars, () => [r() * 2 - 1, r(), 0], () => Math.pow(r(), 5)) },
      { kind: 1, ...cloud(counts.crest, () => [r() * 2 - 1, r() * r(), Math.floor(r() * 4)], () => 0) },
      { kind: 0, ...buildDistantTree(counts.tree) },
    ];
    this.init();
    canvas.addEventListener("webglcontextlost", this.onLost);
    canvas.addEventListener("webglcontextrestored", this.onRestored);
  }

  private onLost = (e: Event) => {
    e.preventDefault();
    this.lost = true;
  };

  private onRestored = () => {
    this.lost = false;
    this.init();
  };

  private buffer(data: Float32Array) {
    const gl = this.gl;
    const buf = gl.createBuffer();
    if (!buf) throw new Error("WebGL: sin búfer");
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buf;
  }

  private init() {
    const gl = this.gl;
    this.bg = createProgram(gl, BG_VERT, BG_FRAG);
    this.points = createProgram(gl, POINTS_VERT, POINTS_FRAG);
    for (const name of UNIFORMS) {
      this.bgU[name] = gl.getUniformLocation(this.bg, name);
      this.ptU[name] = gl.getUniformLocation(this.points, name);
    }
    this.quad = this.buffer(new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]));
    this.clouds = this.data.map((d) => ({ kind: d.kind, count: d.rand.length / 4, position: this.buffer(d.position), rand: this.buffer(d.rand) }));
  }

  /** 1 o menos: Sky la baja si el equipo no llega a pintar con soltura. */
  quality = 1;

  /** El fondo no tiene detalle fino: con 1,5 píxeles por punto basta. */
  resize() {
    const { canvas } = this;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * this.quality;
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h) return false;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return true;
  }

  draw(s: SkyState) {
    const gl = this.gl;
    if (this.lost || gl.isContextLost()) return;
    const { width: w, height: h } = this.canvas;
    const aspect = w / h;
    const L = lightAt(s.hour);
    const orb = orbAt(s.hour);
    const orbX = s.sun === undefined ? orb.x : s.sun + (orb.x - 0.5) * 0.16;
    // En vertical sube más: queda junto a la hora de cada escena, no detrás del texto.
    let orbY = aspect < 1 ? orb.y + Math.max(0, orb.y - 0.3) * 0.28 : orb.y;
    if (s.lid !== undefined) {
      const free = Math.min(1, Math.max(0, (orbX - 0.28) / 0.14));
      orbY = Math.min(orbY, s.lid - orb.r + free * free * (3 - 2 * free));
    }
    // El paisaje se desliza un poco con las horas: da profundidad entre sierras.
    const pan = (s.hour - 12) * 0.012;
    const shared = (u: Uniforms) => {
      gl.uniform1f(u.uAspect!, aspect);
      gl.uniform1f(u.uTime!, s.time);
      gl.uniform1f(u.uPan!, pan);
      gl.uniform3f(u.uLow!, ...L.low);
      gl.uniform3f(u.uOrb!, ...L.orb);
      gl.uniform4f(u.uOrbAt!, orbX, orbY, orb.r, orb.moon ? 1 : 0);
      gl.uniform1f(u.uGlow!, L.glow);
      gl.uniform4f(u.uEdge!, ...s.edge);
    };
    gl.viewport(0, 0, w, h);
    gl.disable(gl.BLEND);
    gl.useProgram(this.bg);
    shared(this.bgU);
    gl.uniform1f(this.bgU.uPx!, 1 / h);
    gl.uniform3f(this.bgU.uTop!, ...L.top);
    gl.uniform3f(this.bgU.uMid!, ...L.mid);
    gl.uniform3f(this.bgU.uNight!, ...NIGHT);
    const pos = gl.getAttribLocation(this.bg, "aPosition");
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disableVertexAttribArray(pos);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(this.points);
    shared(this.ptU);
    gl.uniform1f(this.ptU.uStars!, L.stars);
    gl.uniform4f(this.ptU.uTree!, ...s.tree);
    const aPos = gl.getAttribLocation(this.points, "aPos");
    const aRand = gl.getAttribLocation(this.points, "aRand");
    gl.enableVertexAttribArray(aPos);
    gl.enableVertexAttribArray(aRand);
    const dpr = w / Math.max(1, this.canvas.clientWidth);
    for (const c of this.clouds) {
      if (c.kind === 0 && s.tree[3] <= 0) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, c.position);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, c.rand);
      gl.vertexAttribPointer(aRand, 4, gl.FLOAT, false, 0, 0);
      gl.uniform1f(this.ptU.uKind!, c.kind);
      gl.uniform1f(this.ptU.uSize!, 2.4 * dpr);
      gl.uniform1f(this.ptU.uQuality!, this.quality);
      gl.drawArrays(gl.POINTS, 0, c.count);
    }
    gl.disableVertexAttribArray(aPos);
    gl.disableVertexAttribArray(aRand);
  }

  dispose() {
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    this.canvas.removeEventListener("webglcontextrestored", this.onRestored);
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
