/**
 * Institutions, matched by `url` to the education entries of cv.json (dates, area, study type).
 *
 * Sources: CV 2024 (doc/cv/2024.pdf), the public repositories linked from each project and
 * cv.json. Nothing here is inferred: a field without a source stays empty and the page marks
 * it as pending in development.
 */
import type { InstitutionNotes } from "./types.ts";

const GITHUB = "https://github.com/HustavoJhon";
const UNIVERSITY_REPO = `${GITHUB}/university`;

export const institutionNotes: InstitutionNotes[] = [
	{
		url: "https://ucontinental.edu.pe/",
		id: "continental",
		name: "Universidad Continental",
		logo: { kind: "letters", text: "UC" },
		degree: "Bachillerato en Ingeniería de Sistemas e Informática",
		status: "in-progress",
		location: "Cusco",
		training:
			"Estudio Ingeniería de Sistemas e Informática desde 2024. La universidad me da la base teórica que no tenía como técnico: matemática, algoritmos, estructuras de datos y bases de datos, trabajada en proyectos de equipo con informe, diagramas y exposición.",
		knowledge: [
			{ status: "applied", text: "Estructuras de datos dinámicas en C++: listas enlazadas, colas de prioridad y pilas (ZOLYR)." },
			{ status: "applied", text: "Árboles binarios de búsqueda: inserción, búsqueda, eliminación por sucesor inorden y recorridos (ABB Mitológico)." },
			{ status: "applied", text: "Data Warehouse en estrella, ETL incremental con MERGE y consultas OLAP en SQL Server (proyecto final de Base de Datos 2)." },
			{ status: "developing", text: "Matemática discreta: lógica proposicional y progresiones." },
			{ status: "developing", text: "Programación orientada a objetos en Java." },
			{ status: "developing", text: "Algoritmos en Python con problemas de Project Euler." },
		],
		projects: [
			{
				id: "bd2-akil",
				name: "Proyecto final de Base de Datos 2",
				course: "Base de Datos 2",
				year: 2026,
				summary:
					"Base de datos de una empresa de transporte de encomiendas en cinco fases: tablas en 3FN con índices, seguridad con roles y cifrado AES-256, auditoría y backups cifrados, Data Warehouse con ETL y consultas OLAP.",
				role: "Data Warehouse, ETL y OLAP; entrega, cierre de la exposición y demo técnica",
				tech: [{ label: "SQL Server" }, "docker"],
				repo: `${UNIVERSITY_REPO}/tree/main/resources/development/Sql/ProyectoFinal_Grupo06`,
			},
			{
				id: "abb-mitologico",
				name: "ABB Mitológico",
				course: "Estructura de Datos",
				year: 2025,
				summary:
					"Árbol binario de búsqueda en C++ que ordena la genealogía de la mitología griega con una clave compuesta de año y mes, valida las entradas y dibuja el árbol en ASCII.",
				role: "Líder de proyecto y desarrollo backend",
				tech: ["cpp"],
				repo: `${GITHUB}/tree`,
			},
			{
				id: "zolyr",
				name: "ZOLYR",
				summary:
					"Simulación de la atención de clientes en un banco: lista enlazada como registro de clientes, cola de prioridad para los turnos y pila para revertir transacciones, en módulos separados y con Docker.",
				role: "Líder de proyecto y backend",
				tech: ["cpp", "docker", { label: "Quarto" }],
				repo: `${UNIVERSITY_REPO}/tree/main/resources/development/C%2B%2B/project/zolyr`,
			},
		],
		achievements: [],
		responsibilities: [
			"Lideré dos proyectos de equipo en C++ (ZOLYR y ABB Mitológico) y me encargué de su backend.",
			"En el proyecto final de Base de Datos 2 desarrollé la parte de Data Warehouse, ETL y OLAP, cerré la exposición y fui responsable de la demo técnica.",
		],
		stack: [
			{ tech: "cpp", group: "Lenguajes", status: "project", projects: ["zolyr", "abb-mitologico"] },
			{ tech: "java", group: "Lenguajes", status: "learning" },
			{ tech: { label: "SQL Server" }, group: "Datos", status: "project", projects: ["bd2-akil"] },
			{ tech: "docker", group: "Herramientas", status: "project", projects: ["zolyr", "bd2-akil"] },
			{ tech: { label: "Quarto" }, group: "Herramientas", status: "project", projects: ["zolyr"] },
		],
	},
	{
		url: "https://www.senati.edu.pe/",
		id: "senati",
		name: "SENATI",
		fullName: "Servicio Nacional de Adiestramiento en Trabajo Industrial",
		logo: { kind: "letters", text: "SENATI" },
		degree: "Técnico en Ingeniería de Software con Inteligencia Artificial",
		status: "finished",
		statusNote: "Egresado",
		location: "Cusco",
		training:
			"Mi primera formación formal en desarrollo de software. En SENATI pasé de los fundamentos a construir aplicaciones web completas con base de datos, documentadas con UML y organizadas con Scrum. En paralelo empecé a trabajar en desarrollo web y a completar mis primeros cursos de Python en Platzi.",
		knowledge: [
			{ status: "applied", text: "Desarrollo web con PHP y Laravel: operaciones CRUD sobre MySQL." },
			{ status: "applied", text: "Maquetación con HTML, CSS y JavaScript." },
			{ status: "applied", text: "Modelado del sistema con UML antes de programarlo." },
			{ status: "applied", text: "Trabajo por iteraciones con Scrum." },
			{ status: "applied", text: "Diseño de interfaces en Figma." },
			{ status: "applied", text: "Entorno de desarrollo con Docker y control de versiones con Git." },
		],
		projects: [
			{
				id: "crud-laravel",
				name: "crud-laravel",
				summary: "Sistema para una institución educativa que gestiona el registro de estudiantes con operaciones CRUD (crear, leer, actualizar y eliminar).",
				tech: ["php", "laravel", "javascript", "html", "css", "mysql", "docker", "git", "figma", { label: "UML" }, { label: "Scrum" }],
			},
		],
		achievements: ["Egresé como profesional técnico."],
		responsibilities: [],
		stack: [
			{ tech: "php", group: "Lenguajes", status: "project", projects: ["crud-laravel"] },
			{ tech: "javascript", group: "Lenguajes", status: "project", projects: ["crud-laravel"] },
			{ tech: "laravel", group: "Backend", status: "project", projects: ["crud-laravel"] },
			{ tech: "html", group: "Frontend y diseño", status: "project", projects: ["crud-laravel"] },
			{ tech: "css", group: "Frontend y diseño", status: "project", projects: ["crud-laravel"] },
			{ tech: "figma", group: "Frontend y diseño", status: "project", projects: ["crud-laravel"] },
			{ tech: "mysql", group: "Datos", status: "project", projects: ["crud-laravel"] },
			{ tech: "docker", group: "Herramientas", status: "project", projects: ["crud-laravel"] },
			{ tech: "git", group: "Herramientas", status: "project", projects: ["crud-laravel"] },
			{ tech: { label: "UML" }, group: "Metodología", status: "project", projects: ["crud-laravel"] },
			{ tech: { label: "Scrum" }, group: "Metodología", status: "project", projects: ["crud-laravel"] },
		],
	},
];
