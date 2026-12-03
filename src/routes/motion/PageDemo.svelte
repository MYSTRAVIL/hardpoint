<script lang="ts">
	import { tick } from 'svelte';
	import Button from '#lib/components/Button.svelte';
	import { enter, pane } from '#lib/motion/index.js';

	// A phone-width frame with two levels: a list and a detail. The helpers
	// read --dur-page and --dur-page-exit from the page, so the tuning rows
	// and slow motion apply to it.
	const items = [
		{ title: 'Quarterly report', lines: ['Draft two of four sections.', 'Waiting on the budget table.'] },
		{ title: 'Meeting notes', lines: ['Six decisions from Tuesday.', 'Two actions have no owner yet.'] },
		{ title: 'Budget draft', lines: ['Totals match last quarter.', 'Travel is the one open line.'] }
	];

	let selected = $state<number>();
	let listEl = $state<HTMLElement>();
	let detailEl = $state<HTMLElement>();
	let heading = $state<HTMLElement>();
	let openers = $state<(HTMLElement | null)[]>(items.map(() => null));
	const item = $derived(selected === undefined ? undefined : items[selected]);

	// The change is in the DOM after one tick and before the next frame, so
	// the entrance's first frame is the first one drawn.
	async function open(index: number) {
		selected = index;
		await tick();
		if (detailEl) enter(detailEl, 'forward');
		heading?.focus({ preventScroll: true });
	}
	async function back() {
		const from = selected;
		selected = undefined;
		await tick();
		if (listEl) enter(listEl, 'back');
		if (from !== undefined) openers[from]?.focus({ preventScroll: true });
	}
	async function next() {
		if (selected === undefined) return;
		selected = (selected + 1) % items.length;
		await tick();
		if (detailEl) enter(detailEl, 'fade');
	}

	// A pane the demo mounts itself: a one-item keyed each, so it plays in
	// and out (an {#if}{#key} would play neither).
	let paneOpen = $state(false);
	let paneOpener = $state<HTMLElement | null>(null);
	async function closePane() {
		paneOpen = false;
		await tick();
		paneOpener?.focus({ preventScroll: true });
	}
</script>

<div class="page-demo">
	<div class="frame">
		<div class="stack" inert={paneOpen}>
			{#if item}
				<div class="screen" bind:this={detailEl}>
					<div class="bar">
						<Button variant="tertiary" onclick={back}>Back</Button>
					</div>
					<h4 class="title" tabindex="-1" bind:this={heading}>{item.title}</h4>
					<p class="hp-dense text">{item.lines[0]}<br />{item.lines[1]}</p>
					<div class="bar">
						<Button onclick={next}>Next item</Button>
					</div>
				</div>
			{:else}
				<div class="screen" bind:this={listEl}>
					<h4 class="title">Documents</h4>
					<div class="list">
						{#each items as it, i (it.title)}
							<Button opens bind:ref={openers[i]} onclick={() => open(i)}>{it.title}</Button>
						{/each}
					</div>
					<div class="bar">
						<Button bind:ref={paneOpener} onclick={() => (paneOpen = true)}>Open pane</Button>
					</div>
				</div>
			{/if}
		</div>
		{#each paneOpen ? ['filters'] : [] as id (id)}
			<div class="pane" transition:pane>
				<h4 class="title">Filters</h4>
				<p class="hp-dense text">A pane the app opens over its view. It comes in from the end side and leaves the same way.</p>
				<div class="bar">
					<Button onclick={closePane}>Close pane</Button>
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	/* A phone's width, inside the page. The frame clips the 16px move. */
	.frame {
		position: relative;
		width: min(100%, 22.5rem);
		height: 22rem;
		overflow: hidden;
		border: 1px solid var(--border-control);
		background: var(--surface);
	}
	.stack,
	.screen,
	.pane {
		box-sizing: border-box;
		height: 100%;
	}
	.screen,
	.pane {
		display: grid;
		grid-auto-rows: max-content;
		align-content: start;
		gap: var(--space-4);
		padding: var(--space-4);
	}
	.pane {
		position: absolute;
		inset: 0;
		border-inline-start: 1px solid var(--border-control);
		background: var(--surface);
	}
	.title {
		margin: 0;
		font-weight: 500;
	}
	.title:focus-visible {
		outline-offset: 4px;
	}
	.text {
		margin: 0;
		color: var(--muted);
	}
	.list {
		display: grid;
		gap: var(--space-2);
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
</style>
