/**
 * Keeps one overlay of a kind open at a time on the page. Bits UI keeps that
 * rule per provider only, and each overlay outside a group has its own, so
 * the rule spans them here. A component calls `oneOpen()` once in its module
 * script and the function it returns once per instance, while that
 * initialises: opening one instance closes the one that was open, for example
 * one a resting pointer opened when keyboard focus opens the next.
 */
export function oneOpen() {
	let closeOpen: (() => void) | null = null;
	return (isOpen: () => boolean, close: () => void) => {
		$effect(() => {
			if (!isOpen()) return;
			if (closeOpen !== close) closeOpen?.();
			closeOpen = close;
			return () => {
				if (closeOpen === close) closeOpen = null;
			};
		});
	};
}
