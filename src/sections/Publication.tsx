import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Theme } from "@astryxdesign/core/theme";
import { VStack } from "@astryxdesign/core/VStack";
import { clsx } from "clsx";
import { defaultThemeSlug, themes } from "@/astryx-themes";
import { Band, frame } from "@/components/site/Band";
import { HairlineFigure } from "@/components/site/HairlineFigure";
import { OutLink } from "@/components/site/OutLink";
import { publications } from "@/data/publications";

/** The one resolved page: pale paper, dark ink. */
export function Publication() {
  return (
    <Theme theme={themes[defaultThemeSlug]} mode="light">
      <Band id="publications" aria-labelledby="publication-title" className="bg-ground py-section text-ink">
        {publications.map((paper) => (
          <article key={paper.title} className={clsx(frame, "grid items-center gap-x-8 gap-y-12 lg:grid-cols-12")}>
            <VStack className="gap-6 lg:col-span-7">
              {paper.result && (
                <Text as="p" className="settle">
                  <b className="block whitespace-nowrap font-display text-numeral font-semibold text-signal">{paper.result.value}</b>
                  <Text type="large" weight="normal" color="secondary">{paper.result.label}</Text>
                </Text>
              )}
              <Heading id="publication-title" level={2} type="display-3" className="settle max-w-2xl">{paper.title}</Heading>
              <Text as="p" color="secondary" className="settle max-w-prose">{paper.summary}</Text>
              <Text as="p">
                {paper.venue}, {paper.year}.{" "}
                {paper.url && <OutLink href={paper.url} label={`Read it on IEEE Xplore: ${paper.title}`}>Read it on IEEE Xplore</OutLink>}
              </Text>
            </VStack>
            <HairlineFigure
              name="light-table"
              label="A photograph cut into patches, floating above a punched clinical record. Point up and down to pick a layer."
              className="w-full lg:col-span-5"
            />
          </article>
        ))}
      </Band>
    </Theme>
  );
}
