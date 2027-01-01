/* Base64 / Base58 通用 */
function codec(prefix,encodeFn,decodeFn){
  const type=()=>$(prefix+"-type").value;
  $(prefix+"-enc").addEventListener("click",()=>{
    try{
      const input=$(prefix+"-in").value;
      const bytes=type()==="hex"?C.hexToBytes(input):C.textToBytes(input);
      $(prefix+"-out").value=encodeFn(bytes);
      setStatus(prefix+"-status","✓ 编码完成（"+bytes.length+" 字节）",true);
    }catch(e){ setStatus(prefix+"-status","✗ "+e.message,false); }
  });
  $(prefix+"-dec").addEventListener("click",()=>{
    try{
      const bytes=decodeFn($(prefix+"-in").value);
      $(prefix+"-out").value=type()==="hex"?C.bytesToHex(bytes):C.bytesToText(bytes);
      setStatus(prefix+"-status","✓ 解码完成（"+bytes.length+" 字节）",true);
    }catch(e){
      setStatus(prefix+"-status","✗ "+(e.name==="TypeError"?"解码结果不是合法的 UTF-8 文本，试试切到 HEX 输出":e.message),false);
    }
  });
  $(prefix+"-swap").addEventListener("click",()=>{
    $(prefix+"-in").value=$(prefix+"-out").value; $(prefix+"-out").value="";
    setStatus(prefix+"-status","",true);
  });
}
codec("b64",b=>C.base64EncodeBytes(b,$("b64-urlsafe").checked),s=>C.base64DecodeToBytes(s));
codec("b58",b=>C.base58EncodeBytes(b),s=>C.base58DecodeToBytes(s));
