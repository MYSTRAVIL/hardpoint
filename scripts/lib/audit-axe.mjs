// axe-core pass of the default audit (scripts/audit.mjs): names, roles, states and structure, on the page
// and on every layer the layer pass opens. A button without a name fails here (button-name).
// Serious and critical violations fail. axe's moderate and minor rules are left out: on these pages they are
// landmark advice (landmark-unique, landmark-one-main), which a docs page that shows one part several times
// breaks on purpose, and WCAG asks for none of it.
// One serious rule has an exception: scrollable-region-focusable inside a listbox. The keys move a list's
// highlight from its trigger or search field, and the list scrolls along, so its scroller needs no focus.
// axe knows that of a combobox's popup, but not of the viewport Bits UI scrolls inside it.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const source = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

/**
 * Returns { checked, findings }: `checked` is the number of rules that found something to test. With
 * `layer: true` only the elements marked [data-audit-layer] are tested.
 */
export async function auditAxe(page, { layer = false } = {}) {
  // evaluate() is outside the page's Content-Security-Policy, so a full URL works too. A reload drops it.
  if (!(await page.evaluate(() => 'axe' in window))) await page.evaluate(source);
  return page.evaluate(runAxe, layer);
}

// In-page, serialised by Playwright: self-contained.
async function runAxe(layer) {
  const { sel, label } = window.__hpAudit;
  const { violations, passes } = await window.axe.run(layer ? document.querySelectorAll('[data-audit-layer]') : document, {
    // The audit measures contrast itself: in both themes, and with disabled text and covered text told apart.
    rules: { 'color-contrast': { enabled: false } },
    resultTypes: ['violations'],
    elementRef: true,
    // No rule left on reads the style sheets, and a frame is another page.
    preload: false,
    iframes: false,
  });
  return {
    checked: violations.length + passes.length,
    findings: violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .flatMap((v) =>
        v.nodes
          .filter(({ element }) => !(v.id === 'scrollable-region-focusable' && element.closest('[role="listbox"]')))
          .map(({ element }) => ({
            check: 'axe', status: 'fail', selector: sel(element), text: label(element), message: `${v.id} (${v.impact}): ${v.help}`, rule: v.id,
          })),
      ),
  };
}
