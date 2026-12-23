<script lang="ts">
	import { Button, Menu, MenuItem, MenuSeparator } from '@mystravil/hardpoint';

	let last = $state('');
</script>

<Menu label="File actions">
	{#snippet trigger({ props })}
		<Button {...props}>File actions</Button>
	{/snippet}
	<MenuItem onSelect={() => (last = 'Renamed')}>Rename</MenuItem>
	<MenuItem onSelect={() => (last = 'Duplicated')}>Duplicate</MenuItem>
	<MenuSeparator />
	<MenuItem tone="danger" onSelect={() => (last = 'Deleted')}>Delete</MenuItem>
</Menu>
<p role="status">{last || 'No action yet'}</p>
