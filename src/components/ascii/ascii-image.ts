/**
 * ASCII → photo reveal for every `[data-ascii-image]` (AsciiImage.astro).
 *
 * - Runs once, when the image scrolls into view; scrolling back never restarts it.
 * - Until then the photo is hidden (AsciiImage.astro), so it never flashes before its characters.
 * - Leaving the viewport mid-way ends the run at once: nothing animates off screen.
 * - All runs share one requestAnimationFrame loop, which stops when none is active.
 * - The image is sampled into a cols × rows canvas (a few pixels per glyph), never at full size.
 * - Hover with a mouse, or keyboard focus inside `[data-ascii-replay]`, replays a short, lighter
 *   version, at most every few seconds. Touch screens get the first run only.
 * - Reduced motion: the script does nothing and the photo shows as is.
 */
import { ASCII_RAMP, asciiGrid, cellFrame, coverOpacity, fitImage, gridSize, luminance, parseObjectPosition } from "@/lib/ascii/image";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const INTRO_MS = 1500;
const REPLAY_MS = 900;
const REPLAY_COOLDOWN_MS = 2500;

interface Run {
	ctx: CanvasRenderingContext2D;
	cols: number;
	rows: number;
	cellW: number;
	cellH: number;
	glyph: Uint8Array;
	fill: string[];
	bg: string;
	/** Opacity of the background layer at its strongest: full for the intro, lighter on replay. */
	cover: number;
	start: number;
	duration: number;
	/** Progress to start from: replays skip the typing phase. */
	from: number;
	done: () => void;
}

const active = new Set<Run>();
let frame = 0;

function draw(run: Run, progress: number) {
	const { ctx, cols, rows, cellW, cellH, glyph, fill } = run;
	const { width, height } = ctx.canvas;
	ctx.clearRect(0, 0, width, height);
	ctx.globalAlpha = coverOpacity(progress) * run.cover;
	if (ctx.globalAlpha > 0) {
		ctx.fillStyle = run.bg;
		ctx.fillRect(0, 0, cols * cellW, rows * cellH);
	}
	const top = ASCII_RAMP.length - 1;
	for (let i = 0; i < glyph.length; i++) {
		if (glyph[i] === 0) continue;
		const { alpha, thin, scramble } = cellFrame(progress, i, cols, rows);
		if (alpha < 0.02) continue;
		const g = scramble ? 1 + Math.floor(Math.random() * top) : glyph[i] - thin;
		if (g <= 0) continue;
		ctx.globalAlpha = alpha;
		ctx.fillStyle = fill[i];
		ctx.fillText(ASCII_RAMP[g], (i % cols) * cellW + cellW / 2, Math.floor(i / cols) * cellH + cellH / 2);
	}
	ctx.globalAlpha = 1;
}

function loop(now: number) {
	for (const run of active) {
		const progress = run.from + (1 - run.from) * Math.min(1, (now - run.start) / run.duration);
		if (progress >= 1) {
			active.delete(run);
			run.done();
		} else draw(run, progress);
	}
	frame = active.size > 0 ? requestAnimationFrame(loop) : 0;
}

const triplet = (el: Element, name: string, fallback: number[]) => {
	const parts = getComputedStyle(el).getPropertyValue(name).split(",").map(Number);
	return parts.length === 3 && parts.every(Number.isFinite) ? parts : fallback;
};

/** Glyph colours: the photo's own colour, tinted toward the accent and kept legible. */
function glyphColours(color: Uint8Array, accent: number[], lightInk: boolean): string[] {
	const cache = new Map<number, string>();
	const fill: string[] = [];
	for (let i = 0; i < color.length / 3; i++) {
		const rgb = [0, 1, 2].map((c) => {
			const tinted = color[i * 3 + c] * 0.65 + accent[c] * 0.35;
			const legible = lightInk ? Math.max(tinted, 90) : Math.min(tinted, 150);
			return Math.round(legible / 8) * 8; // fewer distinct colours, fewer strings
		});
		const key = (rgb[0] << 16) | (rgb[1] << 8) | rgb[2];
		let css = cache.get(key);
		if (!css) cache.set(key, (css = `rgb(${rgb.join(",")})`));
		fill.push(css);
	}
	return fill;
}

