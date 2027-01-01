import { ART_ALT, ART_LOOPS } from '@/data/projectArt';
import { displayOrderFor, TIER1_FEATURED_IDS } from '@/data/projectDisplayOrder';
import { projectMeta, tagsForProject } from '@/data/projectMeta';
import { projects } from '@/data/projects';
import type { Project } from '@/data/types';

/** Adds tags, order, live status and artwork to a base project. */
export function enrichProject(project: Project): Project {
  const { id } = project;
  const featured = TIER1_FEATURED_IDS.has(id);
  return {
    ...project,
    tags: project.tags ?? tagsForProject(id, project.category),
    displayOrder: project.displayOrder ?? displayOrderFor(id),
    featured,
    featureOrder: featured ? displayOrderFor(id) : undefined,
    liveVerified: project.liveVerified ?? projectMeta[id]?.liveVerified,
    art: {
      src: `/art/projects/${id}.webp`,
      small: `/art/projects/${id}-640.webp`,
      loop: ART_LOOPS.has(id) ? `/art/projects/${id}-loop.webp` : undefined,
      alt: ART_ALT[id] ?? '',
    },
  };
}

export const displayProjects: Project[] = projects.map(enrichProject);

export default displayProjects;
