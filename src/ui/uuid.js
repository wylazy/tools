/* UUID */
function genUuid(){
  try{
    const n=Math.max(1,Math.min(500,+$("uuid-count").value||1));
    const gen=$("uuid-ver").value==="7"?()=>C.uuidV7():()=>C.uuidV4();
    let list=Array.from({length:n},gen);
    if($("uuid-nohyphen").checked) list=list.map(x=>x.replace(/-/g,""));
    if($("uuid-upper").checked) list=list.map(x=>x.toUpperCase());
    $("uuid-out").value=list.join("\n"); fitRows("uuid-out",list.length);
  }catch(e){ $("uuid-out").value=e.message; fitRows("uuid-out",3); }
}
$("uuid-gen").addEventListener("click",genUuid);
["uuid-ver","uuid-upper","uuid-nohyphen"].forEach(id=>$(id).addEventListener("change",genUuid));
