<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	export type ButtonVariant = 'primary' | 'secondary' | 'tertiary';

	/** `danger` (status red) marks an action that destroys or removes something. */
	export type ButtonTone = 'danger';

	type ButtonOwnProps = {
		/** Ends the label in a small ▸: the button opens another view. */
		opens?: boolean;
		/** The `<button>`, or the `<a>` when `href` is set. */
		ref?: HTMLElement | null;
		children?: Snippet;
	};

	type ButtonLook =
		| {
				/**
				 * `primary`: solid titanium block, for the view's one group of solid
				 * blocks. `secondary` (default): outlined. `tertiary`: caps label only.
				 */
				variant?: ButtonVariant;
				tone?: never;
				/**
				 * Something waits on the user: an update ready to load, a review
				 * that needs them. While the button is idle it slowly alternates
				 * between its look and the inverse, a titanium block with a black
				 * label (a primary button goes black with a titanium label and
				 * edge). Hover, press and keyboard focus stop it; so do disabled,
				 * reduced motion and `<Motion paused>`, and it then rests on the
				 * inverse. One per screen, never for decoration, and never with
				 * `tone` or `aria-current`. The app offers a visible control bound
				 * to `<Motion paused>` where it shows (WCAG 2.2.2).
				 */
				attention?: boolean;
		  }
		| {
				variant?: 'secondary' | 'tertiary';
				/**
				 * `danger` for an action that destroys or removes something: the
				 * label turns status red, and a secondary button's outline with it.
				 * Hover, press, focus and disabled look as they do without it. A
				 * primary button takes no tone. Say what is destroyed in the label
				 * too, so colour never carries the meaning alone.
				 */
				tone: ButtonTone;
				attention?: never;
		  };

	type ButtonName =
		| {
				icon?: false;
		  }
		| {
				/**
				 * A square, icon-only button (height and width are `--control-height`).
				 * It has no visible label, so it needs an accessible name:
				 * `aria-label` or `aria-labelledby`.
				 */
				icon: true;
				'aria-label': string;
				'aria-labelledby'?: string;
		  }
		| {
				icon: true;
				'aria-label'?: string;
				'aria-labelledby': string;
		  };

	type ButtonCommonProps = ButtonOwnProps & ButtonLook & ButtonName;

	/**
	 * An `<a>` when `href` is set, a `<button>` otherwise. Attributes and
	 * handlers not listed here go to the element.
	 */
	export type ButtonProps =
		| (ButtonCommonProps &
				Omit<HTMLButtonAttributes, 'children' | 'type' | 'href'> & {
					type?: HTMLButtonAttributes['type'];
					href?: never;
				})
		| (ButtonCommonProps &
				Omit<HTMLAnchorAttributes, 'children' | 'type' | 'href'> & {
					href: HTMLAnchorAttributes['href'];
					type?: never;
					disabled?: HTMLButtonAttributes['disabled'];
				});
</script>

<script lang="ts">
	import { useMotion } from '../motion/context.js';

	let {
		variant = 'secondary',
		tone,
		attention = false,
		opens = false,
		icon = false,
		class: className,
		ref = $bindable(null),
		href,
		disabled,
		children,
		...rest
	}: ButtonProps = $props();

	// The app's <Motion paused> stops an attention button's alternation
	// (WCAG 2.2.2), as it stops a live Status's pulse.
	const motion = useMotion();

	// `rest` holds one element's attributes; each branch reads it as its own.
	const asButton = (attributes: typeof rest) => attributes as HTMLButtonAttributes;
	const asLink = (attributes: typeof rest) => attributes as HTMLAnchorAttributes;
</script>

<!--
	A plain <button> without `href`, an <a> with it, with no component layer
	between: a transcript may draw hundreds. A disabled link renders without
	href, with role="link", aria-disabled="true" and tabindex -1; a disabled
	<button> is not focusable.
	`attention` only sets data-attention, and data-paused inside <Motion
	paused>; the look is CSS (see Attention below).
