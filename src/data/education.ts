// Education — two entries from the Resume_Source.
// Ordered reverse-chronologically with IIM Visakhapatnam first (R2.4).
// Enriched with focus, coursework, learning highlights, technologies, and
// academic achievements for the premium Education timeline. Institution logos
// use local SVG wordmarks when official raster downloads were unavailable.

import type { Education } from './types';

export const education: Education[] = [
  {
    institution: 'Indian Institute of Management Visakhapatnam (IIM Visakhapatnam)',
    program: 'Master of Business Administration, PGPMCI',
    startYear: 2026,
    endYear: 2028,
    focus:
      'Product management, analytics and the economics of deploying AI at scale.',
    coursework: [
      'Business Strategy',
      'Marketing Management',
      'Financial Accounting',
      'Operations & Supply Chain',
      'Business Analytics',
      'Organizational Behavior',
    ],
    highlights: [
      'Turning AI and ML capabilities into product and go-to-market strategy',
      'Making decisions with data and business analytics',
      'Leadership, teamwork, and stakeholder communication',
    ],
    technologies: ['Power BI', 'Excel', 'SQL', 'Business Analytics'],
    logo: '/logos/iim-visakhapatnam.jpg',
    logoVariant: 'wide',
  },
  {
    institution: 'Indian Institute of Information Technology, Nagpur (IIIT Nagpur)',
    program:
      'Bachelor of Technology, Computer Science and Engineering, in Artificial Intelligence and Machine Learning',
    startYear: 2022,
    endYear: 2026,
    focus:
      'Core computer science, specializing in the math and systems behind deep learning, computer vision and large language models.',
    coursework: [
      'Data Structures & Algorithms',
      'Machine Learning',
      'Deep Learning',
      'Computer Vision',
      'Natural Language Processing',
      'Operating Systems',
      'Database Management Systems',
      'Computer Networks',
    ],
    highlights: [
      'Built deep learning systems with GANs, diffusion models and transformers',
      'Applied computer vision and NLP to detection, generation and language problems',
      'Published IEEE research on classifying skin disease with multimodal deep learning',
    ],
    technologies: [
      'Python',
      'PyTorch',
      'TensorFlow',
      'OpenCV',
      'Hugging Face',
      'CUDA',
      'Scikit-learn',
    ],
    achievements: [
      'Top 5, Hackbyte 3.0',
      'Top 10, Workato AI Automation Hackathon',
      'Paper at IEEE REACS 2025',
    ],
    logo: '/logos/iiit-nagpur.svg',
    logoVariant: 'square',
  },
];
