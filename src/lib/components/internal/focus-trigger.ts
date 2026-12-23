/**
 * A press handler for an overlay's trigger: the trigger takes focus before
 * the overlay opens. Safari's engine does not focus a button that is pressed,
 * so the overlay would have nothing to give focus back to when it closes. Bits
 * UI returns focus to what had it at the opening; with this that is the
 * trigger in every browser. A button is no text field, so no on-screen
 * keyboard comes up.
 */
export function focusTrigger(e: MouseEvent) {
	const trigger = e.currentTarget;
	if (trigger instanceof HTMLElement && trigger !== document.activeElement) trigger.focus({ preventScroll: true });
}
