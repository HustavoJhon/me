/**
 * Technology ↔ project relations of the site, derived from src/data/projects.ts.
 * Every pair is backed by a project's verified `tech` list; see src/lib/tech/relations.ts.
 */
import { buildRelations, projectsByTech } from "../lib/tech/relations.ts";
import { TECH, TECH_CATEGORIES, findTechId, isTechId, type TechCategory, type TechId } from "../lib/tech/index.ts";
import { layoutMap, type MapLayout } from "../lib/tech/map-layout.ts";
import { sortedProjects } from "./projects.ts";

export const STACK_PROJECTS = sortedProjects();

export const TECH_RELATIONS = buildRelations(STACK_PROJECTS, isTechId);

const BY_TECH = projectsByTech(TECH_RELATIONS);

/** Project ids that use the technology, featured first. */
export const projectsUsing = (techId: TechId): string[] => BY_TECH.get(techId) ?? [];

/** Technologies used by at least one public project: the nodes of the map. */
export const MAP_TECH_IDS = [...BY_TECH.keys()] as TechId[];

export interface StackTech {
	id: TechId;
	label: string;
	region: TechCategory;
	summary: string;
	/** Projects that use it, featured first; empty for skills without a public project. */
	projects: string[];
	/** What it was used for, from cv.json, when the CV lists it as a skill. */
	notes: string[];
}

export interface StackProject {
	id: string;
	name: string;
	/** Position in the project listing (featured first), as shown on its card: 1-based. */
	number: number;
	techs: TechId[];
}

export interface StackData {
	/** Every technology of the list view, grouped by region, most used first. */
	techs: StackTech[];
	projects: StackProject[];
	regions: { id: TechCategory; label: string }[];
	/** 3D positions of the map nodes: technologies with projects, and the projects. */
	layout: MapLayout;
}

/**
 * Everything the Stack section shows. `skills` (from cv.json) add technologies that have no
 * public project yet to the list view; they never become map nodes or relations.
 */
export function buildStackData(skills: readonly { name: string; keywords?: readonly string[] }[] = []): StackData {
	const notes = new Map<TechId, string[]>();
	for (const { name, keywords } of skills) {
		const id = findTechId(name);
		if (id) notes.set(id, [...(keywords ?? [])]);
	}
	const regionRank = (region: TechCategory) => TECH_CATEGORIES.findIndex(({ id }) => id === region);
	const techs: StackTech[] = [...new Set<TechId>([...MAP_TECH_IDS, ...notes.keys()])]
		.map((id) => ({ id, label: TECH[id].label, region: TECH[id].category, summary: TECH[id].summary, projects: projectsUsing(id), notes: notes.get(id) ?? [] }))
		.sort((a, b) => regionRank(a.region) - regionRank(b.region) || b.projects.length - a.projects.length || a.label.localeCompare(b.label, "es"));

	const projects: StackProject[] = STACK_PROJECTS.map(({ id, name, tech }, i) => ({ id, name, number: i + 1, techs: [...tech] }));
	const layout = layoutMap(
		techs.filter(({ projects: used }) => used.length > 0).map(({ id, region }) => ({ id, region })),
		projects,
		TECH_CATEGORIES.map(({ id }) => id),
	);
	const regions = TECH_CATEGORIES.filter(({ id }) => techs.some((tech) => tech.region === id)).map(({ id, label }) => ({ id, label }));
	return { techs, projects, regions, layout };
}
