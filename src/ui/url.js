/* URL */
$("url-enc").addEventListener("click",()=>{
  try{
    const fn=$("url-mode").value==="uri"?encodeURI:encodeURIComponent;
    $("url-out").value=fn($("url-in").value);
    setStatus("url-status","✓ 编码完成",true);
  }catch(e){ setStatus("url-status","✗ "+e.message,false); }
});
$("url-dec").addEventListener("click",()=>{
  try{
    const fn=$("url-mode").value==="uri"?decodeURI:decodeURIComponent;
    $("url-out").value=fn($("url-in").value.replace(/\+/g,"%20"));
    setStatus("url-status","✓ 解码完成（+ 已按空格处理）",true);
  }catch(e){ setStatus("url-status","✗ 不是合法的 URL 编码："+e.message,false); }
});
$("url-parse").addEventListener("click",()=>{
  try{
    const u=new URL($("url-in").value.trim());
    const lines=["协议："+u.protocol,"主机："+u.host,"路径："+u.pathname];
    const params=[...u.searchParams.entries()];
    lines.push(params.length?"参数：":"参数：（无）");
    for(const [k,v] of params) lines.push("  "+k+" = "+v);
    if(u.hash) lines.push("片段："+u.hash);
    $("url-out").value=lines.join("\n");
    setStatus("url-status","✓ 解析完成",true);
  }catch(e){ setStatus("url-status","✗ 不是合法的完整 URL（需要带 https:// 等协议头）",false); }
});
$("url-swap").addEventListener("click",()=>{
  $("url-in").value=$("url-out").value; $("url-out").value="";
  setStatus("url-status","",true);
});
