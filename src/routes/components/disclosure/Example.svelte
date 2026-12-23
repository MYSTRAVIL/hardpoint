<script lang="ts">
	import { Disclosure } from '@mystravil/hardpoint';

	let open = $state(false);
</script>

<Disclosure title="Shipping and returns" titleAs="h3" bind:open>
	<p>Orders leave the warehouse within two working days. Returns are free for 30 days.</p>
</Disclosure>
<p role="status">The details are {open ? 'shown' : 'hidden'}</p>
