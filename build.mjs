// 构建单文件 dist/tools.html：无第三方依赖，只用 Node 自带功能。
// 源码在 src/（template.html + app.css + core/*.js + ui/*.js），
// core 是 ES 模块，构建时去掉单行 import 与 export 前缀后按依赖顺序
// 拼进 ToolsCore IIFE；ui 按固定顺序拼进一个 IIFE；
// 两段脚本的 CSP sha256 哈希自动计算填入模板。
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));

// core 拼接顺序即依赖顺序：被依赖的模块在前
const CORE_FILES = [
  "bytes.js", "codec.js", "sha256.js", "random.js", "password.js",
  "uuid.js", "json.js", "timestamp.js", "ssl.js", "ua.js",
];
// ToolsCore 对外导出名单（与模块化前一致）
const CORE_EXPORTS = [
  "textToBytes", "bytesToText", "bytesToHex", "hexToBytes",
  "base64EncodeBytes", "base64DecodeToBytes",
  "base58EncodeBytes", "base58DecodeToBytes",
  "sha256Hex", "sha256HexPure", "generatePassword", "uuidV4", "uuidV7",
  "sortKeysDeep", "parseJson", "timestampToMs", "parseDateTimeText",
  "buildSslCommands", "isIp", "generateUserAgent", "parseUserAgent",
];
const UI_FILES = [
  "common.js", "nav.js", "password.js", "ssl.js", "json.js", "uuid.js",
  "sha256.js", "codec.js", "timestamp.js", "url.js", "ua.js", "init.js",
];

const read = rel => readFileSync(join(ROOT, rel), "utf8");

// 去掉模块语法：单行 import 整行删除，export 前缀去掉
function stripModuleSyntax(src, file) {
  const out = src.split("\n")
    .filter(line => !/^import\s/.test(line))
    .map(line => line.replace(/^export\s+/, ""))
    .join("\n");
  if (/^(import|export)\s/m.test(out))
    throw new Error(file + " 还有未处理的 import/export（约定：import 单行、export 只作声明前缀）");
  return out.replace(/\n+$/, "\n");
}

const indent = src => src.split("\n")
  .map(line => line ? "  " + line : line).join("\n");

function coreScript() {
  const body = CORE_FILES
    .map(f => stripModuleSyntax(read("src/core/" + f), "src/core/" + f))
    .join("");
  const returns = "  return {" + CORE_EXPORTS.join(",") + "};\n";
  return "\n\"use strict\";\n" +
    "/* ============ 纯函数核心（src/core/*.js 拼接，可单独测试） ============ */\n" +
    "const ToolsCore = (() => {\n" + indent(body) + returns + "})();\n" +
    "if(typeof module!==\"undefined\") module.exports=ToolsCore;\n";
}

function uiScript() {
  const body = UI_FILES.map(f => read("src/ui/" + f).replace(/\n+$/, "\n")).join("");
  return "\n\"use strict\";\n(() => {\n" + indent(body) + "})();\n";
}

const sha256B64 = s => createHash("sha256").update(s).digest("base64");

// 返回构建好的单文件 HTML 字符串（测试可直接调用，不依赖 dist/ 是否已构建）
export function buildHtml() {
  const core = coreScript(), ui = uiScript();
  for (const [name, js] of [["core", core], ["ui", ui]])
    if (js.includes("</script"))
      throw new Error(name + " 脚本里出现 </script，无法内联");
  let html = read("src/template.html");
  const fill = (placeholder, value) => {
    if (!html.includes(placeholder))
      throw new Error("template.html 缺少占位符 " + placeholder);
    html = html.replace(placeholder, () => value);
  };
  fill("@@CSS@@", read("src/app.css").replace(/\n+$/, ""));
  fill("@@CORE_JS@@", core);
  fill("@@UI_JS@@", ui);
  fill("@@CORE_HASH@@", sha256B64(core));
  fill("@@UI_HASH@@", sha256B64(ui));
  if (html.includes("@@")) throw new Error("构建产物还有未替换的占位符");
  return html;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const html = buildHtml();
  mkdirSync(join(ROOT, "dist"), { recursive: true });
  const out = join(ROOT, "dist", "tools.html");
  writeFileSync(out, html);
  console.log("已生成 dist/tools.html（" + Buffer.byteLength(html) + " 字节）");
}
