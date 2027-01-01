// 核心逻辑向量测试：直接 import src/core 模块；结构/CSP 断言对构建产物检查。
// 运行：node test.mjs（新鲜克隆未构建也能跑，构建产物由 buildHtml() 现场生成）
import assert from "node:assert";
import { createHash } from "node:crypto";
import * as bytesCore from "./src/core/bytes.js";
import * as codecCore from "./src/core/codec.js";
import * as sha256Core from "./src/core/sha256.js";
import * as passwordCore from "./src/core/password.js";
import * as uuidCore from "./src/core/uuid.js";
import * as jsonCore from "./src/core/json.js";
import * as timestampCore from "./src/core/timestamp.js";
import * as sslCore from "./src/core/ssl.js";
import * as uaCore from "./src/core/ua.js";
import { buildHtml } from "./build.mjs";

const C = { ...bytesCore, ...codecCore, ...sha256Core, ...passwordCore,
            ...uuidCore, ...jsonCore, ...timestampCore, ...sslCore, ...uaCore };
const html = buildHtml();
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
assert.equal(scripts.length, 2, "应有核心 + UI 两段脚本");
const enc = s => C.textToBytes(s);

// Base64 / HEX
assert.equal(C.base64EncodeBytes(enc("hello")), "aGVsbG8=");
assert.equal(C.base64EncodeBytes(enc("中文")), "5Lit5paH");
assert.equal(C.base64EncodeBytes(C.hexToBytes("ff00fe")), "/wD+");
assert.equal(C.base64EncodeBytes(C.hexToBytes("ff00fe"), true), "_wD-");
assert.deepEqual([...C.base64DecodeToBytes("aGVsbG8=")], [...enc("hello")]);
assert.deepEqual([...C.base64DecodeToBytes("_wD-")], [0xff, 0x00, 0xfe]);
assert.equal(C.bytesToHex(C.base64DecodeToBytes("5Lit5paH")), C.bytesToHex(enc("中文")));
assert.throws(() => C.hexToBytes("abc"), /偶数/);
assert.throws(() => C.hexToBytes("zz"), /只能包含/);
assert.throws(() => C.base64DecodeToBytes("a!b="), /Base64/);

// Base58 已知向量
assert.equal(C.base58EncodeBytes(enc("hello world")), "StV1DL6CwTryKyV");
assert.equal(C.base58EncodeBytes(new Uint8Array([0, 0, ...enc("hello")])), "11Cn8eVZg");
assert.equal(C.bytesToText(C.base58DecodeToBytes("StV1DL6CwTryKyV")), "hello world");
assert.deepEqual([...C.base58DecodeToBytes("11Cn8eVZg")], [0, 0, ...enc("hello")]);
assert.equal(C.base58EncodeBytes(new Uint8Array(0)), "");
assert.deepEqual([...C.base58DecodeToBytes("")], []);
assert.throws(() => C.base58DecodeToBytes("0OIl"), /Base58/);
// 粘贴时带空格/换行也能解（和 Base64 一致）
assert.equal(C.bytesToText(C.base58DecodeToBytes("StV1D L6Cw\nTryKyV")), "hello world");
// 往返随机字节
for (let i = 0; i < 50; i++) {
  const b = crypto.getRandomValues(new Uint8Array(1 + (i % 40)));
  assert.deepEqual([...C.base58DecodeToBytes(C.base58EncodeBytes(b))], [...b]);
  assert.deepEqual([...C.base64DecodeToBytes(C.base64EncodeBytes(b))], [...b]);
}

