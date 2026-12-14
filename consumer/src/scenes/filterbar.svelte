<script lang="ts">
	import {
		Button,
		Checkbox,
		ChipField,
		FilterBar,
		MultiSelect,
		NativeSelect,
		Slider,
		Switch,
		TextField,
		type MultiSelectItem,
		type NativeSelectItem
	} from '@mystravil/hardpoint';

	const states: NativeSelectItem[] = [
		{ value: 'open', label: 'Open' },
		{ value: 'done', label: 'Done' }
	];
	const kinds: MultiSelectItem[] = [
		{ value: 'bug', label: 'Bug', count: 3 },
		{ value: 'task', label: 'Task', count: 9 }
	];
	let choice = $state('open');
	let kind = $state<string[]>([]);
	let team = $state<string[]>(['bug']);
	let mine = $state(false);
	let query = $state('');
	let score = $state(40);
	let archived = $state(false);
	let words = $state(['budget', 'photo']);
	let views = $state('12k');
	let exact = $state(true);
</script>

<main class="page">
	<div>
		<FilterBar id="beside" label="Filters">
			<NativeSelect label="State" labelBeside="medium" items={states} bind:value={choice} />
			<MultiSelect label="Kind" labelBeside="medium" items={kinds} placeholder="Any" bind:value={kind} />
			<MultiSelect label="Team" labelBeside="medium" items={kinds} placeholder="Any" bind:value={team} />
			<Checkbox label="Assigned to me" bind:checked={mine} />
		</FilterBar>
		<p id="after-beside">3 tasks</p>
	</div>
	<div>
		<FilterBar id="above">
			<TextField label="Search" type="search" bind:value={query} />
			<NativeSelect label="Sort" items={states} bind:value={choice} />
			<Slider class="bar-slider" label="Minimum score" format={(n) => `${n}%`} bind:value={score} />
			<Switch label="Show archived" bind:checked={archived} />
			<Button variant="tertiary">Clear filters</Button>
		</FilterBar>
		<p id="after-above">3 tasks</p>
	</div>
	<div>
		<FilterBar id="hang">
			<ChipField label="Words" bind:value={words} />
			<TextField label="Minimum views" error="Type a whole number." bind:value={views} />
			<NativeSelect label="Period" items={states} bind:value={choice} />
			<Checkbox label="Exact words" bind:checked={exact} />
		</FilterBar>
		<p id="after-hang">3 videos</p>
	</div>
</main>
