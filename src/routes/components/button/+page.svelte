<script lang="ts">
	import Button, { type ButtonVariant } from '#lib/components/Button.svelte';
	import Menu from '#lib/components/Menu.svelte';
	import MenuItem from '#lib/components/MenuItem.svelte';
	import Switch from '#lib/components/Switch.svelte';
	import { Motion } from '#lib/motion/index.js';
	import ExampleFrame from '../../Example.svelte';
	import Example from './Example.svelte';
	import exampleCode from './Example.svelte?raw';

	const variants: { variant: ButtonVariant; note: string; icon: string; name: string }[] = [
		{ variant: 'primary', note: 'Solid titanium block. The view’s one group of solid blocks.', icon: 'add', name: 'Add' },
		{ variant: 'secondary', note: 'Outlined. The default for every other action.', icon: 'menu', name: 'Menu' },
		{ variant: 'tertiary', note: 'Label only. Quiet actions beside other controls.', icon: 'close', name: 'Close' }
	];

	const dangerVariants: { variant: 'secondary' | 'tertiary'; note: string }[] = [
		{ variant: 'secondary', note: 'Red outline and label.' },
		{ variant: 'tertiary', note: 'Red label. The hover underline is red too.' }
	];

	const states = [
		{ key: 'rest', label: 'Rest', disabled: false },
		{ key: 'disabled', label: 'Disabled', disabled: true }
	];

	const pageActions = ['Files', 'History', 'Members', 'Related'];

	// The current-page demo: a Menu trigger stands for a group of pages.
	const reportPages = ['Weekly', 'Monthly', 'Yearly'];
	let page = $state<string>('Overview');

	// The toggle demo.
	let pressed = $state(true);

	// The attention demo's own pause control: a visible Switch that sets <Motion paused>.
	let paused = $state(false);

	const attentionNotes: Record<ButtonVariant, string> = {
		primary: 'Titanium block to black, with a titanium label and edge.',
		secondary: 'Black outline to a titanium block.',
		tertiary: 'Label only to a titanium block.'
	};
</script>

<svelte:head>
	<title>Button · Components · Hardpoint</title>
</svelte:head>

<header><h1 class="hp-view-title">Button</h1></header>

