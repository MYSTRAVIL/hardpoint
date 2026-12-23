<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import { Tooltip as BitsTooltip } from 'bits-ui';
	import { oneOpen } from './internal/one-open.svelte.js';

	export type HoverPreviewTriggerSnippetProps = {
		/**
		 * Spread onto the element the preview belongs to, such as a thumbnail:
		 * an element inside a link or a button, or that control itself. They
		 * add no role, name, description or tab stop.
		 */
		props: Record<string, unknown>;
	};

	/**
	 * Attributes and handlers not listed here go to the panel (Bits UI
	 * `Tooltip.Content`), among them `side` (default `right`), `align`
	 * (default `center`), `sideOffset` (default 8) and `onEscapeKeydown`.
	 */
	export type HoverPreviewProps = Omit<BitsTooltip.ContentProps, 'child' | 'children' | 'forceMount' | 'ref'> & {
		open?: boolean;
		/** The element the preview belongs to: spread `props` onto it. */
		trigger: Snippet<[HoverPreviewTriggerSnippetProps]>;
		/**
		 * The larger view, mounted only while the preview is open. It is inert:
		 * nothing in it can be pressed or focused and screen readers skip it, so
		 * it repeats what the page already says.
		 */
		children: Snippet;
		/**
		 * Milliseconds a pointer rests on the trigger, or keyboard focus stays on
		 * its control, before the preview opens (default 300).
		 */
		delayDuration?: number;
		/** The panel element. */
		ref?: HTMLElement | null;
	};

	const onlyOne = oneOpen();

	// The control a trigger belongs to: its own or the nearest around it.
	const CONTROL = 'a[href], button, summary, [tabindex]';

	// The browser scrolls to a control that takes focus one frame later, and a
	// scroll closes the preview, so focus never opens it sooner than this.
	const FOCUS_SCROLL_MS = 50;
</script>

<script lang="ts">
	import { createAttachmentKey } from 'svelte/attachments';
	import { on } from 'svelte/events';
	import { pop } from '../motion/index.js';
	import { mountOnFirstOpen } from './internal/first-open.svelte.js';

	let {
		open = $bindable(false),
		trigger,
		children,
		delayDuration = 300,
		ref = $bindable(null),
		class: className,
		...rest
	}: HoverPreviewProps = $props();

	const listen = createAttachmentKey();

	let timer: ReturnType<typeof setTimeout> | undefined;
	function openAfter(ms: number) {
		clearTimeout(timer);
		timer = setTimeout(() => (open = true), ms);
	}
	function close() {
		clearTimeout(timer);
		open = false;
	}

	onlyOne(() => open, close);

	// Bits UI's portal and content mount on the first open, so a closed preview
	// costs only its trigger, however many rows a table has.
	const layers = mountOnFirstOpen(() => open);

	// Focus lands on the control, which may be a link around the trigger, so
	// focus and presses are heard there and the pointer on the trigger.
	function attach(node: Element) {
		const control = node.closest(CONTROL) ?? node;
		// The window lost focus while the control had it, for example because the
		// link opened a new tab. The focus it gets back is no visit of its own.
		let away = false;
		const off = [
			on(node as HTMLElement, 'pointerenter', (e) => {
				if (e.pointerType !== 'touch') openAfter(delayDuration);
			}),
			on(node as HTMLElement, 'pointerleave', close),
			on(control as HTMLElement, 'focus', () => {
				const returned = away;
				away = false;
				if (!returned && control.matches(':focus-visible')) openAfter(Math.max(delayDuration, FOCUS_SCROLL_MS));
			}),
			on(control as HTMLElement, 'blur', () => {
				away = document.activeElement === control;
				close();
			}),
			on(control as HTMLElement, 'pointerdown', close),
			on(control as HTMLElement, 'click', close)
		];
		return () => {
			clearTimeout(timer);
			for (const stop of off) stop();
		};
	}

	// Bits UI needs its reference to the trigger, kept under symbol keys, and
	// the audit and apps its state. Its own handlers are left out, because they
	// hear focus on the trigger only, and so are the attributes that would
	// describe or change the app's element.
	function triggerProps(props: Record<PropertyKey, unknown>): Record<string, unknown> {
		const kept: Record<PropertyKey, unknown> = {
			'data-state': props['data-state'],
			'data-tooltip-trigger': '',
			[listen]: attach
		};
		for (const key of Object.getOwnPropertySymbols(props)) kept[key] = props[key];
		return kept;
	}
</script>

<!--
	A larger view beside a small one, for a mouse and for visible keyboard
	focus, after a short delay. Touch never opens it: a tap runs the control's
	own action. Escape, moving the pointer away, blur, a press anywhere and a
	scroll of the page under it close it.

	It stands on Bits UI's Tooltip layers: a portal on <body>, so no scroller
	clips it, placement that flips and shifts to stay in the window, and the
	Escape key before the dialog under it. The panel is inert and lets the
	pointer through, so it never comes between the pointer and what it covers,
	such as the rest of the same link. That is also why the pointer cannot
	rest on it: moving off the trigger closes it.
-->
<BitsTooltip.Provider skipDelayDuration={0}>
	<BitsTooltip.Root bind:open={() => layers.open, (value) => (open = value)} disableHoverableContent>
		<BitsTooltip.Trigger>
			{#snippet child({ props })}
				{@render trigger({ props: triggerProps(props) })}
			{/snippet}
		</BitsTooltip.Trigger>

		{#if layers.mounted}
			<BitsTooltip.Portal>
				<BitsTooltip.Content forceMount bind:ref side="right" align="center" sideOffset={8} collisionPadding={8} {...rest}>
					{#snippet child({ wrapperProps, props, open: shown })}
						{#if shown}
							<div {...wrapperProps}>
								<div {...props} inert class={['hp-hover-preview', className]} transition:pop>
									{@render children()}
								</div>
							</div>
						{/if}
					{/snippet}
				</BitsTooltip.Content>
			</BitsTooltip.Portal>
		{/if}
	</BitsTooltip.Root>
</BitsTooltip.Provider>

<style>
	/* On the tooltip layer (tokens.css), over popovers, menus and dialogs.
	   Bits UI copies the z-index to the positioned wrapper. A black box with
	   the control boundary, like the tooltip and the popover, round a framed
	   image or other content. Its width is set, not taken from the content,
	   because an image that fills its frame has none to give:
	   --hover-preview-width, 480px unless set (an app sets it with a class on
	   the HoverPreview and a rule in its stylesheet; the default is the var()
	   fallback, so any rule wins whatever its specificity), and never wider or
	   taller than the space beside the trigger. Bits UI has no value for that
	   space until it has placed the panel once. A maximum without a value
	   counts as none, so the panel is measured at its full width and flips to
	   the side with room; inside min() it would drop the whole width. */
	.hp-hover-preview {
		position: relative;
		z-index: var(--layer-tooltip);
		box-sizing: border-box;
		width: var(--hover-preview-width, 480px);
		max-width: var(--bits-tooltip-content-available-width);
		max-height: var(--bits-tooltip-content-available-height);
		padding: var(--space-1);
		overflow: hidden;
		border: 1px solid var(--border-control);
		background: var(--canvas);
		color: var(--text);
	}
</style>
