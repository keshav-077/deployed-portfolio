import { Collapsible } from "@astryxdesign/core/Collapsible";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { clsx } from "clsx";
import { Band, frame } from "@/components/site/Band";
import { OrgLogo } from "@/components/site/OrgLogo";
import { education } from "@/data/education";
import { profile } from "@/data/profile";
import type { Education as School } from "@/data/types";
import { sortByDate } from "@/lib/sortByDate";

/** Oldest first: this section reads left to right, as time does. */
const schools = [...sortByDate(education, (e) => e.startYear)].reverse();
const from = Math.min(...schools.map((s) => s.startYear));
const years = Array.from({ length: Math.max(...schools.map((s) => s.endYear)) - from + 1 }, (_, i) => from + i);

const SPAN = ["lg:col-span-4 lg:col-start-1", "lg:col-span-2 lg:col-start-5"];

const More = ({ title, items }: { title: string; items?: string[] }) =>
  items?.length ? (
    <Collapsible trigger={<Text weight="medium">{title}</Text>} defaultIsOpen={false} className="border-t border-line py-1">
      <Text as="p" color="secondary" className="pb-4">{items.join(", ")}.</Text>
    </Collapsible>
  ) : null;

function Course({ school }: { school: School }) {
  return (
    <article className="settle flex flex-col gap-6">
      <HStack gap={4} align="center">
        <OrgLogo src={school.logo} label={school.institution} wide={school.logoVariant === "wide"} />
        <Text as="p" weight="medium">{school.institution}</Text>
      </HStack>
      <Heading level={3} type="display-3">{school.program}</Heading>
      <Text as="p" color="secondary" className="max-w-prose">{school.focus}</Text>
      <VStack className="border-b border-line">
        <More title="Coursework" items={school.coursework} />
        <More title="What I took from it" items={school.highlights} />
        <More title="Tools" items={school.technologies} />
        <More title="Results" items={school.achievements} />
      </VStack>
    </article>
  );
}

export function Education() {
  return (
    <Band id="education" aria-labelledby="education-title" className="border-t border-line py-section">
      <VStack className={clsx(frame, "gap-14")}>
        <section className="grid gap-x-8 gap-y-6 lg:grid-cols-12">
          <Heading id="education-title" level={2} type="display-2" className="settle lg:col-span-6">Engineering first, then management</Heading>
          <Text as="p" color="secondary" className="settle self-end lg:col-span-5 lg:col-start-8">{profile.academicIntro}</Text>
        </section>

        <figure aria-label={`Timeline: ${schools.map((s) => `${s.institution}, ${s.startYear} to ${s.endYear}`).join("; ")}`} className="settle m-0 hidden lg:block">
          <ol aria-hidden="true" className="grid grid-cols-6 gap-2">
            {schools.map((s, i) => (
              <li key={s.institution} className={clsx("flex h-20 items-end rounded-lg p-4 font-medium", SPAN[i], i ? "bg-signal text-on-signal" : "bg-well text-ink")}>
                {s.institution.match(/\(([^)]+)\)/)?.[1]}
              </li>
            ))}
          </ol>
          <ol aria-hidden="true" className="mt-3 flex justify-between text-sm tabular-nums text-soft">
            {years.map((y) => <li key={y}>{y}</li>)}
          </ol>
        </figure>

        <section className="grid gap-x-16 gap-y-16 lg:grid-cols-2">
          {schools.map((s) => <Course key={s.institution} school={s} />)}
        </section>
      </VStack>
    </Band>
  );
}
