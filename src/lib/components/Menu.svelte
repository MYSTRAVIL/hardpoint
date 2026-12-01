<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { DropdownMenu as BitsDropdownMenu } from 'bits-ui';

	export type MenuTriggerSnippetProps = {
		/** Spread onto the button that opens the menu. */
		props: Record<string, unknown>;
	};

	/**
	 * Attributes and handlers not listed here go to the menu element (Bits UI
	 * `DropdownMenu.Content`), among them `side` (default `bottom`), `align`
	 * (default `start`), `sideOffset` (default 8), `collisionPadding`
	 * (default 8), `customAnchor`, `loop`, `onOpenAutoFocus`,
	 * `onCloseAutoFocus`, `onEscapeKeydown` and `onInteractOutside`. The
	 * placement props apply from 600px only; below it the menu is a bottom
	 * sheet. Give exactly one of `trigger` and `anchor`.
	 */
	export type MenuProps = Omit<BitsDropdownMenu.ContentProps, 'child' | 'children' | 'forceMount' | 'ref'> & {
		open?: boolean;
		/**
		 * The menu's accessible name, and the sheet's title below 600px. Use the
		 * trigger's accessible name: its text, or an icon button's `aria-label`.
		 * With `anchor`, name what the menu holds, such as 'Save options'.
		 * A fixed string the app defines, set in caps as the sheet's title, so it
		 * never carries user data; name a row's item through the trigger's
		 * `aria-describedby`.
		 */
		label: string;
		/** The items: MenuItem, MenuCheckboxItem, MenuRadioGroup, MenuGroup and MenuSeparator. */
		children: Snippet;
		/** The sheet's close button's accessible name (below 600px). */
		closeLabel?: string;
		/** The menu element, `role="menu"`. */
		ref?: HTMLElement | null;
	} & (
			| {
					/** The button the menu opens from: spread `props` onto it. */
					trigger: Snippet<[MenuTriggerSnippetProps]>;
					anchor?: never;
			  }
			| {
					/**
					 * The control the menu belongs to when the control has another
					 * job, such as a Save button that also opens Save options on a
					 * long press. Menu renders no trigger: the app opens the menu
					 * through `bind:open`. The menu sits at the anchor, and focus
					 * returns to it as to a trigger. Menu sets no ARIA on it.
					 * `null` until the app's `bind:ref` or `bind:this` fills it.
					 */
					anchor: HTMLElement | null;
					trigger?: never;
			  }
		);
</script>

