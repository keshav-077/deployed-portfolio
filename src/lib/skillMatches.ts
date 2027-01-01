import type { Project } from '@/data/types';

/** Spellings that mean the same tool in the skills list and in a project's stack. */
const ALIASES: Record<string, string[]> = {
  llms: ['llm', 'gpt', 'openai', 'gemini', 'fine-tuning', 'llm applications'],
  'hugging face transformers': ['hugging face', 'huggingface'],
  'diffusion models': ['diffusion', 'ddpm', 'stable diffusion'],
  gans: ['gan', 'dcgan', 'wgan', 'srgan', 'cyclegan'],
  vaes: ['vae'],
  ocr: ['tesseract ocr', 'pytesseract'],
  'react js': ['react'],
  postgres: ['postgresql'],
  'google cloud platform (gcp)': ['gcp', 'vertexai', 'cloud run'],
  vectordb: ['pinecone', 'faiss', 'vector search'],
  rag: ['retrieval-augmented generation (rag)'],
};

const key = (s: string) => s.trim().toLowerCase();

/** Projects whose own stack names this skill. Derived from the data, never typed in. */
export function projectsUsing(skill: string, projects: Project[]): Project[] {
  const names = new Set([key(skill), ...(ALIASES[key(skill)] ?? [])]);
  return projects.filter((p) => [...p.techStack, ...(p.detail?.relatedTech ?? []), ...(p.tags ?? [])].some((t) => names.has(key(t))));
}
