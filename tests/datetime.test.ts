// Run with `npm run test`. Dates are built with the local-time constructor and
// `now` is injected, so no result depends on the clock or the time zone.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	dateTimePreferences,
	formatDateTime,
	isDateTimePreference,
	type DateTimePreference,
	type DateTimeShape
} from '../src/lib/datetime.ts';

const now = new Date(2026, 10, 27, 9, 0);
const sameYear = new Date(2026, 10, 27, 14, 5);
const lastYear = new Date(2025, 10, 27, 14, 5);
const nextYear = new Date(2027, 10, 27, 14, 5);

const shapes: DateTimeShape[] = ['time', 'datetime', 'date', 'full'];

// The fixed preferences, per shape: [this year, 2025, 2027].
const fixed: Record<Exclude<DateTimePreference, 'system'>, Record<DateTimeShape, [string, string, string]>> = {
	'day-first': {
		time: ['14:05', '14:05', '14:05'],
		datetime: ['27 Nov, 14:05', '27 Nov 2025, 14:05', '27 Nov 2027, 14:05'],
		date: ['27 Nov', '27 Nov 2025', '27 Nov 2027'],
		full: ['27 Nov 2026, 14:05', '27 Nov 2025, 14:05', '27 Nov 2027, 14:05']
	},
	numeric: {
		time: ['14:05', '14:05', '14:05'],
		datetime: ['27.11. 14:05', '27.11.2025 14:05', '27.11.2027 14:05'],
		date: ['27.11.', '27.11.2025', '27.11.2027'],
		full: ['27.11.2026 14:05', '27.11.2025 14:05', '27.11.2027 14:05']
	},
	iso: {
		time: ['14:05', '14:05', '14:05'],
		datetime: ['2026-11-27 14:05', '2025-11-27 14:05', '2027-11-27 14:05'],
		date: ['2026-11-27', '2025-11-27', '2027-11-27'],
		full: ['2026-11-27 14:05', '2025-11-27 14:05', '2027-11-27 14:05']
	}
};

for (const [preference, byShape] of Object.entries(fixed) as [keyof typeof fixed, (typeof fixed)['iso']][]) {
	for (const shape of shapes) {
		const [thisYear, past, future] = byShape[shape];
		test(`${preference} ${shape}`, () => {
			assert.equal(formatDateTime(sameYear, { preference, shape, now }), thisYear);
			assert.equal(formatDateTime(lastYear, { preference, shape, now }), past);
			assert.equal(formatDateTime(nextYear, { preference, shape, now }), future);
		});
	}
}

test('the examples from the spec, verbatim', () => {
	const at = (preference: DateTimePreference, shape: DateTimeShape, value = sameYear) =>
		formatDateTime(value, { preference, shape, now });
	assert.equal(at('day-first', 'date'), '27 Nov');
	assert.equal(at('day-first', 'date', lastYear), '27 Nov 2025');
	assert.equal(at('day-first', 'datetime'), '27 Nov, 14:05');
	assert.equal(at('day-first', 'datetime', lastYear), '27 Nov 2025, 14:05');
	assert.equal(at('day-first', 'full'), '27 Nov 2026, 14:05');
	assert.equal(at('numeric', 'date'), '27.11.');
	assert.equal(at('numeric', 'date', lastYear), '27.11.2025');
	assert.equal(at('numeric', 'datetime'), '27.11. 14:05');
	assert.equal(at('numeric', 'datetime', lastYear), '27.11.2025 14:05');
	assert.equal(at('numeric', 'full'), '27.11.2026 14:05');
	assert.equal(at('iso', 'date'), '2026-11-27');
	assert.equal(at('iso', 'datetime'), '2026-11-27 14:05');
	assert.equal(at('iso', 'full'), '2026-11-27 14:05');
});

