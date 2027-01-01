import { useMemo } from "react";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden";
import { VStack } from "@astryxdesign/core/VStack";
import { clsx } from "clsx";
import { Band, frame } from "@/components/site/Band";
import { useSite } from "@/components/site/site-context";
import { skills } from "@/data/skills";
import { displayProjects } from "@/lib/enrichProjects";
import { projectsUsing } from "@/lib/skillMatches";

export function Skills() {
  const { skill: chosen, setSkill } = useSite();
  const counts = useMemo(() => new Map(skills.flatMap((g) => g.skills).map((s) => [s, projectsUsing(s, displayProjects).length])), []);

  const choose = (skill: string) => {
    setSkill(skill);
    document.getElementById("cases")?.scrollIntoView();
  };

  return (
    <Band id="skills" aria-labelledby="skills-title" className="py-section-l">
      <VStack className={clsx(frame, "gap-14")}>
        <section className="grid items-end gap-x-8 gap-y-5 lg:grid-cols-12">
          <Heading id="skills-title" level={2} type="display-2" className="settle lg:col-span-7">What I build with</Heading>
          <Text as="p" color="secondary" className="settle max-w-sm lg:col-span-4 lg:col-start-9">
            Numbers count the projects here that use a tool. Choose one to see them.
          </Text>
        </section>
        <section>
          {skills.map((group) => (
            <section key={group.title} className="grid gap-x-8 gap-y-3 border-t border-line py-7 lg:grid-cols-12">
              <Heading level={3} className="font-sans text-base font-normal text-soft lg:col-span-3">{group.title}</Heading>
              <ul className="flex flex-wrap items-baseline gap-x-7 gap-y-1 lg:col-span-9">
                {group.skills.map((s) => {
                  const n = counts.get(s) ?? 0;
                  return (
                    <li key={s} className="whitespace-nowrap font-display text-xl sm:text-display-3">
                      {n ? (
                        <button
                          type="button"
                          aria-pressed={chosen === s}
                          onClick={() => choose(s)}
                          className={clsx("min-h-11 text-left transition-colors duration-fast hover:text-signal", chosen === s ? "text-signal" : "text-ink")}
                        >
                          {s}
                          <sup className="ml-1 font-sans text-sm font-medium tabular-nums text-signal">
                            {n}
                            <VisuallyHidden>{n === 1 ? " project" : " projects"}</VisuallyHidden>
                          </sup>
                        </button>
                      ) : (
                        <b className="inline-flex min-h-11 items-center font-semibold text-faint">{s}</b>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </section>
      </VStack>
    </Band>
  );
}
