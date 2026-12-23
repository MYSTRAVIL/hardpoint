<script lang="ts">
	import {
		NativeSelect,
		dateTimePreferences,
		formatDateTime,
		type DateTimePreference
	} from '@mystravil/hardpoint';

	let preference = $state<DateTimePreference>('day-first');
	const sent = new Date(2026, 10, 27, 14, 5);
</script>

<NativeSelect label="Date style" items={dateTimePreferences} bind:value={preference} />
<p role="status">Sent {formatDateTime(sent, { preference, shape: 'full' })}</p>
