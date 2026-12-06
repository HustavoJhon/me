/**
 * Every technology the site can show with its logo: skills (cv.json), work experience and
 * project stacks. Logos come from Simple Icons (CC0) and, where Simple Icons has none, from
 * Devicon (see devicon.ts). Add an entry here once and use its id or label everywhere else.
 */
import type { SimpleIcon } from "simple-icons";
import {
	siAlpinedotjs,
	siArchlinux,
	siAstro,
	siBetterauth,
	siBun,
	siChartdotjs,
	siCplusplus,
	siDebian,
	siDocker,
	siDotnet,
	siDrizzle,
	siFastapi,
	siGit,
	siGithub,
	siGnubash,
	siGo,
	siGooglesheets,
	siHyprland,
	siJavascript,
	siLaravel,
	siLeaflet,
	siLinux,
	siLivewire,
	siMysql,
	siNeovim,
	siNodedotjs,
	siPhp,
	siPolars,
	siPostgresql,
	siPython,
	siRatatui,
	siReact,
	siRust,
	siSqlite,
	siSupabase,
	siTailwindcss,
	siTanstack,
	siThemoviedatabase,
	siThreedotjs,
	siTypescript,
	siVercel,
	siVite,
	siVuedotjs,
	siHono,
} from "simple-icons";
import { csharp, java } from "./devicon.ts";
import type { Tech, TechIcon } from "./types.ts";

export type { Tech, TechIcon } from "./types.ts";

const simple = ({ path, hex }: SimpleIcon): TechIcon => ({ path, hex, viewBox: "0 0 24 24" });

export const TECH = {
	// Languages
	rust: { label: "Rust", icon: simple(siRust) },
	typescript: { label: "TypeScript", icon: simple(siTypescript) },
	javascript: { label: "JavaScript", icon: simple(siJavascript) },
	python: { label: "Python", icon: simple(siPython) },
	csharp: { label: "C#", icon: csharp },
	php: { label: "PHP", icon: simple(siPhp) },
	java: { label: "Java", icon: java },
	go: { label: "Go", icon: simple(siGo) },
	cpp: { label: "C++", icon: simple(siCplusplus) },
	bash: { label: "Bash", icon: simple(siGnubash), aliases: ["Shell"] },

	// Frontend
	react: { label: "React", icon: simple(siReact) },
	astro: { label: "Astro", icon: simple(siAstro) },
	tailwind: { label: "Tailwind CSS", icon: simple(siTailwindcss), aliases: ["Tailwind", "TailwindCSS"] },
	tanstack: { label: "TanStack", icon: simple(siTanstack) },
	vite: { label: "Vite", icon: simple(siVite) },
	vue: { label: "Vue", icon: simple(siVuedotjs), aliases: ["Vue.js"] },
	alpine: { label: "Alpine.js", icon: simple(siAlpinedotjs) },
	threejs: { label: "Three.js", icon: simple(siThreedotjs) },

	// Backend
	dotnet: { label: ".NET", icon: simple(siDotnet) },
	laravel: { label: "Laravel", icon: simple(siLaravel) },
	livewire: { label: "Livewire", icon: simple(siLivewire) },
	fastapi: { label: "FastAPI", icon: simple(siFastapi) },
	hono: { label: "Hono", icon: simple(siHono) },
	node: { label: "Node.js", icon: simple(siNodedotjs), aliases: ["Node"] },
	bun: { label: "Bun", icon: simple(siBun) },
	betterauth: { label: "Better Auth", icon: simple(siBetterauth) },

	// Data
	postgresql: { label: "PostgreSQL", icon: simple(siPostgresql) },
	sqlite: { label: "SQLite", icon: simple(siSqlite) },
	mysql: { label: "MySQL", icon: simple(siMysql) },
	supabase: { label: "Supabase", icon: simple(siSupabase) },
	drizzle: { label: "Drizzle ORM", icon: simple(siDrizzle), aliases: ["Drizzle"] },
	polars: { label: "Polars", icon: simple(siPolars) },
	googlesheets: { label: "Google Sheets", icon: simple(siGooglesheets) },

	// Tools and infrastructure
	git: { label: "Git", icon: simple(siGit) },
	github: { label: "GitHub", icon: simple(siGithub) },
	githubapi: { label: "GitHub API", icon: simple(siGithub) },
	docker: { label: "Docker", icon: simple(siDocker) },
	linux: { label: "Linux", icon: simple(siLinux) },
	archlinux: { label: "Arch Linux", icon: simple(siArchlinux) },
	debian: { label: "Debian", icon: simple(siDebian) },
	vercel: { label: "Vercel", icon: simple(siVercel) },
	hyprland: { label: "Hyprland", icon: simple(siHyprland) },
	neovim: { label: "Neovim", icon: simple(siNeovim) },

	// Libraries and services used by projects
	ratatui: { label: "Ratatui", icon: simple(siRatatui) },
	tmdb: { label: "TMDB", icon: simple(siThemoviedatabase) },
	chartjs: { label: "Chart.js", icon: simple(siChartdotjs) },
	leaflet: { label: "Leaflet", icon: simple(siLeaflet) },
} as const satisfies Record<string, Tech>;

export type TechId = keyof typeof TECH;

const normalize = (name: string) => name.trim().toLowerCase();

const BY_NAME = new Map<string, Tech>();
for (const [id, tech] of Object.entries(TECH) as [string, Tech][]) {
	for (const name of [id, tech.label, ...(tech.aliases ?? [])]) BY_NAME.set(normalize(name), tech);
}

/** Looks a technology up by id, label or alias, ignoring case. */
export function findTech(name: string): Tech | undefined {
	return BY_NAME.get(normalize(name));
}
