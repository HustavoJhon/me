import { test } from "node:test";
import assert from "node:assert/strict";
import { BODY_RAMP, CHOMP_PERIOD, KIND, MOUTH_RAMP, STATIC_TIME, TRAIL_RAMP, createBuffer, frameToLines, frameToRuns, poseAt, renderFrame } from "./render.ts";

const COLS = 56;
const ROWS = 24;
const count = (t: number, kind: number) => renderFrame(createBuffer(COLS, ROWS), t).kinds.filter((k) => k === kind).length;

test("the same time always renders the same frame", () => {
	const a = frameToLines(renderFrame(createBuffer(COLS, ROWS), 3.21));
	const b = frameToLines(renderFrame(createBuffer(COLS, ROWS), 3.21));
	assert.deepEqual(a, b);
	assert.ok(a.every((line) => [...line].length === COLS));
});

test("only characters of the ramps, pellets and spaces are drawn", () => {
	const allowed = new Set([..." Oo·", ...BODY_RAMP, ...MOUTH_RAMP, ...TRAIL_RAMP]);
	for (const t of [0, 0.7, STATIC_TIME, 9.9, 42]) {
		for (const char of renderFrame(createBuffer(COLS, ROWS), t).chars) assert.ok(allowed.has(char), `unexpected ${char} at t=${t}`);
	}
});

test("the body stays round and inside the frame", () => {
	const buf = renderFrame(createBuffer(COLS, ROWS), STATIC_TIME);
	let top = ROWS, bottom = -1, left = COLS, right = -1;
	buf.kinds.forEach((kind, k) => {
		if (kind !== KIND.body && kind !== KIND.mouth && kind !== KIND.eye) return;
		const i = k % COLS, j = Math.floor(k / COLS);
		top = Math.min(top, j);
		bottom = Math.max(bottom, j);
		left = Math.min(left, i);
		right = Math.max(right, i);
	});
	assert.ok(top > 0 && bottom < ROWS - 1 && left > 0 && right < COLS - 1, "body touches the edge");
	// Cells are twice as tall as wide: the width in cells is about twice the height.
	const ratio = (right - left + 1) / (2 * (bottom - top + 1));
	assert.ok(ratio > 0.8 && ratio < 1.25, `aspect ${ratio}`);
});

test("the mouth opens and closes with the bite", () => {
	assert.ok(poseAt(0).jaw < 0.05);
	assert.ok(poseAt(CHOMP_PERIOD / 2).jaw > 0.6);
	assert.ok(count(CHOMP_PERIOD * 4.5, KIND.mouth) > count(CHOMP_PERIOD * 4, KIND.mouth) + 20);
});

test("pellets and the trail are visible", () => {
	assert.ok(count(STATIC_TIME, KIND.pellet) >= 2);
	assert.ok(count(STATIC_TIME, KIND.trail) >= 3);
	assert.ok(count(STATIC_TIME, KIND.eye) >= 1, "an eye is visible");
});

test("runs rebuild every line", () => {
	const buf = renderFrame(createBuffer(COLS, ROWS), STATIC_TIME);
	const lines = frameToLines(buf);
	frameToRuns(buf).forEach((runs, j) => assert.equal(runs.map((run) => run.text).join(""), lines[j]));
});

test("a frame renders fast enough for 30 fps on slow devices", () => {
	const buf = createBuffer(COLS, ROWS);
	const start = performance.now();
	for (let f = 0; f < 120; f++) renderFrame(buf, f / 30);
	assert.ok((performance.now() - start) / 120 < 4, "over 4 ms per frame");
});