<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { DropdownMenu } from 'bits-ui';
	import { MediaQuery } from 'svelte/reactivity';
	import { pop } from '../motion/index.js';
	import { mountOnFirstOpen } from './internal/first-open.svelte.js';
	import Sheet from './internal/Sheet.svelte';

	let {
		open = $bindable(false),
		label,
		trigger,
		anchor,
		children,
		closeLabel = 'Close',
		ref = $bindable(null),
		class: className,
		onInteractOutside,
		onOpenAutoFocus,
		onCloseAutoFocus,
		side = 'bottom',
		align = 'start',
		sideOffset = 8,
		collisionPadding = 8,
		alignOffset,
		arrowPadding,
		avoidCollisions,
		collisionBoundary,
		sticky,
		hideWhenDetached,
		updatePositionStrategy,
		strategy,
		customAnchor,
		...rest
	}: MenuProps = $props();

	// Placement belongs to the menu under the trigger; the sheet always sits
	// at the bottom edge, so ContentStatic never receives these. An anchored
	// menu sits at its anchor unless the app gives its own `customAnchor`.
	const placement = $derived({
		side,
		align,
		sideOffset,
		collisionPadding,
		alignOffset,
		arrowPadding,
		avoidCollisions,
		collisionBoundary,
		sticky,
		hideWhenDetached,
		updatePositionStrategy,
		strategy,
		customAnchor: customAnchor ?? anchor
	});

	// The form follows the width (BRIEF, Apps and phones: Overlays): a menu
	// under its trigger from 600px, the shared bottom sheet below it.
	const wide = new MediaQuery('min-width: 600px', true);

	// Bits UI moves real focus to the highlighted item, whether keys or a
	// pointer moved it. Only a highlight the keys moved draws the focus
	// contour; a pointer's draws the tint alone. The items read the contour
	// from --menu-contour, which .hp-menu[data-keyboard] sets.
	let keyboard = $state(false);

	let sheetNode = $state<HTMLElement | null>(null);
	let triggerNode = $state<HTMLElement | null>(null);

	// Bits UI's portal and content mount on the first open (about 0.3 ms a
	// closed menu, and an app may draw several per view).
	const layers = mountOnFirstOpen(() => open);

	function close() {
		open = false;
	}

	// The sheet's title row and handle sit outside the menu element; pressing
	// them is not an outside press.
	function insideSheet(e: PointerEvent) {
		if (sheetNode && e.target instanceof Node && sheetNode.contains(e.target)) {
			e.preventDefault();
			return;
		}
		onInteractOutside?.(e);
	}

	// Bits UI leaves focus where an outside press put it, so a click on
	// another control keeps it. Below 600px the only thing outside is the
	// scrim, and a press there is a dismiss like the close button, so focus
	// returns to the trigger or the anchor as it does after the close button.
	function returnFocus(e: Event) {
		onCloseAutoFocus?.(e);
		if (e.defaultPrevented) return;
		e.preventDefault();
		(anchor ?? triggerNode)?.focus();
	}

	// With `anchor`, Menu still renders a Bits UI trigger, which draws
	// nothing. Its props carry an attachment that makes an element the
	// menu's trigger for Bits UI. Run on the anchor, it puts the anchor in the
	// trigger's place: focus returns to it, and Tab and Shift+Tab move on
	// from it. The props' attributes and handlers stay off the anchor, so it
	// keeps its own job and gets no ARIA.
	const bitsTrigger: { attachments: Attachment<HTMLElement>[] } = { attachments: [] };
	function keepAttachments(props: object): string {
		bitsTrigger.attachments = Object.getOwnPropertySymbols(props)
			.map((key) => Reflect.get(props, key))
			.filter((value): value is Attachment<HTMLElement> => typeof value === 'function');
		return '';
	}

	// The last key pressed on the anchor while it keeps focus. A press on it
	// or focus leaving it clears the key, so a menu that opens while it is
	// set was opened by that key.
	let anchorKey: string | null = null;

	// The trigger's snippet renders before effects run, so the attachments
	// are kept by then. The anchor's input sets the contour as the trigger's
	// does: a key turns it on, a press turns it off.
	$effect(() => {
		const node = anchor;
		if (!node) return;
		const detach = bitsTrigger.attachments.map((attach) => attach(node));
		const keys = (e: KeyboardEvent) => {
			keyboard = true;
			anchorKey = e.key;
		};
		const pointer = () => {
			keyboard = false;
			anchorKey = null;
		};
		const leave = () => (anchorKey = null);
		node.addEventListener('keydown', keys, true);
		node.addEventListener('pointerdown', pointer, true);
		node.addEventListener('focusout', leave);
		return () => {
			for (const cleanup of detach) cleanup?.();
			node.removeEventListener('keydown', keys, true);
			node.removeEventListener('pointerdown', pointer, true);
			node.removeEventListener('focusout', leave);
		};
	});

	// Opened by a key on the anchor, the menu focuses its first item, or its
	// last after ArrowUp, as a menu button does; Bits UI knows only its own
	// trigger's keys. Opened any other way, Bits UI's rule stands: the first
	// item after a key, the menu element after a pointer.
	function openFocus(e: Event) {
		onOpenAutoFocus?.(e);
		const key = anchorKey;
		anchorKey = null;
		if (e.defaultPrevented || key === null) return;
		e.preventDefault();
		// A frame later, when Bits UI would focus the menu element.
		requestAnimationFrame(() => {
			if (!open || !ref) return;
			const items = ref.querySelectorAll<HTMLElement>("[role^='menuitem']:not([aria-disabled='true'])");
			(items[key === 'ArrowUp' ? items.length - 1 : 0] ?? ref).focus();
		});
	}

	// Listens on the menu element without replacing Bits UI's own handlers
	// in `props`. Tab and Shift+Tab: Bits UI closes the menu and focuses the
	// next or previous tabbable element from the trigger or the anchor. With
	// none there (the anchor is the page's last control) it does neither and
	// the menu stayed open, so Menu then closes it, and focus returns to the
	// trigger or the anchor, as after Escape.
	function trackInput(node: HTMLElement) {
		const keys = (e: KeyboardEvent) => {
			keyboard = true;
			if (e.key === 'Tab') queueMicrotask(() => open && close());
		};
		const pointer = () => (keyboard = false);
		node.addEventListener('keydown', keys, true);
		node.addEventListener('pointerdown', pointer, true);
		node.addEventListener('pointermove', pointer, true);
		return () => {
			node.removeEventListener('keydown', keys, true);
			node.removeEventListener('pointerdown', pointer, true);
			node.removeEventListener('pointermove', pointer, true);
		};
	}
</script>

