/**
 * Sieve: a round sieve holding nothing. The mesh gives under the pointer, as
 * if something had landed there, and nothing has. At rest it sags where the
 * last thing lay, and one bright knot of wire marks the spot. The read-out
 * names the opening and what it holds. The slider is how far the mesh gives.
 *
 * The pattern: a field, on three springs. The hit test is the mesh's own flat plane.
 */
const {
  Cam, circ, disposer, facing, fit, flatDot, hull, mk, open, place, pointer, poly, proj,
  reflect, register, ringAt, run, spring, stepS, unproj,
} = HL;

const R = 62, WALL = 3.2, H = 17, MESH = 9, CELL = 11, M = 5, HOME = [16, -10];

/** A run of points ordered left to right on screen. */
const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let give = value;
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[-R, -R, 0], [R, R, 0], [R, -R, 0], [-R, R, 0], [0, 0, H + 6]], 200, 162);
  const P = proj(C), front = facing(C);
  const outer = circ(R, 72), inner = circ(R - WALL, 72);

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, outer, 0, 16);
  mk("path", { d: poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, H)))), class: "sil" }, g);
  mk("path", { d: poly(ringAt(P, inner, H)), class: "nf" }, g);
  mk("path", { d: open(ringAt(P, run(inner, (q) => !front(q)), MESH)), class: "nf lo" }, g);

  const wires = [];
  for (let k = -M; k <= M; k++) for (const dir of [0, 1]) wires.push({ k, dir, el: mk("path", { class: "nf" }, g) });
  const knot = flatDot(g, C, 2.1, "dot");

  // the near wall, one opaque piece, painted over the mesh it hides
  const iF = LR(ringAt(P, run(inner, front), H)), oT = LR(ringAt(P, run(outer, front), H)), oB = LR(ringAt(P, run(outer, front), 0));
  mk("path", { d: poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), class: "fo" }, g);
  mk("path", { d: open(oT), class: "nf lo" }, g);
  mk("path", { d: open(iF), class: "nf" }, g);
  mk("path", { d: open([oT[0], ...oB, oT[oT.length - 1]]), class: "nf sil" }, g);
  // a rolled hoop round the wall
  mk("path", { d: open(LR(ringAt(P, run(outer, front), H * 0.36))), class: "nf lo" }, g);

  const sx = spring(HOME[0]), sy = spring(HOME[1]), sag = spring(give * 0.7, { eps: 0.02 });
  const inside = R - WALL;
  const z = (x, y) => {
    const edge = Math.max(0, 1 - (x * x + y * y) / (inside * inside));
    return MESH - sag.x * Math.min(1, edge * 2.2) * Math.exp(-((x - sx.x) ** 2 + (y - sy.x) ** 2) / 620);
  };

  function draw() {
    for (const w of wires) {
      const a = w.k * CELL, half = Math.sqrt(Math.max(0, inside * inside - a * a)), pts = [];
      for (let i = 0; i <= 26; i++) {
        const b = -half + (2 * half * i) / 26;
        const x = w.dir ? a : b, y = w.dir ? b : a;
        pts.push(P(x, y, z(x, y)));
      }
      w.el.setAttribute("d", open(pts));
    }
    place(knot, P(sx.x, sy.x, z(sx.x, sy.x)));
  }

  const B = register(stage, (dt) => {
    const a = stepS(sx, dt), b = stepS(sy, dt), c = stepS(sag, dt);
    draw();
    return a || b || c;
  });
  bag.add(B.unregister);

  function aim(p) {
    if (p) {
      const [x, y] = unproj(C, p[0], p[1], MESH);
      const d = Math.hypot(x, y), k = d > inside - 17 ? (inside - 17) / d : 1;
      const i = Math.round((x * k) / CELL), j = Math.round((y * k) / CELL);
      sx.t = i * CELL; sy.t = j * CELL; sag.t = give;
      read.textContent = `mesh ${i + M + 1}·${j + M + 1}: 0`;
    } else {
      [sx.t, sy.t] = HOME; sag.t = give * 0.7;
      read.textContent = "rest";
    }
    B.wake();
  }

  bag.add(pointer(stage, { move: aim, leave: () => aim(null) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { give = v; sag.t = v * 0.7; B.wake(); }, destroy: bag.dispose };
}

hairline({
  name: "sieve",
  means: "A sieve with nothing in it: the mesh gives where you point, and still holds nothing.",
  rules: [1, 5, 6, 8],
  range: [4, 7, 9],
  tour: [[150, 150], [250, 150], null],
  mount,
});
