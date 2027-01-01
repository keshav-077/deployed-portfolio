import { useEffect, useRef, type HTMLAttributes } from "react";
import { clsx } from "clsx";

type BandProps = HTMLAttributes<HTMLElement> & { id?: string };

/** A page section. Anything inside marked `settle` rises into place once, as it comes into view. */
export function Band({ className, children, ...rest }: BandProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const nodes = ref.current?.querySelectorAll(".settle");
    if (!nodes?.length) return;
    if (typeof IntersectionObserver === "undefined") { nodes.forEach((n) => n.classList.add("is-in")); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
  return (
    <section ref={ref} className={clsx("relative", className)} {...rest}>
      {children}
    </section>
  );
}

/** The page's one container: capped, centred, with fluid gutters. */
export const frame = "mx-auto w-full max-w-page px-gutter";
