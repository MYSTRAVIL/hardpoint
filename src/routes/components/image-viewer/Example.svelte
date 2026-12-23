<script lang="ts">
	import { ImageViewer, MediaFrame, MediaImage } from '@mystravil/hardpoint';

	// A drawing stands in for your photo: use your own image URL.
	const src = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="dimgray"/><circle cx="800" cy="300" r="160" fill="silver"/></svg>')}`;
	const alt = 'A silver sun over a grey field';
	let open = $state(false);
</script>

<ImageViewer bind:open {src} {alt} title="Sun">
	{#snippet trigger({ props })}
		<button {...props} class="thumbnail">
			<MediaFrame ratio="3 / 2"><MediaImage {src} {alt} /></MediaFrame>
		</button>
	{/snippet}
</ImageViewer>

<style>
	.thumbnail {
		display: block;
		width: 100%;
		max-width: 20rem;
		padding: 0;
		border: 0;
		background: none;
	}
</style>
