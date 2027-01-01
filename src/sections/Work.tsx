import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { clsx } from "clsx";
import { Band, frame } from "@/components/site/Band";
import { OutLink } from "@/components/site/OutLink";
import { ResolveImage } from "@/components/site/ResolveImage";
import { useSite } from "@/components/site/site-context";
import type { Project } from "@/data/types";
import { useTilt } from "@/hooks/useTilt";
import { displayProjects } from "@/lib/enrichProjects";
import { sortProjectsForDisplay } from "@/lib/sortProjects";

const lead = sortProjectsForDisplay(displayProjects.filter((p) => p.featured));

/** One composition per project: where the plate, the words and the crop go on a twelve-column grid. */
const PLATES = [
  { plate: "lg:col-span-12", ratio: "aspect-photo sm:aspect-plate", words: "lg:col-span-12 lg:grid lg:grid-cols-12 lg:gap-x-8", copy: "lg:col-span-5 lg:col-start-8", head: "lg:col-span-7", sizes: "(min-width: 90rem) 82rem, 92vw" },
  { plate: "lg:col-span-7", ratio: "aspect-photo lg:aspect-near", words: "lg:col-span-4 lg:col-start-9 lg:self-end", copy: "", head: "", sizes: "(min-width: 60rem) 56vw, 92vw" },
  { plate: "lg:col-span-6 lg:col-start-7 lg:row-start-1", ratio: "aspect-photo lg:aspect-square", words: "lg:col-span-4 lg:col-start-2 lg:row-start-1 lg:self-center", copy: "", head: "", sizes: "(min-width: 60rem) 48vw, 92vw" },
  { plate: "lg:col-span-10 lg:col-start-3", ratio: "aspect-photo sm:aspect-double", words: "lg:col-span-10 lg:col-start-3 lg:grid lg:grid-cols-10 lg:gap-x-8", copy: "lg:col-span-5 lg:col-start-6", head: "lg:col-span-5", sizes: "(min-width: 60rem) 76vw, 92vw" },
];

function Words({ project, copy, head, className }: { project: Project; copy?: string; head?: string; className?: string }) {
  const { openProject } = useSite();
  return (
    <VStack className={clsx("gap-3", className)}>
      <Heading level={2} type="display-2" className={head}>{project.name}</Heading>
      <VStack className={clsx("gap-3", copy)}>
        <Text as="p" color="secondary" className="max-w-prose">{project.description}</Text>
        <Text as="p" type="supporting" color="secondary">{project.techStack.join(", ")}</Text>
        <HStack gap={5} wrap="wrap">
          {/* Stretched over the whole plate, so the picture opens the case too. */}
          <button
            type="button"
            aria-label={`Read the case: ${project.name}`}
            onClick={() => openProject(project.id)}
            className="min-h-11 whitespace-nowrap font-medium text-signal underline decoration-1 underline-offset-4 after:absolute after:inset-0 hover:decoration-2"
          >
            Read the case
          </button>
          {project.liveUrl && project.liveVerified && <OutLink href={project.liveUrl} label={`Live demo of ${project.name}`}>Live demo</OutLink>}
          {project.githubUrl && <OutLink href={project.githubUrl} label={`Code for ${project.name} on GitHub`}>Code</OutLink>}
        </HStack>
      </VStack>
    </VStack>
  );
}

function Plate({ project, spec }: { project: Project; spec: (typeof PLATES)[number] }) {
  const tilt = useTilt<HTMLElement>(2.4);
  return (
    <article ref={tilt} className="relative grid gap-x-8 gap-y-6 lg:grid-cols-12">
      <ResolveImage art={project.art!} sizes={spec.sizes} className={clsx(spec.plate, spec.ratio)} />
      <Words project={project} copy={spec.copy} head={spec.head} className={clsx("settle", spec.words)} />
    </article>
  );
}

function Half({ project, ratio, className }: { project: Project; ratio: string; className?: string }) {
  const tilt = useTilt<HTMLElement>(3);
  return (
    <article ref={tilt} className={clsx("relative flex flex-col gap-6", className)}>
      <ResolveImage art={project.art!} sizes="(min-width: 60rem) 46vw, 92vw" className={ratio} />
      <Words project={project} className="settle" />
    </article>
  );
}

export function Work() {
  const [a, b, c, d, e, f] = lead;
  return (
    <Band id="work" aria-label="Selected work" className="pb-section">
      <VStack className={clsx(frame, "gap-section")}>
        {[a, b, c, d].map((project, i) => <Plate key={project.id} project={project} spec={PLATES[i]} />)}
        <section className="grid gap-x-8 gap-y-section-s lg:grid-cols-12">
          <Half project={e} ratio="aspect-photo lg:aspect-tall" className="lg:col-span-5" />
          <Half project={f} ratio="aspect-photo" className="lg:col-span-6 lg:col-start-7 lg:pt-section" />
        </section>
      </VStack>
    </Band>
  );
}
