import { test } from "node:test";
import assert from "node:assert/strict";
import { MAP_TECH_IDS, STACK_PROJECTS, TECH_RELATIONS, buildStackData, projectsUsing } from "./stack.ts";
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

test("stack data lists map technologies and CV skills, without inventing relations", () => {
	const data = buildStackData([{ name: "C#", keywords: [".NET"] }, { name: "Rust", keywords: ["Ratatui"] }, { name: "Not a tech" }]);
	const csharp = data.techs.find(({ id }) => id === "csharp");
	assert.ok(csharp, "a CV skill without projects is in the list");
	assert.deepEqual(csharp.projects, []);
	assert.equal(data.layout.nodes.csharp, undefined, "but not on the map");
	assert.deepEqual(data.techs.find(({ id }) => id === "rust")?.notes, ["Ratatui"]);
	for (const id of MAP_TECH_IDS) assert.ok(data.layout.nodes[id], `${id} on the map`);
	for (const { id } of data.projects) assert.ok(data.layout.nodes[id], `${id} on the map`);
	assert.equal(new Set(data.techs.map(({ id }) => id)).size, data.techs.length, "no duplicates");
});

test("stack data keeps the listing numbers and region order", () => {
	const data = buildStackData();
	assert.deepEqual(
		data.projects.map(({ id, number }) => [id, number]),
		STACK_PROJECTS.map(({ id }, i) => [id, i + 1]),
	);
	const regions = data.regions.map(({ id }) => id);
	const order = data.techs.map(({ region }) => regions.indexOf(region));
	assert.deepEqual(order, [...order].sort((a, b) => a - b));
	assert.ok(data.techs.every(({ projects: used }) => used.length > 0), "without skills, only technologies with projects");
});
