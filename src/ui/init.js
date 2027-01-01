/* 初始状态：先显示页面，各工具初始化互不影响 */
show(location.hash.slice(1)||"home",true);
for(const init of [genPassword,renderSsl,genUuid,genUa]){
  try{ init(); }catch(e){ console.error(e); }
}
