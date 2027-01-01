import { Suspense } from "react";
import { ProjectDialog } from "@/components/site/ProjectDialog";
import { Contact } from "./Contact";
import { Education } from "./Education";
import { Experience } from "./Experience";
import { ProjectIndex } from "./ProjectIndex";
import { Publication } from "./Publication";
import { Recognition } from "./Recognition";
import { Skills } from "./Skills";
import { Work } from "./Work";

const SECTIONS = [Work, ProjectIndex, Experience, Publication, Skills, Education, Recognition, Contact, ProjectDialog];

/**
 * The page below the opening, in one chunk. Each section has its own boundary so React can bring
 * the pre-rendered HTML to life one section at a time, and answer the visitor in between.
 */
const Rest = () => (
  <>
    {SECTIONS.map((Section, i) => (
      <Suspense key={i} fallback={null}>
        <Section />
      </Suspense>
    ))}
  </>
);

export default Rest;
