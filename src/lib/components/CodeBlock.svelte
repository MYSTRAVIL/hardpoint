<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';

	/** Attributes not listed here go to the box. */
	export type CodeBlockProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'lang' | 'title' | 'oncopy'> & {
		/** The listing, shown exactly as given. */
		code: string;
		/**
		 * Its language, as a markdown fence names it (`ts`, `python`, `diff`).
		 * A language CodeBlock does not know, or none, shows plain.
		 */
		lang?: string;
		/** A line over the listing: the file it comes from, a caption. */
		title?: string;
		/**
		 * Shows the copy button; it is called with `code`. Writing to the
		 * clipboard and saying so are the app's: leave it out where the
		 * clipboard is not there (plain HTTP).
		 */
		oncopy?: (code: string) => void;
		/** The copy button's accessible name. */
		copyLabel?: string;
	};
</script>

<script lang="ts">
	import Button from './Button.svelte';
	import { codeRuns } from './internal/code.js';

	let { code, lang, title, oncopy, copyLabel = 'Copy code', class: className, ...rest }: CodeBlockProps = $props();

	const runs = $derived(codeRuns(code, lang));
</script>

<!--
	A listing inside an `.hp-prose` container, in the prose code block's box:
	Geist Mono, never wrapped, scrolling sideways. Keywords,
	strings, numbers, calls, types and keys each have a colour (--code-*) and
	comments are muted; a diff tints its added and removed lines in the status
	colours, over the +/- signs that already say it. The styles are the
	`hp-code-*` classes of base.css. The listing takes focus, so a keyboard can
	scroll it.
-->
<div {...rest} class={['hp-prose-code', className]}>
	{#if title}<div class="hp-prose-code-title">{title}</div>{/if}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0"><code>{#each runs as run, at (at)}{#if run.mark}<span class="hp-code-{run.mark}">{run.text}</span>{:else}{run.text}{/if}{/each}</code></pre>
	{#if oncopy}
		<Button class="hp-prose-copy" variant="tertiary" icon aria-label={copyLabel} onclick={() => oncopy(code)}>
			<svg
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="square"
				aria-hidden="true"><path d="M5 5h8v8H5zM3 11V3h8" /></svg
			>
		</Button>
	{/if}
</div>
