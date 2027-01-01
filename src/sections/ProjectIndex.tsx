// The travelling row highlight and list-with-preview pattern are adapted from "Interactive List
// Preview" by hyperiux: https://21st.dev/@hyperiux/components/interactive-list-preview
import { useDeferredValue, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { ToggleButton } from "@astryxdesign/core/ToggleButton";
import { VStack } from "@astryxdesign/core/VStack";
import { m } from "framer-motion";
import { clsx } from "clsx";
import { Band, frame } from "@/components/site/Band";
import { HairlineFigure } from "@/components/site/HairlineFigure";
import { useSite } from "@/components/site/site-context";
import { tagLabel } from "@/data/tagLabels";
import type { Project } from "@/data/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { displayProjects } from "@/lib/enrichProjects";
import { distinctTags, filterByTag } from "@/lib/filterProjects";
import { projectsUsing } from "@/lib/skillMatches";
import { sortProjectsForDisplay } from "@/lib/sortProjects";
import { cancelResolve, resolveInto } from "@/three/denoise";

const all = sortProjectsForDisplay(displayProjects);
const tags = distinctTags(displayProjects);
const FIRST = 14;

/** The artwork of the row being pointed at. Each change goes back through noise. */
function Preview({ project }: { project: Project }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shown = useRef<HTMLImageElement | null>(null);
  const [base, setBase] = useState(project);
  const [busy, setBusy] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const cover = canvas.current;
    if (!cover) return;
    let off = false;
    const image = new Image();
    image.src = project.art!.src;
    image.decode().then(async () => {
      if (off) return;
      const from = shown.current;
      shown.current = image;
      if (!reduced && from && from.src !== image.src) {
        setBusy(true);
        await resolveInto(cover, image, from, 620);
      }
      if (off) return;
      setBase(project);
      setBusy(false);
    }, () => {});
    return () => { off = true; cancelResolve(cover); };
  }, [project, reduced]);

  return (
    <figure className="resolve sticky top-28 m-0 aspect-still overflow-hidden rounded-lg bg-well">
      <img src={base.art!.src} alt="" width={1280} height={800} loading="lazy" />
      <canvas ref={canvas} aria-hidden="true" className={busy ? "" : "invisible"} />
    </figure>
  );
}

type RowProps = { project: Project; lit: boolean; folded: boolean; onPoint: (project: Project) => void };

/** A link to the repository that opens the case study instead, unless the visitor asks for a new tab. */
function Row({ project, lit, folded, onPoint }: RowProps) {
  const { openProject } = useSite();
  const reduced = useReducedMotion();
  const open = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openProject(project.id);
  };
  return (
    <li className={clsx("relative isolate border-b border-line", folded && "folded")} onPointerEnter={(e) => e.pointerType === "mouse" && onPoint(project)}>
      {lit && (
        <m.i
          layoutId="row-highlight"
          aria-hidden="true"
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 46 }}
          className="absolute inset-0 -z-10 hidden bg-well lg:block"
        />
      )}
      <a
        href={project.githubUrl}
        aria-haspopup="dialog"
        onClick={open}
        onFocus={() => onPoint(project)}
        className="grid w-full grid-cols-row items-center gap-x-4 py-3 text-left -outline-offset-2 lg:grid-cols-row-wide lg:px-4 lg:py-3.5"
      >
        <img src={project.art!.small} alt="" width={640} height={400} loading="lazy" decoding="async" className="aspect-still w-full rounded-sm bg-well object-cover lg:hidden" />
        <VStack className="min-w-0 lg:contents">
          <Text weight="medium" className="text-lead leading-snug">{project.name}</Text>
          <Text type="supporting" color="secondary">{project.techStack.slice(0, 3).join(", ")}</Text>
        </VStack>
      </a>
    </li>
  );
}

export function ProjectIndex() {
  const { skill, setSkill } = useSite();
  const [tag, setTag] = useState<string | "all">("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [pointed, setPointed] = useState<Project>(all[0]);
  const search = useDeferredValue(query.trim().toLowerCase());

  const matches = useMemo(() => {
    let list = filterByTag(all, tag);
    if (featuredOnly) list = list.filter((p) => p.featured);
    if (skill) list = projectsUsing(skill, list);
    if (search) list = list.filter((p) => [p.name, p.description, p.category, ...p.techStack].join(" ").toLowerCase().includes(search));
    return list;
  }, [tag, featuredOnly, skill, search]);

  const filtering = tag !== "all" || featuredOnly || Boolean(skill) || Boolean(search);
  const shown = expanded || filtering ? matches.length : Math.min(FIRST, matches.length);
  const lit = matches.some((p) => p.id === pointed.id) ? pointed : matches[0];

  const clear = () => { setTag("all"); setFeaturedOnly(false); setSkill(null); setQuery(""); };

  return (
    <Band id="cases" aria-labelledby="cases-title" className="pb-section-l pt-section">
      <VStack className={clsx(frame, "gap-10")}>
        <section className="grid items-end gap-x-8 gap-y-6 lg:grid-cols-12">
          <Heading id="cases-title" level={2} type="display-2" className="settle lg:col-span-7">
            All forty-two projects
          </Heading>
          <search className="lg:col-span-4 lg:col-start-9">
            <TextInput
              label="Search projects"
              type="search"
              size="lg"
              value={query}
              onChange={(value) => setQuery(value)}
              placeholder="PyTorch, RAG, invoices"
              hasClear
              startIcon="search"
              width="100%"
            />
          </search>
        </section>

        <HStack gap={2} role="group" aria-label="Filter projects" className="scrollbar-none -mx-gutter overflow-x-auto px-gutter py-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
          <ToggleButton className="shrink-0" label="Featured only" isPressed={featuredOnly} onPressedChange={setFeaturedOnly} />
          {tags.map((t) => (
            <ToggleButton key={t} className="shrink-0" label={tagLabel(t)} isPressed={tag === t} onPressedChange={(on) => setTag(on ? t : "all")} />
          ))}
        </HStack>

        <HStack gap={4} align="center" wrap="wrap" className="min-h-11">
          <Text as="p" color="secondary" role="status">
            {skill ? `${matches.length} using ${skill}` : `Showing ${shown} of ${all.length}`}
          </Text>
          {filtering && <Button label="Clear filters" variant="ghost" onClick={clear} />}
        </HStack>

        <section className="grid gap-x-8 lg:grid-cols-12">
          {matches.length ? (
            <>
              <VStack className="gap-8 lg:col-span-7">
                <ul className="border-t border-line">
                  {matches.map((p, i) => <Row key={p.id} project={p} lit={lit.id === p.id} folded={i >= shown} onPoint={setPointed} />)}
                </ul>
                {shown < matches.length && (
                  <HStack className="js-only"><Button label={`Show all ${matches.length}`} variant="secondary" size="lg" onClick={() => setExpanded(true)} /></HStack>
                )}
              </VStack>
              <aside aria-hidden="true" className="hidden lg:col-span-5 lg:block">
                <Preview project={lit} />
              </aside>
            </>
          ) : (
            <EmptyState
              className="lg:col-span-12"
              icon={<HairlineFigure name="sieve" className="w-64" />}
              title="Nothing caught"
              description="No project matches all of those filters together."
              actions={<Button label="Clear filters" variant="secondary" onClick={clear} />}
            />
          )}
        </section>
      </VStack>
    </Band>
  );
}
