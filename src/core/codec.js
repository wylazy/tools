/* Base64 / Base58 编解码 */
/* Base64 */
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
export function base64EncodeBytes(bytes, urlSafe){
  let out = "";
  for(let i=0;i<bytes.length;i+=3){
    const a=bytes[i], b=bytes[i+1], c=bytes[i+2];
    out += B64[a>>2] + B64[((a&3)<<4)|((b??0)>>4)];
    out += b===undefined ? "=" : B64[((b&15)<<2)|((c??0)>>6)];
    out += c===undefined ? "=" : B64[c&63];
  }
  return urlSafe ? out.replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"") : out;
}
export function base64DecodeToBytes(s){
  let clean = String(s).replace(/\s/g,"").replace(/-/g,"+").replace(/_/g,"/");
  if(!/^[A-Za-z0-9+/]*={0,2}$/.test(clean)) throw new Error("不是合法的 Base64（含有非法字符）");
  while(clean.length % 4) clean += "=";
  const rev = {}; for(let i=0;i<64;i++) rev[B64[i]]=i;
  const out = [];
  for(let i=0;i<clean.length;i+=4){
    const [a,b,c,d] = [clean[i],clean[i+1],clean[i+2],clean[i+3]];
    if(rev[a]===undefined || rev[b]===undefined) throw new Error("不是合法的 Base64");
    out.push((rev[a]<<2)|(rev[b]>>4));
    if(c!=="="){ if(rev[c]===undefined) throw new Error("不是合法的 Base64");
      out.push(((rev[b]&15)<<4)|(rev[c]>>2)); }
    if(d!=="="){ if(rev[d]===undefined) throw new Error("不是合法的 Base64");
      out.push(((rev[c]&3)<<6)|rev[d]); }
  }
  return new Uint8Array(out);
}
/* Base58 (Bitcoin) */
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
export function base58EncodeBytes(bytes){
  if(!bytes.length) return "";
  let zeros=0; while(zeros<bytes.length && bytes[zeros]===0) zeros++;
  const digits=[0];
  for(let i=zeros;i<bytes.length;i++){
    let carry=bytes[i];
    for(let j=0;j<digits.length;j++){ carry += digits[j]<<8; digits[j]=carry%58; carry=(carry/58)|0; }
    while(carry){ digits.push(carry%58); carry=(carry/58)|0; }
  }
  let out="1".repeat(zeros);
  if(!(digits.length===1 && digits[0]===0))
    for(let i=digits.length-1;i>=0;i--) out+=B58[digits[i]];
  return out;
}
export function base58DecodeToBytes(s){
  const clean=String(s).replace(/\s/g,"");
  if(!clean) return new Uint8Array(0);
  let zeros=0; while(zeros<clean.length && clean[zeros]==="1") zeros++;
  const bytes=[0];
  for(let i=zeros;i<clean.length;i++){
    const v=B58.indexOf(clean[i]);
    if(v<0) throw new Error("不是合法的 Base58：字符「"+clean[i]+"」不在字母表里");
    let carry=v;
    for(let j=0;j<bytes.length;j++){ carry += bytes[j]*58; bytes[j]=carry&0xff; carry>>=8; }
    while(carry){ bytes.push(carry&0xff); carry>>=8; }
  }
  const body = (bytes.length===1 && bytes[0]===0) ? [] : bytes.reverse();
  return new Uint8Array([...Array(zeros).fill(0), ...body]);
}
