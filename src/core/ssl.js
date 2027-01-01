/* SSL 自签名证书 OpenSSL 命令生成 */
/* SSL 命令 */
export function isIp(s){
  if(/^\d{1,3}(\.\d{1,3}){3}$/.test(s)) return s.split(".").every(p=>+p<=255);
  return /^[0-9a-fA-F:]+$/.test(s) && s.includes(":");
}
export function buildSslCommands(namesInput, days, keyType, port){
  const names=String(namesInput).split(/[\s,;]+/).map(x=>x.trim()).filter(Boolean);
  if(!names.length) throw new Error("至少填一个域名或 IP");
  for(const n of names){
    if(!isIp(n) && !/^(\*\.)?[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?)+$/.test(n)
       && !/^[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?$/.test(n))
      throw new Error("「"+n+"」不像合法的域名或 IP");
  }
  days=Math.floor(days); port=Math.floor(port);
  if(!(days>=1&&days<=36500)) throw new Error("有效天数应在 1–36500 之间");
  if(!(port>=1&&port<=65535)) throw new Error("端口应在 1–65535 之间");
  const san=names.map(n=>(isIp(n)?"IP:":"DNS:")+n).join(",");
  const keyArg = keyType==="rsa4096" ? "rsa:4096"
    : keyType==="ec256" ? "ec -pkeyopt ec_paramgen_curve:P-256" : "rsa:2048";
  const gen="openssl req -x509 -newkey "+keyArg+" -sha256 -days "+days+
    " -nodes -keyout key.pem -out cert.pem -subj \"/CN="+names[0]+
    "\" -addext \"subjectAltName="+san+"\"";
  const local="openssl x509 -in cert.pem -noout -fingerprint -sha256\n"+
    "openssl x509 -in cert.pem -noout -subject -issuer -dates -ext subjectAltName";
  const host=names[0].replace(/^\*\./,"www.");
  const connect=isIp(host)&&host.includes(":") ? "["+host+"]:"+port : host+":"+port;
  const sni=isIp(host) ? "" : " -servername "+host;
  const remote="echo | openssl s_client -connect "+connect+sni+
    " 2>/dev/null | openssl x509 -noout -fingerprint -sha256";
  return {gen, local, remote};
}
