/* 通用：元素查找、批量输出框撑高、复制、状态提示 */
const $=id=>document.getElementById(id);
/* 批量输出框按条数撑高（封顶 maxRows 行，超出滚动），不折行保证一条一行 */
function fitRows(id,count,maxRows){
  const el=$(id); el.rows=Math.max(3,Math.min(maxRows||20,count));
}
const C=ToolsCore;
/* 复制 */
let toastTimer;
function toast(msg){
  const t=$("toast"); t.textContent=msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),1600);
}
async function copyText(text){
  if(!text){ toast("没有可复制的内容"); return; }
  try{ await navigator.clipboard.writeText(text); toast("已复制"); }
  catch(e){
    const ta=document.createElement("textarea"); ta.value=text;
    document.body.appendChild(ta); ta.select();
    try{ document.execCommand("copy"); toast("已复制"); }
    catch(e2){ toast("复制失败，请手动选中复制"); }
    ta.remove();
  }
}
document.querySelectorAll("[data-copy]").forEach(b=>
  b.addEventListener("click",()=>{
    const el=$(b.dataset.copy);
    copyText(el.value!==undefined && el.tagName!=="PRE" ? el.value : el.textContent);
  }));
function setStatus(id,msg,ok){
  const el=$(id); el.textContent=msg;
  el.className="status"+(msg?(ok?" ok":" err"):"");
}
