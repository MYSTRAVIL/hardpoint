# Consumer test

A Vite + Svelte 5 app without SvelteKit. It installs the packed `@mystravil/hardpoint` tarball, mounts every component in states that render all their parts, serves the build with `vite preview` under a strict production policy, and drives it with Playwright (Chromium) at 1440x900 (mouse) and 390x844 (`hasTouch`, `isMobile`), in both themes. It records every `securitypolicyviolation` event (directive, blocked URI, sample, source, start of the target's `outerHTML`), every console message about the policy, other console errors and page errors.

The repo's own gates read the `.svelte` sources. This app sees what an npm user gets: the files in `dist/`, the shipped `.d.ts` types, and the dependencies the package declares.

## What the drivers assert

Some drivers assert behaviour that only the shipped package can prove. A failed assertion is a failed step.

- `menus`, `popovers`, `selects`, `multiselect`, `tooltips`, `dialogs`, `viewer`, `shell`: a closed Menu, Popover, Select, Combobox, MultiSelect, Tooltip, Dialog, ImageViewer or AppShell drawer adds nothing to `<body>`, and its trigger keeps its ARIA while closed. Its first open plays the entrance and points the trigger at the open part. Select's typeahead on the closed trigger and typing in a closed Combobox work before the first open. A Dialog or ImageViewer mounted with `open` set opens.
- `dialogs`: `initialFocus` places focus. An app's `onOpenAutoFocus` that calls `preventDefault()` overrides it.
- `rotation`: when the window crosses 600px while a Dialog or Popover is open, what was typed, the focus and the form stay, and the next open takes the other form with its entrance.
- `menulinks`: a MenuItem with `href` is an `<a>` that keeps the menuitem role. Enter, Space and a press follow it and close the menu. A disabled one is no link. On a phone the tap that opens the sheet never follows a link under it.
- `shell` (variants `long-rail` and `wide-rail`): a destination without an icon wraps at spaces to two lines in the bottom bar and the rail, and to fewer in a 128px rail (`--rail-width`). A single long word ends in an ellipsis until the app sets `--rail-width`, and then the rail and main follow it.
- `hoverpreview`: closed previews add nothing to `<body>` and nothing but data attributes to their trigger. A resting mouse opens one after the delay, beside a thumbnail in a `wide` Table's sticky column, 480px wide, whole inside the window and outside the table. A sweep opens none. A press on the title under the preview, on the thumbnail and before the delay each follow the link once and leave it closed. At the window's edge it flips, at the width a class sets. Focus from the keyboard opens it on the link around the thumbnail, Escape keeps the focus, Enter follows the link, and focus that comes back with the window opens nothing. One is open at a time, a scroll closes it, and a tap only follows the link.
- `buttons`: Button renders the right element with the right link semantics. The danger tone reaches the element and its ink.
- A secondary or tertiary Button with `aria-current` takes the selected tint and the bottom edge, also as a Menu trigger. With a mouse it keeps the edge and takes the hover fill. A primary Button or `aria-current="false"` has none of it.
- Attention: `attention` sets `data-attention` and one CSS animation over `--dur-pulse` on enabled buttons only. A disabled button or link and a plain button have none, and a disabled one looks like any disabled button. The scene times each cycle on animation frames: each look holds about 960 ms, the colours cross-fade in about 240 ms, the label stays above 12:1 on a hold and is under 3:1 for under 150 ms of a fade, and `c.info` lists the measured holds and fades. `<Motion paused>` and reduced motion stop it with no animation on the element and rest it on the inverse look (a secondary and a tertiary button a titanium block with a black label, a primary button black with a titanium label and edge), and resuming starts it again. With a mouse, hover and press show a plain button's look and tint, keyboard focus holds the inverse look with its contour, and leaving resumes the cycle.
- `forms`: an `error` on Select, NativeSelect, Checkbox and Switch sets `aria-invalid`, leads `aria-describedby` and reddens the boundary. NativeSelect's `ref` is its `<select>`.
- `search`: a search TextField hides the browser's cancel button. Its own clear button works by pointer and keys, and fires `input` and then `change`.
- `typedfields`: a number, date, time or date and time TextField keeps its value a string, never resets what is typed, takes the picker icon in `--muted` through a mask and hides the spin buttons. A TextField with a `list` shows no `--muted` block where Chromium draws its datalist arrow.
- `slider`: a thumb and a range sit where Bits UI puts them through the CSSOM. The keys, a press and a drag set the value, and a drag commits once. A disabled Slider has no tab stop and ignores a press. With `labelBeside` the label, track and value share one row at least one control high, centred with a beside-label TextField. An `aria-describedby` passed to a Slider reaches the thumb after its hint, and the track area carries none.
- `selects`, `slider`: a NativeSelect with `labelHidden` keeps its label as its name, hidden with `.hp-visually-hidden`, with the well in the first column even with `labelBeside`. A Slider with `labelHidden` keeps its name with no visible label, and its track keeps its length while the value changes.
- `multiselect`: the listbox is multiselectable with each count in the option's name. Keys and taps toggle. The search box keeps the keys while typing, Escape returns focus, and Clear empties it. `name` and `required` work in a form.
- `chips`: a Chip with `onclick` is a `button` with its value as written, a full target that a press and Enter both run, beside a remove button that does not overlap it. Focus after a removal lands on the next chip's remove button. A ChipField turns text left in the field into a value when the field loses focus, so Send posts it, but a press on the field's own label leaves the text.
- `tabnav`: TabNav marks the current link with `aria-current="page"`, scrolls it into view and follows `current`.
- `datetime`: the formatter resolves from the packed `dist/`. `formatDateTime` prints exact strings for a fixed local date and a fixed `now` (the fixed preferences, the year rule, and `system` with a given locale). An invalid date throws `RangeError`. `dateTimePreferences` feeds a NativeSelect and a RadioGroup through the shipped types.
- `table`: a sortable header reports through `bind:sort` and carries `aria-sort` while the scene reorders the rows. A `wide` table overflows a named group (a group, never a region, so a Section of the same name is the only landmark) that takes focus. Arrow keys and a swipe scroll it, its first column stays in place, its edge attributes follow, and a press beside the first cell follows the row link. A row's detail fades in, closes in the same frame and leaves the row link alone. A column description opens from its "About …" button. On the phone the stacked list sorts with its select and lists its field descriptions behind one button.
- `table`: only one form is mounted, the grid from 600px and the stacked list below it, each cell once. Crossing 600px swaps the form at once, without an entrance, and keeps the sort, the open detail and its focus.
- `table`: a `muted` row's text and its Chip compute the `--muted` colour while a plain row's Chip keeps `--text`, and `--accent` and `--focus` are unchanged in it. A `markLive` mark pulses its opacity from 1 to 0.4 over `--dur-pulse`, holds at 1 inside `<Motion paused>` and under reduced motion, and starts again on resume.
- `settings` drives SettingsLayout by its own width. In a 360px frame the list shows alone with a ▸ on every row and no current row. A row opens its page with focus on the page's heading, and Back returns to the list with focus on that row. Both switches slide 16px, the page in from the right and the list from the left. In a 720px frame the first page shows beside the list with `aria-current` on its row, and a chosen row keeps focus while the page swaps without a move. A `fullscreen` Dialog opened at a category shows that page with focus in its field through `initialFocus`. From 600px its class's `--dialog-width` makes it at least 600px wide with the list beside the page.
- `section` and `notice`: a `section` with `role="none"` or `role="presentation"` has no `aria-labelledby` and is not a region in the accessibility snapshot, and its heading stays. A wide Table inside a Section of the same name shows once as a region and once as a group. A LoadRegion right before or after a Section sits 48px from it, loading or loaded. A Notice keeps 12px under it when something follows it, and no margin as the last child.
- `filterbar` mounts three FilterBars: fields with `labelBeside="medium"` and a Checkbox; a search box, a select, a Slider with its label above, a Switch and a Button; and a ChipField with chips, a TextField with an error, a select and a Checkbox. In every row of each bar the controls' centres (a field's well, a Checkbox box, a Switch track, a Slider's track area, a Button) lie within 1px of each other, at both viewports, and at 1440px each bar is one row. Controls sit 24px apart, rows 12px apart, and the next block starts 24px under the bar. The `labelBeside` labels sit beside their wells at 1440px and above them at 390px. The chips and the error hang under their own well. `label` makes the bar a group of that name. Without it the bar has no role.
- `prose`: the tint of a diff with a copy button reaches both edges of its box, at rest and scrolled to the end, and the button lies above the listing.
- `status`: a Stat with `children` holds a Status inside the value's `dd`, at the value's font size, with no tick markup.

Pending data (`pending`):

- `skeletonDelayMs` and `skeletonHoldMs` read 300 and 400, and `reloading()` keeps a ready value as stale and turns an error into pending.
- `delayed()` never turns on for a 100 ms wait. For a 350 ms wait it turns on near 300 ms and stays at least 390 ms.
- A LoadRegion carries `data-holding` 400 ms into a 350 ms load and mounts its content no sooner than 650 ms.
- A pending Table shows visible skeleton rows and `aria-busy`, never its `empty` snippet, which appears once `pending` ends.
- A pending Select reads `Loading`, never its placeholder, keeps focus and opens no list on a press or ArrowDown. A pending NativeSelect reads `Loading`, and once pending ends it shows the app's value unchanged. A pending Combobox that keeps its items still hides its chosen label.
- A Stat's first value after `pending` lands without `data-ticking`. An app's own `aria-busy` passes through a Stat that is not pending.
- A Menu with `anchor` adds nothing to `<body>` while closed. ArrowDown on the anchor opens it on the first item and ArrowUp on the last. Escape and a chosen item return focus to the anchor, and Tab closes the menu and moves to the next control. When the anchor is the page's only tabbable control (`menulast`), Tab and Shift+Tab close the menu and return focus to the anchor, at both viewports.
- A sort that sets `pending` keeps focus on the header button or, on the phone, the stacked sort select, recorded in the page through the whole wait.
- A MultiSelect whose options reload while Clear has focus moves focus to its trigger.

Types: `src/typed-api.ts` makes svelte-check prove that the shipped types require an accessible name on Progress, Meter and icon Buttons, refuse a tone on a primary Button and `attention` on a danger Button, take a `TableSort` key only from a field of the row and its direction only in `aria-sort`'s words, need exactly one of `value` and `children` on a Stat and of `trigger` and `anchor` on a Menu, narrow `Loadable` on `state`, and make a `delayed()` schedule return its cancel function.

`meter` measures compact meters in a 358px column: the labels, bars, values and details of a `MeterGroup` share their edges within 0.5px, also with a missing detail or a lead on one row only; short rows stay on one line; a long label wraps without wrapping the detail; columns no row uses take no room; and role, name, value text, description and tone match the full form.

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

`scripts/consumer.mjs` packs the package into this folder, runs `npm ci` here, then does two rounds: one with the locked Svelte and one at the Svelte peer floor (the lowest version in the package's `peerDependencies`). Each round installs the tarball without saving it, runs `svelte-check` against the shipped types (TypeScript 6, `skipLibCheck: true`), builds with Vite and runs `run.mjs`. The release workflow runs the same command, and on a `v*` tag publishes the tarball it tested.

To iterate on scenes after one full run, work in this folder:

```
node node_modules/vite/bin/vite.js build
node run.mjs                  all scenes, both viewports, both themes
node run.mjs dialogs menus    only these scenes
node run.mjs _control         negative control: must report violations
```

`run.mjs` starts `vite preview` on port 4180, or on `CONSUMER_PORT` when it is set, unless something already answers there. Two checkouts that run the test at the same time need different ports, or one tests the other's build. Pick a port that `fetch` and browsers allow: the Fetch standard blocks some, such as 4190, and then the run stops with "vite preview did not start" and exit 2.

- Exit 0: no violations, and every step reached its state.
- Exit 1: at least one violation, policy console message, other console error or page error (listed as JSON lines).
- Exit 2: no violations, but a step could not reach its state. A state that was not reached is not proven clean; read "Failed steps".

`node run.mjs _control` proves the detector works: a static style attribute, an injected `<style>` and `setAttribute('style')` each have to show up as `style-src-attr` or `style-src-elem` violations.

## Add a component mount

1. Add `src/scenes/<name>.svelte`. It imports from `@mystravil/hardpoint` (and `@mystravil/hardpoint/motion`) like a real app, and renders the component in states that show all its parts. Open overlays need a trigger the script can press. A scene name starting with `_` is a negative control and runs only when named. Set the theme from script only. Never write a style attribute in this app's markup, because the policy blocks it too.
2. If the component needs interaction (opening, typing, hovering, swiping), add a driver in `run.mjs`, `drivers.<name>`. Each state goes in `c.step(name, fn)`; a step that throws is reported as failed, never as clean. Helpers on `c`:
   - `c.page`: the Playwright page.
   - `c.touch`: true in the 390x844 touch context.
   - `c.press(loc)`: a click on desktop, a tap on the phone.
   - `c.swipe(x0, y0, x1, y1)`: a real touch swipe through CDP.
   - `c.info(text)`: a line in the "Info" list.

   A scene without a driver is only loaded and checked for violations.
3. For a scene that needs a variant (query string), add it to `variants` in `run.mjs`; the scene reads `location.search`.
4. `src/app.css` is the app's own stylesheet. Put class forms of a property override there, for example `.wide-popover { --popover-width: 480px }`.
5. Rebuild and run `node run.mjs <name>`.

## Files

- `vite.config.js`: the policy header and the preview port (4180, or `CONSUMER_PORT`).
- `index.html`: no inline script or style.
- `src/main.ts`: imports the package CSS, sets the theme from `?theme=` and mounts `App`.
- `src/App.svelte`: picks a scene by `location.hash` (`#dialogs`).
- `src/scenes/*.svelte`: one scene per file.
- `run.mjs`: the Playwright driver and violation recorder.
- `shots.mjs`: optional screenshots of popovers, toasts and tooltips into a folder, to compare two tarballs byte for byte (`node shots.mjs before`, then `node shots.mjs after`). It needs `vite preview` already running on port 4180.
- `public/staircase.jpg`: the CC0 photo from the docs (Duesseljan, Wikimedia Commons).
