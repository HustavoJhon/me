import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { renderBlockText } from "../../lib/ascii/block-font.ts";
import { isTechId } from "../../lib/tech/index.ts";
import { certificateNotes } from "./certificates.ts";
import { events } from "./events.ts";
import {
	CERTIFICATE_CATEGORIES,
	EVENT_CATEGORIES,
	PARTICIPATION,
	STACK_GROUPS,
	buildCertificates,
	buildEvents,
	buildInstitutions,
	buildPlatforms,
	certificatesDuring,
	undescribedCertificates,
	type AsciiLogo,
	type CvCertificate,
	type CvEducation,
	type Link,
	type TechRef,
} from "./index.ts";

const cv = JSON.parse(readFileSync(new URL("../../../cv.json", import.meta.url), "utf8")) as { certificates: CvCertificate[]; education: CvEducation[] };
const publicDir = new URL("../../../public/", import.meta.url);

const certificates = buildCertificates(cv.certificates);
const platforms = buildPlatforms(certificates);
const institutions = buildInstitutions(cv.education);
const eventViews = buildEvents(cv.certificates);

const assertTech = (refs: readonly TechRef[], where: string) => {
	for (const ref of refs) {
		if (typeof ref === "string") assert.ok(isTechId(ref), `${where}: unknown tech id "${ref}"`);
		else assert.ok(ref.label.trim().length > 0, `${where}: empty tech label`);
	}
};

const assertLinks = (links: readonly Link[], where: string) => {
	for (const { label, href } of links) {
		assert.ok(label.trim(), `${where}: link without label`);
		assert.match(href, /^(https:\/\/|\/)/, `${where}: ${href} must be https or a site path`);
	}
};

const assertLogo = (logo: AsciiLogo, where: string) => {
	const lines = logo.kind === "letters" ? renderBlockText(logo.text, logo.size) : logo.lines;
	assert.ok(lines.length > 0, `${where}: empty logo`);
	const width = [...lines[0]].length;
	assert.ok(width <= 40, `${where}: logo wider than 40 cells overflows small screens`);
	for (const line of lines) assert.equal([...line].length, width, `${where}: logo lines must share a width`);
};

test("every cv.json certificate is described once, as a course or as an event", () => {
	assert.deepEqual(undescribedCertificates(cv.certificates), []);
	const urls = [...certificateNotes.map(({ url }) => url), ...events.flatMap(({ certificate }) => (certificate ? [certificate] : []))];
	assert.equal(new Set(urls).size, urls.length, "a certificate is described twice");
});

test("every certificate PDF exists, and every PDF in public/certificates is listed", () => {
	const listed = cv.certificates.map(({ url }) => url).filter((url) => url.endsWith(".pdf"));
	for (const url of listed) assert.ok(existsSync(new URL(url.slice(1), publicDir)), `${url} is missing from public/`);
	for (const file of readdirSync(new URL("certificates/", publicDir))) {
		assert.ok(listed.includes(`/certificates/${file}`), `public/certificates/${file} is not in cv.json`);
	}
});

test("certificates carry their own description, skills and valid technologies", () => {
	assert.equal(certificates.length, certificateNotes.length);
	for (const certificate of certificates) {
		assert.ok(certificate.summary.length >= 40, `${certificate.id}: summary too short`);
		assert.ok(certificate.skills.length > 0, `${certificate.id}: no skills`);
		assert.ok(certificate.category in CERTIFICATE_CATEGORIES, `${certificate.id}: category`);
		if (certificate.hours !== undefined) assert.ok(Number.isInteger(certificate.hours) && certificate.hours > 0, `${certificate.id}: hours`);
		assertTech(certificate.tech, certificate.id);
		assertLinks(certificate.applied, certificate.id);
	}
	const ids = certificates.map(({ id }) => id);
	assert.equal(new Set(ids).size, ids.length, "certificate ids must be unique");
	for (const { id, issuer, platform } of certificates) {
		const issuers = platforms.find((p) => p.id === platform)!.issuers;
		assert.ok(issuers.includes(issuer), `${id}: issuer "${issuer}" is not one of ${platform}'s (${issuers.join(", ")})`);
	}
});

test("certificates are newest first and keep cv.json's name and date", () => {
	for (let i = 1; i < certificates.length; i++) assert.ok(certificates[i - 1].date >= certificates[i].date);
	for (const { url, name, date } of certificates) {
		const entry = cv.certificates.find((c) => c.url === url)!;
		assert.deepEqual({ name, date }, { name: entry.name, date: entry.date });
	}
});

