import { test } from "node:test";
import assert from "node:assert/strict";
import { facetView, isFiltered, matchesFacets, toggleFacet } from "./facets.ts";

const items = [
	{ platform: "platzi", category: "dotnet", year: "2024" },
	{ platform: "platzi", category: "fundamentals", year: "2023" },
	{ platform: "rocketbot", category: "automation", year: "2024" },
	{ platform: "platzi", category: "tools", year: "2022" },
];

test("an empty state matches everything", () => {
	assert.ok(items.every((item) => matchesFacets(item, {})));
	assert.ok(matchesFacets(items[0], { platform: "", year: "" }));
	assert.equal(isFiltered({ platform: "" }), false);
});

test("every active facet must match", () => {
	assert.ok(matchesFacets(items[0], { platform: "platzi", year: "2024" }));
	assert.equal(matchesFacets(items[1], { platform: "platzi", year: "2024" }), false);
	assert.equal(matchesFacets({ platform: "platzi" }, { category: "tools" }), false, "a missing value never matches");
});

test("values are whole tokens, never substrings", () => {
	assert.ok(matchesFacets({ topics: "data web" }, { topics: "web" }));
	assert.equal(matchesFacets({ platform: "platzi-pro" }, { platform: "platzi" }), false);
});

test("without filters only the first page shows until expanded", () => {
	assert.deepEqual(facetView(items, {}, 2, false), { visible: [0, 1], matches: 4, remaining: 2 });
	assert.deepEqual(facetView(items, {}, 2, true), { visible: [0, 1, 2, 3], matches: 4, remaining: 0 });
});

test("a filter shows every match, past the page size", () => {
	assert.deepEqual(facetView(items, { platform: "platzi" }, 1, false), { visible: [0, 1, 3], matches: 3, remaining: 0 });
	assert.deepEqual(facetView(items, { year: "2021" }, 2, false), { visible: [], matches: 0, remaining: 0 });
});

test("pressing the active value again clears the facet", () => {
	const on = toggleFacet({}, "platform", "platzi");
	assert.deepEqual(on, { platform: "platzi" });
	assert.deepEqual(toggleFacet(on, "platform", "platzi"), { platform: "" });
	assert.deepEqual(toggleFacet(on, "platform", "rocketbot"), { platform: "rocketbot" });
	assert.deepEqual(toggleFacet(on, "platform", ""), { platform: "" });
});
