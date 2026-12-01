import type { SettingsLayoutItem } from '#lib/components/SettingsLayout.svelte';

/** The demo app's categories, in order. */
export const categories: SettingsLayoutItem[] = [
	{ value: 'account', label: 'Account' },
	{ value: 'devices', label: 'Devices' },
	{ value: 'projects', label: 'Projects' },
	{ value: 'defaults', label: 'Defaults' },
	{ value: 'messages', label: 'Messages' },
	{ value: 'notifications', label: 'Notifications' },
	{ value: 'appearance', label: 'Appearance' },
	{ value: 'about', label: 'About' }
];

const groupOf: Record<string, string> = {
	account: 'You',
	devices: 'You',
	projects: 'Work',
	defaults: 'Work',
	messages: 'Work',
	notifications: 'This app',
	appearance: 'This app',
	about: 'This app'
};

/** The same categories under three group headings. */
export const groupedCategories: SettingsLayoutItem[] = categories.map((item) => ({
	...item,
	group: groupOf[item.value]
}));

/**
 * The settings themselves. They live outside the pages, as an app's store
 * would, so a page that unmounts when another category opens loses nothing.
 * Every demo on the page shares them.
 */
export const prefs = $state({
	name: 'Mara Ilves',
	email: 'mara.ilves@example.com',
	pairingCode: '',
	pairingSent: '',
	openAtStart: 'last',
	showArchived: false,
	newItemsIn: 'todo',
	sortBy: 'changed',
	sendWithEnter: true,
	linkPreviews: true,
	textSize: 'medium',
	notifyHere: true,
	notifyAbout: ['mentions', 'replies', 'due'],
	quietHours: false,
	quietFrom: '22:00',
	quietTo: '07:00',
	density: 'comfortable',
	reduceMotion: false
});
