<script lang="ts">
	import { Button, Spinner } from '@mystravil/hardpoint';

	let loading = $state(false);

	// The spinner shows only after 300ms, so a fast load never flashes it.
	function load() {
		loading = true;
		setTimeout(() => (loading = false), 2400);
	}
</script>

<Button onclick={load} disabled={loading}>Load reports</Button>
{#if loading}
	<p><Spinner label="Fetching reports" /></p>
{/if}