<main id="main" tabindex="-1">
	<p class="intro">
		An action. <code>Button</code> renders an <code>&lt;a&gt;</code> when <code>href</code> is set and a
		<code>&lt;button&gt;</code> otherwise. It is 36px high on a fine pointer and 44px on a coarse one, and
		the visible box is the hit area. Press <kbd>Tab</kbd> to see the focus contour.
	</p>

	<ExampleFrame code={exampleCode}><Example /></ExampleFrame>

	<section aria-labelledby="usage">
		<h2 id="usage" class="hp-section-title">Usage</h2>
		<ul class="notes">
			<li>
				<strong>One solid group per view.</strong> Use <code>primary</code> for a single main action or
				for the header’s row of equal-weight page actions, never for both. Every other action is
				<code>secondary</code>, the default, or <code>tertiary</code>. This page shows every primary only
				as a specimen.
			</li>
			<li>
				<code>opens</code> adds a small ▸ to a button that opens another view. A button that acts in
				place does not take it.
			</li>
			<li>
				<code>icon</code> makes a square, icon-only button. It has no visible label, so the types require
				an accessible name: <code>aria-label</code> or <code>aria-labelledby</code>. Draw the icon as an
				inline <code>&lt;svg&gt;</code> in <code>currentColor</code>.
			</li>
			<li>
				<code>tone="danger"</code> turns a secondary or tertiary button’s label status red, for an action
				that destroys or removes something. Say what is destroyed in the label, because colour never
				carries the meaning alone.
			</li>
			<li>
				A disabled <code>&lt;button&gt;</code> leaves the tab order. A disabled link drops its
				<code>href</code> and gets <code>aria-disabled="true"</code>. Say why in nearby text, because a
				disabled control cannot explain itself.
			</li>
			<li>
				<code>aria-current</code> with any value but <code>false</code> marks a secondary or tertiary
				button as the current page. It takes the look of a selected tab facing the content: the
				selected tint and a 3px titanium edge on its bottom side. Hover and press keep their tints and
				the edge stays. A primary button takes no current look. See <a href="#current">Current page</a>.
			</li>
			<li>
				<code>aria-pressed</code> makes a secondary or tertiary button a toggle: while it is
				<code>true</code> the button has the selected tint and a titanium edge on every side. The label stays
				the same in both states. See <a href="#toggle">Toggle</a>.
			</li>
			<li>
				<code>attention</code> marks the one button something is waiting on, such as an update that is
				ready to load: it slowly alternates between its look and the inverse so the eye finds it. Never
				decoration, and one per screen. See <a href="#attention">Attention</a>.
			</li>
			<li>
				Extra attributes, event handlers and <code>class</code> pass through to the element. Button
				renders that one element with no component layer around it, so a list may draw one per row.
			</li>
		</ul>
	</section>

	{#snippet matrix(kind: 'button' | 'link' | 'opens' | 'icon')}
		<div class="matrix">
			{#each variants as v (v.variant)}
				<div class="row">
					<div class="row-head">
						<h3 class="hp-label">{v.variant}</h3>
						<p class="hp-caption">{v.note}</p>
					</div>
					<div class="cells">
						{#each states as s (s.key)}
							<div class="cell">
								<span class="hp-caption state">{s.label}</span>
								{#if kind === 'button'}
									<Button variant={v.variant} disabled={s.disabled}>Save changes</Button>
								{:else if kind === 'link'}
									<Button variant={v.variant} disabled={s.disabled} href="#demo">Learn more</Button>
								{:else if kind === 'opens'}
									<Button variant={v.variant} disabled={s.disabled} opens href="#demo">Open report</Button>
								{:else}
									<Button variant={v.variant} disabled={s.disabled} icon aria-label={v.name}>
										{#if v.icon === 'add'}
											<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg>
										{:else if v.icon === 'menu'}
											<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12" /></svg>
										{:else}
											<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
										{/if}
									</Button>
								{/if}
							</div>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	{/snippet}

	<section aria-labelledby="as-button">
		<h2 id="as-button" class="hp-section-title">As a button</h2>
		<p class="lede">An action that happens in place: save, delete, apply.</p>
		{@render matrix('button')}
	</section>

	<section aria-labelledby="as-link">
		<h2 id="as-link" class="hp-section-title">As a link</h2>
		<p class="lede">
			With <code>href</code> it navigates and looks the same. A disabled link has no <code>href</code>.
		</p>
		{@render matrix('link')}
	</section>

	<section aria-labelledby="opens">
		<h2 id="opens" class="hp-section-title">Opens another view</h2>
		<p class="lede">
			<code>opens</code> ends the label in ▸, drawn in the label’s colour, so it follows hover and
			disabled states.
		</p>
		{@render matrix('opens')}
	</section>

	<section aria-labelledby="icon">
		<h2 id="icon" class="hp-section-title">Icon only</h2>
		<p class="lede">
			Square: height and width are both <code>--control-height</code>. Each one here carries an
			<code>aria-label</code>.
		</p>
		{@render matrix('icon')}
	</section>

	{#snippet dangerMatrix(icon: boolean)}
		<div class="matrix">
			{#each dangerVariants as v (v.variant)}
				<div class="row">
					<div class="row-head">
						<h3 class="hp-label">{v.variant}</h3>
						<p class="hp-caption">{v.note}</p>
					</div>
					<div class="cells">
						{#each states as s (s.key)}
							<div class="cell">
								<span class="hp-caption state">{s.label}</span>
								{#if icon}
									<Button variant={v.variant} tone="danger" disabled={s.disabled} icon aria-label="Delete {v.variant}">
										<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true"><path d="M2.5 4.5h11M6 4.5v-2h4v2M4 4.5l.5 9h7l.5-9" /></svg>
									</Button>
								{:else}
									<Button variant={v.variant} tone="danger" disabled={s.disabled}>Delete project</Button>
								{/if}
							</div>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	{/snippet}

	<section aria-labelledby="danger">
		<h2 id="danger" class="hp-section-title">Danger</h2>
		<p class="lede">
			<code>tone="danger"</code> marks an action that destroys or removes something. A secondary button
			gets the status red on its outline and label; a tertiary button, on its label. Hover and press fill
			the button as usual, and a tertiary label still underlines on hover. A disabled button ignores the
			tone. A primary button takes no tone: the type rejects it. The element carries
			<code>data-tone="danger"</code>.
		</p>
		{@render dangerMatrix(false)}
		<h3 class="hp-label sub">Icon only</h3>
		{@render dangerMatrix(true)}
	</section>

	<section aria-labelledby="group">
		<h2 id="group" class="hp-section-title">Page actions</h2>
		<p class="lede">
			A header row of equal-weight primary links, the view’s one solid group. Neighbours sit 8px apart,
			so a focus contour never overlaps the next button.
		</p>
		<div class="group">
			{#each pageActions as label (label)}
				<Button class="group-item" variant="primary" opens href="#demo">{label}</Button>
			{/each}
		</div>
	</section>

	<section aria-labelledby="toggle">
		<h2 id="toggle" class="hp-section-title">Toggle</h2>
		<p class="lede">
			A button that turns something on and off in place, such as a wider scope for a list. For a setting that
			is saved, use a <a href="/components/switch">Switch</a>.
		</p>
		<div class="group">
			<Button aria-pressed={pressed} onclick={() => (pressed = !pressed)}>All projects</Button>
			<Button variant="tertiary" aria-pressed={pressed} onclick={() => (pressed = !pressed)}>Show archived</Button>
		</div>
	</section>

	<section aria-labelledby="current">
		<h2 id="current" class="hp-section-title">Current page</h2>
		<p class="lede">
			<code>aria-current</code> on a secondary or tertiary button gives it the selection look of a tab
			facing the content, with nothing moving: the colour transitions are Button’s own. The use case is
			a menu trigger that stands for a group of pages while one of them is open. Spread the trigger
			props first and <code>aria-current="page"</code> after them. A plain attribute selector styles
			it at the same specificity as the other Button rules, so an app’s rule overrides it the same way.
		</p>
		<div class="matrix">
			{#each variants as v (v.variant)}
				<div class="row">
					<div class="row-head">
						<h3 class="hp-label">{v.variant}</h3>
						<p class="hp-caption">
							{v.variant === 'primary' ? 'No current look: the block stays as it is.' : 'The selected tint and the bottom edge.'}
						</p>
					</div>
					<div class="cells">
						<div class="cell">
							<span class="hp-caption state">Rest</span>
							<Button variant={v.variant} aria-current="page">Reports</Button>
						</div>
						<div class="cell">
							<span class="hp-caption state">Not current</span>
							<Button variant={v.variant}>Reports</Button>
						</div>
					</div>
				</div>
			{/each}
		</div>
		<h3 class="hp-label sub">Menu trigger</h3>
		<p class="lede">
			The Menu’s trigger stands for three pages. While one of them is open, the trigger is current;
			Overview is a button of its own.
		</p>
		<div class="group">
			<Button
				variant="tertiary"
				aria-current={page === 'Overview' ? 'page' : undefined}
				onclick={() => (page = 'Overview')}
			>
				Overview
			</Button>
			<Menu label="Reports">
				{#snippet trigger({ props })}
					<Button {...props} aria-current={page !== 'Overview' ? 'page' : undefined}>Reports</Button>
				{/snippet}
				{#each reportPages as name (name)}
					<MenuItem onSelect={() => (page = name)}>{name}</MenuItem>
				{/each}
			</Menu>
		</div>
		<p class="hp-caption state">Open page: {page}</p>
	</section>

	<section aria-labelledby="attention">
		<h2 id="attention" class="hp-section-title">Attention</h2>
		<p class="lede">
			<code>attention</code> marks the one action something is waiting on: an update that is ready to
			load, a review that needs you. Use it for that and never for decoration, on one button a screen:
			when two alternate, neither stands out. While the button is idle it slowly alternates between its
			look and the inverse, a titanium block with a black label. In the dark theme a secondary button
			goes black to white and back; a primary button, which is that block already, goes black with a
			titanium label and edge. Tokens only, no hue. This page shows every variant only as a specimen.
		</p>
		<Motion {paused}>
			<div class="update">
				<p>A new version is ready to load.</p>
				<Button attention>Update now</Button>
			</div>
			<div class="matrix">
				{#each variants as v (v.variant)}
					<div class="row">
						<div class="row-head">
							<h3 class="hp-label">{v.variant}</h3>
							<p class="hp-caption">{attentionNotes[v.variant]}</p>
						</div>
						<div class="cells four">
							<div class="cell">
								<span class="hp-caption state">Plain</span>
								<Button variant={v.variant}>Update now</Button>
							</div>
							<div class="cell">
								<span class="hp-caption state">Attention</span>
								<Button variant={v.variant} attention>Update now</Button>
							</div>
							<div class="cell">
								<span class="hp-caption state">At rest</span>
								<Motion paused>
									<Button variant={v.variant} attention>Update now</Button>
								</Motion>
							</div>
							<div class="cell">
								<span class="hp-caption state">Disabled</span>
								<Button variant={v.variant} attention disabled>Update now</Button>
							</div>
						</div>
					</div>
				{/each}
			</div>
			<div class="pause">
				<Switch label="Pause animations" bind:checked={paused} />
			</div>
		</Motion>
		<ul class="notes">
			<li>
				<strong>Timing.</strong> One cycle is <code>--dur-pulse</code>, 2.4 seconds. Each look holds for
				40% of it and the colours cross-fade over 10%, 240 ms each way, so the label is between looks only
				briefly. It flashes 0.42 times a second, where WCAG 2.3.1 allows 3. Only colours change.
			</li>
			<li>
				<strong>Feedback stays.</strong> Hover and press show the usual look and tint, as on any button,
				and the alternation stops while the pointer is on it. Keyboard focus holds the inverse look and
				shows its contour. A disabled button or link never alternates.
			</li>
			<li>
				<strong>Without motion.</strong> Under <code>prefers-reduced-motion</code> and inside
				<code>&lt;Motion paused&gt;</code> it does not animate and rests on the inverse look, so its
				emphasis stays. It runs longer than 5 seconds beside other content, so WCAG 2.2.2 asks for a way
				to pause it: an app that shows one also offers a visible control bound to <code>paused</code>, as
				the Switch above does. The element carries <code>data-attention</code>, and
				<code>data-paused</code> while paused.
			</li>
			<li>
				A danger button takes no <code>attention</code>: the types reject it. A button with
				<code>aria-current</code> keeps its current look.
			</li>
		</ul>
	</section>

	<section aria-labelledby="inline">
		<h2 id="inline" class="hp-section-title">Beside other controls</h2>
		<p class="lede">
			One quiet primary choice next to a secondary and a tertiary, as in a form footer. Here the
			primary is the only solid block.
		</p>
		<div class="group">
			<Button variant="primary">Save changes</Button>
			<Button variant="secondary">Save draft</Button>
			<Button variant="tertiary">Cancel</Button>
		</div>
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

	.notes {
		display: grid;
		gap: var(--space-3);
		max-width: var(--measure);
		margin: var(--space-3) 0 0;
		padding-left: var(--space-5);
		color: var(--muted);
	}
	.notes strong {
		color: var(--text);
		font-weight: 500;
	}

	/* ---- Variant rows ---------------------------------------------------- */

	.matrix {
		display: grid;
		gap: var(--space-8);
	}
	.row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
	}
	.row-head p {
		margin-top: var(--space-1);
		color: var(--muted);
	}
	.cells {
		display: grid;
		/* Rest and Disabled keep the same columns in every row. */
		grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
		max-width: 30rem;
		gap: var(--space-6);
	}
	.cell {
		display: grid;
		justify-items: start;
		gap: var(--space-2);
	}
	.sub {
		margin: var(--space-8) 0 var(--space-4);
		color: var(--muted);
	}
	.state {
		color: var(--muted);
	}
	@media (min-width: 900px) {
		.row {
			grid-template-columns: minmax(0, 18rem) minmax(0, 1fr);
			align-items: center;
			gap: var(--space-8);
		}
	}

	/* ---- Attention ------------------------------------------------------- */

	/* Four states a row: plain, alternating, at rest and disabled. */
	.cells.four {
		max-width: 46rem;
	}
	.update {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-4);
		margin-bottom: var(--space-8);
	}
	.update p {
		margin: 0;
	}
	.pause {
		margin-top: var(--space-8);
		max-width: 20rem;
	}

	/* ---- Groups ---------------------------------------------------------- */

	/* 8px apart: a focus contour (4px out) never overlaps the neighbour. */
	.group {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
	.group > :global(.group-item) {
		min-width: 112px;
	}
	@media (max-width: 599px) {
		.group {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
