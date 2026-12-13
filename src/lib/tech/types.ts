/** A single-path, single-colour logo; rendered with `fill="currentColor"`. */
export interface TechIcon {
	path: string;
	viewBox: string;
	/** Official brand colour, without "#". */
	hex: string;
}

/** Region of the technology map; labels in TECH_CATEGORIES (index.ts). */
export type TechCategory = "languages" | "frontend" | "backend" | "data" | "devops" | "systems";

export interface Tech {
	/** Display name, also the accessible name of the logo. */
	label: string;
	icon: TechIcon;
	category: TechCategory;
	/** One short sentence for the technology map. */
	summary: string;
	/** Other spellings accepted when looking a technology up by name (cv.json uses names). */
	aliases?: readonly string[];
}
