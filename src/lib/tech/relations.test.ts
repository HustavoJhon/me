import { test } from "node:test";
import assert from "node:assert/strict";
import { buildRelations, clearSelection, matchingProjects, normalizeSelection, projectsByTech, relatedTechs, techsByProject, toggleSelection } from "./relations.ts";

const known = new Set(["rust", "sqlite", "ratatui", "react", "typescript", "go"]);
const isKnown = (id: string) => known.has(id);
const projects = [
	{ id: "tui", tech: ["rust", "ratatui", "sqlite"] },
	{ id: "fetch", tech: ["rust"] },
	{ id: "web", tech: ["react", "typescript", "sqlite"] },
];
const order = projects.map(({ id }) => id);
const relations = buildRelations(projects, isKnown);

test("buildRelations makes one pair per project and technology", () => {
	assert.equal(relations.length, 7);
	assert.deepEqual(relations[0], { techId: "rust", projectId: "tui" });
	assert.deepEqual(projectsByTech(relations).get("rust"), ["tui", "fetch"]);
	assert.deepEqual(techsByProject(relations).get("web"), ["react", "typescript", "sqlite"]);
});

test("buildRelations drops unknown ids, repeats and incomplete entries", () => {
	const messy = buildRelations(
		[
			{ id: "a", tech: ["rust", "rust", "cobol", ""] },
			{ id: "b", tech: undefined },
			{ id: "c", tech: null },
			{ id: "", tech: ["rust"] },
			{ id: "d", tech: [] },
		],
		isKnown,
	);
	assert.deepEqual(messy, [{ techId: "rust", projectId: "a" }]);
	assert.equal(techsByProject(messy).has("d"), false, "a project without technologies has no relations");
});

test("a single technology matches exactly the projects that use it", () => {
	assert.deepEqual(matchingProjects(relations, ["rust"], order), ["tui", "fetch"]);
	assert.deepEqual(matchingProjects(relations, ["typescript"], order), ["web"]);
	assert.deepEqual(matchingProjects(relations, ["sqlite"], order), ["tui", "web"]);
});

test("several technologies narrow the list to projects using all of them", () => {
	assert.deepEqual(matchingProjects(relations, ["rust", "sqlite"], order), ["tui"]);
	assert.deepEqual(matchingProjects(relations, ["rust", "typescript"], order), []);
});

test("a technology without projects, or an unknown id, matches nothing", () => {
	assert.deepEqual(matchingProjects(relations, ["go"], order), []);
	assert.deepEqual(matchingProjects(relations, ["cobol"], order), []);
	assert.deepEqual(normalizeSelection(["cobol", "rust", "rust", "__proto__"], isKnown), ["rust"]);
});

test("an empty selection filters nothing and clearing empties it", () => {
	assert.deepEqual(matchingProjects(relations, [], order), []);
	assert.deepEqual(clearSelection(), []);
});

test("toggleSelection adds and removes in pick order", () => {
	let selection = toggleSelection([], "rust");
	selection = toggleSelection(selection, "sqlite");
	assert.deepEqual(selection, ["rust", "sqlite"]);
	assert.deepEqual(toggleSelection(selection, "rust"), ["sqlite"]);
});

test("relatedTechs lists what can still be combined with the selection", () => {
	const matches = matchingProjects(relations, ["rust"], order);
	assert.deepEqual(relatedTechs(relations, matches, ["rust"]).sort(), ["ratatui", "sqlite"]);
	assert.deepEqual(relatedTechs(relations, [], ["go"]), []);
});
