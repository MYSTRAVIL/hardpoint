<!--
	The specimen app's frame: AppShell with the app's brand and its three
	destinations. Every page under /app renders inside it and passes its own
	view title and page controls. The shell stays still from page to page;
	the content in <main> comes in as rule 1 says (BRIEF, Motion): one
	level deeper (a list to its project) it fades in with a move from the
	end side, back up a level from the start side, and at the same level
	(another destination) it fades in place.

	The frame also sets the motion tier for its page: `expressive` is true
	when this is the view's first load in the tab (see first-load.ts). The
	page decides it once, when it mounts, and passes the same value for as
	long as the page lives. A first load that staggers its content in
	(`staggers`) plays no page entrance over it: the stagger is how that
	page comes in.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { AppShell, type AppShellDestination } from '#lib';
	import { Motion, enter, type Entrance } from '#lib/motion/index.js';
	import type { View } from './first-load';

	let {
		title,
		controls,
		expressive = false,
		staggers = false,
		children
	}: {
		/** The view title, a fixed string set in caps in the header. */
		title: string;
		/** Filters or page actions for this view. */
		controls?: Snippet;
		/** The first load of this view in the tab: render it in the expressive tier. */
		expressive?: boolean;
		/**
		 * This load brings the content in with a stagger of its own (an
		 * expressive first load), so the page entrance gives way to it.
		 */
		staggers?: boolean;
		children: Snippet;
	} = $props();

	const destinations: AppShellDestination[] = [
		{ href: '/app', label: 'Projects', icon: projectsIcon },
		{ href: '/app?view=mine', label: 'Mine', icon: mineIcon },
		{ href: '/app/settings', label: 'Settings', icon: settingsIcon }
	];

	// The app decides which destination a page belongs to: a project's page
	// belongs to Projects.
	const current = $derived.by(() => {
		const { pathname, searchParams } = page.url;
		if (pathname === '/app/settings') return '/app/settings';
		if (pathname === '/app' && searchParams.get('view') === 'mine') return '/app?view=mine';
		return '/app';
	});

	// ---- Page changes (motion rule 1) -------------------------------------

	function viewOf({ pathname }: URL): View | undefined {
		if (pathname === '/app') return 'list';
		if (pathname === '/app/detail') return 'project';
		if (pathname === '/app/settings') return 'settings';
		return undefined;
	}

	// The project page sits one level under the lists, Projects and Mine
	// alike; every other change is across, at the same level.
	const above: Partial<Record<View, View>> = { project: 'list' };

	/** How the page after `from` comes in; none when only the hash changed. */
	function entrance(from: URL, to: URL): Entrance | undefined {
		if (from.pathname === to.pathname && from.search === to.search) return undefined;
		const was = viewOf(from);
		const now = viewOf(to);
		if (was && now && above[now] === was) return 'forward';
		if (was && now && above[was] === now) return 'back';
		return 'fade';
	}

	// SvelteKit calls this once the new page is in the DOM, before the next
	// frame, both for the navigation that mounted this frame and for later
	// ones that keep it (Projects to Mine). The first load of the document
	// cuts. <main> is AppShell's, with its default id.
	let mounted = false;
	afterNavigate(({ from, to, type }) => {
		const mounting = !mounted;
		mounted = true;
		if (type === 'enter' || !from || !to || (mounting && staggers)) return;
		const how = entrance(from.url, to.url);
		const main = document.getElementById('main');
		if (how && main) enter(main, how);
	});
</script>

{#snippet projectsIcon()}
	<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M2 3.5h4.5l1.5 2h6v7H2z" /></svg>
{/snippet}
{#snippet mineIcon()}
	<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M5.5 2.5h5v5h-5zM2.5 13.5v-3h11v3" /></svg>
{/snippet}
{#snippet settingsIcon()}
	<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M2 4.5h12M2 11.5h12M5.5 2.5v4M10.5 9.5v4" /></svg>
{/snippet}

<Motion tier={expressive ? 'expressive' : 'quiet'}>
	<AppShell {title} {destinations} {current} {controls}>
		{#snippet brand()}
			<!-- Leads back to the docs index, as on /components/app-shell. -->
			<a class="wordmark hp-pixel" href="/">HARDPOINT</a>
		{/snippet}

		{@render children()}
	</AppShell>
</Motion>

<style>
	/* The brand link: at least the hit target, centred in the header row.
	   Its 32px pixel line keeps even free space in a 44px box. */
	.wordmark {
		display: flex;
		align-items: center;
		min-height: var(--hit-target);
		text-decoration: none;
	}
</style>
