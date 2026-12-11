/**
 * Pac-Man as a 3D solid rendered into character cells.
 *
 * The body is a unit sphere minus a wedge (the mouth) hinged on a horizontal axis; the wedge
 * opens and closes. Each cell casts one ray from a perspective camera: it hits the sphere,
 * or, inside the wedge, one of the two jaw planes. The surface normal is lit (diffuse,
 * specular, depth fog) and the light level picks a character from a ramp. Pellets stream
 * into the mouth in step with the bite, and a trail of particles is left behind.
 *
 * Everything is a pure function of time: the same `t` gives the same frame, so the build
 * renders the static fallback with the exact code the canvas animates. No DOM here.
 */

export const BODY_RAMP = ".,-~:;=!*#$@";
export const MOUTH_RAMP = ":-=+x#";
export const TRAIL_RAMP = "*+:·.";

/** What a cell shows; drives its colour. */
export const KIND = { empty: 0, body: 1, mouth: 2, eye: 3, pellet: 4, trail: 5 } as const;

/** One bite: open and closed again. A pellet reaches the mouth on every closing. */
export const CHOMP_PERIOD = 0.42;
export const PELLET_SPACING = 0.62;
const SPEED = PELLET_SPACING / CHOMP_PERIOD;
const PELLETS = 5;
const TRAIL_EVERY = 0.05;
const TRAIL_LIFE = 0.9;
const CAMERA = 4.6;
const SIDES = [1, -1] as const;

export interface FrameBuffer {
	cols: number;
	rows: number;
	chars: string[];
	kinds: Uint8Array;
	/** Light or life of the cell, 0..1. */
	shade: Float32Array;
	/** Distance from the camera to the surface, for occlusion. */
	depth: Float32Array;
}

export const createBuffer = (cols: number, rows: number): FrameBuffer => ({
	cols,
	rows,
	chars: new Array<string>(cols * rows).fill(" "),
	kinds: new Uint8Array(cols * rows),
	shade: new Float32Array(cols * rows),
	depth: new Float32Array(cols * rows),
});

export interface Pose {
	yaw: number;
	pitch: number;
	roll: number;
	/** Half-angle of the mouth, radians. */
	jaw: number;
	x: number;
	y: number;
}

/** Slow turns on three axes; the mouth always faces the viewer's side. */
export function poseAt(t: number): Pose {
	const bite = Math.abs(Math.sin((Math.PI * t) / CHOMP_PERIOD));
	return {
		yaw: 0.1 + 0.32 * Math.sin(t * 0.29),
		pitch: 0.14 * Math.sin(t * 0.23 + 1.1),
		roll: 0.12 * Math.sin(t * 0.37),
		jaw: 0.03 + 0.67 * bite,
		x: 0.12 * Math.sin(t * 0.5),
		y: 0.04 * bite,
	};
}

const hash = (n: number) => {
	const x = Math.sin(n * 12.9898) * 43758.5453;
	return x - Math.floor(x);
};

export interface RenderOptions {
	/** Cell height divided by cell width (2 for a 0.6em-wide font at line-height 1.2). */
	cellAspect?: number;
	/** Horizontal position of the body, as a fraction of the half width (negative: left). */
	anchor?: number;
}

