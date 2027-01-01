/* UserAgent 生成与粗解析 */
import { randomInt } from "./random.js";
/* UserAgent 生成与粗解析 */
const pick=arr=>arr[randomInt(arr.length)];
const rint=(lo,hi)=>lo+randomInt(hi-lo+1);
function chromeVer(){ return rint(124,142)+".0."+rint(6000,7500)+"."+rint(50,220); }
export function generateUserAgent(category){
  const wk="AppleWebKit/537.36 (KHTML, like Gecko)";
  const gens={
    "chrome-win":()=>"Mozilla/5.0 (Windows NT 10.0; Win64; x64) "+wk+" Chrome/"+chromeVer()+" Safari/537.36",
    "edge-win":()=>{ const v=chromeVer();
      return "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "+wk+" Chrome/"+v+" Safari/537.36 Edg/"+v; },
    "firefox-win":()=>{ const v=rint(124,140);
      return "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:"+v+".0) Gecko/20100101 Firefox/"+v+".0"; },
    "chrome-mac":()=>"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "+wk+" Chrome/"+chromeVer()+" Safari/537.36",
    "safari-mac":()=>"Mozilla/5.0 (Macintosh; Intel Mac OS X "+pick(["10_15_7","13_6","14_5","15_3"])+
      ") AppleWebKit/605.1.15 (KHTML, like Gecko) Version/"+pick(["17.4","17.6","18.2","18.3"])+" Safari/605.1.15",
    "chrome-linux":()=>"Mozilla/5.0 (X11; Linux x86_64) "+wk+" Chrome/"+chromeVer()+" Safari/537.36",
    "firefox-linux":()=>{ const v=rint(124,140);
      return "Mozilla/5.0 (X11; Linux x86_64; rv:"+v+".0) Gecko/20100101 Firefox/"+v+".0"; },
    "chrome-android":()=>"Mozilla/5.0 (Linux; Android "+pick(["12","13","14","15"])+"; "+
      pick(["SM-S918B","SM-S928B","Pixel 8","Pixel 8 Pro","Pixel 9","23127PN0CC","V2307A"])+
      ") "+wk+" Chrome/"+chromeVer()+" Mobile Safari/537.36",
    "safari-iphone":()=>{ const v=pick(["17_4","17_6","18_2","18_3"]);
      return "Mozilla/5.0 (iPhone; CPU iPhone OS "+v+" like Mac OS X) AppleWebKit/605.1.15 "+
        "(KHTML, like Gecko) Version/"+v.replace("_",".")+" Mobile/15E148 Safari/604.1"; },
    "safari-ipad":()=>{ const v=pick(["17_4","17_6","18_2","18_3"]);
      return "Mozilla/5.0 (iPad; CPU OS "+v+" like Mac OS X) AppleWebKit/605.1.15 "+
        "(KHTML, like Gecko) Version/"+v.replace("_",".")+" Mobile/15E148 Safari/604.1"; },
    "wechat-android":()=>"Mozilla/5.0 (Linux; Android "+pick(["13","14","15"])+"; "+
      pick(["SM-S918B","Pixel 8","23127PN0CC"])+") "+wk+" Chrome/"+chromeVer()+
      " Mobile Safari/537.36 MicroMessenger/8.0."+rint(40,58)+"."+rint(2400,2900)+
      "(0x28000000) WeChat/arm64 Weixin NetType/WIFI Language/zh_CN ABI/arm64",
    "wechat-ios":()=>{ const v=pick(["17_6","18_2","18_3"]);
      return "Mozilla/5.0 (iPhone; CPU iPhone OS "+v+" like Mac OS X) AppleWebKit/605.1.15 "+
        "(KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0."+rint(40,58)+
        "(0x18000000) NetType/WIFI Language/zh_CN"; },
    "tool":()=>pick([
      "curl/8."+rint(0,12)+"."+rint(0,2),
      "Wget/1."+rint(21,24)+"."+rint(0,4),
      "python-requests/2."+rint(28,32)+"."+rint(0,4),
      "Go-http-client/2.0",
      "PostmanRuntime/7."+rint(32,44)+"."+rint(0,4),
      "okhttp/4."+rint(9,12)+"."+rint(0,2)
    ])
  };
  if(category && category!=="random"){
    if(!gens[category]) throw new Error("未知的 UA 类型："+category);
    return gens[category]();
  }
  return gens[pick(Object.keys(gens))]();
}
export function parseUserAgent(ua){
  ua=String(ua||"");
  let browser="未知浏览器";
  const rules=[
    [/MicroMessenger\/([\d.]+)/,"微信"],[/EdgiOS\/([\d.]+)/,"Edge"],
    [/Edg\/([\d.]+)/,"Edge"],[/OPR\/([\d.]+)/,"Opera"],
    [/SamsungBrowser\/([\d.]+)/,"三星浏览器"],[/CriOS\/([\d.]+)/,"Chrome"],
    [/FxiOS\/([\d.]+)/,"Firefox"],[/Firefox\/([\d.]+)/,"Firefox"],
    [/Chrome\/([\d.]+)/,"Chrome"],[/Version\/([\d.]+).*Safari\//,"Safari"],
    [/curl\/([\d.]+)/,"curl"],[/Wget\/([\d.]+)/,"Wget"],
    [/python-requests\/([\d.]+)/,"python-requests"],
    [/Go-http-client\/([\d.]+)/,"Go http client"],[/PostmanRuntime\/([\d.]+)/,"Postman"],
    [/okhttp\/([\d.]+)/,"okhttp"]
  ];
  for(const [re,name] of rules){
    const m=re.exec(ua);
    if(m){ browser=name+" "+m[1]; break; }
  }
  let os="未知系统";
  if(/Windows NT 10/.test(ua)) os="Windows 10/11";
  else if(/Windows NT/.test(ua)) os="Windows";
  else if(/Android ([\d.]+)/.test(ua)) os="Android "+/Android ([\d.]+)/.exec(ua)[1];
  else if(/iPhone OS ([\d_]+)/.test(ua)) os="iOS "+/iPhone OS ([\d_]+)/.exec(ua)[1].replace(/_/g,".");
  else if(/CPU OS ([\d_]+)/.test(ua)) os="iPadOS "+/CPU OS ([\d_]+)/.exec(ua)[1].replace(/_/g,".");
  else if(/Mac OS X ([\d_]+)/.test(ua)) os="macOS "+/Mac OS X ([\d_]+)/.exec(ua)[1].replace(/_/g,".");
  else if(/Linux/.test(ua)) os="Linux";
  const device=/iPhone/.test(ua)?"iPhone":/iPad/.test(ua)?"iPad":
    /Android/.test(ua)?(/Mobile/.test(ua)?"Android 手机":"Android 平板"):
    /Windows|Macintosh|X11/.test(ua)?"桌面":"未知设备";
  return {browser, os, device};
}
