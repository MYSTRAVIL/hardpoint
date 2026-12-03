<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import Checkbox from '#lib/components/Checkbox.svelte';
	import Chip from '#lib/components/Chip.svelte';
	import Pagination from '#lib/components/Pagination.svelte';
	import Switch from '#lib/components/Switch.svelte';

	// Every control here reads --dur-press and --press-scale from the page,
	// so the rows above, the press scale control and slow motion apply.
	const topics = ['Design', 'Planning', 'Review'];
	let chips = $state([...topics]);
	let page = $state(2);
	let notify = $state(true);
	let compact = $state(false);
	let applied = $state(0);
</script>

<div class="press">
	<div class="buttons">
		<Button variant="primary">Save</Button>
		<Button>Preview</Button>
		<Button variant="tertiary">Cancel</Button>
		<Button tone="danger">Delete</Button>
		<Button icon aria-label="Add">
			<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M3 8h10M8 3v10" /></svg>
		</Button>
	</div>

	<div class="chips">
		{#each chips as chip (chip)}
			<Chip label={chip} onremove={() => (chips = chips.filter((c) => c !== chip))} />
		{/each}
		<Chip label="Saved filter" count={applied} onclick={() => (applied += 1)} />
		{#if chips.length < topics.length}
			<Button variant="tertiary" onclick={() => (chips = [...topics])}>Restore chips</Button>
		{/if}
	</div>

	<Pagination bind:page count={5} label="Result pages" />

	<div class="toggles">
		<Checkbox label="Send a summary" bind:checked={notify} />
		<Switch label="Compact rows" bind:checked={compact} />
	</div>
</div>

<style>
	/* Groups by space: 24px between the groups, 8px inside a row. */
	.press {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--space-6);
		min-width: 0;
		max-width: 36rem;
	}
	.buttons,
	.chips {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
	}
	.toggles {
		display: grid;
		gap: var(--space-1);
	}
</style>
