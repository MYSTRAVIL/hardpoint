<script lang="ts">
	import { NativeSelect } from '@mystravil/hardpoint';

	const sorts = [
		{ value: 'recent', label: 'Most recent' },
		{ value: 'name', label: 'Name' },
		{ value: 'size', label: 'Size' }
	];
	let sort = $state('recent');
</script>

<NativeSelect label="Sort files by" items={sorts} bind:value={sort} />
<p role="status">Sorted by {sort}</p>
