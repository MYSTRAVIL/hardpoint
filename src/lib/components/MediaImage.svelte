<script lang="ts" module>
	import type { HTMLImgAttributes } from 'svelte/elements';

	export type MediaImageProps = Omit<HTMLImgAttributes, 'src' | 'alt' | 'children'> & {
		/**
		 * The image's URL. Leave it undefined while the app does not know it
		 * yet: the frame waits, as it does while the image loads. A different
		 * URL starts a new load; the same one changes nothing.
		 */
		src?: string;
		/** The text alternative, required. `""` for a decorative image. */
		alt: string;
		/**
		 * `cover` (default): the image fills a frame that has a size of its own,
		 * and crops. `natural`: the image shows whole at its own size, never
		 * wider than the room it has, and gives a frame without a `ratio` its
		 * height. Pass `width` and `height` when the app knows them: they hold
		 * the image's box until it arrives. Without them a 4:3 box up to
		 * `--media-image-width` (360px) wide holds the place.
		 */
		fit?: 'cover' | 'natural';
		/** The `<img>` element, while there is a `src`. Bindable, read-only. */
		ref?: HTMLImageElement | null;
	};
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { useMotion } from '../motion/context.js';
	import { duration } from '../motion/transitions.js';
	import Skeleton from './Skeleton.svelte';
	import { resolveImage } from './internal/resolve.js';

	let { src, alt, fit = 'cover', ref = $bindable(null), class: className, ...rest }: MediaImageProps = $props();

	/** The size the app knows before the image loads, for the box that holds its place. */
	const size = $derived.by(() => {
		const width = Number(rest.width);
		const height = Number(rest.height);
		return width > 0 && height > 0 ? { width, height } : undefined;
	});

	const motion = useMotion();

	// waiting: no src yet, or the image has not loaded; the block shows
	//   after --skeleton-delay. fade and resolve: the image reveals over the
	//   block. shown: the image alone. error: the image failed to load.
	type Phase = 'waiting' | 'fade' | 'resolve' | 'shown' | 'error';
	let phase = $state<Phase>('waiting');

	let root = $state<HTMLDivElement>();
	/** The src the phase belongs to. */
	let current = untrack(() => src);
	/** The image a resolve draws, and its step in ms, read when it arrived. */
	let arrived: HTMLImageElement | undefined;
	let step = 0;
	/** When the block became visible: its mount plus --skeleton-delay, as the block reads it. */
	let blockSince = 0;

	function blockMounted(node: HTMLElement) {
		blockSince = performance.now() + duration(node, '--skeleton-delay');
	}

	// Before the DOM update, so the image of a new src starts hidden. A block
	// already on screen stays: the wait goes on with the new src.
	$effect.pre(() => {
		const next = src;
		untrack(() => {
			if (next === current) return;
			current = next;
			phase = 'waiting';
		});
	});

	// One <img> per src (see the {#key} below), so this runs once per load.
	// The app's own onload and onerror sit on the element through `rest` and
	// fire as usual.
	function watch(img: HTMLImageElement) {
		return untrack(() => {
			let alive = true;
			let pending = false;
			let cancel: (() => void) | undefined;

			const fail = () => {
				if (alive && phase === 'waiting') phase = 'error';
			};

			// The image is decoded, so its first frame on screen is never blank.
			const arrive = () => {
				if (!alive || phase !== 'waiting') return;
				const node = root;
				// Before the block showed, or with no box to reveal in: at once.
				const block = node?.querySelector(':scope > .hp-skeleton');
				if (!node || block?.getAttribute('data-state') !== 'visible' || !node.clientWidth || !node.clientHeight) {
					phase = 'shown';
					return;
				}
				// A block that showed stays at least --skeleton-hold.
				const left = duration(node, '--skeleton-hold') - (performance.now() - blockSince);
				if (left > 0) {
					const hold = setTimeout(() => reveal(node), left);
					cancel = () => clearTimeout(hold);
					return;
				}
				reveal(node);
			};

			const reveal = (node: HTMLElement) => {
				if (!alive || phase !== 'waiting') return;
				// Read now, so a token retuned during the load applies.
				if (motion.expressive && img.naturalWidth > 0) {
					step = duration(node, '--resolve-step');
					if (step > 0) {
						arrived = img;
						phase = 'resolve';
						return;
					}
				}
				const ms = duration(node, '--dur-reveal');
				if (ms <= 0) {
					phase = 'shown';
					return;
				}
				const settle = getComputedStyle(node).getPropertyValue('--settle').trim();
				// Started before the DOM update, so the image's first frame is
				// already at 0 over the block.
				const fade = img.animate(
					{ opacity: [0, 1] },
					{ duration: ms, easing: CSS.supports('transition-timing-function', settle) ? settle : 'ease-out' }
				);
				fade.onfinish = () => {
					if (alive) phase = 'shown';
				};
				cancel = () => fade.cancel();
				phase = 'fade';
			};

			const onload = () => {
				// Only the first load counts: a later one is a new srcset
				// candidate, or an event Svelte replays after hydration.
				if (pending || phase !== 'waiting') return;
				pending = true;
				img.decode().then(arrive, () => {
					if (img.naturalWidth > 0) arrive();
					else fail();
				});
			};

			if (img.complete) {
				// Cached, or loaded before hydration: at once. A complete image
				// without a size is broken, unless it is an SVG without one.
				if (img.naturalWidth > 0) phase = 'shown';
				else
					img.decode().then(() => {
						if (alive && phase === 'waiting') phase = 'shown';
					}, fail);
			}
			img.addEventListener('load', onload);
			img.addEventListener('error', fail);
			return () => {
				alive = false;
				cancel?.();
				img.removeEventListener('load', onload);
				img.removeEventListener('error', fail);
			};
		});
	}

	// The canvas mounts with the resolve, after the DOM update and before it
	// is painted; it unmounts when the resolve ends or a new src starts.
	function mosaic(canvas: HTMLCanvasElement) {
		return untrack(() => {
			const img = arrived;
			if (!img) {
				phase = 'shown';
				return;
			}
			return resolveImage(canvas, img, step, () => {
				if (phase === 'resolve') phase = 'shown';
			});
		});
	}
