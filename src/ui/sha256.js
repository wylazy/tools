/* SHA256 */
$("sha-text-btn").addEventListener("click",async()=>{
  $("sha-text-out").value=await C.sha256Hex(C.textToBytes($("sha-text").value));
});
async function hashFile(file,extra){
  if(!file) return;
  const more=extra>0?" · 一次只算一个，另外 "+extra+" 个文件未计算":"";
  setStatus("sha-file-status","正在计算 "+file.name+"（"+file.size.toLocaleString()+" 字节）…",true);
  try{
    const buf=new Uint8Array(await file.arrayBuffer());
    $("sha-file-out").value=await C.sha256Hex(buf);
    setStatus("sha-file-status","✓ "+file.name+"（"+file.size.toLocaleString()+" 字节）"+more,true);
  }catch(e){ setStatus("sha-file-status","计算失败："+e.message,false); }
}
const drop=$("sha-drop"), fileInput=$("sha-file");
drop.addEventListener("click",()=>fileInput.click());
/* 清空 value，文件改过之后重新选同一个文件也能再次触发计算 */
fileInput.addEventListener("change",()=>{
  const f=fileInput.files[0]; fileInput.value=""; hashFile(f);
});
["dragover","dragenter"].forEach(ev=>drop.addEventListener(ev,e=>{
  e.preventDefault(); drop.classList.add("over"); }));
["dragleave","drop"].forEach(ev=>drop.addEventListener(ev,e=>{
  e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop",e=>
  hashFile(e.dataTransfer.files[0],e.dataTransfer.files.length-1));
/* 拖偏了也别让浏览器打开文件跳走：在 SHA256 页时整页都可放下。
   只拦截拖文件，拖文字进输入框不受影响 */
const shaActive=()=>document.querySelector("[data-panel=sha256]")
  .classList.contains("active");
const dragHasFiles=e=>!!(e.dataTransfer &&
  [...e.dataTransfer.types].includes("Files"));
window.addEventListener("dragover",e=>{
  if(!dragHasFiles(e)) return;
  e.preventDefault();
  if(shaActive()) drop.classList.add("over"); });
window.addEventListener("dragleave",e=>{ if(!e.relatedTarget)
  drop.classList.remove("over"); });
window.addEventListener("drop",e=>{
  if(!dragHasFiles(e)) return;
  e.preventDefault();
  drop.classList.remove("over");
  if(!shaActive()){ toast("切到 SHA256 页再拖文件计算"); return; }
  if(e.target!==drop&&!drop.contains(e.target))
    hashFile(e.dataTransfer.files[0],e.dataTransfer.files.length-1); });