test("platform counts and areas come from the certificates", () => {
	const ids = platforms.map(({ id }) => id);
	assert.equal(new Set(ids).size, ids.length);
	const platzi = platforms.find(({ id }) => id === "platzi")!;
	assert.equal(platzi.count, certificates.filter(({ platform }) => platform === "platzi").length);
	assert.equal(platzi.count, 12);
	for (const platform of platforms) {
		assertLogo(platform.logo, platform.id);
		if (platform.profile) assertLinks([platform.profile], platform.id);
		assert.equal(platform.areas.length, new Set(certificates.filter((c) => c.platform === platform.id).map((c) => c.category)).size);
	}
	// Platforms with certificates come first.
	const firstEmpty = platforms.findIndex(({ count }) => count === 0);
	assert.ok(firstEmpty === -1 || platforms.slice(firstEmpty).every(({ count }) => count === 0));
});

test("institutions match cv.json and their stacks point to their own projects", () => {
	assert.deepEqual(
		institutions.map(({ id }) => id),
		["senati", "continental"],
		"studied in this order",
	);
	for (const institution of institutions) {
		const where = institution.id;
		assertLogo(institution.logo, where);
		assert.ok(institution.training.length > 0, `${where}: training`);
		const projectIds = new Set(institution.projects.map(({ id }) => id));
		assert.equal(projectIds.size, institution.projects.length, `${where}: duplicate project id`);
		for (const project of institution.projects) {
			assertTech(project.tech, `${where}/${project.id}`);
			if (project.repo) assert.match(project.repo, /^https:\/\/github\.com\/HustavoJhon\//, `${where}/${project.id}: public repository`);
		}
		const seen = new Set<string>();
		for (const entry of institution.stack) {
			const key = typeof entry.tech === "string" ? entry.tech : entry.tech.label;
			assert.ok(!seen.has(key), `${where}: ${key} listed twice`);
			seen.add(key);
			assertTech([entry.tech], where);
			assert.ok(STACK_GROUPS.includes(entry.group), `${where}: group ${entry.group}`);
			if (entry.status === "project") assert.ok(entry.projects?.length, `${where}: ${key} is used in projects but names none`);
			for (const id of entry.projects ?? []) {
				const project = institution.projects.find((p) => p.id === id);
				assert.ok(project, `${where}: ${key} points to unknown project ${id}`);
				assert.ok(
					project.tech.some((ref) => (typeof ref === "string" ? ref : ref.label) === key),
					`${where}: ${id} does not list ${key}`,
				);
			}
		}
	}
	const senati = institutions.find(({ id }) => id === "senati")!;
	assert.deepEqual([senati.startYear, senati.endYear, senati.status], [2020, 2023, "finished"]);
	const continental = institutions.find(({ id }) => id === "continental")!;
	assert.deepEqual([continental.startYear, continental.status], [2024, "in-progress"]);
});

test("certificatesDuring keeps the certificates of the study years", () => {
	const senati = institutions.find(({ id }) => id === "senati")!;
	const during = certificatesDuring(senati, certificates);
	assert.ok(during.length > 0);
	for (const { date } of during) assert.ok(Number(date.slice(0, 4)) <= 2023);
});

test("events have a valid date, category and confirmed participation only", () => {
	const ids = eventViews.map(({ id }) => id);
	assert.equal(new Set(ids).size, ids.length);
	for (const event of eventViews) {
		assert.match(event.date, /^\d{4}(-\d{2}(-\d{2})?)?$/, `${event.id}: date`);
		assert.ok(event.category in EVENT_CATEGORIES, `${event.id}: category`);
		if (event.participation) assert.ok(event.participation in PARTICIPATION, `${event.id}: participation`);
		assert.ok(event.description.length > 0, `${event.id}: description`);
		if (event.logo) assertLogo(event.logo, event.id);
		assertTech(event.tech, event.id);
		assertLinks(event.links, event.id);
		if (event.evidence) {
			const entry = cv.certificates.find(({ url }) => url === event.certificate)!;
			// A full date must be the certificate's date.
			if (event.date.length === 10) assert.equal(event.date, entry.date, `${event.id}: date differs from its certificate`);
		}
	}
	for (let i = 1; i < eventViews.length; i++) assert.ok(eventViews[i - 1].date >= eventViews[i].date, "newest first");
});

test("a note that points to nothing in cv.json fails the build", () => {
	assert.throws(() => buildCertificates([]), /no cv\.json certificate/);
	assert.throws(() => buildInstitutions([]), /no cv\.json entry/);
});
