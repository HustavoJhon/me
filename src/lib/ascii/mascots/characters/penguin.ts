/**
 * A penguin, the home page mascot: an original figure built from ellipsoids.
 *
 * A round body with a pale belly; a head on a neck joint with a pale face, two eyes and a
 * beak; two flippers hinged at the shoulders; two feet and a short tail. It waddles from
 * foot to foot, turns slowly, looks around, blinks, and now and then flaps its flippers.
 * A few snowflakes fall around it. Model space: y up, the front faces -z (the camera).
 */
import { fromJoint, hitEllipsoid, localRay, missesSphere, onEllipsoid, rotation, toJoint, type Ellipsoid, type Joint } from "../geometry.ts";
import { INK, type Character, type Pose } from "../types.ts";

export const BACK_RAMP = ".,-~:;=!*#$@";
export const BELLY_RAMP = ".:-=+*%#";
export const DETAIL_RAMP = ":-=+x%#";
export const SNOW = "*+·.";

/** Indices into `penguin.materials`. */
const BACK = 0, BELLY = 1, DETAIL = 2, EYE = 3, LID = 4;

/** One step, from one foot to the other and back. */
export const WADDLE_PERIOD = 1.3;
const BLINK_EVERY = 3.7;
const BLINK_LENGTH = 0.14;
const FLAKES = 6;

// Body frame.
const BODY: Ellipsoid = { c: [0, -0.2, 0], r: [0.58, 0.78, 0.53] };
const TAIL: Ellipsoid = { c: [0, -0.84, 0.46], r: [0.17, 0.07, 0.2] };
const FOOT_L: Ellipsoid = { c: [-0.24, -0.95, -0.3], r: [0.17, 0.06, 0.24] };
const FOOT_R: Ellipsoid = { c: [0.24, -0.95, -0.3], r: [0.17, 0.06, 0.24] };
// Head frame, from the neck.
const NECK = [0, 0.34, 0] as const;
const HEAD: Ellipsoid = { c: [0, 0.26, -0.03], r: [0.45, 0.4, 0.42] };
const BEAK: Ellipsoid = { c: [0, 0.17, -0.47], r: [0.11, 0.08, 0.2] };
// Eyes: directions on the head (unit-sphere space) and a cone angle.
const EYE_N = 1 / Math.hypot(0.36, 0.33, 0.87);
const EYE_X = 0.36 * EYE_N, EYE_Y = 0.33 * EYE_N, EYE_Z = -0.87 * EYE_N;
const EYE_COS = Math.cos(0.17);
// Flipper frames, from the shoulders; each hangs down along the side.
const SHOULDER_L = [-0.5, 0.22, 0.02] as const;
const SHOULDER_R = [0.5, 0.22, 0.02] as const;
const FLIPPER_L: Ellipsoid = { c: [-0.1, -0.42, 0], r: [0.1, 0.5, 0.27] };
const FLIPPER_R: Ellipsoid = { c: [0.1, -0.42, 0], r: [0.1, 0.5, 0.27] };
// Spheres around each joint that hold its parts at any angle, to skip rays that miss them.
const HEAD_REACH = 0.75;
const FLIPPER_REACH = 0.95;

export interface PenguinPose extends Pose {
	head: Joint;
	flipperL: Joint;
	flipperR: Joint;
	/** Feet raised off the ground, model units. */
	liftL: number;
	liftR: number;
	blink: boolean;
	/** Flipper angle away from the body, radians. */
	flap: number;
}

