/**
 * ASCII image reveal: the maths behind src/components/ascii/ascii-image.ts.
 *
 * A photo is sampled at a few pixels per character cell (the browser downscales it into a
 * cols × rows canvas, never at full size), each cell becomes a glyph whose density follows
 * the cell's luminance, and a timeline dissolves the glyphs cell by cell until only the real
 * image is left. Pure functions, no DOM, so they run under node --test.
 */

/** From empty to dense; one step per brightness level. */
export const ASCII_RAMP = " .,:;-=+*#%@";

/** A cell is twice as tall as it is wide (line-height 1.2 / advance 0.6). */
export const CELL_ASPECT = 2;

/** Relative luminance of an sRGB colour, 0 to 1 (Rec. 709 weights, gamma ignored). */
export const luminance = (r: number, g: number, b: number) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

export interface Rect {
	x: number;
	y: number;
	w: number;
	h: number;
}

/**
 * The part of the image that is visible in the box, and where it lands, for object-fit
 * `cover`, `contain` or `fill` with an object-position given as fractions (0 = left/top).
 * The ASCII layer samples exactly what the <img> shows, crops included.
 */
export function fitImage(
	natural: { w: number; h: number },
	box: { w: number; h: number },
	fit: string,
	position: { x: number; y: number } = { x: 0.5, y: 0.5 },
): { source: Rect; dest: Rect } {
	const whole = { x: 0, y: 0, w: natural.w, h: natural.h };
	if (fit === "cover") {
		const scale = Math.max(box.w / natural.w, box.h / natural.h);
		const w = box.w / scale;
		const h = box.h / scale;
		return { source: { x: (natural.w - w) * position.x, y: (natural.h - h) * position.y, w, h }, dest: { x: 0, y: 0, w: box.w, h: box.h } };
	}
	if (fit === "contain" || fit === "scale-down") {
		const scale = Math.min(box.w / natural.w, box.h / natural.h, fit === "scale-down" ? 1 : Infinity);
		const w = natural.w * scale;
		const h = natural.h * scale;
		return { source: whole, dest: { x: (box.w - w) * position.x, y: (box.h - h) * position.y, w, h } };
	}
	return { source: whole, dest: { x: 0, y: 0, w: box.w, h: box.h } };
}

/** Parses a computed object-position ("0% 0%", "50% 100%", "12px 0px") into fractions. */
export function parseObjectPosition(value: string): { x: number; y: number } {
	const [x = "50%", y = "50%"] = value.trim().split(/\s+/).filter(Boolean);
	const fraction = (part: string) => (part.endsWith("%") ? Number.parseFloat(part) / 100 : 0);
	const clamp = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0.5);
	return { x: clamp(fraction(x)), y: clamp(fraction(y)) };
}

/** Character grid for a box: about `cellPx` pixels per column, never more than `maxCols`. */
export function gridSize(box: { w: number; h: number }, cellPx = 7, maxCols = 120): { cols: number; rows: number } {
	const cols = Math.max(8, Math.min(maxCols, Math.round(box.w / cellPx)));
	const cellW = box.w / cols;
	const rows = Math.max(4, Math.round(box.h / (cellW * CELL_ASPECT)));
	return { cols, rows };
}

export interface AsciiGrid {
	cols: number;
	rows: number;
	/** Index into ASCII_RAMP per cell; 0 is a blank cell. */
	glyph: Uint8Array;
	/** Sampled colour per cell, RGB. */
	color: Uint8Array;
}

/**
 * Turns RGBA pixels (one per cell, row-major) into glyphs. Contrast is stretched between the
 * 2nd and 98th percentile so flat screenshots still get a full range. `ink` is "light" on a
 * dark background (bright pixels get dense glyphs) and "dark" on a light one.
 */
export function asciiGrid(pixels: ArrayLike<number>, cols: number, rows: number, ink: "light" | "dark" = "light"): AsciiGrid {
	const cells = cols * rows;
	if (pixels.length < cells * 4) throw new RangeError(`expected ${cells * 4} values, got ${pixels.length}`);
	const lum = new Float32Array(cells);
	const color = new Uint8Array(cells * 3);
	for (let i = 0; i < cells; i++) {
		const [r, g, b, a] = [pixels[i * 4], pixels[i * 4 + 1], pixels[i * 4 + 2], pixels[i * 4 + 3] / 255];
		// Transparent pixels count as background.
		lum[i] = ink === "light" ? luminance(r, g, b) * a : 1 - (1 - luminance(r, g, b)) * a;
		color.set([r, g, b], i * 3);
	}
	const sorted = Float32Array.from(lum).sort();
	const lo = sorted[Math.floor((cells - 1) * 0.02)];
	const hi = sorted[Math.ceil((cells - 1) * 0.98)];
	// A flat image keeps its own levels instead of being stretched into noise.
	const flat = hi - lo <= 0.04;
	const base = flat ? 0 : lo;
	const span = flat ? 1 : hi - lo;
	const top = ASCII_RAMP.length - 1;
	const glyph = new Uint8Array(cells);
	for (let i = 0; i < cells; i++) {
		const level = Math.min(1, Math.max(0, (lum[i] - base) / span));
		glyph[i] = Math.round((ink === "light" ? level : 1 - level) * top);
	}
	return { cols, rows, glyph, color };
}

/** Deterministic noise in [0, 1) for a cell index, so a replay looks the same. */
export function hash01(n: number): number {
	let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
	h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
	return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** Opacity of the solid layer that hides the photo: covers it, then fades out mid-way. */
export const coverOpacity = (progress: number) => 1 - smooth((progress - 0.3) / 0.45);

export interface CellFrame {
	/** 0 hides the cell. */
	alpha: number;
	/** Glyph steps to drop: the glyph thins out on the ramp before it vanishes. */
	thin: number;
	/** True while the cell is still typing in: draw a random glyph. */
	scramble: boolean;
}

/**
 * State of one cell at `progress` (0 to 1). Cells type in during the first quarter, in a
 * noisy order, and dissolve from the top left to the bottom right with noise, so the photo
 * appears through the characters instead of replacing them at once. At 1 every cell is gone.
 */
export function cellFrame(progress: number, index: number, cols: number, rows: number): CellFrame {
	const noise = hash01(index);
	const x = index % cols;
	const y = Math.floor(index / cols);
	const sweep = (x / Math.max(1, cols - 1) + y / Math.max(1, rows - 1)) / 2;
	const appear = noise * 0.22;
	const typing = smooth((progress - appear) / 0.08);
	const start = 0.38 + 0.42 * (0.55 * sweep + 0.45 * hash01(index + 7919));
	const fade = smooth((progress - start) / 0.16);
	return { alpha: typing * (1 - fade), thin: Math.round(fade * 4), scramble: typing > 0 && typing < 1 };
}
