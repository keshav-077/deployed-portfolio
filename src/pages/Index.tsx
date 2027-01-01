import { lazy, Suspense, useEffect } from "react";
import { Nav } from "@/components/site/Nav";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { About } from "@/sections/About";
import { Hero } from "@/sections/Hero";

/** Resolves when the browser is idle, or at the first scroll, touch, click or key, whichever is sooner. */
const firstQuietMoment = () =>
  new Promise<void>((resolve) => {
    if (typeof window === "undefined") return resolve();
    const signs = ["scroll", "pointerdown", "keydown", "touchstart"] as const;
    const go = () => { signs.forEach((s) => window.removeEventListener(s, go)); resolve(); };
    signs.forEach((s) => window.addEventListener(s, go, { passive: true, once: true }));
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(go, { timeout: 2500 });
    else window.setTimeout(go, 600);
  });

// Everything below the first two screens arrives in its own chunk. Its HTML is already on the page.
const Rest = lazy(() => firstQuietMoment().then(() => import("@/sections/Rest")));

const Index = () => {
  const reduced = useReducedMotion();

  // Smooth wheel scrolling and in-page links; native scrolling with reduced motion.
  useEffect(() => {
    if (reduced) return;
    let stop = () => {};
    let off = false;
    void import("lenis").then(({ default: Lenis }) => {
      if (off) return;
      const lenis = new Lenis({ anchors: true, lerp: 0.12 }); // it reads scroll-padding-top for the nav's height;
      let frame = requestAnimationFrame(function raf(time) {
        lenis.raf(time);
        frame = requestAnimationFrame(raf);
      });
      stop = () => {
        cancelAnimationFrame(frame);
        lenis.destroy();
      };
    });
    return () => {
      off = true;
      stop();
    };
  }, [reduced]);

  return (
    <>
      <a href="#work" className="fixed left-4 top-4 z-modal -translate-y-24 rounded-full bg-signal px-5 py-3 text-on-signal focus:translate-y-0">
        Skip to work
      </a>
      <Nav />
      <main>
        <Hero />
        <About />
        <Suspense fallback={<section aria-busy="true" className="min-h-screen" />}>
          <Rest />
        </Suspense>
      </main>
    </>
  );
};

export default Index;
