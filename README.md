# qianjue-leo

独立个人站预览。用浏览器打开 index.html，可离线运行，无构建步骤。文字和结构在 index.html，样式在 style.css，粒子由 space.js 生成，菜单交互在 site.js。浏览器不支持 WebGL 时显示对应的静态画面。

追问在当前页面保存回答，刷新后清空。导出的文本只保存在访客设备上。上线前请核对介绍、邮箱和作品，并按需移除 noindex。

## 写作工作台 · 陪我写作的工作台

在首页「交互作品」第一张卡片打开，也可以直接打开[介绍页](projects/xiezuo/index.html)。工作台只在本机自用，没有开源，介绍页只做展示。演示用的是《企业级 RAG 全链路决策指南》的标题、大纲和配图（`projects/xiezuo/img/`），对话和体检内容是示意，页面上标了「演示」。规则数、信息源数取自 2026-12-17 工作台数据，之后要更新得手动改。

单文件版 Leo.html 同样包含这个介绍页，执行 `node bundle.cjs` 时一并打包。

## 纸间 · 公众号排版

在首页「交互作品」中打开「纸间」，也可以直接打开 [独立编辑器](projects/zhijian/index.html)。首次进入显示写作示例。可导入 1 MB 以内的 Markdown 或纯文本文件，切换「长文阅读」和「产品复盘」，调整字号、行距、主题色，再复制富文本到公众号后台。发布前请在后台预览。

正文与设置保存在当前浏览器的 localStorage 中。同一地址只保留一份草稿。单文件版与独立编辑器用本地文件方式打开时，存储空间可能不同。换浏览器、移动文件或清理缓存前，请先导出 Markdown。保存失败时仍可导出。图片只显示替代文字，不加载外部资源。

在项目根目录执行 `node bundle.cjs` 可重新生成包含编辑器的单文件版 [Leo.html](Leo.html)。打包不需要安装依赖。编辑器使用随附的 markdown-it 15.1.0 浏览器版，见[第三方许可](projects/zhijian/vendor/LICENSES.txt)和 [REA 复现记录](projects/zhijian/REA.md)。

## 百搭剪辑 · AI 视频工作流

在首页「交互作品」中打开「百搭剪辑」，也可以直接打开[介绍页](projects/baida/index.html)。这是长录像转竖屏短视频、定时发布、数据复盘的开源工作流介绍，项目代码在 [Leo-qianjue/video-clip-sop](https://github.com/Leo-qianjue/video-clip-sop)。介绍页取自该仓库的 `docs/index.html`，作者与仓库链接已改为本站，并加了返回作品的入口。仓库更新后，可用新的 `docs/index.html` 替换并重新改这几处链接。

单文件版 Leo.html 同样包含这个介绍页，执行 `node bundle.cjs` 时一并打包。

## 思考随笔 · 文章

首页「思考随笔」列的都是已发表的文章，每篇一个独立页面，放在 `notes/<名字>/index.html`，配图在各自的 `img/` 里，样式在 `notes/note.css`。

- ade：同时开三个 AI 写代码，编辑器就不够用了（公众号，2026-12-10）
- agent：2026 Personal Agent 全景拆解（公众号，2026-12-09）
- prompt：提示词越长越专业？GPT-5.5 说不是（人人都是产品经理，2026-04-30）
- codex：Codex 比 Claude Code 强在哪？（人人都是产品经理，2026-04-29）

正文取自 2026-12-17 的原文页面，去掉了平台加的导读、题图和版权尾注，每篇末尾附原文链接。原文改过后要手动同步。新增文章时，照现有页面复制一份，并在首页列表和 bundle.cjs 的列表里各加一条。

单文件版 Leo.html 同样包含这四篇，执行 `node bundle.cjs` 时一并打包，配图会让文件变大。

## 素材

- [Instrument Serif Italic](https://github.com/google/fonts/tree/main/ofl/instrumentserif)，采用 SIL OFL 1.1，见 OFL.txt。
