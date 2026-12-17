import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDate, yearOf } from "./date.ts";

test("yearOf reads the year without timezone conversion", () => {
	assert.equal(yearOf("2024-01-01"), 2024);
	assert.equal(yearOf("2026"), 2026);
});

test("formatDate keeps the precision of the source", () => {
	assert.equal(formatDate("2026"), "2026");
	assert.equal(formatDate("2026-11"), "nov 2026");
	assert.equal(formatDate("2024-09-05"), "5 sep 2024");
	assert.equal(formatDate("2022-01-31"), "31 ene 2022");
	assert.throws(() => formatDate("2024-13-01"), /invalid month/);
});
