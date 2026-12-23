<script lang="ts">
	import type { Snippet } from 'svelte';
	import Code from './Code.svelte';

	let { code, children }: { code: string; children: Snippet } = $props();
</script>

<!--
	The first block of every component page: a small live example and the code
	that draws it. Each page keeps it in an Example.svelte beside its
	+page.svelte and imports that file twice, as a component and as text
	(`?raw`), so the listing is the code that runs and svelte-check reads it.
	It imports from '@mystravil/hardpoint' as an app does; vite.config.ts and
	tsconfig.json point that name at src/lib.
-->
<section class="example" aria-labelledby="example">
	<h2 id="example" class="hp-section-title">Example</h2>
	<div class="demo">{@render children()}</div>
	<Code {code} lang="svelte" />
</section>

<style>
	.example {
		margin-top: var(--space-6);
	}
	.demo {
		margin-block: var(--space-4) var(--space-6);
	}
</style>
