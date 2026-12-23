<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { untrack } from 'svelte';
	import LabelsTable from '../../LabelsTable.svelte';
	import Button from '#lib/components/Button.svelte';
	import Dialog from '#lib/components/Dialog.svelte';
	import SettingsLayout, { type SettingsLayoutItem } from '#lib/components/SettingsLayout.svelte';
	import Switch from '#lib/components/Switch.svelte';
	import CategoryPage from './CategoryPage.svelte';
	import { categories, groupedCategories } from './categories.svelte';
	import ExampleFrame from '../../Example.svelte';
	import Example from './Example.svelte';
	import exampleCode from './Example.svelte?raw';

	// ---- Try it: leaving a category out, and the back gesture ---------------

	// An app leaves out a category it cannot show. The switch stands in for
	// the reason, such as a browser without notifications.
	let notificationsShown = $state(true);
	const items = $derived(
		notificationsShown ? categories : categories.filter((item) => item.value !== 'notifications')
	);

	let value = $state('');
	let stacked = $state(false);

	// While the layout is narrow, opening a category adds a history entry, so
	// the browser's Back and the phone's back gesture return to the list. The
	// layout's own Back goes through history too, so the entry never stays
	// behind. Outside SvelteKit: history.pushState and a popstate listener.
	function choose(next: string) {
		if (stacked && !next && page.state.settingsLayout) {
			history.back();
			return;
		}
		if (stacked && next && !value) goto(page.url.href, { state: { settingsLayout: next }, shallow: true });
		value = next;
	}

	// The entry is gone: the list shows again.
	$effect(() => {
		if (page.state.settingsLayout) return;
		untrack(() => {
			if (stacked) value = '';
		});
	});

	// ---- In a dialog ------------------------------------------------------

	let dialogOpen = $state(false);
	let dialogValue = $state('');
	let pairing = $state(false);
	let codeField = $state<HTMLInputElement | null>(null);

	// The Settings button, the dialog's trigger, opens it at the list (side
	// by side, at the first category). Pair a device opens it at Devices,
	// and focus starts in the code field.
	function setOpen(next: boolean) {
		if (next) {
			dialogValue = '';
			pairing = false;
		}
		dialogOpen = next;
	}
	function pairDevice() {
		dialogValue = 'devices';
		pairing = true;
		dialogOpen = true;
	}
</script>

<svelte:head>
	<title>Settings layout · Components · Hardpoint</title>
</svelte:head>

