# Hardpoint

Hardpoint is a Svelte 5 design system on [Bits UI](https://www.bits-ui.com/). Its look and motion come from Dan Neuenhaus's MONOLITH reel, adapted for ordinary apps: AMOLED black, titanium ink, the Geist type family, square solid blocks for actions and tags, banded tables of mono data, and expressive motion only where an app asks for it. Bits UI supplies the behaviour and accessibility; Hardpoint supplies the look and the motion.

It works on desktop and on phones: 44 px touch targets on coarse pointers, 16 px inputs, bottom sheets on compact widths that stay above the on-screen keyboard, and safe-area insets. Dark is the default theme, and a light theme is built in. Status colours (red, yellow, green) mean status only, other hues tell data categories and the parts of code apart, and no hue is a brand colour.

The package imports nothing from SvelteKit, so plain Svelte apps can use it. The three CSS files are framework-free, so apps without Svelte can use the tokens and base styles.

## Components

- Actions and forms: `Button`, `TextField` (text, search, number, date and time types), `TextArea`, `NativeSelect`, `Select`, `Combobox`, `MultiSelect`, `ChipField`, `Checkbox`, `CheckboxGroup`, `RadioGroup`, `Switch`, `Slider`.
- Overlays: `Dialog` (centred, bottom sheet or full screen), `Popover`, `Menu` (opened from its own trigger, or from a control with another job) with `MenuItem` (an action or a link), `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`, `MenuGroup` and `MenuSeparator`, `Tooltip` with `TooltipGroup`, `HoverPreview` (a larger view beside a thumbnail, for mouse and keyboard), `Toaster` with `toast()`, and `ImageViewer` (one image full screen, with pinch zoom).
- Navigation and layout: `AppShell` (header, bottom bar or drawer, rail or sidebar), `ListDetail` (a list beside the open item, one pane at a time on narrow screens), `SettingsLayout` (settings in categories, one page per category, with a way back to the list on narrow screens), `FilterBar`, `Section`, `Tabs`, `TabNav` (route tabs), `Steps`, `Pagination`.
- Data and display: `Table` (sortable columns, wide scrolling grids, expandable rows), `KeyValueList`, `Stat`, `Tag`, `Chip`, `Status`, `Timeline`, `BarChart`, `Sparkline`, `MediaFrame` with `MediaImage`, `Disclosure`, and `.hp-prose` in `base.css` for rendered markdown, with `CodeBlock` for its listings and diffs. Five category colours (`--category-1` to `--category-5`) mark data categories in charts and legends.
- Feedback: `Progress`, `Meter`, `MeterGroup`, `Notice`, `Spinner`, `Skeleton`, `LoadRegion`, `EmptyState`, `ErrorState`.
- Formatting: `formatDateTime()` writes dates and times by an app's format setting (the browser's language, day first, numeric or ISO), with `dateTimePreferences` to build that setting from.
- Pending data: `Loadable<T>` for data a source has not confirmed yet, `reloading()` to keep a shown value while it loads again, and `delayed()` for an indicator that waits 300 ms before it shows and stays at least 400 ms once shown (`skeletonDelayMs`, `skeletonHoldMs`). Table, Stat and the select fields take `pending`.

The source is on GitHub at [MYSTRAVIL/hardpoint](https://github.com/MYSTRAVIL/hardpoint), with a showcase app that has a docs page for each component, the foundations, the motion tokens and a specimen app.

## Install

```sh
npm install @mystravil/hardpoint
```

Svelte 5.57 or newer is a peer dependency. Bits UI comes with the package.

## Use

```js
import '@mystravil/hardpoint/fonts.css';
import '@mystravil/hardpoint/tokens.css';
import '@mystravil/hardpoint/base.css';

// Svelte components
import { Button, Dialog, Table, Pagination, TextField, toast } from '@mystravil/hardpoint';
// Motion: <Motion tier="expressive"> for infrequent moments, and the overlay transitions
import { Motion, useMotion, pop, sheet, fade, drawer } from '@mystravil/hardpoint/motion';
```

Skip `fonts.css` if the app already serves Geist.

The theme is an attribute on `<html>`: `data-theme="light"`, `"dark"` or `"system"` (follows the device). Without it the theme is dark. Set it before first paint, and set `<meta name="theme-color">` to the canvas colour, `#000000` for dark and `#f7f5f0` for light.

## Docs

`docs/components.md` ships in the package: what each part is for, what it does not do and what to use instead, for a person or an agent that looks for the right one. The design docs are in the source repository's `docs/` folder: `BRIEF.md` is the spec, with the rules of the look and their reasons; `ux-research.md` holds the UI/UX research and standards behind the app and phone rules; `elements-da3.md` and `measurements-da3.md` measure the reference reel, whose frames stay out of the public repository. `CHANGELOG.md` in the package lists the changes in each version.

## Develop

```sh
npm install
npm run dev      # showcase app in src/routes
npm run check    # svelte-check; no SvelteKit imports, static style attributes or colour literals in src/lib; then npm run test
npm run test     # unit tests in tests/ on Node's test runner
npm run build    # showcase build, then svelte-package and publint into dist/
npm run audit -- --serve # targets, overflow, 16px inputs, contrast, focus and axe-core on every route and open overlay at four viewports, dark and light
npm run shot -- /foundations shots/f.png --serve # screenshot with console-error check; also --w, --h, --touch, --full
npm run consumer # pack the package and test it in consumer/, a Vite app without SvelteKit, under style-src 'self'
```

`src/lib` is the library. `src/routes` is the showcase.

`.github/workflows/release.yml` runs `check`, `audit -- --serve --motion`, `build` and `consumer` on every push to `main` and every `v*` tag. A tag then publishes the tested tarball to npm through trusted publishing, with provenance.

## Licence

The code is MIT licensed (`LICENSE`). The fonts are not: Geist, Geist Mono and Geist Pixel Square ship in `dist/fonts` under the SIL Open Font License 1.1 (`OFL.txt`, `OFL-geist-pixel.txt`).