</script>

<!--
	An image that fills a MediaFrame and takes over from a skeleton block
	when it loads (BRIEF, motion rules 2 and 10):

	  <MediaFrame ratio="3 / 2"><MediaImage src={url} alt="…" /></MediaFrame>

	By default it lies over the frame's whole inner box (absolute, inset 0)
	and covers it (`object-fit: cover`: a frame crops, it never letterboxes).
	So the frame needs a size of its own: a `ratio`, or
	`--media-frame-ratio`. A frame without one takes its content's height,
	and this has none, so the frame shrinks to its two border lines.

	With `fit="natural"` the image keeps its own size, at most the width there
	is, and stands in the flow, so a frame without a ratio takes its height;
	an app that wants the frame as narrow as the image gives the frame
	`width: fit-content; max-width: 100%`. Until the image shows, a box holds
	its place: `width` by `height` when the app passes them, so nothing moves
	when it arrives, or else 4:3 up to `--media-image-width` (360px).

	While there is no `src` or the image has not loaded, a block Skeleton
	fills the frame; it appears after `--skeleton-delay`, as everywhere else,
	and once it showed it stays at least `--skeleton-hold`. An image already
	complete when it mounts (cached, or loaded before
	hydration), or one that arrives before the block showed, appears at
	once. Otherwise it reveals once `img.decode()` is done, so its first
	frame is never blank: in the expressive tier (`useMotion().expressive`)
	it resolves from a mosaic that sharpens in five steps of `--resolve-step`
	(internal/resolve.ts); everywhere else, and so with reduced motion, it
	fades in over the block for `--dur-reveal` on `--settle`, as LoadRegion's
	crossfade does. The fade changes only opacity, so it runs under reduced
	motion. `--resolve-step`, `--dur-reveal` and `--settle` are read from
	the element when the image arrives. An image from another origin
	without CORS headers resolves too: the mosaic is drawn, never read. An
	image rendered on the server stays hidden until hydration.

	On a load error the block goes and no broken-image glyph shows: the
	frame shows the `alt` as a muted caption in its middle, so a sighted
	user still learns what the image held, or nothing for `alt=""`. The
	app's `onerror` fires; a different `src` tries again.

	The <img> with its `alt` is in the DOM and the accessibility tree from
	the moment it has a `src`; while it waits it is hidden by opacity only.
	The block, the canvas and the caption are `aria-hidden`, and pointer
	events pass through them. No live region: the page says what loads. It
	never takes focus. `class` and other attributes go to the <img>
	(`srcset`, `sizes`, `loading`, `width`, `height`, handlers). The root
	`div.hp-media-image` carries `data-state` waiting | fade | resolve |
	shown | error, and `data-fit`.
