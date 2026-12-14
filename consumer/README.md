# Consumer test

A Vite + Svelte 5 app without SvelteKit. It installs the packed `@mystravil/hardpoint` tarball, mounts every component in states that render all their parts, serves the build with `vite preview` under a strict production policy, and drives it with Playwright (Chromium) at 1440x900 (mouse) and 390x844 (`hasTouch`, `isMobile`), in both themes. It records every `securitypolicyviolation` event (directive, blocked URI, sample, source, start of the target's `outerHTML`) and every console message about the policy.

The repo's own gates read the `.svelte` sources. This app sees what an npm user gets: the files in `dist/`, the shipped `.d.ts` types, and the dependencies the package declares.

Some drivers also assert behaviour that only the shipped package can prove: a closed Menu, Popover, Select, Combobox, Tooltip, Dialog, ImageViewer or AppShell drawer adds nothing to `<body>`, its trigger keeps its ARIA while closed, and its first open plays the entrance and points the trigger at the open part (`menus`, `popovers`, `selects`, `tooltips`, `dialogs`, `viewer`, `shell`; Select's typeahead on the closed trigger and typing in a closed Combobox work before the first open; a Dialog or ImageViewer mounted with `open` set opens), Dialog's `initialFocus` places focus and an app's `onOpenAutoFocus` that calls `preventDefault()` overrides it (`dialogs`), a search TextField hides the browser's cancel button and its own clear button works by pointer and keys (`search`), Button renders the right element with the right link semantics and the danger tone reaches the element and its ink (`buttons`), an `error` on Select, NativeSelect, Checkbox and Switch sets `aria-invalid`, leads `aria-describedby` and reddens the boundary, while NativeSelect's `ref` is its `<select>` (`forms`), and `src/typed-api.ts` makes svelte-check prove that the shipped types require an accessible name on Progress, Meter and icon Buttons and refuse a tone on a primary Button, a MenuItem with `href` is an `<a>` that keeps the menuitem role, Enter, Space and a press follow it and close the menu, a disabled one is no link, and on a phone the tap that opens the sheet never follows a link under it (`menulinks`), a Slider's thumb and range sit where Bits UI puts them through the CSSOM, the keys, a press and a drag set the value and commit once, and a disabled one ignores all three (`slider`), TabNav marks the current link with `aria-current="page"`, scrolls it into view and follows `current` (`tabnav`), and a number, date, time or date and time TextField keeps its value a string, never resets what is typed, takes the picker icon in `--muted` through a mask and hides the spin buttons (`typedfields`). A failed assertion is a failed step.

The drivers added on 2026-11-18 assert more of the same: a MultiSelect's closed fields add nothing to `<body>`, its listbox is multiselectable with each count in the option's name, keys and taps toggle, the search box keeps the keys while typing, Escape returns focus, Clear empties it, and `name` and `required` work in a form (`multiselect`). A Slider with `labelBeside` puts its label, track and value on one row at least one control high, centred with a beside-label TextField, and one with `labelHidden` keeps its name with no visible label; in both the track keeps its length while the value changes (`slider`). A Chip with `onclick` is a `button` with its value as written, a full target that a press and Enter both run, beside a remove button that does not overlap it, and focus after a removal lands on the next chip's remove button (`chips`).

The drivers added with 0.6.2 assert topic-map's migration findings. A destination without an icon wraps to two lines at spaces in the bottom bar and the rail, a single long word ends in an ellipsis until the app sets `--rail-width`, and then the rail and main follow the token (`shell`, variants `long-rail` and `wide-rail`). A secondary or tertiary Button with `aria-current` takes the selected tint and the bottom edge, also when it is a Menu trigger and while hovered, and a primary Button or `aria-current="false"` does not (`buttons`). The search clear fires `input` and then `change` by pointer and by keys (`search`). A Stat with `children` holds a Status inside the value's `dd`, at the value's font size, with no tick markup (`status`). A TextField with a `list` shows no `--muted` block where Chromium draws its datalist arrow (`typedfields`). An `aria-describedby` passed to a Slider reaches the thumb after its hint, and the track area carries none (`slider`). `src/typed-api.ts` fails when a Stat has both `value` and `children`, or neither.

`datetime` proves the formatter resolves from the packed `dist/`: `formatDateTime` prints exact strings for a fixed local date and a fixed `now` (the fixed preferences, the year rule, and `system` with a given locale), an invalid date throws `RangeError`, and `dateTimePreferences` feeds a NativeSelect and a RadioGroup through the shipped types.

`table` drives Table's opt-in parts. A sortable header reports through `bind:sort` and carries `aria-sort` while the scene reorders the rows. A `wide` table overflows a named group (a group, never a region, so a Section of the same name is the only landmark) that takes focus; arrow keys and a swipe scroll it, its first column stays in place, its edge attributes follow, and a press beside the first cell follows the row link. A row's detail fades in, closes in the same frame and leaves the row link alone. A column description opens from its "About …" button. On the phone the stacked list sorts with its select and lists its field descriptions behind one button. `src/typed-api.ts` also makes svelte-check prove that a `TableSort` key must be a field of the row and its direction one of `aria-sort`'s words.

The drivers added on 2026-11-18 (second batch): a `muted` row's text and its Chip compute the `--muted` colour while a plain row's Chip keeps `--text`, and `--accent` and `--focus` are unchanged in it; a `markLive` mark pulses its opacity from 1 to 0.4 over `--dur-pulse`, holds at 1 inside `<Motion paused>` and under reduced motion, and starts again on resume (`table`). A `section` with `role="none"` or `role="presentation"` has no `aria-labelledby` and is not a region in the accessibility snapshot, its heading stays, and a wide Table inside a Section of the same name shows once as a region and once as a group (`section`). A `NativeSelect` with `labelHidden` keeps its label as its name, hidden with `.hp-visually-hidden`, with the well in the first column even with `labelBeside` (`selects`); `src/typed-api.ts` checks `labelHidden`, `markLive` and the types around them.

`settings` drives SettingsLayout by its own width: in a 360px frame the list shows alone with a ▸ on every row and no current row, a row opens its page with focus on the page's heading, and Back returns to the list with focus on that row; in a 720px frame the first page shows beside the list with `aria-current` on its row, and a chosen row keeps focus while the page swaps. A `fullscreen` Dialog opened at a category shows that page with focus in its field through `initialFocus`, and from 600px its class's `--dialog-width` makes it wider than 560px with the list beside the page.

The attention steps (`buttons`, 0.8.0): `attention` sets `data-attention` and one CSS animation over `--dur-pulse` on enabled buttons only (a disabled button or link and a plain button have none, and a disabled one looks like any disabled button). The scene times each variant's cycle on animation frames: each look holds about 960 ms, the colours cross-fade in about 240 ms, the label stays above 12:1 on a hold and is under 3:1 for under 150 ms of a fade, and `c.info` lists the measured holds and fades. `<Motion paused>` and reduced motion stop it with no animation on the element and rest it on the inverse look (a secondary and a tertiary button a titanium block with a black label, a primary button black with a titanium label and edge), and resuming starts it again. With a mouse, hover and press show a plain button's look and tint, keyboard focus holds the inverse look with its contour, and leaving resumes the cycle. `src/typed-api.ts` makes svelte-check prove that a danger Button takes no `attention`.

`pending` (0.9.0) drives the pending parts from the packed package. `skeletonDelayMs` and `skeletonHoldMs` read 300 and 400, and `reloading()` keeps a ready value as stale and turns an error into pending. `delayed()` never turns on for a 100 ms wait, and for a 350 ms wait turns on near 300 ms and stays at least 390 ms. A LoadRegion carries `data-holding` 400 ms into a 350 ms load and mounts its content no sooner than 650 ms. A pending Table shows visible skeleton rows and `aria-busy`, never its `empty` snippet, which appears once `pending` ends. A pending Select reads `Loading`, never its placeholder, keeps focus and opens no list on a press or ArrowDown. A pending NativeSelect reads `Loading`, and once pending ends it shows the app's value unchanged. A pending Combobox that keeps its items still hides its chosen label. A Stat's first value after `pending` lands without `data-ticking`. A Menu with `anchor` adds nothing to `<body>` while closed. ArrowDown on the anchor opens it on the first item and ArrowUp on the last. Escape and a chosen item return focus to the anchor, and Tab closes the menu and moves to the next control. A sort that sets `pending` keeps focus on the header button or, on the phone, the stacked sort select, recorded in the page through the whole wait. An app's own `aria-busy` passes through a Stat that is not pending, and a MultiSelect whose options reload while Clear has focus moves focus to its field. `src/typed-api.ts` proves that `Loadable` narrows on `state`, that a `delayed()` schedule returns its cancel function, that a pending Stat still needs exactly one of `value` and `children`, and that a Menu needs exactly one of `trigger` and `anchor`.

`menulast` (0.9.0, omp-remote's probe) mounts an anchored Menu whose anchor is the page's only tabbable control. Opened by ArrowDown, Tab and Shift+Tab each close the menu and return focus to the anchor, at both viewports.

`filterbar` (0.11.0, topic-map's Radar request) mounts three FilterBars: fields with `labelBeside="medium"` and a Checkbox; a search box, a select, a Slider with its label above, a Switch and a Button; and a ChipField with chips, a TextField with an error, a select and a Checkbox. In every row of each bar the controls' centres (a field's well, a Checkbox box, a Switch track, a Slider's track area, a Button) lie within 1px of each other, at both viewports, and at 1440px each bar is one row. Controls sit 24px apart, rows 12px apart, and the next block starts 24px under the bar. The `labelBeside` labels sit beside their wells at 1440px and above them at 390px. The chips and the error hang under their own well. `label` makes the bar a group of that name; without it the bar has no role. `section` also checks that a LoadRegion right before or after a Section sits 48px from it, loading or loaded, and `notice` that a Notice keeps 12px under it when something follows it, and no margin as the last child.

The policy (`vite.config.js`, `preview.headers`) is omp-remote's production policy:

```
default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self';
img-src 'self' data: blob:; connect-src 'self' ws: wss:; object-src 'none';
base-uri 'none'; form-action 'self'; frame-ancestors 'none'
```

## Run it

From the repo root:

```
npm run consumer
```

`scripts/consumer.mjs` packs the package into this folder, runs `npm ci` here, then does two rounds: one with the locked Svelte and one at the Svelte peer floor (the lowest version in the package's `peerDependencies`). Each round installs the tarball without saving it, runs `svelte-check` against the shipped types (TypeScript 6, `skipLibCheck: true`), builds with Vite and runs `run.mjs`. The release workflow runs the same command and publishes the tarball it tested.

To iterate on scenes after one full run, work in this folder:

```
node node_modules/vite/bin/vite.js build
node run.mjs                  all scenes, both viewports, both themes
node run.mjs dialogs menus    only these scenes
node run.mjs _control         negative control: must report violations
```

`run.mjs` starts `vite preview` on port 4180, or on `CONSUMER_PORT` when it is set, unless something already answers there. Two checkouts that run the test at the same time need different ports, or one tests the other's build. Pick a port that `fetch` and browsers allow: the Fetch standard blocks some, such as 4190, and then the run stops with "vite preview did not start".

- Exit 0: no violations, and every step reached its state.
- Exit 1: at least one violation or policy console message (listed as JSON lines).
- Exit 2: no violations, but a step could not reach its state. A state that was not reached is not proven clean; read "Failed steps".

A run takes about four minutes. `node run.mjs _control` proves the detector works: a static style attribute, an injected `<style>` and `setAttribute('style')` each have to show up as `style-src-attr` or `style-src-elem` violations.

## Add a component mount

1. Add `src/scenes/<name>.svelte`. It imports from `@mystravil/hardpoint` (and `@mystravil/hardpoint/motion`) like a real app, and renders the component in states that show all its parts. Open overlays need a trigger the script can press. A scene name starting with `_` is a negative control and runs only when named. Set the theme from script only. Never write a style attribute in this app's markup, because the policy blocks it too.
2. If the component needs interaction (opening, typing, hovering, swiping), add a driver in `run.mjs`, `drivers.<name>`. Each state goes in `c.step(name, fn)`; a step that throws is reported as failed, never as clean. Helpers on `c`:
   - `c.page`: the Playwright page.
   - `c.touch`: true in the 390x844 touch context.
   - `c.press(loc)`: a click on desktop, a tap on the phone.
   - `c.swipe(x0, y0, x1, y1)`: a real touch swipe through CDP.
   - `c.info(text)`: a line in the "Info" list (measurements, forms).

   A scene without a driver is only loaded and checked for violations.
3. For a scene that needs a variant (query string), add it to `variants` in `run.mjs`; the scene reads `location.search`.
4. `src/app.css` is the app's own stylesheet. Put class forms of a property override there, for example `.wide-popover { --popover-width: 480px }`.
5. Rebuild and run `node run.mjs <name>`.

## Files

- `vite.config.js`: the policy header and the preview port (4180, or `CONSUMER_PORT`).
- `index.html`: no inline script or style. `src/main.ts` sets the theme from `?theme=`.
- `src/main.ts`: imports the package CSS and mounts `App`.
- `src/App.svelte`: picks a scene by `location.hash` (`#dialogs`).
- `src/scenes/*.svelte`: one scene per file.
- `run.mjs`: the Playwright driver and violation recorder.
- `shots.mjs`: optional screenshots of overlays into a folder, to compare two tarballs byte for byte (`node shots.mjs before`, then `node shots.mjs after`).
- `public/staircase.jpg`: the CC0 photo from the docs (Duesseljan, Wikimedia Commons).
