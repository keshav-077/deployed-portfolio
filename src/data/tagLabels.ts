/** Short names for the filter buttons. Anything not listed shows as it is. */
const SHORT: Record<string, string> = {
  'Agentic AI / AI Agents': 'Agents',
  'Artificial Intelligence (AI)': 'AI',
  'Backend Engineering': 'Backend',
  'Computer Vision': 'Computer vision',
  'Data Engineering / Analytics': 'Data and analytics',
  'Deep Learning': 'Deep learning',
  'Full-Stack Development': 'Full stack',
  'LLM Applications': 'LLM apps',
  'Machine Learning': 'Machine learning',
  'Natural Language Processing (NLP)': 'NLP',
  'Reinforcement Learning (RL)': 'Reinforcement learning',
  'Retrieval-Augmented Generation (RAG)': 'RAG',
};

export const tagLabel = (tag: string) => SHORT[tag] ?? tag;
