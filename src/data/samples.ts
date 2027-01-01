import type { FormName } from '@/three/sculpture';

/** What the opening sculpture can resolve into. Each one comes from a real project. */
export type Sample = { form: FormName; shows: string; id: string; project: string };

export const SAMPLES: Sample[] = [
  { form: 'sign', shows: 'The letter K, fingerspelled.', id: 'sign-language-detection', project: 'Sign Language Detection' },
  { form: 'seismic', shows: 'Ripples broken by a fault.', id: 'earthquake-prediction', project: 'Earthquake Magnitude Prediction' },
  { form: 'leaf', shows: 'A leaf and its lesions.', id: 'crop-disease-detection', project: 'Crop Detection' },
  { form: 'parcels', shows: 'Parcels on a chute.', id: 'logisticshub', project: 'LogisticsHub Analytics' },
  { form: 'voices', shows: 'Two voices and the gap between.', id: 'hinglish-turn-detector', project: 'Hinglish Turn Detector' },
];
