/* 时间戳 */
function fmtDate(d){
  const p=n=>String(n).padStart(2,"0");
  return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+" "+
    p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds());
}
function tickNow(){
  const now=Date.now();
  $("ts-now-s").textContent=Math.floor(now/1000);
  $("ts-now-ms").textContent=now;
  $("ts-now-str").textContent=fmtDate(new Date(now))+"（本地）";
}
tickNow(); setInterval(tickNow,1000);
/* 打开页面时默认填入当前时间（之后不自动改动，方便直接编辑） */
$("ts-in").value=Math.floor(Date.now()/1000);
$("ts-date-in").value=fmtDate(new Date());
$("ts-to-date").addEventListener("click",()=>{
  try{
    const ms=C.timestampToMs($("ts-in").value), d=new Date(ms);
    if(isNaN(d)) throw new Error("超出可表示的日期范围");
    const bj=new Intl.DateTimeFormat("zh-CN",{timeZone:"Asia/Shanghai",
      year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",
      second:"2-digit",hour12:false}).format(d);
    setStatus("ts-date-out",
      "本地时间："+fmtDate(d)+"\n北京时间："+bj+"\nUTC："+d.toUTCString()+
      "\nISO 8601："+d.toISOString(),true);
  }catch(e){ setStatus("ts-date-out","✗ "+e.message,false); }
});
$("ts-date-now").addEventListener("click",()=>{
  $("ts-date-in").value=fmtDate(new Date());
});
function dateToTs(){
  try{
    const ms=C.parseDateTimeText($("ts-date-in").value);
    setStatus("ts-ts-out","秒级："+Math.floor(ms/1000)+"\n毫秒级："+ms,true);
  }catch(e){ setStatus("ts-ts-out","✗ "+e.message,false); }
}
$("ts-to-ts").addEventListener("click",dateToTs);
$("ts-date-in").addEventListener("keydown",e=>{ if(e.key==="Enter") dateToTs(); });
