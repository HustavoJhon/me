/** WCAG 2 relative luminance of an sRGB colour given as "RRGGBB". */
export function luminance(hex: string): number {
	const channel = (i: number) => {
		const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

/** WCAG 2 contrast ratio between two "RRGGBB" colours (1 to 21). */
export function contrastRatio(a: string, b: string): number {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

/** Page backgrounds of the Gruvbox theme (public/themes/themes.css, `--color-fill`). */
export const GRUVBOX_FILL = { light: "FBF1C7", dark: "1D2021" } as const;

/** WCAG 1.4.11: graphical objects need 3:1 against what surrounds them. */
const MIN_GRAPHIC_CONTRAST = 3;

/**
 * Brand colour usable on each Gruvbox background, or undefined where it would not stand out
 * (e.g. Rust's black logo on the dark theme). Callers fall back to the theme colour.
 */
export function brandColors(hex: string): { light?: string; dark?: string } {
	const usable = (fill: string) => (contrastRatio(hex, fill) >= MIN_GRAPHIC_CONTRAST ? `#${hex}` : undefined);
	return { light: usable(GRUVBOX_FILL.light), dark: usable(GRUVBOX_FILL.dark) };
}
