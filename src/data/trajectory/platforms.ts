/**
 * Learning platforms. Counts and areas are derived from the certificates (certificates.ts);
 * a platform without certificates is listed with its note. Platzi, EDteam, Udemy, Cisco and
 * LinkedIn Learning come from the CV 2024 (doc/cv/2024.pdf); Rocketbot from its certificate.
 */
import type { PlatformNotes } from "./types.ts";

export const platformNotes: PlatformNotes[] = [
	{
		id: "platzi",
		name: "Platzi",
		logo: { kind: "letters", text: "P", size: "half" },
		issuers: ["Platzi"],
		// Printed on every Platzi diploma.
		profile: { label: "Perfil en Platzi", href: "https://platzi.com/@hustavojhon/" },
	},
	{
		id: "rocketbot",
		name: "Rocketbot",
		logo: { kind: "letters", text: "RB", size: "half" },
		issuers: ["Rocketbot"],
	},
	{
		id: "edteam",
		name: "EDteam",
		logo: { kind: "letters", text: "ED", size: "half" },
		issuers: ["EDteam"],
		note: "Sin certificados publicados todavía.",
	},
	{
		id: "udemy",
		name: "Udemy",
		logo: { kind: "letters", text: "U", size: "half" },
		issuers: ["Udemy"],
		note: "Sin certificados publicados todavía.",
	},
	{
		id: "cisco",
		name: "Cisco",
		// The bars of its logo: short, mid, tall, mid, short, twice.
		logo: { kind: "art", lines: ["    ╷       ╷    ", "  ╷ │ ╷   ╷ │ ╷  ", "╷ │ │ │ ╷ │ │ │ ╷"] },
		issuers: ["Cisco"],
		note: "Sin certificados publicados todavía.",
	},
	{
		id: "linkedin-learning",
		name: "LinkedIn Learning",
		logo: { kind: "letters", text: "IN", size: "half" },
		issuers: ["LinkedIn Learning"],
		note: "Sin certificados publicados todavía.",
	},
];
