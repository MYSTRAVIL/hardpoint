<script lang="ts">
	import { BarChart } from '@mystravil/hardpoint';

	const items = [
		{ label: 'Monday', axisLabel: 'Mon', values: { opened: 14, closed: 9 } },
		{ label: 'Tuesday', axisLabel: 'Tue', values: { opened: 11, closed: 12 } },
		{ label: 'Wednesday', axisLabel: 'Wed', values: { opened: 18, closed: 15 } },
		{ label: 'Thursday', axisLabel: 'Thu', values: { opened: 9, closed: 13 } },
		{ label: 'Friday', axisLabel: 'Fri', values: { opened: 7, closed: 10 } }
	];
	const series = [
		{ key: 'opened', label: 'Opened' },
		{ key: 'closed', label: 'Closed' }
	];
</script>

<BarChart label="Support tickets by weekday" {items} {series} />
