<script lang="ts">
	import { Timeline, type TimelineEvent } from '@mystravil/hardpoint';

	const events: TimelineEvent[] = [
		{ title: 'Order placed', detail: 'Two items', date: '2026-11-02', time: '09:00' },
		{ title: 'Payment failed', detail: 'The card was declined', date: '2026-11-02', time: '09:01', tone: 'danger' },
		{ title: 'Payment received', date: '2026-11-03', time: '14:12', tone: 'ok' },
		{ title: 'Shipped', date: '2026-11-04' }
	];
</script>

<Timeline {events} />
