<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	export type SettingsLayoutItem = {
		/** Identifies the category; the bound `value` holds the open one. */
		value: string;
		/**
		 * The row's caps label and the page's title. A short fixed string the
		 * app defines, never user data.
		 */
		label: string;
		/**
		 * Puts the row under a caps heading with this text, a fixed string the
		 * app defines. Rows without a group come first, then each group in the
		 * order its first row appears.
		 */
		group?: string;
	};

	/** The page title's heading level. */
	export type SettingsLayoutTitleElement = 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

	/** Items may carry extra fields that the `page` snippet reads. */
	export type SettingsLayoutProps<T extends SettingsLayoutItem = SettingsLayoutItem> = Omit<
		HTMLAttributes<HTMLDivElement>,
		'children'
	> & {
		/** The categories, in order. Leave out the ones the app does not show. */
		items: T[];
		/**
		 * The open category's `value`; `''` (default) opens none. A value that
		 * is not in `items` counts as `''`. Bindable.
		 */
		value?: string;
		/** The category list's accessible name, for example "Settings". */
		label: string;
		/** Renders one category's page under its title. Only the page on screen is mounted. */
		page: Snippet<[T]>;
		/**
		 * The page title's heading level. Defaults to `h2`. Inside a Dialog,
		 * whose title is an `h2`, pass `h3`.
		 */
		titleAs?: SettingsLayoutTitleElement;
		/** The back control's label, shown while one page fills a narrow layout. */
		backLabel?: string;
		/**
		 * True while the layout is narrower than 600px and shows the list or
		 * one page at a time. Bindable, read-only.
		 */
		stacked?: boolean;
		/** The root element. */
		ref?: HTMLDivElement | null;
	};
</script>

<script lang="ts" generics="T extends SettingsLayoutItem = SettingsLayoutItem">
	import { untrack } from 'svelte';
	import { enter } from '../motion/enter.js';
	import Button from './Button.svelte';
	import { groupOptions } from './internal/groups.js';

	const uid = $props.id();

	let {
		items,
		value = $bindable(''),
		label,
		page,
		titleAs = 'h2',
		backLabel = 'Back',
		stacked = $bindable(true),
		ref = $bindable(null),
		class: className,
		...rest
	}: SettingsLayoutProps<T> = $props();

	// ---- The form follows the layout's own width ---------------------------

	// Not the window's: a layout in a 560px dialog on a wide screen is
	// narrow. The width is read once the root is in the document, before the
	// first paint, and again on every resize. Until then the layout counts
	// as narrow, so it never mounts a page that the measured form removes.
	const SPLIT_FROM = 600;
	let width = $state<number>();
	const measured = $derived(width !== undefined);
	const narrow = $derived(width === undefined || width < SPLIT_FROM);
	$effect.pre(() => {
		stacked = narrow;
	});

	const grouped = $derived(groupOptions(items));
	/** The open category; none for `''` or a value not in `items`. */
	const open = $derived(items.find((item) => item.value === value));
	/** The page on screen: the open one, or side by side the first row's when none is open. */
	const shown = $derived(narrow ? open : (open ?? grouped.ordered[0]));
	const shownValue = $derived(shown?.value ?? null);

	let list = $state<HTMLElement | null>(null);
	let headHeight = $state(0);

	function choose(item: T, event: MouseEvent & { currentTarget: HTMLButtonElement }) {
		// Side by side the row keeps focus, also in browsers where a click
		// does not focus a button.
		if (!narrow) event.currentTarget.focus();
		value = item.value;
	}

	function back() {
		value = '';
	}

	// ---- Scroll and focus follow what shows ---------------------------------

	type View = { stacked: boolean; page: string | null };
	let before: View | null = null;

	// The line the pinned parts stick to: the top of the visible part of
	// whatever scrolls the layout (its nearest scrolling ancestor, or the
	// window), plus --settings-layout-top, which `pinned` resolves as its
	// `top`. When the layout's own top is above that line, the page's head
	// is out of view, and the layout scrolls back to show it. The browser
	// places it, so the scroller's scroll-padding applies.
	function revealTop() {
		if (!ref) return;
		const pinned = narrow ? ref.querySelector('.hp-settings-layout-head') : list;
		if (!pinned) return;
		let line = parseFloat(getComputedStyle(pinned).top) || 0;
		for (let el = ref.parentElement; el && el !== document.body; el = el.parentElement) {
			if (/auto|scroll|hidden|overlay/.test(getComputedStyle(el).overflowY)) {
				line += el.getBoundingClientRect().top + el.clientTop;
				break;
			}
		}
		if (ref.getBoundingClientRect().top < line - 0.5) {
			ref.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
		}
	}

	function rowOf(page: string | null) {
		const rows = Array.from(list?.querySelectorAll<HTMLElement>('.hp-settings-layout-row') ?? []);
		return rows.find((row) => row.dataset.value === page) ?? rows[0];
	}

	// Focus moves only where it would otherwise be lost: from a row the
	// narrow form just hid, from a page that went away (its back control
	// included), or when it already fell back to an element that holds the
	// whole layout, such as the body. Focus anywhere else stays, so a
	// `value` the app sets never pulls focus out of the app's own controls.
	function refocus(was: View, now: View) {
		if (!ref?.isConnected) return;
		const active = document.activeElement;
		const lost = !active || active.contains(ref);
		const title = ref.querySelector<HTMLElement>('.hp-settings-layout-title');
		if (now.stacked && now.page === null) {
			if (lost) rowOf(was.page)?.focus();
		} else if (now.stacked) {
			if (lost || !!list?.contains(active)) title?.focus({ preventScroll: true });
		} else if (lost) {
			title?.focus({ preventScroll: true });
		}
	}

	// While stacked, a switch is a page change one level down or up, as on
	// ListDetail (motion rule 1): the page comes in from the end side, the
	// list comes back from the start side, and what goes drops out at once. A
	// page the app swaps for another fades in place. Side by side the page
	// changes at once, and so does a change of form (a resize, a rotation).
	function moveIn(was: View, now: View) {
		if (!was.stacked || !now.stacked) return;
		const shows = now.page === null ? list : ref?.querySelector('.hp-settings-layout-page');
		if (shows) enter(shows, now.page === null ? 'back' : was.page === null ? 'forward' : 'fade');
	}

	// Runs once the DOM shows the new state. Another page in the same form
	// starts at its top: if that is out of view above, it scrolls back, at
	// once. Focus is checked in the same update, before a
	// dialog's focus trap reacts to the element that went away (Bits UI
	// would put focus on the dialog's first control); an app's own effect
	// or `await tick()` that places focus runs later and wins. Nothing
	// happens on the first render or before the width is known.
	$effect(() => {
		const now: View = { stacked: narrow, page: shownValue };
		if (!measured) return;
		untrack(() => {
			const was = before;
			before = now;
			if (!was || (was.stacked === now.stacked && was.page === now.page)) return;
			if (was.stacked === now.stacked && now.page !== null) revealTop();
			moveIn(was, now);
			refocus(was, now);
		});
	});
