/**
 * The Stack section's behaviour (Stack.astro): selection, filtering and the 3D map.
 *
 * Selection is shared by the map nodes and the list: every `[data-tech]` button toggles the
 * same technology. Several technologies narrow the projects to those using all of them.
 *
 * The map is a Canvas 2D drawing (connections, projects, region labels, a few ASCII stars)
 * under real <button> nodes moved with transforms, so focus, keyboard and screen readers work
 * as on any button. It starts when it nears the viewport and draws frames only while it is on
 * screen and the tab is visible; rotation and floating stop while the pointer or focus is on the
 * map, and rotation while something is selected (the selection turns to face the viewer instead). Reduced motion:
 * no rotation or floating, and turns are instant. The pause button stops all movement.
 */
import { angleDelta, facingYaw, noise, project, type Camera, type Projected, type Vec3 } from "@/lib/tech/map-layout";
import { buildRelations, matchingProjects, normalizeSelection, relatedTechs, toggleSelection } from "@/lib/tech/relations";

interface StackTech {
	id: string;
	label: string;
	region: string;
	summary: string;
	projects: string[];
	notes: string[];
}

interface StackData {
	techs: StackTech[];
	projects: { id: string; name: string; number: number; techs: string[] }[];
	regions: { id: string; label: string }[];
	layout: { nodes: Record<string, Vec3>; regions: Record<string, Vec3> };
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const VIEW_KEY = "stack-view";
const REGION_TOKEN: Record<string, string> = {
	languages: "--term-pink",
	frontend: "--term-aqua",
	backend: "--term-blue",
	data: "--term-green",
	devops: "--term-orange",
	systems: "--term-red",
};
const PITCH = -0.3;
const DISTANCE = 3.6;
const SPIN = 0.07; // radians per second
const pad = (n: number) => String(n).padStart(2, "0");
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
	const node = document.createElement(tag);
	if (className) node.className = className;
	if (text !== undefined) node.textContent = text;
	return node;
}

