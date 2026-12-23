<script>
	import { Button } from '@mystravil/hardpoint';

	let saved = $state(0);
</script>

<div class="row">
	<Button variant="primary" onclick={() => saved++}>Save changes</Button>
	<Button href="/components/chip" opens>Open chips</Button>
	<Button variant="tertiary" onclick={() => (saved = 0)}>Reset</Button>
</div>
<p role="status">Saved {saved} times</p>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		margin-bottom: var(--space-3);
	}
</style>