// SHA256 向量（纯 JS 兜底与 subtle 两条路）
assert.equal(C.sha256HexPure(enc("abc")),
  "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
assert.equal(C.sha256HexPure(new Uint8Array(0)),
  "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
assert.equal(await C.sha256Hex(enc("abc")), C.sha256HexPure(enc("abc")));
const big = new Uint8Array(200000);
for (let i = 0; i < big.length; i += 65536)
  crypto.getRandomValues(big.subarray(i, Math.min(i + 65536, big.length)));
assert.equal(await C.sha256Hex(big), C.sha256HexPure(big));

// 密码：长度、字符池、每类至少一个、排除易混淆
for (let i = 0; i < 100; i++) {
  const { password, poolSize, entropy } =
    C.generatePassword(20, ["upper", "lower", "digit", "symbol"], true);
  assert.equal(password.length, 20);
  assert.ok(!/[il1ILo0O]/.test(password), password);
  assert.match(password, /[A-Z]/); assert.match(password, /[a-z]/);
  assert.match(password, /[0-9]/); assert.match(password, /[_.!@#$%&*?]/);
  assert.equal(poolSize, 23 + 23 + 8 + 10);
  assert.equal(entropy, Math.round(20 * Math.log2(64)));
}
assert.throws(() => C.generatePassword(20, [], true), /至少选一种/);

// UUID
assert.match(C.uuidV4(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
const v7 = C.uuidV7(1767225600000);
assert.match(v7, /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
assert.equal(parseInt(v7.replace(/-/g, "").slice(0, 12), 16), 1767225600000);

// JSON
assert.equal(C.parseJson('{"a":1}').ok, true);
const bad = C.parseJson('{\n  "a": 1,\n  "b": }');
assert.equal(bad.ok, false);
assert.match(bad.error, /第 3 行/);
assert.equal(bad.line, 3, "parseJson 应返回出错行号供高亮");
assert.ok(html.includes('id="json-gutter"'), "JSON 输入框应有左侧行号栏");
assert.ok(/id="json-in"[^>]*wrap="off"/.test(html), "JSON 输入框应不折行，行号才对得齐");
assert.match(C.parseJson('{"a":1,}').error, /key 必须是双引号/);
assert.match(C.parseJson("{'a':1}").error, /key 必须是双引号/);
assert.match(C.parseJson('{"a" 1}').error, /缺冒号/);
assert.match(C.parseJson('{"a":"未闭合}').error, /没有闭合/);
assert.match(C.parseJson('[1,2] 多余').error, /多余内容/);
assert.match(C.parseJson('{"a":01}').error, /缺逗号或右花括号/);
assert.deepEqual(Object.keys(C.sortKeysDeep({ b: { d: 1, c: 2 }, a: 1 })), ["a", "b"]);

// 时间戳
assert.equal(C.timestampToMs("1767225600"), 1767225600000);
assert.equal(C.timestampToMs("1767225600000"), 1767225600000);
assert.equal(C.timestampToMs("1767225600000000"), 1767225600000);
assert.throws(() => C.timestampToMs("abc"), /纯数字/);
// 文本日期 2006-01-02 13:14:15（本地时区往返一致）
const dt = new Date(C.parseDateTimeText("2006-01-02 13:14:15"));
assert.deepEqual(
  [dt.getFullYear(), dt.getMonth() + 1, dt.getDate(), dt.getHours(), dt.getMinutes(), dt.getSeconds()],
  [2006, 1, 2, 13, 14, 15]);
assert.equal(C.parseDateTimeText("2006-01-02"), new Date(2006, 0, 2).getTime());
assert.throws(() => C.parseDateTimeText("2006/01/02 13:14:15"), /2006-01-02 13:14:15/);
assert.throws(() => C.parseDateTimeText("2026-02-30 10:00:00"), /不存在/);
assert.throws(() => C.parseDateTimeText("2026-01-02 25:00:00"), /不存在/);
assert.ok(!html.includes("datetime-local"), "不应再有时间控件");

// SSL 命令
const ssl = C.buildSslCommands("example.com, www.example.com, 1.2.3.4", 365, "rsa2048", 443);
assert.match(ssl.gen, /-newkey rsa:2048/);
assert.match(ssl.gen, /subjectAltName=DNS:example\.com,DNS:www\.example\.com,IP:1\.2\.3\.4/);
assert.match(ssl.gen, /-subj "\/CN=example\.com"/);
assert.match(ssl.local, /openssl x509 -in cert\.pem -noout -fingerprint -sha256/);
assert.match(ssl.remote, /openssl s_client -connect example\.com:443 -servername example\.com/);
assert.match(ssl.remote, /openssl x509 -noout -fingerprint -sha256/);
const ec = C.buildSslCommands("192.168.1.10", 730, "ec256", 8443);
assert.match(ec.gen, /ec_paramgen_curve:P-256/);
assert.match(ec.gen, /IP:192\.168\.1\.10/);
assert.match(ec.remote, /-connect 192\.168\.1\.10:8443(?!.*servername)/);
// 远程端口只影响远程获取指纹命令，本地生成/查看不变
const sslAltPort = C.buildSslCommands("example.com, www.example.com, 1.2.3.4", 365, "rsa2048", 8443);
assert.equal(sslAltPort.gen, ssl.gen);
assert.equal(sslAltPort.local, ssl.local);
assert.match(sslAltPort.remote, /-connect example\.com:8443/);
assert.ok(html.includes("仅第 3 组远程获取指纹时用"), "页面应说明远程端口用途");
assert.throws(() => C.buildSslCommands("bad domain!", 365, "rsa2048", 443), /不像合法/);
assert.throws(() => C.buildSslCommands("example.com", 0, "rsa2048", 443), /天数/);

// UserAgent
const uaExpect = {
  "chrome-win": /Windows NT 10\.0.*Chrome\/\d+\.0\.\d+\.\d+ Safari\/537\.36$/,
  "edge-win": /Edg\/\d+\.0\.\d+\.\d+$/,
  "firefox-win": /rv:\d+\.0\) Gecko\/20100101 Firefox\/\d+\.0$/,
  "chrome-mac": /Macintosh.*Chrome\//,
  "safari-mac": /Macintosh.*Version\/[\d.]+ Safari\/605\.1\.15$/,
  "chrome-linux": /X11; Linux x86_64.*Chrome\//,
  "firefox-linux": /X11; Linux x86_64.*Firefox\//,
  "chrome-android": /Android \d+; .*Chrome\/.*Mobile Safari/,
  "safari-iphone": /iPhone; CPU iPhone OS [\d_]+.*Safari\/604\.1$/,
  "safari-ipad": /iPad; CPU OS [\d_]+/,
  "wechat-android": /MicroMessenger\/8\.0\.\d+/,
  "wechat-ios": /iPhone.*MicroMessenger\/8\.0\.\d+/,
  "tool": /^(curl|Wget|python-requests|Go-http-client|PostmanRuntime|okhttp)\//
};
for (const [cat, re] of Object.entries(uaExpect))
  for (let i = 0; i < 20; i++) assert.match(C.generateUserAgent(cat), re, cat);
assert.ok(C.generateUserAgent("random").length > 5);
assert.throws(() => C.generateUserAgent("nope"), /未知的 UA 类型/);
const parsedWin = C.parseUserAgent(C.generateUserAgent("chrome-win"));
assert.match(parsedWin.browser, /^Chrome \d+\.0\.\d+\.\d+$/);
assert.equal(parsedWin.os, "Windows 10/11");
assert.equal(parsedWin.device, "桌面");
const parsedIphone = C.parseUserAgent(
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1");
assert.deepEqual(parsedIphone, { browser: "Safari 17.6", os: "iOS 17.6", device: "iPhone" });
assert.equal(C.parseUserAgent("curl/8.5.0").browser, "curl 8.5.0");
// 生成器能生成的命令行工具，解析器也要认得
assert.equal(C.parseUserAgent("Wget/1.24.5").browser, "Wget 1.24.5");
assert.equal(C.parseUserAgent("okhttp/4.12.0").browser, "okhttp 4.12.0");
assert.equal(C.parseUserAgent(
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1"
).browser, "Chrome 131.0.6778.73");

// HTML 结构：id 不重复、UI 引用的 id 都存在、面板与导航一致
const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
assert.equal(new Set(ids).size, ids.length, "id 有重复: " + ids);
const referenced = [...scripts[1].matchAll(/\$\("([^"]+)"\)/g)].map(m => m[1]);
for (const id of new Set(referenced)) assert.ok(ids.includes(id), "UI 引用了不存在的 id: " + id);
for (const m of html.matchAll(/data-copy="([^"]+)"/g))
  assert.ok(ids.includes(m[1]), "data-copy 指向不存在的 id: " + m[1]);
const panels = [...html.matchAll(/data-panel="([^"]+)"/g)].map(m => m[1]);
const tools = [...scripts[1].matchAll(/\n\s+\["(\w+)","[^"]+","[^"]+","/g)].map(m => m[1]);
// LaTeX 无面板：点击直接跳转；.html 打开跳同目录 latex.html，
// 目录打开（GitHub Pages /tools/）跳同级 ../latex/
assert.deepEqual([...panels].sort(), tools.filter(t => t !== "latex").sort(), "面板与导航不一致");
assert.ok(html.includes('"../latex/"') && html.includes('"latex.html"'),
  "LaTeX 跳转应兼容同目录与 GitHub Pages 同级部署");
assert.ok(!html.includes("generate-password"), "密码生成不应再提与另一个项目一致");
// 无外部资源（离线可用）
assert.ok(!/<script[^>]+src=|<link[^>]+rel="stylesheet"/.test(html), "不应有外部脚本/样式");

// SHA256 命令：文件名在末尾（CMD certutil 语法固定除外），每系统独立复制块
for (const cmd of ["sha256sum 文件名", "shasum -a 256 文件名",
                   "Get-FileHash -Algorithm SHA256 .\\文件名",
                   "certutil -hashfile 文件名 SHA256"])
  assert.ok(html.includes(">" + cmd + "</pre>"), "缺少命令块: " + cmd);
assert.ok(!html.includes("Get-FileHash .\\文件名 -Algorithm"), "PowerShell 文件名应在末尾");
assert.doesNotThrow(() => new Function(scripts[1]), "UI 脚本语法错误");
// 整页拖放只拦截文件，不能挡住拖文字进输入框；重选同一文件要能再算
assert.ok(html.includes('includes("Files")'), "拖放应只拦截文件类型");
assert.ok(html.includes('fileInput.value=""'), "选文件后应清空 value 以便重选同一文件");
// CSP：禁对外请求，脚本哈希白名单必须与实际脚本内容一致
const csp = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)?.[1] || "";
assert.ok(csp.includes("default-src 'none'"), "CSP 应 default-src 'none'");
assert.ok(csp.includes("connect-src 'none'"), "CSP 应 connect-src 'none' 禁对外请求");
assert.ok(!csp.includes("script-src 'unsafe-inline'"), "脚本不应 unsafe-inline");
for (const s of scripts) {
  const hash = "sha256-" + createHash("sha256").update(s).digest("base64");
  assert.ok(csp.includes("'" + hash + "'"),
    "CSP 脚本哈希与构建脚本内容不一致，应为 " + hash);
}
console.log("全部测试通过（Base64/Base58/HEX/SHA256/密码/UUID/JSON/时间戳/SSL命令/UserAgent/HTML结构/UI语法）");
