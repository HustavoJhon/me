import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FRAMES, FRAME_VARIANTS, RULES, RULE_VARIANTS, cellWidth, drawBox } from "./frames.ts";

const css = readFileSync(new URL("../../styles/ascii.css", import.meta.url), "utf8");

/** Ranges included in the self-hosted font subset (public/fonts). */
const inFontSubset = (char: string) => {
	const cp = char.codePointAt(0)!;
	return (cp >= 0x20 && cp <= 0x7e) || (cp >= 0xa0 && cp <= 0x17f) || (cp >= 0x2500 && cp <= 0x25ff);
};

test("every frame glyph is one cell from the self-hosted font", () => {
	for (const variant of FRAME_VARIANTS) {
		for (const [key, glyph] of Object.entries(FRAMES[variant])) {
			assert.equal(cellWidth(glyph), 1, `${variant}.${key}`);
			assert.ok(inFontSubset(glyph), `${variant}.${key}: ${glyph} is not in the font subset`);
		}
	}
	for (const variant of RULE_VARIANTS) assert.ok(inFontSubset(RULES[variant]), `rule ${variant}`);
});

test("ascii.css declares the same glyphs as frames.ts", () => {
	for (const variant of FRAME_VARIANTS) {
		const block = css.match(new RegExp(`\\[data-frame="${variant}"\\] \\{([^}]*)\\}`))?.[1];
		assert.ok(block, `ascii.css has no [data-frame="${variant}"] block`);
		for (const [key, glyph] of Object.entries(FRAMES[variant])) {
			assert.match(block, new RegExp(`--f-${key}: "${glyph.replace(/[|+]/g, "\\$&")}";`), `${variant}.${key}`);
		}
	}
	for (const variant of RULE_VARIANTS) {
		const block = css.match(new RegExp(`\\[data-rule="${variant}"\\] \\{([^}]*)\\}`))?.[1];
		assert.ok(block?.includes(`--f-h: "${RULES[variant]}";`), `rule ${variant}`);
	}
});

test("drawBox returns lines of equal width with the frame glyphs", () => {
	const box = drawBox(["whoami", "Gustavo Jhon"], { variant: "double" });
	assert.deepEqual(box, ["╔══════════════╗", "║ whoami       ║", "║ Gustavo Jhon ║", "╚══════════════╝"]);
	assert.ok(box.every((line) => cellWidth(line) === cellWidth(box[0])));
});

test("drawBox sets a title into the top border and cuts long lines", () => {
	const box = drawBox(["a line that is far too long"], { variant: "ascii", width: 10, title: "LOG" });
	assert.equal(box[0], "+-[ LOG ]----+");
	assert.equal(box[1], "| a line th… |");
	assert.ok(box.every((line) => cellWidth(line) === 14));
});
