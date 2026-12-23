<script lang="ts">
	import { Sparkline } from '@mystravil/hardpoint';

	const visits = [120, 132, 128, 141, 155, 149, 163, 171, 168, 180, 176, 192, 188, 204];
</script>

<p>
	Visits over the last two weeks
	<Sparkline label="Visits, last 14 days" values={visits} />
	reached {visits.at(-1)} a day.
</p>
