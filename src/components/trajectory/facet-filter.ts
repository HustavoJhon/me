/**
 * Wires a filterable list in the page (certificates, events). Markup contract, inside a root
 * with [data-facets]:
 *
 *   button[data-facet="year"][data-value="2024"]   filter buttons; data-value="" means "all"
 *   [data-item][data-year="2024"]                    items, with one attribute per facet
 *   [data-facets-js]                                 controls that only work with JavaScript
 *   [data-facet-more] [data-facet-reset]             "show more" and "clear filters" buttons
 *   [data-facet-status] [data-facet-empty]           live count and the "no results" note
 *
 * Root attributes: data-page-size (items before "show more"), data-noun / data-noun-plural.
 * Without JavaScript every item stays visible and the controls stay hidden.
 */
import { facetView, isFiltered, toggleFacet, type FacetState } from "@/lib/facets";

export function initFacets(root: HTMLElement) {
	const items = [...root.querySelectorAll<HTMLElement>("[data-item]")];
	const buttons = [...root.querySelectorAll<HTMLButtonElement>("button[data-facet]")];
	const more = root.querySelector<HTMLButtonElement>("[data-facet-more]");
	const reset = root.querySelector<HTMLButtonElement>("[data-facet-reset]");
	const status = root.querySelector<HTMLElement>("[data-facet-status]");
	const empty = root.querySelector<HTMLElement>("[data-facet-empty]");
	const pageSize = Number(root.dataset.pageSize) || Infinity;
	const [one, many] = [root.dataset.noun ?? "elemento", root.dataset.nounPlural ?? "elementos"];
	const facets = [...new Set(buttons.map((button) => button.dataset.facet!))];
	const values = items.map((item) => Object.fromEntries(facets.map((facet) => [facet, item.dataset[facet]])));

	let state: FacetState = Object.fromEntries(facets.map((facet) => [facet, ""]));
	let expanded = false;

	const render = (announce: boolean) => {
		const view = facetView(values, state, pageSize, expanded);
		const shown = new Set(view.visible);
		items.forEach((item, i) => (item.hidden = !shown.has(i)));
		for (const button of buttons) button.setAttribute("aria-pressed", String(state[button.dataset.facet!] === (button.dataset.value ?? "")));
		if (more) {
			more.hidden = view.remaining === 0;
			more.textContent = `mostrar ${view.remaining} más`;
		}
		if (reset) reset.disabled = !isFiltered(state);
		if (empty) empty.hidden = view.matches > 0;
		if (status && announce) status.textContent = `${view.matches} ${view.matches === 1 ? one : many}`;
	};

	for (const button of buttons) {
		button.addEventListener("click", () => {
			state = toggleFacet(state, button.dataset.facet!, button.dataset.value ?? "");
			render(true);
		});
	}

	more?.addEventListener("click", () => {
		const before = items.filter((item) => !item.hidden).length;
		expanded = true;
		render(true);
		// Keyboard users continue from the first item that appeared, not from the top.
		items.filter((item) => !item.hidden)[before]?.querySelector<HTMLElement>("[data-item-focus]")?.focus();
	});

	reset?.addEventListener("click", () => {
		state = Object.fromEntries(facets.map((facet) => [facet, ""]));
		render(true);
	});

	root.querySelectorAll<HTMLElement>("[data-facets-js]").forEach((element) => (element.hidden = false));
	render(false);
}
