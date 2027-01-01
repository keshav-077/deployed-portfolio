import { useState } from "react";
import { clsx } from "clsx";

/** An organisation's own logo on a pale plate. If the file fails, the name beside it is enough. */
export function OrgLogo({ src, label, wide }: { src?: string; label: string; wide?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    <figure className={clsx("m-0 grid h-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-white p-2", wide ? "w-32" : "w-16")}>
      <img src={src} alt={`${label} logo`} width={128} height={64} loading="lazy" onError={() => setFailed(true)} className="h-full min-h-0 w-full object-contain" />
    </figure>
  );
}
