<script lang="ts">
	import { Combobox } from '@mystravil/hardpoint';

	const cities = [
		{ value: 'ams', label: 'Amsterdam' },
		{ value: 'ber', label: 'Berlin' },
		{ value: 'lis', label: 'Lisbon' },
		{ value: 'prg', label: 'Prague' },
		{ value: 'vie', label: 'Vienna' }
	];
	let city = $state('');
</script>

<Combobox label="Destination city" items={cities} bind:value={city} placeholder="Type a city" />
<p role="status">Chosen: {cities.find((c) => c.value === city)?.label ?? 'nothing yet'}</p>
