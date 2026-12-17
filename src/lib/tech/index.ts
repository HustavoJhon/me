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
	siCss,
	siDart,
	siDebian,
	siDocker,
	siDotnet,
	siDrizzle,
	siFastapi,
	siFigma,
	siGit,
	siGithub,
	siGnubash,
	siGo,
	siGooglesheets,
	siHtml5,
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
import type { Tech, TechCategory, TechIcon } from "./types.ts";

export type { Tech, TechCategory, TechIcon } from "./types.ts";

/** Map regions, in display order. */
export const TECH_CATEGORIES: readonly { id: TechCategory; label: string }[] = [
	{ id: "languages", label: "Lenguajes" },
	{ id: "frontend", label: "Frontend e interfaces" },
	{ id: "backend", label: "Backend y APIs" },
	{ id: "data", label: "Datos" },
	{ id: "devops", label: "DevOps y herramientas" },
	{ id: "systems", label: "Sistemas y plataformas" },
];

const simple = ({ path, hex }: SimpleIcon): TechIcon => ({ path, hex, viewBox: "0 0 24 24" });

export const TECH = {
	// Languages
	rust: { label: "Rust", icon: simple(siRust) , category: "languages", summary: "Lenguaje de sistemas con seguridad de memoria; mis herramientas de terminal." },
	typescript: { label: "TypeScript", icon: simple(siTypescript) , category: "languages", summary: "JavaScript con tipos estáticos, en el cliente y en el servidor." },
	javascript: { label: "JavaScript", icon: simple(siJavascript) , category: "languages", summary: "El lenguaje de la web, en el navegador y en Node.js." },
	python: { label: "Python", icon: simple(siPython) , category: "languages", summary: "Lenguaje de scripting y análisis de datos." },
	csharp: { label: "C#", icon: csharp , category: "languages", summary: "Lenguaje orientado a objetos del ecosistema .NET." },
	php: { label: "PHP", icon: simple(siPhp) , category: "languages", summary: "Lenguaje de servidor para aplicaciones web." },
	java: { label: "Java", icon: java , category: "languages", summary: "Lenguaje orientado a objetos de la JVM." },
	go: { label: "Go", icon: simple(siGo) , category: "languages", summary: "Lenguaje compilado y concurrente, sencillo de distribuir." },
	cpp: { label: "C++", icon: simple(siCplusplus) , category: "languages", summary: "Lenguaje de sistemas para algoritmos y estructuras de datos." },
	bash: { label: "Bash", icon: simple(siGnubash), aliases: ["Shell"] , category: "languages", summary: "Shell de Unix para automatizar tareas y scripts." },
	dart: { label: "Dart", icon: simple(siDart), category: "languages", summary: "Lenguaje de Google con tipado estático, base de Flutter." },

	// Frontend
	react: { label: "React", icon: simple(siReact) , category: "frontend", summary: "Biblioteca de componentes para interfaces web." },
	astro: { label: "Astro", icon: simple(siAstro) , category: "frontend", summary: "Framework web orientado al contenido, estático o SSR." },
	tailwind: { label: "Tailwind CSS", icon: simple(siTailwindcss), aliases: ["Tailwind", "TailwindCSS"] , category: "frontend", summary: "Estilos con clases utilitarias." },
	tanstack: { label: "TanStack", icon: simple(siTanstack) , category: "frontend", summary: "Router y gestión de datos asíncronos con tipos." },
	vite: { label: "Vite", icon: simple(siVite) , category: "frontend", summary: "Servidor de desarrollo y empaquetador para el frontend." },
	vue: { label: "Vue", icon: simple(siVuedotjs), aliases: ["Vue.js"] , category: "frontend", summary: "Framework progresivo de componentes." },
	alpine: { label: "Alpine.js", icon: simple(siAlpinedotjs) , category: "frontend", summary: "Interactividad ligera declarada en el HTML." },
	threejs: { label: "Three.js", icon: simple(siThreedotjs) , category: "frontend", summary: "Gráficos 3D con WebGL en el navegador." },
	html: { label: "HTML", icon: simple(siHtml5), aliases: ["HTML5"], category: "frontend", summary: "Estructura y semántica de las páginas web." },
	css: { label: "CSS", icon: simple(siCss), aliases: ["CSS3"], category: "frontend", summary: "Estilos y maquetación de las páginas web." },
	figma: { label: "Figma", icon: simple(siFigma), category: "frontend", summary: "Diseño de interfaces y prototipos." },

	// Backend
	dotnet: { label: ".NET", icon: simple(siDotnet) , category: "backend", summary: "Plataforma de Microsoft para servicios y APIs en C#." },
	laravel: { label: "Laravel", icon: simple(siLaravel) , category: "backend", summary: "Framework MVC de PHP." },
	livewire: { label: "Livewire", icon: simple(siLivewire) , category: "backend", summary: "Componentes dinámicos de Laravel renderizados en el servidor." },
	fastapi: { label: "FastAPI", icon: simple(siFastapi) , category: "backend", summary: "APIs en Python con tipos y validación." },
	hono: { label: "Hono", icon: simple(siHono) , category: "backend", summary: "Framework web ligero sobre estándares web." },
	node: { label: "Node.js", icon: simple(siNodedotjs), aliases: ["Node"] , category: "backend", summary: "Entorno de ejecución de JavaScript en el servidor." },
	bun: { label: "Bun", icon: simple(siBun) , category: "backend", summary: "Runtime de JavaScript con gestor de paquetes y tests." },
	betterauth: { label: "Better Auth", icon: simple(siBetterauth) , category: "backend", summary: "Autenticación para aplicaciones TypeScript." },

	// Data
	postgresql: { label: "PostgreSQL", icon: simple(siPostgresql) , category: "data", summary: "Base de datos relacional." },
	sqlite: { label: "SQLite", icon: simple(siSqlite) , category: "data", summary: "Base de datos embebida en un archivo, local first." },
	mysql: { label: "MySQL", icon: simple(siMysql) , category: "data", summary: "Base de datos relacional." },
	supabase: { label: "Supabase", icon: simple(siSupabase) , category: "data", summary: "PostgreSQL gestionado con autenticación, tiempo real y RLS." },
	drizzle: { label: "Drizzle ORM", icon: simple(siDrizzle), aliases: ["Drizzle"] , category: "data", summary: "ORM de TypeScript con esquemas tipados y migraciones." },
	polars: { label: "Polars", icon: simple(siPolars) , category: "data", summary: "DataFrames rápidos para análisis de datos." },
	googlesheets: { label: "Google Sheets", icon: simple(siGooglesheets) , category: "data", summary: "Hojas de cálculo como almacenamiento mediante su API." },

	// Tools and infrastructure
	git: { label: "Git", icon: simple(siGit) , category: "devops", summary: "Control de versiones." },
	github: { label: "GitHub", icon: simple(siGithub) , category: "devops", summary: "Repositorios, revisión de código y CI." },
	githubapi: { label: "GitHub API", icon: simple(siGithub) , category: "backend", summary: "API pública de GitHub: perfiles, repositorios y contribuciones." },
	docker: { label: "Docker", icon: simple(siDocker) , category: "devops", summary: "Contenedores para empaquetar y desplegar." },
	linux: { label: "Linux", icon: simple(siLinux) , category: "systems", summary: "Sistema operativo: /proc, /sys y la terminal." },
	archlinux: { label: "Arch Linux", icon: simple(siArchlinux) , category: "systems", summary: "Distribución Linux rolling release." },
	debian: { label: "Debian", icon: simple(siDebian) , category: "systems", summary: "Distribución Linux estable." },
	vercel: { label: "Vercel", icon: simple(siVercel) , category: "devops", summary: "Despliegue de sitios y funciones serverless." },
	hyprland: { label: "Hyprland", icon: simple(siHyprland) , category: "systems", summary: "Compositor Wayland con mosaico dinámico." },
	neovim: { label: "Neovim", icon: simple(siNeovim) , category: "devops", summary: "Editor de texto modal en la terminal." },

	// Libraries and services used by projects
	ratatui: { label: "Ratatui", icon: simple(siRatatui) , category: "frontend", summary: "Interfaces de terminal (TUI) en Rust." },
	tmdb: { label: "TMDB", icon: simple(siThemoviedatabase) , category: "backend", summary: "API del catálogo de películas y series The Movie Database." },
	chartjs: { label: "Chart.js", icon: simple(siChartdotjs) , category: "frontend", summary: "Gráficos de datos sobre canvas." },
	leaflet: { label: "Leaflet", icon: simple(siLeaflet) , category: "frontend", summary: "Mapas interactivos en la web." },
} as const satisfies Record<string, Tech>;

export type TechId = keyof typeof TECH;

const normalize = (name: string) => name.trim().toLowerCase();

const ID_BY_NAME = new Map<string, TechId>();
for (const [id, tech] of Object.entries(TECH) as [TechId, Tech][]) {
	for (const name of [id, tech.label, ...(tech.aliases ?? [])]) ID_BY_NAME.set(normalize(name), id);
}

/** Looks a technology up by id, label or alias, ignoring case. */
export function findTech(name: string): Tech | undefined {
	const id = ID_BY_NAME.get(normalize(name));
	return id && TECH[id];
}

/** The stable id of a technology given by id, label or alias, ignoring case. */
export function findTechId(name: string): TechId | undefined {
	return ID_BY_NAME.get(normalize(name));
}

export const isTechId = (value: unknown): value is TechId => typeof value === "string" && Object.hasOwn(TECH, value);
