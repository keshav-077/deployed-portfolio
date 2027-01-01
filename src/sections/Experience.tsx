import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { clsx } from "clsx";
import { Band, frame } from "@/components/site/Band";
import { HairlineFigure } from "@/components/site/HairlineFigure";
import { OrgLogo } from "@/components/site/OrgLogo";
import { experience } from "@/data/experience";
import { sortByDate } from "@/lib/sortByDate";

const roles = sortByDate(experience, (e) => e.startDate);

const month = (value: string) => {
  const [y, m] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1));
};

export function Experience() {
  return (
    <Band id="experience" aria-labelledby="experience-title" className="border-t border-line py-section">
      <section className={clsx(frame, "grid gap-x-8 gap-y-12 lg:grid-cols-12")}>
        <VStack className="gap-8 self-start lg:sticky lg:top-28 lg:col-span-5">
          <Heading id="experience-title" level={2} type="display-2" className="settle">
            Three roles, from research to production
          </Heading>
          <HairlineFigure
            name="relay"
            label="Five trays stepping down, each an agent, with a bead being passed along them. Point at a tray to call the bead to it."
            className="w-full max-w-lg lg:-mt-10"
          />
        </VStack>

        <ol className="lg:col-span-6 lg:col-start-7">
          {roles.map((job) => (
            <li key={`${job.company}-${job.startDate}`} className="border-b border-line py-10 first:pt-0 last:border-0">
              <VStack className="settle gap-5">
                <HStack justify="between" align="start" gap={4}>
                  <VStack className="gap-1">
                    <Heading level={3} type="display-3">{job.role}</Heading>
                    <Text as="p" weight="medium">{job.company}, {job.location}</Text>
                    <Text as="p" color="secondary">
                      <time dateTime={job.startDate}>{month(job.startDate)}</time> to <time dateTime={job.endDate}>{month(job.endDate)}</time>
                    </Text>
                  </VStack>
                  <OrgLogo src={job.logo} label={job.company} wide={job.logoVariant === "wide"} />
                </HStack>
                {job.bullets.map((b) => <Text key={b} as="p" color="secondary" className="max-w-prose">{b}</Text>)}
              </VStack>
            </li>
          ))}
        </ol>
      </section>
    </Band>
  );
}
