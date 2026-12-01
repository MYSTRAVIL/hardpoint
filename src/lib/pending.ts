// Data that is not known yet, and the timing of what shows while it is
// pending. Plain TypeScript with no imports and only erasable syntax, so Node
// runs it and its tests with type stripping. The Svelte side is `delayed()`
// in `delayed.svelte.ts`.

/**
 * Data as its source knows it. `pending`: the source has not answered yet, so
 * nothing is known, not even that there is nothing. `ready`: the source
 * confirmed `value`, which may be empty; `stale` marks a value kept on
 * screen while the source fetches it again. `error`: the source failed, and
 * `error` says how.
 *
 * A view shows an empty or "none" state only for `ready`. While `pending` it
 * shows nothing, then a skeleton or a pending text past `--skeleton-delay`.
 */
export type Loadable<T> =
	| { state: 'pending' }
	| { state: 'ready'; value: T; stale?: boolean }
	| { state: 'error'; error: string };

/**
 * The state to set when the source fetches again: a `ready` value stays on
 * screen, marked `stale`; anything else becomes `pending`. A reload never
 * throws away data the view already shows.
 */
export function reloading<T>(current: Loadable<T>): Loadable<T> {
	return current.state === 'ready' ? { state: 'ready', value: current.value, stale: true } : { state: 'pending' };
}

/** `--skeleton-delay` in tokens.css: nothing pending shows before this many milliseconds. */
export const skeletonDelayMs = 300;

/** `--skeleton-hold` in tokens.css: a pending skeleton or text that showed stays at least this many milliseconds. */
export const skeletonHoldMs = 400;

/** A time in milliseconds, or a function read each time the time is needed (to follow a token on an element). */
export type PendingTime = number | (() => number);

/**
 * Runs `run` once after `ms` milliseconds and returns a function that
 * cancels it. The default wraps `setTimeout` and `clearTimeout`; a test
 * passes its own, so it can step time without waiting on the clock.
 */
export type PendingSchedule = (run: () => void, ms: number) => () => void;

/** The clock, in milliseconds. Defaults to `performance.now()`. */
export type PendingClock = () => number;

const defaultSchedule: PendingSchedule = (run, ms) => {
	const id = setTimeout(run, ms);
	return () => clearTimeout(id);
};

export type PendingTimerOptions = {
	/** How long the source must stay busy before the indicator shows. Defaults to `skeletonDelayMs`. */
	delay?: PendingTime;
	/** How long the indicator stays once it showed. Defaults to `skeletonHoldMs`. */
	hold?: PendingTime;
	/** Called each time the indicator shows or hides. */
	onchange: (shown: boolean) => void;
	/** Runs the delay and the hold. Defaults to `setTimeout`. */
	schedule?: PendingSchedule;
	/** Measures the hold. Defaults to `performance.now()`. */
	now?: PendingClock;
};

function read(time: PendingTime | undefined, fallback: number): number {
	const ms = typeof time === 'function' ? time() : (time ?? fallback);
	return Number.isFinite(ms) ? ms : fallback;
}

/**
 * The timing behind `delayed()`, without Svelte. `set(true)` starts the delay,
 * and the indicator shows once it passes; `set(false)` before then cancels it,
 * so it never shows. Once shown, `set(false)` hides it when the hold has
 * passed since it showed, at once if it already has. `set(true)` during the
 * hold keeps it shown. Not exported from the package.
 */
export class PendingTimer {
	#options: PendingTimerOptions;
	#schedule: PendingSchedule;
	#now: PendingClock;
	#busy = false;
	#shown = false;
	#since = 0;
	#cancel: (() => void) | undefined;

	constructor(options: PendingTimerOptions) {
		this.#options = options;
		this.#schedule = options.schedule ?? defaultSchedule;
		this.#now = options.now ?? (() => performance.now());
	}

	get shown(): boolean {
		return this.#shown;
	}

	set(busy: boolean): void {
		if (busy === this.#busy) return;
		this.#busy = busy;
		this.#clear();
		if (busy) {
			if (this.#shown) return;
			const wait = read(this.#options.delay, skeletonDelayMs);
			if (wait <= 0) this.#show(true);
			else this.#cancel = this.#schedule(() => this.#show(true), wait);
			return;
		}
		if (!this.#shown) return;
		const left = read(this.#options.hold, skeletonHoldMs) - (this.#now() - this.#since);
		if (left <= 0) this.#show(false);
		else this.#cancel = this.#schedule(() => this.#show(false), left);
	}

	/** Stops any running timer; the indicator keeps its state. */
	dispose(): void {
		this.#clear();
	}

	#show(shown: boolean): void {
		this.#cancel = undefined;
		this.#shown = shown;
		if (shown) this.#since = this.#now();
		this.#options.onchange(shown);
	}

	#clear(): void {
		const cancel = this.#cancel;
		this.#cancel = undefined;
		cancel?.();
	}
}
