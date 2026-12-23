<script lang="ts">
	import { Slider } from '@mystravil/hardpoint';

	let brightness = $state(60);
</script>

<div class="field">
	<Slider label="Brightness" format={(n) => `${n}%`} bind:value={brightness} />
</div>
<p role="status">Brightness is {brightness}%</p>

<style>
	.field {
		max-width: 28rem;
		margin-bottom: var(--space-3);
	}
</style>
