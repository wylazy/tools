/* 密码 */
function pwTypes(){
  return [["upper","pw-upper"],["lower","pw-lower"],["digit","pw-digit"],["symbol","pw-symbol"]]
    .filter(([,id])=>$(id).checked).map(([t])=>t);
}
function genPassword(){
  try{
    const len=Math.max(4,Math.min(128,+$("pw-len-num").value||20));
    const r=C.generatePassword(len,pwTypes(),$("pw-exclude").checked);
    $("pw-out").value=r.password;
    const level=r.entropy>=100?"极强":r.entropy>=80?"强":r.entropy>=60?"较强":r.entropy>=40?"一般":"弱";
    setStatus("pw-meta","强度："+level+" · 熵值约 "+r.entropy+" bits · 字符池 "+r.poolSize+" 个",true);
    return r.password;
  }catch(e){ setStatus("pw-meta",e.message,false); return ""; }
}
$("pw-gen").addEventListener("click",genPassword);
$("pw-len").addEventListener("input",e=>{ $("pw-len-num").value=e.target.value;
  $("pw-len-label").textContent=e.target.value; genPassword(); });
$("pw-len-num").addEventListener("change",e=>{ $("pw-len").value=Math.min(64,e.target.value);
  $("pw-len-label").textContent=e.target.value; genPassword(); });
["pw-upper","pw-lower","pw-digit","pw-symbol","pw-exclude"].forEach(id=>
  $(id).addEventListener("change",genPassword));
$("pw-batch").addEventListener("click",()=>{
  const list=[]; for(let i=0;i<10;i++){ const p=genPassword(); if(p) list.push(p); }
  $("pw-list").value=list.join("\n"); fitRows("pw-list",list.length,10);
});
