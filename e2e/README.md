# End-to-end fixtures

Mini-program fixtures that exist only to drive the acceptance gate (and local
debugging of it). Upstream/WeChat-derived demos stay in `apps/`.

| Fixture | Used by |
| --- | --- |
| `demo` | P0 gate (`runBrowserAcceptance`): engine, built-in components, navigation, canvas diagnostics |
| `wechat-parity` | WXS / component-semantics parity scripts (`pnpm parity:wechat:*`) |
| `api-probe` | API probe stage (`runApiProbeAcceptance`): storage, fs, canvas, worker, network, pickers, audio, scanner failure, map context |
| `custom-tab` | Custom `tabBar` (`tabBar.custom: true`, `custom-tab-bar/index`, `getTabBar()`, `switchTab`) |

## Discovery

`scripts/lib/fixtures.mjs` scans `apps/*` and `e2e/*` and returns one
entry per fixture directory. The id is the directory name and must be unique
across both roots. `pnpm compile` (`scripts/build/compile-apps.mjs --all`),
`pnpm check` (`scripts/checks/check-fixture-platform.mjs`), and
`pnpm accept:browser` all use that discovery, so moving a fixture between the
roots needs no registry edits.

## Rules

- Same platform baseline as `apps/`: `renderer: "webview"`,
  `componentFramework: "glass-easel"` in `app.json`, and the pinned `libVersion`
  in `project.config.json`.
- Keep fixtures deterministic: the gate runs them in headless Chrome and asserts
  exact result lines.
- Interactive steps may rely on Playwright (`filechooser` / hidden file input),
  but the page itself must report failures through rendered text so a failed
  step shows up in the stage error.
