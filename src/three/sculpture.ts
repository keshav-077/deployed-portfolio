// The sculpture: thousands of bevelled tablets laid over a surface, pushed through the DDPM
// forward process on the GPU. Step 0 is the finished form; step 1000 is noise.
import {
  AgXToneMapping,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Fog,
  Group,
  HemisphereLight,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshDepthMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  RGBADepthPacking,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
} from "three";
import { alphaBar, gaussian, seeded, STEPS } from "./schedule";
import { readColors } from "./color";

export type FormName = "sign" | "seismic" | "leaf" | "parcels" | "voices" | "wave";

/** How far apart neighbouring points sit, relative to the form's reach. Median neighbour distance in the files from scripts/art/points.py. */
const SPACING: Record<FormName, [dense: number, light: number]> = {
  sign: [0.0194, 0.0287],
  seismic: [0.0176, 0.0291],
  leaf: [0.0118, 0.0193],
  parcels: [0.0276, 0.0435],
  voices: [0.0171, 0.0272],
  wave: [0.0178, 0.0265],
};

const TURN: Record<FormName, [x: number, y: number]> = {
  sign: [0.03, -0.34],
  seismic: [0.62, -0.42],
  leaf: [0.86, 0.38],
  parcels: [0.36, 0.3],
  voices: [0.3, -0.34],
  wave: [0.02, 0.2],
};

/** The end that stays loose: a direction, and how far along it the fraying starts. */
const FRAY: Record<FormName, [x: number, y: number, z: number, from: number]> = {
  sign: [0, -1, 0, 0.5],
  seismic: [-0.94, 0, -0.34, 0.6],
  leaf: [1, 0, 0, 0.62],
  parcels: [0, -1, 0, 0.62],
  voices: [1, 0, 0, 0.7],
  wave: [0, -1, 0, 0.5],
};

export type SculptureOptions = {
  canvas: HTMLCanvasElement;
  /** Fewer tablets, no shadow pass, lower pixel density. */
  light: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
  onLost?: () => void;
};

const TRANSFORM = /* glsl */ `
attribute vec3 aHome, aNormal, aNoise;
attribute vec4 aSeed;
attribute float aTone;
uniform float uA, uSize, uPush, uSpin;
uniform vec3 uPointer;
uniform vec4 uFray;
uniform float uLoose;
varying float vTone, vAlpha;

mat3 turn(vec3 k, float a) {
  float c = cos(a), s = sin(a), t = 1.0 - c;
  return mat3(t*k.x*k.x + c, t*k.x*k.y + s*k.z, t*k.x*k.z - s*k.y,
              t*k.x*k.y - s*k.z, t*k.y*k.y + c, t*k.y*k.z + s*k.x,
              t*k.x*k.z + s*k.y, t*k.y*k.z - s*k.x, t*k.z*k.z + c);
}
mat3 tablet(float a) {
  vec3 n = normalize(aNormal);
  vec3 t = normalize(cross(abs(n.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), n));
  mat3 frame = mat3(t, cross(n, t), n);
  frame = frame * turn(vec3(0.0, 0.0, 1.0), (aSeed.x - 0.5) * 0.5);
  float loose = 1.0 - sqrt(a);
  return turn(normalize(aSeed.yzw - 0.5 + 1e-4), loose * 9.0 * aSeed.x + uSpin * loose) * frame;
}
float localAlpha() {
  // the pointer adds noise only where it is: an inpainting mask over the form
  float d = distance(aHome, uPointer);
  float a = uA * (1.0 - uPush * exp(-d * d * 14.0) * (0.75 + 0.5 * aSeed.y));
  // and one end of every form never quite leaves the noise it came from
  float fray = smoothstep(0.0, 1.0, (dot(aHome, uFray.xyz) - uFray.w + 0.16 * (aSeed.x - 0.5)) / 0.5);
  return a * (1.0 - uLoose * fray * fray);
}
vec3 place(vec3 p, float a, mat3 r) {
  float loose = 1.0 - sqrt(a);
  float scale = uSize * (0.9 + 0.22 * aSeed.z) * mix(1.0, 0.72, loose);
  vec3 x = sqrt(a) * aHome + sqrt(1.0 - a) * aNoise;
  return x + r * (p * scale);
}`;

