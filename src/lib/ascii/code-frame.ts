/**
 * Shiki transformer that draws every Markdown code block inside an ASCII frame, with the
 * language set into the top border:
 *
 *   ┏━[ rust ]━━━━━━━━━━━━━━━━━━━━ [ copiar ] ━┓
 *   ┃ fn main() {}                             ┃
 *   ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
 *
 * It emits the same markup as AsciiFrame.astro, so src/styles/ascii.css draws it. The copy
 * button is added by the post page script, into `[data-code-actions]`.
 */

/** The parts of hast (the HTML syntax tree Shiki emits) used here. */
export interface Text {
	type: "text";
	value: string;
}

export interface Element {
	type: "element";
	tagName: string;
	properties: Record<string, unknown>;
	children: ElementContent[];
}

export type ElementContent = Element | Text | { type: "comment"; value: string };

export interface Root {
	type: "root";
	children: ElementContent[];
}

const PLAIN = new Set(["", "text", "txt", "plaintext", "plain"]);

const el = (tagName: string, className: string[], children: ElementContent[] = [], extra: Record<string, string> = {}): Element => ({
	type: "element",
	tagName,
	properties: { className, ...extra },
	children,
});

const glyph = (...className: string[]) => el("span", className, [], { ariaHidden: "true" });

/** Label shown for a fenced block's language. */
export const codeLabel = (lang: string | undefined): string => (lang && !PLAIN.has(lang.toLowerCase()) ? lang.toLowerCase() : "txt");

export function frameCodeBlock(root: Root, lang: string | undefined): Root {
	const index = root.children.findIndex((node) => node.type === "element" && node.tagName === "pre");
	if (index < 0) return root;
	const pre = root.children[index] as Element;

	const label = el("span", ["frame__label", "code-frame__lang"], [{ type: "text", value: codeLabel(lang) }]);
	const top = el("div", ["frame__edge"], [glyph("f-c", "f-tl"), glyph("f-lead"), label, glyph("f-fill"), el("span", ["frame__label", "frame__meta", "code-frame__actions"], [], { dataCodeActions: "" }), glyph("f-c", "f-tr")]);
	const bottom = el("div", ["frame__edge"], [glyph("f-c", "f-bl"), glyph("f-fill"), glyph("f-c", "f-br")]);
	const frame = el("div", ["frame", "code-frame"], [top, glyph("f-v"), el("div", ["frame__body"], [pre]), glyph("f-v"), bottom], {
		dataFrame: "heavy",
		dataPad: "none",
	});

	root.children[index] = frame;
	return root;
}

/** Shiki transformer (see `markdown.shikiConfig.transformers` in astro.config.mjs). */
export const asciiCodeFrame = {
	name: "ascii-code-frame",
	root(this: { options: { lang?: string } }, root: Root): Root {
		return frameCodeBlock(root, this.options.lang);
	},
};