-->
{#if !href}
	<button
		bind:this={ref}
		class={['hp-button', 'hp-label', className]}
		data-variant={variant}
		data-tone={tone}
		data-opens={opens || undefined}
		data-icon={icon || undefined}
		data-attention={attention || undefined}
		data-paused={(attention && motion.paused) || undefined}
		{disabled}
		{...asButton(rest)}
	>
		{@render children?.()}
	</button>
{:else}
	<a
		bind:this={ref}
		class={['hp-button', 'hp-label', className]}
		data-variant={variant}
		data-tone={tone}
		data-opens={opens || undefined}
		data-icon={icon || undefined}
		data-attention={attention || undefined}
		data-paused={(attention && motion.paused) || undefined}
		href={disabled ? undefined : href}
		role={disabled ? 'link' : undefined}
		aria-disabled={disabled ? 'true' : undefined}
		tabindex={disabled ? -1 : undefined}
		{...asLink(rest)}
	>
		{@render children?.()}
	</a>
{/if}

<style>
	/* Global rules keyed on .hp-button and its data-*, at one class of
	   specificity as when Bits UI rendered the element, so an app's rules
	   that override them still apply. */
	:global(.hp-button) {
		display: inline-flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		box-sizing: border-box;
		height: var(--control-height);
		/* The visible box is the hit area: 36px fine, 44px coarse, and never
		   narrower than --hit-target for a short label. */
		min-width: var(--hit-target);
		padding: 0 var(--space-3);
		border: 0;
		background: transparent;
		color: var(--text);
		font-family: var(--sans);
		text-decoration: none;
		white-space: nowrap;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	/* ---- Variants ---------------------------------------------------- */

	/* Solid titanium block with a black label. */
	:global(.hp-button[data-variant='primary']) {
		background: var(--accent);
		color: var(--canvas);
	}
	/* Outlined: a 3:1 boundary, titanium label, black fill. */
	:global(.hp-button[data-variant='secondary']) {
		border: 1px solid var(--border-control);
		background: var(--canvas);
	}
	/* The label alone. */
	:global(.hp-button[data-variant='tertiary']) {
		background: transparent;
	}

	/* ---- Danger tone: secondary and tertiary. Only the ink changes: hover
	   and press keep their fills, focus its contour. A disabled button
	   ignores the tone. ------------------------------------------------ */

	:global(.hp-button[data-variant='secondary'][data-tone='danger']:not(:disabled):not([aria-disabled='true'])) {
		border-color: var(--danger);
		color: var(--danger);
	}
	/* The hover underline takes the label's colour, so it is red too. */
	:global(.hp-button[data-variant='tertiary'][data-tone='danger']:not(:disabled):not([aria-disabled='true'])) {
		color: var(--danger);
	}

	/* ---- Current page: secondary and tertiary. A Menu trigger that stands
	   for a group of pages takes the selection look of a tab facing the
	   content (Tabs) while one of them is open: the selected tint and
	   a 3px titanium edge on the bottom. Plain attribute selectors, one
	   class and attributes like the rules above. Hover and press set their
	   own tint after this and are more specific, and the edge stays; the
	   shadow is not in the transition list, so it snaps. A primary button
	   takes no current look. ------------------------------------------- */

	:global(.hp-button[data-variant='secondary'][aria-current]:not([aria-current='false'])),
	:global(.hp-button[data-variant='tertiary'][aria-current]:not([aria-current='false'])) {
		background: var(--surface-selected);
		box-shadow: inset 0 -3px 0 var(--accent);
	}

	/* ---- Pressed: a toggle that is on (aria-pressed="true"), secondary and
	   tertiary. The selected tint inside a titanium edge on all four sides, as
	   a checked box takes; the current page's edge is on the bottom only. The
	   edge of a tertiary button, which has no border, is an inset shadow, so
	   the box never changes. Hover and press set their own tint after this and
	   the edge stays. A primary button takes no pressed look. ----------- */

	:global(.hp-button[data-variant='secondary'][aria-pressed='true']) {
		background: var(--surface-selected);
		border-color: var(--accent);
	}
	:global(.hp-button[data-variant='tertiary'][aria-pressed='true']) {
		background: var(--surface-selected);
		box-shadow: inset 0 0 0 1px var(--accent);
	}

	/* ---- Opens another view: a small ▸ drawn in CSS ------------------ */

	:global(.hp-button[data-opens]::after) {
		content: '';
		flex: none;
		width: 6px;
		height: 8px;
		background: currentColor;
		clip-path: polygon(0 0, 100% 50%, 0 100%);
	}

	/* ---- Icon only: a square ----------------------------------------- */

	:global(.hp-button[data-icon]) {
		justify-content: center;
		width: var(--control-height);
		padding: 0;
	}
	/* The icon is the consumer's inline <svg>; it draws in currentColor. */
	:global(.hp-button svg) {
		flex: none;
	}
	:global(.hp-button[data-icon] svg) {
		width: var(--space-4);
		height: var(--space-4);
	}

	/* ---- Transitions: every pointer ---------------------------------
	   The press tint and the press scale come in over --dur-press, declared
	   on the :active state, so only the way in is that fast; hover and the
	   release go over --dur-hover. Colours and scale only. Touch has no hover
	   but presses like a mouse (BRIEF, motion rule 4). Scale is a property of
	   its own, so it never meets a transform an app sets. ------------- */

	:global(.hp-button) {
		transition:
			background-color var(--dur-hover) var(--settle),
			color var(--dur-hover) var(--settle),
			scale var(--dur-hover) var(--settle);
	}
	:global(.hp-button:active:not(:disabled):not([aria-disabled='true'])) {
		transition-duration: var(--dur-press);
	}

	/* ---- Hover: fine pointers only ----------------------------------- */

	@media (hover: hover) and (pointer: fine) {
		:global(.hp-button[data-variant='primary']:hover:not(:disabled):not([aria-disabled='true'])) {
			background: var(--muted);
		}
		:global(.hp-button[data-variant='secondary']:hover:not(:disabled):not([aria-disabled='true'])),
		:global(.hp-button[data-variant='tertiary']:hover:not(:disabled):not([aria-disabled='true'])) {
			background: var(--surface-hover);
		}
		/* The tint alone barely shows (1.03:1), so the label also underlines. */
		:global(.hp-button[data-variant='tertiary']:hover:not(:disabled):not([aria-disabled='true'])) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.3em;
		}
	}

	/* ---- Press: after hover, so it wins while the pointer is down ----- */

	:global(.hp-button[data-variant='primary']:active:not(:disabled):not([aria-disabled='true'])) {
		background: var(--muted);
	}
	/* One step past the hover tint, so a press reads on a phone too. */
	:global(.hp-button[data-variant='secondary']:active:not(:disabled):not([aria-disabled='true'])),
	:global(.hp-button[data-variant='tertiary']:active:not(:disabled):not([aria-disabled='true'])) {
		background: var(--surface-raised);
	}
	/* A pressed button shrinks to --press-scale (1 turns it off). Every
	   variant and size, a link as well as a button; a disabled one stays
	   still. An app that makes a button full width sets --press-scale: 1 on
	   it. Reduced motion drops the move and keeps the tint. */
	@media (prefers-reduced-motion: no-preference) {
		:global(.hp-button:active:not(:disabled):not([aria-disabled='true'])) {
			scale: var(--press-scale);
		}
	}

	/* ---- Disabled: muted ink. A <button> is not focusable; a link has
	   no href. -------------------------------------------------------- */

	:global(.hp-button:disabled),
	:global(.hp-button[aria-disabled='true']) {
		color: var(--muted);
		cursor: not-allowed;
	}
	:global(.hp-button[data-variant='primary']:disabled),
	:global(.hp-button[data-variant='primary'][aria-disabled='true']) {
		/* --muted is 4.9:1 on the band. */
		background: var(--surface-band);
	}
	:global(.hp-button[data-variant='secondary']:disabled),
	:global(.hp-button[data-variant='secondary'][aria-disabled='true']) {
		/* An off control needs no 3:1 boundary. */
		border-color: var(--border);
	}

	/* ---- Attention: something waits on the user ---------------------------
	   `attention` marks the one button an update ready to load or a review
	   waits on. While it is idle (enabled, and neither hovered, pressed nor
	   the current page) it alternates between the inverse of its own look and
	   its own look. The inverse of a secondary or tertiary button is a titanium
	   block with a black label and edge; a primary button is that block
	   already, so its inverse is black with a titanium label and a 1px
	   titanium edge. In the dark theme a secondary button goes white to black
	   and back. Tokens only, no hue. A primary button has no border, so its
	   edge is an inset shadow, as the current-page edge above: no look changes
	   the box, and only colours animate.

	   One cycle is --dur-pulse (2.4s). Each look holds 40% of it (960ms) and
	   the colours cross-fade over 10% (240ms) each way, so the label is between
	   looks for 240ms at a time and nothing flashes more than 0.42 times a
	   second (WCAG 2.3.1 allows 3). The cycle starts on the inverse, the look
	   the button rests on, so leaving any state below never jumps.

	   The inverse holds still under reduced motion, while the app pauses
	   motion with <Motion paused> (data-paused, as a live Status) and while
	   the button has keyboard focus, which keeps its contour. Hover and press
	   show the variant's own look and tint, exactly as on a plain button: a
	   running animation would override them. A disabled button or link and a
	   current-page button never take it. The :where() lists keep these rules
	   below the hover and press rules. ---------------------------------- */

	/* The rest look: the inverse. */
	:global(.hp-button[data-variant='secondary'][data-attention]:where(:not(:disabled, [aria-disabled='true'], :active, [aria-current]:not([aria-current='false'])))) {
		background-color: var(--text);
		color: var(--canvas);
		border-color: var(--text);
	}
	:global(.hp-button[data-variant='tertiary'][data-attention]:where(:not(:disabled, [aria-disabled='true'], :active, [aria-current]:not([aria-current='false'])))) {
		background-color: var(--text);
		color: var(--canvas);
	}
	:global(.hp-button[data-variant='primary'][data-attention]:where(:not(:disabled, [aria-disabled='true'], :active, [aria-current]:not([aria-current='false'])))) {
		background-color: var(--canvas);
		color: var(--text);
		box-shadow: inset 0 0 0 1px var(--text);
	}

	@media (prefers-reduced-motion: no-preference) {
		:global(.hp-button[data-attention]:where(:not(:disabled, [aria-disabled='true'], :active, :focus-visible, [data-paused], [aria-current]:not([aria-current='false'])))) {
			animation: attention-secondary var(--dur-pulse) ease-in-out infinite;
		}
		:global(.hp-button[data-variant='tertiary'][data-attention]:where(:not(:disabled, [aria-disabled='true'], :active, :focus-visible, [data-paused], [aria-current]:not([aria-current='false'])))) {
			animation-name: attention-tertiary;
		}
		:global(.hp-button[data-variant='primary'][data-attention]:where(:not(:disabled, [aria-disabled='true'], :active, :focus-visible, [data-paused], [aria-current]:not([aria-current='false'])))) {
			animation-name: attention-primary;
		}
	}

	/* The inverse holds from 0% to 40% and the variant's own look from 50% to
	   90%; the cycle starts and ends on the inverse. */
	@keyframes attention-secondary {
		0%,
		40%,
		100% {
			background-color: var(--text);
			color: var(--canvas);
			border-color: var(--text);
		}
		50%,
		90% {
			background-color: var(--canvas);
			color: var(--text);
			border-color: var(--border-control);
		}
	}
	@keyframes attention-tertiary {
		0%,
		40%,
		100% {
			background-color: var(--text);
			color: var(--canvas);
		}
		50%,
		90% {
			background-color: transparent;
			color: var(--text);
		}
	}
	@keyframes attention-primary {
		0%,
		40%,
		100% {
			background-color: var(--canvas);
			color: var(--text);
			box-shadow: inset 0 0 0 1px var(--text);
		}
		50%,
		90% {
			background-color: var(--accent);
			color: var(--canvas);
			box-shadow: inset 0 0 0 1px var(--accent);
		}
	}

	/* Hovering stops it: the variant's own look, with the hover tint set in
	   the rules above, so a hovered attention button matches a plain one down
	   to its computed border. Fine pointers only, so a touch's sticky hover
	   cannot stop it. */
	@media (hover: hover) and (pointer: fine) {
		:global(.hp-button[data-attention]:hover:not(:disabled):not([aria-disabled='true'])) {
			animation: none;
			color: var(--text);
		}
		:global(.hp-button[data-variant='secondary'][data-attention]:hover:not(:disabled):not([aria-disabled='true'])) {
			border-color: var(--border-control);
		}
		:global(.hp-button[data-variant='primary'][data-attention]:hover:not(:disabled):not([aria-disabled='true'])) {
			color: var(--canvas);
			box-shadow: none;
		}
	}
</style>
