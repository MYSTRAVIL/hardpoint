<script lang="ts">
	import { TabNav } from '@mystravil/hardpoint';

	// Each tab is a link to a page. The app's router opens it and passes the
	// open page back as `current`.
	const items = [
		{ href: '/projects/atlas', label: 'Overview' },
		{ href: '/projects/atlas/tasks', label: 'Tasks' },
		{ href: '/projects/atlas/files', label: 'Files' }
	];
	let current = $state(items[0].href);

	// A demo only: keep the click on this page.
	function follow(event: MouseEvent) {
		const link = (event.target as Element).closest('a');
		if (!link) return;
		event.preventDefault();
		current = link.getAttribute('href') ?? current;
	}
</script>

<TabNav {items} {current} label="Atlas project pages" onclick={follow} />
