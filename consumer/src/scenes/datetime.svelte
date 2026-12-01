<script lang="ts">
	import {
		NativeSelect,
		RadioGroup,
		dateTimePreferences,
		formatDateTime,
		isDateTimePreference,
		type DateTimeFormatOptions,
		type DateTimePreference,
		type DateTimeShape
	} from '@mystravil/hardpoint';

	// A fixed local date and a fixed `now`, so the text does not depend on the clock or the time zone.
	const now = new Date(2026, 5, 1, 9, 0);
	const thisYear = new Date(2026, 10, 27, 14, 5);
	const lastYear = new Date(2025, 10, 27, 14, 5);

	const preferences: Exclude<DateTimePreference, 'system'>[] = ['day-first', 'numeric', 'iso'];
	const shapes: DateTimeShape[] = ['time', 'datetime', 'date', 'full'];
	const at = (value: Date, options: DateTimeFormatOptions) => formatDateTime(value, { now, ...options });

	// A setting built straight from the list, as an app does.
	let preference = $state<DateTimePreference>('numeric');
	let stored = 'ISO';
	const safe: DateTimePreference = isDateTimePreference(stored) ? stored : 'system';
</script>

<main class="page">
	<table>
		<tbody>
			{#each preferences as p (p)}
				{#each shapes as shape (shape)}
					<tr>
						<th scope="row">{p} {shape}</th>
						<td data-case="{p}-{shape}">{at(thisYear, { preference: p, shape })}</td>
						<td data-case="{p}-{shape}-past">{at(lastYear, { preference: p, shape })}</td>
					</tr>
				{/each}
			{/each}
		</tbody>
	</table>
	<p data-case="system-en-gb">{at(thisYear, { preference: 'system', locale: 'en-GB', shape: 'datetime' })}</p>
	<p data-case="system-en-gb-past">{at(lastYear, { preference: 'system', locale: 'en-GB', shape: 'date' })}</p>
	<p data-case="stored">{safe}</p>
	<p data-case="invalid">{(() => { try { return at(new Date(NaN), {}); } catch (e) { return e instanceof RangeError ? e.message : 'other'; } })()}</p>

	<NativeSelect label="Date and time" items={dateTimePreferences} bind:value={preference} />
	<RadioGroup label="Date and time, radios" items={dateTimePreferences} bind:value={preference} />
	<p data-case="chosen">{at(thisYear, { preference, shape: 'datetime' })}</p>
</main>
