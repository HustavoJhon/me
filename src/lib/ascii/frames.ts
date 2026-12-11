/**
 * Character sets of the ASCII interface. Frames on the page are drawn by CSS from the same
 * glyphs (src/styles/ascii.css, kept in sync by frames.test.ts); `drawBox` renders a frame as
 * plain text for static fallbacks.
 */

export const FRAME_VARIANTS = ["single", "double", "heavy", "rounded", "ascii", "dashed"] as const;

export type FrameVariant = (typeof FRAME_VARIANTS)[number];

export interface FrameGlyphs {
	/** Corners: top-left, top-right, bottom-left, bottom-right. */
	tl: string;
	tr: string;
	bl: string;
	br: string;
	/** Horizontal and vertical runs. */
	h: string;
	v: string;
	/** Tees where a divider meets the left and right sides. */
	lt: string;
	rt: string;
}

export const FRAMES: Record<FrameVariant, FrameGlyphs> = {
	single: { tl: "┌", tr: "┐", bl: "└", br: "┘", h: "─", v: "│", lt: "├", rt: "┤" },
	double: { tl: "╔", tr: "╗", bl: "╚", br: "╝", h: "═", v: "║", lt: "╠", rt: "╣" },
	heavy: { tl: "┏", tr: "┓", bl: "┗", br: "┛", h: "━", v: "┃", lt: "┣", rt: "┫" },
	rounded: { tl: "╭", tr: "╮", bl: "╰", br: "╯", h: "─", v: "│", lt: "├", rt: "┤" },
	ascii: { tl: "+", tr: "+", bl: "+", br: "+", h: "-", v: "|", lt: "+", rt: "+" },
	dashed: { tl: "┌", tr: "┐", bl: "└", br: "┘", h: "╌", v: "╎", lt: "├", rt: "┤" },
};

export const RULE_VARIANTS = ["single", "double", "heavy", "dashed", "ascii", "dotted", "wave"] as const;

export type RuleVariant = (typeof RULE_VARIANTS)[number];

/** Repeated character of each horizontal rule. */
export const RULES: Record<RuleVariant, string> = {
	single: "─",
	double: "═",
	heavy: "━",
	dashed: "╌",
	ascii: "-",
	dotted: "·",
	wave: "~",
};

/** Characters of the interface are all one cell wide (no combining marks, no wide glyphs). */
export const cellWidth = (text: string): number => [...text].length;

const fit = (text: string, width: number): string => {
	const chars = [...text];
	if (chars.length <= width) return text + " ".repeat(width - chars.length);
	return chars.slice(0, Math.max(0, width - 1)).join("") + "…";
};

interface BoxOptions {
	variant?: FrameVariant;
	/** Inner width in cells; defaults to the longest line. */
	width?: number;
	title?: string;
	/** Spaces between the sides and the text. */
	padding?: number;
}

/**
 * Draws lines of text inside a frame, as plain text. Every returned line has the same number
 * of cells, so the box stays aligned in any monospaced font; longer lines are cut with "…".
 */
export function drawBox(lines: readonly string[], { variant = "single", width, title, padding = 1 }: BoxOptions = {}): string[] {
	const g = FRAMES[variant];
	const inner = width ?? Math.max(0, ...lines.map(cellWidth), title ? cellWidth(title) + 4 - padding * 2 : 0);
	const full = inner + padding * 2;
	const pad = " ".repeat(padding);
	let top = g.h.repeat(full);
	if (title) {
		const label = fit(`${g.h}[ ${title} ]`, full);
		top = label.trimEnd() + g.h.repeat(full - cellWidth(label.trimEnd()));
	}
	return [g.tl + top + g.tr, ...lines.map((line) => g.v + pad + fit(line, inner) + pad + g.v), g.bl + g.h.repeat(full) + g.br];
}
