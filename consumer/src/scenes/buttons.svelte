<script>
	import { Button, Menu, MenuItem } from '@mystravil/hardpoint';
	import { Motion } from '@mystravil/hardpoint/motion';
	let clicks = $state(0);
	let paused = $state(false);
	/** @type {HTMLElement | null} */
	let ref = $state(null);
</script>

<main class="page">
	<div id="icon-host" class="row">
		<Button id="b-icon" variant="tertiary" icon type="button" aria-label="Copy" bind:ref onclick={() => clicks++}>
			<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M3 3h8v8H3z" /></svg>
		</Button>
	</div>
	<p id="button-state">clicks={clicks} ref={ref?.tagName}</p>
	<div class="row">
		<Button id="b-primary" variant="primary">Primary</Button>
		<Button id="b-opens" opens>Opens</Button>
		<Button id="b-disabled" disabled>Disabled</Button>
		<Button id="b-link" href="#buttons">Link</Button>
		<Button id="b-link-disabled" href="#buttons" disabled>Disabled link</Button>
	</div>
	<div class="row">
		<Button id="b-danger" tone="danger">Delete</Button>
		<Button id="b-danger-tertiary" variant="tertiary" tone="danger">Remove</Button>
		<Button id="b-danger-disabled" tone="danger" disabled>Delete disabled</Button>
		<Button id="b-danger-icon" variant="tertiary" tone="danger" icon aria-label="Delete item">
			<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M3 4h10M6 4V2h4v2M4 4l.5 9h7L12 4" /></svg>
		</Button>
		<Button id="b-danger-link" tone="danger" href="#buttons">Danger link</Button>
	</div>
	<!-- A current page: a secondary or tertiary button takes the selection look; primary and aria-current="false" do not. -->
	<div id="current" class="row">
		<Button id="b-current" aria-current="page">Reports</Button>
		<Button id="b-current-tertiary" variant="tertiary" aria-current="true">Reports</Button>
		<Button id="b-current-primary" variant="primary" aria-current="page">Reports</Button>
		<Button id="b-current-false" aria-current="false">Reports</Button>
		<span id="current-menu">
			<Menu label="Pages">
				{#snippet trigger({ props })}
					<Button {...props} aria-current="page">Pages</Button>
				{/snippet}
				<MenuItem>Weekly</MenuItem>
				<MenuItem>Monthly</MenuItem>
			</Menu>
		</span>
	</div>
	<!-- Attention: something waits on the user. Idle buttons alternate between their look and the inverse; disabled ones, a plain one and a <Motion paused> one are the comparisons. -->
	<div id="attention" class="row">
		<Button id="b-plain">Update now</Button>
		<Button id="b-attn-secondary" attention>Update now</Button>
		<Button id="b-attn-primary" variant="primary" attention>Update now</Button>
		<Button id="b-attn-tertiary" variant="tertiary" attention>Update now</Button>
		<Button id="b-attn-disabled" attention disabled>Update now</Button>
		<Button id="b-attn-link-disabled" attention href="#buttons" disabled>Update now</Button>
		<Button id="b-attn-icon" variant="tertiary" icon attention aria-label="Update now">
			<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M8 3v7M5 7l3 3 3-3M3 13h10" /></svg>
		</Button>
		<Button id="b-plain-primary" variant="primary">Update now</Button>
		<Motion {paused}>
			<Button id="b-attn-paused" attention>Update now</Button>
		</Motion>
		<Button id="b-attn-pause" onclick={() => (paused = !paused)}>{paused ? 'Resume' : 'Pause'} animations</Button>
	</div>
</main>
