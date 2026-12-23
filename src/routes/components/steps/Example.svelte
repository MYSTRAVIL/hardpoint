<script lang="ts">
	import { Button, Steps } from '@mystravil/hardpoint';

	const steps = [
		{ label: 'Details', detail: 'Name and team' },
		{ label: 'Members', detail: 'Invite people' },
		{ label: 'Review', detail: 'Check and create' }
	];
	let current = $state(1);
</script>

<Steps aria-label="Create a workspace" {steps} {current} />
<p>
	<Button onclick={() => (current = Math.min(current + 1, steps.length))}>Next step</Button>
</p>
