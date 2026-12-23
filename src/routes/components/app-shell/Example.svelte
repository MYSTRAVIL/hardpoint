<script lang="ts">
	import { AppShell } from '@mystravil/hardpoint';

	const destinations = [
		{ href: '/projects', label: 'Projects' },
		{ href: '/tasks', label: 'Tasks' },
		{ href: '/settings', label: 'Settings' }
	];
	// Your router says which destination is open.
	const current = '/projects';
</script>

<AppShell title="Projects" {destinations} {current}>
	{#snippet brand()}
		<a href="/">Acme</a>
	{/snippet}
	<h2>Website redesign</h2>
	<p>The page’s content goes here.</p>
</AppShell>
