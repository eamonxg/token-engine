# luci-theme-devkit

One repository for the mechanism shared by
[luci-theme-aurora](https://github.com/eamonxg/luci-theme-aurora) and
[luci-theme-shadcn](https://github.com/eamonxg/luci-theme-shadcn): the theme
keeps its identity (name, media directory, menu module, templates, budgets,
brand); the machinery comes from here as two independently versioned npm
packages.

| package | what | consumers |
|---|---|---|
| [`@eamonxg/luci-theme-tokens`](packages/tokens/) | OKLCH design-token engine, the Aurora token model, prebuilt `dist/` artifacts | luci-theme-aurora (`tokens.css`), luci-theme-shadcn (`/engine`, `/emit`), luci-app-aurora-config (vendors `dist/`) |
| [`@eamonxg/luci-theme-devkit`](packages/devkit/) | the theme-neutral same-document router, its page-scoped patch loader, the Vite plugin that ships them | luci-theme-aurora, luci-theme-shadcn |

## Development

```sh
pnpm install
pnpm -r test          # every package; or: pnpm --filter ./packages/devkit test
```

## Releases

Each package has its own semver and its own tag prefix:

```sh
# bump packages/<name>/package.json, commit, then
git tag tokens-v2.1.0   # or devkit-v0.1.0
git push origin tokens-v2.1.0
```

`.github/workflows/publish.yml` maps the prefix to the package, checks the tag
against its `package.json`, runs its tests and publishes it with the
repository's `NPM_TOKEN`; a version that is already on the registry is skipped.
