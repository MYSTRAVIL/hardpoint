<script lang="ts">
	import { Button, Menu, MenuItem } from '@mystravil/hardpoint';

	// The anchor is the page's only and so its last tabbable control: Tab from
	// the open menu has nothing to move to.
	let open = $state(false);
	let send = $state<HTMLElement | null>(null);
</script>

<main class="page">
	<p>An anchored menu whose anchor is the last control on the page.</p>
	<Button
		bind:ref={send}
		variant="primary"
		onkeydown={(e: KeyboardEvent) => {
			if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
				e.preventDefault();
				open = true;
			}
		}}>Send</Button
	>
	<Menu label="Send options" anchor={send} bind:open>
		<MenuItem>Send later</MenuItem>
		<MenuItem>Send without sound</MenuItem>
	</Menu>
</main>