export function poseAt(t: number): PenguinPose {
	const w = (2 * Math.PI * t) / WADDLE_PERIOD;
	const step = Math.sin(w);
	// Now and then an excited flap: a short burst of fast beats.
	const burst = Math.pow(Math.max(0, Math.sin(t * 0.83 - 1)), 14);
	const flap = 0.16 + 0.05 * Math.sin(2 * w) + burst * (0.55 + 0.35 * Math.sin(t * 19));
	return {
		yaw: 0.42 * Math.sin(t * 0.27) + 0.12 * Math.sin(t * 0.71),
		pitch: 0.06 + 0.05 * Math.sin(t * 0.37),
		roll: 0.1 * step,
		x: 0.05 * Math.sin(t * 0.5),
		y: 0.03 * Math.abs(step) - 0.02,
		head: { pivot: NECK, r: rotation(0.38 * Math.sin(t * 0.53 + 0.8), 0.08 * Math.sin(t * 0.9) - 0.04, -0.05 * step) },
		flipperL: { pivot: SHOULDER_L, r: rotation(0, 0, -(flap + 0.04 * step)) },
		flipperR: { pivot: SHOULDER_R, r: rotation(0, 0, flap - 0.04 * step) },
		liftL: 0.07 * Math.max(0, step),
		liftR: 0.07 * Math.max(0, -step),
		blink: t % BLINK_EVERY < BLINK_LENGTH,
		flap,
	};
}

const hash = (n: number) => {
	const x = Math.sin(n * 12.9898) * 43758.5453;
	return x - Math.floor(x);
};

// Scratch space for the tracer; one ray at a time.
const ray = localRay();
const at = { ux: 0, uy: 0, uz: 0, nx: 0, ny: 0, nz: 0 };
const PART = { none: 0, body: 1, tail: 2, footL: 3, footR: 4, head: 5, beak: 6, flipperL: 7, flipperR: 8 } as const;

