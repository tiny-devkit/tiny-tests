# Tiny Dual-Renderer Parity Demo

面向 **WeChat（WebView + Skyline 双渲染模式）** 与 **Tiny（WebView + Skyline）** 对拍的统一基准工程，覆盖 Tiny WebView 当前已支持的全部 39 个内置组件标签（31 个原子用例，按 `P0`–`P3` 分级）。

## 设计约定

1. **单一真相源**：每个组件的测试内容全部写在 `components/cases/<id>/`（均开启 `styleIsolation: "isolated"`）。
2. **双渲染器薄壳页**：
   - `pages/webview/<id>/index`：声明 `renderer: "webview"`，使用原生导航栏与页面滚动。
   - `pages/skyline/<id>/index`：声明 `renderer: "skyline"`、`navigationStyle: "custom"`、`disableScroll: true`，外包轻量 `<nav-bar>` 与根 `<scroll-view scroll-y>`。
3. **无全局侵入式 reset**：禁止改写 `view / text / button / scroll-view` 的默认 `display`，每个容器按需显式声明 `display: flex; flex-direction: row | column; box-sizing: border-box;`。
4. **开启现代隔离配置**：`app.json` 固定启用 `lazyCodeLoading: "requiredComponents"`、`style: "v2"`、`componentFramework: "glass-easel"`、`glassEaselWebview: true`，以及 `rendererOptions.skyline`（`defaultDisplayBlock: true`、`defaultContentBox: true`、`tagNameStyleIsolation: "isolated"`）。

## 在微信开发者工具中使用

直接用微信开发者工具打开 `parity-demo`（位于 `tiny-devkit/tiny-tests`，确保基础库与 `project.config.json` 配置一致且已开启 Skyline 渲染调试），首页每一行均提供 **WebView** / **Skyline** 两个直达入口，无需修改配置即可实时切换对拍。

## Canvas 验证

在首页 P3 选择 WebView 或 Skyline。两项用例都先提交静态首帧，再调用画布节点的 `requestAnimationFrame`，因此可以分别判断上下文、绘制与动画是否正常。

| 页面 | 预期画面与操作 |
| --- | --- |
| `pages/{webview,skyline}/canvas/index` | 绿矩形、蓝圆、3px 橙色三角轮廓和文字。紫球横移 120 帧，右下角出现 `/assets/sample-photo.png`。清空后画面应保持空白，重绘后编号递增并重新播放。 |
| `pages/{webview,skyline}/canvas-webgl/index` | WebGL 在深蓝底上绘制彩色四面体，开启深度测试并旋转 120 帧。重新测试应从头播放。 |

核对可见图形和状态文字。已提交仅代表调用完成，帧数仅统计回调，图片状态在 3 秒内没有收到加载或错误回调时提示超时。建议在动画中途和结束后各截图一次。