/** A unit tablet with chamfered edges: 44 triangles, flat-shaded so every facet catches light. */
function tabletGeometry(depth = 0.46, chamfer = 0.13): BufferGeometry {
  const h = [0.5, 0.5, depth / 2];
  const c = [chamfer, chamfer, Math.min(chamfer, depth * 0.36)];
  const positions: number[] = [], normals: number[] = [];
  const corner = (s: number[], ax: number) => s.map((v, i) => v * (i === ax ? h[i] : h[i] - c[i]));
  const face = (pts: number[][]) => {
    const a = new Vector3(...(pts[0] as [number, number, number]));
    const n = new Vector3(...(pts[1] as [number, number, number])).sub(a).cross(new Vector3(...(pts[2] as [number, number, number])).sub(a)).normalize();
    if (n.dot(new Vector3(...(pts.reduce((m, p) => m.map((v, i) => v + p[i]), [0, 0, 0]) as [number, number, number]))) < 0) {
      pts = [...pts].reverse();
      n.negate();
    }
    for (let i = 1; i < pts.length - 1; i++) {
      for (const p of [pts[0], pts[i], pts[i + 1]]) { positions.push(...p); normals.push(n.x, n.y, n.z); }
    }
  };
  for (let ax = 0; ax < 3; ax++) {
    const [u, v] = [0, 1, 2].filter((i) => i !== ax);
    for (const s of [-1, 1]) {
      const at = (a: number, b: number) => { const q = [0, 0, 0]; q[ax] = s; q[u] = a; q[v] = b; return corner(q, ax); };
      face([at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)]);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const q = (w: number) => { const r = [0, 0, 0]; r[ax] = w; r[u] = a; r[v] = b; return r; };
      face([corner(q(-1), u), corner(q(1), u), corner(q(1), v), corner(q(-1), v)]);
    }
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    const q = [x, y, z];
    face([corner(q, 0), corner(q, 1), corner(q, 2)]);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
  return g;
}

export class Sculpture {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(26, 1, 0.1, 30);
  private group = new Group();
  private geometry = new InstancedBufferGeometry();
  private material: MeshStandardMaterial;
  private depth?: MeshDepthMaterial;
  private uniforms = {
    uA: { value: 0 },
    uSize: { value: 0.03 },
    uPush: { value: 0 },
    uSpin: { value: 0 },
    uPointer: { value: new Vector3(9, 9, 9) },
    uFray: { value: new Vector4(0, -1, 0, 0.5) },
    uLoose: { value: 0.42 },
  };
  private forms = new Map<FormName, Promise<ArrayBuffer>>();
  private form: FormName = "sign";
  private count: number;
  private frame = 0;
  private last = 0;
  private visible = true;
  private disposed = false;

  private step = STEPS;
  private goal = STEPS;
  private play: { from: number; to: number; start: number; ms: number; done: () => void } | null = null;
  private yaw = 0;
  private pitch = 0;
  private spin = { x: 0, y: 0 };
  private sway = 0;
  private swaying = true;
  private pushGoal = 0;
  private scroll = 0;
  private offset = { x: 0, y: 0, scale: 1 };
  private pointer = new Vector2();
  private ray = new Raycaster();
  private hit = new Vector3();
  private lift = new Vector2();

