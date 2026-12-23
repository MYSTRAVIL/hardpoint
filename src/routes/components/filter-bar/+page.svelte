<script lang="ts">
	import {
		Button,
		Checkbox,
		ChipField,
		FilterBar,
		MultiSelect,
		NativeSelect,
		Section,
		Slider,
		Switch,
		Table,
		TextField,
		type Column,
		type MultiSelectItem,
		type NativeSelectItem
	} from '#lib';
	import ExampleFrame from '../../Example.svelte';
	import Example from './Example.svelte';
	import exampleCode from './Example.svelte?raw';

	type TaskRow = { id: string; title: string; state: string; owner: string; due: string };

	const rows: TaskRow[] = [
		{ id: 'T-112', title: 'Review the onboarding guide', state: 'Open', owner: 'Lena Fischer', due: '2026-12-16' },
		{ id: 'T-108', title: 'Replace the team photo', state: 'Waiting', owner: 'Sam Okafor', due: '2026-12-18' },
		{ id: 'T-104', title: 'Archive the 2025 budget', state: 'Open', owner: 'Priya Nair', due: '2026-12-20' }
	];
	const columns: Column<TaskRow>[] = [
		{ key: 'title', label: 'Task' },
		{ key: 'state', label: 'State', width: 'calc(8ch + var(--space-6))' },
		{ key: 'owner', label: 'Owner', width: 'calc(14ch + var(--space-6))', hideBelow: 'expanded' },
		{ key: 'due', label: 'Due', width: 'calc(10ch + var(--bleed))', numeric: true }
	];

	const states: NativeSelectItem[] = [
		{ value: 'open', label: 'Open' },
		{ value: 'waiting', label: 'Waiting' },
		{ value: 'done', label: 'Done' },
		{ value: 'any', label: 'Any' }
	];
	const kinds: MultiSelectItem[] = [
		{ value: 'bug', label: 'Bug', count: 12 },
		{ value: 'task', label: 'Task', count: 31 },
		{ value: 'idea', label: 'Idea', count: 7 }
	];
	const teams: MultiSelectItem[] = [
		{ value: 'design', label: 'Design', count: 9 },
		{ value: 'web', label: 'Web', count: 22 },
		{ value: 'support', label: 'Support', count: 19 }
	];
	const sorts: NativeSelectItem[] = [
		{ value: 'due', label: 'Due date' },
		{ value: 'new', label: 'Newest' },
		{ value: 'title', label: 'Title' }
	];

	let taskState = $state('open');
	let kind = $state<string[]>([]);
	let team = $state<string[]>(['web']);
	let mineOnly = $state(false);

	let query = $state('');
	let sort = $state('due');
	let score = $state(40);
	let archived = $state(false);
	function clear() {
		query = '';
		sort = 'due';
		score = 40;
		archived = false;
	}

	let words = $state(['budget', 'photo']);
	let minViews = $state('12k');
	let period = $state('week');
	const periods: NativeSelectItem[] = [
		{ value: 'day', label: 'Today' },
		{ value: 'week', label: 'This week' },
		{ value: 'month', label: 'This month' }
	];
	let exact = $state(true);

	let drawerState = $state('any');
	let drawerKind = $state<string[]>([]);
	let drawerTeam = $state<string[]>(['web']);
	let drawerOwner = $state('');
</script>

<svelte:head>
	<title>Filter bar · Components · Hardpoint</title>
</svelte:head>

<header><h1 class="hp-view-title">Filter bar</h1></header>

