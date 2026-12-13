/**
 * Projects shown on the site, curated by hand from public GitHub repositories.
 *
 * Nothing here is fetched at build time: every field was checked against the repository
 * (README, manifests, topics) and should be re-checked when a project changes. Do not add
 * star counts, metrics or demos that cannot be verified. To add a project, append an entry;
 * `tech` ids come from src/lib/tech/index.ts and images live in public/projects/.
 * `mascot` is optional and decorative: use it sparingly, where the character fits the project.
 */
import type { MascotInput } from "../lib/ascii/mascots/registry.ts";
import type { TechId } from "../lib/tech/index.ts";

export const PROJECT_CATEGORIES = ["Terminal y CLI", "Web", "Ciencia de datos", "Plantillas y entorno", "Académico"] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export interface ProjectImage {
	/** Path under public/, e.g. "/projects/sentri.webp". */
	src: string;
	alt: string;
	width: number;
	height: number;
}

export interface Project {
	/** Repository name; unique. */
	id: string;
	name: string;
	description: string;
	/** Up to three concrete points, taken from the repository. */
	highlights: string[];
	category: ProjectCategory;
	tech: TechId[];
	repo: string;
	/** Only a deployment that is online and belongs to the project. */
	demo?: string;
	/** Only a real screenshot or recording frame of the project. */
	image?: ProjectImage;
	/** Only when the repository states it; `source` is where it does. */
	status?: { label: string; source: string };
	/** Featured projects are listed first and on the home page. */
	featured?: boolean;
	/**
	 * ASCII mascot shown in the card's preview strip when there is no screenshot (a real image
	 * always wins): an id such as "pacman", or a full configuration.
	 */
	mascot?: MascotInput;
}

const GITHUB = "https://github.com/HustavoJhon";

