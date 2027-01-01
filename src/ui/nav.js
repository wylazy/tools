/* 导航、首页卡片、搜索过滤、主题 */
const TOOLS=[
  ["home","首页","全部工具入口","home 首页"],
  ["password","密码生成","安全随机，可排除易混淆字符","password 密码"],
  ["ssl","SSL 自签名证书","生成命令、本地/远程指纹命令","ssl https 证书 openssl 指纹"],
  ["json","JSON 验证 / 格式化","验证、格式化、压缩、排序","json 格式化"],
  ["uuid","UUID 生成","v4 随机 / v7 时间有序","uuid guid"],
  ["sha256","SHA256 计算","文本、文件哈希及系统命令","sha256 hash 哈希"],
  ["base64","Base64 编解码","文本 / HEX，支持 URL-safe","base64 b64"],
  ["base58","Base58 编解码","Bitcoin 字母表，文本 / HEX","base58 b58"],
  ["timestamp","时间戳转换","秒/毫秒与日期互转","timestamp 时间戳 unix"],
  ["url","URL 编解码","encodeURIComponent / encodeURI、参数解析","url encode decode"],
  ["ua","UserAgent 生成器","按平台/浏览器生成，解析当前 UA","ua useragent user-agent 浏览器标识"],
  ["latex","LaTeX 公式编辑器","模板、补全、渲染、导出 SVG/PNG","latex 公式"]
];
/* 导航 + 首页卡片 */
const nav=$("nav"), cards=$("cards");
for(const [id,name,desc] of TOOLS){
  const b=document.createElement("button"); b.type="button"; b.textContent=name;
  b.dataset.tool=id; b.addEventListener("click",()=>show(id)); nav.appendChild(b);
  if(id!=="home"){
    const card=document.createElement("button"); card.type="button"; card.className="card";
    card.dataset.tool=id;
    const bold=document.createElement("b"); bold.textContent=name;
    const span=document.createElement("span"); span.textContent=desc;
    card.append(bold,span); card.addEventListener("click",()=>show(id)); cards.appendChild(card);
  }
}
function show(id,replace){
  /* LaTeX 是独立单文件，点击直接跳转过去：
     以 .html 打开（同目录部署/本地文件）跳同目录 latex.html；
     以目录打开（GitHub Pages 的 /tools/）跳同级的 ../latex/ */
  if(id==="latex"){
    const url=location.pathname.endsWith("/") ? "../latex/" : "latex.html";
    if(replace) location.replace(url); else location.href=url;
    return;
  }
  if(!TOOLS.some(t=>t[0]===id)) id="home";
  document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("active",p.dataset.panel===id));
  nav.querySelectorAll("button").forEach(b=>b.classList.toggle("active",b.dataset.tool===id));
  if(location.hash!=="#"+id){ try{ history.replaceState(null,"","#"+id); }catch(e){} }
  document.title=(TOOLS.find(t=>t[0]===id)[1])+" · 常用工具";
}
window.addEventListener("hashchange",()=>show(location.hash.slice(1),true));
/* 搜索过滤 */
$("search").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase();
  for(const [id,name,desc,kw] of TOOLS){
    const hit=!q || (name+" "+desc+" "+kw).toLowerCase().includes(q);
    const nb=nav.querySelector('[data-tool="'+id+'"]'); if(nb) nb.hidden=!hit && id!=="home";
    const card=cards.querySelector('[data-tool="'+id+'"]'); if(card) card.hidden=!hit;
  }
  if(q) show("home");
});
/* 主题 */
const themeBtn=$("theme-btn");
function setTheme(t){
  document.documentElement.dataset.theme=t;
  themeBtn.textContent=t==="dark"?"浅色":"深色";
  try{localStorage.setItem("tools-theme",t);}catch(e){}
}
let saved=null; try{saved=localStorage.getItem("tools-theme");}catch(e){}
setTheme(saved || (matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"));
themeBtn.addEventListener("click",()=>
  setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
