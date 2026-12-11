import { test } from "node:test";
import assert from "node:assert/strict";
import { createBuffer, renderMascot } from "./engine.ts";
import { MASCOTS, MASCOT_IDS, getMascot, gridFor, isMascotId, lighterDensity, resolveMascot } from "./registry.ts";

test("every registered character is complete and keyed by its id", () => {
	for (const id of MASCOT_IDS) {
		const character = getMascot(id);
		assert.equal(character.id, id);
		assert.ok(character.name.length > 0);
		assert.match(character.file, /^[a-z-]+\.ts$/);
		assert.ok(character.label.length > 10);
		assert.ok(character.materials.length > 0);
		assert.ok(character.camera > 1.5);
	}
});

test("every character draws inside its grid at every density", () => {
	for (const id of MASCOT_IDS) {
		const character = getMascot(id);
		for (const density of ["low", "medium", "high"] as const) {
			const { cols, rows } = gridFor(character, density);
			const buf = renderMascot(createBuffer(cols, rows), character, character.staticTime);
			const drawn = buf.chars.filter((char) => char !== " ").length;
			assert.ok(drawn > cols * rows * 0.15, `${id} at ${density}: only ${drawn} cells`);
		}
	}
});

test("a mascot is given by id or by configuration, with defaults", () => {
	assert.deepEqual(resolveMascot("pacman"), { character: "pacman", animation: true, size: "medium", density: "high", accent: "purple" });
	assert.deepEqual(resolveMascot({ character: "pacman", size: "small", accent: undefined }, { accent: "green", size: "large" }), {
		character: "pacman",
		animation: true,
		size: "small",
		density: "high",
		accent: "green",
	});
	assert.throws(() => resolveMascot("dragon" as never), /Unknown mascot "dragon"/);
	assert.ok(isMascotId("pacman"));
	assert.ok(!isMascotId("toString"));
});

test("lower densities keep the grid's aspect", () => {
	const { grid } = MASCOTS.pacman;
	assert.deepEqual(gridFor(MASCOTS.pacman, "high"), grid);
	const low = gridFor(MASCOTS.pacman, "low");
	assert.ok(low.cols < grid.cols);
	assert.ok(Math.abs(low.cols / low.rows - grid.cols / grid.rows) < 0.15);
	assert.equal(lighterDensity("high"), "medium");
	assert.equal(lighterDensity("low"), "low");
});
