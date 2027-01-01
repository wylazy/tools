/* UUID v4 / v7 */
import { bytesToHex } from "./bytes.js";
import { requireSecureRandom } from "./random.js";
/* UUID */
export function uuidV4(){
  requireSecureRandom("UUID 生成");
  if(crypto.randomUUID) return crypto.randomUUID();
  const b=new Uint8Array(16); crypto.getRandomValues(b);
  b[6]=(b[6]&0x0f)|0x40; b[8]=(b[8]&0x3f)|0x80;
  return formatUuid(b);
}
export function uuidV7(nowMs){
  requireSecureRandom("UUID 生成");
  const b=new Uint8Array(16); crypto.getRandomValues(b);
  let t=BigInt(nowMs ?? Date.now());
  for(let i=5;i>=0;i--){ b[i]=Number(t&0xffn); t>>=8n; }
  b[6]=(b[6]&0x0f)|0x70; b[8]=(b[8]&0x3f)|0x80;
  return formatUuid(b);
}
function formatUuid(b){
  const h=bytesToHex(b);
  return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20);
}
