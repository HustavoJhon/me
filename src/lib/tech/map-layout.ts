/**
 * Geometry of the technology map: where each node sits in 3D, and how a point is projected
 * on screen for a given rotation. Pure and deterministic (the same data always gives the same
 * map), with no runtime imports, so it is shared by the build and the browser.
 *
 * Layout: technologies form a ring around the vertical axis, one arc per region, in four
 * staggered rows; projects on an inner ring, each facing the technologies it uses.
 */

export interface Vec3 {
	x: number;
	y: number;
	z: number;
}

export interface LayoutTech {
	id: string;
	region: string;
}

export interface LayoutProject {
	id: string;
	techs: readonly string[];
}

export interface MapLayout {
	nodes: Record<string, Vec3>;
	/** Centre of each region's arc, just above the ring, for its label. */
	regions: Record<string, Vec3>;
}

const ROWS = [-0.66, -0.22, 0.22, 0.66];
const TAU = Math.PI * 2;
const round = (n: number) => Math.round(n * 1000) / 1000;
const point = (azimuth: number, y: number, radius = 1): Vec3 => ({ x: round(Math.sin(azimuth) * radius), y: round(y), z: round(Math.cos(azimuth) * radius) });

/** Deterministic noise in [0, 1) from a string. */
export function noise(key: string): number {
	let h = 2166136261;
	for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
	h = Math.imul(h ^ (h >>> 15), 2246822507);
	return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

/**
 * Technologies in the given order (grouped by region, `regionOrder` first), each arc as wide as
 * its region is large, with a gap between regions. Projects evenly spaced on an inner ring,
 * ordered by the mean direction of their technologies.
 */
export function layoutMap(techs: readonly LayoutTech[], projects: readonly LayoutProject[], regionOrder: readonly string[]): MapLayout {
	const rank = (region: string) => {
		const i = regionOrder.indexOf(region);
		return i < 0 ? regionOrder.length : i;
	};
	const ordered = [...techs].sort((a, b) => rank(a.region) - rank(b.region));
	const regions = [...new Set(ordered.map(({ region }) => region))];
	const GAP = 1.2; // empty slots between two regions
	const step = TAU / (ordered.length + GAP * regions.length);

	const nodes: Record<string, Vec3> = {};
	const azimuths = new Map<string, number>();
	const regionCentres: Record<string, Vec3> = {};
	let slot = 0;
	for (const region of regions) {
		const members = ordered.filter((tech) => tech.region === region);
		const start = slot;
		members.forEach(({ id }, k) => {
			const azimuth = (slot + k) * step;
			const y = ROWS[k % ROWS.length] + (noise(id) - 0.5) * 0.12;
			const radius = 0.94 + noise(`${id}:r`) * 0.12;
			azimuths.set(id, azimuth);
			nodes[id] = point(azimuth, y, radius);
		});
		slot += members.length + GAP;
		regionCentres[region] = point(((start + start + members.length - 1) / 2) * step, -1.02, 1.04);
	}

	// Projects: an inner ring, in the order of the direction their stack points to, evenly
	// spaced so their names never pile up in the middle; three staggered rows.
	const headings = projects.map(({ id, techs: stack }) => {
		let sx = 0;
		let sz = 0;
		for (const techId of stack) {
			const azimuth = azimuths.get(techId);
			if (azimuth === undefined) continue;
			sx += Math.sin(azimuth);
			sz += Math.cos(azimuth);
		}
		const heading = Math.hypot(sx, sz) > 1e-6 ? Math.atan2(sx, sz) : noise(id) * TAU;
		return { id, heading: (heading + TAU) % TAU };
	});
	const sorted = [...headings].sort((a, b) => a.heading - b.heading);
	const spacing = TAU / Math.max(1, sorted.length);
	// Turn the whole ring so that, on average, each project stays near its own heading.
	let sin = 0;
	let cos = 0;
	sorted.forEach(({ heading }, i) => {
		sin += Math.sin(heading - i * spacing);
		cos += Math.cos(heading - i * spacing);
	});
	const offset = Math.atan2(sin, cos);
	sorted.forEach(({ id }, i) => {
		nodes[id] = point(offset + i * spacing, [-0.36, 0.04, 0.42][i % 3] + (noise(`${id}:y`) - 0.5) * 0.08, 0.5);
	});

	return { nodes, regions: regionCentres };
}

export interface Camera {
	yaw: number;
	pitch: number;
	/** Distance from the eye to the centre, in scene units (the ring has radius 1). */
	distance: number;
	/** Pixels per scene unit at the centre. */
	scale: number;
	/** Vertical pixels per unit, when the scene is flatter than it is wide; `scale` otherwise. */
	scaleY?: number;
	cx: number;
	cy: number;
}

/** Turns a point around the vertical axis (yaw), then tilts it (pitch). */
export function rotate({ x, y, z }: Vec3, yaw: number, pitch: number): Vec3 {
	const cy = Math.cos(yaw);
	const sy = Math.sin(yaw);
	const x1 = x * cy + z * sy;
	const z1 = -x * sy + z * cy;
	const cp = Math.cos(pitch);
	const sp = Math.sin(pitch);
	return { x: x1, y: y * cp - z1 * sp, z: y * sp + z1 * cp };
}

export interface Projected {
	x: number;
	y: number;
	/** Toward the viewer: 1 in front of the ring, -1 behind it. */
	depth: number;
	/** Perspective scale: above 1 in front, below 1 behind. */
	scale: number;
}

/** Screen position of a point; +z faces the viewer. */
export function project(point: Vec3, camera: Camera): Projected {
	const r = rotate(point, camera.yaw, camera.pitch);
	const scale = camera.distance / (camera.distance - r.z);
	return { x: camera.cx + r.x * camera.scale * scale, y: camera.cy + r.y * (camera.scaleY ?? camera.scale) * scale, depth: r.z, scale };
}

/** The yaw that brings a point to the front, facing the viewer. */
export const facingYaw = ({ x, z }: Vec3) => -Math.atan2(x, z);

/** Signed difference from one angle to another, the short way round, in (-π, π]. */
export function angleDelta(from: number, to: number): number {
	const d = (((to - from) % TAU) + TAU) % TAU;
	return d > Math.PI ? d - TAU : d;
}
