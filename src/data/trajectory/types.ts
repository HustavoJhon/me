/**
 * Types of the education, certificates and events sections (src/data/trajectory/).
 *
 * Facts that appear on a document (titles, issuers, dates, links) live in cv.json and are
 * joined here by URL; these modules add what the documents do not say: what I learned, where
 * I applied it, the technologies. Leave a list empty rather than guessing: empty fields are
 * marked "pendiente" in `astro dev` and hidden in production.
 */
import type { TechId } from "../../lib/tech/index.ts";

/** ASCII logo: block letters (src/lib/ascii/block-font.ts) or hand-drawn lines. */
export type AsciiLogo = { kind: "letters"; text: string; size?: "full" | "half" } | { kind: "art"; lines: readonly string[] };

/** A technology from the registry (with its logo), or a plain name for tools without one. */
export type TechRef = TechId | { label: string };

export interface Link {
	label: string;
	href: string;
}

/* ── Education ─────────────────────────────────────────────────────────── */

/** How I know a technology at a given stage. */
export type StackStatus = "learned" | "project" | "learning";

export const STACK_STATUS: Record<StackStatus, { label: string; marker: string }> = {
	learned: { label: "Aprendido", marker: "●" },
	project: { label: "Usado en proyectos", marker: "◆" },
	learning: { label: "Aprendiendo", marker: "○" },
};

export const STACK_GROUPS = ["Lenguajes", "Backend", "Frontend y diseño", "Datos", "Herramientas", "Metodología"] as const;
export type StackGroup = (typeof STACK_GROUPS)[number];

export interface StackEntry {
	tech: TechRef;
	group: StackGroup;
	status: StackStatus;
	/** Ids of this institution's projects that used it. */
	projects?: string[];
}

/** Something I learned: already applied in real work, or still developing. */
export interface Knowledge {
	text: string;
	status: "applied" | "developing";
}

export interface StudyProject {
	/** Unique within the institution; also the anchor of the project. */
	id: string;
	name: string;
	summary: string;
	course?: string;
	year?: number;
	/** My role, only as the project's own documentation states it. */
	role?: string;
	tech: TechRef[];
	/** Only a public repository or folder. */
	repo?: string;
}

/** What this module adds to a cv.json education entry, matched by `url`. */
export interface InstitutionNotes {
	url: string;
	id: string;
	/** Short name used in headings, e.g. "SENATI". */
	name: string;
	fullName?: string;
	logo: AsciiLogo;
	/** Degree as I state it, e.g. "Técnico en Ingeniería de Software con Inteligencia Artificial". */
	degree: string;
	status: "finished" | "in-progress";
	/** Wording of the status on my CV, e.g. "Egresado". */
	statusNote?: string;
	location?: string;
	/** "Formación": what the programme was for me, first person. */
	training: string;
	knowledge: Knowledge[];
	projects: StudyProject[];
	achievements: string[];
	responsibilities: string[];
	stack: StackEntry[];
}

export interface Institution extends InstitutionNotes {
	area: string;
	studyType: string;
	startYear: number;
	endYear: number;
}

/* ── Platforms and certificates ────────────────────────────────────────── */

export const CERTIFICATE_CATEGORIES = {
	fundamentals: "Fundamentos de programación",
	dotnet: "C# y .NET",
	design: "Diseño y código limpio",
	tools: "Herramientas y entorno",
	automation: "Automatización (RPA)",
} as const;
export type CertificateCategory = keyof typeof CERTIFICATE_CATEGORIES;

export interface PlatformNotes {
	id: string;
	name: string;
	logo: AsciiLogo;
	/** Issuer names used in cv.json for this platform's certificates. */
	issuers: string[];
	/** Public page where the certificates can be checked, only if printed on them or verified. */
	profile?: Link;
	/** Shown when there are no certificates to list. */
	note?: string;
}

export interface Platform extends PlatformNotes {
	count: number;
	/** Categories of its certificates, most frequent first. */
	areas: CertificateCategory[];
}

/** What this module adds to a cv.json certificate, matched by `url`. */
export interface CertificateNotes {
	url: string;
	platform: string;
	category: CertificateCategory;
	/** As printed on the certificate. */
	hours?: number;
	/** Only when the certificate names one. */
	instructor?: string;
	/** What I learned, first person; never the platform's marketing text. */
	summary: string;
	skills: string[];
	tech: TechRef[];
	/** Projects or work where I use it; only real, public or on this site. */
	applied: Link[];
}

export interface Certificate extends CertificateNotes {
	id: string;
	name: string;
	date: string;
	issuer: string;
	isPdf: boolean;
}

/* ── Events ────────────────────────────────────────────────────────────── */

export const EVENT_CATEGORIES = {
	hackathon: "Hackathon",
	congress: "Congreso",
	conference: "Conferencia",
	talk: "Charla o curso corto",
	workshop: "Taller",
	meetup: "Encuentro",
} as const;
export type EventCategory = keyof typeof EVENT_CATEGORIES;

export const PARTICIPATION = {
	attendee: "Asistente",
	participant: "Participante",
	speaker: "Ponente",
	organizer: "Organizador",
	volunteer: "Voluntario",
	other: "Otro",
} as const;
export type Participation = keyof typeof PARTICIPATION;

export interface EventEntry {
	id: string;
	name: string;
	logo?: AsciiLogo;
	/** "2026", "2026-11" or "2026-11-09": only as precise as the source. */
	date: string;
	location?: string;
	organizer?: string;
	category: EventCategory;
	/** Only when a document confirms it. */
	participation?: Participation;
	/** URL of the matching cv.json certificate (PDF or post), when there is one. */
	certificate?: string;
	links: Link[];
	description: string;
	/** What I learned by taking part: the heart of each card. */
	learned: string[];
	topics: string[];
	tech: TechRef[];
	/** Ideas or experiences it gave me. */
	ideas: string[];
	/** How I can apply it in my projects or studies. */
	application: string[];
}
