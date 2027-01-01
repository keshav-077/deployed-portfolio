import { Button } from "@astryxdesign/core/Button";
import { Drawer } from "@astryxdesign/core/Drawer";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { clsx } from "clsx";
import { SECTIONS } from "@/data/sections";

type SectionMenuProps = { isOpen: boolean; onOpenChange: (open: boolean) => void; active: string };

/** Every section, in a drawer. Loaded the first time someone opens it. */
export default function SectionMenu({ isOpen, onOpenChange, active }: SectionMenuProps) {
  return (
    <Drawer isOpen={isOpen} onOpenChange={onOpenChange} label="All sections" width={420} padding={6} data-lenis-prevent="">
      <VStack className="gap-6">
        <HStack justify="end">
          <Button label="Close" variant="ghost" onClick={() => onOpenChange(false)} />
        </HStack>
        <ul>
          {SECTIONS.map(({ id, label }) => (
            <li key={id} className="border-b border-line">
              <a
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                onClick={() => onOpenChange(false)}
                className={clsx(
                  "flex min-h-12 items-center font-display text-display-3 transition-colors duration-fast hover:text-signal",
                  active === id ? "text-signal" : "text-ink",
                )}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </VStack>
    </Drawer>
  );
}