export const penguin: Character<PenguinPose> = {
	id: "penguin",
	name: "pingüino",
	file: "penguin.ts",
	label: "Pingüino tridimensional dibujado con caracteres ASCII, balanceándose y moviendo las aletas",
	grid: { cols: 44, rows: 22 },
	/** Turned a little to its left, flippers slightly open, eyes open. */
	staticTime: 2.2,
	camera: 4.6,
	fit: { height: 0.45, width: 0.5 },
	anchor: 0,
	light: [-0.45, 0.55, -0.75],
	lighting: { ambient: 0.2, specular: 0.35 },
	bound: 1.25,
	materials: [
		{ ink: INK.body, ramp: BACK_RAMP },
		{ ink: INK.alt, ramp: BELLY_RAMP },
		{ ink: INK.detail, ramp: DETAIL_RAMP },
		{ ink: INK.eye, ramp: "@" },
		{ ink: INK.alt, ramp: "-" },
	],
	pose: poseAt,

	trace(pose, ox, oy, oz, dx, dy, dz, hit) {
		let best = Infinity;
		let part: number = PART.none;
		let t: number;

		if ((t = hitEllipsoid(BODY, ox, oy, oz, dx, dy, dz)) < best) (best = t), (part = PART.body);
		if ((t = hitEllipsoid(TAIL, ox, oy, oz, dx, dy, dz)) < best) (best = t), (part = PART.tail);
		if ((t = hitEllipsoid(FOOT_L, ox, oy - pose.liftL, oz, dx, dy, dz)) < best) (best = t), (part = PART.footL);
		if ((t = hitEllipsoid(FOOT_R, ox, oy - pose.liftR, oz, dx, dy, dz)) < best) (best = t), (part = PART.footR);
		const { head, flipperL, flipperR } = pose;
		if (!missesSphere(NECK, HEAD_REACH, ox, oy, oz, dx, dy, dz)) {
			toJoint(head, ox, oy, oz, dx, dy, dz, ray);
			if ((t = hitEllipsoid(HEAD, ray.ox, ray.oy, ray.oz, ray.dx, ray.dy, ray.dz)) < best) (best = t), (part = PART.head);
			if ((t = hitEllipsoid(BEAK, ray.ox, ray.oy, ray.oz, ray.dx, ray.dy, ray.dz)) < best) (best = t), (part = PART.beak);
		}
		if (!missesSphere(SHOULDER_L, FLIPPER_REACH, ox, oy, oz, dx, dy, dz)) {
			toJoint(flipperL, ox, oy, oz, dx, dy, dz, ray);
			if ((t = hitEllipsoid(FLIPPER_L, ray.ox, ray.oy, ray.oz, ray.dx, ray.dy, ray.dz)) < best) (best = t), (part = PART.flipperL);
		}
		if (!missesSphere(SHOULDER_R, FLIPPER_REACH, ox, oy, oz, dx, dy, dz)) {
			toJoint(flipperR, ox, oy, oz, dx, dy, dz, ray);
			if ((t = hitEllipsoid(FLIPPER_R, ray.ox, ray.oy, ray.oz, ray.dx, ray.dy, ray.dz)) < best) (best = t), (part = PART.flipperR);
		}
		if (part === PART.none) return false;

		hit.t = best;
		const x = ox + dx * best, y = oy + dy * best, z = oz + dz * best;
		switch (part) {
			case PART.body: {
				onEllipsoid(BODY, x, y, z, at);
				// Pale belly over the front, from below the collar to the feet.
				const belly = at.uz < -0.05 && (at.ux / 0.66) ** 2 + ((at.uy + 0.25) / 0.78) ** 2 < 1;
				hit.material = belly ? BELLY : BACK;
				break;
			}
			case PART.tail:
				onEllipsoid(TAIL, x, y, z, at);
				hit.material = BACK;
				break;
			case PART.footL:
			case PART.footR:
				onEllipsoid(part === PART.footL ? FOOT_L : FOOT_R, x, y - (part === PART.footL ? pose.liftL : pose.liftR), z, at);
				hit.material = DETAIL;
				break;
			case PART.head:
			case PART.beak: {
				toJoint(head, x, y, z, 0, 0, 0, ray);
				onEllipsoid(part === PART.head ? HEAD : BEAK, ray.ox, ray.oy, ray.oz, at);
				if (part === PART.beak) hit.material = DETAIL;
				else {
					const eye = Math.abs(at.ux) * EYE_X + at.uy * EYE_Y + at.uz * EYE_Z > EYE_COS;
					// Pale face between a dark cap and a dark chin; the eyes sit inside it.
					const face = at.uz < -0.1 && (at.ux / 0.75) ** 2 + ((at.uy + 0.1) / 0.6) ** 2 < 1;
					hit.material = eye ? (pose.blink ? LID : EYE) : face ? BELLY : BACK;
				}
				fromJoint(head, at.nx, at.ny, at.nz, hit);
				return true;
			}
			default: {
				const joint = part === PART.flipperL ? flipperL : flipperR;
				toJoint(joint, x, y, z, 0, 0, 0, ray);
				onEllipsoid(part === PART.flipperL ? FLIPPER_L : FLIPPER_R, ray.ox, ray.oy, ray.oz, at);
				hit.material = BACK;
				fromJoint(joint, at.nx, at.ny, at.nz, hit);
				return true;
			}
		}
		hit.nx = at.nx;
		hit.ny = at.ny;
		hit.nz = at.nz;
		return true;
	},

	particles(t, _pose, plot) {
		// A few snowflakes falling around the penguin, in world space so they do not turn with it.
		for (let n = 0; n < FLAKES; n++) {
			const speed = 0.22 + 0.12 * hash(n + 0.7);
			const fall = (t * speed + hash(n)) % 1;
			const x = (hash(n + 0.3) - 0.5) * 2.8 + 0.08 * Math.sin(t * 1.3 + n);
			const z = (hash(n + 0.9) - 0.5) * 1.8;
			const y = 1.25 - 2.4 * fall;
			const glyph = SNOW[Math.min(SNOW.length - 1, Math.floor(hash(n + 0.1) * SNOW.length))];
			plot(x, y, z, INK.trail, 1 - 0.6 * fall, glyph, glyph === "*" ? "+" : "·", true);
		}
	},
};
