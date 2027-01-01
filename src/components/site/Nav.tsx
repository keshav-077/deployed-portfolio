// Structure and the travelling highlight adapted from "Floating Glassmorphic Navbar with
// Morphing Pill Indicator" by themeocean: https://21st.dev/@themeocean/components/floating-glassmorphic-navbar-with-morphing-pill-indicator
import { lazy, Suspense, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { m, useScroll, useSpring } from "framer-motion";
import { Menu } from "lucide-react";
import { clsx } from "clsx";
import { profile } from "@/data/profile";
import { SECTIONS } from "@/data/sections";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useMagnetic } from "@/hooks/useMagnetic";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const SectionMenu = lazy(() => import("./SectionMenu"));

const IDS = SECTIONS.map((s) => s.id);
const PRIMARY = SECTIONS.filter((s) => s.primary);
const SPRING = { type: "spring", stiffness: 420, damping: 38, mass: 0.8 } as const;

export function Nav() {
  const active = useActiveSection(IDS);
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const cta = useMagnetic();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 260, damping: 40, restDelta: 0.0005 });
  const lit = hovered ?? active;

  return (
    <>
    <header className="pointer-events-none fixed inset-x-0 top-3 z-nav flex justify-center px-3 sm:top-4">
      <nav
        aria-label="Main"
        className="pointer-events-auto relative flex items-center gap-1 overflow-hidden rounded-full border border-line bg-glass p-1.5 backdrop-blur-xl"
      >
        <a href="#home" aria-label={`${profile.name}, back to top`} className="flex h-11 items-center rounded-full px-4 font-display text-2xl leading-none text-ink">
          Kesavardhan
        </a>

        <ul className="hidden items-center lg:flex" onPointerLeave={() => setHovered(null)}>
          {PRIMARY.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(id)}
                onFocus={() => setHovered(id)}
                onBlur={() => setHovered(null)}
                className={clsx(
                  "relative isolate flex h-11 items-center whitespace-nowrap rounded-full px-4 text-base transition-colors duration-fast",
                  lit === id ? "text-ink" : "text-soft",
                )}
              >
                {lit === id && (
                  <m.b layoutId="nav-highlight" aria-hidden="true" transition={reduced ? { duration: 0 } : SPRING} className="absolute inset-0 -z-10 rounded-full bg-well" />
                )}
                {label}
              </a>
            </li>
          ))}
        </ul>

        <Button ref={cta} label="Get in touch" variant="primary" href="#contact" className="max-sm:hidden" />
        <Button label="Menu" variant="ghost" icon={<Menu size={18} aria-hidden="true" />} aria-expanded={open} onClick={() => { setOpened(true); setOpen(true); }} />

        <i aria-hidden="true" className="speckle pointer-events-none absolute inset-x-0 bottom-0 h-1" />
        <m.i aria-hidden="true" style={{ scaleX: progress }} className="strip pointer-events-none absolute inset-x-0 bottom-0 h-1" />
      </nav>

    </header>
    {/* Outside the header, which lets the pointer through everywhere but the pill. */}
    {opened && (
      <Suspense fallback={null}>
        <SectionMenu isOpen={open} onOpenChange={setOpen} active={active} />
      </Suspense>
    )}
    </>
  );
}
