# 纸间复现记录

[原作 KANG 的项目介绍](https://www.kangkangpm.com/projects/zhijian)中，「去用一下」指向[纸间编辑器](https://zhijian-zeta.vercel.app/)。本地复现的范围是这个公开编辑器。作品入口、返回导航和示例文章针对 Leo 站点重新设计，编辑器底部保留原作链接。

## 依据

下载公开页面引用的 HTML、CSS 和 JavaScript，使用 REA 的 analyze_javascript_application 对前端构建产物做静态分析。下表记录输入文件的 SHA-256。

| 文件 | SHA-256 |
| --- | --- |
| index.html | e98498c3379884e9072a048f3e750c306554e7ae5c3046c84f61067049eb2281 |
| assets/index-CaXNIbRr.css | 4681c658e0f0352748b9ed4e6d4eeacf1db514a9ed52bedc8a551fbbaf271590 |
| assets/index-D9yUDUjz.js | 494599beb7f5c6d76a7c0d409861f648e7d3f1572aec1a3c9cd74612f18ea4d1 |

- 整包分析 `ev_14a2de2559039bb13ada7d7eff085b1301330d2c9a769c92cb569bbd0901401a`。入口脚本解析成功。别名分析和语义图达到预算限制，不能据此推断完整调用关系。
- 从同一脚本中截取编辑器初始化至末尾导出之前的代码，按 JavaScript 字符串索引取 [308111, 313840)。二次分析 `ev_ba6ee03b01306d3706912f5e9bdbf64fc7886cebd50c77ab20e2d445945fba53` 记录了 localStorage 的读写调用。对照事件处理代码可见，保存项包含正文、模板、字号、行距和颜色。复制时提取计算后的样式，同时构造 HTML 和纯文本。文件导入上限为 1048576 字节。
- 以上编号标识本次静态分析。未取得原开发仓库，也未运行远端脚本来验证所有行为。项目内的编辑器用可读代码重新实现，采用独立的草稿键和 markdown-it，扩展语法及样式细节可能有差异。原始 HTML 按文本处理。

## 本地验证

在 Chrome 离线环境下分别打开网站入口和单文件版。检查作品入口、两种模板、格式调整、实时预览、文件大小与类型限制、示例覆盖确认、Markdown 导出内容、刷新恢复、禁用存储后的提示和返回导航。检查 320 至 1440 像素宽的布局。复制测试拦截 ClipboardItem，读取并核对两种格式，未向实际公众号后台粘贴或发布。
