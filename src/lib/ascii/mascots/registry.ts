/**
 * The mascots the site can show, and how a page, project or post asks for one.
 *
 * To add a character: write it in characters/ against types.ts, add it to MASCOTS and give it
 * identity colours in src/styles/global.css. Pages, data and the canvas pick it up by id.
 */
import { pacman } from "./characters/pacman.ts";
import { penguin } from "./characters/penguin.ts";
import type { AnyCharacter } from "./types.ts";

export const MASCOTS = { pacman, penguin } satisfies Record<string, AnyCharacter>;

export type MascotId = keyof typeof MASCOTS;

export const MASCOT_IDS = Object.keys(MASCOTS) as [MascotId, ...MascotId[]];

export const MASCOT_SIZES = ["small", "medium", "large"] as const;
export const MASCOT_DENSITIES = ["low", "medium", "high"] as const;
export const MASCOT_ACCENTS = ["purple", "pink", "green"] as const;

export type MascotSize = (typeof MASCOT_SIZES)[number];
export type MascotDensity = (typeof MASCOT_DENSITIES)[number];
export type MascotAccent = (typeof MASCOT_ACCENTS)[number];

export interface MascotConfig {
	character: MascotId;
	/** Animate when visible; false keeps the static frame. Default true. */
	animation?: boolean;
	/** Largest width: small for cards and posts, large to fill the container. */
	size?: MascotSize;
	/** Characters per line, relative to the character's full grid. */
	density?: MascotDensity;
	/** Colour of trails and particles; the character's own colours never change. */
	accent?: MascotAccent;
}

/** How data refers to a mascot: just its id, or a full configuration. */
export type MascotInput = MascotId | MascotConfig;

export type ResolvedMascot = Required<MascotConfig>;

const DEFAULTS: Omit<ResolvedMascot, "character"> = { animation: true, size: "medium", density: "high", accent: "purple" };

export const isMascotId = (value: unknown): value is MascotId => typeof value === "string" && Object.hasOwn(MASCOTS, value);

export function resolveMascot(input: MascotInput, defaults: Partial<Omit<MascotConfig, "character">> = {}): ResolvedMascot {
	const config = typeof input === "string" ? { character: input } : input;
	if (!isMascotId(config.character)) throw new Error(`Unknown mascot "${config.character}". Known: ${MASCOT_IDS.join(", ")}`);
	const defined = Object.fromEntries(Object.entries(config).filter(([, value]) => value !== undefined));
	return { ...DEFAULTS, ...defaults, ...defined } as ResolvedMascot;
}

export const getMascot = (id: MascotId): AnyCharacter => MASCOTS[id];

const DENSITY_SCALE: Record<MascotDensity, number> = { high: 1, medium: 0.8, low: 0.6 };

/** One step lower, for small or slow devices. */
export const lighterDensity = (density: MascotDensity): MascotDensity => (density === "high" ? "medium" : "low");

/** Cells for a character at a density; the aspect of the full grid is kept. */
export function gridFor(character: AnyCharacter, density: MascotDensity): { cols: number; rows: number } {
	const { cols, rows } = character.grid;
	const scaled = Math.round(cols * DENSITY_SCALE[density]);
	return { cols: scaled, rows: Math.round((scaled * rows) / cols) };
}
