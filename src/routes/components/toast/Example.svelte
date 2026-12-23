<script lang="ts">
	import { Button, toast } from '@mystravil/hardpoint';

	// The app mounts <Toaster /> once, in its root layout. A page only calls toast().
	let archived = $state(false);

	function archive() {
		archived = true;
		toast('Moved to archive', { action: { label: 'Undo', onclick: () => (archived = false) } });
	}
</script>

<Button onclick={archive} disabled={archived}>Archive report</Button>
<p role="status">{archived ? 'In the archive' : 'Active'}</p>
