# 常用工具聚合（静态单文件）

纯静态实现，无后端、无数据库、无账号、无外部请求。全部计算在浏览器本地完成，
可离线打开，也可丢到任何静态托管。页面带 CSP（`connect-src 'none'` 禁止一切
对外请求，脚本为哈希白名单），托管方注入的统计脚本（如 Cloudflare beacon）
会被浏览器拦截；改了内联脚本后要同步更新 CSP 里的 sha256 哈希，
`node test.mjs` 会校验并报出新哈希。

## 工具

- **LaTeX 公式编辑器**：点击直接跳转同目录的 `latex.html`，
  本体是独立单文件，不重复打包进本页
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

## 文件

- `index.html`：单文件成品（约 57 KB），双击打开或部署到静态目录即可
- `test.mjs`：核心逻辑向量测试，`node test.mjs` 运行

## 部署

把 `index.html` 和 LaTeX 编辑器的 `latex.html` 放在同一目录，
LaTeX 入口的相对链接即可用。密码/UUID 需要安全上下文：
用 https、localhost 或本地文件打开，不要用 http 明文地址
（页面会明确报错，不会悄悄降级为不安全随机数）。
