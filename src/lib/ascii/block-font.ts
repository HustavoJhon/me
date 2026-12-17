/**
 * Block letters for ASCII logos: "SENATI" in five rows of █, or in three rows of half blocks
 * (▀ ▄ █) for small badges. Every glyph is five pixels tall; widths vary so I and T stay
 * narrow. Only the characters below are drawn: anything else throws, so a typo in a logo fails
 * the build instead of leaving a gap.
 */

/** Pixel rows of each glyph: "#" is ink, "." is paper. */
const GLYPHS: Record<string, readonly string[]> = {
	A: [".###.", "#...#", "#####", "#...#", "#...#"],
	B: ["####.", "#...#", "####.", "#...#", "####."],
	C: [".####", "#....", "#....", "#....", ".####"],
	D: ["####.", "#...#", "#...#", "#...#", "####."],
	E: ["#####", "#....", "####.", "#....", "#####"],
	F: ["#####", "#....", "####.", "#....", "#...."],
	G: [".####", "#....", "#.###", "#...#", ".####"],
	H: ["#...#", "#...#", "#####", "#...#", "#...#"],
	I: ["###", ".#.", ".#.", ".#.", "###"],
	J: ["..###", "...#.", "...#.", "#..#.", ".##.."],
	K: ["#...#", "#..#.", "###..", "#..#.", "#...#"],
	L: ["#....", "#....", "#....", "#....", "#####"],
	M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"],
	N: ["#...#", "##..#", "#.#.#", "#..##", "#...#"],
	O: [".###.", "#...#", "#...#", "#...#", ".###."],
	P: ["####.", "#...#", "####.", "#....", "#...."],
	Q: [".###.", "#...#", "#.#.#", "#..#.", ".##.#"],
	R: ["####.", "#...#", "####.", "#..#.", "#...#"],
	S: [".####", "#....", ".###.", "....#", "####."],
	T: ["#####", "..#..", "..#..", "..#..", "..#.."],
	U: ["#...#", "#...#", "#...#", "#...#", ".###."],
	V: ["#...#", "#...#", "#...#", ".#.#.", "..#.."],
	W: ["#...#", "#...#", "#.#.#", "##.##", "#...#"],
	X: ["#...#", ".#.#.", "..#..", ".#.#.", "#...#"],
	Y: ["#...#", ".#.#.", "..#..", "..#..", "..#.."],
	Z: ["#####", "...#.", "..#..", ".#...", "#####"],
	" ": ["..", "..", "..", "..", ".."],
};

export const BLOCK_FONT_HEIGHT = 5;

/** Characters the font can draw. */
export const BLOCK_FONT_CHARS = Object.keys(GLYPHS).join("");

/** Pixel rows of a text: glyphs side by side, one blank column between them. */
export function blockPixels(text: string): boolean[][] {
	const glyphs = [...text.toUpperCase()].map((char) => {
		const glyph = GLYPHS[char];
		if (!glyph) throw new Error(`block font: no glyph for "${char}" in "${text}"`);
		return glyph;
	});
	if (glyphs.length === 0) throw new Error("block font: empty text");
	return Array.from({ length: BLOCK_FONT_HEIGHT }, (_, row) =>
		glyphs.flatMap((glyph, i) => [...(i > 0 ? [false] : []), ...[...glyph[row]].map((pixel) => pixel === "#")]),
	);
}

/**
 * The text in block letters, one string per line, all of the same width.
 * `full`: one line per pixel row (5 lines). `half`: two pixel rows per line (3 lines).
 */
export function renderBlockText(text: string, size: "full" | "half" = "full"): string[] {
	const pixels = blockPixels(text);
	if (size === "full") return pixels.map((row) => row.map((on) => (on ? "█" : " ")).join(""));

	const blank = pixels[0].map(() => false);
	const lines: string[] = [];
	for (let row = 0; row < pixels.length; row += 2) {
		const top = pixels[row];
		const bottom = pixels[row + 1] ?? blank;
		lines.push(top.map((on, x) => (on && bottom[x] ? "█" : on ? "▀" : bottom[x] ? "▄" : " ")).join(""));
	}
	return lines;
}
