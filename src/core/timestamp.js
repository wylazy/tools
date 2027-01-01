/* 时间戳与文本日期互转 */
/* 时间戳：自动识别秒/毫秒/微秒/纳秒 */
export function timestampToMs(input){
  const s=String(input).trim();
  if(!/^-?\d+(\.\d+)?$/.test(s)) throw new Error("时间戳应为纯数字");
  const n=Number(s), abs=Math.abs(n);
  if(abs<1e11) return n*1000;          /* 秒 */
  if(abs<1e14) return n;               /* 毫秒 */
  if(abs<1e17) return n/1000;          /* 微秒 */
  return n/1e6;                        /* 纳秒 */
}
/* 文本日期 2006-01-02 13:14:15（本地时区）→ 毫秒时间戳 */
export function parseDateTimeText(input){
  const s=String(input).trim();
  const m=/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/.exec(s);
  if(!m) throw new Error("日期格式应为 2006-01-02 13:14:15");
  const [y,mo,d,h,mi,se]=[+m[1],+m[2],+m[3],+(m[4]??0),+(m[5]??0),+(m[6]??0)];
  const date=new Date(y,mo-1,d,h,mi,se);
  if(date.getFullYear()!==y||date.getMonth()!==mo-1||date.getDate()!==d||
     date.getHours()!==h||date.getMinutes()!==mi||date.getSeconds()!==se)
    throw new Error("这个日期时间不存在（检查月份、日期和时分秒范围）");
  return date.getTime();
}
