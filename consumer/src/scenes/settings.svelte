<script lang="ts">
	import { Button, Dialog, SettingsLayout, Switch, TextField, type SettingsLayoutItem } from '@mystravil/hardpoint';
	const items: SettingsLayoutItem[] = [
		{ value: 'account', label: 'Account' },
		{ value: 'devices', label: 'Devices' },
		{ value: 'messages', label: 'Messages' },
		{ value: 'about', label: 'About' }
	];
	// The wide layout shows the group headings too.
	const grouped: SettingsLayoutItem[] = items.map((item) => ({
		...item,
		group: item.value === 'account' || item.value === 'devices' ? 'You' : 'This app'
	}));
	let narrowValue = $state('');
	let wideValue = $state('');
	let open = $state(false);
	let dialogValue = $state('');
	let pairing = $state(false);
	let code = $state<HTMLInputElement | null>(null);
	function openAt(at: string) {
		dialogValue = at;
		pairing = at === 'devices';
		open = true;
	}
</script>

{#snippet content(item: SettingsLayoutItem)}
	<p>{item.label} settings go here.</p>
	<Switch label="{item.label} option" />
{/snippet}

{#snippet dialogContent(item: SettingsLayoutItem)}
	{#if item.value === 'devices'}
		<TextField label="Pairing code" inputmode="numeric" bind:ref={code} />
	{:else}
		{@render content(item)}
	{/if}
{/snippet}

<main class="page">
	<!-- Below 600px of its own width: the list, then one page at a time. -->
	<div class="settings-narrow">
		<SettingsLayout {items} label="Narrow settings" bind:value={narrowValue} page={content} />
	</div>
	<!-- From 600px of its own width: the list beside the page, on the phone too (in a box that scrolls sideways). -->
	<div class="settings-scroll">
		<div class="settings-wide">
			<SettingsLayout items={grouped} label="Wide settings" titleAs="h3" bind:value={wideValue} page={content} />
		</div>
	</div>
	<div class="row">
		<Button onclick={() => openAt('')}>Open settings</Button>
		<Button onclick={() => openAt('devices')}>Pair a device</Button>
	</div>
	<Dialog
		title="Settings"
		fullscreen
		class="wide-dialog"
		bind:open
		initialFocus={() => (pairing ? code : null)}
	>
		<SettingsLayout {items} label="Dialog settings" titleAs="h3" bind:value={dialogValue} page={dialogContent} />
	</Dialog>
</main>
