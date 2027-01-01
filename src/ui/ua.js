/* UserAgent */
$("ua-current").value=navigator.userAgent;
function genUa(){
  const n=Math.max(1,Math.min(200,+$("ua-count").value||1));
  $("ua-out").value=Array.from({length:n},
    ()=>C.generateUserAgent($("ua-cat").value)).join("\n");
  fitRows("ua-out",n);
}
function parseUa(ua){
  const r=C.parseUserAgent(ua);
  setStatus("ua-parse-out","浏览器："+r.browser+" · 系统："+r.os+" · 设备："+r.device,true);
}
$("ua-gen").addEventListener("click",genUa);
$("ua-cat").addEventListener("change",genUa);
$("ua-parse-btn").addEventListener("click",()=>parseUa($("ua-parse-in").value));
$("ua-parse-current").addEventListener("click",()=>{
  $("ua-parse-in").value=navigator.userAgent; parseUa(navigator.userAgent);
});
