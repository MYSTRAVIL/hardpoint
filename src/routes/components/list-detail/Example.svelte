<script lang="ts">
	import { Button, ListDetail } from '@mystravil/hardpoint';

	const notes = ['Kickoff agenda', 'Launch checklist', 'Retro notes'];
	let open = $state<string | null>(null);
</script>

<ListDetail showDetail={open !== null}>
	{#snippet list()}
		<ul>
			{#each notes as note (note)}
				<li><Button variant="tertiary" onclick={() => (open = note)}>{note}</Button></li>
			{/each}
		</ul>
	{/snippet}
	{#snippet detail({ stacked })}
		{#if stacked}
			<Button variant="tertiary" onclick={() => (open = null)}>Back to notes</Button>
		{/if}
		<h3>{open ?? 'Choose a note'}</h3>
		<p>The note’s text goes here.</p>
	{/snippet}
</ListDetail>
