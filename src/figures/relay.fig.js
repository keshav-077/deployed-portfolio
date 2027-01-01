/**
 * Relay: five stepped stands, each an agent, each with a shallow dish on top.
 * One bead is the message. Point at a stand and it rises to meet the bead,
 * which hops there dish by dish; its neighbours rise less, staggered outwards.
 * Each stand is numbered in dots on its top edge. The slider is the stagger.
 *
 * The pattern: one of many. Tweens, a stagger by distance, a hit test on each
 * stand's own resting top.
 */
const {
  Cam, clamp, disposer, facing, fit, flatDot, hull, mk, open, place, pointer, poly, prism, proj,
  put, reflect, register, ringAt, rings, run, solid, tdone, tset, tval, tween, unproj,
} = HL;

const N = 5, W = 25, D = 46, GAP = 6, STEP = 14, LOW = 9, LIFT = 11, BEAD = 5.2, HOME = 1;
const x0 = (i) => i * (W + GAP), top0 = (i) => LOW + (N - 1 - i) * STEP;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  const C = Cam(45, 0.5, 1.5);
  fit(C, [[0, 0, 0], [x0(N - 1) + W, D, 0], [0, D, 0], [x0(N - 1) + W, 0, 0], [0, 0, top0(0) + LIFT + 12]], 200, 164);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const stands = [];
  for (let i = 0; i < N; i++) {
    const [ring, inner] = rings(x0(i), 0, x0(i) + W, D, 6, 1.3);
    const [lip] = rings(x0(i) + 4.5, 8, x0(i) + W - 4.5, D - 12, 7, 1);
    const [floor] = rings(x0(i) + 6.5, 10, x0(i) + W - 6.5, D - 14, 5.5, 1);
    if (i === N - 1) reflect(svg, g, P, front, ring, 0, 10);
    const el = solid(g);
    const rim = mk("path", { class: "nf" }, el.g), seam = mk("path", { class: "nf lo" }, el.g), dots = [];
    for (let k = 0; k <= i; k++) dots.push(flatDot(el.g, C, 0.85, "dot m"));
    stands.push({ i, ring, inner, lip, floor, el, rim, seam, dots, up: tween(0), drawn: NaN });
  }
  // The bead is always painted last: every later stand is lower, so none can cover it.
  const bead = mk("ellipse", { rx: BEAD * 1.5, ry: BEAD * 1.5, class: "sil hi" }, g);
  const at = tween(HOME);

  function drawStand(s, lift) {
    if (lift === s.drawn) return;
    s.drawn = lift;
    const h = top0(s.i) + lift;
    put(s.el, prism(P, front, s.ring, s.inner, 0, h));
    s.rim.setAttribute("d", poly(ringAt(P, s.lip, h)));
    s.seam.setAttribute("d", open(ringAt(P, run(s.floor, (q) => !front(q)), h - 2.4)));
    s.dots.forEach((el, k) => place(el, P(x0(s.i) + W / 2 + (k - s.i / 2) * 3.6, D - 5.6, h)));
  }

  function drawBead(p, now) {
    const a = clamp(Math.floor(p), 0, N - 2), f = clamp(p - a, 0, 1);
    const z = (i) => top0(i) + tval(stands[i].up, now);
    const hop = 13 * Math.sin(Math.PI * f);
    place(bead, P(x0(0) + W / 2 + p * (W + GAP), (D - 4) / 2, z(a) + (z(a + 1) - z(a)) * f + hop + BEAD * 0.75));
  }

  const B = register(stage, (_dt, now) => {
    let moving = !tdone(at, now);
    for (const s of stands) { drawStand(s, tval(s.up, now)); if (!tdone(s.up, now)) moving = true; }
    drawBead(tval(at, now), now);
    return moving;
  });
  bag.add(B.unregister);

  let act = -1;
  function choose(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    for (const s of stands) {
      const d = Math.abs(s.i - a);
      tset(s.up, a < 0 ? 0 : d === 0 ? LIFT : d === 1 ? LIFT * 0.34 : 0, now, Math.abs(s.i - from) * stag);
      s.el.sil.classList.toggle("hi", d === 0 && a >= 0);
    }
    tset(at, a < 0 ? HOME : a, now, 0);
    read.textContent = a < 0 ? "rest" : `agent ${a + 1}`;
    B.wake();
  }

  /** The stand whose resting top, on its own plane, is nearest the pointer. */
  function hit([sx, sy]) {
    let best = -1, near = 40;
    for (const s of stands) {
      const [x, y] = unproj(C, sx, sy, top0(s.i));
      const d = Math.hypot(x - x0(s.i) - W / 2, (y - D / 2) * 0.55);
      if (d < near) { near = d; best = s.i; }
    }
    return best;
  }

  bag.add(pointer(stage, { move: (p) => choose(hit(p)), leave: () => choose(-1) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

hairline({
  name: "relay",
  means: "Five agents on stepped stands: point at one and the message hops there, dish by dish.",
  rules: [1, 2, 3, 10],
  range: [0, 45, 90],
  tour: [[122, 112], [196, 168], [284, 226], null],
  mount,
});
