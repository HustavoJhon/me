/**
 * Validation of a mascot given in content front matter, e.g. `mascot: pacman` or
 *
 *   mascot:
 *     character: penguin
 *     accent: pink
 */
import { z } from "astro/zod";
import { MASCOT_ACCENTS, MASCOT_DENSITIES, MASCOT_IDS, MASCOT_SIZES } from "./registry.ts";

const character = z.enum(MASCOT_IDS);

export const mascotSchema = z.union([
	character,
	z
		.object({
			character,
			animation: z.boolean().optional(),
			size: z.enum(MASCOT_SIZES).optional(),
			density: z.enum(MASCOT_DENSITIES).optional(),
			accent: z.enum(MASCOT_ACCENTS).optional(),
		})
		.strict(),
]);
