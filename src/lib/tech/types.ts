/** A single-path, single-colour logo; rendered with `fill="currentColor"`. */
export interface TechIcon {
	path: string;
	viewBox: string;
	/** Official brand colour, without "#". */
	hex: string;
}

export interface Tech {
	/** Display name, also the accessible name of the logo. */
	label: string;
	icon: TechIcon;
	/** Other spellings accepted when looking a technology up by name (cv.json uses names). */
	aliases?: readonly string[];
}
