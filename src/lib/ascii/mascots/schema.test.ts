import { test } from "node:test";
import assert from "node:assert/strict";
import { mascotSchema } from "./schema.ts";

test("front matter accepts a mascot id or a configuration", () => {
	assert.equal(mascotSchema.parse("pacman"), "pacman");
	assert.deepEqual(mascotSchema.parse({ character: "penguin", accent: "pink", size: "small" }), { character: "penguin", accent: "pink", size: "small" });
});

test("front matter rejects unknown characters and options", () => {
	for (const bad of ["dragon", { character: "dragon" }, { character: "pacman", accent: "yellow" }, { character: "pacman", colour: "pink" }, 3]) {
		assert.ok(!mascotSchema.safeParse(bad).success, JSON.stringify(bad));
	}
});
