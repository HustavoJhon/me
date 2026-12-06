import { basics } from "@cv";

/** Public pages, listed in the sitemap with every published blog post. Keep in sync with src/pages. */
export const PAGES = ["/", "/projects/", "/blog/"] as const;

/** Absolute URL on the production site configured in cv.json (`basics.url`). */
export const absoluteUrl = (path: string) => new URL(path, basics.url).href;

/** Blog title and description, shared by the blog index and the RSS feed. */
export const BLOG = {
	title: `Blog de ${basics.name}`,
	description: "Artículos sobre programación, arquitectura de software, Linux, Rust, desarrollo web y lo que aprendo construyendo mis proyectos.",
} as const;
