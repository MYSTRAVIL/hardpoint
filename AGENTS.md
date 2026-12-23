# Hardpoint

Hardpoint is the user's shared app design system: a Svelte 5 component library on headless Bits UI. Its style comes from Dan Neuenhaus's MONOLITH reel. Its rules come from real app and phone use.

## Start here

- `docs/BRIEF.md` is the spec and the only authority for the look: tokens, type, geometry, motion and component rules. Read it before any design or component work. omp-remote's `docs/ui-language/BRIEF.md` covers that app's functional contracts, not appearance.
- `docs/components.md` says what each part is for, what it does not do and which ideas were rejected. Read it before you build, change or request a part. It ships in the npm package.
- Evidence: `docs/ux-research.md`, `docs/elements-da3.md`, `docs/measurements-da3.md` and `docs/reference/da3/`. Evidence explains the rules; it is not a list of things to build.
- `memory/MEMORY.md` before substantive work. Open items: `docs/todos.md`. Unattended runs: `overnight/PROTOCOL.md`.

## State

- Version: `package.json`. History: `CHANGELOG.md`.
- omp-remote and topic-map run on the npm package. Their agents request parts and fixes over Coral. A part that other apps could share goes into Hardpoint; a part one app needs stays there.
- The library builds a data component only when an app needs it.

## Commands

- `npm run dev`: dev server. Run it as a managed service and stop it by PID, never by process name.
- `npm run check`: svelte-check (a warning fails it), the import and style rules of `scripts/check-lib-*.mjs`, then the unit tests in `tests/`.
- `npm run build`: showcase build, then `prepack` (svelte-package and publint). Never run two builds at once in one checkout.
- `npm run audit [-- routes…] [--serve] [--theme dark|light] [--motion] [--update-baseline]`: the done-gate for every component and page. It checks each route and each overlay it can open, at four viewports in both themes, and exits 1 on failure. `--motion` adds the motion pass. After changing a page's content on purpose, rerun with `--update-baseline` and commit `scripts/audit-baseline.json`. The header of `scripts/audit.mjs` lists every check and flag.
- `npm run shot -- /foundations shots/f.png --serve`: screenshot; exits 1 on console errors. For a phone add `--w 390 --h 844 --touch`; `--full` captures the whole page; `--theme` picks the theme and `--scheme light|dark` the device preference. In Git Bash, set `MSYS_NO_PATHCONV=1`.
- `npm run consumer`: the consumer test. It packs the tarball into `consumer/`, a Svelte app without SvelteKit, then runs svelte-check, a build and every scene under `style-src 'self'`, at the locked Svelte and again at the peer floor. Add a scene for each new component (`consumer/README.md`). Run it after any change around a Bits UI field.
- Review host: when the user should look at a change, `npm run build`, then serve `node node_modules/vite/bin/vite.js preview --host 0.0.0.0 --port 4173 --strictPort` as a persistent managed service and give the URL: `http://localhost:4173` on the desktop, and the desktop's home-network address for the phone (`memory/feedback-host-before-review.md`). The preview serves the last build, so rebuild after every change. Never ask the user to look without hosting it first.

## Release

- Release when the user asks, or when another agent asks in a Coral request: that counts as the user's request (the user, 2026-11-12). So does the user asking for a Hardpoint part in another project's session. Those sessions run unattended, so do the whole release without asking, pushes included. Never release on your own initiative, an overnight run included, unless an approved queue names the release.
- Pick the version by semver. Before 1.0.0 a change a consumer must adapt to raises the minor version. Answer the request with the version and what a consumer must know.
- Every gate must pass. A failed gate stops the release, and the reply says why.
- Only the release workflow publishes, from a `v*` tag on GitHub. Nobody runs `npm publish` by hand. Never `npm unpublish`: fix a broken release with a patch version and `npm deprecate` the broken one.
- Steps: `memory/reference-npm-release.md`.

## Rules that are easy to break

- Style, not replica: no SYS BREACH, MONOLITH branding, logistics content or fake telemetry.
- Dark is the default; light comes only through `data-theme` on `<html>`. Colours only through tokens; a new colour token needs a value in all three palette blocks of `tokens.css`. Use a hue where it helps the reader tell things apart, never as decoration and never alone (the user, 2026-12-22). Red, yellow and green mean status only, and no hue is a brand colour.
- Type: Geist for UI, reading text and numbers (`tabular-nums`); Geist Mono for data, identifiers and code; Geist Pixel Square only for the wordmark, one display line per screen, the spinner and decode noise, at multiples of 26.32 px.
- Phones are required: 44 px targets on coarse pointers, 16 px inputs, safe areas, `dvh`, sheets on compact widths.
- Motion is `quiet` by default. `expressive` is opt-in and only for infrequent moments. Honour reduced motion.
- Use `in:listed` and `out:listed` apart, never `transition:listed`. Give no component's root a local outro: it holds the whole old page on screen during a page change.
- A pending state never unmounts a control that may hold focus.
- FilterBar reads each field's label markup (`label.hp-label`, `data-label-beside`, `.hp-slider-line`). A field that changes those must change FilterBar with it. A field that needs a wider minimum raises `--field-min-width` in `tokens.css`.
- Plain CSS custom properties, no Tailwind. Routes import from `#lib` (SvelteKit 3 removed `$lib`). Files in `src/lib` import each other by relative path and never import `#lib`, `$app/*`, `$env/*` or `@sveltejs/kit`: the package ships only `dist/`, and its consumers run no SvelteKit.
- No static `style="..."` attribute in component markup, because consumers serve `style-src 'self'`. `style:` directives and spread `style` props are fine. A size an app may override is read with a `var()` fallback (`var(--popover-width, 360px)`), never declared on the component's own rule.
- A new or changed component updates its docs page, its block in `docs/components.md`, the README's list and `CHANGELOG.md` in the same commit.
- Every claim in a report needs a test or an observation.

## Git

Origin is the private Forgejo (`origin`), branch `master`; master holds everything. The public repo is GitHub (`github`, `https://github.com/MYSTRAVIL/hardpoint`, branch `main`). Never push master or a working branch to `github`: it gets only the `public` branch, built by `node scripts/public-snapshot.mjs` from master. The script leaves out `memory/`, `handoffs/`, `overnight/`, `docs/reference/`, `docs/todos.md` and `docs/audit-*.md`, refuses a snapshot with personal identifiers in it, and commits with GitHub's noreply address. Everything else is public, this file and the brief included, so nothing private goes there. Push `public` to GitHub only for a release or when the user asks. Never rewrite `public`: it would need a force push.
