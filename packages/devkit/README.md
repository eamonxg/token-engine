# @eamonxg/luci-theme-devkit

Mechanism shared by [luci-theme-aurora](https://github.com/eamonxg/luci-theme-aurora)
and [luci-theme-shadcn](https://github.com/eamonxg/luci-theme-shadcn), the way
[@eamonxg/luci-theme-tokens](https://github.com/eamonxg/luci-theme-tokens)
shares their colour model: **the mechanism lives here, the identity stays in
the theme.** A theme keeps its name, media directory, menu module, templates,
budgets and brand; it takes the machinery from this package.

This first release carries the piece that had already been copied and had
started to drift: the same-document router.

## Layout

```
runtime/router.js     the router — no theme name in it, the upstream candidate (docs/router.md)
runtime/patches.js    page-scoped patch loader; spliced into the shipped file at build time
runtime/splice.js     the splice (pure), shared by the Vite plugin and the tests
vite/router.js        luciRouter({ name }) → serves and builds resources/router-<name>.js
test/                 router, patches and splice tests (node:test, no dependencies)
docs/router.md        design, invariants, measurements
```

## The router's theme contract

| the theme provides | where |
|---|---|
| `data-luci-shell` on every stylesheet its header renders | `header.ut` |
| `data-luci-node-css` on the `dispatched.css` link | `header.ut` |
| `data-luci-patch` on the patch `<link>`/`<script>` tags it renders, and `body[data-patches]` listing every installed patch file | `header.ut` |
| `body[data-asset-version]` (`{# PKG_VERSION #}`) so links the router adds carry the same `?v=` | `header.ut` |
| `#maincontent` (focus target, `tabindex="-1"`), `#tabmenu`, and the region between `#tabmenu` and a trailing `<footer>` child | `header.ut` / `footer.ut` |
| styles for `#luci-nav-progress`, `#luci-nav-status` (`sr-only`), `.view-staging`, `#view.view-leaving` | theme CSS |
| `L.require('router-<name>')` from the footer, after the menu module, when `window.navigation` exists | `footer.ut` |
| a menu module named `menu-<theme>` (theme = `basename(L.env.media)`) exposing optional `syncRoute()` and `closeSurfaces()` — the router derives the name, requires it, and calls them on each navigation; no listener to write | `menu-<name>.js` |
| JS patches registering `window.luciPatches[stem] = { mount, unmount }` and mounting once at evaluation | `patches/*.js` |

`luci-navigate` fires after the outgoing view is torn down, with `L.env`
already pointing at the destination and nothing rendered yet;
`luci-navigated` fires after the swap is committed. Both carry the resolved
route as `detail`: `{ request, path, segs, args, node, className, url, template }`.

Everything else — resolution, teardown, polling, the foreign-sheet gate,
template shells, prewarm, progress, titles, inner-scroller restoration — is
the router's own and identical for every theme.

## Adopting it in a theme

1. `.dev/package.json`: add `"@eamonxg/luci-theme-devkit": "^0.1.0"` to
   `devDependencies` (while developing the devkit itself:
   `"link:../../luci-theme-devkit/packages/devkit"` with the repositories side by side).
2. `.dev/vite.config.ts`: `import { luciRouter } from
   "@eamonxg/luci-theme-devkit/vite/router";` and put
   `luciRouter({ name: "<name>" })` in `plugins` before the theme's own
   serve plugin; drop the theme's `router-<name>.js` entry from its dev
   `jsRoutes`.
3. Delete `.dev/src/resource/router-<name>.js` and `.dev/tests/router.test.js`
   (the tests live here now).
4. Rename the markers: `data-<name>-shell|patch|node-css` → `data-luci-*`,
   `#<name>-nav-status|progress` → `#luci-nav-*`, `window.<name>.patches` →
   `window.luciPatches`, `dataset.<name>Started` → `dataset.luciStarted` —
   in `header.ut`, the CSS, `patches/*.js`, the bench harness and the docs.
5. `menu-<name>.js`: keep `syncRoute()` and `closeSurfaces()` — the router
   finds the module as `menu-<basename(L.env.media)>` and calls them itself;
   no navigate listener is added.
6. `pnpm test && pnpm build`; the built `resources/router-<name>.js` replaces
   the theme's own. Verify on a device with the theme's `bench-router.mjs`.

The footer line does not change. When luci-base ships this router, the theme
changes `router-<name>` to `router` there and drops the plugin.

## Versioning

Independent semver. Renaming a marker, an id, the registry or an event, or
changing an event's `detail`, is **major**; a new plugin or runtime file is
**minor**; fixes are **patch**. Tag `devkit-vX.Y.Z` (matching this package's
`package.json`) and push — the repository's CI tests and publishes with its
`NPM_TOKEN`.

## Not here yet

The rest of the duplicated `.dev/` machinery — the Vite preset (CSS entries,
patch aliases, local serve, mock pages, `.ut` sync), `setup`/`clean`, the
bench harness, the shared log-viewer patch and the Claude Code plugin — is
planned to move here in the same shape: theme name and paths from one
`luci-theme.config.js`, everything else from this package.
