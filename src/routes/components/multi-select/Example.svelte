<script lang="ts">
	import { MultiSelect } from '@mystravil/hardpoint';

	const roles = [
		{ value: 'design', label: 'Design' },
		{ value: 'engineering', label: 'Engineering' },
		{ value: 'product', label: 'Product' },
		{ value: 'support', label: 'Support' }
	];
	let chosen = $state<string[]>(['design']);
</script>

<MultiSelect label="Team roles" items={roles} bind:value={chosen} placeholder="Any role" />
<p role="status">{chosen.length} chosen</p>
