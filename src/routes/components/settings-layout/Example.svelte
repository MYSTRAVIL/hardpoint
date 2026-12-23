<script lang="ts">
	import { SettingsLayout, Switch, TextField, type SettingsLayoutItem } from '@mystravil/hardpoint';

	const items: SettingsLayoutItem[] = [
		{ value: 'profile', label: 'Profile' },
		{ value: 'alerts', label: 'Alerts' }
	];
	let open = $state('');
	let name = $state('Mara Ilves');
	let mentions = $state(true);
</script>

<!-- Wide, the list sits beside the open page; narrow, one shows at a time. -->
<SettingsLayout {items} label="Account preferences" bind:value={open}>
	{#snippet page(item)}
		{#if item.value === 'profile'}
			<TextField label="Display name" bind:value={name} />
		{:else}
			<Switch label="Email me about mentions" bind:checked={mentions} />
		{/if}
	{/snippet}
</SettingsLayout>
