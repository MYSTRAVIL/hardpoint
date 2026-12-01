<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import CheckboxGroup from '#lib/components/CheckboxGroup.svelte';
	import KeyValueList from '#lib/components/KeyValueList.svelte';
	import NativeSelect from '#lib/components/NativeSelect.svelte';
	import RadioGroup from '#lib/components/RadioGroup.svelte';
	import Section, { type SectionTitleElement } from '#lib/components/Section.svelte';
	import type { SettingsLayoutItem } from '#lib/components/SettingsLayout.svelte';
	import Switch from '#lib/components/Switch.svelte';
	import TextField from '#lib/components/TextField.svelte';
	import { prefs } from './categories.svelte';

	type Props = {
		/** The category whose page this is. */
		item: SettingsLayoutItem;
		/** The level of the section titles: one below the page title. */
		sectionAs?: SectionTitleElement;
		/** The pairing code field on the Devices page, for a dialog's initialFocus. */
		codeField?: HTMLInputElement | null;
	};
	let { item, sectionAs = 'h3', codeField = $bindable(null) }: Props = $props();

	function pair(event: SubmitEvent) {
		event.preventDefault();
		prefs.pairingSent = prefs.pairingCode.trim();
	}
</script>

<!--
	One category's page in the settings demos. Neutral content only: the
	fields of a plain app, kept in `prefs`.
-->
{#if item.value === 'account'}
	<Section title="Profile" titleAs={sectionAs}>
		<div class="fields">
			<TextField label="Name" autocomplete="name" bind:value={prefs.name} />
			<TextField
				label="Email"
				type="email"
				autocomplete="email"
				hint="Sign-in links go to this address."
				bind:value={prefs.email}
			/>
		</div>
	</Section>
	<Section title="Sign-in" titleAs={sectionAs}>
		<KeyValueList
			items={[
				{ key: 'Last sign-in', value: '2026-11-28 09:14' },
				{ key: 'Method', value: 'Email link' }
			]}
			keyWidth="9rem"
		/>
	</Section>
{:else if item.value === 'devices'}
	<Section title="This device" titleAs={sectionAs}>
		<KeyValueList
			items={[
				{ key: 'Name', value: 'Desk computer' },
				{ key: 'Added', value: '2026-10-02' }
			]}
			keyWidth="9rem"
		/>
	</Section>
	<Section title="Pair a device" titleAs={sectionAs}>
		<form class="fields" onsubmit={pair}>
			<p class="text">Open the app on the new device and enter the code it shows.</p>
			<TextField
				label="Pairing code"
				inputmode="numeric"
				autocomplete="one-time-code"
				enterkeyhint="done"
				hint="Six digits."
				bind:value={prefs.pairingCode}
				bind:ref={codeField}
			/>
			<div>
				<Button type="submit">Pair</Button>
			</div>
			<p class="hp-caption text" aria-live="polite">
				{#if prefs.pairingSent}Waiting for the device to confirm code <code>{prefs.pairingSent}</code>.{/if}
			</p>
		</form>
	</Section>
{:else if item.value === 'projects'}
	<div class="fields">
		<NativeSelect
			label="Open at start"
			items={[
				{ value: 'last', label: 'The last project' },
				{ value: 'list', label: 'The project list' }
			]}
			bind:value={prefs.openAtStart}
		/>
		<Switch
			label="Show archived projects"
			hint="Archived projects come last in the list."
			bind:checked={prefs.showArchived}
		/>
	</div>
{:else if item.value === 'defaults'}
	<div class="fields">
		<NativeSelect
			label="New items start in"
			items={[
				{ value: 'todo', label: 'To do' },
				{ value: 'doing', label: 'In progress' }
			]}
			bind:value={prefs.newItemsIn}
		/>
		<RadioGroup
			label="Sort lists by"
			items={[
				{ value: 'name', label: 'Name' },
				{ value: 'changed', label: 'Date changed' },
				{ value: 'created', label: 'Date created' }
			]}
			bind:value={prefs.sortBy}
		/>
	</div>
{:else if item.value === 'messages'}
	<div class="fields">
		<Switch label="Send with Enter" hint="Shift and Enter start a new line." bind:checked={prefs.sendWithEnter} />
		<Switch label="Show link previews" bind:checked={prefs.linkPreviews} />
		<NativeSelect
			label="Text size"
			items={[
				{ value: 'small', label: 'Small' },
				{ value: 'medium', label: 'Medium' },
				{ value: 'large', label: 'Large' }
			]}
			bind:value={prefs.textSize}
		/>
	</div>
{:else if item.value === 'notifications'}
	<div class="fields">
		<Switch
			label="Notifications on this device"
			hint="The browser asks for permission the first time."
			bind:checked={prefs.notifyHere}
		/>
	</div>
	<Section title="Notify me about" titleAs={sectionAs}>
		<CheckboxGroup
			label="Events"
			items={[
				{ value: 'mentions', label: 'Mentions' },
				{ value: 'replies', label: 'Replies to my messages' },
				{ value: 'status', label: 'Status changes' },
				{ value: 'due', label: 'Due dates' },
				{ value: 'members', label: 'New members' },
				{ value: 'summary', label: 'A weekly summary' }
			]}
			bind:value={prefs.notifyAbout}
		/>
	</Section>
	<Section title="Quiet hours" titleAs={sectionAs}>
		<div class="fields">
			<Switch label="Use quiet hours" hint="No sounds and no banners between these times." bind:checked={prefs.quietHours} />
			<TextField label="From" type="time" bind:value={prefs.quietFrom} />
			<TextField label="To" type="time" bind:value={prefs.quietTo} />
		</div>
	</Section>
{:else if item.value === 'appearance'}
	<div class="fields">
		<RadioGroup
			label="Density"
			items={[
				{ value: 'comfortable', label: 'Comfortable' },
				{ value: 'compact', label: 'Compact', hint: 'Shorter rows on a mouse; touch keeps 44px.' }
			]}
			bind:value={prefs.density}
		/>
		<Switch
			label="Reduce motion"
			hint="Follows the device’s setting until you change it here."
			bind:checked={prefs.reduceMotion}
		/>
	</div>
{:else}
	<div class="fields">
		<KeyValueList
			items={[
				{ key: 'Version', value: '2.4.0' },
				{ key: 'Build', value: '2026.11.30-1' },
				{ key: 'Licence', value: 'MIT' }
			]}
			keyWidth="9rem"
		/>
		<p class="text">The settings of a demo app. Nothing here leaves this tab.</p>
	</div>
{/if}

<style>
	.fields {
		display: grid;
		gap: var(--space-5);
		max-width: var(--measure);
	}
	/* A page that opens with fields and goes on with sections. */
	.fields + :global(.hp-section) {
		margin-top: var(--space-12);
	}
	.text {
		color: var(--muted);
	}
	code {
		font-size: 0.875em;
	}
</style>
