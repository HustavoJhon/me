/**
 * The ASCII mascot engine: draws any character (types.ts) into a grid of character cells.
 *
 * Each cell casts one ray from a perspective camera. The character's tracer returns the
 * nearest surface and its material; the engine lights the normal (diffuse, specular, depth
 * fog) and the light level picks a character from the material's ramp. Particles are
 * projected afterwards and hidden behind the surface.
 *
 * Everything is a pure function of time: the same `t` gives the same frame, so the build
 * renders the static fallback with the exact code the canvas animates. No DOM here.
 */
import { INK, type AnyCharacter, type Hit, type Ink, type Lighting, type Plot } from "./types.ts";

export interface FrameBuffer {
	cols: number;
	rows: number;
	chars: string[];
	/** Colour role of each cell (INK). */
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

export const DEFAULT_LIGHTING: Lighting = { ambient: 0.14, diffuse: 0.76, specular: 0.5, shininess: 22, fog: 0.3 };

export interface RenderOptions {
	/** Cell height divided by cell width (2 for a 0.6em-wide font at line-height 1.2). */
	cellAspect?: number;
	/** Overrides the character's horizontal anchor. */
	anchor?: number;
}

const hit: Hit = { t: 0, nx: 0, ny: 0, nz: 0, material: 0 };

/** Characters of a ramp for a light level 0..1. */
export const rampChar = (ramp: string, light: number): string => ramp[Math.min(ramp.length - 1, Math.round(light * (ramp.length - 1)))];

export function renderMascot(buf: FrameBuffer, character: AnyCharacter, t: number, { cellAspect = 2, anchor = character.anchor }: RenderOptions = {}): FrameBuffer {
	const { cols, rows, chars, kinds, shade, depth } = buf;
	chars.fill(" ");
	kinds.fill(INK.empty);
	shade.fill(0);
	depth.fill(Infinity);

	const { camera: C, materials, light } = character;
	const lx = light[0], ly = light[1], lz = light[2];
	const { ambient, diffuse: kd, specular: ks, shininess, fog: fogAmount } = { ...DEFAULT_LIGHTING, ...character.lighting };
	const pose = character.pose(t);

	// Screen scale: the model's radius, in cell widths, fits both the height and the width.
	const radius = Math.min(character.fit.height * rows * cellAspect, character.fit.width * cols);
	const s = 1 / (Math.sqrt(C * C - 1) * radius);
	const halfWidth = (cols / 2) * s * C;
	const centerX = anchor * halfWidth + pose.x;
	const centerY = pose.y;

	// Rotation R = Ry(yaw) · Rx(pitch) · Rz(roll), row-major. The yaw is measured from the
	// line of sight, so an off-centre model is seen from the same side as a centred one.
	const yaw = pose.yaw + Math.atan2(centerX, C);
	const cy = Math.cos(yaw), sy = Math.sin(yaw);
	const cx = Math.cos(pose.pitch), sx = Math.sin(pose.pitch);
	const cz = Math.cos(pose.roll), sz = Math.sin(pose.roll);
	const r00 = cy * cz + sy * sx * sz, r01 = -cy * sz + sy * sx * cz, r02 = sy * cx;
	const r10 = cx * sz, r11 = cx * cz, r12 = -sx;
	const r20 = -sy * cz + cy * sx * sz, r21 = sy * sz + cy * sx * cz, r22 = cy * cx;

	// Camera at (0, 0, -C) in world space; its position in model space.
	const wx = -centerX, wy = -centerY, wz = -C;
	const ox = r00 * wx + r10 * wy + r20 * wz;
	const oy = r01 * wx + r11 * wy + r21 * wz;
	const oz = r02 * wx + r12 * wy + r22 * wz;
	// Rays that miss the bounding sphere skip the tracer.
	const bound = character.bound;
	const boundC = bound === undefined ? 0 : ox * ox + oy * oy + oz * oz - bound * bound;
	const lightLen = Math.hypot(lx, ly, lz);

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

			if (bound !== undefined) {
				const b = ox * dx + oy * dy + oz * dz;
				if (b * b - boundC < 0) continue;
			}
			if (!character.trace(pose, ox, oy, oz, dx, dy, dz, hit)) continue;
			const { nx, ny, nz } = hit;

			// Normal back to world space, then light it.
			const len = 1 / Math.hypot(nx, ny, nz);
			const mx = (r00 * nx + r01 * ny + r02 * nz) * len;
			const my = (r10 * nx + r11 * ny + r12 * nz) * len;
			const mz = (r20 * nx + r21 * ny + r22 * nz) * len;
			const diffuse = Math.max(0, mx * lx + my * ly + mz * lz) / lightLen;
			// Half vector between the light and the viewer (-ray).
			let hvx = lx - dwx, hvy = ly - dwy, hvz = lz - dwz;
			const hl = 1 / Math.hypot(hvx, hvy, hvz);
			hvx *= hl;
			hvy *= hl;
			hvz *= hl;
			const spec = Math.pow(Math.max(0, mx * hvx + my * hvy + mz * hvz), shininess);
			const fog = 1 - fogAmount * Math.min(1, Math.max(0, (hit.t - (C - 1.2)) / 2));
			const light = Math.min(1, (ambient + kd * diffuse + ks * spec) * fog);

			const material = materials[hit.material];
			const k = j * cols + i;
			kinds[k] = material.ink;
			shade[k] = light;
			depth[k] = hit.t;
			chars[k] = rampChar(material.ramp, light);
		}
	}

	// Particles: transform, project, test against the surface depth.
	const plot: Plot = (px, py, pz, ink, life, near, far, world = false) => {
		const X = (world ? px : r00 * px + r01 * py + r02 * pz) + centerX;
		const Y = (world ? py : r10 * px + r11 * py + r12 * pz) + centerY;
		const Z = (world ? pz : r20 * px + r21 * py + r22 * pz) + C;
		if (Z < 0.5) return;
		const i = Math.floor(X / (Z * s) + cols / 2);
		const j = Math.floor(rows / 2 - Y / (Z * s * cellAspect));
		if (i < 0 || j < 0 || i >= cols || j >= rows) return;
		const k = j * cols + i;
		const dist = Math.hypot(X, Y, Z);
		if (dist >= depth[k]) return;
		depth[k] = dist;
		kinds[k] = ink;
		shade[k] = life;
		chars[k] = dist < C - 0.2 ? near : far;
	};
	character.particles?.(t, pose, plot);

	return buf;
}

