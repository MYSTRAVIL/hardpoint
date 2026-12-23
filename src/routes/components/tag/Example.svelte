<script lang="ts">
	import { Tag } from '@mystravil/hardpoint';
</script>

<!-- A Tag names the block under it; the layout spaces the two. -->
<div class="named">
	<Tag>Release</Tag>
	<p class="hp-display hp-mono">v2.4.0</p>
</div>

<style>
	.named > :global(.hp-tag) {
		margin-bottom: var(--space-3);
	}
</style>