<main id="main" tabindex="-1">
	<p class="intro">
		The filter controls over a list, on one row that wraps. The boxes of the fields share one line, and a
		checkbox, a switch, a slider or a button sits centred on it, whether the labels sit above the boxes or
		beside them.
	</p>

	<ExampleFrame code={exampleCode}><Example /></ExampleFrame>

	<section aria-labelledby="beside">
		<h2 id="beside" class="hp-section-title">Labels beside from 600px</h2>
		<p class="lede">
			A native select, two multi-selects with <code>labelBeside="medium"</code> and a checkbox over a
			table. Narrow the window under 600px: the labels move above the boxes and the checkbox stays centred
			on the box beside it.
		</p>
		<FilterBar label="Filters">
			<NativeSelect label="State" labelBeside="medium" items={states} bind:value={taskState} />
			<MultiSelect label="Kind" labelBeside="medium" items={kinds} placeholder="Any" bind:value={kind} />
			<MultiSelect label="Team" labelBeside="medium" items={teams} placeholder="Any" bind:value={team} />
			<Checkbox label="Assigned to me" bind:checked={mineOnly} />
		</FilterBar>
		<Section title="Tasks" meta="3 shown">
			<Table label="Tasks" {rows} {columns} key="id" />
		</Section>
	</section>

	<section aria-labelledby="above">
		<h2 id="above" class="hp-section-title">Labels above</h2>
		<p class="lede">
			A search box, a sort, a slider, a switch and a text button. The slider’s track and the switch sit on
			the line of the boxes; the button does too.
		</p>
		<FilterBar label="Filters">
			<TextField class="search" label="Search" type="search" placeholder="Title or owner" bind:value={query} />
			<NativeSelect label="Sort" items={sorts} bind:value={sort} />
			<Slider class="score" label="Minimum score" format={(n) => `${n}%`} bind:value={score} />
			<Switch label="Show archived" bind:checked={archived} />
			<Button variant="tertiary" onclick={clear}>Clear filters</Button>
		</FilterBar>
		<p class="text">Lists 3 tasks.</p>
	</section>

	<section aria-labelledby="hang">
		<h2 id="hang" class="hp-section-title">Messages and chips hang under their box</h2>
		<p class="lede">
			A chip field with two chips, a text field with an error, a select and a checkbox. The chips and the
			error take room under their own box; the other controls keep the line.
		</p>
		<FilterBar label="Filters">
			<ChipField class="words" label="Words" bind:value={words} />
			<TextField
				class="views"
				label="Minimum views"
				inputmode="numeric"
				error="Type a whole number, such as 12000."
				bind:value={minViews}
			/>
			<NativeSelect label="Period" items={periods} bind:value={period} />
			<Checkbox label="Exact words" bind:checked={exact} />
		</FilterBar>
		<p class="text">Lists 3 videos.</p>
	</section>

	<section aria-labelledby="grid">
		<h2 id="grid" class="hp-section-title">Fields in a grid</h2>
		<p class="lede">
			Filters in a drawer or a panel go in a grid. Size its columns from <code>--field-min-width</code>,
			the widest minimum of any field: 160px with a mouse and 196px on touch. No field is then wider than
			its column, and the grid never pushes the page sideways.
		</p>
		<p class="snippet">
			<code>grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--field-min-width)), 1fr));</code>
		</p>
		<div class="field-grid" role="group" aria-label="Drawer filters">
			<NativeSelect label="State" items={states} bind:value={drawerState} />
			<MultiSelect label="Kind" items={kinds} placeholder="Any" bind:value={drawerKind} />
			<MultiSelect label="Team" items={teams} placeholder="Any" bind:value={drawerTeam} />
			<TextField label="Owner" placeholder="Name" bind:value={drawerOwner} />
		</div>
	</section>

	<section aria-labelledby="usage">
		<h2 id="usage" class="hp-section-title">Usage</h2>
		<ul class="notes">
			<li>
				Put the controls in the bar as its children: NativeSelect, Select, Combobox, MultiSelect,
				TextField, ChipField, Slider, Checkbox, Switch, and Buttons such as “Clear filters”. They sit
				24px apart, rows of them 12px apart, and the block after the bar starts 24px under it.
			</li>
			<li>
				Every control lines up on the box of a field. A field whose label is above its box starts at the
				top of the row; a field with its label beside the box or hidden, a Button and a wrapper start one
				label line lower. A Checkbox or a Switch that is a direct child of the bar sits centred on the
				box, and a Slider’s track does too.
			</li>
			<li>
				Give the fields of one bar the same <code>labelBeside</code>, such as <code>"medium"</code>: the
				labels sit above the boxes on phones and beside them from 600px, and the bar keeps one line in
				both. While any field shows its label above, every control without one starts a label line
				lower, on every row of the bar.
			</li>
			<li>
				A hint, an error or a ChipField’s chips hang under their own box and move nothing else. Keep
				hints out of a filter bar; put a line of help under it instead.
			</li>
			<li>
				The bar sets no widths. Size a control with a class of the app’s on it, or a wrapper around it,
				such as <code>flex: 1 1 200px; max-width: 360px</code> for a search box. A long label wraps and
				moves its own box down. Filters in a drawer or a panel go in a grid instead (above).
			</li>
			<li>
				RadioGroup and CheckboxGroup are lists, not bar controls; a NativeSelect or a MultiSelect takes
				their place in a bar.
			</li>
			<li>
				The bar is not a form. Filters usually apply as they change; a bar whose search waits for a
				Search button goes inside the app’s own <code>form</code>.
			</li>
			<li>
				<code>label</code> names the controls as a group, such as “Filters”. <code>ref</code> binds
				the root <code>div</code>; <code>id</code>, <code>class</code> and other attributes go to it.
				The 24px under the bar has no specificity, so any margin the app sets wins.
			</li>
		</ul>
	</section>

	<section aria-labelledby="a11y">
		<h2 id="a11y" class="hp-section-title">Accessibility</h2>
		<ul class="notes">
			<li>
				With <code>label</code> the bar is a group named by it, so a screen reader says “Filters, group”
				as focus enters its first control. Each control keeps its own name.
			</li>
			<li>
				The controls keep their order in the markup, which is the order of the row and of Tab. The bar
				adds no tab stop, no keys and no live region; a list that changes as a filter changes says so in
				its own status line, such as LoadRegion’s.
			</li>
			<li>Touch targets stay the controls’ own: 44px on touch screens, with 24px between controls.</li>
			<li>The bar has no motion.</li>
		</ul>
	</section>
</main>

<style>
	.intro,
	.lede,
	.text {
		max-width: var(--measure);
		color: var(--muted);
	}
	.lede {
		margin: var(--space-2) 0 var(--space-5);
	}
	.text {
		margin: 0;
	}

	section {
		margin-top: var(--space-12);
	}

	code {
		font-size: 0.875em;
	}

	.snippet {
		margin: 0 0 var(--space-5);
	}
	.snippet > code {
		display: block;
		padding: var(--space-3) var(--space-4);
		background: var(--surface-raised);
	}

	.field-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--field-min-width)), 1fr));
		align-items: start;
		gap: var(--space-3) var(--space-6);
	}

	.notes {
		display: grid;
		gap: var(--space-3);
		max-width: var(--measure);
		margin: var(--space-3) 0 0;
		padding-left: var(--space-5);
		color: var(--muted);
	}

	/* Widths are the page's: the bar sets none. */
	main :global(.hp-text-field:has(.search)),
	main :global(.hp-chip-field.words) {
		flex: 1 1 200px;
		max-width: 360px;
	}
	main :global(.hp-text-field:has(.views)) {
		width: 12rem;
	}
	main :global(.hp-slider.score) {
		width: 14rem;
	}
</style>
