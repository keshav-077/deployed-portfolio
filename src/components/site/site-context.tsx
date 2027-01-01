import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type Site = {
  /** The id of the project whose case is open, if any. */
  project: string | null;
  openProject: (id: string) => void;
  closeProject: () => void;
  /** A skill chosen in the Skills section; it filters the project index. */
  skill: string | null;
  setSkill: (skill: string | null) => void;
  /** Stops the sculpture's sway and the artwork loops. */
  paused: boolean;
  setPaused: (paused: boolean) => void;
};

const SiteContext = createContext<Site | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [project, setProject] = useState<string | null>(null);
  const [skill, setSkill] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const closeProject = useCallback(() => setProject(null), []);
  const value = useMemo(
    () => ({ project, openProject: setProject, closeProject, skill, setSkill, paused, setPaused }),
    [project, closeProject, skill, paused],
  );
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSite(): Site {
  const site = useContext(SiteContext);
  if (!site) throw new Error("useSite must be used inside <SiteProvider>");
  return site;
}