</script>

<!--
	Settings in categories, one page per category. From 600px of its own
	width the category list is a column at the start that stays in view, and
	the open category's page fills the rest. Narrower, the list and one page
	take turns: a row opens its page, and the page's back control returns to
	the list. There the two move as ListDetail's panes do (motion rule 1): the
	page comes in with a 16px move from the end side over `--dur-page`, the
	list from the start side over `--dur-page-exit`, and reduced motion keeps
	only the fade. Side by side nothing moves.

	The layout touches no history and no keys; the app wires the phone's back
	gesture to `value` (see the docs). Extra attributes and `class` go to the
	root, `div.hp-settings-layout`, which carries `data-stacked` below 600px
	and `data-open` while `value` names a category. Parts: the list
	`nav.hp-settings-layout-list`, its rows `button.hp-settings-layout-row`
	(`data-value`), group headings `.hp-settings-layout-group-heading`, the
	page `section.hp-settings-layout-page`, its head
	`.hp-settings-layout-head` with the title `.hp-settings-layout-title`,
	and the page's content `.hp-settings-layout-body`.
-->
<div
	{...rest}
	bind:this={ref}
	bind:clientWidth={width}
	class={['hp-settings-layout', className]}
	data-stacked={narrow || undefined}
	data-open={open ? '' : undefined}
