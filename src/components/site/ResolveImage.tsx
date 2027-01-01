import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useInView } from "@/hooks/useInView";
import type { ProjectArt } from "@/data/types";
import { cancelResolve, fillWithNoise, resolveInto } from "@/three/denoise";
import { useSite } from "./site-context";

type ResolveImageProps = {
  art: ProjectArt;
  sizes: string;
  className?: string;
  /** Decorative beside its own caption: hides it from screen readers. */
  decorative?: boolean;
};

/**
 * Project artwork that arrives as noise. The real picture is always in the page; a canvas covers it
 * with noise until the file has loaded and the picture is on screen, then clears and unmounts.
 * Lead projects swap to their loop once the picture is clean.
 */
export function ResolveImage({ art, sizes, className, decorative }: ResolveImageProps) {
  const [box, near] = useInView<HTMLElement>({ margin: "25% 0px" });
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [clean, setClean] = useState(false);
  const [loop, setLoop] = useState(false);
  const reduced = useReducedMotion();
  const { paused } = useSite();

  useEffect(() => {
    const cover = canvas.current, img = image.current;
    if (clean || !near || !img) return;
    if (reduced || !cover || !fillWithNoise(cover)) { setClean(true); return; }
    let off = false;
    let io: IntersectionObserver | undefined;
    const play = () => {
      if (off) return;
      io = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        io?.disconnect();
        resolveInto(cover, img).then(() => { if (!off) setClean(true); });
      }, { threshold: 0.2 });
      io.observe(cover);
    };
    img.decode().then(play, () => { if (!off) setClean(true); });
    return () => { off = true; io?.disconnect(); cancelResolve(cover); };
  }, [near, reduced, clean]);

  // Load the loop only when it can be seen, and only once the still has resolved.
  const wantsLoop = Boolean(art.loop) && clean && near && !reduced && !paused;
  useEffect(() => {
    if (!wantsLoop) { setLoop(false); return; }
    const next = new Image();
    next.src = art.loop!;
    let off = false;
    next.decode().then(() => { if (!off) setLoop(true); }, () => {});
    return () => { off = true; };
  }, [wantsLoop, art.loop]);

  return (
    <figure ref={box} data-tilt="" className={clsx("resolve relative m-0 overflow-hidden rounded-lg bg-well", className)}>
      <img
        ref={image}
        src={art.src}
        srcSet={`${art.small} 640w, ${art.src} 1280w`}
        sizes={sizes}
        width={1280}
        height={800}
        alt={decorative ? "" : art.alt}
        loading="lazy"
        decoding="async"
      />
      {loop && <img src={art.loop} width={960} height={600} alt="" aria-hidden="true" />}
      {!clean && <canvas ref={canvas} aria-hidden="true" className="js-only" />}
    </figure>
  );
}
