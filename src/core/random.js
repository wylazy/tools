/* 安全随机数 */
/* 安全随机 */
export const hasSecureRandom=()=>!!(globalThis.crypto && crypto.getRandomValues);
export function randomInt(max){ /* [0,max) 无偏；无安全随机时仅供 UA 这类非安全用途降级 */
  if(!hasSecureRandom()) return Math.floor(Math.random()*max);
  const limit=Math.floor(4294967296/max)*max, buf=new Uint32Array(1);
  do{ crypto.getRandomValues(buf); }while(buf[0]>=limit);
  return buf[0]%max;
}
export function requireSecureRandom(what){
  if(!hasSecureRandom())
    throw new Error(what+"需要安全随机数：请用 https、localhost 或本地文件打开本页，不要用 http 明文地址");
}
