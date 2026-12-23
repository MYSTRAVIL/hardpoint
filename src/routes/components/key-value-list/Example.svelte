<script lang="ts">
	import { KeyValueList } from '@mystravil/hardpoint';

	const items = [
		{ key: 'Owner', value: 'Priya Nair' },
		{ key: 'Created', value: '12 Nov 2026' },
		{ key: 'Plan', value: 'Team' },
		{ key: 'Seats', value: 12 }
	];
</script>

<KeyValueList {items} />
