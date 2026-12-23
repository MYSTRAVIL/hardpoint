<script lang="ts">
	import { Button, KeyValueList, Section } from '@mystravil/hardpoint';

	const members = [
		{ key: 'Owner', value: 'Lena Fischer' },
		{ key: 'Editor', value: 'Omar Haddad' },
		{ key: 'Viewer', value: 'Priya Nair' }
	];
</script>

<Section title="Members" meta="3 people">
	{#snippet actions()}
		<Button>Invite someone</Button>
	{/snippet}
	<KeyValueList items={members} />
</Section>
