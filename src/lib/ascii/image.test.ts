import { test } from "node:test";
import assert from "node:assert/strict";
import { ASCII_RAMP, asciiGrid, cellFrame, coverOpacity, fitImage, gridSize, hash01, luminance, parseObjectPosition } from "./image.ts";

const rgba = (...values: number[][]) => values.flatMap(([r, g, b, a = 255]) => [r, g, b, a]);

test("luminance goes from black to white", () => {
	assert.equal(luminance(0, 0, 0), 0);
	assert.equal(Math.round(luminance(255, 255, 255) * 1000), 1000);
	assert.ok(luminance(0, 255, 0) > luminance(255, 0, 0));
});

test("bright pixels get dense glyphs on a dark background, and the reverse on a light one", () => {
	const pixels = rgba([0, 0, 0], [128, 128, 128], [255, 255, 255]);
	const dark = asciiGrid(pixels, 3, 1, "light");
	assert.deepEqual([...dark.glyph], [0, 6, ASCII_RAMP.length - 1]);
	const light = asciiGrid(pixels, 3, 1, "dark");
	assert.deepEqual([...light.glyph], [ASCII_RAMP.length - 1, 5, 0]);
	assert.deepEqual([...dark.color.slice(3, 6)], [128, 128, 128]);
});

test("low contrast images are stretched to the full ramp, flat ones are not", () => {
	const dim = asciiGrid(rgba([40, 40, 40], [60, 60, 60], [80, 80, 80]), 3, 1);
	assert.equal(dim.glyph[0], 0);
	assert.equal(dim.glyph[2], ASCII_RAMP.length - 1);
	const flat = asciiGrid(rgba([128, 128, 128], [128, 128, 128]), 2, 1);
	assert.equal(flat.glyph[0], flat.glyph[1]);
	assert.ok(flat.glyph[0] > 0 && flat.glyph[0] < ASCII_RAMP.length - 1);
});

test("transparent pixels are background", () => {
	const grid = asciiGrid(rgba([255, 255, 255, 0], [255, 255, 255]), 2, 1);
	assert.equal(grid.glyph[0], 0);
});

test("asciiGrid rejects incomplete pixel data", () => {
	assert.throws(() => asciiGrid([0, 0, 0, 255], 2, 1), RangeError);
});

test("fitImage samples the crop shown by object-fit cover", () => {
	// A 960×590 screenshot in a 300×96 strip, anchored top left: a wide slice of the top.
	const { source, dest } = fitImage({ w: 960, h: 590 }, { w: 300, h: 96 }, "cover", { x: 0, y: 0 });
	assert.deepEqual(dest, { x: 0, y: 0, w: 300, h: 96 });
	assert.equal(source.x, 0);
	assert.equal(source.y, 0);
	assert.equal(source.w, 960);
	assert.equal(Math.round(source.h), 307);
	const centred = fitImage({ w: 100, h: 100 }, { w: 200, h: 100 }, "cover");
	assert.deepEqual(centred.source, { x: 0, y: 25, w: 100, h: 50 });
});

test("fitImage letterboxes contain and stretches fill", () => {
	const contain = fitImage({ w: 200, h: 100 }, { w: 100, h: 100 }, "contain");
	assert.deepEqual(contain.dest, { x: 0, y: 25, w: 100, h: 50 });
	const fill = fitImage({ w: 200, h: 100 }, { w: 100, h: 100 }, "fill");
	assert.deepEqual(fill.dest, { x: 0, y: 0, w: 100, h: 100 });
});

test("parseObjectPosition reads percentages and falls back for lengths", () => {
	assert.deepEqual(parseObjectPosition("0% 0%"), { x: 0, y: 0 });
	assert.deepEqual(parseObjectPosition("50% 100%"), { x: 0.5, y: 1 });
	assert.deepEqual(parseObjectPosition("12px 0px"), { x: 0, y: 0 });
	assert.deepEqual(parseObjectPosition(""), { x: 0.5, y: 0.5 });
});

test("gridSize keeps cells twice as tall as wide and caps the work", () => {
	assert.deepEqual(gridSize({ w: 350, h: 96 }), { cols: 50, rows: 7 });
	const big = gridSize({ w: 4000, h: 2000 });
	assert.equal(big.cols, 120);
	assert.ok(big.rows <= 60);
	assert.deepEqual(gridSize({ w: 10, h: 10 }), { cols: 8, rows: 4 });
});

test("the timeline starts hidden behind characters and ends on the photo", () => {
	const cols = 40;
	const rows = 10;
	assert.equal(coverOpacity(0), 1);
	assert.equal(coverOpacity(1), 0);
	for (let i = 0; i < cols * rows; i++) {
		assert.equal(cellFrame(0, i, cols, rows).alpha, 0, "nothing typed yet");
		assert.equal(cellFrame(1, i, cols, rows).alpha, 0, "every cell gone at the end");
	}
	const middle = Array.from({ length: cols * rows }, (_, i) => cellFrame(0.55, i, cols, rows).alpha);
	assert.ok(middle.some((a) => a < 0.1) && middle.some((a) => a > 0.9), "half dissolved half way");
	// Top left goes before bottom right on average.
	const early = Array.from({ length: cols }, (_, x) => cellFrame(0.6, x, cols, rows).alpha).reduce((a, b) => a + b);
	const late = Array.from({ length: cols }, (_, x) => cellFrame(0.6, (rows - 1) * cols + x, cols, rows).alpha).reduce((a, b) => a + b);
	assert.ok(early < late);
});

test("hash01 is deterministic and in range", () => {
	for (let i = 0; i < 1000; i++) {
		const h = hash01(i);
		assert.ok(h >= 0 && h < 1);
		assert.equal(h, hash01(i));
	}
});
