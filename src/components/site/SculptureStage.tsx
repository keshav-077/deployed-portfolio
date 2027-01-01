import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { clsx } from "clsx";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { FormName, Sculpture } from "@/three/sculpture";
import { useSite } from "./site-context";

export type StageHandle = { show: (form: FormName) => Promise<void>; setStep: (step: number) => void };

type Layout = { x: number; y: number; scale: number };

type SculptureStageProps = {
  ref?: Ref<StageHandle>;
  form: FormName;
  label: string;
  /** Where the form sits on wide and on narrow screens, in fractions of the stage. */
  layout: (form: FormName, wide: boolean) => Layout;
  /** Dissolve as the section scrolls away. */
  dissolves?: boolean;
  still: string;
  className?: string;
  onReady?: () => void;
  /** WebGL is missing or was lost: the still has taken over, so controls for the scene should go. */
  onFail?: () => void;
};

/** Hosts the live sculpture: loads three.js after first paint, sleeps off screen, frees the GPU on unmount. */
export function SculptureStage({ ref, form, label, layout, dissolves, still, className, onReady, onFail }: SculptureStageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Sculpture | null>(null);
  const current = useRef<FormName>(form);
  const place = useRef(() => {});
  const ready = useRef(onReady);
  ready.current = onReady;
  const [failed, setFailed] = useState(false);
  const fail = useRef(() => {});
  fail.current = () => { setFailed(true); onFail?.(); };
  const reduced = useReducedMotion();
  const { paused } = useSite();
  const calm = useRef(paused);
  calm.current = paused;

  useImperativeHandle(ref, () => ({
    async show(next) {
      const s = scene.current;
      if (!s) return;
      await s.preload(next);
      current.current = next;
      const swap = s.show(next);
      // reposition while everything is still noise
      window.setTimeout(() => place.current(), reduced ? 0 : 620);
      await swap;
    },
    setStep: (step) => scene.current?.setStep(step),
  }), [reduced]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let off = false;
    const clean: (() => void)[] = [];

    const boot = async () => {
      // Ask before downloading: without WebGL 2 the still takes over and three.js is never fetched.
      if (!document.createElement("canvas").getContext("webgl2")) { fail.current(); return; }
      const { Sculpture } = await import("@/three/sculpture");
      if (off) return;
      const light = window.matchMedia("(pointer: coarse), (max-width: 60rem)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
      let s: Sculpture;
      try {
        s = new Sculpture({ canvas: el, light, reducedMotion: reduced, onReady: () => ready.current?.(), onLost: () => fail.current() });
      } catch {
        fail.current();
        return;
      }
      scene.current = s;
      if (import.meta.env.DEV) (window as unknown as { sculpture: Sculpture }).sculpture = s;
      place.current = () => {
        const { x, y, scale } = layout(current.current, el.clientWidth >= 960);
        s.setLayout(x, y, scale);
      };
      place.current();
      s.setSwaying(!calm.current);

      const size = new ResizeObserver(() => { s.resize(); place.current(); });
      size.observe(el);
      const sight = new IntersectionObserver(([entry]) => s.setVisible(entry.isIntersecting));
      sight.observe(el);
      clean.push(() => size.disconnect(), () => sight.disconnect());

      if (dissolves) {
        const onScroll = () => {
          const box = el.getBoundingClientRect();
          s.setScroll(Math.min(1, Math.max(0, -box.top / (box.height * 0.85))));
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        clean.push(() => window.removeEventListener("scroll", onScroll));
      }

      let drag: { x: number; y: number } | null = null;
      const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY }; if (e.pointerType === "mouse") el.setPointerCapture(e.pointerId); };
      const move = (e: PointerEvent) => {
        if (drag) { s.rotateBy(e.clientX - drag.x, e.pointerType === "mouse" ? e.clientY - drag.y : 0); drag = { x: e.clientX, y: e.clientY }; }
        if (e.pointerType === "mouse") s.pointerAt(e.clientX, e.clientY);
      };
      const up = () => { drag = null; };
      const leave = () => { drag = null; s.pointerLeave(); };
      const events = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", leave], ["pointerleave", leave]] as const;
      for (const [name, fn] of events) el.addEventListener(name, fn as EventListener);
      clean.push(() => { for (const [name, fn] of events) el.removeEventListener(name, fn as EventListener); });

      s.start(current.current).catch(() => { s.dispose(); fail.current(); });
    };

    // The words come first: wait for the page to settle before fetching three.js.
    const idles = typeof window.requestIdleCallback === "function";
    const id = idles ? window.requestIdleCallback(() => void boot(), { timeout: 900 }) : window.setTimeout(() => void boot(), 200);
    return () => {
      off = true;
      if (idles) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
      clean.forEach((fn) => fn());
      scene.current?.dispose();
      scene.current = null;
    };
    // layout is a module constant in both callers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, dissolves]);

  useEffect(() => { scene.current?.setSwaying(!paused); }, [paused]);

  return (
    <figure className={clsx("m-0", className)}>
      {failed ? (
        <img src={still} alt={label} width={1280} height={1280} className="h-full w-full object-contain" />
      ) : (
        <>
          <canvas ref={canvas} role="img" aria-label={label} className="js-only h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" />
          <img src={still} alt={label} width={1280} height={1280} loading="lazy" className="nojs-only h-full w-full object-contain" />
        </>
      )}
    </figure>
  );
}
