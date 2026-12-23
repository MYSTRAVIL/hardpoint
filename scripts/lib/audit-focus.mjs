// Focus pass of the default audit (scripts/audit.mjs), on the page and on every layer the layer pass opens.
// It focuses each control as the keyboard does (so :focus-visible matches) and fails when nothing visible
// marks it. What counts as a mark is focusMark in scripts/lib/page-helpers.mjs: an outline, shadow, border or
// background, on the control, on its ::before or ::after (Table's row link draws on ::after), or on one of
// the three elements around it (a wrapper that draws focus for its field).
// Not a control, so not checked, because the code says focus only passes through it:
//   - an element with tabindex="-1" and no control's role: <main>, ListDetail's panes, LoadRegion, a title
//     a script focuses, and the menu element, which takes focus when a pointer opens it while its rows show
//     where focus is (Menu.svelte). The menu's rows are checked;
//   - an option of a Select, Combobox or MultiSelect list: focus stays on the trigger or the search field and
//     the keys move a highlight. That highlight is checked instead: the row an arrow key moves to must be
//     marked the same way.

/**
 * Returns { checked, findings }: `checked` counts the controls and highlighted rows it looked at. With
 * `layer: true` only the elements marked [data-audit-layer] are checked, and `trigger` is the selector of
 * what opened them. Focus and the page's scroll position are put back.
 */
export async function auditFocus(page, { layer = false, trigger = null } = {}) {
  // A key press turns on the contour of an open menu's rows, which a pointer leaves off (--menu-contour).
  // Shift alone does nothing else.
  await page.keyboard.press('Shift');
  const result = await page.evaluate(focusControls, layer);
  if (!trigger || !(await page.evaluate(startRows, trigger))) return result;
  // Down twice and up once moves the highlight in the last step wherever it starts: on no row, on the
  // first, or on the last of a list that does not loop.
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.evaluate(rememberRows);
  await page.keyboard.press('ArrowUp');
  const rows = await page.evaluate(checkRow);
  result.checked += rows.checked;
  result.findings.push(...rows.findings);
  return result;
}

// ---------- in-page, serialised by Playwright: each function is self-contained ----------

async function focusControls(layer) {
  const { sel, label, controls, visible, inert, look, focusMark } = window.__hpAudit;
  const roots = layer ? [...document.querySelectorAll('[data-audit-layer]')] : [document.body];
  const own = controls + ',[role^="menuitem"]';
  const list = [...document.querySelectorAll(own + ',[tabindex]')].filter(
    (el) =>
      roots.some((r) => r.contains(el)) &&
      !inert(el) &&
      (el.tabIndex >= 0 || (el.matches(own) && el.getAttribute('aria-disabled') !== 'true')),
  );
  const result = { checked: 0, findings: [] };
  if (!list.length) return result;

  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const add = (status, el, message) => result.findings.push({ check: 'focus', status, selector: sel(el), text: label(el), message });
  // Colours are read right after the focus moves, so none may fade.
  const still = new CSSStyleSheet();
  still.replaceSync('*, *::before, *::after { transition: none !important; }');
  document.adoptedStyleSheets.push(still);
  const start = document.activeElement;
  const [x, y] = [window.scrollX, window.scrollY];

  for (const el of list) {
    if (!el.isConnected) continue;
    // Off the control before, so a wrapper that shows :focus-within starts unmarked.
    const had = document.activeElement === el;
    document.activeElement?.blur();
    if (had) await frame(); // a menu's row drops its highlight after the event
    const around = [el];
    for (let p = el.parentElement; p && p !== document.body && around.length < 4; p = p.parentElement) around.push(p);
    const before = around.map(look);
    el.focus({ focusVisible: true });
    if (document.activeElement !== el) continue; // disabled or hidden: the keyboard cannot reach it either
    if (!el.matches(':focus-visible')) {
      add('unchecked', el, 'focus() did not make :focus-visible match');
      continue;
    }
    result.checked++;
    // A control nobody can see (visually hidden, or transparent over a drawn one) cannot carry the mark.
    const drawn = visible(el) && el.checkVisibility({ opacityProperty: true });
    const marks = () => around.map((node, i) => (i > 0 || drawn ? focusMark(node, before[i]) : { marked: false, why: 'the control itself is not visible' }));
    let seen = marks();
    if (!seen.some((m) => m.marked)) {
      await frame(); // a mark the component draws from state arrives after the event
      if (document.activeElement !== el) continue;
      seen = marks();
    }
    if (!seen.some((m) => m.marked)) add('fail', el, `nothing visible marks it when focused (${seen.find((m) => m.why)?.why ?? 'no outline, shadow, border or background changes'})`);
  }

  if (start && start !== document.body && start.isConnected) start.focus({ preventScroll: true });
  else document.activeElement?.blur();
  window.scrollTo(x, y);
  document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== still);
  return result;
}

// Whether the layer holds a list with two rows to move between. Its keys go to the focused element, so when
// that is neither in the layer nor the trigger (a tap can leave focus on <body> or on another field, whose
// list the keys would open), the trigger takes it until checkRow. The check after closing reports that fault.
function startRows(trigger) {
  const { visible } = window.__hpAudit;
  const rows = [...document.querySelectorAll('[data-audit-layer] [role="listbox"] [role="option"]:not([aria-disabled="true"])')].filter(visible);
  if (rows.length < 2) return false;
  const start = document.activeElement;
  const astray = !start.matches(trigger) && !start.closest('[data-audit-layer]');
  window.__hpAudit.rows = { rows, start: astray ? start : null };
  if (astray) document.querySelector(trigger)?.focus({ preventScroll: true });
  return true;
}

// Before the last key: how each row is drawn while another one is highlighted.
async function rememberRows() {
  await new Promise((resolve) => requestAnimationFrame(resolve));
  const state = window.__hpAudit.rows;
  state.before = new Map(state.rows.filter((r) => !r.hasAttribute('data-highlighted')).map((r) => [r, window.__hpAudit.look(r)]));
}

// After it: the row the highlight moved to must be marked.
async function checkRow() {
  await new Promise((resolve) => requestAnimationFrame(resolve));
  const { sel, label, focusMark, rows: state } = window.__hpAudit;
  const list = state.rows[0].closest('[role="listbox"]');
  const row = [...state.before.keys()].find((r) => r.hasAttribute('data-highlighted'));
  if (state.start === document.body) document.activeElement?.blur();
  else state.start?.focus({ preventScroll: true });
  const add = (status, el, message) => ({ checked: status === 'fail' ? 1 : 0, findings: [{ check: 'focus', status, selector: sel(el), text: label(el), message }] });
  if (!row) return add('unchecked', list, 'the arrow keys moved no highlight in this list');
  const { marked, why } = focusMark(row, state.before.get(row));
  if (marked) return { checked: 1, findings: [] };
  return add('fail', row, `nothing visible marks the row the arrow keys are on (${why ?? 'no outline, shadow, border or background changes'})`);
}
