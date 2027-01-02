// Values shared by the manager screens and the authoritative account service.
export const maxShips=5, maxDevices=5, pairLifetime=120000
export const portraits=['铃芽鹿','月贝兔','霞翼鲸','泡盔獭','苔帽蟹','芽绒鼠','炉铃雀']
export const devices=['电脑','手机','平板']
export const marks=['贝壳','星星','小船','船锚','月亮','灯塔']
export function address(raw){
  if(typeof raw!=='string'||raw.length>300)return ''
  const value=raw.trim().toLowerCase(),[local]=value.split('@')
  if(value.length>254||local.length>64||local.startsWith('.')||local.endsWith('.')||local.includes('..'))return ''
  return /^[a-z0-9.!#$%&'*+/=?^_~{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(value)?value:''
}
// Usernames and legacy e-mail logins occupy disjoint namespaces.
export function username(raw){
  if(typeof raw!=='string'||raw.length>80)return ''
  const name=raw.normalize('NFKC').trim().toLowerCase()
  return /^[a-z0-9一-鿿][a-z0-9一-鿿_]{1,19}$/.test(name)?name:''
}
export const accountId=value=>username(value)||address(value)
export function passwordOK(value,email){
  if(typeof value!=='string'||value.length>256)return false
  const n=Array.from(value).length
  return n>=15&&n<=128&&value.trim().length>=1&&new Set(value).size>=4&&
    value.toLowerCase()!==email&&!/^(?:1234567890?|password|qwerty|abcdef|letmein|admin|iloveyou|abc123|\s)+[0-9!@#]*$/i.test(value)
}
export const shipName=s=>typeof s==='string'&&/^[\p{L}\p{N}·]{1,8}$/u.test(s.trim())?s.trim():''
export const validId=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s)
export const validKey=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s)
export const ttl=(role,remember)=>role==='admin'?900000:remember?2592000000:43200000
export function active(s,now){
  return !!s&&s.deadline>now&&s.seen<=now&&
    (s.remember===1||now-s.seen<(s.pid?1800000:900000))
}
