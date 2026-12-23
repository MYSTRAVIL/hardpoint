<script lang="ts">
	import { Button, Checkbox, Popover } from '@mystravil/hardpoint';

	let archived = $state(false);
</script>

<Popover title="Report options">
	{#snippet trigger({ props })}
		<Button {...props}>Report options</Button>
	{/snippet}
	<Checkbox label="Include archived rows" bind:checked={archived} />
	{#snippet actions({ close })}
		<Button variant="primary" onclick={close}>Done</Button>
	{/snippet}
</Popover>
<p role="status">Archived rows are {archived ? 'included' : 'left out'}</p>
