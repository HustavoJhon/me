/**
 * Animates every `[data-mascot]` figure on the page with the shared engine.
 *
 * The figure starts as static text rendered at build time. When canvas works, the animated
 * version replaces it: it runs only while the figure is on screen and the tab is visible,
 * at 30 fps (20 on small or slow devices, with one density step fewer), and starts paused
 * when the visitor prefers reduced motion. The pause button covers WCAG 2.2.2.
 */
import { createBuffer, renderMascot, shadeLevel, SHADE_LEVELS } from "@/lib/ascii/mascots/engine";
import { getMascot, gridFor, isMascotId, lighterDensity, type MascotDensity } from "@/lib/ascii/mascots/registry";
import { INK, type Ink } from "@/lib/ascii/mascots/types";

const CELL_ASPECT = 2; // line-height 1.2 / glyph advance 0.6
/** Drawn back to front: effects first, the surface on top. */
const DRAW_ORDER: Ink[] = [INK.trail, INK.particle, INK.detail, INK.alt, INK.body, INK.eye];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const nav = navigator as Navigator & { deviceMemory?: number };
const lightDevice = window.matchMedia("(max-width: 640px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 2;

const gradient = (lo: number[], hi: number[], f: number) => `rgb(${lo.map((c, i) => Math.round(c + (hi[i] - c) * f)).join(",")})`;

function mount(root: HTMLElement) {
	const id = root.dataset.mascot;
	if (!isMascotId(id) || root.dataset.animate !== "true") return;
	const character = getMascot(id);
	const stage = root.querySelector<HTMLElement>("[data-mascot-stage]")!;
	const canvas = root.querySelector<HTMLCanvasElement>("canvas")!;
	const staticFrame = root.querySelector<HTMLElement>("[data-mascot-static]")!;
	const toggle = root.querySelector<HTMLButtonElement>("[data-mascot-toggle]")!;
	const toggleText = toggle.querySelector<HTMLElement>("[data-mascot-toggle-text]")!;
	const status = root.querySelector<HTMLElement>("[data-mascot-status]")!;
	const ctx = canvas.getContext("2d", { alpha: true });
	if (!ctx) return; // No canvas: the static frame stays.

	const density = root.dataset.density as MascotDensity;
	const { cols, rows } = gridFor(character, lightDevice ? lighterDensity(density) : density);
	const fps = lightDevice ? 20 : 30;
	const buf = createBuffer(cols, rows);
	// Cells grouped by colour bucket (role × light level), rebuilt in one pass per frame.
	const BUCKETS = DRAW_ORDER.length * SHADE_LEVELS;
	const bucketOf = new Int8Array(8).fill(-1);
	DRAW_ORDER.forEach((kind, order) => (bucketOf[kind] = order));
	const starts = new Uint16Array(BUCKETS + 1);
	const order = new Uint16Array(cols * rows);
	const bucket = new Int16Array(cols * rows);

	let palette: Record<number, string[]> = {};
	const readPalette = () => {
		const css = getComputedStyle(root);
		const rgb = (name: string) => css.getPropertyValue(name).trim();
		const triplet = (name: string) => rgb(name).split(",").map(Number);
		const levels = Array.from({ length: SHADE_LEVELS }, (_, l) => l / (SHADE_LEVELS - 1));
		const [bodyLo, bodyHi, altLo, altHi] = ["--m-body-lo", "--m-body-hi", "--m-alt-lo", "--m-alt-hi"].map(triplet);
		palette = {
			[INK.body]: levels.map((f) => gradient(bodyLo, bodyHi, f)),
			[INK.alt]: levels.map((f) => gradient(altLo, altHi, f)),
			[INK.detail]: levels.map((f) => `rgba(${rgb("--m-detail")}, ${0.55 + 0.45 * f})`),
			[INK.eye]: levels.map(() => `rgb(${rgb("--m-eye")})`),
			[INK.particle]: levels.map(() => `rgb(${rgb("--color-text-base")})`),
			[INK.trail]: levels.map((f) => `rgba(${rgb("--m-accent")}, ${0.25 + 0.75 * f})`),
		};
	};

	let cellW = 0;
	let cellH = 0;
	const resize = () => {
		const { width, height } = stage.getBoundingClientRect();
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = Math.round(width * dpr);
		canvas.height = Math.round(height * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		cellW = width / cols;
		cellH = height / rows;
		ctx.font = `${(cellW / 0.6).toFixed(2)}px "JetBrains Mono", monospace`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
	};

	let time = character.staticTime;
	const draw = () => {
		renderMascot(buf, character, time, { cellAspect: CELL_ASPECT });
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		const { chars, kinds, shade } = buf;
		// Group by colour: one fillStyle change per bucket, not per cell (a counting sort).
		starts.fill(0);
		for (let k = 0; k < chars.length; k++) {
			const b = chars[k] === " " || bucketOf[kinds[k]] < 0 ? -1 : bucketOf[kinds[k]] * SHADE_LEVELS + shadeLevel(shade[k]);
			bucket[k] = b;
			if (b >= 0) starts[b + 1]++;
		}
		for (let b = 0; b < BUCKETS; b++) starts[b + 1] += starts[b];
		const next = starts.slice(0, BUCKETS);
		for (let k = 0; k < chars.length; k++) if (bucket[k] >= 0) order[next[bucket[k]]++] = k;
		for (let b = 0; b < BUCKETS; b++) {
			if (starts[b] === starts[b + 1]) continue;
			ctx.fillStyle = palette[DRAW_ORDER[Math.floor(b / SHADE_LEVELS)]][b % SHADE_LEVELS];
			for (let n = starts[b]; n < starts[b + 1]; n++) {
				const k = order[n];
				ctx.fillText(chars[k], (k % cols) * cellW + cellW / 2, Math.floor(k / cols) * cellH + cellH / 2);
			}
		}
	};

	let frame = 0;
	let last = 0;
	let running = false;
	let visible = true;
	let paused = reduceMotion.matches;

	const tick = (now: number) => {
		if (!running) return;
		frame = requestAnimationFrame(tick);
		if (last && now - last < 1000 / fps - 2) return;
		time += last ? Math.min(now - last, 100) / 1000 : 0;
		last = now;
		draw();
	};

	const update = () => {
		const play = visible && !paused && !document.hidden;
		if (play && !running) {
			running = true;
			last = 0;
			frame = requestAnimationFrame(tick);
		} else if (!play && running) {
			running = false;
			cancelAnimationFrame(frame);
		}
		toggleText.textContent = paused ? "[ > animar" : "[ || pausa";
		status.textContent = `${character.file} · ${cols}×${rows} · ${paused ? "pausa" : `${fps} fps`}`;
	};

	toggle.addEventListener("click", () => {
		paused = !paused;
		update();
	});
	reduceMotion.addEventListener("change", () => {
		paused = reduceMotion.matches;
		update();
	});
	document.addEventListener("visibilitychange", update);
	new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		update();
	}).observe(stage);
	new ResizeObserver(() => {
		resize();
		draw();
	}).observe(stage);
	new MutationObserver(() => {
		readPalette();
		draw();
	}).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

	const start = () => {
		readPalette();
		resize();
		draw();
		canvas.hidden = false;
		staticFrame.hidden = true;
		toggle.hidden = false;
		update();
	};
	// Glyph positions are explicit, but wait briefly for the font so the shapes match.
	Promise.race([document.fonts.load('16px "JetBrains Mono"'), new Promise((r) => setTimeout(r, 1500))]).then(start, start);
}

document.querySelectorAll<HTMLElement>("[data-mascot]").forEach(mount);
