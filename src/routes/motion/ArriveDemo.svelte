<script lang="ts">
	import { tick } from 'svelte';
	import Button from '#lib/components/Button.svelte';
	import ChipField from '#lib/components/ChipField.svelte';
	import Notice from '#lib/components/Notice.svelte';
	import { listed } from '#lib/motion/index.js';

	// Rows come and go through `listed`, which reads --dur-arrive and
	// --dur-leave from the page, so the tuning rows and slow motion apply.
	type Row = { id: number; name: string };
	const names = [
		'Quarterly report',
		'Meeting notes',
		'Budget draft',
		'Team photo',
		'Release checklist',
		'Onboarding guide',
		'Travel policy',
		'Vendor list'
	];
	// Each name keeps its id, so a row that stays through a filter stays put.
	const all: Row[] = names.map((name, id) => ({ id, name }));

	let rows = $state.raw<Row[]>(all.slice(0, 4));
	// True while the list changes the way a filter changes it. `listed` asks
	// when each transition starts, so this is a function of the state at that
	// moment and not a prop.
	let filtering = $state(false);
	let announcement = $state('');
	const full = $derived(rows.length === all.length);
	const empty = $derived(rows.length === 0);

	function add() {
		const next = all.find((row) => !rows.includes(row));
		if (!next) return;
		rows = [...rows, next];
		announcement = `${next.name} added`;
	}
	function remove(row: Row) {
		rows = rows.filter((r) => r !== row);
		announcement = `${row.name} removed`;
	}
	function removeRandom() {
		if (empty) return;
		remove(rows[Math.floor(Math.random() * rows.length)]);
	}
	/** Another set of rows, as a filter would give: some stay, some go, some come, and every change cuts. */
	async function shuffleAsFilter() {
		const before = rows.map((r) => r.id).join();
		let next = rows;
		while (next.map((r) => r.id).join() === before) {
			next = all.filter(() => Math.random() < 0.5);
			if (next.length === 0) next = [all[0]];
		}
		filtering = true;
		rows = next;
		announcement = `Filter changed: ${next.length} items`;
		// The transitions asked at the flush; the next change is a plain one again.
		await tick();
		filtering = false;
	}

	let notice = $state(false);
	let topics = $state(['Design', 'Planning', 'Review']);
</script>

<div class="arrive">
	<div class="block">
		<div class="buttons">
			<Button aria-disabled={full ? 'true' : undefined} onclick={add}>Add</Button>
			<Button aria-disabled={empty ? 'true' : undefined} onclick={removeRandom}>Remove</Button>
			<Button onclick={shuffleAsFilter}>Shuffle as a filter</Button>
		</div>
		<ul class="rows" aria-label="Documents">
			{#each rows as row (row.id)}
				<li class="item" in:listed={{ live: () => !filtering }} out:listed={{ live: () => !filtering }}>
					<span class="name">{row.name}</span>
					<Button variant="tertiary" aria-label="Remove {row.name}" onclick={() => remove(row)}>Remove</Button>
				</li>
			{/each}
		</ul>
		<p class="hp-visually-hidden" role="status">{announcement}</p>
	</div>

	<div class="block">
		<div class="buttons">
			<Button aria-disabled={notice ? 'true' : undefined} onclick={() => (notice = true)}>Show notice</Button>
		</div>
		{#if notice}
			<Notice title="Backup finished" onclose={() => (notice = false)}>The files were copied at 09:41.</Notice>
		{/if}
	</div>

	<ChipField label="Topics" bind:value={topics} />
</div>

<style>
	/* Groups by space: 24px between the blocks, 12px inside one. */
	.arrive {
		display: grid;
		align-content: start;
		gap: var(--space-8);
		min-width: 0;
		max-width: 26rem;
	}
	.block {
		display: grid;
		gap: var(--space-3);
		min-width: 0;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
	.rows {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		min-height: var(--control-height);
		border-top: 1px solid var(--border);
	}
	.item:last-child {
		border-bottom: 1px solid var(--border);
	}
	.name {
		min-width: 0;
	}
</style>
