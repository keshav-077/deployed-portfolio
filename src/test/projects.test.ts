import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ART_ALT, ART_LOOPS } from "@/data/projectArt";
import { PROJECT_DISPLAY_ORDER } from "@/data/projectDisplayOrder";
import { projects } from "@/data/projects";
import { SECTIONS } from "@/data/sections";
import { skills } from "@/data/skills";
import { displayProjects } from "@/lib/enrichProjects";
import { parseRepoUrl } from "@/lib/githubClient";
import { projectsUsing } from "@/lib/skillMatches";

const file = (path: string) => `public${path}`;

describe("projects", () => {
  it("keeps all forty-two, each in the display order", () => {
    expect(projects).toHaveLength(42);
    expect(new Set(projects.map((p) => p.id)).size).toBe(42);
    expect([...PROJECT_DISPLAY_ORDER].sort()).toEqual(projects.map((p) => p.id).sort());
  });

  it.each(displayProjects.map((p) => [p.id, p] as const))("%s has artwork, alt text and a repository", (id, p) => {
    expect(existsSync(file(p.art!.src))).toBe(true);
    expect(existsSync(file(p.art!.small))).toBe(true);
    expect(readFileSync(file(p.art!.src)).subarray(8, 12).toString()).toBe("WEBP");
    expect(p.art!.alt.length).toBeGreaterThan(20);
    expect(parseRepoUrl(p.githubUrl!)?.owner).toBe("keshav-077");
  });

  it("only ships loops that are really animated", () => {
    for (const id of ART_LOOPS) {
      const bytes = readFileSync(file(`/art/projects/${id}-loop.webp`));
      expect(bytes.includes(Buffer.from("ANIM")), id).toBe(true);
      expect(bytes.toString("latin1").split("ANMF").length - 1, id).toBeGreaterThan(10);
    }
  });

  it("describes artwork for known projects only", () => {
    const ids = new Set(projects.map((p) => p.id));
    expect(Object.keys(ART_ALT).filter((id) => !ids.has(id))).toEqual([]);
  });

  it("uses no dashes, middle dots or arrows in its copy", () => {
    const copy = projects.flatMap((p) => [p.name, p.description, ...(p.detail ? [p.detail.problem, p.detail.solution, p.detail.architecture, p.detail.challenges, ...p.detail.features] : [])]);
    expect(copy.filter((line) => /[—–·→]/.test(line))).toEqual([]);
  });
});

describe("skills", () => {
  it("counts projects from their own stacks", () => {
    const using = projectsUsing("PyTorch", displayProjects);
    expect(using.length).toBeGreaterThan(5);
    expect(using.every((p) => [...p.techStack, ...(p.detail?.relatedTech ?? [])].includes("PyTorch"))).toBe(true);
    expect(projectsUsing("Caffe", displayProjects)).toEqual([]);
  });

  it("lists no skill twice within a group", () => {
    for (const group of skills) expect(new Set(group.skills).size).toBe(group.skills.length);
  });
});

describe("sections", () => {
  it("has one link per id", () => {
    expect(new Set(SECTIONS.map((s) => s.id)).size).toBe(SECTIONS.length);
  });
});
