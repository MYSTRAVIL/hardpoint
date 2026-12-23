<script lang="ts">
	import HoverPreview from '#lib/components/HoverPreview.svelte';
	import MediaFrame from '#lib/components/MediaFrame.svelte';
	import MediaImage from '#lib/components/MediaImage.svelte';
	import Table, { type Column } from '#lib/components/Table.svelte';
	import ExampleFrame from '../../Example.svelte';
	import Example from './Example.svelte';
	import exampleCode from './Example.svelte?raw';
	import { drawing } from './drawings';

	type Film = { title: string; director: string; length: string; added: string; location: string; id: number };
	const films: Film[] = [
		{ title: 'Pale hills', director: 'Lena Fischer', length: '12:40' },
		{ title: 'The long valley', director: 'Omar Haddad', length: '08:15' },
		{ title: 'Two ridges at noon', director: 'Priya Nair', length: '21:03' },
		{ title: 'A low sun', director: 'Sam Okafor', length: '05:52' }
	].map((film, id) => ({ ...film, id, added: `2026-12-0${id + 1}`, location: `/archive/films/2026/landscapes/reel-${id + 1}/` }));
	const columns: Column<Film>[] = [
		{ key: 'title', label: 'Film' },
		{ key: 'director', label: 'Director' },
		{ key: 'length', label: 'Length', numeric: true },
		{ key: 'added', label: 'Added' },
		{ key: 'location', label: 'Location' }
	];

	const sides = ['top', 'bottom', 'left', 'right'] as const;
</script>

<svelte:head>
	<title>Hover preview · Components · Hardpoint</title>
</svelte:head>

{#snippet picture(n: number)}
	<MediaFrame ratio="16 / 9"><MediaImage src={drawing(n)} alt="" /></MediaFrame>
{/snippet}

<header><h1 class="hp-view-title">Hover preview</h1></header>

<main id="main" tabindex="-1">
	<p class="intro">
		A larger view beside a small thumbnail, for mouse and keyboard users. A mouse pointer resting on the thumbnail,
		or keyboard focus on its link, opens it after a moment. It never opens on touch and never holds anything the
		page does not already say.
	</p>

	<ExampleFrame code={exampleCode}><Example /></ExampleFrame>

	<section aria-labelledby="table">
		<h2 id="table" class="hp-section-title">In a table</h2>
		<p class="lede">
			The thumbnail and the title are one link. The preview lies over the title while it is open and lets the
			pointer through, so a press there still follows the link. It is not cut off by the table’s scroll area or its
			first column, which stays in place.
		</p>
		<Table {columns} rows={films} key="id" label="Films" wide>
			{#snippet cell({ row, column, value })}
				{#if column.key === 'title'}
					<a class="film" href="https://example.com/films/{row.id}" target="_blank" rel="noreferrer">
						<HoverPreview>
							{#snippet trigger({ props })}
								<img {...props} src={drawing(row.id)} alt="" width="112" height="63" />
							{/snippet}
							{@render picture(row.id)}
						</HoverPreview>
						{value}
					</a>
				{:else}
					{value}
				{/if}
			{/snippet}
		</Table>
	</section>

	<section aria-labelledby="link">
		<h2 id="link" class="hp-section-title">The link as the trigger</h2>
		<p class="lede">
			Spread <code>props</code> onto the link itself and its text opens the preview. A class sets this one to 320px.
		</p>
		<HoverPreview class="narrow-preview" side="bottom" align="start">
			{#snippet trigger({ props })}
				<a {...props} class="text-link" href="https://example.com/files/landscape-study.svg">landscape-study.svg</a>
			{/snippet}
			{@render picture(5)}
		</HoverPreview>
	</section>

	<section aria-labelledby="placement">
		<h2 id="placement" class="hp-section-title">Placement</h2>
		<p class="lede">
			To the right by default. <code>side</code> and <code>align</code> move it; when there is no room it flips to the
			other side and shifts to stay in the window.
		</p>
		<ul class="row">
			{#each sides as side, n (side)}
				<li>
					<a class="film" href="https://example.com/sides/{side}">
						<HoverPreview {side}>
							{#snippet trigger({ props })}
								<img {...props} src={drawing(n)} alt="" width="112" height="63" />
							{/snippet}
							{@render picture(n)}
						</HoverPreview>
						{side}
					</a>
				</li>
			{/each}
		</ul>
	</section>

	<section aria-labelledby="usage">
		<h2 id="usage" class="hp-section-title">Usage</h2>
		<ul class="notes">
			<li>
				<code>trigger</code> is a snippet that spreads <code>props</code> onto your own element: a thumbnail inside a
				link or a button, or that control itself. The props add no role, description or tab stop. An element outside
				any control opens the preview for a mouse only.
			</li>
			<li>
				<code>children</code> is the larger view, usually a <a href="/components/media-frame">MediaFrame</a> with a
				MediaImage. It mounts only while the preview is open, so a table with many rows loads no large image up
				front.
			</li>
			<li>
				The preview is <code>inert</code>: nothing in it can be pressed or focused, and screen readers skip it. Put
				only what the page already says in it, and give its images <code>alt=""</code>. For text or controls of its
				own use a <a href="/components/popover">popover</a>, and for a name a
				<a href="/components/tooltip">tooltip</a>.
			</li>
			<li>
				It opens after 300ms (<code>delayDuration</code> changes that), for a resting pointer and for visible
				keyboard focus, so sweeping or tabbing through a list opens nothing on the way. <kbd>Escape</kbd>, moving the
				pointer or focus away, a press and a scroll close it. One preview shows at a time.
			</li>
			<li>
				On touch a tap follows the link. If people there need the larger view, show it on the page the link opens or
				in an <a href="/components/image-viewer">image viewer</a>.
			</li>
			<li>
				Extra attributes go to the panel, with Bits UI’s placement props <code>side</code> (default
				<code>right</code>), <code>align</code> (default <code>center</code>) and <code>sideOffset</code>. It is 480px
				wide, or as wide as the space beside the trigger. For another width, give the HoverPreview a class and set
				<code class="nowrap">--hover-preview-width</code> in the app’s stylesheet:
				<code>.narrow-preview &#123; --hover-preview-width: 320px; &#125;</code>.
			</li>
		</ul>
	</section>
</main>

<style>
	.intro,
	.lede {
		max-width: var(--measure);
		color: var(--muted);
	}
	.lede {
		margin: var(--space-2) 0 var(--space-5);
	}

	section {
		margin-top: var(--space-12);
	}

	code,
	kbd {
		font-size: 0.875em;
	}
	.nowrap {
		white-space: nowrap;
	}

	.notes {
		display: grid;
		gap: var(--space-3);
		max-width: var(--measure);
		margin: var(--space-3) 0 0;
		padding-left: var(--space-5);
		color: var(--muted);
	}

	.film {
		display: inline-flex;
		align-items: center;
		gap: var(--space-3);
	}
	/* The first column is narrow on a phone, so the title goes under its picture. */
	@media (max-width: 599px) {
		.film {
			flex-direction: column;
			align-items: start;
		}
	}
	.text-link {
		display: inline-flex;
		align-items: center;
		min-height: var(--control-height);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-4) var(--space-8);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* The app's class form of the width. The panel renders in a portal. */
	:global(.narrow-preview) {
		--hover-preview-width: 320px;
	}
</style>
