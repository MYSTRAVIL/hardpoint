# Changelog

Hardpoint follows semantic versioning. Before 1.0.0, a breaking change raises the minor version.

## 0.16.0 (2026-12-23)

topic-map's request: small thumbnails that grow under the mouse. Nothing is renamed or removed.

- **Added**:
  - `HoverPreview`: a larger view beside a small thumbnail, after 300ms (`delayDuration`) of a resting mouse or visible keyboard focus, never on touch. `trigger` gets `props` for the app's own element, which may sit inside a link or be the link; they add no role, description or tab stop. `children` mount only while it is open. The panel lets the pointer through, so a press on what it covers still lands there, and screen readers skip it. One shows at a time.
  - `--hover-preview-width` (480px) for its width.
- **Fixed**:
  - `CodeBlock` and `.hp-prose-code`: the line colours of a diff with a copy button reach the right edge of the box. Before, they stopped at the button's column. The button now has a row over the diff, shared with the title when there is one.

## 0.15.0 (2026-12-23)

- **Added**:
  - `docs/components.md` ships in the package: what each part is for, what it does not do, what to use instead and why it is built that way, with a list of rejected ideas. An agent finds it at `node_modules/@mystravil/hardpoint/docs/components.md`, at the version the app runs.
  - `Meter` `compact`: one line with the label, a thinner bar of 10 segments, the value and `detail`, for several related meters under each other.
  - `MeterGroup`: lines the compact meters inside it up in columns, whatever the length of their labels and details. `label` names the group. Each meter is a direct child.
  - `Meter` `lead`: a snippet for a small decoration before the label, such as a dot on the one in use. It is hidden from assistive technology.

## 0.14.0 (2026-12-23)

The fixes of the 2026-12-23 audit. No prop is renamed or removed. Five changes can reach an app or its tests: text left in a `ChipField` becomes a value when the field loses focus; an open `Dialog` or `Popover` keeps its form when the window crosses 600px; `SettingsLayout` moves while it is stacked; `Table` mounts one form; and a secondary or tertiary `Button` with `aria-pressed="true"` has a look of its own.

- **Fixed**:
  - `Dialog` and `Popover`: turning a phone while one is open no longer rebuilds its content, so what was typed stays and focus does not move. It takes the other form the next time it opens. In a window under 480px high a sheet may grow up to a header row's height from the top.
  - `Slider`: a touch that turns into a scroll of the page puts the value back. `onValueChange` runs for that change too.
  - `Select` and `MultiSelect`: a tap focuses the trigger, so focus is there again when the list closes. Before, it fell to the page or went to another field.
  - `Dialog`, `Popover`, `ImageViewer` and the `AppShell` drawer give focus back to their trigger in Safari's engine, which does not focus a pressed button.
  - `ChipField`: typed text that names a suggestion, in any case, adds that suggestion's value: "German" adds `de` when `format` shows `de` as German. Before, it added the name itself.
  - `Dialog` and `Popover`: a body that scrolls and holds no control is a tab stop, so a keyboard reaches its end in every browser.
  - `CodeBlock`: a long line of repeated `${` no longer blocks the page.
