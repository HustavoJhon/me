import { test } from "node:test";
import assert from "node:assert/strict";
import { TECH, TECH_CATEGORIES, findTech, findTechId, isTechId } from "./index.ts";
import { brandColors, contrastRatio } from "./contrast.ts";

test("every technology has a drawable logo and a brand colour", () => {
	for (const [id, { label, icon }] of Object.entries(TECH)) {
		assert.ok(label.length > 0, `${id}: empty label`);
		assert.match(icon.path, /^M/i, `${id}: path must start with a moveto`);
		assert.match(icon.viewBox, /^0 0 \d+ \d+$/, `${id}: viewBox`);
		assert.match(icon.hex, /^[0-9A-F]{6}$/i, `${id}: hex`);
	}
});

test("labels and aliases resolve to a single technology", () => {
	const seen = new Map<string, string>();
	for (const [id, tech] of Object.entries(TECH)) {
		const aliases: readonly string[] = "aliases" in tech ? tech.aliases : [];
		for (const name of [tech.label, ...aliases]) {
			const key = name.toLowerCase();
			assert.ok(!seen.has(key), `"${name}" used by ${seen.get(key)} and ${id}`);
			seen.set(key, id);
		}
	}
});

test("findTech accepts ids, labels and aliases in any case", () => {
	assert.equal(findTech("rust")?.label, "Rust");
	assert.equal(findTech("C#")?.label, "C#");
	assert.equal(findTech(" tailwind ")?.label, "Tailwind CSS");
	assert.equal(findTech("Shell")?.label, "Bash");
	assert.equal(findTech("REST APIs"), undefined);
});

test("contrastRatio matches known WCAG values", () => {
	assert.equal(contrastRatio("000000", "FFFFFF"), 21);
	assert.equal(contrastRatio("777777", "777777"), 1);
});

test("brandColors drops colours that vanish on a background", () => {
	// Black logos (Rust, Vercel, Bun) disappear on the dark theme but work on the light one.
	assert.deepEqual(brandColors("000000"), { light: "#000000", dark: undefined });
	// Very light logos (Better Auth) are the opposite.
	assert.deepEqual(brandColors("FFFFFF"), { light: undefined, dark: "#FFFFFF" });
});

test("every technology belongs to a map region and has a short summary", () => {
	const regions = new Set(TECH_CATEGORIES.map(({ id }) => id));
	assert.equal(regions.size, TECH_CATEGORIES.length);
	for (const [id, { category, summary }] of Object.entries(TECH)) {
		assert.ok(regions.has(category), `${id}: unknown region ${category}`);
		assert.ok(summary.length > 10 && summary.length <= 90, `${id}: summary length`);
	}
});

test("findTechId resolves stable ids and rejects unknown names", () => {
	assert.equal(findTechId("Shell"), "bash");
	assert.equal(findTechId("Drizzle"), "drizzle");
	assert.equal(findTechId("cobol"), undefined);
	assert.ok(isTechId("rust"));
	assert.ok(!isTechId("toString"));
	assert.ok(!isTechId(undefined));
});
