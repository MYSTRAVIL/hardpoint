<script lang="ts">
	import { MediaFrame, MediaImage } from '@mystravil/hardpoint';

	// A drawing stands in for your photo: use your own image URL.
	const drawing =
		'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="dimgray"/><circle cx="1100" cy="300" r="160" fill="silver"/><path d="M0 900 500 450 900 800 1200 560 1600 900Z" fill="gainsboro"/></svg>';
	const src = `data:image/svg+xml,${encodeURIComponent(drawing)}`;
</script>

<MediaFrame ratio="16 / 9">
	<MediaImage {src} alt="Pale hills under a silver sun, in a frame" />
</MediaFrame>