>
	<nav bind:this={list} class="hp-settings-layout-list" aria-label={label} hidden={narrow && !!shown}>
		{#if grouped.loose.length}
			{@render rows(grouped.loose)}
		{/if}
		{#each grouped.groups as group, i (group.name)}
			<div class="group">
				<div id="{uid}-group-{i}" class="hp-settings-layout-group-heading hp-label">{group.name}</div>
				{@render rows(group.items, `${uid}-group-${i}`)}
			</div>
		{/each}
	</nav>

	{#if shown}
		{#key shown.value}
			<section
				class="hp-settings-layout-page"
				aria-labelledby="{uid}-title"
				style:--settings-layout-head-height={narrow ? `${headHeight}px` : undefined}
			>
				<div class="hp-settings-layout-head" bind:offsetHeight={headHeight}>
					{#if narrow}
						<div class="back">
							<Button variant="tertiary" type="button" onclick={back}>
								<span class="back-mark" aria-hidden="true"></span>{backLabel}
							</Button>
						</div>
					{/if}
					<svelte:element
						this={titleAs}
						id="{uid}-title"
						class="hp-settings-layout-title hp-section-title"
						tabindex="-1">{shown.label}</svelte:element
					>
				</div>
				<div class="hp-settings-layout-body">{@render page(shown)}</div>
			</section>
		{/key}
	{/if}
</div>

{#snippet rows(members: T[], labelledby?: string)}
	<ul class="rows" aria-labelledby={labelledby}>
		{#each members as item (item.value)}
			<li>
				<button
					type="button"
					class={['hp-settings-layout-row', 'hp-focus-inset', !narrow && item.value === shownValue && 'hp-selected']}
					data-value={item.value}
					aria-current={!narrow && item.value === shownValue ? 'page' : undefined}
					onclick={(event) => choose(item, event)}
				>
					<span class="row-label hp-label">{item.label}</span>
				</button>
			</li>
		{/each}
	</ul>
{/snippet}

<style>
	/* ---- Two forms by the layout's own width -------------------------- */

	/* Narrow: one column, the list or one page. min-width: 0 lets the
	   layout shrink as a flex or grid item. */
	.hp-settings-layout {
		min-width: 0;
	}

	/* From 600px: the list column at the start, the page in the rest. */
	.hp-settings-layout:not([data-stacked]) {
		display: grid;
		grid-template-columns: var(--settings-layout-list-width, 192px) minmax(0, 1fr);
		align-items: start;
		column-gap: var(--space-8);
	}

	/* ---- The category list -------------------------------------------- */

	.hp-settings-layout-list[hidden] {
		display: none;
	}

	/* Side by side the list stays in view while a long page scrolls, in
	   the dialog body or the window, whichever scrolls the layout. An app
	   with a pinned header over that scroller sets --settings-layout-top. */
	.hp-settings-layout:not([data-stacked]) > .hp-settings-layout-list {
		position: sticky;
		top: var(--settings-layout-top, 0px);
	}

	.rows {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* A row is a control's height (44px on touch). Its tint reaches --bleed
	   past the text edge into the gutter, so the label keeps the page's
	   edge. Nothing on a row transitions: selection snaps (motion rule 3). */
	.hp-settings-layout-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		box-sizing: border-box;
		width: calc(100% + 2 * var(--bleed));
		min-height: var(--control-height);
		margin-inline: calc(-1 * var(--bleed));
		padding: var(--space-2) var(--bleed);
		border: 0;
		color: var(--text);
		text-align: start;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	/* The open row takes base.css's .hp-selected: the tint and the 3px edge
	   on the inline start. Every other row is clear. */
	.hp-settings-layout-row:not([aria-current='page']) {
		background: transparent;
	}
	/* Side by side the tint reaches into the gutter at the start only, so
	   it ends a column gap short of the page. */
	.hp-settings-layout:not([data-stacked]) .hp-settings-layout-row {
		width: calc(100% + var(--bleed));
		margin-inline-end: 0;
		padding-inline-end: var(--space-3);
	}

	.row-label {
		min-width: 0;
		overflow-wrap: break-word;
	}

	/* Narrow, each row opens another view: it ends in Button's small ▸. */
	.hp-settings-layout[data-stacked] .hp-settings-layout-row::after {
		content: '';
		flex: none;
		width: 6px;
		height: 8px;
		background: currentColor;
		clip-path: polygon(0 0, 100% 50%, 0 100%);
	}

	@media (hover: hover) and (pointer: fine) {
		.hp-settings-layout-row:not([aria-current='page']):hover {
			background: var(--surface-hover);
		}
	}
	/* Press: one step past hover, so it reads on a phone too. */
	.hp-settings-layout-row:not([aria-current='page']):active {
		background: var(--surface-raised);
	}

	/* MenuGroup's heading: a muted caps label on the rows' text edge, 8px
	   above and 4px below. Groups sit 24px apart, more than twice the space
	   between two rows' labels (style rule 9). */
	.hp-settings-layout-group-heading {
		padding: var(--space-2) 0 var(--space-1);
		color: var(--muted);
	}
	.rows + .group,
	.group + .group {
		margin-top: var(--space-6);
	}

	/* ---- The page ------------------------------------------------------ */

	.hp-settings-layout-page {
		min-width: 0;
	}

	.hp-settings-layout-head {
		padding-bottom: var(--space-4);
	}

	/* Narrow, the back row and the title stay in view while the page
	   scrolls. The canvas reaches --bleed past the text edge, so a tint in
	   the page passes under it. */
	.hp-settings-layout[data-stacked] .hp-settings-layout-head {
		position: sticky;
		top: var(--settings-layout-top, 0px);
		z-index: var(--layer-sticky);
		margin-inline: calc(-1 * var(--bleed));
		padding-inline: var(--bleed);
		background: var(--canvas);
	}

	/* The ‹ sits on the text edge, mirroring Button's ▸. */
	.back {
		margin-inline-start: calc(-1 * var(--space-3));
	}
	.back-mark {
		flex: none;
		width: 6px;
		height: 8px;
		background: currentColor;
		clip-path: polygon(100% 0, 0 50%, 100% 100%);
	}

	/* The title's line centres on a control's height, so side by side it
	   lines up with the first row. Focus lands here only from the script
	   above, as on a pane of ListDetail: no contour, since it is not a
	   control. */
	.hp-settings-layout-title {
		padding-block: calc((var(--control-height) - 1lh) / 2);
		overflow-wrap: anywhere;
	}
	.hp-settings-layout-title:focus {
		outline: none;
	}

	.hp-settings-layout-body {
		min-width: 0;
	}
	/* Narrow, an element that takes focus in a long page scrolls to below
	   the pinned head, not under it. The content is the app's markup. */
	.hp-settings-layout[data-stacked] .hp-settings-layout-body :global(*) {
		scroll-margin-top: calc(var(--settings-layout-head-height, 0px) + var(--space-2));
	}
</style>
