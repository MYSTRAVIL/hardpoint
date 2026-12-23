<script>
	import { TextField } from '@mystravil/hardpoint';
	/** @type {{ label: string }} */
	let { label } = $props();
	// The state lives in here, as in an app's own form component: a rebuilt overlay would lose it.
	let value = $state('');
</script>

<TextField {label} bind:value />
