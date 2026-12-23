<script lang="ts">
	import { Button, Dialog } from '@mystravil/hardpoint';

	let answer = $state('');
</script>

<Dialog title="Discard draft" description="A discarded draft cannot be restored.">
	{#snippet trigger({ props })}
		<Button {...props}>Discard draft</Button>
	{/snippet}
	{#snippet actions({ close })}
		<Button
			onclick={() => {
				answer = 'Kept the draft';
				close();
			}}>Keep editing</Button
		>
		<Button
			variant="primary"
			onclick={() => {
				answer = 'Discarded the draft';
				close();
			}}>Discard</Button
		>
	{/snippet}
</Dialog>
<p role="status">{answer}</p>
