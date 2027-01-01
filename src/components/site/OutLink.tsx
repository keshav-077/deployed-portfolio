import type { ReactNode } from "react";
import { clsx } from "clsx";

/** A text link with a full-height hit area. Opens other sites in a new tab and says so. */
export function OutLink({ href, children, label, className }: { href: string; children: ReactNode; label?: string; className?: string }) {
  const outside = /^https?:/.test(href);
  return (
    <a
      href={href}
      aria-label={label && outside ? `${label} (opens in a new tab)` : label}
      {...(outside ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={clsx(
        "relative z-raised inline-flex min-h-11 items-center whitespace-nowrap font-medium text-ink underline decoration-line-strong decoration-1 underline-offset-4 transition-colors duration-fast hover:text-signal hover:decoration-signal",
        className,
      )}
    >
      {children}
    </a>
  );
}
