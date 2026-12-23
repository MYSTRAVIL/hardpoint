# Hardpoint components

What each part is for, what it does not do and what to use instead, so an agent can survey the library without reading its source. It also keeps the decisions behind each part.

- **Props:** the shipped types, `dist/components/<Name>.svelte.d.ts`, with a comment on each prop.
- **Behaviour in detail:** the comments in the component's source, `src/lib/components/<Name>.svelte`.
- **Examples and every state:** the showcase page `/components/<name>`.
- **The rules of the look:** `docs/BRIEF.md` in the [source repository](https://github.com/MYSTRAVIL/hardpoint). "Rule" below means a rule there.
- **What changed when:** `CHANGELOG.md`.

In the decisions, "the user" is Hardpoint's owner. A decision without a name is the assistant's, and new evidence may change it.

## Find a part

| The app needs | Use |
|---|---|
| One choice from a short fixed list | `NativeSelect` |
| One choice from rich or many options | `Select`; `Combobox` when people type to find it |
| One choice whose options are compared side by side | `RadioGroup` |
| Several values from a list, such as a filter | `MultiSelect`; `CheckboxGroup` when all options should stay in view |
| Several values that people type | `ChipField` |
| A filter bar | `FilterBar` with fields; removable filters as `Chip` |
| A date or a time to enter | `TextField` with a date or time `type` |
| A date or a time to show | `formatDateTime()` |
| A confirmation that something worked | `toast()` |
| A message that stays | `Notice` |
| A view that failed, or has nothing to show | `ErrorState`, `EmptyState` |
| A wait of unknown length; work with a known share | `Spinner`; `Progress` |
| A level inside a range, such as a quota | `Meter`; several related ones as `compact` rows in a `MeterGroup` |
| Placeholders while content loads | `LoadRegion` with `Skeleton`; `pending` on Table, Stat and the select fields |
| Pages of one section as tabs | `TabNav`; `Tabs` for panels inside one page |
| A list beside the open item | `ListDetail` |
| Settings with many categories | `SettingsLayout` |
| A card or a panel | `Section`. There is no Card. |
| A thumbnail that grows under the mouse | `HoverPreview` round it, with a `MediaFrame` inside |
| A key figure | `Stat`, with a `Sparkline` for its trend |
| A status in running text; in a table | `Status`; a column's `mark` |
| A data value in a row | `Chip`. `Tag` is for fixed labels. |
| An accordion | Several `Disclosure`s. None closes another. |
| A tree, a submenu, a date range, a grouped or horizontal bar chart | Not in Hardpoint. Ask for it when an app needs it. |

A part that other apps could share belongs in Hardpoint, so request it instead of building a copy. Name the screen, the use case and the constraints. A part only one app needs stays in that app, built from the tokens and the `hp-*` classes.

## In an app

- **Resolution.** The components and `./motion` export only the `types` and `svelte` conditions, so a bundler that does not pass `svelte` cannot resolve them. The CSS files resolve in any bundler. The bundle must hold one copy of `svelte` and one of `bits-ui`, or state and context break. Never link a checkout with `file:` or `link:`, because it brings its own `node_modules`.
- **Peer floor.** Svelte 5.57. Earlier versions build and then fail at runtime.
- **CSS order.** `fonts.css`, `tokens.css`, `base.css`, then the app's own. `base.css` styles elements page-wide at no specificity: a `p` stops at `--measure`, images are blocks, and `[hidden]` hides with `!important`.
- **Theme.** `data-theme` on `<html>` only, set before the first paint. Overlays render in a portal on `<body>`, so a theme on a subtree would miss them.
- **Strict CSP.** Every component runs under `style-src 'self'`. A `style` attribute in the app's own markup is blocked, so set a Hardpoint property with a class. Render on the client under such a policy, because a server would write `style:` values as attributes.
- **Properties an app may set.** They are read as `var(--name, default)` and never declared by the component, so a class on it wins: `--popover-width`, `--tooltip-width`, `--hover-preview-width`, `--toast-width`, `--toast-bottom`, `--dialog-width`, `--dialog-height`, `--notice-gap`, `--section-gap`, `--list-detail-height`, `--list-detail-padding`, `--list-detail-inset`, `--settings-layout-list-width`, `--settings-layout-top`, `--media-frame-ratio`, `--media-image-width`, `--bar-chart-height`, `--sparkline-width` and `--sparkline-height`. `MediaFrame` writes `--media-frame-ratio` itself from `ratio`, so set one or the other.
- **Hooks for styles and tests.** The root class `hp-<name>`, the `data-*` state attributes and ARIA are stable.
- **Other languages.** Every built-in text is a prop. The component's page lists them under Labels.
- **Links.** `href` values go to `<a>` as given. An app that feeds in untrusted data checks the address first.
- **Tests in a DOM without layout.** After an overlay's first open, after a Dialog or Popover opens in the other form, or after mounting a Dialog or ImageViewer that is already open, wait one `tick()` before `flushSync()`. `delayed()` takes a clock, so no test waits. Compare recorded animations by length: a deep comparison of lists that hold DOM nodes can hang.

## What parts share

- **Fields.** A caps label above the well, a `hint` and an `error` below it. An error is an icon, a text and a red edge, never the edge alone. It is not a live region: on submit the app focuses the first invalid field through `ref`. Hardpoint validates nothing. `labelBeside` puts the label on the well's line; TextArea, ChipField, CheckboxGroup and RadioGroup lack it. `labelHidden` keeps the label as the name only; CheckboxGroup, RadioGroup, Checkbox and Switch lack it.
- **Read-only and disabled.** A read-only well keeps its 3:1 edge, because it still takes focus. Only a disabled one takes the faint edge.
- **Selection.** A chosen box stays black with a titanium edge and mark. A selected row or tab takes a 3 px titanium edge and a faint tint, never a solid fill (the user, 2026-11-09). `.hp-selected` gives an app's own list rows the titanium edge on the inline start and a faint tint; pair it with `aria-current` or `aria-selected`.
- **Rows of choices.** The whole row of a Checkbox or a radio is the target, so its text cannot be selected with a pointer.
- **Groups of options.** Options without a `group` come first, then the groups in order of appearance. A heading stays as written, because it is often user data. Groups never fold: a list that folds is a tree.
- **Overlays.** Menus, lists, popovers and dialogs are bottom sheets below 600 px, and from 600 px anchored panels or centred dialogs. A Dialog or a Popover keeps the form it opened with, so turning a phone loses nothing typed. Sheets and full-screen dialogs stay above the on-screen keyboard, a sheet ignores the tap that opened it, and titles wrap (the user, 2026-11-10). A press-drag-release choice with a mouse does not work in a sheet.
- **First open.** An overlay adds nothing to `<body>` until it first opens, so an app needs no mount gate of its own.
- **Pending.** While `pending`, a part shows neither its empty state nor a placeholder, and a select does not open. A pending state never unmounts a control that may hold focus. Rows or values the app still has stay on screen with `pending` false; `reloading()` marks them stale.
- **History.** No part touches the browser history. For the phone's back gesture the app pushes an entry on open and closes on `popstate`.

## Actions

### Button

**For** an action, or a link that looks like one (`href`). **Does not** fill the line by itself or take a user's text as its label: labels are caps. **Instead** use `Chip` with `onclick` for a saved view a user named. **Decisions:** `tone="danger"` is a red label on a secondary or tertiary button, with a red border on a secondary one, never a red block (the user, 2026-11-13). `attention` alternates slowly between the button's look and its inverse, for the one action something waits on, one per screen (the user, 2026-12-01). It renders a plain element, because a transcript may draw hundreds.

### Menu

**For** actions and options behind a button. Its items are `MenuItem` (an action or a link), `MenuCheckboxItem`, `MenuRadioGroup` with `MenuRadioItem`, `MenuGroup` and `MenuSeparator`. **Does not** have submenus. `label` is fixed text and names no user data; a row action names its row through the trigger's `aria-describedby`. **Decisions:** `anchor` replaces `trigger` for a control whose main job is another one, such as Send with a long press. Tab moves on from the anchor, as on any menu button. When nothing follows it, the menu closes and focus returns.

### Pagination

**For** stepping through the pages of a list. **Does not** list page numbers or slice the rows; the app does that from `page`. Paging never animates. It is the solid group of its view (visual rule 2).

## Fields

### TextField

**For** one line of text, and for numbers, dates and times. **Does not** format or parse: `value` is always the string the browser holds. **Instead** use `TextArea` for several lines. **Decisions:** dates use the browser's own pickers, because Bits UI's date fields write static styles that a strict policy blocks. Number spin buttons are hidden, because they are under 24 px; the arrow keys still step. A search field draws its own clear button, because Chrome on Android draws a bright blue one. The clear fires `input`, then `change`.

### TextArea

**For** several lines of text. It grows from `rows` to `maxRows`, then scrolls inside. **Does not** resize by hand and has no `labelBeside`. **Decisions:** the element is never re-created and its value is written only when it differs, so caret, selection and focus survive any re-render while someone types.

### NativeSelect

**For** one choice from a short fixed list of plain labels. Phones keep their own picker. **Does not** show descriptions or a search. **Instead** use `Select` or `Combobox` for those. **Decisions:** while `pending` a disabled stand-in takes its place, because only `disabled` keeps every phone's picker shut. The app's value stays untouched and still submits.

### Select

**For** one choice from rich options: descriptions, an own `item` snippet, groups. **Does not** have a search box; letters jump to a label. **Instead** use `Combobox` to filter, `NativeSelect` for a short plain list. **Decisions:** the chevron turns while the list is open (the user, 2026-11-09). A tap focuses the trigger before the list opens, so focus is there again when it closes.

### Combobox

**For** finding one value in a long list by typing. **Does not** accept free text: the value changes only by choosing from the list. **Instead** use `ChipField` for typed values, `MultiSelect` for several. **Decisions:** the default filter matches an option's label or its group (`filter` replaces it), and typing scrolls to the first match. On a phone it focuses its search at once, because typing is the task.

### MultiSelect

**For** several values from a list, such as a filter's, with an optional count per option. More than 8 options add a search box (`searchThreshold`). **Does not** show the chosen values as chips: the trigger reads one label or "3 selected". **Decisions:** a chosen value that is missing from `items` is listed first, so it can be cleared. Touch opens the list without the keyboard, because ticking is the common task. Its minimum width keeps the clear button off the middle of the field; size a grid of fields with `--field-min-width`.

### ChipField

**For** a set of typed values, with optional suggestions. **Does not** split on commas ("Berlin, Germany" is one value), and `required` only sets `aria-required`, so the app validates. **Instead** use `MultiSelect` for a closed set of rich options. **Decisions:** text left in the field becomes a value when focus leaves, so Send posts it (the user, 2026-12-23). Text that names a suggestion adds that suggestion's value. Suggestions are a native `<datalist>`: one input, one keyboard, but the browser's look.

### Checkbox, CheckboxGroup

**For** independent choices that apply on submit. `indeterminate` marks a partial set. **Instead** use `Switch` for a setting that applies at once, `RadioGroup` for one choice. **Decisions:** a group is named by a caps `label` the app defines, or by a `legend` as written, such as a question. A group's error sits under it and the boxes keep their edges, because a group has no edge of its own. A single box's edge turns red.

### RadioGroup

**For** one choice from options read side by side, often with a line each. **Does not** lay out sideways. **Instead** use `NativeSelect` for a short list of plain labels. **Decisions:** with nothing chosen, the arrow keys move focus without choosing and Space chooses.

### Switch

**For** an on or off setting that applies at once. The label fills the line and the switch ends it. **Instead** use `Checkbox` in a form that is submitted. The thumb jumps and never slides (motion rule 3).

### Slider

**For** one number where the position matters more than the exact figure. **Does not** do ranges, vertical or right-to-left tracks, and has no `error`. **Instead** use `TextField` with `type="number"` for an exact figure. **Decisions:** the track is plain, because segments would promise steps it may not have. A touch that turns into a scroll puts the value back. With the label beside it the value keeps the width of both ends, so the track never changes length.

### FilterBar

**For** the filter controls over a list, on one row that wraps. **Does not** set widths, hold state or place a RadioGroup or CheckboxGroup, which are lists. **Decisions:** every control lines up on the well, from the top. Bottom alignment would let a hint, an error or a chip under one field push its well up. The bar reads each field's label from its markup (`label.hp-label` as a direct child, `data-label-beside`, `.hp-slider-line`), so a field that changes those must change FilterBar with it.

## Overlays

### Dialog

**For** a task or a question that blocks the page. On a phone it is a sheet, or the full screen with `fullscreen` for a long form. **Does not** leave the page usable behind it. **Instead** use `Popover` for a panel beside a control. **Decisions:** focus starts on Close, or on `initialFocus`. A press outside closes it, except with `fullscreen`, where typed work would be lost.

### Popover

**For** a small panel beside its trigger, such as an explanation or a short form. **Does not** draw an arrow or, from 600 px, a close button; Escape, the trigger and a press outside close it. **Instead** use `Menu` for a list of actions, `Tooltip` for a name. A page control that must show an error belongs in one, because the header row is one control high.

### Tooltip, TooltipGroup

**For** a short text about a control, on hover and on keyboard focus. **Does not** open on touch, so it is never the only way to its text. **Instead** use `Popover` for text a tap must reach. **Decisions:** one tooltip is open at a time on the page. `TooltipGroup` around a toolbar opens the next one at once after the first (the user, 2026-11-10).

### HoverPreview

**For** a larger view of a small thumbnail beside it, while a mouse rests on it or its control has visible keyboard focus. The trigger may sit inside a link or a button, or be that control. **Does not** open on touch, take a press or speak to a screen reader, so it repeats only what the page already says. **Instead** use `Popover` for text or controls of its own, `Tooltip` for a name, `ImageViewer` for a close look on any device. **Decisions:** the panel is `inert` and lets the pointer through, because it often covers the title of the same link, and a press there must follow it. So the pointer cannot rest on the panel; moving off the trigger closes it. Focus waits the same 300 ms as the mouse, so tabbing through a long table loads no image on the way.

### Toaster, toast()

**For** confirming a finished action. Mount one `<Toaster />`, then call `toast()`. **Does not** stack or queue: a new toast replaces the last. **Instead** use `Notice` for a message that stays, and an inline error where something broke; only a failure with no place on screen may toast. **Decisions:** 4 s, or 8 s with an action, held while touched, focused or hidden; a close button and a swipe on touch (the user, 2026-11-11, after first choosing no close button). A toast from a dialog takes no action, because the dialog keeps the keyboard. An app with a fixed bottom bar sets `--toast-bottom`.

### ImageViewer

**For** one image over the whole screen, with zoom. **Does not** page through a gallery or fit a small image to the screen, which would only blur it. Zoom goes to 6 times the fitted size. **Decisions:** no gesture closes it while zoomed, but Escape does, because a key press is deliberate. An image from another origin needs `ondownload`, because browsers ignore `download` there.

## Layout and navigation

### AppShell

**For** the app's frame: a header row, the view, and three to five destinations as a bottom bar or drawer, a rail or a sidebar. **Does not** route or read the current page; `current` is a prop. **Decisions:** the drawer closes on a swipe to the left (the user, 2026-11-10). From 1200 px the controls sit in the header row, which is one control high, so a control that shows a message goes in a Popover or the content, and a search field goes over the content it filters. A destination without an icon may wrap to two lines in the bar and the rail; a long single word needs a wider `--rail-width`.

### ListDetail

**For** a list beside the open item; below `splitFrom` the two take turns. **Does not** draw a divider or reset the item's scroll when another opens. Side by side the app owns focus; stacked, the pane that shows takes focus only if the app has not placed it. **Decisions:** the hidden pane stays mounted, so its state and the list's scroll survive. Inside AppShell use `splitFrom="large"`, because a sidebar and a list leave the item too little room below 1200 px. Side by side nothing moves; an app may fade the item in with `enter()`, but not when a repeating key chose it.

### SettingsLayout

**For** settings in categories, one page each. It follows its own width, not the window's, so it works in a Dialog: list and page side by side from 600 px, in turns below. **Does not** save anything, search or handle keys. **Decisions:** in turns the page and the list move as ListDetail's do (the user, 2026-12-23). Give the Dialog a wide `--dialog-width` and a fixed `--dialog-height`, so it keeps its size between categories.

### Section

**For** a block of a page: title, meta, actions, body, foot. **Does not** draw a frame, a fill or padding, so a Table inside runs its band to the page edge. **Instead of a Card,** group by space: there is no Card (the user, 2026-11-18). **Decisions:** 48 px between sections, four times the gap inside one. A container with a gap of its own sets `--section-gap: 0px`. Every Section is a landmark; `role="none"` drops that on a page with many.

### Tabs, TabNav

**For** panels in one page (`Tabs`), or pages with an address of their own (`TabNav`, plain links). **Does not** go vertical. TabNav has no arrow keys, because its tabs are links. **Decisions:** a panel a pointer chose fades in; one the keys or the app's `value` chose cuts, because a held key repeats. Every Tabs panel stays mounted.

### Steps

**For** showing where someone is in an ordered process. **Does not** respond to a press. **Instead** use `Progress` for a share of work.

### Disclosure

**For** one section that opens and closes. **Does not** close its neighbours; there is no accordion (the user, 2026-11-11). **Decisions:** the height snaps, the content fades in and closing cuts (the user, 2026-11-11). Closed text is still found by the browser's page search where it supports that. In a container without side padding set `--bleed: 0px`.

## Data and display

### Table

**For** rows compared by column. On a phone it is a stacked list set by `stack`; a `wide` table scrolls sideways instead and never stacks. **Does not** sort, page or filter: `bind:sort` reports and the app orders the rows. **Decisions:** no row lines by default; `ruled` adds them for long dense tables. Only the form that shows is mounted, so state inside a cell starts again across 600 px. A `wide` band cannot stay under the page header while the page scrolls. `muted` is for lower-ranked rows, not disabled ones. A column's `description` opens in a Popover, because touch never opens a tooltip.

### KeyValueList

**For** the facts of one record: a caps label column and a mono value column, stacked on a phone. **Does not** edit or truncate; long values break. **Instead** use `Table` for several records.

### Stat

**For** a key figure with a unit and a change. **Does not** lay out a row of stats; the page does. **Decisions:** a number ticks when it changes, never on load, because a count-up hides the value. `tone` colours only the change. `children` in place of `value` shows markup, such as a `Status`.

### Tag

**For** a fixed caps label the app defines, often naming the block under it. **Does not** link, count, take a status colour or hold user data. **Instead** use `Chip` for a data value: a solid block in every row would break visual rule 2.

### Chip

**For** a data value as written, in an outlined block. It can link, act (`onclick`), count, be tentative (dashed), carry a category colour or be removed. **Does not** truncate or come with a row wrapper; a row is a `ul` with an 8 px gap. **Decisions:** the app names the category in a label or a legend, because the chip adds no words for the colour. After a removal focus goes to the next chip, unless the app moved it.

### Status

**For** a square mark and a word in running text. **Does not** colour an idle or informational state: no tone means a muted mark, and there is no blue status (the user, 2026-11-18). **Decisions:** `live` pulses the mark slowly (the user, 2026-11-18). An app that shows one also offers a visible control bound to `<Motion paused>`, because WCAG 2.2.2 asks for a pause.

### Timeline

**For** what happened to a record, in order. **Does not** group by day or load more. The tone colours the square only, so the words must say it. A `key` with `arrivals` lets new events fade in.

### BarChart

**For** a stacked or single series of vertical bars. **Does not** draw grouped or horizontal bars, zoom or animate. **Decisions:** the line above the plot is both legend and readout, never under a finger; at rest it shows the last bar. The plot is one tab stop, because bars on a phone are narrower than a touch target, and every value is in a hidden table. A series takes a `tone` only where it means that status.

### Sparkline

**For** a trend beside a figure, in a line of text, a Stat or a cell. **Does not** draw axes or answer a pointer. **Instead** use `BarChart` where people read values. One line is no category, so its ink is `text`.

### MediaFrame, MediaImage

**For** a hairline frame round an image, a chart or a diagram, and for an image that loads into it. **Does not** frame text. **Decisions:** the frame has no `+` corner marks (the user, 2026-11-26). An image covers its frame, which needs a `ratio`; `fit="natural"` shows it whole at its own size. It fades in over its skeleton, and in the expressive tier it sharpens from a mosaic (the user, 2026-11-11). A failed image shows its `alt`.

### CodeBlock and `.hp-prose`

**For** rendered markdown or cleaned HTML (`.hp-prose` on the container) and the listings and diffs in it (`CodeBlock`). **Does not** parse markdown or clean HTML, and the highlighter is a small scanner, not a parser: an unknown language or a listing over 60,000 characters shows plain; a diff always tints. **Decisions:** kinds of code have colours (the user, 2026-12-22), none of them red, yellow or green, because those mean status and a diff tints its lines with two of them. Own markup takes the `hp-code-*` classes. See Prose below.

## Feedback

### Progress

**For** work with a known share. **Does not** have an indeterminate state. **Instead** use `Spinner` for unknown work, `Meter` for a level. A segment lights only once its whole share is done.

### Meter

**For** a level inside a known range, such as a quota. **Does not** explain its colour: it turns yellow at 80 percent and red at the maximum unless `warnAt`, `dangerAt` or `tone` say otherwise, and the app gives the reason in `valueText` or `detail`. **Instead** use `Progress` for work that is getting done.

### MeterGroup

**For** several `compact` Meters under each other, such as one per account: their labels, bars, values and details line up in columns. **Does not** reach a Meter inside a wrapper; each one is a direct child. **Decisions:** the rows share a subgrid, because a width from the app would be a guess: names, languages and clock formats change it. A compact bar has 10 segments, because 20 would be 3 px wide on a phone. `lead` is a decoration before the label, such as a dot on the one in use, so `label` or `detail` says what it means.

### Spinner

**For** a wait of unknown length, with a label. It shows after 300 ms and keeps stepping under reduced motion. **Does not** stand alone without words. **Instead** use skeletons where the layout is known. Place it at the start of its line: centring puts its pixel glyph between pixels.

### Skeleton, LoadRegion

**For** blocks that mirror the content while it loads. `LoadRegion` swaps them for the content, keeps the status line and holds them 400 ms once they showed. **Does not** shimmer or move focus: when content replaces a focused control, the page moves focus. **Decisions:** the content crossfades in ("i really like the fade", the user, 2026-11-10). Give the snippets' roots no outer margin and keep their layout inside them, because both layers overlap during the fade.

### EmptyState, ErrorState

**For** a view with nothing to show, or one that failed. **Does not** draw a box or an illustration. **Decisions:** an empty state offers one next action. An error says what failed and how to fix it, never an apology. Show an empty state only for data the source has confirmed.

### Notice

**For** a message in the page flow that stays until the app removes it. **Does not** float, and it is no live region by itself: pass `role="status"`, or `role="alert"` when it is urgent. **Instead** use `toast()` for a confirmation, `ErrorState` for a failed view. **Decisions:** it fades in, and only its close button fades it out; an outro on its root would hold the whole old page during a page change. It keeps 12 px under it when something follows; a stack with its own gap sets `--notice-gap: 0px`.

## Helpers

### formatDateTime()

**For** dates and times in one format an app's setting picks. `dateTimePreferences` feeds a NativeSelect or a RadioGroup. **Does not** convert time zones or write relative times. **Decisions** (the user, 2026-11-27 and 2026-11-30): `system` is the browser's language; `day-first` is `27 Nov, 14:05`; `numeric` is `27.11. 14:05`; `iso` is `2026-11-27 14:05`. Fixed formats use 24 hours, and `day-first` month names are English. Times are in the device's time zone. The short shapes add the year only when it is not this year; `iso` always shows it, because `11-05` reads two ways.

### Loadable, reloading(), delayed()

**For** data that may not have arrived. `Loadable<T>` is pending, ready (perhaps stale) or an error. `reloading()` marks a ready value stale and turns anything else pending. `delayed()` turns an indicator on after 300 ms and keeps it at least 400 ms. **Does not** fetch or retry. **Decisions:** there are no constructors or guards, because object literals and `state ===` are as short.

### Motion API (`./motion`)

**For** an app's own motion on Hardpoint's tokens. `<Motion tier="expressive">` marks a rare moment, `<Motion paused>` stops motion that runs by itself. `pop`, `sheet`, `fade` and `drawer` are for overlays, `pane` for a pane the app mounts, `listed` for items of a list, `enter()` for a page or pane already in place. **Does not** include decode-in, flicker or a slide curve. **Decisions:** use `in:listed` and `out:listed` apart, never `transition:listed`, and give no component's root a local outro.

## Prose

`.hp-prose` styles markup the app cannot reach with scoped styles. Every rule is `:where()`, so an app's rule wins.

- **Width.** Blocks do not stop at `--measure`; the container decides, so give it a readable width. Gaps and indents are in `em` and follow the container's text size.
- **Headings** stay as written, never caps: h1 and h2 take the page and section title sizes, h3 to h6 keep the text size and step down in weight, then in ink.
- **Code.** A listing scrolls sideways inside a hairline with no fill, because the hover fill is too faint on black and the band fill too heavy under a long listing. A copy button of the app's own goes in `.hp-prose-code` with the class `hp-prose-copy`, beside the `pre`, so a renderer that replaces the `pre` keeps it. It has a column at the end of the box; in a diff it has a row over the listing, because a column would cut off the line colours.
- **Tables** go in `.hp-prose-scroll`. Every body row has a line, because cells that wrap into several lines need one.
- **Keyboard.** The app adds `tabindex="0"` to scrolling blocks it renders itself. `CodeBlock` does so on its own.

## Tried and rejected

An idea here was built or weighed and dropped. Do not propose it again without new evidence.

| Part | Idea | Why not |
|---|---|---|
| Button | names such as `blink` or `pulse` for `attention` | a prop says why the button calls, not how it looks; those invite decoration |
| Menu | Tab goes back to the anchor | a Tab press always moves forward, as on any menu button |
| Fields | the disabled look for a read-only field | its edge is under 3:1, and the field still takes focus |
| TextField | Svelte's `bind:value` on a number | it hands the app a number or `null` and empties the box while `1.` is typed |
| NativeSelect | `aria-disabled` while pending | phones still open their picker |
| Combobox | keep the list's scroll while typing | the highlight went to an option in view, not to the first match |
| MultiSelect | one Bits UI part for both forms | Select keeps the keys on its trigger, so a search box would lose the arrows; each form has its own root |
| MultiSelect | Clear inside the list | in the short form Tab closes the list before it reaches Clear |
| ChipField | a Combobox for suggestions | a second search input on a phone, and Enter could mean the text or the highlight |
| Slider | reserve the value's width in `ch` | a percent sign is wider than a digit |
| FilterBar | a component for a grid of fields | the token `--field-min-width` and one line of CSS do it |
| Dialog, Popover | follow the window width while open | turning a phone rebuilt the content and lost what was typed |
| Sheet | drag to expand | it opens at up to half the screen and its body scrolls |
| Tooltip | one provider per tooltip and nothing more | two could be open at once |
| HoverPreview | Bits UI's `LinkPreview` | it makes the link a `button` with a dialog, hears focus on the trigger only and holds the pointer over what lies under it |
| Toast | the 4 px `pop` of a menu | nobody saw it at the edge of a phone |
| ImageViewer | fetch a `data:` image to save it | a strict `connect-src` blocks it, so it is decoded in place |
| AppShell | set scroll padding from script | a CSS rule works before hydration and an app can override it |
| ListDetail | reuse `--drawer-width` for the list; own the history | the two widths are separate decisions; history belongs to the app |
| SettingsLayout | repair focus a task later, as ListDetail does | in a Dialog the focus trap moves first |
| Section | a snippet for notices | Notice's own bottom margin also covers a dialog, a table detail and the top of a page |
| Tabs | a hover fade | it also ran when an arrow key left a tab under a resting pointer |
| Disclosure | animate the height | layout never transitions; the user chose a snap with a fade (2026-11-11) |
| Table | sort the rows itself | it would sort only the page it was given |
| Table | a third press that removes the sort; a direction button beside the phone's sort select | the app can clear `sort`; one select shows every order at once |
| Table | paint the header fill on each cell | fractional cell edges left a 1 px seam |
| Chip | a `--chip-max-width` property | a percentage in `min()` counts as none while a flex row measures its items |
| Status | pulse the hue | a change of hue reads as a change of status |
| BarChart | a tab stop per bar; a `slider` or `listbox` role; a scaled drawing | bars are narrower than a touch target; the role would promise an input; scaling blurs the edges |
| MediaImage | read the pixels for the mosaic | slow on a phone, and images from another origin cannot be read |
| LoadRegion | fade the whole region in | parts shown in both layers blinked |
| Notice | an outro on its root; a floating dock | it holds the old page on screen; no second app needs a dock yet |
| Prose | a fill or zebra rows | too faint or too heavy; row lines do the job |
| CodeBlock | a highlighter package; two inks only | a small scanner is enough; the user wanted colour (2026-12-22) |
| `formatDateTime()` | the browser's language only | a phone showed the US format with no way to change it |
| Loadable | constructors and guards | object literals and `state ===` are as short |
