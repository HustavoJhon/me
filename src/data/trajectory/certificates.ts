/**
 * What each certificate meant for me, matched by `url` to cv.json `certificates` (which keeps
 * the name, issuer and date exactly as printed). Hours are read from the certificates.
 *
 * Summaries stay within what the course title backs: no syllabus copied from the platform, no
 * skills the course did not cover. `applied` only links work that exists: public repositories
 * or the experience shown on this site.
 */
import type { CertificateNotes, Link } from "./types.ts";

const GITHUB = "https://github.com/HustavoJhon";

const CSHARP_REPO: Link = { label: "Repositorio Csharp: ejercicios y proyectos de C# y .NET", href: `${GITHUB}/Csharp` };
const PYTHON_REPO: Link = { label: "Repositorio Python: fundamentos, retos y ejercicios", href: `${GITHUB}/Python` };
const IBIT: Link = { label: "Servicios backend en C# y .NET en iBit", href: "/#section-experiencia" };
const KRYVANTA: Link = { label: "KRYVANTA: API en Python con FastAPI y Polars", href: `${GITHUB}/kryvanta` };

export const certificateNotes: CertificateNotes[] = [
	{
		url: "/certificates/diploma-prework-windows.pdf",
		platform: "platzi",
		category: "tools",
		hours: 10,
		summary:
			"Preparé desde cero un entorno de desarrollo en Windows: la terminal, el editor de código y las herramientas con las que empecé a programar.",
		skills: ["Terminal en Windows", "Instalación y configuración de herramientas de desarrollo", "Editor de código"],
		tech: [{ label: "Windows" }],
		applied: [],
	},
	{
		url: "/certificates/diploma-python-basico.pdf",
		platform: "platzi",
		category: "fundamentals",
		hours: 16,
		summary: "Mis primeros programas en Python: variables, tipos de datos, condicionales, ciclos y funciones.",
		skills: ["Variables y tipos de datos", "Condicionales y ciclos", "Funciones"],
		tech: ["python"],
		applied: [PYTHON_REPO],
	},
	{
		url: "/certificates/diploma-python-fundamentos.pdf",
		platform: "platzi",
		category: "fundamentals",
		hours: 17,
		summary:
			"Reforcé las bases del lenguaje: estructuras de control, funciones y las colecciones de Python (listas, tuplas, diccionarios y conjuntos) para organizar datos.",
		skills: ["Estructuras de control", "Funciones", "Listas, tuplas, diccionarios y conjuntos"],
		tech: ["python"],
		applied: [PYTHON_REPO],
	},
	{
		url: "/certificates/diploma-dart.pdf",
		platform: "platzi",
		category: "fundamentals",
		hours: 13,
		summary: "Aprendí la sintaxis de Dart, el lenguaje de Flutter: tipos, variables, funciones y control de flujo.",
		skills: ["Sintaxis y tipos de Dart", "Funciones", "Control de flujo"],
		tech: ["dart"],
		applied: [],
	},
	{
		url: "/certificates/diploma-python-cs.pdf",
		platform: "platzi",
		category: "fundamentals",
		hours: 18,
		summary:
			"Un curso sobre cómo pensar un problema antes de programarlo: descomponerlo, abstraer lo esencial y expresar la solución como un algoritmo en Python.",
		skills: ["Descomposición de problemas", "Abstracción", "Diseño de algoritmos"],
		tech: ["python"],
		applied: [PYTHON_REPO, KRYVANTA],
	},
	{
		url: "/certificates/diploma-rocketbot-suite-level-1.pdf",
		platform: "rocketbot",
		category: "automation",
		summary: "Primer nivel de Rocketbot Suite, una plataforma de automatización robótica de procesos (RPA): construir robots que ejecutan tareas repetitivas en lugar de una persona.",
		skills: ["Automatización robótica de procesos (RPA)", "Diseño del flujo de un robot"],
		tech: [{ label: "Rocketbot" }],
		applied: [],
	},
	{
		url: "/certificates/diploma-gitgithub.pdf",
		platform: "platzi",
		category: "tools",
		hours: 24,
		summary:
			"Control de versiones con Git y colaboración en GitHub: commits, ramas, fusiones, repositorios remotos y pull requests. Es la herramienta que uso a diario.",
		skills: ["Commits y ramas", "Fusiones y conflictos", "Repositorios remotos", "Pull requests"],
		tech: ["git", "github"],
		applied: [{ label: "Todos mis proyectos públicos en GitHub", href: GITHUB }],
	},
	{
		url: "/certificates/diploma-csharp.pdf",
		platform: "platzi",
		category: "dotnet",
		hours: 12,
		summary: "La base de C#: estructura de un programa de consola, tipos de datos, variables y operadores.",
		skills: ["Tipos de datos y variables", "Operadores", "Programas de consola"],
		tech: ["csharp"],
		applied: [CSHARP_REPO],
	},
	{
		url: "/certificates/diploma-c-sharp-poo.pdf",
		platform: "platzi",
		category: "design",
		hours: 11,
		summary: "Programación orientada a objetos en C#: clases y objetos, encapsulamiento, herencia, polimorfismo e interfaces.",
		skills: ["Clases y objetos", "Encapsulamiento", "Herencia y polimorfismo", "Interfaces"],
		tech: ["csharp"],
		applied: [CSHARP_REPO, IBIT],
	},
	{
		url: "/certificates/diploma-fundamentos-net.pdf",
		platform: "platzi",
		category: "dotnet",
		hours: 12,
		summary: "Cómo funciona la plataforma .NET: el SDK, la CLI de dotnet, los tipos de proyecto y cómo se compila y ejecuta una aplicación.",
		skills: ["SDK y CLI de dotnet", "Tipos de proyecto", "Compilación y ejecución"],
		tech: ["dotnet", "csharp"],
		applied: [CSHARP_REPO, IBIT],
	},
	{
		url: "/certificates/diploma-linq.pdf",
		platform: "platzi",
		category: "dotnet",
		hours: 15,
		summary: "Consultar y transformar colecciones en C# con LINQ: filtrar, proyectar, ordenar, agrupar y agregar datos.",
		skills: ["Filtrado y proyección", "Ordenamiento y agrupación", "Agregaciones"],
		tech: ["csharp", "dotnet"],
		applied: [CSHARP_REPO],
	},
	{
		url: "/certificates/diploma-clean-code-csharp.pdf",
		platform: "platzi",
		category: "design",
		hours: 10,
		summary: "Buenas prácticas para que el código en C# sea fácil de leer y mantener: nombres claros, funciones pequeñas, manejo de errores y formato consistente.",
		skills: ["Nombres descriptivos", "Funciones pequeñas", "Manejo de errores", "Formato consistente"],
		tech: ["csharp"],
		applied: [IBIT],
	},
	{
		url: "/certificates/diploma-solid-csharp-net.pdf",
		platform: "platzi",
		category: "design",
		hours: 16,
		summary:
			"Los cinco principios SOLID aplicados a clases de C#: responsabilidad única, abierto/cerrado, sustitución de Liskov, segregación de interfaces e inversión de dependencias.",
		skills: ["Responsabilidad única", "Abierto/cerrado", "Sustitución de Liskov", "Segregación de interfaces", "Inversión de dependencias"],
		tech: ["csharp", "dotnet"],
		applied: [IBIT],
	},
];
