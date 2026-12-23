// Drawn landscapes for the hover preview's docs, each a little different, so a
// row's preview is recognisably the row's own picture.
export function drawing(n: number): string {
	const x = 300 + ((n * 430) % 1000);
	const peak = 380 + ((n * 170) % 260);
	const svg =
		'<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><rect width="1280" height="720" fill="dimgray"/>' +
		`<circle cx="${1280 - x}" cy="${140 + n * 20}" r="${70 + n * 12}" fill="silver"/>` +
		`<path d="M0 720 ${x} ${peak} ${x + 260} 640 ${x + 420} ${peak + 60} 1280 720Z" fill="gainsboro"/></svg>`;
	return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
