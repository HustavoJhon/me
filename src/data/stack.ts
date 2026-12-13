/**
 * Technology ↔ project relations of the site, derived from src/data/projects.ts.
 * Every pair is backed by a project's verified `tech` list; see src/lib/tech/relations.ts.
 */
import { buildRelations, projectsByTech } from "../lib/tech/relations.ts";
import { isTechId, type TechId } from "../lib/tech/index.ts";
import { sortedProjects } from "./projects.ts";

export const STACK_PROJECTS = sortedProjects();

export const TECH_RELATIONS = buildRelations(STACK_PROJECTS, isTechId);

const BY_TECH = projectsByTech(TECH_RELATIONS);

/** Project ids that use the technology, featured first. */
export const projectsUsing = (techId: TechId): string[] => BY_TECH.get(techId) ?? [];

/** Technologies used by at least one public project: the nodes of the map. */
export const MAP_TECH_IDS = [...BY_TECH.keys()] as TechId[];
