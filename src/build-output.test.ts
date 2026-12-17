/**
 * Checks on the built HTML (dist/): what visitors get without JavaScript.
 * Run `pnpm build` first; without a build these tests are skipped, and say so.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { buildStackData } from "./data/stack.ts";
import { projects } from "./data/projects.ts";

const dist = new URL("../dist/", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, dist), "utf8");
const built = existsSync(new URL("index.html", dist));
const skip = built ? false : "no build in dist/: run pnpm build first";

/** Opening tags of elements carrying an attribute, with the markup up to the closing </div>. */
const blocks = (html: string, marker: string) => html.split(marker).slice(1).map((rest) => rest.slice(0, rest.indexOf("</div>")));

test("ascii images are real <img> elements that work without JavaScript", { skip }, () => {
	for (const page of ["index.html", "projects/index.html"]) {
		const html = read(page);
		const images = blocks(html, "data-ascii-image");
		assert.ok(images.length > 0, `${page}: no ascii image`);
		for (const block of images) {
			const img = block.match(/<img [^>]*>/)?.[0];
			assert.ok(img, `${page}: ascii image without <img>`);
			const src = img.match(/src="([^"]+)"/)?.[1];
			const project = projects.find(({ image }) => image?.src === src);
			assert.ok(project, `${page}: ${src} is not a real project screenshot`);
			assert.ok(img.includes(`alt="${project.image!.alt}"`), `${src}: alt text`);
			assert.match(img, /width="\d+" height="\d+"/, `${src}: intrinsic size against layout shift`);
			assert.match(img, /loading="lazy"/, `${src}: lazy loading`);
			assert.doesNotMatch(img, /style=/, `${src}: never hidden inline`);
			const canvas = block.match(/<canvas [^>]*>/)?.[0];
			assert.ok(canvas && / hidden[ >]/.test(canvas) && canvas.includes('aria-hidden="true"'), `${src}: canvas must start hidden and stay out of the accessibility tree`);
		}
	}
});

test("only projects with a screenshot get the ascii image", { skip }, () => {
	const html = read("projects/index.html");
	const count = blocks(html, "data-ascii-image").length;
	assert.equal(count, projects.filter(({ image }) => image).length);
});

test("without JavaScript the stack section is a readable list", { skip }, () => {
	const html = read("index.html");
	const section = html.slice(html.indexOf("data-stack "), html.indexOf("data-stack-results"));
	// The list view is visible; the map, toolbar and panel wait for the script.
	assert.doesNotMatch(section.match(/<div [^>]*data-stack-list[^>]*>/)![0], / hidden[ >]/);
	for (const marker of ["data-stack-map", "data-stack-toolbar", "data-stack-panel"]) {
		// Attributes passed through a component may render as data-x="true".
		const tag = section.match(new RegExp(`<[a-z]+ [^>]*${marker}(?:="true")?[ >][^>]*>?`))?.[0];
		assert.ok(tag && / hidden[ >]/.test(tag), `${marker} should start hidden`);
	}
	// Each technology names its projects in text.
	const data = buildStackData();
	const names = new Map(projects.map(({ id, name }) => [id, name]));
	for (const tech of data.techs) {
		const line = tech.projects.map((id) => names.get(id)).join(" · ");
		assert.ok(section.includes(line), `${tech.label}: "${line}" missing from the list`);
	}
});

test("the stack data embedded in the page matches the build", { skip }, () => {
	const html = read("index.html");
	const json = html.match(/<script type="application\/json" data-stack-data[^>]*>(.*?)<\/script>/s)?.[1];
	assert.ok(json, "no embedded stack data");
	const data = JSON.parse(json);
	const expected = buildStackData();
	for (const tech of expected.techs) {
		const embedded = data.techs.find(({ id }: { id: string }) => id === tech.id);
		assert.deepEqual(embedded?.projects, tech.projects, tech.id);
	}
	assert.deepEqual(data.layout, expected.layout);
});

test("without JavaScript every certificate and event is listed, with its own description", { skip }, async () => {
	const { buildCertificates, buildEvents } = await import("./data/trajectory/index.ts");
	const cv = JSON.parse(readFileSync(new URL("../cv.json", import.meta.url), "utf8"));
	const html = read("index.html");
	const items = html.match(/<li [^>]*data-item[ >][^>]*>/g) ?? [];
	const certificates = buildCertificates(cv.certificates);
	const events = buildEvents(cv.certificates);
	assert.equal(items.length, certificates.length + events.length);
	for (const item of items) assert.doesNotMatch(item, / hidden[ >]/, "items are hidden only by the script");
	const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
	for (const certificate of certificates) assert.ok(html.includes(escape(certificate.summary)) || html.includes(certificate.summary), `${certificate.id}: description missing`);
	for (const event of events) assert.ok(html.includes(event.description), `${event.id}: description missing`);
	// Filters and "show more" only appear once the script runs.
	for (const tag of html.match(/<[a-z]+ [^>]*data-facets-js[^>]*>/g) ?? []) assert.match(tag, / hidden[ >]/);
	for (const tag of html.match(/<button [^>]*data-facet-more[^>]*>/g) ?? []) assert.match(tag, / hidden[ >]/);
});

test("every local certificate link points to a file in the build", { skip }, () => {
	const html = read("index.html");
	const pdfs = [...new Set([...html.matchAll(/href="(\/certificates\/[^"]+)"/g)].map(([, href]) => href))];
	assert.ok(pdfs.length >= 14, `only ${pdfs.length} certificate links`);
	for (const href of pdfs) assert.ok(existsSync(new URL(href.slice(1), dist)), `${href} is not in dist/`);
});

test("the production build never shows pending fields", { skip }, () => {
	assert.doesNotMatch(read("index.html"), /data-pending|TODO: completar/);
});
