/**
 * Which project uses which technology, as explicit pairs, and the selection logic of the
 * technology map built on them.
 *
 * The pairs come only from `tech` in src/data/projects.ts, which is checked by hand against
 * each repository's manifests: nothing is inferred from other projects or from cv.json.
 * No runtime imports, so the browser bundle stays free of the logo data.
 */

export interface TechProjectRelation {
	techId: string;
	projectId: string;
}

/** The part of a project the relations need; tolerant of incomplete entries. */
export interface ProjectTechSource {
	id: string;
	tech?: readonly string[] | null;
}

/**
 * One relation per project and technology, in project order then stack order.
 * Unknown technology ids, empty ids and repeats are dropped rather than guessed.
 */
export function buildRelations(projects: readonly ProjectTechSource[], isKnownTech: (id: string) => boolean): TechProjectRelation[] {
	const relations: TechProjectRelation[] = [];
	const seen = new Set<string>();
	for (const { id: projectId, tech } of projects) {
		if (!projectId) continue;
		for (const techId of tech ?? []) {
			const key = `${techId}\u0000${projectId}`;
			if (!techId || seen.has(key) || !isKnownTech(techId)) continue;
			seen.add(key);
			relations.push({ techId, projectId });
		}
	}
	return relations;
}

const groupBy = (relations: readonly TechProjectRelation[], key: "techId" | "projectId", value: "techId" | "projectId") => {
	const map = new Map<string, string[]>();
	for (const relation of relations) {
		const list = map.get(relation[key]);
		if (list) list.push(relation[value]);
		else map.set(relation[key], [relation[value]]);
	}
	return map;
};

/** Project ids for each technology that has at least one. */
export const projectsByTech = (relations: readonly TechProjectRelation[]) => groupBy(relations, "techId", "projectId");

/** Technology ids for each project. */
export const techsByProject = (relations: readonly TechProjectRelation[]) => groupBy(relations, "projectId", "techId");

/** Keeps known ids only, once each, in the order they were picked. */
export function normalizeSelection(selection: readonly string[], isKnownTech: (id: string) => boolean): string[] {
	return [...new Set(selection)].filter((id) => isKnownTech(id));
}

/** Adds the technology, or removes it when it is already selected. */
export function toggleSelection(selection: readonly string[], techId: string): string[] {
	return selection.includes(techId) ? selection.filter((id) => id !== techId) : [...selection, techId];
}

export const clearSelection = (): string[] => [];

/**
 * Projects that use every selected technology (a combined filter narrows the list), in the
 * order of `projectOrder`. An empty selection matches no project: nothing is filtered yet.
 */
export function matchingProjects(relations: readonly TechProjectRelation[], selection: readonly string[], projectOrder: readonly string[]): string[] {
	if (selection.length === 0) return [];
	const byProject = techsByProject(relations);
	return projectOrder.filter((projectId) => {
		const stack = byProject.get(projectId);
		return stack !== undefined && selection.every((techId) => stack.includes(techId));
	});
}

/**
 * Technologies that share a project with the current matches: the ones that can still be
 * added without emptying the list. Excludes the selection itself.
 */
export function relatedTechs(relations: readonly TechProjectRelation[], matches: readonly string[], selection: readonly string[]): string[] {
	const inMatches = new Set(matches);
	const related = new Set<string>();
	for (const { techId, projectId } of relations) if (inMatches.has(projectId) && !selection.includes(techId)) related.add(techId);
	return [...related];
}
