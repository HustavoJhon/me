/**
 * Year of an ISO date string (YYYY-MM-DD) without timezone conversion.
 * `new Date("2024-01-01").getFullYear()` returns 2023 west of UTC.
 */
export function yearOf(date: string): number {
	return Number(date.slice(0, 4));
}

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/**
 * A date as precise as it was given, in Spanish: "2026", "nov 2026" or "15 nov 2024".
 * Read from the string, so no timezone can move it to the day before.
 */
export function formatDate(date: string): string {
	const [year, month, day] = date.split("-");
	if (!month) return year;
	const name = MONTHS[Number(month) - 1];
	if (!name) throw new Error(`formatDate: invalid month in ${date}`);
	return day ? `${Number(day)} ${name} ${year}` : `${name} ${year}`;
}
