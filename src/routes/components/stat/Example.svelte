<script lang="ts">
	import { Stat } from '@mystravil/hardpoint';
</script>

<div class="stats">
	<Stat label="Open orders" value={18} delta={-3} deltaNote="since last week" />
	<Stat label="Shipped" value={42} delta={7} />
	<Stat label="Revenue" value="21,400" unit="EUR" />
</div>

<style>
	.stats {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-6);
	}
</style>
