/* SSL */
function renderSsl(){
  try{
    const r=C.buildSslCommands($("ssl-names").value,+$("ssl-days").value,
      $("ssl-key").value,+$("ssl-port").value);
    $("ssl-gen").textContent=r.gen; $("ssl-local").textContent=r.local;
    $("ssl-remote").textContent=r.remote; setStatus("ssl-err","",true);
  }catch(e){ setStatus("ssl-err",e.message,false); }
}
["ssl-names","ssl-days","ssl-key","ssl-port"].forEach(id=>
  $(id).addEventListener("input",renderSsl));