export function renderFrame(buf: FrameBuffer, t: number, { cellAspect = 2, anchor = -0.26 }: RenderOptions = {}): FrameBuffer {
	const { cols, rows, chars, kinds, shade, depth } = buf;
	chars.fill(" ");
	kinds.fill(0);
	shade.fill(0);
	depth.fill(Infinity);

	const pose = poseAt(t);

	// Screen scale: the body's radius, in cell widths, fits both the height and the width.
	const radius = Math.min(0.38 * rows * cellAspect, 0.31 * cols);
	const s = 1 / (Math.sqrt(CAMERA * CAMERA - 1) * radius);
	const halfWidth = (cols / 2) * s * CAMERA;
	const centerX = anchor * halfWidth + pose.x;
	const centerY = pose.y;

	// Rotation R = Ry(yaw) · Rx(pitch) · Rz(roll), row-major. The yaw is measured from the
	// line of sight, so an off-centre body is still seen in profile at yaw 0.
	const yaw = pose.yaw + Math.atan2(centerX, CAMERA);
	const cy = Math.cos(yaw), sy = Math.sin(yaw);
	const cx = Math.cos(pose.pitch), sx = Math.sin(pose.pitch);
	const cz = Math.cos(pose.roll), sz = Math.sin(pose.roll);
	const r00 = cy * cz + sy * sx * sz, r01 = -cy * sz + sy * sx * cz, r02 = sy * cx;
	const r10 = cx * sz, r11 = cx * cz, r12 = -sx;
	const r20 = -sy * cz + cy * sx * sz, r21 = sy * sz + cy * sx * cz, r22 = cy * cx;

	// Camera at (0, 0, -CAMERA) in world space; its position in model space.
	const wx = -centerX, wy = -centerY, wz = -CAMERA;
	const ox = r00 * wx + r10 * wy + r20 * wz;
	const oy = r01 * wx + r11 * wy + r21 * wz;
	const oz = r02 * wx + r12 * wy + r22 * wz;
	const oo = ox * ox + oy * oy + oz * oz - 1;

	const sinA = Math.sin(pose.jaw), cosA = Math.cos(pose.jaw), tanA = Math.tan(pose.jaw);
	// Light from the upper left, in front; eyes above the mouth on both sides.
	const lx = -0.5, ly = 0.68, lz = -0.54;
	const eye = 1 / Math.hypot(0.3, 0.62, 0.72);
	const ex = 0.3 * eye, ey = 0.62 * eye, ez = 0.72 * eye;
	const eyeCos = Math.cos(0.15);

	for (let j = 0; j < rows; j++) {
		const py = -(j + 0.5 - rows / 2) * cellAspect * s;
		for (let i = 0; i < cols; i++) {
			const px = (i + 0.5 - cols / 2) * s;
			const inv = 1 / Math.sqrt(px * px + py * py + 1);
			const dwx = px * inv, dwy = py * inv, dwz = inv;
			// Ray direction in model space (Rᵀ · d).
			const dx = r00 * dwx + r10 * dwy + r20 * dwz;
			const dy = r01 * dwx + r11 * dwy + r21 * dwz;
			const dz = r02 * dwx + r12 * dwy + r22 * dwz;

			const b = ox * dx + oy * dy + oz * dz;
			const disc = b * b - oo;
			if (disc < 0) continue;
			const root = Math.sqrt(disc);
			const t1 = -b - root, t2 = -b + root;
			let hx = ox + dx * t1, hy = oy + dy * t1, hz = oz + dz * t1;
			let nx: number, ny: number, nz: number, hit: number, kind: number;

			if (!(hx > 0 && Math.abs(hy) < hx * tanA)) {
				hit = t1;
				nx = hx;
				ny = hy;
				nz = hz;
				kind = hx * ex + hy * ey + Math.abs(hz) * ez > eyeCos ? KIND.eye : KIND.body;
			} else {
				// Inside the mouth: the nearest jaw plane within the sphere.
				hit = Infinity;
				nx = ny = nz = 0;
				for (const sign of SIDES) {
					// Plane through the hinge (z axis) at angle ±jaw.
					const pnx = -sign * sinA, pny = cosA;
					const den = pnx * dx + pny * dy;
					if (Math.abs(den) < 1e-6) continue;
					const tp = -(pnx * ox + pny * oy) / den;
					if (tp <= t1 || tp >= t2 || tp >= hit) continue;
					const qx = ox + dx * tp, qy = oy + dy * tp;
					if (qx * cosA + sign * qy * sinA < 0) continue;
					hit = tp;
					const flip = pnx * dx + pny * dy > 0 ? -1 : 1;
					nx = pnx * flip;
					ny = pny * flip;
					nz = 0;
				}
				if (hit === Infinity) continue;
				hx = ox + dx * hit;
				hy = oy + dy * hit;
				hz = oz + dz * hit;
				kind = KIND.mouth;
			}

			// Normal back to world space, then light it.
			const len = 1 / Math.hypot(nx, ny, nz);
			const mx = (r00 * nx + r01 * ny + r02 * nz) * len;
			const my = (r10 * nx + r11 * ny + r12 * nz) * len;
			const mz = (r20 * nx + r21 * ny + r22 * nz) * len;
			const diffuse = Math.max(0, mx * lx + my * ly + mz * lz) / Math.hypot(lx, ly, lz);
			// Half vector between the light and the viewer (-ray).
			let hvx = lx - dwx, hvy = ly - dwy, hvz = lz - dwz;
			const hl = 1 / Math.hypot(hvx, hvy, hvz);
			hvx *= hl;
			hvy *= hl;
			hvz *= hl;
			const spec = Math.pow(Math.max(0, mx * hvx + my * hvy + mz * hvz), 22);
			const fog = 1 - 0.3 * Math.min(1, Math.max(0, (hit - (CAMERA - 1.2)) / 2));
			const light = Math.min(1, (0.14 + 0.76 * diffuse + 0.5 * spec) * fog);

			const k = j * cols + i;
			kinds[k] = kind;
			shade[k] = light;
			depth[k] = hit;
			if (kind === KIND.eye) chars[k] = " ";
			else if (kind === KIND.mouth) chars[k] = MOUTH_RAMP[Math.min(MOUTH_RAMP.length - 1, Math.round(light * (MOUTH_RAMP.length - 1)))];
			else chars[k] = BODY_RAMP[Math.min(BODY_RAMP.length - 1, Math.round(light * (BODY_RAMP.length - 1)))];
		}
	}

	// Particles live in model space: transform, project, test against the surface depth.
	const plot = (mx: number, my: number, mz: number, kind: number, life: number, near: string, far: string) => {
		const X = r00 * mx + r01 * my + r02 * mz + centerX;
		const Y = r10 * mx + r11 * my + r12 * mz + centerY;
		const Z = r20 * mx + r21 * my + r22 * mz + CAMERA;
		if (Z < 0.5) return;
		const i = Math.floor(X / (Z * s) + cols / 2);
		const j = Math.floor(rows / 2 - Y / (Z * s * cellAspect));
		if (i < 0 || j < 0 || i >= cols || j >= rows) return;
		const k = j * cols + i;
		const dist = Math.hypot(X, Y, Z);
		if (dist >= depth[k]) return;
		depth[k] = dist;
		kinds[k] = kind;
		shade[k] = life;
		chars[k] = dist < CAMERA - 0.2 ? near : far;
	};

	// Pellets on the mouth axis, eaten at the centre when the jaw closes.
	const lane = PELLETS * PELLET_SPACING;
	for (let p = 0; p < PELLETS; p++) {
		const along = 0.4 + ((((p * PELLET_SPACING - SPEED * t) % lane) + lane) % lane);
		plot(along, 0, 0, KIND.pellet, 1, p === 2 ? "O" : "o", "·");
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
		plot(mx, my * (1 + age), mz * (1 + age), KIND.trail, life, glyph, glyph);
	}

	return buf;
}

