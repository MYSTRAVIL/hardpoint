<script lang="ts">
	import { Button, Notice } from '@mystravil/hardpoint';

	let shown = $state(true);
</script>

{#if shown}
	<Notice tone="warn" title="Payment failed" onclose={() => (shown = false)}>
		We could not charge the card ending 4242. Update it to keep your plan.
		{#snippet actions()}
			<Button onclick={() => (shown = false)}>Update card</Button>
		{/snippet}
	</Notice>
{:else}
	<Button onclick={() => (shown = true)}>Show the notice again</Button>
{/if}
