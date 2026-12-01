// Absolute date and time text for an app's setting. Plain TypeScript with no
// imports and only erasable syntax, so Node can run it (and its tests) with
// type stripping. It has no Svelte in it: the app keeps the choice wherever
// it keeps its settings and passes it to `formatDateTime`.

/**
 * How dates and times are written. `system` follows the browser's language.
 * The others are fixed and never ask the browser: `day-first` is `27 Nov,
 * 14:05`, `numeric` is `27.11. 14:05` and `iso` is `2026-11-27 14:05`.
 */
export type DateTimePreference = 'system' | 'day-first' | 'numeric' | 'iso';

/**
 * What the text holds. `time` is the clock time only. `datetime` is a date
 * and a time, `date` a date only; both leave the year out when it is the
 * current year. `full` is a date and a time with the year always.
 */
export type DateTimeShape = 'time' | 'datetime' | 'date' | 'full';

/**
 * The four preferences in the order a settings control lists them, with
 * their labels. It has the shape of the `items` of NativeSelect and
 * RadioGroup, so an app builds its setting straight from it.
 */
export const dateTimePreferences: readonly { value: DateTimePreference; label: string }[] = [
	{ value: 'system', label: 'System' },
	{ value: 'day-first', label: '24-hour, day first' },
	{ value: 'numeric', label: '24-hour, numeric' },
	{ value: 'iso', label: 'ISO' }
];

/**
 * True for one of the four preference values. Use it on a stored setting
 * read back from storage, where the type system cannot vouch for the string.
 */
export function isDateTimePreference(value: unknown): value is DateTimePreference {
	return dateTimePreferences.some((p) => p.value === value);
}

/** Options of `formatDateTime`. Each has a default. */
export type DateTimeFormatOptions = {
	/** Default `system`. */
	preference?: DateTimePreference;
	/** Default `datetime`. */
	shape?: DateTimeShape;
	/**
	 * The moment the year rule compares with, as a `Date` or milliseconds.
	 * Default `Date.now()`. Tests and previews pass a fixed one.
	 */
	now?: Date | number;
	/**
	 * A BCP 47 tag, or a list of them, for `system`. Default is the
	 * browser's language. The fixed preferences ignore it.
	 */
	locale?: string | string[];
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Building an Intl.DateTimeFormat costs far more than using one, and an app
// formats every message. One per locale, shape and year flag.
const formatters = new Map<string, Intl.DateTimeFormat>();

function systemFormatter(locale: string | string[] | undefined, shape: DateTimeShape, year: boolean) {
	const key = `${locale === undefined ? '' : [locale].flat().join(',')}|${shape}|${year}`;
	let formatter = formatters.get(key);
	if (!formatter) {
		const options: Intl.DateTimeFormatOptions = {};
		if (year) options.year = 'numeric';
		if (shape !== 'time') {
			options.month = 'short';
			options.day = 'numeric';
		}
		if (shape !== 'date') {
			options.hour = 'numeric';
			options.minute = '2-digit';
		}
		formatter = new Intl.DateTimeFormat(locale, options);
		formatters.set(key, formatter);
	}
	return formatter;
}

const two = (n: number) => String(n).padStart(2, '0');

/**
 * Writes a moment as text in the runtime's local time zone. A string goes
 * through `new Date(string)`. An invalid date throws `RangeError('Invalid
 * time value')`, as `Intl.DateTimeFormat` does.
 *
 * The short shapes (`datetime`, `date`) show the year only when the value's
 * local year differs from `now`'s; `full` always shows it and `time` never
 * shows a date. The exception is `iso`, which shows the year in every shape
 * that has a date.
 */
export function formatDateTime(value: Date | number | string, options: DateTimeFormatOptions = {}): string {
	const { preference = 'system', shape = 'datetime', now = Date.now(), locale } = options;
	const date = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(date.getTime())) throw new RangeError('Invalid time value');

	const year = shape === 'full' || (shape !== 'time' && date.getFullYear() !== new Date(now).getFullYear());

	if (preference === 'system') return systemFormatter(locale, shape, year).format(date);

	const clock = `${two(date.getHours())}:${two(date.getMinutes())}`;
	if (shape === 'time') return clock;

	const y = String(date.getFullYear()).padStart(4, '0');
	const month = date.getMonth();
	const day = date.getDate();
	let text: string;
	let separator: string;
	if (preference === 'day-first') {
		text = `${day} ${MONTHS[month]}${year ? ' ' + y : ''}`;
		separator = ', ';
	} else if (preference === 'numeric') {
		text = `${two(day)}.${two(month + 1)}.${year ? y : ''}`;
		separator = ' ';
	} else {
		text = `${y}-${two(month + 1)}-${two(day)}`;
		separator = ' ';
	}
	return shape === 'date' ? text : text + separator + clock;
}