- **Added**:
  - `--toast-bottom` for the `Toaster`: extra space under the toast, for an app with a fixed bar at the bottom of the screen. Set it to the bar's height without the bottom safe area, on `:root` or with a class on the Toaster. Default `0px`.
  - `--notice-gap` and `--section-gap`: the space under a `Notice` that something follows (12px) and between `Section`s (48px). A grid or a stack with a gap of its own sets them to `0px` once, in place of a margin reset per child.
  - `labelHidden` on `TextArea`, `Select`, `Combobox` and `MultiSelect`, as on the other fields.
  - `ListDetail` reads `--list-detail-padding` (both panes) and `--list-detail-inset` (the root's side safe areas), for an app whose panes pad themselves.
  - `MediaImage` `fit="natural"`: the image whole at its own size, with a box that holds its place. `--media-image-width` (360px) sizes that box when the app passes no `width` and `height`.
  - `MenuItem` `oneLine`: a long label ends in an ellipsis instead of wrapping.
- **Changed**:
  - `ChipField`: text still in the field becomes a value when the field loses focus, so Send posts it too. A press on the field's own label and a switch to another window leave it.
  - `SettingsLayout`: while stacked, a page comes in and the list comes back with the short move `ListDetail` has. Side by side nothing moves.
  - `Button`: `aria-pressed="true"` gives a secondary or tertiary button the selected tint and a titanium edge on every side.
  - `Table`: only the form that shows is mounted, the grid from 600px and the stacked list below. Before, both were, so an `id` or a component in a cell existed twice and long tables took twice the time to open. A server render still holds both until scripts run. State inside a cell or a detail starts again when the width crosses 600px.
  - Docs: every component page starts with an example to copy, and the index has groups and a search.

## 0.13.0 (2026-12-22)

Code in colour: the user's decision that colour is a tool wherever it helps the reader. Nothing is renamed or removed. Listings in `CodeBlock` look different in every app.

- **Added**:
  - The tokens `--code-keyword`, `--code-string`, `--code-number`, `--code-function` and `--code-type`, at 5.8:1 or more on `--canvas` in both themes.
  - The classes `hp-code-string`, `hp-code-number`, `hp-code-function`, `hp-code-type` and `hp-code-property` in `base.css`.
- **Changed**:
  - `CodeBlock`: keywords, strings, numbers, calls, types and keys each have a colour; keywords are no longer heavier. Comments stay muted and diffs stay as they were. The script and style of an HTML, Svelte or Vue listing are read in their own language. A listing over 60,000 characters shows plain.
  - The colour rule in the docs: a hue is welcome where it tells things apart, never as decoration and never alone; red, yellow and green still mean status only.

## 0.12.0 (2026-12-22)

omp-remote's request: highlighted listings and readable diffs in rendered markdown. Nothing is renamed or removed.

- **Added**:
  - `CodeBlock`: a listing inside an `.hp-prose` container, in the prose code block's box. `lang` takes a markdown fence's language: comments are muted and keywords heavier, in the two inks, for the common languages; an unknown one shows plain. `lang="diff"` tints added and removed lines in the status colours from edge to edge and mutes the headers. `title` puts a line over the listing, such as its file. `oncopy` shows the copy button; the app writes to the clipboard and says so.
  - The classes `hp-code-comment`, `hp-code-keyword`, `hp-code-add`, `hp-code-del` and `hp-code-meta` in `base.css`, for a renderer that makes its own markup, and `hp-prose-code-title`.
- **Changed**:
  - A `.hp-prose-code` box without a copy button keeps no empty column at its end.
  - Docs: the prose page shows `CodeBlock`.

## 0.11.1 (2026-12-14)

topic-map's follow-up from its move to 0.11.0: a token for the minimum width of a field, so an app sizes a grid of fields without copying MultiSelect's formula. Nothing changes on screen.

- **Added**:
  - The token `--field-min-width`: the widest minimum width of any field, which is MultiSelect's (160px with a mouse, 152px in compact density, 196px on touch; Select, NativeSelect and Combobox stop at 136px). Size a grid of fields from it, such as `repeat(auto-fill, minmax(min(100%, var(--field-min-width)), 1fr))`, and no field is wider than its column. It follows `--control-height` and `--hit-target`, in a `data-density="compact"` subtree too. Read it and never set it: MultiSelect's minimum reads it.
- **Changed**:
  - Docs: the filter bar page shows filters in a grid sized from the token.

## 0.11.0 (2026-12-14)

topic-map's three requests from its Radar page: a filter bar, sections spaced through a LoadRegion, and space under a Notice. Nothing is renamed or removed. Two changes show in every app: a Notice that something follows now keeps 12px under it, and a MultiSelect is at least 196px wide on touch and 160px with a mouse.

- **Added**:
  - `FilterBar`: the filter controls over a list on one row that wraps, with 24px between controls, 12px between rows and 24px to the block after the bar (at no specificity, so an app's own margin wins). Every control lines up on the box of a field. A field whose label sits above its box starts at the top of its row. While any field in the bar shows its label above, a field with its label beside its box or hidden, a Button and an app's wrapper start one label line lower. A Checkbox or a Switch that is a direct child sits centred on the box. A Slider's track area is one control high in the bar, and a Slider with its label above sets its value on the label's 16px line, so its label and track line up with the fields'. A hint, an error or a ChipField's chips hang under their own box and move nothing else. The bar sets no widths. `label` makes the root a `role="group"` of that name. Type `FilterBarProps`.
  - LoadRegion's status line carries the class `hp-load-region-status`.
- **Changed**:
  - A LoadRegion right before or after a Section sits 48px from it, as sections do. Before, a region after a section touched it.
  - `Notice`: a notice that anything follows in its container keeps 12px under it (`margin-block-end`, at no specificity). A notice that is the last child keeps none. An app that stacks notices in a flex or grid column with a gap of its own now gets the gap plus 12px between them: set `margin: 0` on those notices with any rule, or drop the gap.
  - `MultiSelect`: the field is at least 196px wide on touch and 160px with a mouse (was 136px), whether or not something is chosen. In a field at its minimum, the clear button that a chosen value shows covered the middle of the field, so a tap there cleared the choice instead of opening the list (found by the audit on a 136px MultiSelect in a filter bar). An app that set a narrower width gets the new minimum.
  - Docs: `/components/filter-bar` is new; the Section page shows sections that load after the first, and the Notice page a notice over the content it is about.

## 0.10.0 (2026-12-03)

More motion everywhere (the user's decision of 2026-11-27 for every app): page changes, items arriving and leaving, presses and toggles get short motion. Nothing is renamed or removed. Three changes can reach an app's tests or types: Notice's close button now calls `onclose` after its fade, `Timeline` is generic, and a pressed compact control shrinks through the CSS `scale` property.

- **Added**:
  - Tokens `--dur-page` (160ms) and `--dur-page-exit` (110ms) for page changes, `--dur-arrive` (150ms) and `--dur-leave` (110ms) for items arriving and leaving a list, and `--press-scale` (0.97) for a compact control while it is pressed. The page and arrival tokens have the names and values omp-remote used for its own aliases, so an app with such aliases can drop them.
  - `enter(node, entrance)` in `./motion`: plays `forward`, `back`, `fade`, `expand` or `arrive` on a node that is already in place and showing, and returns the `Animation`, or `undefined` when the change cuts. Type `Entrance`.
  - `pane`, a Svelte transition for a pane the app mounts itself: in and out at the end side with a 16 px move, on `--dur-page` and `--dur-page-exit`.
  - `listed`, a Svelte transition for an item of a list: opacity only, on `--dur-arrive` and `--dur-leave`. Its `live` option is a function asked when the transition starts; when it answers `false` the change cuts.
  - `Table` `arrivals` (default `false`). Rows that join after the first render fade in where they land over `--dur-arrive`; rows that go fade out in place over `--dur-leave`, inert, before the rest close up. An open detail comes and goes with its row. Pass a function to decide each change: Table asks it once at its first draw and once for each change of `rows`, before it draws the change, and a false answer cuts, for example for a filter or a new page. A sort, the rows that replace `pending` and the first render always cut. Only opacity changes.
  - `Timeline` `key` and `arrivals`. `key` names the field that identifies an event, as on Table; `arrivals` works as on Table and needs `key`, which the types require. `Timeline` is now generic over its event type, and `TimelineProps` takes it as an optional type parameter.
- **Changed**:
  - `ListDetail`: while stacked, opening the detail brings it in with a fade and a 16 px move from the end side over `--dur-page`, and going back brings the list in from the start side over `--dur-page-exit`. The first render and a resize or rotation across `splitFrom` cut. Reduced motion keeps the fade. Side by side nothing moves.
  - Press feedback fades on every pointer, touch included. The tint of a pressed Button, Chip, menu item, option, tab, table link row, Pagination step, Disclosure trigger, switch, checkbox and radio fades in over `--dur-press`; before, it faded only with a mouse, or snapped. Releases and key-driven highlights still snap.
  - A pressed Button, Chip body and remove button, Pagination step, search clear button, MultiSelect clear button and AppShell menu button shrink to `--press-scale` through the CSS `scale` property. Reduced motion drops the scale. Set `--press-scale: 1` on a control to turn it off there.
  - The edge of a Checkbox, Switch, RadioGroup radio, menu checkbox or radio item and MultiSelect option fades in with its mark over `--dur-mark`, and goes at once when the control turns off. The hover edge of Checkbox and Switch no longer fades, as RadioGroup's never did.
  - `ChipField`: a chip that joins after the first render fades in over `--dur-arrive`. A chip removed with a press or a tap fades out in place over `--dur-leave`; a chip removed by a key goes at once, and focus moves as before. The chip list stays in the DOM with `hidden` while it is empty.
  - `Notice`: a notice the app adds after the first render fades in over `--dur-arrive`. The close button now fades the notice out over `--dur-leave`, inert, and then calls `onclose`; before, it called `onclose` at once. A test that clicks close and expects `onclose` at once must finish the animation first. A notice removed in any other way still goes at once.
  - `Table`: below 600 px the stacked list stays in the DOM with `hidden` while there are no rows.
  - The transitions in `./motion` (`pop`, `sheet`, `drawer` and the new ones) read reduced motion with `matchMedia` each time they run, in place of Svelte's `prefersReducedMotion`. Browsers see no difference; a test that answers `matchMedia` after import now gets its answer.

## 0.9.0 (2026-12-01)

Pending is not empty: a shared way to say "not known yet", a least display time for loading indicators, and `pending` on the parts that showed a wrong state while data was on its way (omp-remote's request). Also a Menu that another control opens. Nothing is renamed or removed; one change shows in every app: skeletons that became visible now stay at least 400 ms.

- **Added**:
  - `Loadable<T>`: `{ state: 'pending' } | { state: 'ready'; value: T; stale?: boolean } | { state: 'error'; error: string }`, for data a source has not confirmed yet. A view shows an empty state only for `ready`.
  - `reloading(current)`: the state to set when the source fetches again. A `ready` value stays, marked `stale: true`; anything else becomes `pending`.
  - `delayed(source, { delay?, hold?, schedule?, now? })`, a Svelte 5 rune helper that returns `{ readonly current: boolean }`. `current` turns true once `source()` has been true for `delay` (default 300 ms), stays true at least `hold` (default 400 ms) once it turned true, and falls as soon as `source()` is false and the hold has passed. Each time is a number or a function read when it is needed. `schedule` (`(run, ms) => cancel`, default `setTimeout`) and `now` (default `performance.now()`) let a test step time without waiting on the clock. Call it while a component initialises. Types `Delayed`, `DelayedOptions`, `PendingTime`, `PendingSchedule`, `PendingClock`.
  - `skeletonDelayMs` (300) and `skeletonHoldMs` (400), the values of `--skeleton-delay` and `--skeleton-hold` for script. A unit test keeps them equal to `tokens.css`.
  - The `--skeleton-hold` token (400ms): the least time a skeleton or a pending text stays once it showed.
  - `Table` `pending` (default `false`) and `pendingRows` (default 5). While `pending` is true the table shows `pendingRows` skeleton rows in place of `rows` and never the `empty` snippet, whatever `rows` holds; the header band stays. Nothing shows for `--skeleton-delay` (300 ms), so a load that ends sooner shows the rows, or `empty`, at once, and skeleton rows that showed stay at least `--skeleton-hold` (400 ms). The skeleton rows leave out marks, selection, expand buttons and row links and are hidden from assistive technology. `total` waits for the rows; the `footer` snippet stays mounted, so a page control that started the load keeps focus. Below 600 px the stacked list shows skeleton items; its sort select and "About the columns" button stay, as the header band does, so a sort that started a load keeps focus. The root carries `data-pending` and `aria-busy="true"` while the skeleton rows are mounted. Rows, or `empty`, that replace skeleton rows that showed fade in over `--dur-reveal` on `--settle` (0 ms cuts; opacity only, so reduced motion keeps it); in the expressive tier the first rows of a table that mounted pending enter with the stagger instead, never both.
  - `Select`, `Combobox`, `MultiSelect` and `NativeSelect` `pending` (default `false`) and `pendingText` (default `'Loading'`), for options that are not known yet, such as options a server still sends. While pending the well never shows the placeholder or a chosen label (MultiSelect: nor a count). It is blank, then shows `pendingText` in `--muted` from `--skeleton-delay` (300 ms), and that text stays at least `--skeleton-hold` (400 ms); a wait shorter than the delay shows nothing. No press, tap or key opens the list, typing chooses nothing, and an open list closes. The root carries `data-pending` until `pending` is false and the hold is over; then the label or the placeholder shows at once. The value stays and still submits with a form.
  - While pending, `Select`, `Combobox` and `MultiSelect` keep their control focusable and in the tab order, with `aria-disabled="true"` and `aria-busy="true"`. Combobox's input is read-only, and MultiSelect hides its clear button.
  - While pending, `NativeSelect` shows a disabled select with one option, because only `disabled` keeps every phone's picker shut. It carries `aria-busy`, keeps the enabled boundary, and a hidden input submits the value with `name`. A select that had focus when pending began takes it back when pending ends.
  - `Stat` `pending` (default `false`) and `pendingText` (default `'Loading'`). While pending, a text `Skeleton` takes the value's place and a shorter one the delta's, a visually hidden `pendingText` sits in the value's `dd`, and the root carries `data-pending` and `aria-busy`. The skeleton shows after `--skeleton-delay` and stays at least `--skeleton-hold`. The first real value lands without a tick; later changes tick as before. Pass a placeholder `value` while pending; it is never shown.
  - `Menu` `anchor`: a control with a job of its own opens the menu, such as a Send button that opens Send options on a long press or ArrowDown. Pass the control's element in place of `trigger` (`null` until bound) and open the menu through `bind:open`; the types require exactly one of `trigger` and `anchor`. The menu sits at the anchor, or at `customAnchor` when given. Escape, a chosen item and, below 600 px, the close button, the swipe and the scrim return focus to the anchor. Tab and Shift+Tab close the menu and move on from the anchor; when nothing comes after it, as for the last control on a page, focus returns to the anchor. Opened by a key on the anchor, the menu focuses its first item, or its last after ArrowUp, and shows the keyboard contour; opened by a pointer, it focuses the menu element. Menu sets no ARIA on the anchor. The phone sheet works as with a trigger.
- **Changed**:
  - `Menu`: Tab from an open menu whose trigger is the last control on the page closes it and returns focus to the trigger. Before, Bits UI found nothing to move to and the menu stayed open.
  - `LoadRegion`: skeletons that became visible stay at least `--skeleton-hold` before the content replaces them. During the hold the region keeps the placeholder, stays `aria-busy` and carries `data-holding`, and the content is not mounted yet, so a page that focuses a control in the content must do it from the content's own mount, not right after `loading` turns false. A new load during the hold keeps the skeletons as they are. A load that ends before `--skeleton-delay` still shows the content at once.
  - `MediaImage`: a skeleton block that became visible stays at least `--skeleton-hold` before the photo fades or resolves in over it.
  - Docs: `/components/states` has a "Pending or empty" section with the rule, `Loadable`, `reloading()` and a live `delayed()` demo; the Select, Combobox, MultiSelect, NativeSelect, Table, Stat and Menu pages show the new props.

## 0.8.0 (2026-12-01)

A Button state for something that waits on the user, asked for by omp-remote's "Update now" rail button. Nothing is renamed or removed, no existing look changes, and an app adopts it when it wants it.

- **Added**:
  - `Button` `attention`: for the one action something is waiting on, such as an update ready to load. While the button is idle it slowly alternates between its own look and the inverse: a titanium block with a black label and edge (a secondary or tertiary button), or black with a titanium label and a 1px titanium edge (a primary button, which is that block already). In the dark theme a secondary button goes black to white and back. One cycle is `--dur-pulse` (2.4 s): each look holds 40% of it (960 ms) and the colours cross-fade over 10% (240 ms) each way, so it flashes 0.42 times a second. Tokens only, no hue, and only colours animate (a primary's edge is an inset shadow, so the box never changes). Hover and press show the variant's own look and tint exactly as on a plain button, and keyboard focus holds the inverse look with its contour. A disabled button or link never animates. Under `prefers-reduced-motion` and inside `<Motion paused>` it does not animate and rests on the inverse look. The element carries `data-attention`, and `data-paused` while paused. Use it for one button a screen and never for decoration; an app that shows one also offers a visible pause control bound to `<Motion paused>` (WCAG 2.2.2), as for a live Status. The types reject `attention` with `tone`, and a button with `aria-current` keeps its current look. Docs page `/components/button`, section Attention.
- **Changed**:
  - `Button` reads the motion context (`useMotion()`), as `Status` does, to follow `<Motion paused>`.

## 0.7.0 (2026-11-30)

Batch 1 of omp-remote's 2026-11-30 todo sweep: a date and time formatter with a format setting, settings in categories, and MediaFrame without its marks. Nothing is renamed or removed, and no prop changes; an app adopts the new parts when it wants them. MediaFrame looks different in every app.

- **Added**:
  - `SettingsLayout`: settings in categories, one page per category, for a settings page or a settings Dialog. Props: `items` (`{ value, label, group? }[]`, generic; leave out categories the app does not show), `value` (bindable; `''` opens none), `label` (required, the category list's name), `page` (required snippet, gets the item; only the shown page is mounted), `titleAs` (`h2` default, `h3` inside a Dialog), `backLabel` (`Back`), `stacked` (bindable, read-only) and `ref`. From 600 px of its own width the list is a pinned column beside the open page (the first category when `value` is `''`); narrower, the list opens one page at a time under a pinned back control. Focus follows each switch; a `value` the app sets never moves focus, so a Dialog's `initialFocus` can reach a field in the page it opens at. It touches no history and no keys. Types `SettingsLayoutItem`, `SettingsLayoutProps`, `SettingsLayoutTitleElement`; properties `--settings-layout-list-width` (192px) and `--settings-layout-top` (0px). Docs page `/components/settings-layout`.
  - `Dialog`: `--dialog-width` and `--dialog-height` set the centred form's width and height from an app's class (defaults 560px and the content's height, as before). The sheet and full-screen forms ignore them.
  - `formatDateTime(value, { preference, shape, now, locale })` writes an absolute date and time by an app's setting. `preference` is `system` (the default: `Intl.DateTimeFormat` with the browser's language, as before), `day-first` (`27 Nov, 14:05`), `numeric` (`27.11. 14:05`) or `iso` (`2026-11-27 14:05`). `shape` is `time`, `datetime` (the default), `date` or `full`. The short shapes show the year only outside `now`'s year, `full` always shows it, and `iso` shows it wherever it shows a date. `now` is injectable for tests. Output is in the device's time zone; `day-first` month names are English.
  - `dateTimePreferences`, the four preferences with a label each (`{ value, label }`, the `items` shape of NativeSelect and RadioGroup), `isDateTimePreference()` for a stored setting, and the types `DateTimePreference`, `DateTimeShape` and `DateTimeFormatOptions`. Docs page `/components/date-time`.
- **Changed**:
  - `NativeSelect` and `RadioGroup` accept a readonly array as `items`.
  - `npm run check` ends with `npm run test`, Node's test runner over `tests/` (repo only, not in the package).
  - `MediaFrame` draws only its 1 px hairline. The five `+` registration marks at the corners and the top centre are gone, in every app, with no option to keep them. Content no longer needs to stay clear of the corners.

## 0.6.2 (2026-11-18)

Fixes and small parts from topic-map's migration. Nothing is renamed or removed. Two changes touch accessibility trees: a `wide` Table's scroll container is a `group` (was a `region`), and a Section with `role="none"` is no longer a landmark.

- **Added**:
  - `Stat` `children` renders markup in place of `value`, such as a `Status` for a yes or no figure. Give exactly one of the two. The markup takes the value's type role, never ticks, and `unit` and `delta` still work.
  - `Button` with `aria-current` (any value but `false`) on the `secondary` or `tertiary` variant takes the selected tint and a 3 px bottom edge, for a Menu trigger that stands for a group of pages while one of them is open.
  - `Table` `muted(row)` shows a row in `--muted`, including the Chips, Status labels and links inside it, for lower-ranked rows. The row carries `data-muted`.
  - `Table` column `markLive(row)` pulses that row's mark like Status `live`; it stops under reduced motion and `<Motion paused>`.
  - `NativeSelect` `labelHidden`, as on TextField: the label is hidden from sight, stays the accessible name and overrides `labelBeside`.
- **Changed**:
  - `AppShell`: a destination without an icon may wrap its label to two lines in the bottom bar and the rail. It breaks at spaces, the lines are balanced, and the second line ends in an ellipsis. A single word too wide for the cell still ends in an ellipsis; set `--rail-width` to widen the rail.
  - `TextField`: the search clear button fires `change` after `input`, so an app that commits a search on `change` sees the clear.
  - `TextField` with a `list` (datalist): Chromium's arrow is hidden, as in ChipField, instead of drawing as a solid `--muted` block. The picker icon rule covers only the date, time and datetime-local types.
  - `Section` with `role="none"` or `role="presentation"` leaves out `aria-labelledby`, so it is no longer a region landmark. Before, Chromium kept the named section a region whatever its role.
  - `Table`: the scroll container of a `wide` table is a `group` named by `label`, not a `region`, so a wide Table inside a Section of the same name is one landmark.
  - `Table`: the header band is one fill on a sticky `thead`. Sticky cells that each painted the band left a 1 px seam between cells at a device pixel ratio of 2.
  - `Table`: in the stacked list a field with a status mark pads its label, so the mark no longer overlaps the label.
  - `Table`: a column description button takes 16 px of the column (20 px with its gap with a mouse, 30 px on touch) and reaches its target through a pseudo-element; it took 28 px with a mouse and 48 px on touch.
  - `Slider`: an `aria-describedby` the app passes goes to the thumb, after the hint's id, instead of to the track area, so one help line under a toolbar can describe the slider too.

## 0.6.1 (2026-11-18)

- **Added**:
  - `Slider` `labelBeside` (`true` or `'medium'`, `'expanded'`, `'large'`, as on TextField and Select) puts the label, the track and the value on one row, at least one control high, so a slider lines up with fields whose label sits beside their well. `labelHidden` hides the label from sight, keeps it as the accessible name and puts the track and the value on one row; it overrides `labelBeside`. On one row the value keeps the width of its longer end, so the track never changes length. New type `SliderLabelBeside`.
  - `Chip` `onclick` without `href` makes the chip a button: an action such as applying a saved view, with the outlined button states a link chip has, and the value still as written. A remove button stays beside it. The root carries `data-action`. `ChipProps`' `onclick` is typed `MouseEventHandler<HTMLElement>` (was the anchor's).

## 0.6.0 (2026-11-18)

The parts topic-map's move asked for. Nothing is renamed or removed. One type changes: `MenuItem`'s `ref` is now `HTMLElement | null`.

- **Added**:
  - Category tokens `--category-1` to `--category-5` (teal, sky, blue, violet, magenta) in all three palette blocks, for data categories only: chart series, graph nodes, legends and a chip's category edge. Never use them for controls or text, and always pair them with a label or a legend. The hues sit between the green and red status hues, measure 3:1 or more on the canvas, `--surface-hover` and `--surface-selected` in both themes, and stay apart under protan, deutan and tritan simulation.
  - `Section`: a frameless block with a title (`titleAs` `h2` to `h6`), `meta`, `actions`, a flush body and an optional `foot`. Sections stack 48 px apart. New types `SectionProps`, `SectionTitleElement`.
  - `Status`: an inline square mark and label, with `tone` (`ok`, `warn`, `danger`; untoned is `--muted`) and `live`, a slow opacity pulse that stops under reduced motion. New types `StatusProps`, `StatusTone`.
  - `<Motion paused>`, `useMotion().paused` and `setMotionPaused` in `@mystravil/hardpoint/motion`, to pause motion that runs by itself, such as a live Status (WCAG 2.2.2). `MotionState` gains a `paused` field.
  - The `--dur-pulse` token (2400 ms).
  - `MultiSelect`: several values from a list, for filters. `value: string[]` (bindable) and `items` (`{ value, label, count?, group?, description?, disabled? }`). The trigger is Select's well and shows the placeholder, the one chosen label, or `selectedText(count)`. Options have Checkbox's box and an optional count. A search box appears above more than `searchThreshold` (8) options, and a clear button sits in the well. Chosen values that are not among `items` stay listed first. It takes `hint`, `error`, `labelBeside`, `name` (one hidden input per value) and `required`, and opens in the shared bottom sheet below 600 px. New types `MultiSelectProps`, `MultiSelectItem`, `MultiSelectLabelBeside`.
  - `Chip`: a data value as written in an outlined block (1 px `--border-control`, no fill, Geist, never caps). `href` makes it a link with an outlined button's states. `count` adds a muted tabular number. `tentative` dashes the edge and adds hidden words (`tentativeLabel`, default `tentative`). `category` (1 to 5) draws a 3 px start edge in `--category-N`. `onremove` adds a remove button beside the text or link, never inside it, named `Remove <label>` (`removeLabel`), a 24 px target with a mouse and 44 px on touch. When a removed chip held focus, focus moves to the next chip in the same list, or the previous one. New types `ChipProps`, `ChipCategory`.
  - `ChipField`: a text field whose values become chips (`value: string[]`, bindable). Enter adds the trimmed text, and a comma stays part of the value. Repeats are not added. Suggestions come from a native `<datalist>`, and a picked one is added at once. Backspace in the empty field moves to the last chip's remove button. `name` posts each value as a hidden input, and a hidden status line reports each change. `format` shows a value as other text; `removeLabel`, `addedText`, `removedText` and `duplicateText` set the words. New type `ChipFieldProps`.
  - `BarChart`: vertical bars, stacked when there are two or more series. Series take `--category-1` to `--category-5` by default, the inks `text` and `muted`, or a status `tone`. A legend readout above the plot shows one bar's values for the mouse, a tap or the arrow keys, and a visually hidden table holds every value. Scale and axis labels are Geist Mono in `--muted`, hairlines are `--border`, bars sit on whole pixels, and nothing animates. `--bar-chart-height` sets the plot height (default 160 px). New types `BarChartProps`, `BarChartItem`, `BarChartSeries`, `BarChartColor`, `BarChartTone`.
  - `Sparkline`: an inline line of readings with an area under it and a 6 px square at the last reading, and no axes. It is an image named by `label` and the last reading. `null` keeps its place, `min` and `max` widen the scale, `color` and `tone` set the colour, and `--sparkline-width` and `--sparkline-height` set the size (default 96 by 24 px). New types `SparklineProps`, `SparklineColor`, `SparklineTone`.
  - `MenuItem` takes `href`, with `target`, `rel` and `download`: a real `<a>` that keeps the menuitem role, follows the link on a press, Enter or Space, and closes the menu. A disabled link item has no address.
  - `Slider`: a caps label with the value shown live beside it (`format`, `valueText`), `value`, `min`, `max`, `step`, `hint` and `disabled`. New type `SliderProps`.
  - `TextField` types `number`, `date`, `time` and `datetime-local`, with the browser's own pickers. `value` stays a string. Spin buttons are hidden, and a number field sets `inputmode` itself where it helps.
  - `Table` sortable columns: `sortable` and `sortFirst` on a column make its header label a button with `aria-sort`. `bind:sort` reports `{ key, direction }` (new types `TableSort`, `TableSortDirection`), and the app reorders the rows. Below 600 px a sort select above the stacked list sets the same value. New labels `sortLabel`, `unsortedLabel`, `ascendingLabel`, `descendingLabel`.
  - `Table` `wide` for data grids: natural widths, no ellipsis, a scroll region that takes focus while it scrolls, a sticky first column, 1 px scroll edges, and no stacking on phones.
  - `Table` expandable rows through a `detail` snippet and `bind:expanded`. The expand button has `aria-expanded`, `aria-controls` and the `expandLabel` name. The detail fades in over `--dur-expand`, and closing cuts.
  - `Table` `description` on a column, opened from a named info button in a Popover (a sheet on phones). New labels `aboutLabel`, `aboutColumnsLabel`.
  - `TabNav`: route tabs as a `<nav>` of links in the Tabs look, with `aria-current="page"` on `current`. New types `TabNavItem`, `TabNavProps`.
- **Changed**:
  - `MenuItem` `ref` is typed `HTMLElement | null` (was `HTMLDivElement`), because a link item is an `<a>`.
  - `Tabs` takes its strip and tab styles from the new global `.hp-tab-strip` and `.hp-tab` classes in `base.css`, shared with `TabNav`. It looks the same.
  - `Table`: a header band with a sort or description button is 44 px tall on touch (36 px with a mouse, as before). Tables without these buttons are unchanged. Table now imports NativeSelect, Popover and Button, so an app that uses Table bundles them too.

## 0.5.0 (2026-11-13)

Breaking: three props are renamed, Checkbox, Switch, Progress, Meter and icon Buttons need an accessible name in their types, and DOM tests wait one tick after a Dialog's first open, so a consumer must adapt (the **Changed (breaking)** list below).

- **Added**:
  - `Select` and `NativeSelect` take `hint` and `error` with TextField's field messages (`aria-describedby` error, hint, then the app's own; `aria-invalid` on the control; a red well boundary). `Checkbox` and `Switch` take `error`: the message under the row, `aria-invalid` on the button and a red box or track edge. `NativeSelect` takes a bindable `ref` (the `<select>`), so an app can focus it as the first invalid field. `Select` takes `closeLabel` (default `Close`) for its compact sheet's close button.
  - `Button` `tone="danger"` for a destructive action, on `secondary` (a `--danger` border and label) and `tertiary` (a `--danger` label and hover underline). Hover, press and focus look as before, a disabled danger button looks like any disabled button, and the element carries `data-tone="danger"`. `variant="primary"` takes no tone (a type error). New type `ButtonTone`.
  - `Combobox` `searchPlaceholder` (default `Search`): the placeholder of the compact sheet's search field when the app sets no `placeholder`, so the field reads as a filter.
  - `.hp-selected` in `base.css`: the selection rule (the `--surface-selected` tint and a 3 px `--accent` edge on the inline start, on the right under `dir="rtl"`) for an app's own rows, at zero specificity. Pair it with `aria-current` or `aria-selected`.
  - `Dialog` `initialFocus`: an element, or a function that returns one, where focus starts when the dialog opens (the close button without it). An app's own `onOpenAutoFocus` runs first and wins when it calls `preventDefault()`.
- **Changed** (breaking):
  - `NativeSelect`: the `options` prop is now `items`, and the type `NativeSelectOption` is now `NativeSelectItem`.
  - `MenuItem` `variant="danger"` is now `tone="danger"`; the attribute `data-variant` is now `data-tone`, and the type `MenuItemVariant` is now `MenuItemTone`.
  - `EmptyState` and `ErrorState`: the `action` snippet is now `actions`. EmptyState's wrapper class `hp-empty-state-action` is now `hp-empty-state-actions`.
  - Types: `Progress`, `Meter`, `Checkbox` and `Switch` need exactly one of `label`, `aria-label` or `aria-labelledby`, and an icon `Button` (`icon`) needs `aria-label` or `aria-labelledby`. Code without an accessible name no longer type-checks.
  - `Dialog`, `ImageViewer` and the `AppShell` drawer mount Bits UI's portal and content on the first open, as `Menu`, `Popover`, `Select`, `Combobox` and `Tooltip` do, so a closed one adds nothing to `<body>` (three closed Dialogs added 93 nodes in 0.4.0, three ImageViewers 75, a closed drawer 29). The trigger's ARIA is the same while closed, and the first open plays the entrance. A DOM test (happy-dom) now awaits one `tick()` before `flushSync()` after the first open and after mounting a Dialog or ImageViewer with `open` set; later opens need no wait. An app that mounts each Dialog only from its first showing can drop that gate.
- **Changed**:
  - `Combobox` announces "No matches" from one visually hidden `role="status"` region that mounts with the field, so the first key typed into a closed combobox that matches nothing is announced too. The visible empty line looks as before and is `aria-hidden`.
  - `toast()` without a mounted `<Toaster />` logs one console warning per page that names the fix. The message is still not shown, and the returned handle works as before.

## 0.4.0 (2026-11-12)

- **Changed**: `Popover`, `Select`, `Combobox` and `Tooltip` mount Bits UI's portal and content on the first open instead of with the trigger, as `Menu` does since 0.3.0, so a closed one adds nothing to `<body>` (Bits UI's portal added about 35 nodes each). The trigger's ARIA is the same while closed: `aria-haspopup` (Popover `dialog`, Select `listbox`), `role="combobox"` on Select and Combobox, `aria-expanded`, and `aria-controls` only while open. Select and Combobox show the chosen label in the closed field, and a Tooltip still describes its trigger only while open. Select's typeahead on the closed trigger and the first key typed in a closed Combobox work before the first open. The first open still plays the entrance: the content mounts closed and opens one tick later. A DOM test, for example in happy-dom, now awaits one `tick()` before `flushSync()` after the first open; later opens need none.

## 0.3.0 (2026-11-12)

- **Added**:
  - `TextField` with `type="search"` shows its own clear button at the end of the well while the field holds text, and hides the browser's cancel button, which Chrome on Android drew in bright blue. The button is 44 px on coarse pointers. A press empties the field, fires `input` (so `bind:value` and `oninput` see it) and leaves focus in the field; Tab reaches it, and Enter or Space clears. `clearLabel` names it (default `Clear`).
  - `TextField` `labelHidden`: the label stays the field's accessible name but is hidden from sight, for a search in a toolbar. The well keeps its look and 16 px text.
- **Changed**:
  - `Menu` mounts Bits UI's portal and content on the first open instead of with the trigger, so a closed menu costs about a fifth of what it did (66 µs against 322 µs in Chromium, with its Button trigger). The trigger keeps `aria-haspopup`, `aria-expanded` and, while open, `aria-controls`; the first open plays the entrance as before.
  - `Button` renders a plain `<button>`, or an `<a>` with `href`, without Bits UI's dynamic element, and mounts in less than half the time (10 µs against 23 µs). A disabled link still has no `href`, `role="link"`, `aria-disabled="true"` and `tabindex="-1"`. The element no longer carries Bits UI's `data-button-root`, `tabindex="0"` or `aria-disabled="false"`. `ButtonProps` is Hardpoint's own type with the same shape.

## 0.2.1 (2026-11-12)

- **Changed**: the source is public at [MYSTRAVIL/hardpoint](https://github.com/MYSTRAVIL/hardpoint), and `package.json` links it. Releases publish from GitHub Actions through npm trusted publishing, so from this version on each release carries a provenance attestation that ties it to its commit and workflow run. The components did not change.

## 0.2.0 (2026-11-11)

- **Added**:
  - `Meter`: a measurement inside a known range as separate segments, coloured by `warnAt` and `dangerAt` or by an app-set `tone`, with an optional `marker` and `detail` line.
  - `Notice`: a persistent message in the page flow with an optional tone mark, title, text, up to two actions and a close button.
  - `TextArea`: a multi-line text field that grows from `rows` to `maxRows` lines, then scrolls inside, with TextField's label, hint and error.
  - `RadioGroup`: one choice from a set of rows, each with an optional hint and tag, named by a caps `label` or a `legend`, with a group `error`.
  - `CheckboxGroup`: `legend` (a name set as written, instead of `label`), `error` and an item `tag`.
  - `Checkbox`: `tag`. The whole row is now the target: a press on the hint, the tag or the gap counts as a press on the label.
  - `ListDetail`: a list column beside the open item from `splitFrom` (`medium`, `expanded` by default, or `large`), one pane at a time below it, picked by a bindable `showDetail`.
  - `ImageViewer`: one image full screen at every width over a Bits Dialog, with pinch zoom, pan, double-tap and wheel zoom, a Download button, a loading spinner, and Close, Escape or a swipe down at scale 1 to leave.
  - `.hp-prose` in `base.css`, with `.hp-prose-code`, `.hp-prose-copy` and `.hp-prose-scroll`: styles for rendered markdown or sanitised HTML, at zero specificity. It covers headings, lists, task lists, quotes, code blocks with a copy button, tables that scroll inside their wrapper, and images.
  - Grouped options: `group` on `SelectItem`, `ComboboxItem` and `NativeSelectOption`. Select and Combobox show a sticky heading per group, and NativeSelect renders `<optgroup>`.
  - The token `--list-detail-width: 320px` (ListDetail's list column).
- **Changed**:
  - `--popover-width`, `--tooltip-width` and `--toast-width` can now be set from an app's class and stylesheet rule. Before, the component's own rule won over an app's one-class rule.
  - The Dialog body sets `scroll-padding-block: var(--space-2)`, so a revealed caret stays 8 px clear of the action row.
  - Combobox's default filter also matches an item's `group`, drops the heading of a group with no match, and scrolls the list to the top as you type.
- **Checked**: every exported component, `toast()` and `Motion` run under `style-src 'self'` with no policy violation.

## 0.1.0 (2026-11-11)

The first public release. It needs Svelte 5.57 or newer.

- **Components** (Svelte 5 on Bits UI):
  - Actions and forms: Button, TextField, NativeSelect, Select, Combobox, Checkbox, CheckboxGroup, Switch.
  - Overlays: Dialog (centred, bottom sheet or full screen), Popover, the Menu family, Tooltip with TooltipGroup, and Toaster with `toast()`.
  - Navigation: AppShell (header, bottom bar or drawer, rail or sidebar), Tabs, Steps, Pagination.
  - Data and display: Table, KeyValueList, Stat, Tag, Timeline, MediaFrame with MediaImage, Disclosure.
  - Feedback: Progress, Spinner, Skeleton, LoadRegion, EmptyState, ErrorState.
- **Motion** (`@mystravil/hardpoint/motion`): `<Motion tier>` and `useMotion()`, the overlay transitions `pop`, `sheet`, `fade` and `drawer`, and timing tokens for every duration. Quiet motion is the default; expressive effects run only inside `<Motion tier="expressive">` and never under reduced motion.
- **CSS**, framework-free: `fonts.css` (Geist, Geist Mono and Geist Pixel Square with size-matched fallback faces), `tokens.css` and `base.css`.
- **Themes**: dark by default; light through `data-theme="light"` on `<html>`, or `data-theme="system"` to follow the device.
- **Phones**: 44 px touch targets on coarse pointers, 16 px inputs, bottom sheets on compact widths that stay above the on-screen keyboard, and safe-area insets.