test('padding: midnight, single-digit hour, minute, day and month', () => {
	const midnight = new Date(2026, 10, 27, 0, 5);
	const morning = new Date(2026, 10, 27, 9, 5);
	const early = new Date(2026, 10, 5, 9, 5);
	const sept = new Date(2026, 8, 3, 9, 5);
	for (const preference of ['day-first', 'numeric', 'iso'] as const) {
		assert.equal(formatDateTime(midnight, { preference, shape: 'time', now }), '00:05');
		assert.equal(formatDateTime(morning, { preference, shape: 'time', now }), '09:05');
	}
	assert.equal(formatDateTime(early, { preference: 'numeric', shape: 'date', now }), '05.11.');
	assert.equal(formatDateTime(early, { preference: 'numeric', shape: 'datetime', now }), '05.11. 09:05');
	assert.equal(formatDateTime(early, { preference: 'day-first', shape: 'date', now }), '5 Nov');
	assert.equal(formatDateTime(early, { preference: 'iso', shape: 'datetime', now }), '2026-11-05 09:05');
	assert.equal(formatDateTime(sept, { preference: 'day-first', shape: 'date', now }), '3 Sep');
	assert.equal(formatDateTime(sept, { preference: 'numeric', shape: 'date', now }), '03.09.');
	assert.equal(formatDateTime(sept, { preference: 'iso', shape: 'date', now }), '2026-09-03');
	const newYear = new Date(2027, 0, 1, 0, 0);
	assert.equal(formatDateTime(newYear, { preference: 'day-first', shape: 'full', now }), '1 Jan 2027, 00:00');
});

test('every month name is the English three-letter name', () => {
	const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	names.forEach((name, month) => {
		assert.equal(formatDateTime(new Date(2026, month, 15, 12, 0), { preference: 'day-first', shape: 'date', now }), `15 ${name}`);
	});
});

test('the year rule compares local years, not instants', () => {
	const lateNewYearsEve = new Date(2026, 11, 31, 23, 59);
	const earlyNewYear = new Date(2027, 0, 1, 0, 1);
	const options = { preference: 'iso', shape: 'date', now: lateNewYearsEve } as const;
	assert.equal(formatDateTime(lateNewYearsEve, { ...options, preference: 'day-first' }), '31 Dec');
	assert.equal(formatDateTime(earlyNewYear, { ...options, preference: 'day-first' }), '1 Jan 2027');
});

test('now as a Date and as a number gives the same text', () => {
	const asDate = formatDateTime(lastYear, { preference: 'day-first', shape: 'date', now: new Date(2026, 5, 1) });
	const asNumber = formatDateTime(lastYear, { preference: 'day-first', shape: 'date', now: new Date(2026, 5, 1).getTime() });
	assert.equal(asDate, '27 Nov 2025');
	assert.equal(asNumber, asDate);
	assert.equal(formatDateTime(sameYear, { preference: 'day-first', shape: 'date', now: new Date(2026, 0, 2).getTime() }), '27 Nov');
});

test('a value as a number and as a string', () => {
	const options = { preference: 'iso', shape: 'datetime', now } as const;
	assert.equal(formatDateTime(sameYear.getTime(), options), '2026-11-27 14:05');
	// A string without an offset is local time, as `new Date(string)` reads it.
	assert.equal(formatDateTime('2026-11-27T14:05:00', options), '2026-11-27 14:05');
	assert.equal(formatDateTime(sameYear.toISOString(), options), '2026-11-27 14:05');
});

test('the defaults are system and datetime, with the real clock', () => {
	const value = new Date();
	value.setHours(14, 5, 0, 0);
	const expected = new Intl.DateTimeFormat(undefined, {
		month: 'short',
		day: 'numeric',
		hour: 'numeric',
		minute: '2-digit'
	}).format(value);
	assert.equal(formatDateTime(value), expected);
	assert.equal(formatDateTime(value, {}), expected);
	assert.equal(formatDateTime(value, { shape: 'time' }), new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(value));
	assert.equal(formatDateTime(value, { preference: 'iso' }).slice(0, 4), String(value.getFullYear()));
});

test('an invalid date throws a RangeError', () => {
	const bad = [new Date(NaN), NaN, 'not a date', ''];
	for (const value of bad) {
		for (const preference of ['system', 'day-first', 'numeric', 'iso'] as const) {
			assert.throws(
				() => formatDateTime(value, { preference, now }),
				(error: unknown) => error instanceof RangeError && error.message === 'Invalid time value'
			);
		}
	}
});

const plain = (text: string) => text.replace(/[\u202f\u00a0]/g, ' ');

