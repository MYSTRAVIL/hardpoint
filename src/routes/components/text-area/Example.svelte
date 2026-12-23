<script lang="ts">
	import { TextArea } from '@mystravil/hardpoint';

	let notes = $state('');
</script>

<div class="field">
	<TextArea
		label="Release notes"
		placeholder="What changed in this release"
		hint="Shown on the release page."
		bind:value={notes}
	/>
</div>
<p role="status">{notes.length} characters</p>

<style>
	.field {
		max-width: 36rem;
		margin-bottom: var(--space-3);
	}
</style>
