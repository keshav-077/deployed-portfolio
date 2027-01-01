import { useEffect, useRef } from "react";
import { clsx } from "clsx";

type FigureName = "relay" | "light-table" | "sieve";

type Mounted = { set: (value: number) => void; destroy: () => void };
type Figure = { means: string; range: [number, number, number]; tour: ([number, number] | null)[]; mount: (host: { stage: HTMLElement; svg: SVGSVGElement; read: HTMLElement }, value: number) => Mounted };

const FIGURES: Record<FigureName, () => Promise<{ default: Figure }>> = {
  relay: () => import("@/figures/relay.fig.js"),
  "light-table": () => import("@/figures/light-table.fig.js"),
  sieve: () => import("@/figures/sieve.fig.js"),
};

/** An isometric line figure on Hairline's engine. It answers the pointer, and its corner names what is under it. */
export function HairlineFigure({ name, label, className }: { name: FigureName; label?: string; className?: string }) {
  const stage = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const read = useRef<HTMLOutputElement>(null);

  useEffect(() => {
    let off = false;
    let live: Mounted | undefined;
    let walk: { stop: () => void } | undefined;
    let io: IntersectionObserver | undefined;
    void Promise.all([FIGURES[name](), import("@/figures/kernel.js")]).then(([{ default: figure }, { default: HL }]) => {
      const host = stage.current;
      if (off || !host || !svg.current || !read.current) return;
      HL.inject(document);
      live = figure.mount({ stage: host, svg: svg.current, read: read.current }, figure.range[1]);
      // One lap by an unseen pointer the first time it is on screen, so the gesture is discoverable.
      if (!HL.reducedMotion()) {
        io = new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting) return;
          io?.disconnect();
          let left = figure.tour.length;
          walk = HL.tour(host, figure.tour, () => { if (--left <= 0) walk?.stop(); });
        }, { threshold: 0.6 });
        io.observe(host);
      }
    });
    return () => { off = true; io?.disconnect(); walk?.stop(); live?.destroy(); };
  }, [name]);

  return (
    <figure ref={stage} data-hairline="" className={clsx("hairline relative m-0", className)}>
      <svg ref={svg} viewBox="0 0 400 320" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} />
      <output ref={read} aria-hidden="true" className="absolute bottom-2 left-2 text-sm tabular-nums text-soft" />
    </figure>
  );
}