<!--
	Bits UI gives the trigger aria-haspopup="menu", aria-expanded and
	aria-controls; an anchor gets none. The menu element takes role="menu"
	and `label` as its name. Opened by keys, focus moves to the first item,
	or to the last after ArrowUp on an anchor; opened by a pointer, to the
	menu itself. Arrow keys move the highlight and loop, letters jump by
	typeahead, Enter or Space runs the item. Escape, choosing an item and,
	below 600px, the close button, a swipe down or a press on the scrim close
	it and return focus to the trigger or the anchor. From 600px a press
	outside closes it and leaves focus where the press put it. Tab closes it
	and moves on from the trigger or the anchor; with nothing to move to,
	focus returns to the trigger or the anchor.
-->
<DropdownMenu.Root bind:open={() => layers.open, (value) => (open = value)}>
	{#if trigger}
		<DropdownMenu.Trigger
			bind:ref={triggerNode}
			onkeydowncapture={() => (keyboard = true)}
			onpointerdowncapture={() => (keyboard = false)}
		>
			{#snippet child({ props })}
				{@render trigger({ props })}
			{/snippet}
		</DropdownMenu.Trigger>
	{:else}
		<!-- Renders an empty text node; keepAttachments explains why it is here. -->
		<DropdownMenu.Trigger>
			{#snippet child({ props })}{keepAttachments(props)}{/snippet}
		</DropdownMenu.Trigger>
	{/if}

	{#if layers.mounted}
		<DropdownMenu.Portal>
			{#if wide.current}
				<DropdownMenu.Content
					forceMount
					bind:ref
					{...placement}
					{onInteractOutside}
					onOpenAutoFocus={openFocus}
					{onCloseAutoFocus}
					{...rest}
				>
					{#snippet child({ wrapperProps, props, open: shown })}
						{#if shown}
							<div {...wrapperProps}>
								<div
									{...props}
									class={['hp-menu', className]}
									data-form="popover"
									data-keyboard={keyboard || undefined}
									aria-label={label}
									transition:pop
									{@attach trackInput}
								>
									{@render children()}
								</div>
							</div>
						{/if}
					{/snippet}
				</DropdownMenu.Content>
			{:else}
				<DropdownMenu.ContentStatic
					forceMount
					bind:ref
					{...rest}
					preventScroll
					onInteractOutside={insideSheet}
					onOpenAutoFocus={openFocus}
					onCloseAutoFocus={returnFocus}
				>
					{#snippet child({ props, open: shown })}
						<Sheet open={shown} layer="popover" title={label} {closeLabel} onclose={close} bind:ref={sheetNode}>
							<div
								{...props}
								class={['hp-menu', className]}
								data-form="sheet"
								data-keyboard={keyboard || undefined}
								aria-label={label}
								{@attach trackInput}
							>
								{@render children()}
							</div>
						</Sheet>
					{/snippet}
				</DropdownMenu.ContentStatic>
			{/if}
		</DropdownMenu.Portal>
	{/if}
</DropdownMenu.Root>

<style>
	/* The list in both forms. Items read two inherited properties:
	   --menu-inset, the row's side padding, so item text lines up with the
	   menu's edge here and with the sheet's title there; and --menu-contour,
	   the outline a highlighted row draws, which only keys turn on. The menu
	   element takes focus when a pointer opens it; the rows show where focus
	   is, so the menu itself draws no contour. */
	.hp-menu {
		--menu-inset: var(--space-3);
		--menu-contour: none;

		box-sizing: border-box;
		padding-block: var(--space-1);
		background: var(--canvas);
		color: var(--text);
		font-family: var(--sans);
		outline: none;
	}
	.hp-menu[data-keyboard] {
		--menu-contour: 2px solid var(--focus);
	}

	/* ---- Popover (600px and up): a black panel under its trigger --------- */

	/* On the popover layer (tokens.css), over the shell and over an open
	   dialog; Bits UI copies the z-index to the positioned wrapper. At least
	   as wide as the trigger and 192px, at most 320px, and as tall as the
	   space beside the trigger; a longer list scrolls inside. */
	.hp-menu[data-form='popover'] {
		position: relative;
		z-index: var(--layer-popover);
		width: max-content;
		min-width: max(var(--bits-dropdown-menu-anchor-width), 192px);
		max-width: min(320px, var(--bits-dropdown-menu-content-available-width));
		max-height: var(--bits-dropdown-menu-content-available-height);
		overflow-y: auto;
		overscroll-behavior: contain;
		border: 1px solid var(--border-control);
	}

	/* ---- Sheet (compact): the list is the sheet's body, which scrolls ---- */

	.hp-menu[data-form='sheet'] {
		--menu-inset: var(--gutter);
	}
</style>
