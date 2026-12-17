/**
 * Congresses, hackathons, talks and other events. An event with a certificate in cv.json
 * points to it with `certificate` (its URL), so the certificate is listed once, here.
 *
 * `participation` only when a document confirms it. `learned`, `ideas` and `application` are
 * mine to write: leave them empty until then (they show as pending in development).
 */
import type { EventEntry } from "./types.ts";

export const events: EventEntry[] = [
	{
		id: "hackaton-quipu-2026",
		name: "Hackatón Global del Quipu 2026",
		logo: { kind: "art", lines: ["━━┯━━┯━━┯━━", "  ●  │  ●  ", "  │  ●  │  ", "  ●  ╵  ●  "] },
		date: "2026",
		category: "hackathon",
		// KRYVANTA was built for it with the hackathon's dataset (README of the repository).
		participation: "participant",
		links: [{ label: "Código de KRYVANTA", href: "https://github.com/HustavoJhon/kryvanta" }],
		description:
			"Hackatón sobre los quipus andinos. Participé en equipo con KRYVANTA, una plataforma de investigación computacional de quipus sobre el conjunto de datos de la hackatón y el Open Khipu Repository, con API en Python y visualización en React y three.js.",
		learned: [
			"Separar lo que dicen los datos de lo que interpreto: datos observados, resultados estadísticos, hipótesis y especulación van en capas distintas.",
			"Contrastar cada patrón con modelos nulos antes de presentarlo como hallazgo.",
			"Hacer experimentos reproducibles, con manifiestos que se verifican por hash.",
		],
		topics: ["Quipus y Open Khipu Repository", "Estadística frente a modelos nulos", "Ciencia de datos reproducible", "Visualización 3D"],
		tech: ["python", "fastapi", "polars", "react", "typescript", "threejs"],
		ideas: [],
		application: [],
	},
	{
		id: "space-apps-cusco-2024",
		name: "NASA Space Apps Challenge — Cusco",
		logo: { kind: "art", lines: ["    .-\"\"-.    ", "-==(  ()  )==-", "    '-..-'    "] },
		date: "2024-10-05",
		location: "Cusco, Perú",
		category: "hackathon",
		certificate: "https://www.linkedin.com/posts/hustavojhon_me-alegra-contaros-que-he-obtenido-un-nuevo-activity-7249443391430692866-BYOY?utm_source=share&utm_medium=member_desktop",
		links: [],
		description: "Sede Cusco del International Space Apps Challenge, la hackathon de la NASA en la que equipos proponen soluciones a retos planteados con datos abiertos de la agencia.",
		learned: [],
		topics: [],
		tech: [],
		ideas: [],
		application: [],
	},
	{
		id: "cip-cusco-excelencia-operativa-2024",
		name: "Excelencia operativa en las empresas a través de la mejora continua de sus procesos",
		logo: { kind: "letters", text: "CIP", size: "half" },
		date: "2024-09-19",
		location: "Cusco, Perú",
		organizer: "Instituto de Estudios Profesionales de Ingeniería (IEPI), Colegio de Ingenieros del Perú, Consejo Departamental Cusco",
		category: "talk",
		participation: "attendee",
		certificate: "/certificates/certificado-cip-cusco-excelencia-operativa.pdf",
		links: [],
		description: "Curso de dos horas académicas del Colegio de Ingenieros del Perú en Cusco sobre cómo las empresas alcanzan la excelencia operativa mejorando sus procesos de forma continua.",
		learned: [],
		topics: ["Excelencia operativa", "Mejora continua de procesos"],
		tech: [],
		ideas: [],
		application: [],
	},
];
