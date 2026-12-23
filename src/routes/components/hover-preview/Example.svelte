<script lang="ts">
	import { HoverPreview, MediaFrame, MediaImage } from '@mystravil/hardpoint';

	// Stands in for your images: a small file for the thumbnail, the large one in the preview.
	const drawing =
		'<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><rect width="1280" height="720" fill="dimgray"/><circle cx="880" cy="240" r="128" fill="silver"/><path d="M0 720 400 360 720 640 960 448 1280 720Z" fill="gainsboro"/></svg>';
	const src = `data:image/svg+xml,${encodeURIComponent(drawing)}`;
</script>

<!-- One link holds the thumbnail and the title. Its text names it, so both images are decorative. -->
<a class="film" href="https://example.com/films/pale-hills" target="_blank" rel="noreferrer">
	<HoverPreview>
		{#snippet trigger({ props })}
			<img {...props} {src} alt="" width="112" height="63" />
		{/snippet}
		<MediaFrame ratio="16 / 9"><MediaImage {src} alt="" /></MediaFrame>
	</HoverPreview>
	Pale hills under a silver sun
</a>

<style>
	.film {
		display: inline-flex;
		align-items: center;
		gap: var(--space-3);
	}
</style>
