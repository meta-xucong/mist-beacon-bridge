export async function boardRead(p,mode){
  if(p.cloudRead)return p.cloudRead()
  return p.evaluate(async mode=>{
    const db=await new Promise((ok,no)=>{const q=indexedDB.open('mist-harbor-demo-v1');q.onsuccess=()=>ok(q.result);q.onerror=no})
    const pair=await new Promise((ok,no)=>{
      const q=db.transaction('bridge').objectStore('bridge').get(mode)
      q.onsuccess=()=>ok(q.result)
      q.onerror=no
    })
    db.close()
    return JSON.parse(pair.current.body)
  },mode)
}
