# Test host

Standalone Vite host for running compiled test mini programs with the Tiny runtime.

It contains no mini-program source. The compiler writes each fixture to
`host/generated/apps/<id>/generated`, with a `host/generated/apps.json`
registry; the host selects one fixture with `?app=<id>` and boots the
service/render iframes, with one render iframe per page. It is intentionally
UI-less, unlike the debugger in `tiny-devkit/tiny-devtool` (`web/`).

The browser host has no single-render fallback: every page owns a render iframe,
and only that page's transitive styles are registered in the frame. P0 exercises
app/page/component scoping, built-in host styling, private built-in internals,
and external-class entry points such as `placeholder-class`.

```bash
pnpm compile:demo        # e2e/demo -> host/generated/apps/demo
pnpm compile             # every fixture -> the same tree (gate path)
pnpm dev                 # compile demo + Vite on :5173
pnpm dev:wechat-demo     # compile the WeChat subset + Vite on :5174
```

- `src/host.ts` mounts each fixture through `@tiny-devkit/web-sdk` and exposes
  `window.__tinyRuntime` with the diagnostics/storage surfaces Playwright reads.
- `src/test-app.ts` reads `generated/apps.json`, resolves `?app=` (default: the
  first registry entry) and loads that fixture's manifest.
- `index.html` is the only entry document. The SDK embeds the service/render
  thread documents and builds a unique blob URL per render page.
- The Vite dev server serves `/generated` as raw static files, so CSS and JS
  artifacts reach the SDK the same way a production static host would serve them.
- Use `?app=<id>` to pick a fixture and `?path=pages/...` to boot a specific page.
- `host/generated` is gitignored and rebuilt by `pnpm compile:demo` / `pnpm compile`
  (or `pnpm accept:browser`, which compiles every fixture once).
- This host is driven by `pnpm accept:browser` (P0, mini, Taro, WeChat demo,
  and API probe stages running concurrently against their own `?app=`).
