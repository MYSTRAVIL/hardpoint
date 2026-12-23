<script lang="ts">
	import { Button, ListDetail, MediaFrame, MediaImage, Menu, MenuItem } from '@mystravil/hardpoint';
	let pressed = $state(true);
	const long = 'A prompt somebody wrote that runs on well past the width a menu ever takes on any screen, phone or desktop';
</script>

<main class="page">
	<div class="row">
		<Button id="toggle" aria-pressed={pressed} onclick={() => (pressed = !pressed)}>All projects</Button>
		<Button id="toggle-tertiary" variant="tertiary" aria-pressed={pressed}>Manage</Button>
		<Button id="plain">Plain</Button>
	</div>
	<div class="row"><Menu label="Recent">
		{#snippet trigger({ props })}<Button {...props}>Recent</Button>{/snippet}
		<MenuItem oneLine title={long}>{long}</MenuItem>
		<MenuItem>{long}</MenuItem>
	</Menu></div>
	<div class="bare-panes">
		<ListDetail splitFrom="medium">
			{#snippet list()}<p id="pane-list">List</p>{/snippet}
			{#snippet detail()}<p>Detail</p>{/snippet}
		</ListDetail>
	</div>
	<MediaFrame class="hug" id="sized"><MediaImage fit="natural" src="/staircase.jpg?sized" alt="Sized" width={240} height={160} /></MediaFrame>
	<MediaFrame class="hug" id="unsized"><MediaImage fit="natural" src="/staircase.jpg?unsized" alt="Unsized" /></MediaFrame>
	<MediaFrame class="hug" id="unknown"><MediaImage fit="natural" alt="Not known yet" /></MediaFrame>
</main>
