/**
 * Pac-Man as a 3D solid, the site's original logo.
 *
 * The body is a unit sphere minus a wedge (the mouth) hinged on a horizontal axis; the wedge
 * opens and closes. A ray hits the sphere or, inside the wedge, one of the two jaw planes.
 * Two eyes sit above the mouth. Pellets stream into the mouth in step with the bite, and a
 * trail of particles is left behind.
 */
import { INK, type Character, type Pose } from "../types.ts";

export const BODY_RAMP = ".,-~:;=!*#$@";
export const MOUTH_RAMP = ":-=+x#";
export const TRAIL_RAMP = "*+:·.";

/** Indices into `pacman.materials`. */
const BODY = 0, MOUTH = 1, EYE = 2;

/** One bite: open and closed again. A pellet reaches the mouth on every closing. */
export const CHOMP_PERIOD = 0.42;
export const PELLET_SPACING = 0.62;
const SPEED = PELLET_SPACING / CHOMP_PERIOD;
const PELLETS = 5;
const TRAIL_EVERY = 0.05;
const TRAIL_LIFE = 0.9;
const SIDES = [1, -1] as const;

// Eyes: above the mouth on both sides, as a direction from the centre and a cone angle.
const EYE_NORM = 1 / Math.hypot(0.3, 0.62, 0.72);
const EX = 0.3 * EYE_NORM, EY = 0.62 * EYE_NORM, EZ = 0.72 * EYE_NORM;
const EYE_COS = Math.cos(0.15);

export interface PacmanPose extends Pose {
	/** Half-angle of the mouth, radians. */
	jaw: number;
	sinA: number;
	cosA: number;
	tanA: number;
}

/** Slow turns on three axes; the mouth always faces the viewer's side. */
export function poseAt(t: number): PacmanPose {
	const bite = Math.abs(Math.sin((Math.PI * t) / CHOMP_PERIOD));
	const jaw = 0.03 + 0.67 * bite;
	return {
		yaw: 0.1 + 0.32 * Math.sin(t * 0.29),
		pitch: 0.14 * Math.sin(t * 0.23 + 1.1),
		roll: 0.12 * Math.sin(t * 0.37),
		jaw,
		sinA: Math.sin(jaw),
		cosA: Math.cos(jaw),
		tanA: Math.tan(jaw),
		x: 0.12 * Math.sin(t * 0.5),
		y: 0.04 * bite,
	};
}

const hash = (n: number) => {
	const x = Math.sin(n * 12.9898) * 43758.5453;
	return x - Math.floor(x);
};

export const pacman: Character<PacmanPose> = {
	id: "pacman",
	name: "Pac-Man",
	file: "pacman.ts",
	label: "Pac-Man tridimensional dibujado con caracteres ASCII, girando y comiendo puntos",
	grid: { cols: 56, rows: 24 },
	/** Mouth wide open, turned toward the viewer. */
	staticTime: CHOMP_PERIOD * 3.5,
	camera: 4.6,
	fit: { height: 0.38, width: 0.31 },
	// Left of centre, leaving room for the pellets in front of the mouth.
	anchor: -0.26,
	// From the upper left, in front.
	light: [-0.5, 0.68, -0.54],
	materials: [
		{ ink: INK.body, ramp: BODY_RAMP },
		{ ink: INK.detail, ramp: MOUTH_RAMP },
		{ ink: INK.eye, ramp: " " },
	],
	pose: poseAt,

	trace({ sinA, cosA, tanA }, ox, oy, oz, dx, dy, dz, hit) {
		const b = ox * dx + oy * dy + oz * dz;
		const disc = b * b - (ox * ox + oy * oy + oz * oz - 1);
		if (disc < 0) return false;
		const root = Math.sqrt(disc);
		const t1 = -b - root, t2 = -b + root;
		const hx = ox + dx * t1, hy = oy + dy * t1, hz = oz + dz * t1;

		if (!(hx > 0 && Math.abs(hy) < hx * tanA)) {
			hit.t = t1;
			hit.nx = hx;
			hit.ny = hy;
			hit.nz = hz;
			hit.material = hx * EX + hy * EY + Math.abs(hz) * EZ > EYE_COS ? EYE : BODY;
			return true;
		}

		// Inside the mouth: the nearest jaw plane within the sphere.
		let best = Infinity;
		for (const sign of SIDES) {
			// Plane through the hinge (z axis) at angle ±jaw.
			const pnx = -sign * sinA, pny = cosA;
			const den = pnx * dx + pny * dy;
			if (Math.abs(den) < 1e-6) continue;
			const tp = -(pnx * ox + pny * oy) / den;
			if (tp <= t1 || tp >= t2 || tp >= best) continue;
			const qx = ox + dx * tp, qy = oy + dy * tp;
			if (qx * cosA + sign * qy * sinA < 0) continue;
			best = tp;
			const flip = pnx * dx + pny * dy > 0 ? -1 : 1;
			hit.nx = pnx * flip;
			hit.ny = pny * flip;
			hit.nz = 0;
		}
		if (best === Infinity) return false;
		hit.t = best;
		hit.material = MOUTH;
		return true;
	},

	particles(t, _pose, plot) {
		// Pellets on the mouth axis, eaten at the centre when the jaw closes.
		const lane = PELLETS * PELLET_SPACING;
		for (let p = 0; p < PELLETS; p++) {
			const along = 0.4 + ((((p * PELLET_SPACING - SPEED * t) % lane) + lane) % lane);
			plot(along, 0, 0, INK.particle, 1, p === 2 ? "O" : "o", "·");
		}

		// Trail behind the body, drifting back as if it were moving forward.
		const last = Math.floor(t / TRAIL_EVERY);
		for (let n = last; n > last - TRAIL_LIFE / TRAIL_EVERY; n--) {
			const age = t - n * TRAIL_EVERY;
			if (age < 0 || age >= TRAIL_LIFE) continue;
			const a = hash(n) * Math.PI * 2;
			const r = 0.2 + 0.55 * hash(n + 0.5);
			const my = Math.sin(a) * r, mz = Math.cos(a) * r;
			const mx = -Math.sqrt(Math.max(0, 1 - my * my - mz * mz)) - 0.12 - SPEED * 0.6 * age;
			const life = 1 - age / TRAIL_LIFE;
			const glyph = TRAIL_RAMP[Math.min(TRAIL_RAMP.length - 1, Math.floor((age / TRAIL_LIFE) * TRAIL_RAMP.length))];
			plot(mx, my * (1 + age), mz * (1 + age), INK.trail, life, glyph, glyph);
		}
	},
};
