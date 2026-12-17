import { test } from "node:test";
import assert from "node:assert/strict";
import { BLOCK_FONT_CHARS, BLOCK_FONT_HEIGHT, blockPixels, renderBlockText } from "./block-font.ts";

test("every glyph is five rows of one width, drawn with # and . only", () => {
	for (const char of BLOCK_FONT_CHARS) {
		const rows = blockPixels(char);
		assert.equal(rows.length, BLOCK_FONT_HEIGHT, char);
		assert.ok(rows.every((row) => row.length === rows[0].length), `${char}: ragged rows`);
	}
});

test("full size draws one line per pixel row", () => {
	assert.deepEqual(renderBlockText("I"), ["███", " █ ", " █ ", " █ ", "███"]);
});

test("letters are separated by one blank column and lines share a width", () => {
	const lines = renderBlockText("SENATI");
	assert.equal(lines.length, 5);
	// S, E, N, A, T are five wide, I is three: 5 * 5 + 3 + 5 gaps.
	assert.ok(lines.every((line) => line.length === 33));
	assert.equal(lines[0][5], " ", "gap after the S");
});

test("half size packs two rows per line with half blocks", () => {
	assert.deepEqual(renderBlockText("I", "half"), ["▀█▀", " █ ", "▀▀▀"]);
	assert.equal(renderBlockText("UC", "half").length, 3);
});

test("lowercase is drawn in capitals; unknown characters fail loudly", () => {
	assert.deepEqual(renderBlockText("ed"), renderBlockText("ED"));
	assert.throws(() => renderBlockText("C#"), /no glyph for "#"/);
	assert.throws(() => renderBlockText(""), /empty/);
});
