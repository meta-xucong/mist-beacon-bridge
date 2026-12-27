import assert from 'node:assert/strict'
export async function boardCloud(p){
  const go=k=>p.locator('[data-act="'+k+'"]').click()
  const fill=(name,value)=>p.locator('input[name="'+name+'"]').fill(value)
  const submit=()=>p.locator('button[type=submit]').click()
  const password='Sea lights over the water 246'
  p.on('response',r=>{
    if(!r.url().endsWith('/cloud'))return
    if(!r.ok())void r.text().then(s=>console.error('cloud',s.slice(0,60),r.request().postDataJSON()?.move?.command?.type)).catch(()=>{})
  })
  await go('register')
  await fill('email','story@example.org')
  await fill('newPass',password)
  await fill('repeat',password)
  await Promise.all([p.waitForEvent('download'),go('download')])
  await p.locator('[name=safe]').check()
  await submit()
  await fill('password',password)
  await submit()
  const card=p.locator('button.ship').first()
  const ship=(await card.getAttribute('data-act')).split('-')[1]
  await card.click()
  const ranking=process.argv.includes('--v049')
  const reports=[]
  if(ranking){
    await go('adventureSettings')
    await p.locator('[name=enabled]').check()
    await submit()
    p.on('response',async r=>{
      if(r.url().endsWith('/adventure')&&r.request().postDataJSON()?.op==='sync'){
        const data=await r.json().catch(()=>null)
        if(data?.ack){reports.push(data);console.log('Adventure',data.windows[0].items,...data.ack.map(a=>a[1]))}
        else console.error('bad sync',r.status(),data?.error)
      }
    })
  }
  await p.locator('[name=cloud]').check()
  await submit()
  await go('seaStart')
  const ready=async()=>{
    await p.waitForSelector('[data-action]')
    await p.waitForSelector('#tideflash[data-state=synced]',{state:'attached',timeout:18000})
  }
  await ready()
  const reload=p.reload.bind(p)
  p.reload=async(...args)=>{
    await ready()
    const response=await reload(...args)
    await go('seaPlay-0')
    await ready()
    return response
  }
  p.cloudRead=async()=>{
    const data=await p.evaluate(async id=>{
      const db=await new Promise(ok=>{const r=indexedDB.open('mist-harbor-demo-v1-ship-'+id);r.onsuccess=()=>ok(r.result)})
      const got=await new Promise(ok=>{
        const q=db.transaction('bridge').objectStore('bridge').getAll(IDBKeyRange.bound('personal-v1/sail/','personal-v1/sail/\uffff'))
        q.onsuccess=()=>ok(q.result)
      })
      db.close()
      return JSON.parse(got[0].save.body)
    },ship)
    return data
  }
  p.cloudBack=async()=>{
    await ready()
    await p.locator('[data-action=pause]').click()
    await p.locator('[data-action=account]').click()
    await go('seaMap')
    await go('seaRow-0')
    await go('seaHistory')
    await go('seaRev-2')
    await go('seaRestore')
    await go('seaPlay-0')
    await ready()
  }
  p.cloudCheck=async()=>{
    await ready()
    const state=await p.cloudRead()
    await p.reload()
    assert.deepEqual(await p.cloudRead(),state)
    console.log('PASS cloud reloaded final server revision',state.rev)
    if(ranking){
      assert(reports.length>=10)
      const q=reports.at(-1).windows[0]
      assert(q.items[0]>=96&&q.items[3]>=80)
      assert(!reports.some(r=>r.ack.some(a=>a[1]==='invalid')))
      console.log('PASS automatic uploads alongside cloud saves',q.points,q.items)
    }
  }
}