-->
<div class="hp-media-image" data-state={phase} data-fit={fit} bind:this={root}>
	{#if fit === 'natural' && (phase === 'waiting' || phase === 'error')}
		<span
			class="box"
			style:width={size && `${size.width}px`}
			style:aspect-ratio={size && `${size.width} / ${size.height}`}
		></span>
	{/if}
	{#if phase === 'waiting' || phase === 'fade' || phase === 'resolve'}
		<Skeleton variant="block" height="100%" {@attach blockMounted} />
	{/if}
	{#if src}
		{#key src}
			<img {...rest} {src} {alt} class={className} bind:this={ref} {@attach watch} />
		{/key}
	{/if}
	{#if phase === 'resolve'}
		<canvas aria-hidden="true" {@attach mosaic}></canvas>
	{/if}
	{#if phase === 'error' && alt}
		<span class="caption hp-caption" aria-hidden="true">{alt}</span>
	{/if}
</div>

<style>
	/* Over the frame's inner box; the frame's marks paint over it. */
	.hp-media-image {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	/* At its own size, in the flow, no wider than the room it has. */
	.hp-media-image[data-fit='natural'] {
		position: relative;
		inset: auto;
		width: fit-content;
		max-width: 100%;
	}
	.box {
		display: block;
		width: var(--media-image-width, 360px);
		max-width: 100%;
		aspect-ratio: 4 / 3;
	}
	.hp-media-image > :global(.hp-skeleton),
	canvas {
		pointer-events: none;
	}
	img,
	canvas {
		position: absolute;
		inset: 0;
		display: block;
	}
	[data-fit='cover'] > img,
	canvas {
		width: 100%;
		height: 100%;
	}
	img {
		object-fit: cover;
	}
	/* While the box holds its place the image stays out of the flow, so an
	   image that takes its size before it is decoded never stacks under it.
	   The block lies under it, over the whole box. */
	[data-fit='natural'] > :global(.hp-skeleton) {
		position: absolute;
		inset: 0;
	}
	[data-fit='natural']:not([data-state='waiting'], [data-state='error']) > img {
		position: relative;
		max-width: 100%;
		height: auto;
	}
	/* Hidden by opacity only, so the image stays in the accessibility tree.
	   A broken image would draw the browser's glyph and its alt. */
	[data-state='waiting'] > img,
	[data-state='resolve'] > img,
	[data-state='error'] > img {
		opacity: 0;
	}
	/* Nearest neighbour if the box does not fill whole device pixels: the
	   blocks stay square and crisp, never blurred. */
	canvas {
		image-rendering: pixelated;
	}

	/* The alt of an image that failed, centred, clear of the frame's marks. */
	.caption {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		padding: var(--space-8);
		overflow: hidden;
		color: var(--muted);
		text-align: center;
		pointer-events: none;
	}
</style>