export const projects: Project[] = [
	{
		id: "sentri",
		name: "SENTRI",
		description:
			"Radar personal de oportunidades en la terminal: reúne becas, hackathons, cursos, empleos, voluntariados, eventos y proyectos open source en un solo feed y explica por qué recomienda cada uno.",
		highlights: [
			"Puntuación explicable según intereses, ubicación, modalidad y fechas límite",
			"Conectores independientes: RSS/Atom, iCalendar, GitHub, Hacker News, Devpost y más",
			"Local first: SQLite embebido, sin cuentas ni servicios en la nube",
		],
		category: "Terminal y CLI",
		tech: ["rust", "ratatui", "sqlite"],
		repo: `${GITHUB}/sentri`,
		image: {
			src: "/projects/sentri.webp",
			alt: "Dashboard de SENTRI en la terminal con contadores, recomendaciones, próximas fechas y noticias",
			width: 960,
			height: 590,
		},
		status: { label: "En desarrollo activo", source: `${GITHUB}/sentri#readme` },
		featured: true,
	},
	{
		id: "watchus",
		name: "WatchUs",
		description:
			"Aplicación web para ver películas y series en pareja o por cuenta propia: dos listas ordenadas, el estado de cada persona y el progreso de cada serie por episodio.",
		highlights: [
			"Listas Hogar y Para mí con colas reordenables con ratón, táctil o teclado",
			"Los cambios de la lista compartida llegan a la pareja en tiempo real",
			"Catálogo de TMDB y datos protegidos con políticas RLS en Supabase",
		],
		category: "Web",
		tech: ["react", "typescript", "tanstack", "supabase", "tailwind", "tmdb", "vite", "vercel"],
		repo: `${GITHUB}/watchus`,
		demo: "https://watchus-orcin.vercel.app",
		image: {
			src: "/projects/watchus.webp",
			alt: "Lista Hogar de WatchUs: cola ordenada con la posición, el estado y el progreso de cada título",
			width: 960,
			height: 445,
		},
		featured: true,
	},
	{
		id: "kryvanta",
		name: "KRYVANTA",
		description:
			"Plataforma de investigación computacional de quipus sobre el Open Khipu Repository, con experimentos estadísticos reproducibles y visualización interactiva. Creada para la Hackatón Global del Quipu 2026.",
		highlights: [
			"Separa datos observados, resultados frente a modelos nulos, hipótesis y especulación",
			"Experimentos reproducibles con manifiestos verificables por hash",
			"API en FastAPI y frontend en React con visualizaciones en three.js",
		],
		category: "Ciencia de datos",
		tech: ["python", "fastapi", "polars", "react", "typescript", "threejs", "vite", "tailwind"],
		repo: `${GITHUB}/kryvanta`,
		featured: true,
	},
	{
		id: "ghfetch",
		name: "ghfetch",
		description: "Resumen de tu perfil de GitHub y de tu sistema al estilo Fastfetch, con tema Gruvbox oscuro.",
		highlights: [
			"Avatar como imagen real en kitty, sixel e iTerm2, con alternativa en texto",
			"Calendario de contribuciones con totales y rachas",
			"Lee el sistema desde /proc y /sys y usa caché cuando no hay conexión",
		],
		category: "Terminal y CLI",
		tech: ["rust", "githubapi", "linux"],
		repo: `${GITHUB}/ghfetch`,
		image: {
			src: "/projects/ghfetch.webp",
			alt: "Salida de ghfetch: avatar, estadísticas de GitHub e información del sistema",
			width: 890,
			height: 345,
		},
		featured: true,
	},
	{
		id: "basic",
		name: "BASIC",
		description: "Vault de conocimiento en Markdown con una aplicación de terminal propia para indexar, explorar, buscar, repasar y practicar programación.",
		highlights: [
			"Markdown como fuente de verdad; SQLite solo como índice y registro de estado",
			"Búsqueda de texto completo con FTS5, insensible a acentos",
			"Repaso espaciado tipo SM-2, Pomodoro y Code Lab con ejercicios de C#",
		],
		category: "Terminal y CLI",
		tech: ["rust", "ratatui", "sqlite"],
		repo: `${GITHUB}/basic`,
		featured: true,
		mascot: "pacman",
	},
	{
		id: "wasiyuq",
		name: "WASIYUQ",
		description:
			"Plataforma de adopción responsable de mascotas para Cusco que conecta adoptantes, organizaciones de rescate y mascotas con procesos transparentes y seguimiento posterior a la adopción.",
		highlights: [
			"Monolito modular en Bun y TypeScript, con un módulo por dominio",
			"API en Hono, PostgreSQL con Drizzle ORM y web en React con TanStack",
			"Pruebas unitarias, de integración y E2E con Playwright",
		],
		category: "Web",
		tech: ["bun", "typescript", "hono", "postgresql", "drizzle", "react", "tanstack", "vite", "tailwind"],
		repo: `${GITHUB}/wasiyuq`,
		status: { label: "En reconstrucción", source: `${GITHUB}/wasiyuq#readme` },
		featured: true,
	},
	{
		id: "fade",
		name: "FADE",
		description: "Sistema de gestión integral para barberías: reservas en línea, panel de administración, portal de barberos y área de clientes.",
		highlights: [
			"Componentes dinámicos con Livewire y Alpine.js",
			"Calendario de citas con FullCalendar y estadísticas con Chart.js",
			"Reportes exportables a PDF y Excel",
		],
		category: "Web",
		tech: ["laravel", "php", "livewire", "mysql", "tailwind", "alpine", "chartjs", "vite"],
		repo: `${GITHUB}/fade`,
	},
	{
		id: "agrovelas-astro",
		name: "AGROVELAS",
		description:
			"Sistema de gestión ganadera con panel de control, trazabilidad animal, sanidad, reproducción, esquila, contabilidad, alertas y mapa IoT.",
		highlights: ["Astro en modo SSR con funciones serverless en Vercel", "Google Sheets como base de datos", "Gráficos con Chart.js y mapas con Leaflet"],
		category: "Web",
		tech: ["astro", "typescript", "googlesheets", "chartjs", "leaflet", "vercel"],
		repo: `${GITHUB}/agrovelas-astro`,
		demo: "https://agrovelas-astro.vercel.app",
	},
	{
		id: "cosmetologia",
		name: "cosmetologia",
		description: "Sitio web estático para cosmetología construido con Astro y Tailwind CSS.",
		highlights: ["Generación estática con Astro", "Diseño responsive con Tailwind CSS", "Despliegue en Vercel"],
		category: "Web",
		tech: ["astro", "tailwind", "vercel"],
		repo: `${GITHUB}/cosmetologia`,
		demo: "https://cosmetologia-gamma.vercel.app",
	},
	{
		id: "ruwaqmaqui",
		name: "RUWAQMAQUI",
		description:
			"Plantilla full-stack en un monorepo: React con TanStack Router en el cliente, API en Hono sobre Bun, autenticación con Better Auth y SQLite con Drizzle ORM.",
		highlights: ["Autenticación con correo y contraseña mediante Better Auth", "Rutas por archivo con TanStack Router", "Imagen Docker y Docker Compose"],
		category: "Plantillas y entorno",
		tech: ["bun", "typescript", "react", "tanstack", "hono", "sqlite", "drizzle", "betterauth", "vite", "docker"],
		repo: `${GITHUB}/ruwaqmaqui`,
	},
	{
		id: "dotfiles",
		name: "dotfiles",
		description: "Dotfiles para Linux con un instalador TUI escrito en Go y una edición para Omarchy.",
		highlights: [
			"Instalador TUI en Go: nada se sobrescribe sin copia de seguridad",
			"Módulo Omarchy con overrides de Hyprland en Lua, barra y temas propios",
			"Configuración de Neovim, tmux y zsh",
		],
		category: "Plantillas y entorno",
		tech: ["go", "bash", "hyprland", "neovim", "archlinux"],
		repo: `${GITHUB}/dotfiles`,
	},
	{
		id: "university",
		name: "university",
		description: "Proyectos y código desarrollados durante mi formación universitaria en Ingeniería de Sistemas.",
		highlights: ["Algoritmos y estructuras de datos en C++", "Programación orientada a objetos", "Matemáticas computacionales"],
		category: "Académico",
		tech: ["cpp", "python", "java"],
		repo: `${GITHUB}/university`,
	},
];

/** Featured projects on the home page: two rows of three on desktop. */
export const HOME_PROJECTS = 6;

/** Featured first, keeping the curated order inside each group. */
export const sortedProjects = (list: readonly Project[] = projects): Project[] =>
	[...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

export const featuredProjects = (list: readonly Project[] = projects): Project[] => list.filter((project) => project.featured);
