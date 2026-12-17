/**
 * Faceted filtering of a list (certificates, events): every active facet must match, values
 * of an item are space-separated tokens, and without filters only the first page is shown.
 * Pure functions, no DOM: the page script (src/components/trajectory/facet-filter.ts) uses them.
 */

/** Active value per facet; an empty string or a missing facet means "all". */
export type FacetState = Readonly<Record<string, string>>;

export const isFiltered = (state: FacetState) => Object.values(state).some(Boolean);

/** Whether an item, given its facet values ("platzi", "2023 2024"), passes every active facet. */
export function matchesFacets(values: Readonly<Record<string, string | undefined>>, state: FacetState): boolean {
	return Object.entries(state).every(([facet, wanted]) => !wanted || (values[facet] ?? "").split(/\s+/).includes(wanted));
}

export interface FacetView {
	/** Indexes of the items shown, in order. */
	visible: number[];
	/** Items that match the filters. */
	matches: number;
	/** Matching items hidden by the page limit. */
	remaining: number;
}

/**
 * Which items to show. With no filter, only `pageSize` until the list is expanded; a filter
 * always shows every match, so a filter can never hide a result behind "show more".
 */
export function facetView(items: readonly Readonly<Record<string, string | undefined>>[], state: FacetState, pageSize: number, expanded: boolean): FacetView {
	const matching = items.flatMap((values, i) => (matchesFacets(values, state) ? [i] : []));
	const limit = expanded || isFiltered(state) ? Infinity : pageSize;
	const visible = matching.slice(0, limit);
	return { visible, matches: matching.length, remaining: matching.length - visible.length };
}

/** Pressing the active value again clears the facet; "" always clears it. */
export const toggleFacet = (state: FacetState, facet: string, value: string): FacetState => ({ ...state, [facet]: state[facet] === value ? "" : value });
