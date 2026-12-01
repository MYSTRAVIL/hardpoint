// Run with `npm run test`. The timer runs on Node's mocked setTimeout and Date,
// and its clock is the mocked Date, so every step is exact.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PendingTimer, reloading, skeletonDelayMs, skeletonHoldMs, type Loadable } from '../src/lib/pending.ts';

function token(name: string): number {
	const css = readFileSync(new URL('../src/lib/tokens.css', import.meta.url), 'utf8');
	const m = css.match(new RegExp(`${name}:\\s*(\\d+)ms;`));
	assert.ok(m, `${name} is in tokens.css`);
	return Number(m[1]);
}

test('the script constants equal the tokens', () => {
	assert.equal(skeletonDelayMs, token('--skeleton-delay'));
	assert.equal(skeletonHoldMs, token('--skeleton-hold'));
});

test('reloading keeps a ready value as stale and turns everything else pending', () => {
	const ready: Loadable<number[]> = { state: 'ready', value: [1, 2] };
	assert.deepEqual(reloading(ready), { state: 'ready', value: [1, 2], stale: true });
	assert.deepEqual(reloading({ state: 'ready', value: [], stale: true }), { state: 'ready', value: [], stale: true });
	assert.deepEqual(reloading<number>({ state: 'pending' }), { state: 'pending' });
	assert.deepEqual(reloading<number>({ state: 'error', error: 'Offline' }), { state: 'pending' });
});

function timer(options: { delay?: number | (() => number); hold?: number | (() => number) } = {}) {
	const seen: boolean[] = [];
	const t = new PendingTimer({ ...options, now: () => Date.now(), onchange: (shown) => seen.push(shown) });
	return { t, seen };
}

test('a wait shorter than the delay never shows', (ctx) => {
	ctx.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
	const { t, seen } = timer();
	t.set(true);
	ctx.mock.timers.tick(skeletonDelayMs - 1);
	t.set(false);
	ctx.mock.timers.tick(5000);
	assert.deepEqual(seen, []);
	assert.equal(t.shown, false);
});

test('shows after the delay and holds after a short wait', (ctx) => {
	ctx.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
	const { t, seen } = timer();
	t.set(true);
	ctx.mock.timers.tick(skeletonDelayMs);
	assert.deepEqual(seen, [true]);
	ctx.mock.timers.tick(10);
	t.set(false);
	assert.equal(t.shown, true, 'held after the source fell');
	ctx.mock.timers.tick(skeletonHoldMs - 11);
	assert.equal(t.shown, true);
	ctx.mock.timers.tick(1);
	assert.deepEqual(seen, [true, false]);
});

test('falls at once when the hold has passed', (ctx) => {
	ctx.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
	const { t, seen } = timer();
	t.set(true);
	// The mocked clock jumps to the end of a tick before timers run, so the
	// delay gets its own tick.
	ctx.mock.timers.tick(skeletonDelayMs);
	ctx.mock.timers.tick(skeletonHoldMs + 50);
	t.set(false);
	assert.deepEqual(seen, [true, false]);
});

test('busy again during the hold stays shown without a second delay', (ctx) => {
	ctx.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
	const { t, seen } = timer();
	t.set(true);
	ctx.mock.timers.tick(skeletonDelayMs);
	t.set(false);
	ctx.mock.timers.tick(100);
	t.set(true);
	ctx.mock.timers.tick(5000);
	assert.deepEqual(seen, [true], 'no hide while busy');
	t.set(false);
	assert.deepEqual(seen, [true, false], 'the hold counts from when it showed');
});

test('a repeated set keeps the running delay', (ctx) => {
	ctx.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
	const { t, seen } = timer();
	t.set(true);
	ctx.mock.timers.tick(200);
	t.set(true);
	ctx.mock.timers.tick(100);
	assert.deepEqual(seen, [true]);
});

test('delay 0 shows at once; times are read when needed', (ctx) => {
	ctx.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
	let hold = 100;
	const { t, seen } = timer({ delay: 0, hold: () => hold });
	t.set(true);
	assert.deepEqual(seen, [true]);
	hold = 250;
	t.set(false);
	ctx.mock.timers.tick(249);
	assert.equal(t.shown, true);
	ctx.mock.timers.tick(1);
	assert.equal(t.shown, false);
});

test('dispose stops the timers', (ctx) => {
	ctx.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
	const { t, seen } = timer();
	t.set(true);
	t.dispose();
	ctx.mock.timers.tick(5000);
	assert.deepEqual(seen, []);
});

test('an injected schedule and clock run the timer without the real clock', () => {
	let now = 0;
	let job: { at: number; run: () => void } | null = null;
	const seen: boolean[] = [];
	const t = new PendingTimer({
		now: () => now,
		schedule: (run, ms) => {
			job = { at: now + ms, run };
			return () => (job = null);
		},
		onchange: (shown) => seen.push(shown)
	});
	const step = (to: number) => {
		now = to;
		const due = job;
		if (due && due.at <= now) {
			job = null;
			due.run();
		}
	};
	t.set(true);
	step(299);
	assert.deepEqual(seen, []);
	step(300);
	assert.deepEqual(seen, [true]);
	step(350);
	t.set(false);
	assert.equal(job?.at, 700, 'the hold counts from when it showed');
	step(700);
	assert.deepEqual(seen, [true, false]);
	t.set(true);
	t.dispose();
	assert.equal(job, null, 'dispose cancels through the returned function');
});
