/** What a Tab press can reach. */
const TABBABLE =
	'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex^="-"])';

/**
 * Makes the scrolling body of a dialog, sheet or popover a tab stop while it
 * scrolls and holds nothing a keyboard can reach, such as a long text. Without
 * it the end of that text is out of reach by keys in browsers that do not
 * focus a scroller themselves (Safari).
 */
export function scrollFocus(node: HTMLElement): () => void {
	const sync = () => {
		if (node.scrollHeight > node.clientHeight + 1 && !node.querySelector(TABBABLE)) node.tabIndex = 0;
		else if (node !== document.activeElement) node.removeAttribute('tabindex');
	};
	const sizes = new ResizeObserver(sync);
	const watch = () => {
		sizes.disconnect();
		sizes.observe(node);
		for (const child of node.children) sizes.observe(child);
	};
	const content = new MutationObserver(() => {
		watch();
		sync();
	});
	content.observe(node, { childList: true, subtree: true });
	watch();
	sync();
	return () => {
		sizes.disconnect();
		content.disconnect();
	};
}
