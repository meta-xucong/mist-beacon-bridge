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
  if(/^concept-[ABC]$/.test(id))return draft[0]===id?'':id.slice(-1)
  if(/^reason-[ABC]$/.test(id))return (draft[0]??'-')+id.slice(-1)
}
