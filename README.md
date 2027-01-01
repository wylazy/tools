# 常用工具聚合

纯静态实现，无后端、无数据库、无账号、无外部请求。全部计算在浏览器本地完成，
可离线打开，也可丢到任何静态托管。页面带 CSP（`connect-src 'none'` 禁止一切
对外请求，脚本为哈希白名单），托管方注入的统计脚本（如 Cloudflare beacon）
会被浏览器拦截。CSP 里的脚本 sha256 哈希由构建脚本自动生成，
不用手动维护。

## 工具

- **LaTeX 公式编辑器**：点击直接跳转，本体是独立单文件，不重复打包进本页。
  以 `tools.html` 打开时跳同目录的 `latex.html`；以目录打开
  （GitHub Pages 的 `/tools/`）时跳同级的 `../latex/`，两种部署都兼容
- **密码生成**：Web Crypto 安全随机，每种已选类型至少 1 次，可排除易混淆字符，
  可批量生成 10 个
- **SSL 自签名证书**：按域名/IP、有效天数、密钥类型（RSA 2048/4096、EC P-256）
  生成 OpenSSL 命令：本地生成（含 SAN）、本地查看 SHA256 指纹、
  远程获取服务器指纹（s_client + SNI）。私钥不在网页里生成
- **JSON 验证 / 格式化**：验证并指出出错行列（自带定位器，不依赖浏览器报错格式）、
  格式化、压缩、按 key 排序
- **UUID 生成**：v4 随机 / v7 时间有序，批量、大小写、去连字符
- **SHA256 计算**：文本与文件（拖拽），附 Linux `sha256sum`、macOS `shasum -a 256`、
  Windows PowerShell `Get-FileHash -Algorithm SHA256 文件名`、CMD `certutil` 命令
- **Base64 / Base58 编解码**：文本（UTF-8）与 HEX 互转，Base64 支持 URL-safe
- **时间戳转换**：秒/毫秒/微秒/纳秒自动识别，本地/UTC/北京时间；
  日期转时间戳用 `2006-01-02 13:14:15` 格式文本直接输入（无时间控件，严格校验日期）
- **URL 编解码**：encodeURIComponent / encodeURI、查询参数解析
- **UserAgent 生成器**：Chrome/Edge/Firefox/Safari × Windows/macOS/Linux/Android/iOS、
  微信、命令行工具，批量生成；显示并解析当前浏览器 UA

另有工具搜索、深色模式、URL hash 直达某个工具（如 `#json`、`#ua`）。

## 源码结构

源码模块化，构建产物仍是单文件：

- `src/template.html`：页面骨架与各工具的 HTML，含 CSS/JS/CSP 哈希占位符
- `src/app.css`：样式
- `src/core/*.js`：纯逻辑 ES 模块，按工具拆分（bytes、codec、sha256、
  random、password、uuid、json、timestamp、ssl、ua）
- `src/ui/*.js`：界面绑定，按工具拆分（common、nav、password、ssl、json、
  uuid、sha256、codec、timestamp、url、ua、init）
- `build.mjs`：无第三方依赖的构建脚本，只用 Node 自带功能；把 core 模块
  去掉 import/export 后拼进 ToolsCore、ui 拼进一个 IIFE，CSS/JS 内联进
  模板并自动计算 CSP 脚本哈希，输出 `dist/tools.html`
- `test.mjs`：直接 import `src/core` 模块做向量测试，并对构建产物做
  结构/CSP 断言；新鲜克隆未构建也能跑

## 构建与测试

```bash
node test.mjs    # 全部测试
node build.mjs   # 生成 dist/tools.html（单文件成品）
```

## 部署

把构建出的 `dist/tools.html` 和 LaTeX 编辑器的 `latex.html` 放在同一目录，
LaTeX 入口的相对链接即可用；GitHub Pages 部署则与 latex 仓库同级
（`/tools/` 与 `/latex/`），入口自动跳 `../latex/`。密码/UUID 需要安全上下文：
用 https、localhost 或本地文件打开，不要用 http 明文地址
（页面会明确报错，不会悄悄降级为不安全随机数）。

## 发布

GitHub Actions 自动打包发布（`.github/workflows/release.yml`）：

- 推送 `vX.Y.Z` 格式的 tag（如 `v1.0.0`）自动发布；
  带后缀（如 `v1.0.0-beta.1`）发布为 prerelease
- 也可以在 Actions 页面手动运行 Release workflow，输入版本号（如 `v1.0.0`）发布；
  若该 tag 已存在且指向其他提交，workflow 会报错中止
- 发布流程：`node test.mjs` → `node build.mjs` → 打包 → 创建或更新 Release
- 压缩包 `tools-<tag>.zip` 与 `tools-<tag>.tar.gz` 内含构建出的
  `tools.html` 和 `README.md`，另有 `SHA256SUMS.txt` 校验和文件

## GitHub Pages（gh 分支）

`.github/workflows/publish-gh.yml`：每次推送 `main`（或手动运行），
Actions 跑测试、构建单文件，并以孤儿提交强制推送到 `gh` 分支，
分支里只有一个 `index.html`。在仓库 Settings → Pages 选 `gh` 分支
根目录发布即可。
