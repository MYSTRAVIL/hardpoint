import { duration, pageShift, reduced } from './transitions.js';

/**
 * How a part that is already in place comes on screen (motion rule 1).
 * - `forward`: one level deeper (a detail over its list on a phone): a fade
 *   with a 16px move in from the end side, over `--dur-page`.
 * - `back`: back up a level (the list after its detail): a fade with a 16px
 *   move in from the start side, at the exit pace, `--dur-page-exit`.
 * - `fade`: a page or a pane's content changing in place at the same level
 *   (another item in a detail pane side by side, another view), over
 *   `--dur-page`.
 * - `expand`: a part opening below its control: its height snaps and its
 *   content fades in over `--dur-expand`, as Disclosure does.
 * - `arrive`: a message, a card or a row that just came in, at the place it
 *   takes: it fades in over `--dur-arrive` and moves nothing, so a reader
 *   loses no place.
 */
export type Entrance = 'forward' | 'back' | 'fade' | 'expand' | 'arrive';

const entrances: Record<Entrance, { token: string; shift: number }> = {
	forward: { token: '--dur-page', shift: pageShift },
	back: { token: '--dur-page-exit', shift: -pageShift },
	fade: { token: '--dur-page', shift: 0 },
	expand: { token: '--dur-expand', shift: 0 },
	arrive: { token: '--dur-arrive', shift: 0 }
};

/** The id of every animation `enter` starts, so a new one replaces the last. */
const entranceId = 'hp-entrance';

/**
 * Plays `entrance` on `node`, which is already in place and showing: it
 * starts from the entrance's first frame and settles on the node's own
 * style, on `--settle`. Call it after the change is in the DOM and before
 * the next frame, so the first frame already shows it. A second call
 * replaces a running one. Reduced motion keeps the fade and drops the move.
 * Nothing runs on a node that is not showing or where the token is 0ms.
 * Returns the animation, or undefined when the change cuts.
 *
 * A change made by a key that repeats (stepping through items with arrow
 * keys) should cut: do not call it then.
 */
export function enter(node: Element, entrance: Entrance): Animation | undefined {
	if (node.getClientRects().length === 0) return undefined;
	const { token, shift } = entrances[entrance];
	return play(node, token, reduced() ? 0 : shift, entranceId);
}

/**
 * Fades `node` in over the duration token `token` on `--settle`, with a
 * `shift` px move along x when it is not 0. Both tokens are read from the
 * node now, so a retuned token applies. Settles on the node's own opacity
 * and transform. At 0ms, or without Web Animations, it does nothing and the
 * node shows at once. An `id` cancels a running animation with that id
 * first. Returns the animation, or undefined.
 */
export function play(node: Element, token: string, shift = 0, id?: string): Animation | undefined {
	if (typeof node.animate !== 'function') return undefined;
	const ms = duration(node, token);
	if (ms <= 0) return undefined;
	if (id) for (const running of node.getAnimations()) if (running.id === id) running.cancel();
	const style = getComputedStyle(node);
	const from: Keyframe = { opacity: 0 };
	const to: Keyframe = { opacity: style.opacity };
	if (shift !== 0) {
		from.transform = `translateX(${shift}px)`;
		to.transform = style.transform;
	}
	const settle = style.getPropertyValue('--settle').trim();
	const animation = node.animate([from, to], {
		duration: ms,
		easing: CSS.supports('transition-timing-function', settle) ? settle : 'ease-out',
		fill: 'backwards'
	});
	if (id) animation.id = id;
	return animation;
}
