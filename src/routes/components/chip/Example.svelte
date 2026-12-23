<script lang="ts">
	import { Chip } from '@mystravil/hardpoint';

	let filters = $state(['Open', 'Assigned to me', 'Due this week']);
</script>

{#if filters.length}
	<ul class="chips" aria-label="Chosen filters">
		{#each filters as filter (filter)}
			<li>
				<Chip label={filter} onremove={() => (filters = filters.filter((f) => f !== filter))} />
			</li>
		{/each}
	</ul>
{:else}
	<p role="status">No filters. Every task shows.</p>
{/if}

<style>
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>
