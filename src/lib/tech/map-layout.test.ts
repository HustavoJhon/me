import { test } from "node:test";
import assert from "node:assert/strict";
import { angleDelta, facingYaw, layoutMap, noise, project, rotate, type Vec3 } from "./map-layout.ts";

const techs = [
	{ id: "react", region: "frontend" },
	{ id: "rust", region: "languages" },
	{ id: "typescript", region: "languages" },
	{ id: "sqlite", region: "data" },
	{ id: "vite", region: "frontend" },
];
const projects = [
	{ id: "tui", techs: ["rust", "sqlite"] },
	{ id: "web", techs: ["react", "typescript", "vite"] },
	{ id: "orphan", techs: ["cobol"] },
];
const order = ["languages", "frontend", "backend", "data"];
const layout = layoutMap(techs, projects, order);
const length = ({ x, z }: Vec3) => Math.hypot(x, z);

test("layoutMap places every node once, at finite coordinates", () => {
	assert.deepEqual(Object.keys(layout.nodes).sort(), ["orphan", "react", "rust", "sqlite", "tui", "typescript", "vite", "web"]);
	for (const [id, { x, y, z }] of Object.entries(layout.nodes)) assert.ok([x, y, z].every(Number.isFinite), id);
	assert.deepEqual(Object.keys(layout.regions), ["languages", "frontend", "data"], "regions in display order, empty ones skipped");
});

test("technologies sit on the ring, projects inside it", () => {
	for (const { id } of techs) {
		const r = length(layout.nodes[id]);
		assert.ok(r > 0.9 && r < 1.1, `${id} radius ${r}`);
		assert.ok(Math.abs(layout.nodes[id].y) < 0.8, `${id} height`);
	}
	for (const { id } of projects) assert.ok(length(layout.nodes[id]) <= 0.5, `${id} inside`);
});

test("a project leans toward the technologies it uses", () => {
	const towards = (projectId: string, techId: string) => {
		const p = layout.nodes[projectId];
		const t = layout.nodes[techId];
		return (p.x * t.x + p.z * t.z) / (length(p) * length(t));
	};
	assert.ok(towards("tui", "rust") > towards("tui", "react"));
	assert.ok(towards("web", "react") > towards("web", "sqlite"));
});

test("layoutMap is deterministic", () => {
	assert.deepEqual(layoutMap(techs, projects, order), layout);
	assert.equal(noise("rust"), noise("rust"));
	assert.notEqual(noise("rust"), noise("go"));
});

test("facingYaw brings a node to the front of the screen", () => {
	for (const { id } of techs) {
		const node = layout.nodes[id];
		const r = rotate(node, facingYaw(node), 0);
		assert.ok(Math.abs(r.x) < 1e-9, id);
		assert.ok(r.z > 0.9, id);
	}
});

test("project applies perspective: nearer points are larger", () => {
	const camera = { yaw: 0, pitch: 0, distance: 3, scale: 100, cx: 200, cy: 150 };
	const front = project({ x: 0, y: 0, z: 1 }, camera);
	const back = project({ x: 0, y: 0, z: -1 }, camera);
	assert.deepEqual([front.x, front.y], [200, 150]);
	assert.ok(front.scale > 1 && back.scale < 1);
	assert.ok(front.depth > back.depth);
	const right = project({ x: 1, y: 0, z: 0 }, camera);
	assert.equal(right.x, 300);
	const flat = project({ x: 0, y: 1, z: 0 }, { ...camera, scaleY: 50 });
	assert.equal(flat.y, 200);
});

test("a negative pitch looks from above: the front of the ring drops", () => {
	const front = rotate({ x: 0, y: 0, z: 1 }, 0, -0.3);
	const back = rotate({ x: 0, y: 0, z: -1 }, 0, -0.3);
	assert.ok(front.y > 0 && back.y < 0);
});

test("angleDelta takes the short way round", () => {
	assert.ok(Math.abs(angleDelta(0, Math.PI / 2) - Math.PI / 2) < 1e-12);
	assert.ok(Math.abs(angleDelta(0.1, Math.PI * 2 - 0.1) + 0.2) < 1e-12);
	assert.ok(Math.abs(angleDelta(10 * Math.PI, 10 * Math.PI + 0.5) - 0.5) < 1e-9);
});
