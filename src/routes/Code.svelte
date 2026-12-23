<script lang="ts">
	import CodeBlock from '#lib/components/CodeBlock.svelte';

	let { code, lang }: { code: string; lang?: string } = $props();

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	async function copy(text: string) {
		await navigator.clipboard.writeText(text);
		copied = true;
		clearTimeout(timer);
		timer = setTimeout(() => (copied = false), 2000);
	}
	// Over plain HTTP, as on the phone, the browser offers no clipboard.
	let canCopy = $state(false);
	$effect(() => {
		canCopy = !!navigator.clipboard;
		return () => clearTimeout(timer);
	});
</script>

<!-- A listing on a docs page: the library's own CodeBlock, which a keyboard can scroll. -->
<div class="hp-prose listing">
	<CodeBlock {code} {lang} oncopy={canCopy ? copy : undefined} />
	<p class="hp-caption note" role="status">{copied ? 'Copied' : ''}</p>
</div>

<style>
	.listing {
		max-width: 900px;
		margin-block: var(--space-4);
	}
	.note {
		margin: var(--space-1) 0 0;
		color: var(--muted);
	}
	.note:empty {
		margin: 0;
	}
</style>
