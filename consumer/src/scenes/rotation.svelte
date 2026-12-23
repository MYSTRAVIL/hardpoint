<script>
	import { Button, Dialog, Popover } from '@mystravil/hardpoint';
	import OwnField from '../OwnField.svelte';
</script>

<main class="page">
	<div class="row">
		<Dialog title="Edit note">
			{#snippet trigger({ props })}<Button {...props}>Edit note</Button>{/snippet}
			<OwnField label="Note" />
			{#snippet actions({ close })}<Button onclick={close}>Done</Button>{/snippet}
		</Dialog>
		<Popover title="Rename">
			{#snippet trigger({ props })}<Button {...props}>Rename</Button>{/snippet}
			<OwnField label="New name" />
		</Popover>
	</div>
</main>
