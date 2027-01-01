// Title, venue and year match the publisher's record: DOI 10.1109/REACS67479.2025.11413574 (R2.7).

import type { Publication } from './types';

export const publications: Publication[] = [
  {
    title: 'Deep Learning for Skin Disease Classification Using Smartphone Images and Clinical Metadata',
    venue: 'IEEE REACS',
    year: 2025,
    url: 'https://ieeexplore.ieee.org/abstract/document/11413574',
    summary:
      'A co-authored paper on diagnosing two skin conditions, ACK and BCC. Self-attention reads image features ' +
      'from a Vision Transformer together with the patient’s clinical metadata.',
    result: { value: '92.83%', label: 'accuracy on smartphone images' },
  },
];
