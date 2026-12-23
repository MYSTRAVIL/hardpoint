import { tick, untrack } from 'svelte';

/**
 * Mounts an overlay's Bits UI content layers on its first open instead of
 * with its trigger. The layers (the portal, positioning, focus and dismiss
 * handling) cost far more than the trigger, and an app may draw many closed
 * menus, popovers, selects, comboboxes, tooltips, dialogs and image viewers
 * per view. Until the first open only the trigger and its ARIA exist. Call
 * this while the component initialises with its own open state; render the
 * portal while `mounted` is true, and give Bits UI `open` in its place.
 *
 * The layers mount closed, and `open` turns true one update later, so the
 * first entrance plays as every later one does. They stay mounted after
 * that, and `open` then follows `isOpen()` at once.
 *
 * An overlay whose content differs by width passes `live`, the form the
 * window asks for now, and renders `form`. An open overlay keeps the form it
 * opened with until it has closed: a phone that turns would otherwise rebuild
 * the content, which drops what the person typed and moves focus. It takes
 * the new form at its next opening, or at the next change of width while it
 * is closed.
 */
export function mountOnFirstOpen(isOpen: () => boolean): MountedLayers<undefined>;
export function mountOnFirstOpen<F extends string>(isOpen: () => boolean, live: () => F): MountedLayers<F>;
export function mountOnFirstOpen<F extends string>(isOpen: () => boolean, live?: () => F): MountedLayers<F | undefined> {
	let mounted = $state(false);
	let ready = $state(false);
	let form = $state.raw(untrack(() => live?.()));

	let wasOpen = false;
	let seen = untrack(() => form);
	$effect.pre(() => {
		const next = live?.();
		const now = isOpen();
		untrack(() => {
			const opens = now && !wasOpen;
			const moved = next !== seen;
			wasOpen = now;
			seen = next;
			// Closing alone changes nothing: the exit plays in the form on screen.
			if (next === form || (!opens && (now || !moved))) return;
			form = next;
			// The layers of the new form mount closed too, so their entrance plays.
			if (opens && mounted) {
				ready = false;
				tick().then(() => (ready = true));
			}
		});
	});

	$effect(() => {
		if (!isOpen() || mounted) return;
		mounted = true;
		tick().then(() => (ready = true));
	});

	return {
		get mounted() {
			return mounted;
		},
		get open() {
			return isOpen() && ready;
		},
		get form() {
			return form;
		}
	};
}

export interface MountedLayers<F> {
	/** Whether the layers are in the DOM: from the first open on. */
	readonly mounted: boolean;
	/** The open state for Bits UI, one update behind when the layers mount. */
	readonly open: boolean;
	/** The form to render, held while the overlay is open. */
	readonly form: F;
}
