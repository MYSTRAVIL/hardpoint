<script lang="ts">
	import { Switch } from '@mystravil/hardpoint';

	let summary = $state(true);
	let beta = $state(false);
</script>

<div class="settings">
	<Switch label="Weekly summary" hint="An email every Monday." bind:checked={summary} />
	<Switch label="Try new features early" bind:checked={beta} />
</div>
<p role="status">Summary {summary ? 'on' : 'off'}, early access {beta ? 'on' : 'off'}</p>

<style>
	.settings {
		display: grid;
		gap: var(--space-3);
		max-width: 32rem;
		margin-bottom: var(--space-3);
	}
</style>
