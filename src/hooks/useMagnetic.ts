import { useEffect, useRef } from "react";
import { useReducedMotion } from "./useReducedMotion";

/** Lets a button lean towards the pointer while it is near. Mouse only, off with reduced motion. */
export function useMagnetic<T extends HTMLElement = HTMLButtonElement>(pull = 0.28) {
  const ref = useRef<T>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    const at = { x: 0, y: 0 }, goal = { x: 0, y: 0 };
    const step = () => {
      at.x += (goal.x - at.x) * 0.18;
      at.y += (goal.y - at.y) * 0.18;
      const still = Math.abs(goal.x - at.x) + Math.abs(goal.y - at.y) < 0.05;
      el.style.translate = still && !goal.x && !goal.y ? "" : `${at.x.toFixed(2)}px ${at.y.toFixed(2)}px`;
      frame = still ? 0 : requestAnimationFrame(step);
    };
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const cx = box.left - at.x + box.width / 2, cy = box.top - at.y + box.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      const near = Math.abs(dx) < box.width / 2 + 28 && Math.abs(dy) < box.height / 2 + 28;
      goal.x = near ? dx * pull : 0;
      goal.y = near ? dy * pull : 0;
      if (!frame && (near || at.x || at.y)) frame = requestAnimationFrame(step);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
      el.style.translate = "";
    };
  }, [pull, reduced]);

  return ref;
}
