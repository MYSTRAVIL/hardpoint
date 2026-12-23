<script lang="ts">
	import { Select, type SelectItem } from '@mystravil/hardpoint';

	const items: SelectItem[] = [
		{ value: 'da', label: 'Dansk' },
		{ value: 'de', label: 'Deutsch' },
		{ value: 'en', label: 'English' },
		{ value: 'es', label: 'Español' },
		{ value: 'fr', label: 'Français' }
	];
	let locale = $state('en');
</script>

<div class="field">
	<Select label="Interface language" {items} bind:value={locale} />
</div>
<p role="status">Language: {locale}</p>

<style>
	.field {
		max-width: 24rem;
		margin-bottom: var(--space-3);
	}
</style>
