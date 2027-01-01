// The DDPM forward process with the cosine schedule (Nichol & Dhariwal, 2021).
// One schedule drives the sculpture, the image transitions and the scroll strip.

export const STEPS = 1000;
const OFFSET = 0.008;

const curve = (t: number) => Math.cos(((t / STEPS + OFFSET) / (1 + OFFSET)) * (Math.PI / 2)) ** 2;

/** Alpha-bar: how much of the original signal is left at step t, from 1 (clean) to 0 (noise). */
export function alphaBar(t: number): number {
  const step = Math.min(STEPS, Math.max(0, t));
  return Math.min(1, Math.max(0, curve(step) / curve(0)));
}

/** x_t = sqrt(a) * x_0 + sqrt(1 - a) * noise */
export function forward(x0: number, noise: number, t: number): number {
  const a = alphaBar(t);
  return Math.sqrt(a) * x0 + Math.sqrt(1 - a) * noise;
}

/** Repeatable uniform numbers, so the server, the tests and the browser agree. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box-Muller: one standard normal draw. */
export function gaussian(random: () => number): number {
  const u = Math.max(1e-7, random());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}
