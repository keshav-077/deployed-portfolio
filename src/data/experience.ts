// Work experience — three roles from the Resume_Source.
// Ordered reverse-chronologically by start date (R2.2, R2.3).
// startDate/endDate use YYYY-MM for deterministic sorting.

import type { Experience } from './types';

export const experience: Experience[] = [
  {
    company: 'Course5i',
    role: 'AI Engineer Intern',
    location: 'Mumbai',
    startDate: '2025-10',
    endDate: '2026-04',
    bullets: [
      'Built multi-agent systems for production with LangChain and LangGraph: state management, persistent memory, messages between agents, RAG pipelines, and the MLOps to deploy them.',
      'Developed an agentic planner for creating and editing domain-specific workflows visually, using GPT-based and multimodal models, RAG, React Flow, Dagre, Azure and Qdrant.',
    ],
    logo: '/logos/course5i.jpg',
    logoVariant: 'wide',
  },
  {
    company: 'Infoteck Solutions',
    role: 'Data Scientist Intern',
    location: 'Remote (UK)',
    startDate: '2024-10',
    endDate: '2025-03',
    bullets: [
      'Developed a pipeline that converts XML files to JSON with LLMs, fine-tuning models such as Mistral-7B and LLaMA with quantization, LoRA and QLoRA.',
      'Tested SambaNova Cloud’s AI models with their team, and built workflow automations on Workato with OpenAI models.',
    ],
    logo: '/logos/infoteck.png',
    logoVariant: 'square',
  },
  {
    company: 'IIIT Nagpur',
    role: 'ML Research Intern',
    location: 'Remote (India)',
    startDate: '2024-05',
    endDate: '2024-07',
    bullets: [
      'Designed an image generation architecture that joins a diffusion model to a GAN discriminator.',
      'Built the model with diffusion as the generator and a GAN-based discriminator to push for realistic images, trained on datasets from the Kaggle API.',
    ],
    logo: '/logos/iiit-nagpur.svg',
    logoVariant: 'square',
  },
];
