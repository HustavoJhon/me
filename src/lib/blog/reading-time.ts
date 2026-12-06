/** Average silent reading speed for Spanish technical prose. */
export const WORDS_PER_MINUTE = 200;

/**
 * Words a reader actually reads in a Markdown/MDX body: link and image URLs, HTML tags, MDX
 * import/export lines and Markdown punctuation are ignored; code counts like prose.
 */
export function countWords(markdown: string): number {
	const text = markdown
		.replace(/^\s*(import|export)\s.*$/gm, " ")
		.replace(/<[^>]+>/g, " ")
		.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/https?:\/\/\S+/g, " ");
	return text.match(/[\p{L}\p{N}][\p{L}\p{N}'’_-]*/gu)?.length ?? 0;
}

/** Whole minutes, at least one. */
export function readingMinutes(markdown: string): number {
	return Math.max(1, Math.ceil(countWords(markdown) / WORDS_PER_MINUTE));
}

export const formatReadingTime = (minutes: number) => `${minutes} min de lectura`;
