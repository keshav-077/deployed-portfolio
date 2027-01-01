// Resolve pictures out of noise. One hidden WebGL context serves every picture on the page
// and paints into plain 2D canvases, so forty-two images never mean forty-two contexts.
import { alphaBar, STEPS } from "./schedule";
import { readColors } from "./color";

const VERTEX = `
attribute vec2 p; varying vec2 uv;
void main() { uv = p * 0.5 + 0.5; uv.y = 1.0 - uv.y; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D from, to;
uniform vec2 size, fitFrom, fitTo;
uniform vec3 ground, warm;
uniform float a, blend, seed, has;
float hash(vec2 q) { q = fract(q * vec2(443.897, 441.423) + seed); q += dot(q, q.yx + 19.19); return fract((q.x + q.y) * q.x); }
float normal(vec2 q) { return sqrt(-2.0 * log(max(1e-4, hash(q)))) * cos(6.2831853 * hash(q + 7.31)); }
vec2 cover(vec2 q, vec2 fit) { return (q - 0.5) * fit + 0.5; }
void main() {
  float noise = 1.0 - a;
  // latent cells: coarse while the signal is weak, down to single pixels when it is clean
  float cell = max(1.0, floor(mix(1.0, 26.0, noise * noise)));
  vec2 px = uv * size;
  vec2 q = noise < 0.002 ? uv : (floor(px / cell) + 0.5) * cell / size;
  vec3 image = mix(texture2D(from, cover(q, fitFrom)).rgb, texture2D(to, cover(q, fitTo)).rgb, blend);
  image = mix(ground, image, has);
  vec2 g = floor(px / max(2.0, cell * 0.5));
  float n = normal(g), m = normal(g + 31.7);
  vec3 grain = ground + (warm - ground) * clamp(0.26 + 0.24 * n, 0.0, 1.0) + 0.05 * m;
  gl_FragColor = vec4(sqrt(a) * image + (1.0 - sqrt(a)) * grain, 1.0);
}`;

type Job = {
  canvas: HTMLCanvasElement;
  from: HTMLImageElement | null;
  to: HTMLImageElement | null;
  start: number;
  duration: number;
  done: () => void;
};

type Stage = {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  at: Record<string, WebGLUniformLocation | null>;
  textures: WeakMap<HTMLImageElement, WebGLTexture>;
  blank: WebGLTexture;
  max: number;
};

let stage: Stage | null | undefined;
const jobs = new Map<HTMLCanvasElement, Job>();
let frame = 0;
let ground: [number, number, number] = [0.1, 0.05, 0.05];
let warm: [number, number, number] = [0.9, 0.7, 0.5];

function open(): Stage | null {
  if (stage !== undefined) return stage;
  stage = null;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "low-power" });
  if (!gl) return stage;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return stage;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const at: Stage["at"] = {};
  for (const name of ["from", "to", "size", "fitFrom", "fitTo", "ground", "warm", "a", "blend", "seed", "has"]) {
    at[name] = gl.getUniformLocation(program, name);
  }
  gl.uniform1i(at.from, 0);
  gl.uniform1i(at.to, 1);
  const blank = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, blank);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0]));
  const host = document.querySelector("#root [data-astryx-theme]") ?? undefined;
  [ground, warm] = readColors(["--color-background-muted", "--color-text-secondary"], host);
  stage = { gl, canvas, at, textures: new WeakMap(), blank, max: 1100 };
  canvas.addEventListener("webglcontextlost", () => {
    // Finish everything at once: the real <img> is already underneath.
    for (const job of [...jobs.values()]) finish(job);
    stage = null;
  });
  return stage;
}

function texture(s: Stage, image: HTMLImageElement | null): WebGLTexture {
  if (!image || !image.complete || !image.naturalWidth) return s.blank;
  const known = s.textures.get(image);
  if (known) return known;
  const { gl } = s;
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  s.textures.set(image, tex);
  return tex;
}

/** The part of the picture that `object-fit: cover` shows. */
function cover(image: HTMLImageElement | null, w: number, h: number): [number, number] {
  if (!image?.naturalWidth) return [1, 1];
  const picture = image.naturalWidth / image.naturalHeight;
  const box = w / h;
  return picture > box ? [box / picture, 1] : [1, picture / box];
}

function draw(s: Stage, job: Job, a: number, blend: number, now: number) {
  const { gl, at } = s;
  const { canvas } = job;
  const w = canvas.width, h = canvas.height;
  if (s.canvas.width < w || s.canvas.height < h) {
    s.canvas.width = Math.max(s.canvas.width, w);
    s.canvas.height = Math.max(s.canvas.height, h);
  }
  const from = texture(s, job.from), to = texture(s, job.to);
  gl.viewport(0, s.canvas.height - h, w, h);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, to);
  gl.uniform2f(at.size, w, h);
  gl.uniform2f(at.fitFrom, ...cover(job.from, w, h));
  gl.uniform2f(at.fitTo, ...cover(job.to, w, h));
  gl.uniform3f(at.ground, ...ground);
  gl.uniform3f(at.warm, ...warm);
  gl.uniform1f(at.a, a);
  gl.uniform1f(at.blend, blend);
  gl.uniform1f(at.has, (blend < 0.5 ? job.from : job.to)?.naturalWidth ? 1 : 0);
  gl.uniform1f(at.seed, (Math.floor(now / 48) % 97) / 97);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  canvas.getContext("2d")?.drawImage(s.canvas, 0, 0, w, h, 0, 0, w, h);
}

function finish(job: Job) {
  jobs.delete(job.canvas);
  job.done();
}

const ease = (x: number) => 1 - (1 - x) ** 3;

function tick(now: number) {
  const s = stage;
  if (s) {
    for (const job of [...jobs.values()]) {
      const p = Math.min(1, Math.max(0, (now - job.start) / job.duration));
      // With a picture to leave: noise up for the first 40%, then down. Without one: only down.
      const t = job.from ? (p < 0.4 ? ease(p / 0.4) * 860 : (1 - ease((p - 0.4) / 0.6)) * 860) : (1 - ease(p)) * STEPS;
      draw(s, job, alphaBar(t), job.from && p < 0.4 ? 0 : 1, now);
      if (p >= 1) finish(job);
    }
  }
  frame = jobs.size ? requestAnimationFrame(tick) : 0;
}

function fit(canvas: HTMLCanvasElement) {
  const box = canvas.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 1.5, 1100 / Math.max(1, box.width));
  const w = Math.max(1, Math.round(box.width * scale)), h = Math.max(1, Math.round(box.height * scale));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
}

/** Cover `canvas` in still noise: the loading state. Returns false where WebGL is missing. */
export function fillWithNoise(canvas: HTMLCanvasElement): boolean {
  const s = open();
  if (!s) return false;
  fit(canvas);
  draw(s, { canvas, from: null, to: null, start: 0, duration: 1, done: () => {} }, 0, 1, 0);
  return true;
}

/** Play noise into `to`, leaving `from` first when there is one. Resolves when the picture is clean. */
export function resolveInto(canvas: HTMLCanvasElement, to: HTMLImageElement, from: HTMLImageElement | null = null, duration = 1100): Promise<void> {
  const s = open();
  if (!s) return Promise.resolve();
  const running = jobs.get(canvas);
  if (running) finish(running);
  fit(canvas);
  return new Promise((done) => {
    jobs.set(canvas, { canvas, from, to, start: performance.now(), duration, done });
    if (!frame) frame = requestAnimationFrame(tick);
  });
}

export function cancelResolve(canvas: HTMLCanvasElement) {
  const job = jobs.get(canvas);
  if (job) finish(job);
}
