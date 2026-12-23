<script lang="ts">
	import { KeyValueList, Tabs, type TabsItem } from '@mystravil/hardpoint';

	const tabs: TabsItem[] = [
		{ value: 'overview', label: 'Overview' },
		{ value: 'tasks', label: 'Tasks' },
		{ value: 'files', label: 'Files' }
	];
	const overview = [
		{ key: 'Owner', value: 'Mara Ilves' },
		{ key: 'Due', value: '2026-12-15' }
	];
</script>

<Tabs {tabs} label="Release sections">
	{#snippet panel(tab)}
		{#if tab.value === 'overview'}
			<KeyValueList items={overview} />
		{:else}
			<p>The {tab.label.toLowerCase()} for this release go here.</p>
		{/if}
	{/snippet}
</Tabs>
