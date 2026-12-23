<script lang="ts">
	import { TextField } from '@mystravil/hardpoint';

	let name = $state('');
	let email = $state('');
</script>

<div class="form">
	<TextField label="Workspace name" hint="Shown in the sidebar." autocomplete="off" bind:value={name} />
	<TextField label="Billing email" type="email" autocomplete="email" bind:value={email} />
</div>
<p role="status">{name ? `Workspace: ${name}` : 'No name yet'}</p>

<style>
	.form {
		display: grid;
		gap: var(--space-4);
		max-width: 28rem;
		margin-bottom: var(--space-3);
	}
</style>