{#snippet settingsPage(item: SettingsLayoutItem)}
	<CategoryPage {item} />
{/snippet}

{#snippet dialogPage(item: SettingsLayoutItem)}
	<CategoryPage {item} sectionAs="h4" bind:codeField />
{/snippet}

<header><h1 class="hp-view-title">Settings layout</h1></header>

<main id="main" tabindex="-1">
	<p class="intro">
		An app’s settings in categories, one page per category. <code>SettingsLayout</code> picks its form by
		its own width, not the window’s. From 600px the category list is a column at the start that stays in
		view, and the open category’s page fills the rest. Narrower, the list opens one category at a time, and a
		back control at the top of the page returns to the list. There the page and the list each come in
		with a short move; side by side pages change at once.
	</p>

	<ExampleFrame code={exampleCode}><Example /></ExampleFrame>

	<section aria-labelledby="try">
		<h2 id="try" class="hp-section-title">Try it</h2>
		<p class="lede">
			Eight categories at the width of this column: side by side on a computer, one at a time on a phone.
			Open a category, then make the window narrower than about 650px. On a phone the browser’s Back closes
			the open category. The switch leaves Notifications out, as an app leaves out a category it cannot
			show.
		</p>
		<div class="options">
			<Switch label="Show Notifications" bind:checked={notificationsShown} />
		</div>
		<div class="in-page">
			<SettingsLayout {items} label="Settings" bind:value={() => value, choose} bind:stacked page={settingsPage} />
		</div>
	</section>

	<section aria-labelledby="groups">
		<h2 id="groups" class="hp-section-title">Groups</h2>
		<p class="lede">
			With a <code>group</code> on each item, the rows sit under caps headings. Rows without a group come
			first, then each group in the order its first row appears.
		</p>
		<div class="in-page">
			<SettingsLayout items={groupedCategories} label="Settings in groups" page={settingsPage} />
		</div>
	</section>

	<section aria-labelledby="dialog">
		<h2 id="dialog" class="hp-section-title">In a dialog</h2>
		<p class="lede">
			Settings in a <code>fullscreen</code> Dialog: the whole screen on a phone, where the list opens one
			category at a time. From 600px the dialog is centred, and a class on it sets
			<code>--dialog-width</code> to 880px and <code>--dialog-height</code> to
			<code>min(85dvh, 720px)</code>, so the layout has room for the list beside the page and keeps its
			height while the categories change. Pair a device opens the same dialog at Devices with focus in the
			code field, through Dialog’s <code>initialFocus</code>.
		</p>
		<div class="row">
			<Dialog
				title="Settings"
				fullscreen
				class="settings-dialog"
				bind:open={() => dialogOpen, setOpen}
				initialFocus={() => (pairing ? codeField : null)}
			>
				{#snippet trigger({ props })}
					<Button {...props}>Settings</Button>
				{/snippet}
				<SettingsLayout items={categories} label="Settings" titleAs="h3" bind:value={dialogValue} page={dialogPage} />
			</Dialog>
			<Button onclick={pairDevice}>Pair a device</Button>
		</div>
	</section>

	<section aria-labelledby="usage">
		<h2 id="usage" class="hp-section-title">Usage</h2>
		<ul class="notes">
			<li>
				<strong>Items.</strong> <code>items</code> takes <code>{'{ value, label, group? }'}</code> in order;
				leave out the categories the app does not show. <code>label</code> is a short fixed string: the row
				shows it in caps and the page’s title as written. Items may carry extra fields that the
				<code>page</code> snippet reads.
			</li>
			<li>
				<strong>Pages.</strong> The <code>page</code> snippet receives the open item and renders its content
				under the title. Only the page on screen is mounted, so keep settings in the app’s state, not in
				the page. <code>titleAs</code> sets the title’s level: <code>h2</code> by default, <code>h3</code>
				inside a Dialog, whose title is an <code>h2</code>. The page is a <code>section</code> named by its
				title.
			</li>
			<li>
				<strong>Value.</strong> <code>bind:value</code> holds the open category, or <code>''</code> for none.
				A value that is not in <code>items</code> counts as <code>''</code>. Set it to open the layout at a
				category, as the Pair a device button does. <code>label</code> names the list, a
				<code>nav</code>, for screen readers.
			</li>
			<li>
				<strong>From 600px of the layout’s own width.</strong> The list is a column of
				<code>--settings-layout-list-width</code> (192px) at the start, and it stays in view while a long
				page scrolls, in a dialog’s body or in the window. The open category, or the first row when
				<code>value</code> is <code>''</code>, shows beside it; its row has <code>aria-current="page"</code>
				and the selected tint and edge. Choosing a row keeps focus on it, and when the page’s top is above
				the visible part, it scrolls back into view.
			</li>
			<li>
				<strong>Narrower.</strong> With <code>value</code> <code>''</code> only the list shows, and each row
				ends in a small ▸. A row opens its page with a back control and the title at the top; both stay in
				view while the page scrolls. Back sets <code>value</code> to <code>''</code>.
				<code>bind:stacked</code> reads which form shows.
			</li>
			<li>
				<strong>Focus.</strong> In the narrow form, choosing a row focuses the page’s title, and Back
				focuses the row of the category that was open. Otherwise focus moves only when it would be lost: it
				sat in a part that went away, such as the list when the window narrows with a page open. Focus never
				moves on the first render, and a <code>value</code> the app sets leaves the app’s own focus alone.
			</li>
			<li>
				<strong>Back.</strong> The layout touches no history and no keys, and <kbd>Escape</kbd> still closes
				a dialog around it. To let the phone’s back gesture close a category, push a history entry when a
				category opens while <code>stacked</code>, set <code>value = ''</code> on
				<code>popstate</code>, and send the layout’s Back to <code>history.back()</code> through a function
				binding: <code>bind:value={'{() => value, choose}'}</code>. This page’s first demo does that in
				SvelteKit, with <code>goto(url, {'{ state, shallow: true }'})</code> and <code>page.state</code>.
			</li>
			<li>
				<strong>Pinned parts.</strong> The list and the narrow page’s head pin to the top of whatever
				scrolls the layout. When a pinned header covers that edge, as on this page, set
				<code>--settings-layout-top</code> to its height with a class:
				<code>.in-page &#123; --settings-layout-top: calc(var(--header-height) + env(safe-area-inset-top)); &#125;</code>.
			</li>
			<li>
				<code>ref</code> binds the root, <code>div.hp-settings-layout</code>; <code>class</code> and other
				attributes go to it. It carries <code>data-stacked</code> below 600px and <code>data-open</code> while
				<code>value</code> names a category. Parts: <code>.hp-settings-layout-list</code>, its rows
				<code>.hp-settings-layout-row</code> (with <code>data-value</code>), the page
				<code>.hp-settings-layout-page</code>, its head <code>.hp-settings-layout-head</code> with the title
				<code>.hp-settings-layout-title</code>, and the content <code>.hp-settings-layout-body</code>.
			</li>
		</ul>
	</section>

	<section aria-labelledby="labels">
		<h2 id="labels" class="hp-section-title">Labels</h2>
		<LabelsTable
			rows={[
				{ prop: 'backLabel', value: 'Back', shows: 'The back control at the top of a page while the layout is narrow.' }
			]}
		/>
	</section>
</main>

<style>
	.intro,
	.lede {
		max-width: var(--measure);
		color: var(--muted);
	}
	.lede {
		margin: var(--space-2) 0 var(--space-5);
	}

	section {
		margin-top: var(--space-12);
	}

	code,
	kbd {
		font-size: 0.875em;
	}

	.notes {
		display: grid;
		gap: var(--space-3);
		max-width: var(--measure);
		margin: var(--space-3) 0 0;
		padding-left: var(--space-5);
		color: var(--muted);
	}
	.notes strong {
		color: var(--text);
		font-weight: 500;
	}

	.options {
		max-width: var(--measure);
		margin-bottom: var(--space-5);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}

	/* This page scrolls under the docs header, so the layout's pinned parts
	   stop below it. */
	.in-page {
		--settings-layout-top: calc(var(--header-height) + env(safe-area-inset-top));
	}

	/* The dialog renders at the end of the page, outside this component's
	   markup, so its class is global. */
	:global(.settings-dialog) {
		--dialog-width: 880px;
		--dialog-height: min(85dvh, 720px);
	}
</style>
