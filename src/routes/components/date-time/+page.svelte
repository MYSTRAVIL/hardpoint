<script lang="ts">
	import { onMount } from 'svelte';
	import KeyValueList from '#lib/components/KeyValueList.svelte';
	import NativeSelect from '#lib/components/NativeSelect.svelte';
	import Tag from '#lib/components/Tag.svelte';
	import {
		dateTimePreferences,
		formatDateTime,
	type DateTimePreference,
		type DateTimeShape
	} from '#lib/datetime.js';

	const shapes: DateTimeShape[] = ['time', 'datetime', 'date', 'full'];

	let preference = $state<DateTimePreference>('system');

	// The demo reads the real clock and the browser's language, which the
	// server cannot know, so it renders after mount.
	let samples = $state.raw<{ name: string; value: Date }[]>([]);
	let now = $state.raw(new Date());
	onMount(() => {
		now = new Date();
		const year = now.getFullYear();
		samples = [
			{ name: 'Today', value: new Date(year, now.getMonth(), now.getDate(), 14, 5) },
			{ name: 'Another day this year', value: new Date(year, now.getMonth() < 6 ? 8 : 2, 19, 9, 5) },
			{ name: 'Last year', value: new Date(year - 1, 1, 5, 0, 5) }
		];
	});

	const hint = $derived(
		`Shown as ${formatDateTime(now, { preference, shape: 'datetime', now })}.`
	);
	const rows = (value: Date, chosen: DateTimePreference) =>
		shapes.map((shape) => ({ key: shape, value: formatDateTime(value, { preference: chosen, shape, now }) }));
</script>

<svelte:head>
	<title>Date and time · Components · Hardpoint</title>
</svelte:head>

<header><h1 class="hp-view-title">Date and time</h1></header>

<main id="main" tabindex="-1">
	<p class="intro">
		One function that writes a moment as text, and a list of choices an app turns into a setting. Without
		it, <code>Intl.DateTimeFormat(undefined)</code> lets the browser’s language decide, so a phone set to
		US English shows <code>Nov 27, 2:05 PM</code> to a user who reads <code>27.11. 14:05</code>. There is
		no component and no store: the function takes a value and a preference and returns a string.
	</p>

	<section aria-labelledby="usage">
		<h2 id="usage" class="hp-section-title">Usage</h2>
		<ul class="notes">
			<li>
				<strong>Preferences.</strong> <code>DateTimePreference</code> is <code>system</code>,
				<code>day-first</code>, <code>numeric</code> or <code>iso</code>. <code>system</code> follows the
				browser’s language, as before. The other three are fixed and never ask the browser: times are
				24-hour <code>HH:mm</code>, and the date reads <code>27 Nov</code>, <code>27.11.</code> or
				<code>2026-11-27</code>.
			</li>
			<li>
				<strong>Shapes.</strong> <code>DateTimeShape</code> says what the text holds: <code>time</code>
				is the clock time, <code>datetime</code> a date and a time, <code>date</code> a date, and
				<code>full</code> a date and a time with the year.
			</li>
			<li>
				<strong>The year rule.</strong> <code>datetime</code> and <code>date</code> leave the year out when
				the value falls in the same year as <code>now</code>, and show it otherwise. <code>full</code>
				always shows it, and <code>time</code> never shows a date. The exception is <code>iso</code>, which
				shows the year in every shape that has a date. <code>now</code> is the real clock unless you pass
				one; a test or a preview passes a fixed <code>Date</code> or number.
			</li>
			<li>
				<strong>Input.</strong> A <code>Date</code>, a number of milliseconds, or a string that
				<code>new Date(string)</code> reads. An invalid value throws
				<code>RangeError('Invalid time value')</code>, as <code>Intl</code> does.
			</li>
			<li>
				<strong>Time zone and language.</strong> The text is in the device’s time zone. The month names of
				<code>day-first</code> are English whatever the page’s language. <code>system</code> follows the
				browser’s language, or the <code>locale</code> option when you pass one; the other three ignore
				<code>locale</code>.
			</li>
			<li>
				<strong>Cost.</strong> <code>system</code> keeps one <code>Intl.DateTimeFormat</code> per locale,
				shape and year, so formatting every message in a long list stays cheap.
			</li>
		</ul>
	</section>

	<section aria-labelledby="demo">
		<h2 id="demo" class="hp-section-title">Try it</h2>
		<p class="lede">
			Pick a preference. Each list shows the four shapes for one sample moment, measured against the
			real time now. Last year’s sample shows its year in <code>datetime</code> and <code>date</code>; the other two
			samples show it only in <code>full</code> and in every dated shape of <code>iso</code>.
		</p>
		<div class="field">
			<NativeSelect label="Date and time" items={dateTimePreferences} bind:value={preference} {hint} />
		</div>
		<div class="samples">
			{#each samples as sample (sample.name)}
				<div class="sample">
					<Tag as="h3">{sample.name}</Tag>
					<KeyValueList items={rows(sample.value, preference)} keyWidth="7rem" />
				</div>
			{/each}
		</div>
	</section>

	<section aria-labelledby="setting">
		<h2 id="setting" class="hp-section-title">As an app setting</h2>
		<p class="lede">
			Build the choice from <code>dateTimePreferences</code>, store it, check it when you read it back,
			and pass <code>preference</code> wherever the app shows an absolute time.
		</p>
		<pre><code>{`import { NativeSelect, dateTimePreferences, formatDateTime, isDateTimePreference } from '@mystravil/hardpoint';

// The stored string may be old or edited, so check it.
let preference = $state(
  isDateTimePreference(localStorage.dateTime) ? localStorage.dateTime : 'system'
);
$effect(() => { localStorage.dateTime = preference; });

<NativeSelect label="Date and time" items={dateTimePreferences} bind:value={preference} />

<time>{formatDateTime(message.at, { preference, shape: 'datetime' })}</time>`}</code></pre>
		<p class="lede">
			Each choice can show its own example as a hint, for instance in a hint line or beside a radio:
			<code>{`formatDateTime(new Date(), { preference: value, shape: 'datetime' })`}</code>. The select
			above does this for the chosen preference.
		</p>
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

	main > section {
		margin-top: var(--space-12);
	}

	code {
		font-size: 0.875em;
	}

	pre {
		margin: 0 0 var(--space-5);
		overflow-x: auto;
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

	.field {
		max-width: 424px;
	}
	.samples {
		display: grid;
		gap: var(--space-8);
		margin-top: var(--space-8);
		max-width: 40rem;
	}
	.sample {
		display: grid;
		gap: var(--space-3);
	}
</style>
