import { useRef } from "react";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { m, useScroll, useTransform, type MotionValue } from "framer-motion";
import { clsx } from "clsx";
import { Band, frame } from "@/components/site/Band";
import { OutLink } from "@/components/site/OutLink";
import { profile } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const words = profile.statement.split(" ");

function Word({ word, index, progress }: { word: string; index: number; progress: MotionValue<number> }) {
  const start = index / (words.length + 3);
  const range = [start, start + 3 / (words.length + 3)];
  const opacity = useTransform(progress, range, [0.5, 1]);
  const filter = useTransform(progress, range, ["blur(6px)", "blur(0px)"]);
  return <m.b className="font-normal" style={{ opacity, filter, fontWeight: "inherit" }}>{word}</m.b>;
}

export function About() {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.92", "end 0.5"] });

  return (
    <Band id="manifesto" aria-label="About" className="pb-section pt-section-l">
      <section className={clsx(frame, "grid gap-y-12 lg:grid-cols-12 lg:gap-x-8")}>
        <Heading ref={ref} level={2} type="display-2" className="statement lg:col-span-11">
          {reduced ? profile.statement : words.map((word, i) => (
            <m.i key={i} className="not-italic">
              <Word word={word} index={i} progress={scrollYProgress} />{" "}
            </m.i>
          ))}
        </Heading>
        <Text as="p" type="large" weight="normal" color="secondary" className="settle max-w-xl lg:col-span-6 lg:col-start-6">
          {profile.summary}
        </Text>
        <HStack gap={5} wrap="wrap" className="settle lg:col-span-6 lg:col-start-6">
          <OutLink href={profile.githubUrl}>GitHub</OutLink>
          <OutLink href={profile.linkedinUrl}>LinkedIn</OutLink>
          <OutLink href={`mailto:${profile.email}`}>Email</OutLink>
        </HStack>
      </section>
    </Band>
  );
}
