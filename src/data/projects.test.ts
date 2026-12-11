import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { HOME_PROJECTS, PROJECT_CATEGORIES, featuredProjects, projects, sortedProjects } from "./projects.ts";
import { TECH } from "../lib/tech/index.ts";
import { resolveMascot } from "../lib/ascii/mascots/registry.ts";

const publicDir = new URL("../../public/", import.meta.url);

test("project ids are unique and match their repository", () => {
	const ids = new Set<string>();
	for (const { id, repo } of projects) {
		assert.ok(!ids.has(id), `duplicate id ${id}`);
		ids.add(id);
		assert.equal(repo, `https://github.com/HustavoJhon/${id}`);
	}
});

test("projects only reference known technologies and categories", () => {
	for (const { id, tech, category } of projects) {
		assert.ok(tech.length > 0, `${id}: no technologies`);
		assert.equal(new Set(tech).size, tech.length, `${id}: repeated technology`);
		for (const t of tech) assert.ok(t in TECH, `${id}: unknown technology ${t}`);
		assert.ok(PROJECT_CATEGORIES.includes(category), `${id}: unknown category ${category}`);
	}
});

test("project content stays short and links are absolute https URLs", () => {
	for (const { id, description, highlights, demo, status } of projects) {
		assert.ok(description.length > 0 && description.length <= 260, `${id}: description length`);
		assert.ok(highlights.length <= 3, `${id}: more than three highlights`);
		for (const url of [demo, status?.source].filter(Boolean) as string[]) {
			assert.equal(new URL(url).protocol, "https:", `${id}: ${url}`);
		}
	}
});

test("project images exist in public/ and have alt text", () => {
	for (const { id, image } of projects) {
		if (!image) continue;
		assert.ok(image.src.startsWith("/projects/"), `${id}: image outside /projects/`);
		assert.ok(existsSync(new URL(`.${image.src}`, publicDir)), `${id}: missing ${image.src}`);
		assert.ok(image.alt.length > 10, `${id}: alt text too short`);
		assert.ok(image.width > 0 && image.height > 0, `${id}: image size`);
	}
});

test("featured projects come first and fill the home page", () => {
	const featured = featuredProjects();
	assert.ok(featured.length >= HOME_PROJECTS, `the home page shows ${HOME_PROJECTS} featured projects`);
	const sorted = sortedProjects();
	assert.deepEqual(sorted.slice(0, featured.length), featured);
	assert.equal(sorted.length, projects.length);
});

test("project mascots are known characters, and only a few projects have one", () => {
	const withMascot = projects.filter(({ mascot }) => mascot);
	for (const { id, mascot } of withMascot) assert.doesNotThrow(() => resolveMascot(mascot!), `${id}: unknown mascot`);
	assert.ok(withMascot.length <= projects.length / 3, "mascots on too many projects");
});
