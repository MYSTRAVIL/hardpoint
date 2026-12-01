<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	export type MediaFrameProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
		/**
		 * The frame's aspect ratio, any CSS `aspect-ratio` value such as
		 * `16 / 9`. Without it the frame takes its content's height, unless an
		 * ancestor sets `--media-frame-ratio` (a page sets that custom property
		 * in its media queries to change the ratio by breakpoint).
		 */
		ratio?: string;
		/** The inner width in px, inside the 1px frame. Bindable, read-only. */
		width?: number;
		/** The inner height in px, inside the 1px frame. Bindable, read-only. */
		height?: number;
		/** The image, diagram or chart. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let {
		ratio,
		width = $bindable(),
		height = $bindable(),
		class: className,
		children,
		...rest
	}: MediaFrameProps = $props();
</script>

<!--
	A 1px hairline frame for images and diagrams, never text blocks (BRIEF,
	visual rule 8). Content that fills the frame positions itself (absolute,
	inset 0) and reads bind:width and bind:height to draw at the frame's
	real size.
-->
<div
	{...rest}
	class={['hp-media-frame', className]}
	style:--media-frame-ratio={ratio}
	bind:clientWidth={width}
	bind:clientHeight={height}
>
	{@render children?.()}
</div>

<style>
	.hp-media-frame {
		position: relative;
		aspect-ratio: var(--media-frame-ratio, auto);
		border: 1px solid var(--border);
	}
</style>