/** A frame as lines of text. */
export const frameToLines = ({ cols, rows, chars }: FrameBuffer): string[] =>
	Array.from({ length: rows }, (_, j) => chars.slice(j * cols, (j + 1) * cols).join(""));

/** Moment of the static frame: mouth wide open, turned toward the viewer. */
export const STATIC_TIME = CHOMP_PERIOD * 3.5;

/** Light levels used to colour body cells (canvas and static markup alike). */
export const SHADE_LEVELS = 5;

export const shadeLevel = (shade: number): number => Math.min(SHADE_LEVELS - 1, Math.floor(shade * SHADE_LEVELS));

export interface Run {
	text: string;
	kind: number;
	level: number;
}

/** Each line of a frame as runs of cells with the same kind and light level. */
export function frameToRuns({ cols, rows, chars, kinds, shade }: FrameBuffer): Run[][] {
	const lines: Run[][] = [];
	for (let j = 0; j < rows; j++) {
		const runs: Run[] = [];
		for (let i = 0; i < cols; i++) {
			const k = j * cols + i;
			const kind = chars[k] === " " ? KIND.empty : kinds[k];
			const level = kind === KIND.empty ? 0 : shadeLevel(shade[k]);
			const prev = runs.at(-1);
			if (prev && prev.kind === kind && prev.level === level) prev.text += chars[k];
			else runs.push({ text: chars[k], kind, level });
		}
		lines.push(runs);
	}
	return lines;
}
