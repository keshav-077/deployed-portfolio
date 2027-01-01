/** Every section of the page, in order. The nav, the menu and the footer all read this list. */
export type SectionLink = { id: string; label: string; primary?: boolean };

export const SECTIONS: SectionLink[] = [
  { id: 'home', label: 'Home' },
  { id: 'manifesto', label: 'About', primary: true },
  { id: 'work', label: 'Work', primary: true },
  { id: 'cases', label: 'Projects', primary: true },
  { id: 'experience', label: 'Experience', primary: true },
  { id: 'publications', label: 'Publication' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'achievements', label: 'Recognition' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
];