/** A frame as lines of text. */
export const frameToLines = ({ cols, rows, chars }: FrameBuffer): string[] =>
	Array.from({ length: rows }, (_, j) => chars.slice(j * cols, (j + 1) * cols).join(""));

/** Light levels used to colour cells (canvas and static markup alike). */
export const SHADE_LEVELS = 5;

export const shadeLevel = (shade: number): number => Math.min(SHADE_LEVELS - 1, Math.floor(shade * SHADE_LEVELS));

export interface Run {
	text: string;
	kind: Ink;
	level: number;
}

/** Each line of a frame as runs of cells with the same colour role and light level. */
export function frameToRuns({ cols, rows, chars, kinds, shade }: FrameBuffer): Run[][] {
	const lines: Run[][] = [];
	for (let j = 0; j < rows; j++) {
		const runs: Run[] = [];
		for (let i = 0; i < cols; i++) {
			const k = j * cols + i;
			const kind = (chars[k] === " " ? INK.empty : kinds[k]) as Ink;
			const level = kind === INK.empty ? 0 : shadeLevel(shade[k]);
			const prev = runs.at(-1);
			if (prev && prev.kind === kind && prev.level === level) prev.text += chars[k];
			else runs.push({ text: chars[k], kind, level });
		}
		lines.push(runs);
	}
	return lines;
}
