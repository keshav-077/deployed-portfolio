import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { clsx } from "clsx";
import { Band, frame } from "@/components/site/Band";
import { achievements } from "@/data/achievements";
import { certifications } from "@/data/certifications";

const issuers = [...new Set(certifications.map((c) => c.issuer))];

export function Recognition() {
  return (
    <>
      <Band id="achievements" aria-label="Achievements" className="bg-raised py-section-s">
        <ul className={clsx(frame, "grid gap-x-8 gap-y-14 lg:grid-cols-12")}>
          {achievements.map((a, i) => (
            <li key={a.title} className={clsx("settle", i ? "lg:col-span-5 lg:pt-24" : "lg:col-span-7")}>
              <Heading level={2} aria-label={`${a.badge}, ${a.title}`} className={clsx("whitespace-nowrap pb-2 font-display leading-none text-signal", i ? "text-numeral-s" : "text-numeral")}>
                {a.badge}
              </Heading>
              <p className="mt-6 font-display text-display-3 font-semibold">{a.title}</p>
              {a.description && <Text as="p" color="secondary" className="mt-3 max-w-sm">{a.description}</Text>}
            </li>
          ))}
        </ul>
      </Band>

      <Band id="certifications" aria-labelledby="certifications-title" className="py-section">
        <section className={clsx(frame, "grid gap-x-8 gap-y-12 lg:grid-cols-12")}>
          <Heading id="certifications-title" level={2} type="display-2" className="settle self-start lg:sticky lg:top-28 lg:col-span-5">Eight certificates</Heading>
          <VStack className="gap-10 lg:col-span-7">
            {issuers.map((issuer) => (
              <section key={issuer} className="settle grid gap-x-8 gap-y-2 border-t border-line-strong pt-4 sm:grid-cols-named">
                <Heading level={3} className="font-sans text-base font-medium text-soft">{issuer}</Heading>
                <ul>
                  {certifications.filter((c) => c.issuer === issuer).map((c) => (
                    <li key={c.title} className="border-b border-line py-3 text-lead first:pt-0 last:border-0">{c.title}</li>
                  ))}
                </ul>
              </section>
            ))}
          </VStack>
        </section>
      </Band>
    </>
  );
}
