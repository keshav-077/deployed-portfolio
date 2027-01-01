import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { alphaBar, forward, gaussian, seeded, STEPS } from "@/three/schedule";

describe("the noise schedule", () => {
  it("starts clean and ends as noise", () => {
    expect(alphaBar(0)).toBe(1);
    expect(alphaBar(STEPS)).toBeCloseTo(0, 6);
    expect(forward(0.7, -2, 0)).toBeCloseTo(0.7, 9);
    expect(forward(0.7, -2, STEPS)).toBeCloseTo(-2, 3);
  });

  it("only ever loses signal as steps go up, and stays between 0 and 1", () => {
    fc.assert(fc.property(fc.double({ min: 0, max: STEPS, noNaN: true }), fc.double({ min: 0, max: STEPS, noNaN: true }), (a, b) => {
      const [lo, hi] = a < b ? [a, b] : [b, a];
      expect(alphaBar(lo)).toBeGreaterThanOrEqual(alphaBar(hi));
      expect(alphaBar(hi)).toBeGreaterThanOrEqual(0);
      expect(alphaBar(lo)).toBeLessThanOrEqual(1);
    }));
  });

  it("clamps steps outside its range", () => {
    expect(alphaBar(-50)).toBe(1);
    expect(alphaBar(STEPS * 2)).toBe(alphaBar(STEPS));
  });

  it("draws repeatable, roughly standard normal noise", () => {
    const a = seeded(7), b = seeded(7);
    expect(Array.from({ length: 5 }, a)).toEqual(Array.from({ length: 5 }, b));
    const random = seeded(1), n = 20000;
    const xs = Array.from({ length: n }, () => gaussian(random));
    const mean = xs.reduce((s, x) => s + x, 0) / n;
    const variance = xs.reduce((s, x) => s + (x - mean) ** 2, 0) / n;
    expect(Math.abs(mean)).toBeLessThan(0.03);
    expect(Math.abs(variance - 1)).toBeLessThan(0.05);
  });
});
