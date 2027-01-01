/* JSON 验证（自带错误定位）与 key 排序 */
/* JSON */
export function sortKeysDeep(v){
  if(Array.isArray(v)) return v.map(sortKeysDeep);
  if(v && typeof v==="object"){
    const out={};
    for(const k of Object.keys(v).sort()) out[k]=sortKeysDeep(v[k]);
    return out;
  }
  return v;
}
/* 新版浏览器 JSON.parse 报错不带位置，自己扫一遍定位第一个语法错误 */
function locateJsonError(text){
  let i=0; const n=text.length;
  const err=(pos,msg)=>{ const e=new Error(msg); e.pos=pos; throw e; };
  const skip=()=>{ while(i<n && " \t\n\r".includes(text[i])) i++; };
  function parseString(){
    const start=i; i++;
    while(i<n){
      const ch=text[i];
      if(ch==='"'){ i++; return; }
      if(ch==="\\"){
        const esc=text[i+1];
        if(!'"\\/bfnrtu'.includes(esc??"")) err(i,"字符串里有非法转义 \\"+(esc??""));
        i+= esc==="u" ? (/^[0-9a-fA-F]{4}$/.test(text.slice(i+2,i+6)) ? 6 : err(i,"\\u 后面需要 4 位十六进制")) : 2;
        continue;
      }
      if(ch.charCodeAt(0)<0x20) err(i,"字符串里有未转义的控制字符（换行要用 \\n）");
      i++;
    }
    err(start,"字符串没有闭合（缺右引号）");
  }
  function parseValue(){
    skip();
    if(i>=n) err(i,"到结尾了还缺一个值");
    const ch=text[i];
    if(ch==="{"){
      i++; skip();
      if(text[i]==="}"){ i++; return; }
      for(;;){
        skip();
        if(text[i]!=='"') err(i,"对象的 key 必须是双引号字符串");
        parseString(); skip();
        if(text[i]!==":") err(i,"key 后面缺冒号 :");
        i++; parseValue(); skip();
        if(text[i]===","){ i++; continue; }
        if(text[i]==="}"){ i++; return; }
        err(i,"对象里缺逗号或右花括号 }");
      }
    }
    if(ch==="["){
      i++; skip();
      if(text[i]==="]"){ i++; return; }
      for(;;){
        parseValue(); skip();
        if(text[i]===","){ i++; continue; }
        if(text[i]==="]"){ i++; return; }
        err(i,"数组里缺逗号或右方括号 ]");
      }
    }
    if(ch==='"'){ parseString(); return; }
    for(const lit of ["true","false","null"])
      if(text.startsWith(lit,i)){ i+=lit.length; return; }
    const num=/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i));
    if(num){ i+=num[0].length; return; }
    err(i,"这里不是合法的 JSON 值："+JSON.stringify(text.slice(i,i+12)));
  }
  try{
    parseValue(); skip();
    if(i<n) err(i,"顶层值后面还有多余内容");
    return null;
  }catch(e){ return {pos:e.pos??i, message:e.message}; }
}
export function parseJson(text){
  try{ return {ok:true, value:JSON.parse(text)}; }
  catch(e){
    const loc=locateJsonError(text);
    if(loc){
      const before=text.slice(0,loc.pos);
      const line=before.split("\n").length;
      const col=loc.pos-before.lastIndexOf("\n");
      return {ok:false, line, col,
        error:loc.message+"（第 "+line+" 行第 "+col+" 列）"};
    }
    return {ok:false, error:e.message};
  }
}
