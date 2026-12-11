/**
 * Ray tests for building characters out of simple solids. Rays are o + d·t in model space;
 * every function is allocation-free so a tracer can call it for each cell of each frame.
 * Tuples are read by index: destructuring them would run the iterator on every call.
 */

/** Rotation R = Ry(yaw) · Rx(pitch) · Rz(roll), row-major, as the engine uses for the model. */
export type Mat3 = [number, number, number, number, number, number, number, number, number];

export function rotation(yaw: number, pitch: number, roll: number): Mat3 {
	const cy = Math.cos(yaw), sy = Math.sin(yaw);
	const cx = Math.cos(pitch), sx = Math.sin(pitch);
	const cz = Math.cos(roll), sz = Math.sin(roll);
	return [
		cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx,
		cx * sz, cx * cz, -sx,
		-sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx,
	];
}

/** A moving part: points in its frame map to the parent as R · p + pivot. */
export interface Joint {
	pivot: readonly [number, number, number];
	r: Mat3;
}

/** A ray in a joint's frame, written in place to avoid allocations. */
export interface LocalRay {
	ox: number;
	oy: number;
	oz: number;
	dx: number;
	dy: number;
	dz: number;
}

export const localRay = (): LocalRay => ({ ox: 0, oy: 0, oz: 0, dx: 0, dy: 0, dz: 0 });

/** The ray o + d·t seen from inside a joint (Rᵀ · (o - pivot), Rᵀ · d); t is unchanged. */
export function toJoint({ pivot, r }: Joint, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, out: LocalRay): LocalRay {
	const x = ox - pivot[0], y = oy - pivot[1], z = oz - pivot[2];
	out.ox = r[0] * x + r[3] * y + r[6] * z;
	out.oy = r[1] * x + r[4] * y + r[7] * z;
	out.oz = r[2] * x + r[5] * y + r[8] * z;
	out.dx = r[0] * dx + r[3] * dy + r[6] * dz;
	out.dy = r[1] * dx + r[4] * dy + r[7] * dz;
	out.dz = r[2] * dx + r[5] * dy + r[8] * dz;
	return out;
}

/** A normal from a joint's frame back to its parent (R · n). */
export function fromJoint({ r }: Joint, nx: number, ny: number, nz: number, out: { nx: number; ny: number; nz: number }) {
	out.nx = r[0] * nx + r[1] * ny + r[2] * nz;
	out.ny = r[3] * nx + r[4] * ny + r[5] * nz;
	out.nz = r[6] * nx + r[7] * ny + r[8] * nz;
}

/** Whether the ray misses a sphere entirely: a cheap test before the parts inside it. */
export function missesSphere(c: readonly [number, number, number], radius: number, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number): boolean {
	const px = ox - c[0], py = oy - c[1], pz = oz - c[2];
	const b = px * dx + py * dy + pz * dz;
	return b * b - (px * px + py * py + pz * pz - radius * radius) < 0;
}

/** An axis-aligned ellipsoid: centre and radii. */
export interface Ellipsoid {
	c: readonly [number, number, number];
	r: readonly [number, number, number];
}

/** Nearest positive distance to an ellipsoid along the ray, or Infinity. */
export function hitEllipsoid({ c, r }: Ellipsoid, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number): number {
	// Scale space so the ellipsoid becomes a unit sphere; t stays the same parameter.
	const rx = r[0], ry = r[1], rz = r[2];
	const px = (ox - c[0]) / rx, py = (oy - c[1]) / ry, pz = (oz - c[2]) / rz;
	const qx = dx / rx, qy = dy / ry, qz = dz / rz;
	const a = qx * qx + qy * qy + qz * qz;
	const b = px * qx + py * qy + pz * qz;
	const k = px * px + py * py + pz * pz - 1;
	const disc = b * b - a * k;
	if (disc < 0) return Infinity;
	const t = (-b - Math.sqrt(disc)) / a;
	return t > 0 ? t : Infinity;
}

/**
 * Where a point lies on an ellipsoid, as a point of the unit sphere (for regions such as a
 * belly or an eye), and the surface normal there.
 */
export function onEllipsoid({ c, r }: Ellipsoid, x: number, y: number, z: number, out: { ux: number; uy: number; uz: number; nx: number; ny: number; nz: number }) {
	const cx = c[0], cy = c[1], cz = c[2], rx = r[0], ry = r[1], rz = r[2];
	out.ux = (x - cx) / rx;
	out.uy = (y - cy) / ry;
	out.uz = (z - cz) / rz;
	out.nx = out.ux / rx;
	out.ny = out.uy / ry;
	out.nz = out.uz / rz;
}