  constructor(private options: SculptureOptions) {
    const { canvas, light } = options;
    this.count = light ? 2600 : 6400;
    this.uniforms.uLoose.value = light ? 0.24 : 0.42;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, light ? 1.5 : 1.75));
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = AgXToneMapping;
    this.renderer.toneMappingExposure = 1.35;
    this.renderer.setClearColor(0x000000, 0);

    const host = canvas.parentElement ?? document.documentElement;
    const [ground, shell, accent, pale] = readColors(
      ["--color-background-body", "--color-text-primary", "--color-accent", "--color-on-accent"],
      host,
    ).map((rgb) => new Color().setRGB(...rgb, SRGBColorSpace));
    const flooded = ground.getHSL({ h: 0, s: 0, l: 0 }).l > 0.4;
    // On the dark ground the form is shell with apricot marks; on the apricot one it is wine with shell marks.
    const base = flooded ? accent.clone().offsetHSL(0, 0.05, 0.07) : shell;
    const mark = flooded ? pale : accent.clone();
    const ember = mark.clone().offsetHSL(-0.045, 0.1, flooded ? -0.1 : -0.17);

    // three.js needs light; the page's own palette supplies its colour
    const key = new DirectionalLight((flooded ? ground : accent).clone().lerp(new Color(1, 1, 1), 0.62), flooded ? 7 : 5.2);
    key.position.set(-4.6, 3.6, 2.9);
    const rim = new DirectionalLight(new Color().setHSL(0.47, 0.42, 0.72), flooded ? 5 : 6.5);
    rim.position.set(4.4, 1.2, -2.2);
    this.scene.add(key, rim, new HemisphereLight(shell, ground, (flooded ? 1.6 : 0.22) + (light ? 0.35 : 0)));
    this.scene.fog = new Fog(ground, 6.6, 10.4);
    if (!light) {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = PCFShadowMap;
      key.castShadow = true;
      key.shadow.mapSize.set(1536, 1536);
      key.shadow.camera.left = key.shadow.camera.bottom = -1.9;
      key.shadow.camera.right = key.shadow.camera.top = 1.9;
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 12;
      key.shadow.normalBias = 0.02;
      key.shadow.radius = 3;
    }
    if (!light) {
      this.scene.environment = this.studio(accent, shell);
      this.scene.environmentIntensity = flooded ? 0.55 : 0.2;
    }

    this.material = new MeshStandardMaterial({ roughness: 0.38, metalness: 0.0 });
    const tones = { uBase: { value: base }, uMark: { value: mark }, uEmber: { value: ember } };
    this.material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms, tones);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\n${TRANSFORM}`)
        .replace("#include <beginnormal_vertex>", "float la = localAlpha(); mat3 lr = tablet(la); vec3 objectNormal = lr * normal; vTone = aTone; vAlpha = la;")
        .replace("#include <begin_vertex>", "vec3 transformed = place(position, la, lr);");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vTone, vAlpha; uniform vec3 uBase, uMark, uEmber;")
        .replace(
          "#include <color_fragment>",
          `vec3 tint = vTone < 0.5 ? mix(uBase, uMark, smoothstep(0.1, 0.5, vTone)) : mix(uMark, uEmber, smoothstep(0.5, 1.0, vTone));
           diffuseColor.rgb = mix(tint, uMark, 0.35 * (1.0 - sqrt(vAlpha)));`,
        );
    };

    const tablet = tabletGeometry();
    this.geometry.setAttribute("position", tablet.getAttribute("position"));
    this.geometry.setAttribute("normal", tablet.getAttribute("normal"));
    this.geometry.instanceCount = this.count;
    this.seedNoise();
    const mesh = new Mesh(this.geometry, this.material);
    mesh.frustumCulled = false;
    if (!light) {
      mesh.castShadow = mesh.receiveShadow = true;
      this.depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
      this.depth.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, this.uniforms);
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", `#include <common>\n${TRANSFORM}`)
          .replace("#include <begin_vertex>", "float la = localAlpha(); vTone = aTone; vAlpha = la; vec3 transformed = place(position, la, tablet(la));");
      };
      mesh.customDepthMaterial = this.depth;
    }
    this.group.add(mesh);
    this.scene.add(this.group);
    this.camera.position.set(0, 0, 6.2);

    canvas.addEventListener("webglcontextlost", this.lost);
    this.resize();
  }

  /** Softboxes for reflections, baked once into an environment map. */
  private studio(accent: Color, shell: Color) {
    const room = new Scene();
    const panel = (color: Color, power: number, w: number, h: number, x: number, y: number, z: number) => {
      const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: color.clone().multiplyScalar(power) }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    panel(accent.clone().lerp(shell, 0.5), 9, 5, 5, -5, 6, 4);
    panel(new Color().setHSL(0.47, 0.35, 0.6), 6, 3, 6, 7, 2, -3);
    panel(shell, 2, 8, 2, 0, -5, 6);
    const pmrem = new PMREMGenerator(this.renderer);
    const { texture } = pmrem.fromScene(room, 0.04);
    pmrem.dispose();
    room.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshBasicMaterial).dispose(); } });
    return texture;
  }

  private seedNoise() {
    const random = seeded(77);
    const noise = new Float32Array(this.count * 3), seed = new Float32Array(this.count * 4);
    // unit-variance data scaled to this scene: the forms' coordinates spread about 0.48
    for (let i = 0; i < noise.length; i++) noise[i] = gaussian(random) * 0.62;
    for (let i = 0; i < seed.length; i++) seed[i] = random();
    this.geometry.setAttribute("aNoise", new InstancedBufferAttribute(noise, 3));
    this.geometry.setAttribute("aSeed", new InstancedBufferAttribute(seed, 4));
    for (const [name, size] of [["aHome", 3], ["aNormal", 3], ["aTone", 1]] as const) {
      const attribute = new InstancedBufferAttribute(new Float32Array(this.count * size), size);
      attribute.setUsage(DynamicDrawUsage);
      this.geometry.setAttribute(name, attribute);
    }
  }

  preload(name: FormName): Promise<ArrayBuffer> {
    let job = this.forms.get(name);
    if (!job) {
      job = fetch(`/art/points/${name}-${this.count}.bin`).then((r) => {
        if (!r.ok) throw new Error(`Sculpture ${name} failed to load (${r.status})`);
        return r.arrayBuffer();
      });
      job.catch(() => this.forms.delete(name));
      this.forms.set(name, job);
    }
    return job;
  }

  private apply(name: FormName, data: ArrayBuffer) {
    const view = new DataView(data);
    const home = this.geometry.getAttribute("aHome") as InstancedBufferAttribute;
    const normal = this.geometry.getAttribute("aNormal") as InstancedBufferAttribute;
    const tone = this.geometry.getAttribute("aTone") as InstancedBufferAttribute;
    for (let i = 0; i < this.count; i++) {
      const o = i * 10;
      home.setXYZ(i, view.getInt16(o, true) / 32767, view.getInt16(o + 2, true) / 32767, view.getInt16(o + 4, true) / 32767);
      normal.setXYZ(i, view.getInt8(o + 6) / 127, view.getInt8(o + 7) / 127, view.getInt8(o + 8) / 127);
      tone.setX(i, view.getUint8(o + 9) / 255);
    }
    home.needsUpdate = normal.needsUpdate = tone.needsUpdate = true;
    this.form = name;
    this.uniforms.uSize.value = SPACING[name][this.options.light ? 1 : 0] * 1.12;
    this.uniforms.uFray.value.set(...FRAY[name]);
    [this.pitch, this.yaw] = TURN[name];
  }

  /** Load the first form and resolve it. */
  async start(name: FormName) {
    const data = await this.preload(name);
    if (this.disposed) return;
    this.apply(name, data);
    // Shaders compile off the main thread where the browser can do that.
    await this.renderer.compileAsync(this.scene, this.camera).catch(() => {});
    if (this.disposed) return;
    this.options.onReady?.();
    if (this.options.reducedMotion) { this.step = this.goal = 0; this.wake(); return; }
    await this.sweep(STEPS * 0.93, 0, 2300);
  }

  /** Noise the current sample away and resolve another. */
  async show(name: FormName) {
    const data = await this.preload(name);
    if (this.disposed) return;
    if (this.options.reducedMotion) { this.apply(name, data); this.wake(); return; }
    await this.sweep(this.step, STEPS * 0.93, 620);
    if (this.disposed) return;
    this.apply(name, data);
    await this.sweep(STEPS * 0.93, 0, 1700);
  }

  private sweep(from: number, to: number, ms: number): Promise<void> {
    this.play?.done();
    return new Promise((done) => {
      this.play = { from, to, start: performance.now(), ms, done };
      this.goal = to;
      this.wake();
    });
  }

  /** Scrub by hand: a DDPM timestep, 0 to 1000. */
  setStep(step: number) {
    this.play?.done();
    this.play = null;
    this.goal = step;
    if (this.options.reducedMotion) this.step = step;
    this.wake();
  }

  get timestep() { return this.play ? this.play.to : this.goal; }

  /** 0 at the top of the section, 1 once it has scrolled away. */
  setScroll(progress: number) {
    if (this.options.reducedMotion || progress === this.scroll) return;
    this.scroll = progress;
    this.wake();
  }

  setSwaying(on: boolean) { this.swaying = on && !this.options.reducedMotion; this.wake(); }

  setVisible(on: boolean) { this.visible = on; if (on) this.wake(); }

  /** Where the form sits: x and y in fractions of the view, and its size. */
  setLayout(x: number, y: number, scale: number) { this.offset = { x, y, scale }; this.wake(); }

  pointerAt(clientX: number, clientY: number) {
    const box = this.options.canvas.getBoundingClientRect();
    this.pointer.set(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2);
    if (this.options.reducedMotion) return;
    this.lift.copy(this.pointer);
    this.ray.setFromCamera(this.pointer, this.camera);
    const { origin, direction } = this.ray.ray;
    const t = (this.group.position.z - origin.z) / direction.z;
    this.hit.copy(direction).multiplyScalar(t).add(origin);
    this.pushGoal = 0.62;
    this.wake();
  }

  pointerLeave() { this.pushGoal = 0; this.lift.set(0, 0); this.wake(); }

  rotateBy(dx: number, dy: number) {
    this.yaw += dx * 0.0062;
    this.pitch = Math.min(1.1, Math.max(-0.9, this.pitch + dy * 0.0045));
    this.spin.y = dx * 0.0062;
    this.spin.x = dy * 0.0045;
    this.wake();
  }

  resize() {
    const { canvas } = this.options;
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.wake();
  }

  private wake() {
    if (!this.frame && !this.disposed && this.visible) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number) => {
    this.frame = 0;
    if (this.disposed || !this.visible) return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    let moving = false;

    if (this.play) {
      const p = Math.min(1, (now - this.play.start) / this.play.ms);
      const e = this.play.to > this.play.from ? p * p * (3 - 2 * p) : 1 - (1 - p) ** 2.4;
      this.step = this.play.from + (this.play.to - this.play.from) * e;
      moving = true;
      if (p >= 1) { const { done } = this.play; this.play = null; done(); }
    } else if (Math.abs(this.goal - this.step) > 0.4) {
      this.step += (this.goal - this.step) * (1 - Math.exp(-dt * 9));
      moving = true;
    } else {
      this.step = this.goal;
    }

    // leaving the section adds noise back
    const away = this.scroll * this.scroll * (3 - 2 * this.scroll);
    const shown = Math.max(this.step, away * STEPS * 0.8);
    this.uniforms.uA.value = alphaBar(shown);

    const push = this.uniforms.uPush;
    if (Math.abs(this.pushGoal - push.value) > 0.002) {
      push.value += (this.pushGoal - push.value) * (1 - Math.exp(-dt * (this.pushGoal ? 7 : 3)));
      moving = true;
    }

    this.yaw += this.spin.y; this.pitch = Math.min(1.1, Math.max(-0.9, this.pitch + this.spin.x));
    this.spin.x *= Math.exp(-dt * 5); this.spin.y *= Math.exp(-dt * 5);
    if (Math.abs(this.spin.x) + Math.abs(this.spin.y) > 1e-4) moving = true;
    if (this.swaying) { this.sway += dt; moving = true; }
    this.uniforms.uSpin.value = this.sway * 0.5;

    const viewH = 2 * Math.tan((this.camera.fov * Math.PI) / 360) * 6.2;
    const viewW = viewH * this.camera.aspect;
    this.group.position.set(this.offset.x * viewW, this.offset.y * viewH + away * 0.5, 0);
    this.group.scale.setScalar(this.offset.scale * (1 - away * 0.12));
    const rx = this.pitch - this.lift.y * 0.07, ry = this.yaw + Math.sin(this.sway * 0.42) * 0.11 + this.lift.x * 0.12;
    const settle = 1 - Math.exp(-dt * 6);
    const before = this.group.rotation.x + this.group.rotation.y;
    this.group.rotation.x += (rx - this.group.rotation.x) * settle;
    this.group.rotation.y += (ry - this.group.rotation.y) * settle;
    if (Math.abs(this.group.rotation.x + this.group.rotation.y - before) > 1e-4) moving = true;
    if (this.options.reducedMotion) this.group.rotation.set(rx, ry, 0);
    this.group.updateMatrixWorld();
    this.uniforms.uPointer.value.copy(this.group.worldToLocal(this.hit.clone()));

    this.renderer.render(this.scene, this.camera);
    if (moving) this.frame = requestAnimationFrame(this.tick);
  };

  private lost = (event: Event) => {
    event.preventDefault();
    this.options.onLost?.();
    this.dispose();
  };

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.play?.done();
    this.options.canvas.removeEventListener("webglcontextlost", this.lost);
    this.geometry.dispose();
    this.material.dispose();
    this.depth?.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}
