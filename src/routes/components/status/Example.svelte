<script lang="ts">
	import { Status } from '@mystravil/hardpoint';
</script>

<ul class="services">
	<li><Status tone="ok">Deploy finished</Status></li>
	<li><Status tone="warn">Waiting for review</Status></li>
	<li><Status tone="danger">Build failed</Status></li>
	<li><Status>Draft</Status></li>
</ul>

<style>
	.services {
		display: grid;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>
