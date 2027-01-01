/**
 * Light table: a photograph cut into sixteen patches floats above a punched
 * clinical record. The patch under the pointer rises, its neighbours follow
 * with distance, and a dashed drop ties it to the one punch it is read with.
 * The lesion's outline runs across the patches, so they are one picture.
 * The slider is the gap between the photograph and the record.
 *
 * The pattern: a field, with a choice inside it. Springs, a falloff, a hit
 * test on the photograph's resting plane.
 */
const {
  Cam, clamp, disposer, facing, fit, flatDot, mk, open, place, pointer, poly, prism, proj,
  put, reflect, register, ringAt, rings, rrect, seg, solid, spring, stepS, unproj,
} = HL;

const N = 4, T = 20, G = 3, EXT = N * T + (N - 1) * G, TH = 2.6, RISE = 17, HOME = [2, 1];
const mid = (i) => i * (T + G) + T / 2;
const falloff = (d) => (d < 0.5 ? 1 : d < 1.5 ? 0.34 : d < 2.3 ? 0.12 : 0.04);

/** The lesion: an uneven ring, as ground points. */
const LESION = Array.from({ length: 121 }, (_, k) => {
  const a = (k / 120) * Math.PI * 2, r = 25 + 3.4 * Math.sin(3 * a + 0.6) + 2.2 * Math.sin(5 * a);
  return [EXT * 0.53 + r * Math.cos(a), EXT * 0.46 + r * 0.92 * Math.sin(a)];
});

/** The runs of the lesion's outline that fall on patch (i, j). */
function runsOn(i, j) {
  const u = i * (T + G), v = j * (T + G), out = [];
  let cur = [];
  for (const p of LESION) {
    if (p[0] >= u + 0.8 && p[0] <= u + T - 0.8 && p[1] >= v + 0.8 && p[1] <= v + T - 0.8) cur.push(p);
    else if (cur.length) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out.filter((r) => r.length > 1);
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.62);
  fit(C, [[-9, -9, -9], [EXT + 9, EXT + 9, -9], [EXT + 9, -9, -9], [-9, EXT + 9, -9], [0, 0, 46 + RISE]], 200, 166);
  const P = proj(C), front = facing(C);
  let over = null;
  const gap = spring(value, { eps: 0.03 });

  const g = mk("g", {}, svg);
  const [tr, ti] = rings(-9, -9, EXT + 9, EXT + 9, 9, 1.8);
  reflect(svg, g, P, front, tr, -9, 10);
  put(solid(g), prism(P, front, tr, ti, -9, 0));
  const [cr, ci] = rings(-1, -1, EXT + 1, EXT + 1, 4, 1.1);
  put(solid(g), prism(P, front, cr, ci, 1.6, 2.8));
  // the record: a header rule and one punch for each patch
  mk("path", { d: seg(P(4, 3.4, 2.8), P(EXT * 0.44, 3.4, 2.8)), class: "nf lo" }, g);
  const punches = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    mk("path", { d: poly(ringAt(P, rrect(mid(i) - 4.4, mid(j) - 2.2, mid(i) + 4.4, mid(j) + 2.2, 2.2, 5), 2.8)), class: "nf lo" }, g);
    const dot = flatDot(g, C, 1.15, "dot off");
    place(dot, P(mid(i), mid(j), 2.8));
    punches.push({ i, j, dot });
  }
  const drop = mk("path", { class: "nf dash" }, g);

  const tiles = [];
  for (let s = 0; s <= 2 * (N - 1); s++) for (let i = 0; i < N; i++) {
    const j = s - i;
    if (j < 0 || j >= N) continue;
    const u = i * (T + G), v = j * (T + G);
    const [ring, inner] = rings(u, v, u + T, v + T, 3, 0.9);
    const el = solid(g), runs = runsOn(i, j);
    const line = mk("path", { class: "nf" }, el.g);
    // at rest the picture is not flat: it swells towards the home patch
    const h0 = 7 * falloff(Math.hypot(i - HOME[0], j - HOME[1])) + 1.6 * Math.sin(i * 1.3 + j * 0.8);
    tiles.push({ i, j, ring, inner, el, runs, line, h0, sp: spring(h0, { eps: 0.03 }), drawn: NaN });
  }

  function draw() {
    for (const t of tiles) {
      const z = gap.x + t.sp.x;
      if (z === t.drawn) continue;
      t.drawn = z;
      put(t.el, prism(P, front, t.ring, t.inner, z, z + TH));
      t.line.setAttribute("d", t.runs.map((r) => open(r.map((p) => P(p[0], p[1], z + TH)))).join(""));
    }
    const c = tiles.find((t) => t.i === want[0] && t.j === want[1]);
    drop.setAttribute("d", seg(P(mid(c.i), mid(c.j), 2.8), P(mid(c.i), mid(c.j), gap.x + c.sp.x)));
  }

  let want = HOME;
  const B = register(stage, (dt) => {
    let m = stepS(gap, dt);
    for (const t of tiles) if (stepS(t.sp, dt)) m = true;
    draw();
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    if (over) {
      want = [clamp(Math.floor(over[0] / (T + G)), 0, N - 1), clamp(Math.floor(over[1] / (T + G)), 0, N - 1)];
      read.textContent = `patch ${want[0] + 1}·${want[1] + 1}`;
    } else { want = HOME; read.textContent = "rest"; }
    for (const t of tiles) {
      t.sp.t = over ? RISE * falloff(Math.hypot(t.i - want[0], t.j - want[1])) : t.h0;
      const on = t.i === want[0] && t.j === want[1];
      t.el.sil.classList.toggle("hi", on);
    }
    for (const p of punches) {
      const on = p.i === want[0] && p.j === want[1];
      p.dot.setAttribute("class", on ? "dot" : "dot off");
    }
    B.wake();
  }
  retarget();

  // the photograph's resting plane never moves, so a patch cannot lift out from under the pointer
  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], gap.t + TH); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { gap.t = v; B.wake(); }, destroy: bag.dispose };
}

hairline({
  name: "light-table",
  means: "A photograph in patches above a clinical record: point at a patch and see the entry it is read with.",
  rules: [1, 3, 5, 6],
  range: [16, 30, 44],
  tour: [[200, 92], [268, 140], [150, 150], null],
  mount,
});
