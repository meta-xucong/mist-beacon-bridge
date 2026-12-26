export function dropInOrder(draft:string,key:string,index:number){
  if(!/^[ABC]$/.test(key)||!/^[ABC]{0,3}$/.test(draft)||new Set(draft).size!==draft.length||
    !Number.isInteger(index)||index<0||index>2)return draft
  const order=[...draft],from=order.indexOf(key)
  if(from<0)order.splice(index,0,key)
  else if(index<order.length)[order[index],order[from]]=[order[from],order[index]]
  else {order.splice(from,1);order.push(key)}
  return order.join('')
}
export function editDraft(draft:string,id:string):string|undefined {
  if(id==='wipe')return ''
  if(id==='erase')return draft.slice(0,-1)
  if(id==='negate')return draft.startsWith('-')?draft.slice(1):'-'+draft
  if(/^digit-[0-9.]$/.test(id)){
    const d=id.slice(-1)
    const value=d==='.'&&(draft===''||draft==='-')?draft+'0.':draft+d
    return /^-?\d{0,7}(?:\.\d{0,4})?$/.test(value)?value:draft
  }
  if(/^place-[ABC]$/.test(id)){
    const key=id.slice(-1)
    return draft.includes(key)?draft.replace(key,''):draft+key
  }
  if(/^concept-[ABC]$/.test(id))return draft[0]===id.slice(-1)?'':id.slice(-1)
  if(/^reason-[ABC]$/.test(id)&&/^[ABC]{1,2}$/.test(draft))return draft[0]+id.slice(-1)
}
