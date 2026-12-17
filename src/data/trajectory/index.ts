/**
 * Education, certificates, platforms and events as the page shows them: the notes of this
 * folder joined with cv.json, which the caller passes in (so tests can use any data).
 * A note that points to nothing in cv.json throws: the build fails instead of showing it.
 */
import { yearOf } from "../../lib/date.ts";
import { TECH, type TechIcon } from "../../lib/tech/index.ts";
import { certificateNotes } from "./certificates.ts";
import { institutionNotes } from "./education.ts";
import { events as eventEntries } from "./events.ts";
import { platformNotes } from "./platforms.ts";
import type { Certificate, CertificateCategory, EventEntry, Institution, Platform, TechRef } from "./types.ts";

export * from "./types.ts";

/** The fields of cv.json these sections read. */
export interface CvCertificate {
	name: string;
	date: string;
	issuer: string;
	url: string;
}

export interface CvEducation {
	url: string;
	area: string;
	studyType: string;
	startDate: string;
	endDate: string | null;
}

const isPdf = (url: string) => /\.pdf$/i.test(url);
const idOf = (url: string) => url.replace(/\.pdf$/i, "").split("/").pop()!;
/** Newest first; partial dates ("2026") sort as the start of their period. */
const byDateDesc = <T extends { date: string }>(a: T, b: T) => b.date.localeCompare(a.date);

/** Institutions in the order they were studied. */
export function buildInstitutions(cv: readonly CvEducation[]): Institution[] {
	return institutionNotes
		.map((notes) => {
			const entry = cv.find(({ url }) => url === notes.url);
			if (!entry) throw new Error(`education: ${notes.id} has no cv.json entry with url ${notes.url}`);
			return {
				...notes,
				area: entry.area,
				studyType: entry.studyType,
				startYear: yearOf(entry.startDate),
				endYear: entry.endDate ? yearOf(entry.endDate) : new Date().getFullYear(),
			};
		})
		.sort((a, b) => a.startYear - b.startYear);
}

/** Certificates from learning platforms, newest first. */
export function buildCertificates(cv: readonly CvCertificate[]): Certificate[] {
	return certificateNotes
		.map((notes) => {
			const entry = cv.find(({ url }) => url === notes.url);
			if (!entry) throw new Error(`certificates: no cv.json certificate with url ${notes.url}`);
			if (!platformNotes.some(({ id }) => id === notes.platform)) throw new Error(`certificates: unknown platform ${notes.platform}`);
			return { ...notes, id: idOf(notes.url), name: entry.name, date: entry.date, issuer: entry.issuer, isPdf: isPdf(notes.url) };
		})
		.sort((a, b) => byDateDesc(a, b) || a.name.localeCompare(b.name, "es"));
}

/** Every platform, with its certificate count and areas; those with certificates first. */
export function buildPlatforms(certificates: readonly Certificate[]): Platform[] {
	return platformNotes
		.map((notes) => {
			const own = certificates.filter(({ platform }) => platform === notes.id);
			const tally = new Map<CertificateCategory, number>();
			for (const { category } of own) tally.set(category, (tally.get(category) ?? 0) + 1);
			const areas = [...tally.entries()].sort((a, b) => b[1] - a[1]).map(([category]) => category);
			return { ...notes, count: own.length, areas };
		})
		.sort((a, b) => Number(b.count > 0) - Number(a.count > 0));
}

export interface EventView extends EventEntry {
	/** The cv.json certificate behind `certificate`, when there is one. */
	evidence?: { href: string; isPdf: boolean; name: string };
}

/** Events, newest first. */
export function buildEvents(cv: readonly CvCertificate[]): EventView[] {
	return eventEntries
		.map((event) => {
			if (!event.certificate) return { ...event };
			const entry = cv.find(({ url }) => url === event.certificate);
			if (!entry) throw new Error(`events: ${event.id} points to no cv.json certificate (${event.certificate})`);
			return { ...event, evidence: { href: entry.url, isPdf: isPdf(entry.url), name: entry.name } };
		})
		.sort(byDateDesc);
}

/** cv.json certificates that neither certificates.ts nor events.ts describe. */
export function undescribedCertificates(cv: readonly CvCertificate[]): CvCertificate[] {
	const used = new Set([...certificateNotes.map(({ url }) => url), ...eventEntries.flatMap(({ certificate }) => (certificate ? [certificate] : []))]);
	return cv.filter(({ url }) => !used.has(url));
}

/** Certificates obtained while studying at an institution (by year). */
export const certificatesDuring = (institution: Institution, certificates: readonly Certificate[]) =>
	certificates.filter(({ date }) => yearOf(date) >= institution.startYear && yearOf(date) <= institution.endYear);

/** Distinct years, newest first. */
export const yearsOf = (items: readonly { date: string }[]) => [...new Set(items.map(({ date }) => yearOf(date)))].sort((a, b) => b - a);

/** Display name and logo of a technology reference; plain names have no logo. */
export function resolveTech(ref: TechRef): { label: string; icon?: TechIcon } {
	return typeof ref === "string" ? { label: TECH[ref].label, icon: TECH[ref].icon } : { label: ref.label };
}
