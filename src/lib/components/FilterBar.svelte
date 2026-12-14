<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	export type FilterBarProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
		/**
		 * Names the controls as a group, such as `Filters`: the root becomes
		 * `role="group"` with this as its `aria-label`. Without it the root is
		 * a plain `div`; a `role` the app passes wins.
		 */
		label?: string;
		/**
		 * The filter controls: NativeSelect, Select, Combobox, MultiSelect,
		 * TextField, ChipField, Slider, Checkbox, Switch and Buttons, each a
		 * direct child, or inside a wrapper of the app's that sizes it.
		 */
		children: Snippet;
		/** The root `div`. */
		ref?: HTMLDivElement | null;
	};
</script>

<script lang="ts">
	let { label, children, ref = $bindable(null), class: className, ...rest }: FilterBarProps = $props();
</script>

<!--
	The filter controls over a list, on one row that wraps: 24px between
	controls, 12px between rows, 24px to the block after the bar. Every
	control lines up on the well: the boxes of the fields share one line,
	and a Checkbox, a Switch, a Slider's track or a Button sits centred on
	it, whether the fields' labels sit above their wells or beside them.
	A hint, an error or a ChipField's chips hang under their own well and
	move nothing else. The bar sets no widths; the app sizes a control with
	a class of its own, or a wrapper around it.
-->
<div role={label ? 'group' : undefined} aria-label={label} {...rest} bind:this={ref} class={['hp-filter-bar', className]}>
	{@render children()}
</div>

<style>
	/* The controls start at the top of their row, so a message or chips
	   under one well never move the others. --_band is how far a well sits
	   under the top of a field whose label is above it: the caps label's
	   16px line (.hp-label) and the 4px under it. While no field in the bar
	   shows its label above, the band is 0 (rules below). */
	.hp-filter-bar {
		--_band: 0px;
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--space-3) var(--space-6);
		min-width: 0;
	}

	/* 24px to the list or section after the bar, at no specificity, so an
	   app's own margin wins. */
	:global(:where(.hp-filter-bar:not(:last-child))) {
		margin-block-end: var(--space-6);
	}

	/* A control without a label above its well starts one band down, so its
	   box lines up with the wells beside it: a field whose label sits
	   beside its well or is hidden, a Button, a wrapper of the app's. At no
	   specificity, so an app's own margin on a wrapper wins. */
	:global(:where(.hp-filter-bar) > *) {
		margin-block-start: var(--_band);
	}

	/* A Checkbox or a Switch is one hit-target band high (24px with a mouse,
	   44px on touch): centred on the well's line, it sits half the
	   difference lower. */
	.hp-filter-bar > :global(:is(.hp-checkbox, .hp-switch)) {
		margin-block-start: calc(var(--_band) + (var(--control-height) - var(--hit-target)) / 2);
	}

	/* A Slider's track area is one control high in the bar, so its track
	   centres on the well's line. */
	.hp-filter-bar :global(.hp-slider-control) {
		height: max(var(--hit-target), var(--control-height));
	}

	/* ---- Which fields show their label above their well ------------------

	   A field's visible caps label is a direct child of its root
	   (TextField, NativeSelect, Select, Combobox, MultiSelect, and the
	   TextField inside a ChipField); a Slider's label sits in its
	   .hp-slider-line. The label is above the well while the root has no
	   `data-label-beside`, or one whose breakpoint the window is under.
	   For each case: the bar takes the band, and the item that holds such
	   a field, the field's root or the app's wrapper around it, starts at
	   the top of its row.

	   A Slider with its label above sets its value (16px) on the label's
	   baseline, which made its label line 24px and its label 5px lower than
	   a field's. In the bar the value takes the label's 16px line and rises
	   to the label's baseline: Geist's baseline sits 0.355em below the
	   middle of its line box (an ascent of 1.005em less half of 1.3em), so
	   the two baselines differ by 0.355 times the difference in size. The
	   line is then a field label's 16px, the label sits where a field's
	   does, and the track area starts where a well does. */

	:global(.hp-filter-bar:has(:not([data-label-beside]) > label.hp-label:not(.hp-visually-hidden), :not([data-label-beside], [data-label-hidden]) > .hp-slider-line)) {
		--_band: calc(16px + var(--space-1));
	}
	:global(.hp-filter-bar > :not([data-label-beside]):has(> label.hp-label:not(.hp-visually-hidden))),
	:global(.hp-filter-bar > .hp-slider:not([data-label-beside], [data-label-hidden])),
	:global(.hp-filter-bar > :has(:not([data-label-beside]) > label.hp-label:not(.hp-visually-hidden), :not([data-label-beside], [data-label-hidden]) > .hp-slider-line)) {
		margin-block-start: 0;
	}
	:global(.hp-filter-bar .hp-slider:not([data-label-beside], [data-label-hidden]) .hp-slider-value) {
		margin-block-start: calc((var(--type-label) - var(--type-body)) * 0.355);
		line-height: 16px;
	}

	@media (max-width: 599px) {
		:global(.hp-filter-bar:has([data-label-beside='medium'] > label.hp-label, [data-label-beside='medium'] > .hp-slider-line)) {
			--_band: calc(16px + var(--space-1));
		}
		:global(.hp-filter-bar > [data-label-beside='medium']),
		:global(.hp-filter-bar > :has([data-label-beside='medium'] > label.hp-label, [data-label-beside='medium'] > .hp-slider-line)) {
			margin-block-start: 0;
		}
		:global(.hp-filter-bar [data-label-beside='medium'] .hp-slider-value) {
			margin-block-start: calc((var(--type-label) - var(--type-body)) * 0.355);
			line-height: 16px;
		}
	}
	@media (max-width: 899px) {
		:global(.hp-filter-bar:has([data-label-beside='expanded'] > label.hp-label, [data-label-beside='expanded'] > .hp-slider-line)) {
			--_band: calc(16px + var(--space-1));
		}
		:global(.hp-filter-bar > [data-label-beside='expanded']),
		:global(.hp-filter-bar > :has([data-label-beside='expanded'] > label.hp-label, [data-label-beside='expanded'] > .hp-slider-line)) {
			margin-block-start: 0;
		}
		:global(.hp-filter-bar [data-label-beside='expanded'] .hp-slider-value) {
			margin-block-start: calc((var(--type-label) - var(--type-body)) * 0.355);
			line-height: 16px;
		}
	}
	@media (max-width: 1199px) {
		:global(.hp-filter-bar:has([data-label-beside='large'] > label.hp-label, [data-label-beside='large'] > .hp-slider-line)) {
			--_band: calc(16px + var(--space-1));
		}
		:global(.hp-filter-bar > [data-label-beside='large']),
		:global(.hp-filter-bar > :has([data-label-beside='large'] > label.hp-label, [data-label-beside='large'] > .hp-slider-line)) {
			margin-block-start: 0;
		}
		:global(.hp-filter-bar [data-label-beside='large'] .hp-slider-value) {
			margin-block-start: calc((var(--type-label) - var(--type-body)) * 0.355);
			line-height: 16px;
		}
	}
</style>
