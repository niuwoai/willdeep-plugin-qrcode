# 方码 · WillDeep 二维码插件

把网址或一段文字生成二维码，也可以直接粘贴截图识别内容。图片和文字留在本机，不需要 AI 服务或网络。

![生成并预览二维码](docs/create.png)

## 安装

在 WillDeep Desktop 或本机 Web 端打开「插件中心」，粘贴以下仓库名，点击安装。核对权限后批准并启用。

```text
niuwoai/willdeep-plugin-qrcode
```

仓库已包含可安装的 [dist](dist/) 目录。下载源码后也可以在仓库根目录运行 `willdeep plugin install ./dist`，然后到插件中心启用。

## 生成二维码

输入网址或文字，预览会自动更新。可选 5 种颜色和 3 档容错级别。空输入时显示带标记的示例，点击「填入示例」可以试用。点击图片放大，或点「识别此图」核对内容。

普通 WillDeep 插件页限制自动下载。可在放大后使用系统图片菜单保存，具体选项取决于 WebView。需要直接下载 PNG 时，可在浏览器单独打开本地 `dist/ui/index.html`。

## 识别二维码

![识别图片并复制结果](docs/read.png)

- 选择 PNG、JPEG 或 WebP 图片，也可拖入图片或按 ⌘ V / Ctrl + V 粘贴截图。在生成页粘贴图片会自动切换到识别页。
- 一次读取一张图中的一个二维码。文件上限 12 MiB，图片上限 2400 万像素。遇到多码、过小或模糊的图片，先裁剪目标区域再试。
- 可以复制文字，也可以将结果送回生成页。网址按纯文本展示，不会自动打开。

## 权限和隐私

唯一声明的权限为 `clipboard.write`，仅用于点击「复制文本」时写入结果。插件通过用户主动触发的粘贴事件获取图片，不轮询剪贴板。所有内容只在当前页面处理，插件不持久化输入、图片和结果。二维码本身不加密，请谨慎分享。

## 开发与测试

使用 Node.js 22.12 以上版本与 Yarn Classic。浏览器验收使用本机 Chrome，也可通过 CHROME_PATH 指定 Chromium 可执行文件。

```sh
yarn install --frozen-lockfile
yarn test
yarn build
yarn test:browser
```

也可用 `ruby scripts/test.rb` 执行两类测试并在 reports/ 生成 JSON 和 Markdown 结果。浏览器测试模拟宿主桥，在沙箱中验证真实构建产物。修改代码后同步更新版本、变更记录及 dist。

[设计与限制](PRODUCT_OVERVIEW.md) · [变更记录](CHANGELOG.md) · [第三方许可](dist/ui/licenses.txt) · [WillDeep 插件开发 Skill](https://github.com/niuwoai/willdeep-plugin-dev)
