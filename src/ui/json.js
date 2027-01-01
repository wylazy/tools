/* JSON：左侧行号 + 出错行高亮（行高 14px*1.5=21px，上内边距 9px） */
const jsonIn=$("json-in"), jsonGutter=$("json-gutter");
let jsonErrLine=0;
function renderJsonGutter(){
  const count=jsonIn.value.split("\n").length;
  let html="";
  for(let i=1;i<=count;i++)
    html+="<div"+(i===jsonErrLine?' class="err"':"")+">"+i+"</div>";
  jsonGutter.innerHTML=html;
  jsonGutter.scrollTop=jsonIn.scrollTop;
}
function setJsonErrorLine(line){
  jsonErrLine=line||0;
  if(jsonErrLine){
    const top=9+(jsonErrLine-1)*21;
    jsonIn.style.backgroundImage="linear-gradient(to bottom, transparent "+top+
      "px, var(--err-bg) "+top+"px, var(--err-bg) "+(top+21)+
      "px, transparent "+(top+21)+"px)";
    if(top<jsonIn.scrollTop || top+21>jsonIn.scrollTop+jsonIn.clientHeight)
      jsonIn.scrollTop=Math.max(0,top-jsonIn.clientHeight/2);
  }else{
    jsonIn.style.backgroundImage="";
  }
  renderJsonGutter();
}
jsonIn.addEventListener("input",()=>setJsonErrorLine(0));
jsonIn.addEventListener("scroll",()=>{ jsonGutter.scrollTop=jsonIn.scrollTop; });
renderJsonGutter();
function jsonRun(mode){
  const text=jsonIn.value;
  if(!text.trim()){ setJsonErrorLine(0);
    setStatus("json-status","先输入 JSON",false); return; }
  const r=C.parseJson(text);
  if(!r.ok){ setStatus("json-status","✗ 不合法："+r.error,false);
    $("json-out").value=""; setJsonErrorLine(r.line); return; }
  setJsonErrorLine(0);
  const value=$("json-sort").checked?C.sortKeysDeep(r.value):r.value;
  const type=Array.isArray(r.value)?"数组（"+r.value.length+" 项）":
    r.value===null?"null":typeof r.value==="object"?"对象（"+Object.keys(r.value).length+" 个 key）":typeof r.value;
  setStatus("json-status","✓ 合法 JSON，顶层是"+type,true);
  if(mode==="format"){
    const ind=$("json-indent").value;
    $("json-out").value=JSON.stringify(value,null,ind==="tab"?"\t":+ind);
  }else if(mode==="minify"){
    $("json-out").value=JSON.stringify(value);
  }
}
$("json-format").addEventListener("click",()=>jsonRun("format"));
$("json-minify").addEventListener("click",()=>jsonRun("minify"));
$("json-validate").addEventListener("click",()=>jsonRun("validate"));
$("json-sample").addEventListener("click",()=>{
  $("json-in").value='{"name":"示例","tags":["工具","静态"],"nested":{"b":2,"a":1},"ok":true}';
  jsonRun("format");
});
$("json-clear").addEventListener("click",()=>{
  jsonIn.value=""; $("json-out").value=""; setStatus("json-status","",true);
  setJsonErrorLine(0);
});
