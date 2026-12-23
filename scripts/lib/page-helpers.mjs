// In-page helpers shared by the page checks (scripts/lib/audit-page.mjs), the axe pass and the focus pass.
// scripts/audit.mjs adds this function as an init script, so every load and reload has window.__hpAudit
// before the page runs. Must stay one self-contained function: Playwright serialises it.
export function installPageHelpers() {
  const esc = (s) => (window.CSS && CSS.escape ? CSS.escape(s) : s);
  const sel = (el) => {
    const parts = [];
    for (let n = el; n && n.nodeType === 1 && n !== document.documentElement && parts.length < 4; n = n.parentElement) {
      let s = n.localName;
      if (n.id) {
        parts.unshift(s + '#' + esc(n.id));
        break;
      }
      s += [...n.classList].slice(0, 2).map((c) => '.' + esc(c)).join('');
      const p = n.parentElement;
      if (p) {
        const same = [...p.children].filter((c) => c.localName === n.localName);
        if (same.length > 1) s += `:nth-of-type(${same.indexOf(n) + 1})`;
      }
      parts.unshift(s);
    }
    return parts.join(' > ');
  };
  const label = (el) => {
    const t = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || el.getAttribute('name') || el.getAttribute('value') || '')
      .replace(/\s+/g, ' ').trim();
    return t.length > 40 ? t.slice(0, 39) + '…' : t;
  };
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  // Any computed colour -> [r, g, b, a] (0-255, 0-1). Plain rgb()/color(srgb) parsed directly, the rest via canvas.
  const parse = (s) => {
    let m = s.match(/^rgba?\((.+)\)$/);
    if (m) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean);
      const a = p.length > 3 ? (p[3].endsWith('%') ? parseFloat(p[3]) / 100 : parseFloat(p[3])) : 1;
      return [parseFloat(p[0]), parseFloat(p[1]), parseFloat(p[2]), a];
    }
    m = s.match(/^color\(srgb\s+(.+)\)$/);
    if (m) {
      const p = m[1].split(/[\s/]+/).filter(Boolean);
      const a = p.length > 3 ? (p[3].endsWith('%') ? parseFloat(p[3]) / 100 : parseFloat(p[3])) : 1;
      return [parseFloat(p[0]) * 255, parseFloat(p[1]) * 255, parseFloat(p[2]) * 255, a];
    }
    cx.clearRect(0, 0, 1, 1);
    cx.fillStyle = '#000';
    cx.fillStyle = s;
    cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const over = (top, bottom) => {
    const a = top[3];
    return [top[0] * a + bottom[0] * (1 - a), top[1] * a + bottom[1] * (1 - a), top[2] * a + bottom[2] * (1 - a)];
  };
  const lum = (c) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const ratio = (a, b) => {
    const la = lum(a);
    const lb = lum(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  };
  const hex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const floor2 = (n) => Math.floor(n * 100) / 100;

  // Effective background behind `node`: nearest-first layers composited down to the first opaque colour.
  // A background-image reached before an opaque colour makes it unverifiable, unless it is a
  // small non-repeating icon (a select chevron, a status mark): those sit in reserved padding,
  // not under the text, so the background colour still decides contrast.
  const iconOnly = (cs) =>
    !cs.backgroundImage.includes('gradient') &&
    cs.backgroundRepeat === 'no-repeat' &&
    cs.backgroundSize.split(/[\s,]+/).every((v) => /^\d+(\.\d+)?px$/.test(v) && parseFloat(v) <= 32);
  const bgOf = (node) => {
    const layers = [];
    for (let n = node; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage !== 'none' && !iconOnly(cs)) return { unchecked: `background-image on ${sel(n)}` };
      const c = parse(cs.backgroundColor);
      if (c[3] >= 1) {
        let acc = c.slice(0, 3);
        for (let i = layers.length - 1; i >= 0; i--) acc = over(layers[i], acc);
        return { rgb: acc };
      }
      if (c[3] > 0) layers.push(c);
    }
    let acc = [255, 255, 255]; // browser canvas default
    for (let i = layers.length - 1; i >= 0; i--) acc = over(layers[i], acc);
    return { rgb: acc };
  };

  const tinyClip = (el) => {
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
        const r = n.getBoundingClientRect();
        if (r.width <= 1 || r.height <= 1) return true; // sr-only pattern
      }
    }
    return false;
  };
  const visible = (el) => {
    if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ visibilityProperty: true, checkVisibilityCSS: true, contentVisibilityAuto: true })) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    return !tinyClip(el);
  };
  const isDisabled = (el) => !!el.closest(':disabled, [aria-disabled="true"], [data-disabled]');
  const inert = (el) => !!el.closest('[inert], [aria-hidden="true"]');

  // What a user operates, natively or by role. A [tabindex] beside these counts from 0 up only: -1 on
  // anything else is a place a script moves focus to.
  const controls = [
    'a[href]', 'button', 'input:not([type="hidden"])', 'select', 'textarea', 'summary',
    '[role="button"]', '[role="link"]', '[role="tab"]', '[role="checkbox"]', '[role="switch"]',
    '[role="radio"]', '[role="option"]', '[role="menuitem"]',
  ].join(',');

  // ---------- focus marks ----------
  // How a node and its pseudo-elements are drawn, as far as a focus mark can change it.
  const look = (node) =>
    [null, '::before', '::after'].map((part) => {
      const cs = getComputedStyle(node, part);
      if (part && (cs.content === 'none' || cs.content === 'normal')) return null; // not rendered
      return {
        outline: { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), offset: parseFloat(cs.outlineOffset), color: cs.outlineColor },
        shadow: cs.boxShadow,
        background: cs.backgroundColor,
        borders: ['Top', 'Right', 'Bottom', 'Left'].map((s) => ({
          drawn: parseFloat(cs[`border${s}Width`]) > 0 && !/^(none|hidden)$/.test(cs[`border${s}Style`]),
          color: cs[`border${s}Color`],
        })),
      };
    });
  // The ancestor that cuts off all four sides of the outline around `node`, or null.
  const cutOff = (node, offset) => {
    const r = node.getBoundingClientRect();
    const out = { left: false, right: false, top: false, bottom: false };
    for (let n = node; getComputedStyle(n).position !== 'fixed'; n = n.parentElement) {
      const p = n.parentElement;
      if (!p || p === document.body) return null;
      const cs = getComputedStyle(p);
      const c = p.getBoundingClientRect();
      if (cs.overflowX !== 'visible') {
        out.left ||= r.left - offset <= c.left + p.clientLeft;
        out.right ||= r.right + offset >= c.left + p.clientLeft + p.clientWidth;
      }
      if (cs.overflowY !== 'visible') {
        out.top ||= r.top - offset <= c.top + p.clientTop;
        out.bottom ||= r.bottom + offset >= c.top + p.clientTop + p.clientHeight;
      }
      if (out.left && out.right && out.top && out.bottom) return p;
    }
    return null;
  };
  // Whether something visible marks `node` as focused: `before` is look(node) without focus, compared with
  // how it is drawn now. An outline or a shadow it gained must reach 3:1 against what lies behind it, a
  // border or a background that changed 3:1 against what it was (WCAG 1.4.11), so a mark in the canvas
  // colour, or a tint as faint as hover's, is no mark. Returns { marked, why }, `why` for the report.
  const focusMark = (node, before) => {
    const after = look(node);
    const inside = bgOf(node);
    const outside = bgOf(node.parentElement || node);
    let why = null;
    const reaches = (what, r) => {
      if (r < 3) why ??= `${what} reaches ${floor2(r)}:1, not 3:1`;
      return r >= 3;
    };
    // A picture behind it leaves the ratio unknown; the mark is there, so it counts.
    const shows = (what, color, bg) => {
      const c = parse(color);
      return c[3] > 0 && (!!bg.unchecked || reaches(what, ratio(over(c, bg.rgb), bg.rgb)));
    };
    const differs = (what, was, now) => {
      const bg = outside.rgb ?? [0, 0, 0];
      return was !== now && reaches(what, ratio(over(parse(now), bg), over(parse(was), bg)));
    };
    const marked = after.some((a, i) => {
      if (!a) return false;
      const b = before[i];
      const o = a.outline;
      if (o.style !== 'none' && o.width > 0 && JSON.stringify(o) !== JSON.stringify(b?.outline)) {
        const clip = i === 0 && o.offset + o.width > 0 && cutOff(node, o.offset);
        if (clip) why ??= `${sel(clip)} clips its outline on every side`;
        // `auto` is the browser's own ring, which picks its colours itself.
        else if (o.style === 'auto' || shows('its outline', o.color, i > 0 || o.offset < 0 ? inside : outside)) return true;
      }
      const had = (b?.shadow ?? 'none').split(/,(?![^(]*\))/).map((s) => s.trim());
      for (const s of a.shadow === 'none' ? [] : a.shadow.split(/,(?![^(]*\))/).map((x) => x.trim())) {
        const [color] = s.match(/^[a-z]+\([^)]*\)/) ?? [];
        if (had.includes(s) || !color || !/[1-9]/.test(s.slice(color.length))) continue;
        if (shows('its shadow', color, s.endsWith('inset') ? inside : outside)) return true;
      }
      if (!b) return false;
      if (differs('its background', b.background, a.background)) return true;
      return a.borders.some((s, k) => s.drawn && (b.borders[k].drawn ? differs('its border', b.borders[k].color, s.color) : shows('its border', s.color, outside)));
    });
    return { marked, why };
  };

  window.__hpAudit = { sel, label, parse, over, ratio, hex, floor2, bgOf, tinyClip, visible, isDisabled, inert, controls, look, focusMark };
}
