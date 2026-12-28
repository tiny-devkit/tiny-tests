# tiny-tests

Conformance mini-program fixtures, Playwright browser acceptance harness, and WeChat 3.17.5 parity scripts for the [Tiny](https://github.com/tiny-devkit/tiny) mini-program engine.

> **Local development**: `@tiny-devkit/*` packages are not published to public npm. Clone and bootstrap sibling repositories via [`tiny-devkit/workspace`](https://github.com/tiny-devkit/workspace) (`pnpm bootstrap`) before running compilation or acceptance scripts.

## Layout

- `apps/` — upstream-derived mini-program fixtures (`taro3-todo`, `wechat-demo`, `echarts`, `vant`, `weui`, `weapp-vite`, `weapp-vite-native`)
- `e2e/` — local end-to-end fixtures (`demo`, `api-probe`, `wechat-parity`, `custom-tab`)
- `parity-demo/` — dual-renderer (WebView + Skyline) parity fixture
- `host/` — standalone Vite browser host mounting fixtures through `@tiny-devkit/web-sdk`
- `scripts/` — fixture discovery, compilation, platform/gallery/parity checks, Playwright browser acceptance gate, and WeChat 3.17.5 parity scripts

## Commands

```bash
pnpm check                 # check fixture platform config, API gallery coverage, and parity-demo
pnpm compile               # compile all 11 WebView fixtures into host/generated/apps/<id>/generated
pnpm accept:browser        # run checks, compile all fixtures, and run Playwright browser stages
pnpm dev                   # compile demo and launch test host on :5173
pnpm parity:probe          # compile wechat-demo and probe every page in headless Chrome
```
