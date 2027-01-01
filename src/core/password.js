/* 密码生成 */
import { randomInt, requireSecureRandom } from "./random.js";
const PW_POOLS={
  upper:{full:"ABCDEFGHIJKLMNOPQRSTUVWXYZ", clear:"ABCDEFGHJKMNPQRSTUVWXYZ"},
  lower:{full:"abcdefghijklmnopqrstuvwxyz", clear:"abcdefghjkmnpqrstuvwxyz"},
  digit:{full:"0123456789", clear:"23456789"},
  symbol:{full:"_.!@#$%&*?", clear:"_.!@#$%&*?"}
};
export function generatePassword(len, types, excludeConfusing){
  requireSecureRandom("密码生成");
  const pools=types.map(t=>PW_POOLS[t][excludeConfusing?"clear":"full"]);
  if(!pools.length) throw new Error("至少选一种字符类型");
  if(len<pools.length) throw new Error("长度不能小于已选字符类型数");
  const all=pools.join(""), chars=pools.map(p=>p[randomInt(p.length)]);
  while(chars.length<len) chars.push(all[randomInt(all.length)]);
  for(let i=chars.length-1;i>0;i--){ const j=randomInt(i+1); [chars[i],chars[j]]=[chars[j],chars[i]]; }
  return {password:chars.join(""), poolSize:all.length,
    entropy:Math.round(len*Math.log2(all.length))};
}
