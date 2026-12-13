import { test } from "node:test";
import assert from "node:assert/strict";
import { MAP_TECH_IDS, STACK_PROJECTS, TECH_RELATIONS, projectsUsing } from "./stack.ts";
import { projects } from "./projects.ts";
import { matchingProjects } from "../lib/tech/relations.ts";

const order = STACK_PROJECTS.map(({ id }) => id);

test("every relation is backed by the project's own stack", () => {
	const byId = new Map(projects.map((project) => [project.id, project]));
	for (const { techId, projectId } of TECH_RELATIONS) {
		const project = byId.get(projectId);
		assert.ok(project, `unknown project ${projectId}`);
		assert.ok((project.tech as string[]).includes(techId), `${projectId} does not list ${techId}`);
	}
	assert.equal(TECH_RELATIONS.length, projects.reduce((sum, { tech }) => sum + tech.length, 0), "every listed technology becomes a relation");
});

test("Rust leads to the terminal projects only", () => {
	assert.deepEqual([...projectsUsing("rust")].sort(), ["basic", "ghfetch", "sentri"]);
});

test("TypeScript matches only projects that list TypeScript", () => {
	const matches = matchingProjects(TECH_RELATIONS, ["typescript"], order);
	assert.ok(matches.length > 0);
	for (const id of matches) assert.ok(projects.find((p) => p.id === id)!.tech.includes("typescript"), id);
	assert.ok(!matches.includes("sentri"));
});

test("combined filters use real stacks", () => {
	assert.deepEqual(matchingProjects(TECH_RELATIONS, ["rust", "sqlite"], order).sort(), ["basic", "sentri"]);
	assert.deepEqual(matchingProjects(TECH_RELATIONS, ["rust", "typescript"], order), []);
});

test("map nodes are the technologies with at least one project", () => {
	for (const id of MAP_TECH_IDS) assert.ok(projectsUsing(id).length > 0, id);
	assert.equal(new Set(MAP_TECH_IDS).size, MAP_TECH_IDS.length);
	assert.deepEqual(projectsUsing("csharp"), [], "C# has no public project");
});
