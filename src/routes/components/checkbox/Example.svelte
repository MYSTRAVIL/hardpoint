<script lang="ts">
	import { Checkbox } from '@mystravil/hardpoint';

	let summary = $state(true);
</script>

<Checkbox
	label="Email me a weekly summary"
	hint="Sent on Monday morning."
	bind:checked={summary}
/>
<p role="status">Weekly summary is {summary ? 'on' : 'off'}</p>
