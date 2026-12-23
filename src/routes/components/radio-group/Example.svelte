<script lang="ts">
	import { RadioGroup, type RadioGroupItem } from '@mystravil/hardpoint';

	const items: RadioGroupItem[] = [
		{ value: 'standard', label: 'Standard', hint: 'Arrives in 3 to 5 days.' },
		{ value: 'express', label: 'Express', hint: 'Arrives the next day.', tag: 'Fastest' },
		{ value: 'pickup', label: 'Pick up', hint: 'Ready in an hour.' }
	];
	let delivery = $state('standard');
</script>

<div class="field">
	<RadioGroup label="Delivery speed" {items} bind:value={delivery} />
</div>
<p role="status">Chosen: {delivery}</p>

<style>
	.field {
		max-width: 32rem;
		margin-bottom: var(--space-3);
	}
</style>
