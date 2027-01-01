import { useEffect, useRef } from "react";
import { useReducedMotion } from "./useReducedMotion";

/** Turns the `[data-tilt]` picture inside an element a few degrees towards the pointer. Mouse only. */
export function useTilt<T extends HTMLElement>(degrees = 3.5) {
  const ref = useRef<T>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const host = ref.current;
    const el = host?.querySelector<HTMLElement>("[data-tilt]");
    if (!host || !el || reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    const at = { x: 0, y: 0 }, goal = { x: 0, y: 0 };
    const step = () => {
      at.x += (goal.x - at.x) * 0.12;
      at.y += (goal.y - at.y) * 0.12;
      const still = Math.abs(goal.x - at.x) + Math.abs(goal.y - at.y) < 0.01;
      el.style.transform = still && !goal.x && !goal.y ? "" : `perspective(1100px) rotateX(${at.y.toFixed(2)}deg) rotateY(${at.x.toFixed(2)}deg)`;
      frame = still ? 0 : requestAnimationFrame(step);
    };
    const run = () => { if (!frame) frame = requestAnimationFrame(step); };
    const move = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      goal.x = ((e.clientX - box.left) / box.width - 0.5) * 2 * degrees;
      goal.y = (0.5 - (e.clientY - box.top) / box.height) * 2 * degrees;
      run();
    };
    const leave = () => { goal.x = goal.y = 0; run(); };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
      el.style.transform = "";
    };
  }, [degrees, reduced]);

  return ref;
}
