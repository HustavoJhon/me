import { test } from "node:test";
import assert from "node:assert/strict";
import { createBuffer, frameToLines, frameToRuns, rampChar, renderMascot } from "./engine.ts";
import { INK, type Character, type Pose } from "./types.ts";

/** A plain unit sphere, lit from the left, with one particle in front and one behind. */
const ball: Character<Pose> = {
	id: "ball",
	name: "esfera",
	file: "ball.ts",
	label: "Esfera",
	grid: { cols: 40, rows: 20 },
	staticTime: 0,
	camera: 4,
	fit: { height: 0.4, width: 0.4 },
	anchor: 0,
	light: [-1, 0, -1],
	bound: 1,
	materials: [{ ink: INK.body, ramp: ".:#" }],
	pose: () => ({ yaw: 0, pitch: 0, roll: 0, x: 0, y: 0 }),
	trace(_pose, ox, oy, oz, dx, dy, dz, hit) {
		const b = ox * dx + oy * dy + oz * dz;
		const disc = b * b - (ox * ox + oy * oy + oz * oz - 1);
		if (disc < 0) return false;
		hit.t = -b - Math.sqrt(disc);
		hit.nx = ox + dx * hit.t;
		hit.ny = oy + dy * hit.t;
		hit.nz = oz + dz * hit.t;
		hit.material = 0;
		return true;
	},
	particles(_t, _pose, plot) {
		plot(0, 0, -2, INK.particle, 1, "N", "F", true);
		plot(0, 0.2, 2, INK.trail, 1, "B", "B", true);
	},
};

const render = () => renderMascot(createBuffer(40, 20), ball, 0);

test("a ramp maps light 0..1 onto its characters", () => {
	assert.equal(rampChar(".:#", 0), ".");
	assert.equal(rampChar(".:#", 0.5), ":");
	assert.equal(rampChar(".:#", 1), "#");
	assert.equal(rampChar(" ", 0.7), " ");
});

test("the model is centred and lit from the light's side", () => {
	const buf = render();
	const lines = frameToLines(buf);
	const row = lines[10];
	const left = row.indexOf(row.trim()[0]);
	const right = row.lastIndexOf(row.trim().at(-1)!);
	assert.ok(Math.abs(left + right + 1 - 40) <= 2, `off centre: ${left}..${right}`);
	// Brightest cell on the left half, darkest on the right.
	assert.ok(row.slice(0, 20).includes("#") && !row.slice(20).includes("#"));
});

test("particles in front of the surface show, behind it they hide", () => {
	const buf = render();
	assert.ok(buf.chars.includes("N"), "particle in front is drawn");
	assert.ok(!buf.chars.includes("B"), "particle behind is hidden");
	assert.equal(buf.kinds[buf.chars.indexOf("N")], INK.particle);
});

test("runs rebuild every line and group cells by colour role", () => {
	const buf = render();
	const lines = frameToLines(buf);
	frameToRuns(buf).forEach((runs, j) => {
		assert.equal(runs.map((run) => run.text).join(""), lines[j]);
		for (const run of runs) if (run.text.trim() === "") assert.equal(run.kind, INK.empty);
	});
});
