// In-page audit, run through page.evaluate by scripts/audit.mjs. Must stay one self-contained function:
// Playwright serialises it, so it cannot reference anything outside its own body. The helpers it shares with
// the focus pass are on window.__hpAudit (scripts/lib/page-helpers.mjs).
//
// Returns { findings, checked }. A finding is { check, status, selector, text, message, ...extra } with
// status 'fail' | 'unchecked' | 'exempt'. `checked` counts the elements each check examined.
// With `layer: true` the checks look only inside the elements marked [data-audit-layer] (an open overlay,
// marked by scripts/lib/audit-layers.mjs), so nothing on the page behind is checked twice. Overflow then
// means a part of the layer that reaches past the left or right edge of the viewport: a layer is usually
// fixed, so it cannot widen the page.
export function auditPage({ width, coarse, minTarget, minInputFont, layer = false }) {
  const findings = [];
  const checked = { targets: 0, inputs: 0, contrast: 0, boundaries: 0 };
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const roots = layer ? [...document.querySelectorAll('[data-audit-layer]')] : [document.body];
  const inScope = (el) => !layer || roots.some((r) => r.contains(el));

  const { sel, label, parse, over, ratio, hex, floor2, bgOf, tinyClip, visible, isDisabled, inert, controls: nativeSel } = window.__hpAudit;
  const add = (check, status, el, message, extra = {}) =>
    findings.push({ check, status, selector: el ? sel(el) : null, text: el ? label(el) : null, message, ...extra });

  // ---------- 2. overflow (first, before anything scrolls) ----------
  const de = document.documentElement;
  const outermost = (offenders) => {
    const inner = new Set();
    for (const el of offenders) for (let p = el.parentElement; p; p = p.parentElement) if (offenders.has(p)) inner.add(p);
    return [...offenders]
      .filter((el) => !inner.has(el))
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .sort((a, b) => Math.max(b.r.right - width, -b.r.left) - Math.max(a.r.right - width, -a.r.left))
      .slice(0, 6)
      .map(({ el, r }) => ({ selector: sel(el), right: Math.round(r.right), width: Math.round(r.width) }));
  };
  if (layer) {
    // Anything in the layer past either edge, unless an ancestor clips or scrolls it sideways.
    const offenders = new Set();
    for (const root of roots) {
      for (const el of [root, ...root.querySelectorAll('*')]) {
        const r = el.getBoundingClientRect();
        if (r.right <= width + 0.5 && r.left >= -0.5) continue;
        if (!visible(el)) continue;
        let clipped = false;
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
          if (/^(auto|scroll|hidden|clip)$/.test(getComputedStyle(p).overflowX)) {
            clipped = true;
            break;
          }
        }
        if (!clipped) offenders.add(el);
      }
    }
    if (offenders.size) {
      findings.push({
        check: 'overflow', status: 'fail', selector: null, text: null,
        message: `the layer reaches past the viewport (0 to ${width}px)`,
        offenders: outermost(offenders),
      });
    }
  } else if (de.scrollWidth > width || vw > width) {
    // Mobile emulation grows window.innerWidth to fit overflowing content, so compare with the configured width.
    const offenders = new Set();
    for (const el of document.body.querySelectorAll('*')) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.position === 'fixed') continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.right <= width + 0.5) continue;
      let clipped = false;
      for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
        const pc = getComputedStyle(p);
        if (pc.position === 'fixed' || /^(auto|scroll|hidden|clip)$/.test(pc.overflowX)) {
          clipped = true;
          break;
        }
      }
      if (!clipped) offenders.add(el);
    }
    findings.push({
      check: 'overflow', status: 'fail', selector: null, text: null,
      message: `scrollWidth ${de.scrollWidth} > viewport width ${width}`,
      offenders: outermost(offenders),
    });
  }

  // ---------- 4. inputs: font-size >= 16px ----------
  const textTypes = new Set(['text', 'search', 'email', 'url', 'tel', 'password', 'number', 'date', 'datetime-local', 'month', 'week', 'time']);
  for (const el of document.querySelectorAll('input, select, textarea')) {
    if (el.localName === 'input' && !textTypes.has(el.type)) continue;
    if (!inScope(el) || !visible(el)) continue;
    checked.inputs++;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < minInputFont) add('inputs', 'fail', el, `font-size ${floor2(fs)}px < ${minInputFont}px`, { value: fs });
  }

  // ---------- 5. text contrast ----------
  // Text in a layer paints over the page, so only media inside the layer can lie under it.
  const media = [...document.querySelectorAll('img, canvas, video')]
    .filter(inScope)
    .map((m) => ({ m, r: m.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0 && r.height > 0);
  const seen = new Set();
  const texts = roots.map((r) => document.createTreeWalker(r, NodeFilter.SHOW_TEXT));
  for (const tw of texts) for (let node = tw.nextNode(); node; node = tw.nextNode()) {
    const el = node.parentElement;
    if (!el || seen.has(el) || !/\S/.test(node.nodeValue)) continue;
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION|OPTGROUP|TITLE)$/.test(el.tagName)) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const tr = range.getBoundingClientRect();
    if (tr.width < 2 || tr.height < 2) continue;
    if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ visibilityProperty: true, checkVisibilityCSS: true, contentVisibilityAuto: true })) continue;
    if (tinyClip(el)) continue;
    seen.add(el);
    if (isDisabled(el)) continue;
    const cs = getComputedStyle(el);
    let opacity = 1;
    for (let n = el; n; n = n.parentElement) opacity *= parseFloat(getComputedStyle(n).opacity);
    if (opacity === 0) continue;
    checked.contrast++;
    const fgc = parse(cs.webkitTextFillColor || cs.color);
    fgc[3] *= opacity;
    const hit = media.find(({ m, r }) => !m.contains(el) && r.left < tr.right && r.right > tr.left && r.top < tr.bottom && r.bottom > tr.top);
    if (hit) {
      add('contrast', 'unchecked', el, `text overlaps ${hit.m.localName} ${sel(hit.m)}`);
      continue;
    }
    const bg = bgOf(el);
    if (bg.unchecked) {
      add('contrast', 'unchecked', el, bg.unchecked);
      continue;
    }
    const fg = over(fgc, bg.rgb);
    const fs = parseFloat(cs.fontSize);
    const weight = parseInt(cs.fontWeight, 10) || 400;
    const large = fs >= 24 || (fs >= 18.66 && weight >= 700);
    const min = large ? 3 : 4.5;
    const r = ratio(fg, bg.rgb);
    if (r < min) {
      add('contrast', 'fail', el, `${floor2(r)}:1 < ${min}:1${large ? ' (large text)' : ''}, ${hex(fg)} on ${hex(bg.rgb)}`,
        { value: floor2(r), min, fg: hex(fg), bg: hex(bg.rgb), fontSize: fs });
    }
  }

  // ---------- 6. control boundaries: border vs surroundings >= 3:1 ----------
  const noBorderTypes = new Set(['hidden', 'button', 'submit', 'reset', 'image', 'color']);
  for (const el of document.querySelectorAll('input, select, textarea, [role="checkbox"], [role="switch"], [role="combobox"]')) {
    if (el.localName === 'input' && noBorderTypes.has(el.type)) continue;
    if (!inScope(el) || !visible(el) || isDisabled(el)) continue;
    const cs = getComputedStyle(el);
    const sides = ['Top', 'Right', 'Bottom', 'Left']
      .map((s) => ({ w: parseFloat(cs['border' + s + 'Width']), st: cs['border' + s + 'Style'], c: parse(cs['border' + s + 'Color']) }))
      .filter((s) => s.w > 0 && s.st !== 'none' && s.st !== 'hidden' && s.c[3] > 0);
    if (!sides.length) continue;
    checked.boundaries++;
    const bg = bgOf(el.parentElement || el);
    if (bg.unchecked) {
      add('boundaries', 'unchecked', el, bg.unchecked);
      continue;
    }
    let best = 0;
    let bestColor = null;
    for (const s of sides) {
      const c = over(s.c, bg.rgb);
      const r = ratio(c, bg.rgb);
      if (r > best) {
        best = r;
        bestColor = c;
      }
    }
    if (best < 3) add('boundaries', 'fail', el, `${floor2(best)}:1 < 3:1, border ${hex(bestColor)} on ${hex(bg.rgb)}`, { value: floor2(best), min: 3, fg: hex(bestColor), bg: hex(bg.rgb) });
  }

  // ---------- 3. touch / pointer targets (last: it scrolls) ----------
  const targetSel = nativeSel + ',[tabindex]';
  const inlineInText = (el) => {
    if (el.localName !== 'a' || getComputedStyle(el).display !== 'inline') return false;
    let p = el.parentElement;
    while (p && getComputedStyle(p).display.startsWith('inline')) p = p.parentElement;
    if (!p) return false;
    const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    for (let t = w.nextNode(); t; t = w.nextNode()) {
      if (/\S/.test(t.nodeValue) && !t.parentElement.closest('a[href], button, [role="button"], [role="link"]')) return true;
    }
    return false;
  };
  const labelOf = (el) => (el.labels ? [...el.labels] : []);
  const x0 = window.scrollX;
  const y0 = window.scrollY;
  const focusedBefore = document.activeElement;
  for (const el of document.querySelectorAll(targetSel)) {
    // [tabindex="-1"] alone (e.g. <main>) is programmatic focus, not a control; a real control keeps its role either way.
    if (!el.matches(nativeSel) && parseInt(el.getAttribute('tabindex'), 10) < 0) continue;
    if (!inScope(el) || isDisabled(el) || inert(el) || !visible(el)) continue;
    const exempt = el.getAttribute('data-audit-exempt');
    if (exempt) {
      add('targets', 'exempt', el, `exempt: ${exempt}`);
      continue;
    }
    if (inlineInText(el)) {
      add('targets', 'exempt', el, 'exempt: inline link in running text');
      continue;
    }
    checked.targets++;
    el.scrollIntoView({ block: 'center', inline: 'center' });
    let r = el.getBoundingClientRect();
    const offscreen = () => r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw;
    let focused = false;
    if (offscreen()) {
      // Fixed elements that only appear on focus (skip links): measure them focused.
      el.focus({ preventScroll: true });
      focused = true;
      r = el.getBoundingClientRect();
      if (offscreen()) {
        add('targets', 'exempt', el, 'exempt: off-screen and not revealed by focus');
        continue;
      }
    }
    const w = Math.max(r.width, minTarget);
    const h = Math.max(r.height, minTarget);
    const cxm = r.left + r.width / 2;
    const cym = r.top + r.height / 2;
    const clamp = (v, max) => Math.max(0, Math.min(max - 1, v));
    const labels = labelOf(el);
    let miss = 0;
    let blocker = null;
    for (const dy of [-1, 0, 1]) {
      for (const dx of [-1, 0, 1]) {
        // Inset 1.5px: stacked rows that share a 1px border legitimately overlap by a pixel.
        const px = clamp(cxm + dx * (w / 2 - 1.5), vw);
        const py = clamp(cym + dy * (h / 2 - 1.5), vh);
        const hitEl = document.elementFromPoint(px, py);
        const ok = hitEl && (hitEl === el || el.contains(hitEl) || labels.some((l) => l.contains(hitEl)));
        if (!ok) {
          miss++;
          if (!blocker) blocker = hitEl ? sel(hitEl) : 'nothing (outside viewport)';
        }
      }
    }
    if (miss) {
      add('targets', 'fail', el,
        `${Math.round(r.width * 10) / 10}x${Math.round(r.height * 10) / 10}px; ${miss}/9 points of the ${minTarget}x${minTarget} area miss it (first hit: ${blocker})`,
        { value: { width: Math.round(r.width * 10) / 10, height: Math.round(r.height * 10) / 10 }, min: minTarget });
    }
    if (focused && document.activeElement === el && focusedBefore !== el) el.blur();
  }
  window.scrollTo(x0, y0);

  return { findings, checked, coarse, innerWidth: vw, innerHeight: vh };
}
