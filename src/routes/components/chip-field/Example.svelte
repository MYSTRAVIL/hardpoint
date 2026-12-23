<script lang="ts">
	import { ChipField } from '@mystravil/hardpoint';

	let topics = $state(['Design', 'Release notes']);
</script>

<ChipField
	label="Article topics"
	bind:value={topics}
	suggestions={['Design', 'Release notes', 'Tutorials', 'Interviews']}
	hint="Press Enter to add a topic."
/>
