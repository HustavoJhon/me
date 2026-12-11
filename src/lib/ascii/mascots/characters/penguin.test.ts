import { test } from "node:test";
import assert from "node:assert/strict";
import { createBuffer, frameToLines, renderMascot } from "../engine.ts";
import { INK } from "../types.ts";
import { BACK_RAMP, BELLY_RAMP, DETAIL_RAMP, SNOW, WADDLE_PERIOD, penguin, poseAt } from "./penguin.ts";

const { cols: COLS, rows: ROWS } = penguin.grid;
const render = (t: number) => renderMascot(createBuffer(COLS, ROWS), penguin, t);
const count = (t: number, kind: number) => render(t).kinds.filter((k) => k === kind).length;
/** Cells of a colour role whose row is in the top part of the figure. */
const upper = (t: number, kind: number) => {
	const buf = render(t);
	let n = 0;
	buf.kinds.forEach((k, i) => {
		if (k === kind && Math.floor(i / COLS) < ROWS * 0.4) n++;
	});
	return n;
};

test("the same time always renders the same frame", () => {
	assert.deepEqual(frameToLines(render(5.31)), frameToLines(render(5.31)));
});

test("only characters of the ramps, snow and spaces are drawn", () => {
	const allowed = new Set([..." @-", ...BACK_RAMP, ...BELLY_RAMP, ...DETAIL_RAMP, ...SNOW]);
	for (const t of [0, 0.7, penguin.staticTime, 9.9, 42]) {
		for (const char of render(t).chars) assert.ok(allowed.has(char), `unexpected ${char} at t=${t}`);
	}
});

test("back, belly, beak, feet and eyes are all visible in the static frame", () => {
	const t = penguin.staticTime;
	assert.ok(count(t, INK.body) > 60, "dark back and flippers");
	assert.ok(count(t, INK.alt) > 60, "pale belly and face");
	assert.ok(upper(t, INK.detail) >= 2, "beak on the head");
	assert.ok(count(t, INK.detail) - upper(t, INK.detail) >= 6, "feet at the bottom");
	assert.ok(count(t, INK.eye) >= 1, "an eye");
});

test("taller than wide, and inside the frame", () => {
	const buf = render(penguin.staticTime);
	let top = ROWS, bottom = -1, left = COLS, right = -1;
	buf.kinds.forEach((kind, k) => {
		if (kind === INK.empty || kind === INK.trail) return;
		const i = k % COLS, j = Math.floor(k / COLS);
		top = Math.min(top, j);
		bottom = Math.max(bottom, j);
		left = Math.min(left, i);
		right = Math.max(right, i);
	});
	assert.ok(top > 0 && bottom < ROWS - 1 && left > 0 && right < COLS - 1, "touches the edge");
	// Cells are twice as tall as wide.
	assert.ok(2 * (bottom - top + 1) > right - left + 1, "not taller than wide");
});

test("recognisable while it turns: beak and belly at every angle it takes", () => {
	for (let t = 0; t < 40; t += 0.9) {
		assert.ok(upper(t, INK.detail) >= 1, `no beak at t=${t.toFixed(1)}`);
		assert.ok(count(t, INK.alt) > 30, `no belly at t=${t.toFixed(1)}`);
	}
	const yaws = Array.from({ length: 200 }, (_, i) => poseAt(i * 0.2).yaw);
	assert.ok(Math.max(...yaws) - Math.min(...yaws) > 0.8, "turns on its vertical axis");
});

test("it waddles, flaps and blinks", () => {
	const a = poseAt(WADDLE_PERIOD / 4), b = poseAt((3 * WADDLE_PERIOD) / 4);
	assert.ok(a.roll > 0.05 && b.roll < -0.05, "rocks from side to side");
	assert.ok(a.liftL > 0.05 && a.liftR === 0 && b.liftR > 0.05 && b.liftL === 0, "lifts one foot at a time");
	const flaps = Array.from({ length: 400 }, (_, i) => poseAt(i * 0.05).flap);
	assert.ok(Math.max(...flaps) - Math.min(...flaps) > 0.5, "flaps now and then");
	assert.ok(poseAt(0.05).blink && !poseAt(1).blink);
	assert.equal(count(0.05, INK.eye), 0, "eyes closed during a blink");
});

test("a few snowflakes fall around it", () => {
	const flakes = count(penguin.staticTime, INK.trail);
	assert.ok(flakes >= 1 && flakes <= 6, `${flakes} flakes`);
});

test("a frame renders fast enough for 30 fps on slow devices", () => {
	const buf = createBuffer(COLS, ROWS);
	const start = performance.now();
	for (let f = 0; f < 120; f++) renderMascot(buf, penguin, f / 30);
	assert.ok((performance.now() - start) / 120 < 4, "over 4 ms per frame");
});