test('system follows the locale', () => {
	const options = (locale: string, shape: DateTimeShape) => ({ preference: 'system', locale, shape, now }) as const;
	const morning = new Date(2026, 10, 27, 9, 5);

	assert.equal(plain(formatDateTime(sameYear, options('en-US', 'time'))), '2:05 PM');
	assert.equal(plain(formatDateTime(morning, options('en-US', 'time'))), '9:05 AM');
	assert.equal(plain(formatDateTime(sameYear, options('en-US', 'datetime'))), 'Nov 27, 2:05 PM');
	assert.equal(plain(formatDateTime(lastYear, options('en-US', 'datetime'))), 'Nov 27, 2025, 2:05 PM');
	assert.equal(plain(formatDateTime(sameYear, options('en-US', 'date'))), 'Nov 27');
	assert.equal(plain(formatDateTime(lastYear, options('en-US', 'date'))), 'Nov 27, 2025');
	assert.equal(plain(formatDateTime(sameYear, options('en-US', 'full'))), 'Nov 27, 2026, 2:05 PM');

	assert.equal(plain(formatDateTime(sameYear, options('en-GB', 'time'))), '14:05');
	assert.equal(plain(formatDateTime(sameYear, options('en-GB', 'datetime'))), '27 Nov, 14:05');
	assert.equal(plain(formatDateTime(lastYear, options('en-GB', 'datetime'))), '27 Nov 2025, 14:05');
	assert.equal(plain(formatDateTime(sameYear, options('en-GB', 'date'))), '27 Nov');
	assert.equal(plain(formatDateTime(lastYear, options('en-GB', 'date'))), '27 Nov 2025');
	assert.equal(plain(formatDateTime(sameYear, options('en-GB', 'full'))), '27 Nov 2026, 14:05');

	assert.equal(plain(formatDateTime(sameYear, options('de-DE', 'time'))), '14:05');
	assert.match(plain(formatDateTime(sameYear, options('de-DE', 'datetime'))), /^27\. Nov\.?,? (um )?14:05$/);
	assert.match(plain(formatDateTime(lastYear, options('de-DE', 'datetime'))), /^27\. Nov\.? 2025,? (um )?14:05$/);
	assert.match(plain(formatDateTime(sameYear, options('de-DE', 'date'))), /^27\. Nov\.?$/);
	assert.match(plain(formatDateTime(lastYear, options('de-DE', 'date'))), /^27\. Nov\.? 2025$/);
	assert.match(plain(formatDateTime(sameYear, options('de-DE', 'full'))), /^27\. Nov\.? 2026,? (um )?14:05$/);
});

test('system shows the year by the rule in every locale', () => {
	for (const locale of ['en-GB', 'en-US', 'de-DE']) {
		for (const shape of ['datetime', 'date'] as const) {
			const at = (value: Date) => formatDateTime(value, { preference: 'system', locale, shape, now });
			assert.ok(!at(sameYear).includes('2026'), `${locale} ${shape} this year`);
			assert.ok(at(lastYear).includes('2025'), `${locale} ${shape} last year`);
			assert.ok(at(nextYear).includes('2027'), `${locale} ${shape} next year`);
		}
		assert.ok(formatDateTime(sameYear, { preference: 'system', locale, shape: 'full', now }).includes('2026'));
		assert.ok(!/20\d\d/.test(formatDateTime(lastYear, { preference: 'system', locale, shape: 'time', now })));
	}
});

test('system takes a list of locales and reuses its formatter', () => {
	const options = { preference: 'system', locale: ['en-GB', 'en-US'], shape: 'time', now } as const;
	assert.equal(formatDateTime(sameYear, options), '14:05');
	assert.equal(formatDateTime(sameYear, options), '14:05');
});

test('the fixed preferences ignore the locale', () => {
	for (const locale of ['en-US', 'de-DE']) {
		assert.equal(formatDateTime(sameYear, { preference: 'iso', locale, now }), '2026-11-27 14:05');
		assert.equal(formatDateTime(sameYear, { preference: 'day-first', locale, now }), '27 Nov, 14:05');
	}
});

test('isDateTimePreference', () => {
	for (const value of ['system', 'day-first', 'numeric', 'iso']) assert.equal(isDateTimePreference(value), true);
	for (const value of ['', 'ISO', 'day first', 'full', 'toString', null, undefined, 3, {}, ['iso']]) {
		assert.equal(isDateTimePreference(value), false);
	}
});

test('dateTimePreferences lists the four in order', () => {
	assert.deepEqual(dateTimePreferences, [
		{ value: 'system', label: 'System' },
		{ value: 'day-first', label: '24-hour, day first' },
		{ value: 'numeric', label: '24-hour, numeric' },
		{ value: 'iso', label: 'ISO' }
	]);
});
