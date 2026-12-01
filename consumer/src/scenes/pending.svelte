<script lang="ts">
	import {
		Button,
		Combobox,
		LoadRegion,
		Menu,
		MenuItem,
		MultiSelect,
		NativeSelect,
		Select,
		Skeleton,
		Stat,
		Table,
		delayed,
		reloading,
		skeletonDelayMs,
		skeletonHoldMs,
		type Column,
		type Loadable,
		type TableSort
	} from '@mystravil/hardpoint';

	// window.__log collects [event, ms since the last pulse began]; the driver
	// starts a pulse with window.__pulse(what, ms) and reads the log.
	type Log = [string, number][];
	const w = window as unknown as { __log: Log; __pulse: (what: 'flag' | 'region', ms: number) => void };
	w.__log = [];
	let t0 = 0;
	const log = (event: string) => w.__log.push([event, Math.round(performance.now() - t0)]);

	let flag = $state(false);
	let regionLoading = $state(false);
	w.__pulse = (what, ms) => {
		w.__log = [];
		t0 = performance.now();
		if (what === 'flag') flag = true;
		else regionLoading = true;
		setTimeout(() => {
			if (what === 'flag') flag = false;
			else regionLoading = false;
			log('end');
		}, ms);
	};

	const shown = delayed(() => flag);
	$effect(() => {
		const on = shown.current;
		if (t0) log(on ? 'delayed-on' : 'delayed-off');
	});

	// Loadable and reloading() from the packed package.
	const ready: Loadable<string[]> = { state: 'ready', value: ['a', 'b'] };
	const again = reloading(ready);
	const failed = reloading<string[]>({ state: 'error', error: 'Offline' });
	const describe = (l: Loadable<string[]>) => (l.state === 'ready' ? `ready ${l.stale ? 'stale' : 'fresh'} ${l.value.join(',')}` : l.state);

	type Row = { id: string; name: string; size: number };
	const columns: Column<Row>[] = [
		{ key: 'name', label: 'Name' },
		{ key: 'size', label: 'Size', align: 'end' }
	];
	let tablePending = $state(true);

	const models = [
		{ value: 'small', label: 'Small model' },
		{ value: 'large', label: 'Large model' }
	];
	let selectPending = $state(true);
	let model = $state('');
	let nativeModel = $state('large');

	let statPending = $state(true);
	let tokens = $state(0);

	let open = $state(false);
	let send = $state<HTMLElement | null>(null);
	let picked = $state('');
	let mountMenu = $state(false);

	// A sort on the server: choosing an order sets `pending` for 500 ms.
	const files: Row[] = [
		{ id: 'a', name: 'alpha.txt', size: 3 },
		{ id: 'b', name: 'beta.txt', size: 1 }
	];
	const sortColumns: Column<Row>[] = [
		{ key: 'name', label: 'Name', sortable: true },
		{ key: 'size', label: 'Size', align: 'end', sortable: true }
	];
	let sort = $state<TableSort<Row> | undefined>(undefined);
	let sortPending = $state(false);
	function sortOnServer(next: TableSort<Row> | undefined) {
		sort = next;
		sortPending = true;
		setTimeout(() => (sortPending = false), 500);
	}

	// The options of a filter reload while its Clear button has focus.
	const tagItems = [
		{ value: 'red', label: 'Red' },
		{ value: 'blue', label: 'Blue' }
	];
	let tags = $state(['red']);
	let tagsPending = $state(false);
	(window as unknown as { __reloadTags: () => void }).__reloadTags = () => {
		tagsPending = true;
		setTimeout(() => (tagsPending = false), 500);
	};
</script>

<main class="page">
	<p data-case="constants">{skeletonDelayMs} {skeletonHoldMs}</p>
	<p data-case="reloading">{describe(again)}|{describe(failed)}</p>
	<p data-case="delayed">{shown.current ? 'on' : 'off'}</p>

	<LoadRegion loading={regionLoading} status={regionLoading ? 'Loading notes' : 'Notes'}>
		{#snippet placeholder()}<Skeleton lines={2} />{/snippet}
		<p
			{@attach () => {
				log('region-content');
			}}
		>
			Two notes
		</p>
	</LoadRegion>

	<Table label="Files" key="id" {columns} rows={[]} pending={tablePending}>
		{#snippet empty()}<p>No files</p>{/snippet}
	</Table>
	<Button onclick={() => (tablePending = false)}>Resolve table</Button>

	<Select label="Model" items={selectPending ? [] : models} bind:value={model} placeholder="Choose a model" pending={selectPending} />
	<NativeSelect label="Fallback model" items={selectPending ? [] : models} bind:value={nativeModel} pending={selectPending} />
	<!-- Stale items kept while pending: the chosen label must still not show. -->
	<Combobox label="Reviewer model" items={models} value="large" placeholder="Choose a model" pending={selectPending} />
	<Button onclick={() => (selectPending = false)}>Resolve selects</Button>

	<Stat label="Tokens" value={tokens} pending={statPending} />
	<Button
		onclick={() => {
			tokens = 1234;
			statPending = false;
		}}>Resolve stat</Button
	>

	<div class="row">
		<Button onclick={() => (mountMenu = true)}>Mount the anchored menu</Button>
		{#if mountMenu}
			<Button
				bind:ref={send}
				variant="primary"
				onclick={() => (picked = 'sent')}
				onkeydown={(e: KeyboardEvent) => {
					if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
						e.preventDefault();
						open = true;
					}
				}}>Send</Button
			>
			<Menu label="Send options" anchor={send} bind:open>
				<MenuItem onSelect={() => (picked = 'later')}>Send later</MenuItem>
				<MenuItem onSelect={() => (picked = 'silent')}>Send without sound</MenuItem>
			</Menu>
			<Button>After</Button>
		{/if}
	</div>
	<p data-case="picked">{picked}</p>

	<Table label="Sorted files" key="id" columns={sortColumns} rows={files} bind:sort={() => sort, sortOnServer} pending={sortPending} />
	<Stat label="Busy by the app" value={1} aria-busy="true" data-case="busy-stat" />
	<MultiSelect label="Tags" items={tagItems} bind:value={tags} pending={tagsPending} />
</main>
