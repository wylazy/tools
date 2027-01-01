/* 字节与文本/HEX 互转 */
const te = new TextEncoder(), td = new TextDecoder("utf-8", {fatal:true});
export const textToBytes = s => te.encode(s);
export const bytesToText = b => td.decode(b);
export const bytesToHex = b => Array.from(b, x => x.toString(16).padStart(2,"0")).join("");
export function hexToBytes(s){
  const clean = String(s).replace(/0x/gi,"").replace(/[\s:_-]/g,"");
  if(clean.length % 2) throw new Error("HEX 长度必须是偶数");
  if(!/^[0-9a-fA-F]*$/.test(clean)) throw new Error("HEX 只能包含 0-9 和 a-f");
  const out = new Uint8Array(clean.length/2);
  for(let i=0;i<out.length;i++) out[i]=parseInt(clean.substr(i*2,2),16);
  return out;
}
