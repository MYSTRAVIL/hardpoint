<script lang="ts">
	import { Button, EmptyState, LoadRegion, Skeleton } from '@mystravil/hardpoint';

	const all = ['Draft the notes', 'Review the copy'];
	let tasks = $state(all);
	let loading = $state(false);

	function reload() {
		loading = true;
		setTimeout(() => {
			tasks = all;
			loading = false;
		}, 1200);
	}
</script>

<Button onclick={reload}>Reload tasks</Button>
<Button variant="tertiary" onclick={() => (tasks = [])}>Clear tasks</Button>
<LoadRegion {loading} status={loading ? 'Loading tasks' : `${tasks.length} tasks`}>
	{#snippet placeholder()}<Skeleton lines={2} width="30ch" />{/snippet}
	{#each tasks as task (task)}
		<p>{task}</p>
	{:else}
		<EmptyState title="No tasks yet" description="Tasks you create appear here." />
	{/each}
</LoadRegion>
