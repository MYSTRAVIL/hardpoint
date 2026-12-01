// Run with `npm run test`. Compiles `delayed.svelte.ts` with the Svelte
// compiler and drives the real rune helper through its `schedule` and `now`
// options, so no test waits on the clock. Needs the `browser` export condition
// (set in the `test` script), so `svelte` resolves to its client runtime.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { flushSync } from 'svelte';
import { compileModule } from 'svelte/compiler';

const root = fileURLToPath(new URL('..', import.meta.url));
// Inside the repo, so the compiled files resolve `svelte` from its node_modules.
const out = `${root}node_modules/.cache/hardpoint-tests/`;
mkdirSync(out, { recursive: true });

function compile(source: string, file: string): string {
	const js = compileModule(stripTypeScriptTypes(source), { filename: file, generate: 'client' }).js.code;
	const path = out + file.replace(/\.svelte\.ts$/, '.js');
	writeFileSync(path, js);
	return pathToFileURL(path).href;
}

const pendingUrl = pathToFileURL(`${root}src/lib/pending.ts`).href;
compile(
	readFileSync(`${root}src/lib/delayed.svelte.ts`, 'utf8').replace("'./pending.js'", `'${pendingUrl}'`),
	'delayed.svelte.ts'
);
const harnessUrl = compile(
	`import { flushSync } from 'svelte';
	import { delayed } from './delayed.js';
	export function mount(options) {
		let flag = $state(false);
		let held;
		const destroy = $effect.root(() => {
			held = delayed(() => flag, options);
		});
		flushSync();
		return {
			set(value) {
				flag = value;
				flushSync();
			},
			get current() {
				return held.current;
			},
			destroy
		};
	}`,
	'harness.svelte.ts'
);
// The harness is compiled above at run time, so its path is not known until then.
const { mount } = (await import(harnessUrl)) as {
	mount: (options: object) => { set(value: boolean): void; readonly current: boolean; destroy(): void };
};

/** A clock and a scheduler that move only when the test steps them. */
function manualTime() {
	let now = 0;
	let jobs: { at: number; run: () => void }[] = [];
	return {
		now: () => now,
		schedule(run: () => void, ms: number) {
			const job = { at: now + ms, run };
			jobs.push(job);
			return () => (jobs = jobs.filter((j) => j !== job));
		},
		advance(ms: number) {
			const end = now + ms;
			for (;;) {
				const next = jobs.filter((j) => j.at <= end).sort((a, b) => a.at - b.at)[0];
				if (!next) break;
				jobs = jobs.filter((j) => j !== next);
				now = next.at;
				next.run();
				flushSync();
			}
			now = end;
		},
		get pending() {
			return jobs.length;
		}
	};
}

test('delayed(): a wait shorter than the delay never shows', () => {
	const time = manualTime();
	const d = mount({ schedule: time.schedule, now: time.now });
	d.set(true);
	time.advance(299);
	d.set(false);
	time.advance(5000);
	assert.equal(d.current, false);
	d.destroy();
});

test('delayed(): shows after the delay and holds after a short wait', () => {
	const time = manualTime();
	const d = mount({ schedule: time.schedule, now: time.now });
	d.set(true);
	time.advance(300);
	assert.equal(d.current, true);
	time.advance(50);
	d.set(false);
	time.advance(349);
	assert.equal(d.current, true, 'held');
	time.advance(1);
	assert.equal(d.current, false);
	d.destroy();
});

test('delayed(): falls at once after the hold; custom delay and hold', () => {
	const time = manualTime();
	const d = mount({ delay: 100, hold: () => 200, schedule: time.schedule, now: time.now });
	d.set(true);
	time.advance(100);
	assert.equal(d.current, true);
	time.advance(1000);
	d.set(false);
	assert.equal(d.current, false);
	d.destroy();
});

test('delayed(): destroying the owner cancels its timers', () => {
	const time = manualTime();
	const d = mount({ schedule: time.schedule, now: time.now });
	d.set(true);
	assert.equal(time.pending, 1);
	d.destroy();
	assert.equal(time.pending, 0);
});
