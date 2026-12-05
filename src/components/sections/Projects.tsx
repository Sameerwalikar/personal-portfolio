import { SHOWCASE_PROJECTS } from "@/data/projects";
import { ProjectShowcase } from "@/components/sections/ProjectShowcase";

export function Projects() {
  return <ProjectShowcase projects={SHOWCASE_PROJECTS} heading="Selected Projects" />;
}