function mount(root: HTMLElement) {
	const img = root.querySelector("img");
	const canvas = root.querySelector("canvas");
	const ctx = canvas?.getContext("2d");
	if (!img || !canvas || !ctx) {
		root.dataset.ascii = "done"; // no canvas: just the photo
		return;
	}

	let state: "armed" | "idle" | "running" = "idle";
	let visible = false;
	let current: Run | undefined;
	let lastEnd = 0;

	const end = () => {
		if (current) active.delete(current);
		current = undefined;
		canvas.hidden = true;
		state = "idle";
		lastEnd = performance.now();
		root.dataset.ascii = "done";
	};

	const ready = () =>
		img.complete && img.naturalWidth > 0
			? img.decode().catch(() => undefined)
			: new Promise<void>((resolve, reject) => {
					img.addEventListener("load", () => resolve(), { once: true });
					img.addEventListener("error", () => reject(new Error("image failed")), { once: true });
				});

	const play = async (replay: boolean) => {
		state = "running";
		try {
			await ready();
		} catch {
			return end();
		}
		const box = { w: img.clientWidth, h: img.clientHeight };
		if (!visible || box.w < 16 || box.h < 16 || img.naturalWidth === 0) return end();

		const { cols, rows } = gridSize(box, box.w < 480 ? 5 : 7);
		let pixels: Uint8ClampedArray;
		try {
			const sample = document.createElement("canvas");
			sample.width = cols;
			sample.height = rows;
			const sctx = sample.getContext("2d", { willReadFrequently: true })!;
			const style = getComputedStyle(img);
			const { source, dest } = fitImage({ w: img.naturalWidth, h: img.naturalHeight }, box, style.objectFit, parseObjectPosition(style.objectPosition));
			const kx = cols / box.w;
			const ky = rows / box.h;
			sctx.drawImage(img, source.x, source.y, source.w, source.h, dest.x * kx, dest.y * ky, dest.w * kx, dest.h * ky);
			pixels = sctx.getImageData(0, 0, cols, rows).data;
		} catch {
			return end(); // e.g. a cross-origin image without CORS: show the photo.
		}

		const bg = triplet(root, "--ascii-bg", [29, 32, 33]);
		const lightInk = luminance(bg[0], bg[1], bg[2]) < 0.5;
		const grid = asciiGrid(pixels, cols, rows, lightInk ? "light" : "dark");
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = Math.round(box.w * dpr);
		canvas.height = Math.round(box.h * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		const cellW = box.w / cols;
		const cellH = box.h / rows;
		ctx.font = `${Math.min(cellW / 0.6, cellH / 1.05).toFixed(2)}px "JetBrains Mono", ui-monospace, monospace`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";

		current = {
			ctx,
			cols,
			rows,
			cellW,
			cellH,
			glyph: grid.glyph,
			fill: glyphColours(grid.color, triplet(root, "--term-pink", [211, 134, 155]), lightInk),
			bg: `rgb(${bg.join(",")})`,
			cover: replay ? 0.6 : 1,
			start: performance.now(),
			duration: replay ? REPLAY_MS : INTRO_MS,
			from: replay ? 0.3 : 0,
			done: end,
		};
		// First frame drawn before the photo is shown under it: no flash.
		draw(current, current.from);
		canvas.hidden = false;
		root.dataset.ascii = "running";
		active.add(current);
		if (!frame) frame = requestAnimationFrame(loop);
	};

	// Hidden by CSS until now, so the photo never shows before its characters.
	state = "armed";
	root.dataset.ascii = "armed";

	new IntersectionObserver(
		([entry]) => {
			visible = entry.isIntersecting;
			if (!visible && state === "running") end();
			else if (visible && state === "armed") void play(false);
		},
		{ threshold: 0.3 },
	).observe(root);

	const replay = () => {
		if (state === "idle" && visible && !reduceMotion.matches && performance.now() - lastEnd > REPLAY_COOLDOWN_MS) void play(true);
	};
	const host = root.closest<HTMLElement>("[data-ascii-replay]") ?? root;
	host.addEventListener("pointerenter", (event) => event.pointerType === "mouse" && replay());
	host.addEventListener("focusin", (event) => (event.target as HTMLElement).matches(":focus-visible") && replay());
}

document.querySelectorAll<HTMLElement>("[data-ascii-image]").forEach((root) => {
	if (reduceMotion.matches) root.dataset.ascii = "done";
	else mount(root);
});