function mount(root: HTMLElement) {
	const data = JSON.parse(root.querySelector("[data-stack-data]")?.textContent ?? "null") as StackData | null;
	if (!data) return;
	const $ = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T & Element>(selector)!;

	const techById = new Map(data.techs.map((tech) => [tech.id, tech]));
	const projectById = new Map(data.projects.map((project) => [project.id, project]));
	const regionLabel = new Map(data.regions.map(({ id, label }) => [id, label]));
	const relations = buildRelations(
		data.projects.map(({ id, techs }) => ({ id, tech: techs })),
		(id) => techById.has(id),
	);
	const projectOrder = data.projects.map(({ id }) => id);
	const isKnown = (id: string) => techById.has(id);

	const toolbar = $("[data-stack-toolbar]");
	const mapFrame = $("[data-stack-map]");
	const list = $("[data-stack-list]");
	const panel = $("[data-stack-panel]");
	const panelBody = $("[data-stack-panel-body]");
	const panelMeta = $("[data-stack-panel-meta]");
	const empty = $("[data-stack-empty]");
	const emptyText = $("[data-stack-empty-text]");
	const status = $("[data-stack-status]");
	const results = $("[data-stack-results]");
	const clearButton = $<HTMLButtonElement>("[data-stack-clear]");
	const motionButton = $<HTMLButtonElement>("[data-stack-motion]");
	const motionText = $("[data-stack-motion-text]");
	const viewButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-stack-view]")];
	const techButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-tech]")];
	const cards = new Map([...root.querySelectorAll<HTMLElement>("[data-stack-project]")].map((card) => [card.dataset.stackProject!, card]));

	// ── Selection ────────────────────────────────────────────────────────────────────────
	let selection: string[] = [];
	let matches: string[] = [];
	let related = new Set<string>();

	function renderPanel() {
		panelBody.replaceChildren();
		panelMeta.textContent = selection.length === 0 ? "ninguna" : plural(selection.length, "tecnología", "tecnologías");
		if (selection.length === 0) {
			panelBody.append(
				el(
					"p",
					"text-sm text-skin-muted",
					"Ninguna tecnología seleccionada. Elige un nodo del mapa o de la lista; combina varias para ver los proyectos que las usan todas.",
				),
			);
			empty.hidden = true;
			return;
		}

		const chips = el("div", "stack-panel__chips");
		chips.setAttribute("role", "group");
		chips.setAttribute("aria-label", "Tecnologías seleccionadas");
		for (const id of selection) {
			const chip = el("button", "term-btn");
			chip.type = "button";
			chip.dataset.remove = id;
			chip.append(el("span", "", `✓ ${techById.get(id)!.label} ×`));
			chip.setAttribute("aria-label", `Quitar ${techById.get(id)!.label}`);
			chips.append(chip);
		}
		panelBody.append(chips);

		if (selection.length === 1) {
			const tech = techById.get(selection[0])!;
			const lead = el("p", "stack-panel__lead");
			lead.append(el("strong", "", tech.label), ` — ${tech.summary}`);
			panelBody.append(lead);
			const meta = el("p", "stack-panel__meta", `# ${regionLabel.get(tech.region)?.toLowerCase()}`);
			if (tech.notes.length > 0) meta.textContent += ` · ${tech.notes.join(", ")}`;
			panelBody.append(meta);
		} else {
			const lead = el("p", "stack-panel__lead", "Proyectos que usan ");
			lead.append(el("strong", "", selection.map((id) => techById.get(id)!.label).join(" + ")), " a la vez.");
			panelBody.append(lead);
		}

		if (matches.length > 0) {
			panelBody.append(el("h3", "stack-panel__heading", `proyectos relacionados (${matches.length})`));
			const items = el("ol", "stack-panel__projects");
			for (const id of matches) {
				const project = projectById.get(id)!;
				const link = el("a");
				link.href = `#stack-project-${id}`;
				link.append(el("span", "stack-panel__number", `[${pad(project.number)}]`), ` ${project.name}`);
				const item = el("li");
				item.append(link);
				items.append(item);
			}
			panelBody.append(items);
		}

		empty.hidden = matches.length > 0;
		if (matches.length === 0) {
			emptyText.textContent =
				selection.length === 1
					? `Todavía no hay proyectos públicos con ${techById.get(selection[0])!.label}.`
					: "Ningún proyecto público combina estas tecnologías. Quita alguna para ampliar la búsqueda.";
		}
	}

	function announce() {
		if (selection.length === 0) status.textContent = "Selección vacía: se muestran todas las tecnologías.";
		else {
			const names = selection.map((id) => techById.get(id)!.label).join(" y ");
			status.textContent = `${names}: ${plural(matches.length, "proyecto relacionado", "proyectos relacionados")}.`;
		}
	}

	function applySelection(next: string[], focusTech?: string) {
		selection = normalizeSelection(next, isKnown);
		matches = matchingProjects(relations, selection, projectOrder);
		related = new Set(relatedTechs(relations, matches, selection));
		for (const button of techButtons) {
			const id = button.dataset.tech!;
			const selected = selection.includes(id);
			button.setAttribute("aria-pressed", String(selected));
			button.classList.toggle("is-related", related.has(id));
		}
		clearButton.disabled = selection.length === 0;
		for (const [id, card] of cards) card.hidden = !matches.includes(id);
		results.hidden = matches.length === 0;
		renderPanel();
		announce();
		map?.onSelection(focusTech);
	}

	const toggle = (id: string) => applySelection(toggleSelection(selection, id), selection.includes(id) ? undefined : id);

	root.addEventListener("click", (event) => {
		const target = event.target as HTMLElement;
		const remove = target.closest<HTMLElement>("[data-remove]");
		if (remove) return applySelection(selection.filter((id) => id !== remove.dataset.remove));
		const button = target.closest<HTMLButtonElement>("[data-tech]");
		if (button && !button.disabled) toggle(button.dataset.tech!);
	});
	clearButton.addEventListener("click", () => applySelection([]));
	root.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && selection.length > 0) {
			event.preventDefault();
			applySelection([]);
		}
	});

	// ── Views ────────────────────────────────────────────────────────────────────────────
	const readView = () => {
		try {
			return localStorage.getItem(VIEW_KEY) === "list" ? "list" : "map";
		} catch {
			return "map";
		}
	};
	function setView(view: "map" | "list", store = true) {
		viewButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.stackView === view)));
		mapFrame.hidden = view !== "map";
		list.hidden = view !== "list";
		motionButton.hidden = view !== "map";
		if (store) {
			try {
				localStorage.setItem(VIEW_KEY, view);
			} catch {
				/* private mode: the choice lasts for this page only */
			}
		}
	}
	viewButtons.forEach((button) => button.addEventListener("click", () => setView(button.dataset.stackView === "list" ? "list" : "map")));

	// Enhance: the controls only work from here on.
	techButtons.forEach((button) => (button.disabled = false));
	toolbar.hidden = false;
	panel.hidden = false;
	const map = createMap();
	setView(map ? readView() : "list", false);
	if (!map) viewButtons.forEach((button) => (button.hidden = true));
	applySelection([]);

	// ── Map ──────────────────────────────────────────────────────────────────────────────
	function createMap() {
		const scene = $("[data-stack-scene]");
		const canvas = $<HTMLCanvasElement>("[data-stack-canvas]");
		const tip = $("[data-stack-tip]");
		const ctx = canvas.getContext("2d");
		if (!ctx) return null;

		const nodes = [...root.querySelectorAll<HTMLElement>("[data-node]")].map((item) => {
			const id = item.dataset.node!;
			return { id, item, button: item.querySelector<HTMLButtonElement>("button")!, pos: data!.layout.nodes[id], phase: noise(id) * Math.PI * 2 };
		});
		const nodeButtons = nodes.map(({ button }) => button);
		const projectNodes = data!.projects.map((project) => ({ ...project, pos: data!.layout.nodes[project.id], phase: noise(project.id) * Math.PI * 2 }));
		const stars = Array.from({ length: 70 }, (_, i) => {
			const a = noise(`s${i}`) * Math.PI * 2;
			const y = (noise(`y${i}`) - 0.5) * 2.4;
			const r = 1.5 + noise(`r${i}`) * 0.9;
			return { pos: { x: Math.sin(a) * r, y, z: Math.cos(a) * r }, glyph: ".·+*"[Math.floor(noise(`g${i}`) * 4)] };
		});

		let yaw = 0.4;
		let targetYaw: number | null = null;
		let paused = reduceMotion.matches;
		let hovering = false;
		let focusInside = false;
		let visible = false;
		let started = false;
		let compact = false;
		let time = 0; // drives the floating; holds still under the pointer or focus
		let dashTime = 0; // drives the marching connections
		let last = 0;
		let raf = 0;
		let hot: string | null = null; // hovered or focused technology
		let camera: Camera = { yaw, pitch: PITCH, distance: DISTANCE, scale: 1, cx: 0, cy: 0 };
		let palette: Record<string, string> = {};
		const projected = new Map<string, Projected>();

		const readPalette = () => {
			const css = getComputedStyle(root);
			const rgb = (name: string) => css.getPropertyValue(name).trim();
			palette = { frame: rgb("--term-frame"), pink: rgb("--term-pink"), magenta: rgb("--term-magenta"), text: rgb("--color-text-base"), muted: rgb("--color-text-muted") };
			for (const [region, token] of Object.entries(REGION_TOKEN)) palette[region] = rgb(token);
		};
		const color = (name: string, alpha = 1) => `rgba(${palette[name] ?? palette.text}, ${alpha.toFixed(3)})`;

		const resize = () => {
			const { width, height } = scene.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			compact = width < 560;
			scene.classList.toggle("is-compact", compact);
			const margin = compact ? 26 : 92;
			const scale = Math.max(60, width / 2 - margin) / 1.12;
			// Wide scenes get a flatter ring; narrow ones use their height.
			camera = { ...camera, cx: width / 2, cy: height / 2 + 6, scale, scaleY: Math.min(scale * (compact ? 1.25 : 0.62), (height / 2 - 34) / 1.05) };
		};

		const float = (pos: Vec3, phase: number): Vec3 => (paused ? pos : { x: pos.x, y: pos.y + Math.sin(time * 0.9 + phase) * 0.025, z: pos.z });

		function draw() {
			camera.yaw = yaw;
			const { width, height } = canvas;
			ctx!.clearRect(0, 0, width, height);
			for (const { id, pos, phase } of nodes) projected.set(id, project(float(pos, phase), camera));
			for (const { id, pos, phase } of projectNodes) projected.set(id, project(float(pos, phase), camera));
			const fade = (depth: number) => 0.4 + 0.6 * ((depth + 1) / 2);
			const c = ctx!;
			c.textAlign = "center";
			c.textBaseline = "middle";

			// Stars: an ASCII universe, far behind everything.
			c.font = '11px "JetBrains Mono", monospace';
			for (const { pos, glyph } of stars) {
				const p = project(pos, { ...camera, yaw: yaw * 0.6 });
				c.fillStyle = color("frame", 0.18 + 0.3 * ((p.depth / 2.4 + 1) / 2));
				c.fillText(glyph, p.x, p.y);
			}

			// Region names above their arcs.
			// Region names above their arcs: front ones only, nearest first, never overlapping.
			c.font = `${compact ? 10 : 11}px "JetBrains Mono", monospace`;
			const placed: [number, number][] = [];
			const labels = data!.regions
				.map(({ id, label }) => ({ id, text: `// ${label.toLowerCase()}`, p: data!.layout.regions[id] && project(data!.layout.regions[id], camera) }))
				.filter(({ p }) => p && p.depth > 0.2)
				.sort((a, b) => b.p!.depth - a.p!.depth);
			for (const { id, text, p } of labels) {
				const half = c.measureText(text).width / 2 + 8;
				const x = Math.max(half, Math.min(canvas.clientWidth - half, p!.x));
				if (placed.some(([left, right]) => x + half > left && x - half < right)) continue;
				placed.push([x - half, x + half]);
				c.fillStyle = color(id, Math.min(1, 0.2 + p!.depth));
				c.fillText(text, x, p!.y);
			}

			// Connections: technology → project. Dim first, highlighted on top.
			const selected = new Set(selection);
			const matched = new Set(matches);
			const strong: [Projected, Projected][] = [];
			const medium: [Projected, Projected, string][] = [];
			c.lineWidth = 1;
			c.setLineDash([]);
			for (const { techId, projectId } of relations) {
				const a = projected.get(techId);
				const b = projected.get(projectId);
				if (!a || !b) continue;
				if (selected.has(techId) && matched.has(projectId)) strong.push([a, b]);
				else if (techId === hot || (matched.has(projectId) && selection.length > 0)) medium.push([a, b, techById.get(techId)!.region]);
				else {
					const alpha = (selection.length > 0 || hot ? 0.05 : 0.13) * fade((a.depth + b.depth) / 2);
					c.strokeStyle = color("frame", alpha);
					c.beginPath();
					c.moveTo(a.x, a.y);
					c.lineTo(b.x, b.y);
					c.stroke();
				}
			}
			for (const [a, b, region] of medium) {
				c.strokeStyle = color(region, 0.45 * fade((a.depth + b.depth) / 2));
				c.beginPath();
				c.moveTo(a.x, a.y);
				c.lineTo(b.x, b.y);
				c.stroke();
			}
			if (strong.length > 0) {
				c.lineWidth = 1.5;
				c.setLineDash([5, 4]);
				c.lineDashOffset = paused ? 0 : -dashTime * 14;
				c.strokeStyle = color("pink", 0.9);
				c.beginPath();
				for (const [a, b] of strong) {
					c.moveTo(a.x, a.y);
					c.lineTo(b.x, b.y);
				}
				c.stroke();
				c.setLineDash([]);
			}

			// Projects inside the ring: text only, the matching ones bracketed.
			const order = [...projectNodes].sort((a, b) => projected.get(a.id)!.depth - projected.get(b.id)!.depth);
			for (const { id, name } of order) {
				const p = projected.get(id)!;
				const hit = matched.has(id);
				const size = Math.round((compact ? 10 : 11) * (0.85 + 0.25 * p.scale));
				c.font = `${hit ? "700 " : ""}${size}px "JetBrains Mono", monospace`;
				if (hit) {
					c.fillStyle = color("pink", 1);
					c.fillText(`[ ${name} ]`, p.x, p.y);
				} else {
					c.fillStyle = color("muted", (selection.length > 0 ? 0.3 : 0.85) * fade(p.depth));
					c.fillText(compact && selection.length === 0 ? "◆" : `◆ ${name}`, p.x, p.y);
				}
			}

			// Node buttons: perspective by transform, depth by opacity and stacking order.
			for (const { id, item } of nodes) {
				const p = projected.get(id)!;
				const isSelected = selected.has(id);
				const dim = selection.length > 0 && !isSelected && !related.has(id);
				const opacity = isSelected || id === hot ? 1 : fade(p.depth) * (dim ? 0.45 : 1);
				const scale = Math.max(0.7, Math.min(1.05, 0.84 + 0.2 * p.depth));
				item.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
				item.style.opacity = opacity.toFixed(3);
				item.style.zIndex = String(Math.round((p.depth + 1) * 100) + (isSelected ? 300 : 0) + (id === hot ? 600 : 0));
			}

			if (hot && !tip.hidden) {
				const p = projected.get(hot)!;
				const below = p.y < scene.clientHeight / 2;
				const x = Math.max(8, Math.min(scene.clientWidth - tip.offsetWidth - 8, p.x - tip.offsetWidth / 2));
				const y = below ? p.y + 22 : p.y - 22 - tip.offsetHeight;
				tip.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
			}
		}

		const moving = () => !paused || targetYaw !== null;
		const spinning = () => !paused && !reduceMotion.matches && !hovering && !focusInside && !dragging && selection.length === 0;

		function frame(now: number) {
			raf = 0;
			const dt = last ? Math.min(now - last, 50) / 1000 : 0;
			last = now;
			if (!paused && !reduceMotion.matches) {
				dashTime += dt;
				if (!hovering && !focusInside && !dragging) time += dt;
			}
			if (spinning()) yaw += dt * SPIN;
			if (targetYaw !== null) {
				const delta = angleDelta(yaw, targetYaw);
				if (reduceMotion.matches || Math.abs(delta) < 0.002) {
					yaw = targetYaw;
					targetYaw = null;
				} else yaw += delta * Math.min(1, dt * 5);
			}
			draw();
			if (visible && !document.hidden && moving()) raf = requestAnimationFrame(frame);
			else last = 0;
		}

		const request = () => {
			if (started && visible && !raf) raf = requestAnimationFrame(frame);
		};

		const turnTo = (id: string | undefined) => {
			const node = id ? data!.layout.nodes[id] : undefined;
			if (!node) return;
			targetYaw = yaw + angleDelta(yaw, facingYaw(node));
			request();
		};

		const showTip = (id: string | null) => {
			hot = id;
			if (!id) {
				tip.hidden = true;
			} else {
				const tech = techById.get(id)!;
				tip.replaceChildren(el("strong", "", tech.label), ` · ${plural(tech.projects.length, "proyecto", "proyectos")}`, el("br"), tech.summary);
				tip.hidden = false;
			}
			request();
		};

		// Pointer: hover pauses the spin and shows a description; dragging turns the ring.
		let dragging = false;
		let dragStart: { x: number; yaw: number; id: number } | null = null;
		scene.addEventListener("pointerenter", (event) => {
			if (event.pointerType === "mouse") hovering = true;
		});
		scene.addEventListener("pointerleave", () => {
			hovering = false;
			if (!focusInside) showTip(null);
			request();
		});
		scene.addEventListener("pointerover", (event) => {
			const button = (event.target as HTMLElement).closest<HTMLButtonElement>(".map-node");
			if (button && event.pointerType === "mouse") showTip(button.dataset.tech!);
		});
		scene.addEventListener("pointerdown", (event) => {
			if ((event.target as HTMLElement).closest("button") || event.button !== 0) return;
			dragStart = { x: event.clientX, yaw, id: event.pointerId };
		});
		scene.addEventListener("pointermove", (event) => {
			if (!dragStart || event.pointerId !== dragStart.id) return;
			const dx = event.clientX - dragStart.x;
			if (!dragging && Math.abs(dx) > 4) {
				dragging = true;
				targetYaw = null;
				scene.setPointerCapture(event.pointerId);
				scene.classList.add("is-dragging");
			}
			if (dragging) {
				yaw = dragStart.yaw + dx * (Math.PI / Math.max(300, scene.clientWidth));
				request();
			}
		});
		const endDrag = () => {
			dragStart = null;
			if (!dragging) return;
			dragging = false;
			scene.classList.remove("is-dragging");
			request();
		};
		scene.addEventListener("pointerup", endDrag);
		scene.addEventListener("pointercancel", endDrag);

		// Keyboard: one tab stop; arrows move between nodes, which turn to face the viewer.
		const nodeList = $("[data-stack-nodes]");
		nodeList.addEventListener("keydown", (event) => {
			const index = nodeButtons.indexOf(event.target as HTMLButtonElement);
			if (index < 0) return;
			const next = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: nodeButtons.length - 1 }[event.key];
			if (next === undefined) return;
			event.preventDefault();
			nodeButtons[(next + nodeButtons.length) % nodeButtons.length].focus();
		});
		nodeList.addEventListener("focusin", (event) => {
			const button = event.target as HTMLButtonElement;
			if (!nodeButtons.includes(button)) return;
			focusInside = true;
			nodeButtons.forEach((b) => (b.tabIndex = b === button ? 0 : -1));
			if (!button.matches(":focus-visible")) return; // a click: the panel says the rest
			showTip(button.dataset.tech!);
			turnTo(button.dataset.tech);
		});
		nodeList.addEventListener("focusout", (event) => {
			if (nodeList.contains(event.relatedTarget as Node)) return;
			focusInside = false;
			if (!hovering) showTip(null);
			request();
		});

		const setPaused = (value: boolean) => {
			paused = value;
			motionText.textContent = paused ? "> animar" : "|| pausa";
			motionButton.setAttribute("aria-pressed", String(paused));
			request();
		};
		motionButton.addEventListener("click", () => setPaused(!paused));
		reduceMotion.addEventListener("change", () => setPaused(reduceMotion.matches));
		setPaused(paused);

		document.addEventListener("visibilitychange", request);
		new MutationObserver(() => {
			readPalette();
			request();
		}).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
		new ResizeObserver(() => {
			if (!started) return;
			resize();
			request();
		}).observe(scene);

		// Lazy start: nothing is measured or drawn until the map nears the viewport.
		new IntersectionObserver(
			([entry]) => {
				visible = entry.isIntersecting;
				if (visible && !started) {
					started = true;
					readPalette();
					resize();
				}
				request();
			},
			{ rootMargin: "200px 0px" },
		).observe(scene);

		return {
			onSelection(focusTech?: string) {
				turnTo(focusTech);
				request();
			},
		};
	}
}

document.querySelectorAll<HTMLElement>("[data-stack]").forEach(mount);
