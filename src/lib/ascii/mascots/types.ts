/**
 * Contract between the ASCII mascot engine (engine.ts) and the characters it draws.
 *
 * A character is data plus three pure functions: its pose at a time, a ray tracer for its
 * shape in model space, and optional particles. The engine owns the camera, rotation,
 * lighting, character ramps and the frame buffer, so a new character never touches them.
 */

/**
 * Colour role of a cell. Characters pick roles; each page maps them to colours (CSS custom
 * properties per character in src/styles/global.css), so identity and accent stay separate.
 */
export const INK = {
	empty: 0,
	/** Main surface, coloured from shadow to light. */
	body: 1,
	/** Small distinctive parts: a mouth, a beak, feet. */
	detail: 2,
	eye: 3,
	/** Objects the character interacts with, such as pellets. */
	particle: 4,
	/** Effects that take the page accent: trails, sparks, snow. */
	trail: 5,
	/** Second surface, coloured from shadow to light: a belly, a face. */
	alt: 6,
} as const;

export type Ink = (typeof INK)[keyof typeof INK];

/** Surface finish: which colour role and which characters, from dark to light. */
export interface Material {
	ink: Ink;
	ramp: string;
}

/** Placement of the model, recomputed every frame. Characters add their own fields. */
export interface Pose {
	/** Rotation in radians; yaw is measured from the line of sight. */
	yaw: number;
	pitch: number;
	roll: number;
	/** Offset in model units, from the anchor. */
	x: number;
	y: number;
}

/** Nearest surface along a ray, written by `Character.trace`. */
export interface Hit {
	/** Distance along the (unit) ray. */
	t: number;
	/** Surface normal in model space; any length. */
	nx: number;
	ny: number;
	nz: number;
	/** Index into `Character.materials`. */
	material: number;
}

/**
 * Draws a particle at a point, hidden behind the surface. Points are in model space, so they
 * turn with the character, or in world space (centred on the character) when `world` is set.
 */
export type Plot = (x: number, y: number, z: number, ink: Ink, life: number, near: string, far: string, world?: boolean) => void;

export interface Lighting {
	ambient: number;
	diffuse: number;
	specular: number;
	shininess: number;
	/** Share of light lost from the nearest to the farthest surface. */
	fog: number;
}

export interface Character<P extends Pose = Pose> {
	id: string;
	/** Name for people, in Spanish like the site, e.g. "pingüino". */
	name: string;
	/** Name shown in the controls, e.g. "pacman.ts". */
	file: string;
	/** Accessible description of the animated figure, in Spanish like the site. */
	label: string;
	/** Cells at full density; the canvas keeps this aspect at lower densities. */
	grid: { cols: number; rows: number };
	/** Moment rendered as the static frame (build and reduced motion). */
	staticTime: number;
	/** Distance from the camera to the model origin, in model units. */
	camera: number;
	/** Model radius (1 unit) as a share of the frame height (in cell widths) and of the width. */
	fit: { height: number; width: number };
	/** Horizontal position of the model as a share of the half width; negative is left. */
	anchor: number;
	/** Direction the light comes from, in world space (any length). */
	light: readonly [number, number, number];
	lighting?: Partial<Lighting>;
	/** Radius of a sphere around the origin that holds the whole model, to skip empty rays. */
	bound?: number;
	materials: readonly Material[];
	pose(t: number): P;
	/** Nearest hit of the ray o + d·t (model space, d of unit length); false if it misses. */
	trace(pose: P, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, hit: Hit): boolean;
	particles?(t: number, pose: P, plot: Plot): void;
}

/** A character of any pose type, as stored in the registry. */
export type AnyCharacter = Character<any>;
