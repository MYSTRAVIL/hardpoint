<script lang="ts">
	import { Checkbox, FilterBar, NativeSelect, TextField } from '@mystravil/hardpoint';

	const statuses = [
		{ value: 'all', label: 'All orders' },
		{ value: 'open', label: 'Open' },
		{ value: 'shipped', label: 'Shipped' }
	];
	let query = $state('');
	let status = $state('all');
	let mine = $state(false);
</script>

<FilterBar label="Order filters">
	<TextField label="Search orders" type="search" bind:value={query} />
	<NativeSelect label="Order status" items={statuses} bind:value={status} />
	<Checkbox label="Only my orders" bind:checked={mine} />
</FilterBar>
<p role="status">
	Showing {status} orders{query ? `, matching ${query}` : ''}{mine ? ', mine only' : ''}
</p>
