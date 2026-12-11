import { test } from "node:test";
import assert from "node:assert/strict";
import { codeLabel, frameCodeBlock, type Element, type Root } from "./code-frame.ts";

const sample = (): Root => ({
	type: "root",
	children: [{ type: "element", tagName: "pre", properties: { className: ["astro-code"], tabindex: "0" }, children: [] }],
});

const classes = (node: Element) => (node.properties.className as string[]).join(" ");

test("wraps the code block in a heavy frame and keeps the pre intact", () => {
	const root = frameCodeBlock(sample(), "rust");
	const frame = root.children[0] as Element;
	assert.equal(classes(frame), "frame code-frame");
	assert.equal(frame.properties.dataFrame, "heavy");
	const body = frame.children.find((child) => child.type === "element" && classes(child) === "frame__body") as Element;
	const pre = body.children[0] as Element;
	assert.equal(pre.tagName, "pre");
	assert.equal(pre.properties.tabindex, "0");
});

test("sets the language into the top border and hides the glyphs", () => {
	const frame = frameCodeBlock(sample(), "TS").children[0] as Element;
	const top = frame.children[0] as Element;
	const label = top.children.find((child) => child.type === "element" && classes(child).includes("code-frame__lang")) as Element;
	assert.deepEqual(label.children, [{ type: "text", value: "ts" }]);
	for (const child of top.children as Element[]) {
		if (classes(child).startsWith("f-")) assert.equal(child.properties.ariaHidden, "true");
	}
});

test("plain text blocks are labelled txt", () => {
	assert.equal(codeLabel(undefined), "txt");
	assert.equal(codeLabel("plaintext"), "txt");
	assert.equal(codeLabel("bash"), "bash");
});
