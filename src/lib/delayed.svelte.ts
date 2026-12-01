import { untrack } from 'svelte';
import { PendingTimer, type PendingClock, type PendingSchedule, type PendingTime } from './pending.js';

export type DelayedOptions = {
	/**
	 * How long `source` must stay true before `current` turns true, in
	 * milliseconds, or a function read each time a delay starts. Defaults to
	 * `skeletonDelayMs` (300, `--skeleton-delay`). 0 shows at once.
	 */
	delay?: PendingTime;
	/**
	 * How long `current` stays true once it turned true, in milliseconds, or a
	 * function read each time `source` turns false. Defaults to
	 * `skeletonHoldMs` (400, `--skeleton-hold`).
	 */
	hold?: PendingTime;
	/**
	 * Runs the delay and the hold: `(run, ms) => cancel`. Defaults to
	 * `setTimeout`. A test passes its own, so it steps time without waiting
	 * on the clock.
	 */
	schedule?: PendingSchedule;
	/** Measures the hold, in milliseconds. Defaults to `performance.now()`. Pass it with `schedule`. */
	now?: PendingClock;
};

export type Delayed = {
	/** True once `source` has been true for the delay, and for at least the hold after that. */
	readonly current: boolean;
};

/**
 * A pending flag for an indicator, such as a skeleton, a spinner or a
 * "checking" mark. `current` turns true only after `source` has been true
 * for `delay`, so a fast wait never shows the indicator. Once true it stays
 * true for at least `hold`, so an indicator never flashes, and it turns
 * false as soon as `source` is false and the hold has passed. `source`
 * turning true again during the hold keeps it shown.
 *
 * Call it while a component initialises (or inside `$effect.root`), as
 * `delayed(() => loading)`. Its timers stop when the component goes. A
 * skeleton the app swaps for content itself stays mounted while
 * `loading || held.current`, which keeps it the hold after it showed.
 */
export function delayed(source: () => boolean, options: DelayedOptions = {}): Delayed {
	let current = $state(false);
	const timer = new PendingTimer({
		delay: options.delay,
		hold: options.hold,
		schedule: options.schedule,
		now: options.now,
		onchange: (shown) => (current = shown)
	});
	// Only a change of the flag restarts the timing, not a rerun of `source`
	// that returns the same value.
	const busy = $derived(Boolean(source()));

	$effect(() => {
		const on = busy;
		untrack(() => timer.set(on));
	});
	$effect(() => () => timer.dispose());

	return {
		get current() {
			return current;
		}
	};
}
