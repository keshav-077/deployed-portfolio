import { useId, type ReactNode } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Dialog } from "@astryxdesign/core/Dialog";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { X } from "lucide-react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Project } from "@/data/types";
import { useGitHubRepo } from "@/hooks/useGitHubRepo";
import { displayProjects } from "@/lib/enrichProjects";
import { OutLink } from "./OutLink";
import { useSite } from "./site-context";

const queries = new QueryClient();

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="grid gap-x-8 gap-y-1 border-t border-line py-5 md:grid-cols-named">
    <Heading level={3} className="font-sans text-base font-medium">{title}</Heading>
    <Text as="div" color="secondary">{children}</Text>
  </section>
);

function Case({ project, titleId }: { project: Project; titleId: string }) {
  const { data: repo } = useGitHubRepo(project.githubUrl);
  const { closeProject } = useSite();
  const { detail } = project;
  const facts = repo && [
    repo.language,
    repo.updatedAt && `updated ${repo.updatedAt}`,
    repo.stars > 0 && `${repo.stars} ${repo.stars === 1 ? "star" : "stars"}`,
    repo.isPublic && "open source",
  ].filter(Boolean).join(", ");

  return (
    <VStack>
      <figure className="relative m-0">
        <img src={project.art!.src} srcSet={`${project.art!.small} 640w, ${project.art!.src} 1280w`} sizes="(min-width: 64rem) 60rem, 100vw" alt={project.art!.alt} width={1280} height={800} className="aspect-double w-full bg-well object-cover" />
        <Button label="Close" isIconOnly icon={<X size={18} aria-hidden="true" />} variant="secondary" onClick={closeProject} className="absolute right-4 top-4 bg-ground" />
      </figure>
      <VStack className="gap-6 p-5 md:p-10">
        <VStack className="gap-3">
          <Heading id={titleId} level={2} type="display-3">{project.name}</Heading>
          <Text as="p" type="large" weight="normal" color="secondary" className="max-w-prose">{project.description}</Text>
          <HStack gap={5} wrap="wrap" align="center">
            {project.githubUrl && <OutLink href={project.githubUrl} label={`GitHub repository for ${project.name}`}>GitHub repository</OutLink>}
            {project.liveUrl && project.liveVerified && <OutLink href={project.liveUrl} label={`Live demo of ${project.name}`}>Live demo</OutLink>}
            {facts && <Text type="supporting" color="secondary">{facts}</Text>}
          </HStack>
        </VStack>

        {project.results && (
          <dl className="flex flex-wrap gap-x-12 gap-y-5">
            {project.results.map((r) => (
              <VStack key={r.label} className="flex-col-reverse">
                <dt className="text-sm text-soft">{r.label}</dt>
                <dd className="m-0 font-display text-display-2 font-semibold text-signal">{r.value}</dd>
              </VStack>
            ))}
          </dl>
        )}

        <VStack>
          {detail && (
            <>
              <Part title="Problem">{detail.problem}</Part>
              <Part title="Solution">{detail.solution}</Part>
              <Part title="Architecture">{detail.architecture}</Part>
              <Part title="Features">
                <ul className="list-disc space-y-1 pl-5">{detail.features.map((f) => <li key={f}>{f}</li>)}</ul>
              </Part>
              <Part title="Hard parts">{detail.challenges}</Part>
            </>
          )}
          <Part title="Built with">{[...new Set([...project.techStack, ...(detail?.relatedTech ?? [])])].join(", ")}</Part>
          <Part title="Area">{project.category}</Part>
        </VStack>
      </VStack>
    </VStack>
  );
}

/** The case study for whichever project is open. Asks GitHub about one repository at a time, only when opened. */
export function ProjectDialog() {
  const { project: id, closeProject } = useSite();
  const titleId = useId();
  const project = displayProjects.find((p) => p.id === id);
  return (
    <Dialog isOpen={Boolean(project)} onOpenChange={(open) => { if (!open) closeProject(); }} width="min(60rem, 94vw)" maxHeight="90dvh" padding={0} aria-labelledby={titleId} data-lenis-prevent="">
      {project && (
        <QueryClientProvider client={queries}>
          <Case key={project.id} project={project} titleId={titleId} />
        </QueryClientProvider>
      )}
    </Dialog>
  );
}
