<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	export type MeterGroupProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
		/**
		 * Names the meters as a group, such as `This week by account`: the
		 * root becomes `role="group"` with this as its `aria-label`. Without
		 * it the root is a plain `div`; a `role` the app passes wins.
		 */
		label?: string;
		/** The meters: `Meter` with `compact`, each a direct child. */
		children: Snippet;
		/** The root `div`. */
		ref?: HTMLDivElement | null;
	};
</script>

<script lang="ts">
	let { label, children, ref = $bindable(null), class: className, ...rest }: MeterGroupProps = $props();
</script>

<!--
	Compact meters under each other, with their labels, bars, values and
	details lined up in columns. The group is one grid and every compact Meter
	takes its columns over as a subgrid, so the widest label, value and detail
	size the column for all rows. No row needs a width from the app, which
	could only guess it: names, languages, text sizes and clock formats all
	change the text's width. The columns are in Meter.svelte, because a compact
	meter on its own has the same ones.
	A subgrid reaches direct children only: a wrapper around a meter takes it
	out of the columns.
-->
<div role={label ? 'group' : undefined} aria-label={label} {...rest} bind:this={ref} class={['hp-meter-group', className]}>
	{@render children()}
</div>

<style>
	.hp-meter-group {
		display: grid;
		row-gap: var(--space-1);
		min-width: 0;
	}
</style>
