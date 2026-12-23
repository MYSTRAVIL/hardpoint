<script lang="ts">
	import { Button, Tooltip } from '@mystravil/hardpoint';

	let notes = $state(0);
</script>

<!-- The tooltip never opens on touch, so the button's aria-label carries the text too. -->
<Tooltip text="Add note">
	{#snippet trigger({ props })}
		<Button {...props} icon variant="tertiary" aria-label="Add note" onclick={() => notes++}>
			<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true">
				<path d="M8 3v10M3 8h10" />
			</svg>
		</Button>
	{/snippet}
</Tooltip>
<p role="status">{notes} notes</p>
