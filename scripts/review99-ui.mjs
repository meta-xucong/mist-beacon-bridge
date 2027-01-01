import {blind,checked,accept,tests,response,sheet,status} from './review99-rules.mjs'
const $=id=>document.getElementById(id)
const meta=JSON.parse($('data').textContent)
$('data').remove()
const review=!!meta.answers
const index=new Map(meta.cards.map(q=>[q.id,q]))
const keys=new Map(meta.answers?.map(q=>[q.id,q]))
const tell=s=>$('notice').textContent=s
let attempts=new Map(),saved=new Map(),pool=[],pos=0,dirty=false,ticket=0
let answer='',checks={},viewed=new Set()
const button=(where,label,fn)=>{
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn;$(where).append(b)
  return b
}
function describe(q,s){
  if(q.format==='number')return s
  return [...s].map((c,i)=>i&&q.format==='match'?q.reasons['ABC'.indexOf(c)]:q.choices.find(v=>v.id===c).label).join(' → ')
}
function show(){
  const q=pool[pos],r=saved.get(q.id),a=keys.get(q.id)
  answer=r?.solution||''
  checks=r?{...r}:{}
  $('question').selectedIndex=pos
  $('format').textContent=({number:'填数',match:'选答案，再选理由',sequence:'按顺序点选',single:'单选'})[q.format]
  $('ref').textContent=q.id+'  ·  '+q.stamp.slice(0,10)
  $('prompt').textContent=q.prompt
  $('action').textContent=review?'逐项核对':r?'已盲答':'独立作答'
  for(const key of ['items','solution','reason','checks','steps'])$(key).replaceChildren()
  $('steps').hidden=!review
  $('result').hidden=!review&&!r
  $('reset').hidden=review||!!r
  $('save').hidden=!!r
  $('body').hidden=false
  viewed=new Set()
  const draw=(level=0)=>{
    tell('')
    const hint=level?a.steps[level-1]:''
    $('hint').textContent=hint
    globalThis.drawQuestion($('canvas'),q,level,hint)
    viewed.add(level)
    ;[...$('steps').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(level===j)))
  }
  if(review||r){
    for(const c of [...q.choices,...(q.reasons||[]).map((label,i)=>({id:'理由 '+'ABC'[i],label}))]){
      const p=document.createElement('p')
      p.textContent=c.id+'  '+c.label;$('items').append(p)
    }
    const given=review?attempts.get(q.id).solution:r.solution
    $('result').textContent='盲答　'+describe(q,given)+(review?'　｜　参考　'+describe(q,a.answer):'')
  }
  if(review){
    ;['原题','找条件','看方法','看解答'].forEach((s,i)=>button('steps',s,()=>draw(i)))
    for(const [i,k] of tests.entries()){
      const row=document.createElement('div'),label=document.createElement('span')
      row.className='bar';label.textContent=['答案唯一','图意准确','步骤清楚'][i]
      row.append(label);$('checks').append(row)
      for(const v of [true,false]){
        const b=document.createElement('button')
        b.textContent=v?'通过':'有疑问'
        b.disabled=!!r
        b.setAttribute('aria-pressed',String(checks[k]===v))
        b.onclick=()=>{
          checks[k]=v
          ;[...row.querySelectorAll('button')].forEach(node=>node.setAttribute('aria-pressed',String(node===b)))
        }
        row.append(b)
      }
    }
    if(r)$('action').textContent=status(a,r)==='隔离'?'有分歧，待复查':'已核对'
  }else if(!r){
    if(q.format==='number'){
      const n=document.createElement('input')
      n.type='text';n.inputMode='decimal';n.maxLength=13;n.placeholder='填写数值'
      n.setAttribute('aria-label','数值')
      n.oninput=()=>answer=n.value
      $('solution').append(n)
    }else{
      const sync=()=>{
        const seq=q.format==='sequence'
        ;[...$('solution').children].forEach((b,j)=>{
          const c=q.choices[j],at=(seq?answer:answer.slice(0,1)).indexOf(c.id)
          b.setAttribute('aria-pressed',String(at>=0))
          b.textContent=(seq&&at>=0?(at+1)+' · ':c.id+'  ')+c.label
        })
        ;[...$('reason').children].forEach((b,j)=>{
          b.disabled=!answer
          b.setAttribute('aria-pressed',String(answer[1]==='ABC'[j]))
        })
      }
      for(const c of q.choices)button('solution',c.label,()=>{
        if(q.format==='sequence')answer=answer.includes(c.id)?answer.replace(c.id,''):answer+c.id
        else answer=c.id
        sync()
      })
      q.reasons?.forEach((s,j)=>button('reason','理由 '+'ABC'[j]+'　'+s,()=>{answer=answer[0]+'ABC'[j];sync()}))
      sync()
    }
  }
  draw()
  $('progress').textContent=pool.filter(c=>saved.has(c.id)).length+' / '+pool.length+' 题'
  $('export').disabled=!saved.size
}
function select(i){
  pos=(i+pool.length)%pool.length
  tell('')
  show()
}
const label=(q,i)=>(saved.has(q.id)?'✓ ':'')+(i+1)+'　'+q.prompt.slice(0,28)
function loadBook(){
  pool=meta.cards.filter(q=>q.book===$('book').value&&(!review||attempts.has(q.id)))
  $('question').replaceChildren(...pool.map((q,i)=>new Option(label(q,i),q.id)))
  select(Math.max(0,pool.findIndex(q=>!saved.has(q.id))))
}
function refresh(){
  const list=review?new Set([...attempts.keys()].map(k=>index.get(k).book)):null
  const old=$('book').value
  const books=meta.books.filter(b=>!list||list.has(b.id))
  $('book').replaceChildren(...books.map(b=>new Option(b.title,b.id)))
  if(books.some(b=>b.id===old))$('book').value=old
  for(const k of ['previous','next','pending','book','question'])$(k).disabled=!books.length
  $('resume').hidden=!review||!attempts.size
  if(books.length)loadBook()
  else tell('先读入独立盲答文件，只展开已作答的题。')
}
function pending(){
  for(let n=1;n<=pool.length;n++)if(!saved.has(pool[(pos+n)%pool.length].id))return select(pos+n)
  show();tell('本册已记完。请先导出进度。')
}
$('version').textContent='雾海灯塔队　/　V'+meta.version+'　·　'+meta.manifest.slice(0,10)
$('title').textContent=review?'02　图解复核':'01　独立盲答'
$('question').onchange=()=>select($('question').selectedIndex)
$('book').onchange=loadBook
$('previous').onclick=()=>select(pos-1)
$('next').onclick=()=>select(pos+1)
$('pending').onclick=pending
$('reset').onclick=show
$('save').onclick=()=>{
  const q=pool[pos]
  if(saved.has(q.id))return
  const solution=review?attempts.get(q.id).solution:response(q,answer)
  if(solution===undefined)return tell('请先完成作答。')
  const r={id:q.id,stamp:q.stamp,solution}
  if(review){
    if(viewed.size!==4)return tell('请先看完原题和三步讲解。')
    if(!tests.every(k=>typeof checks[k]==='boolean'))return tell('请逐项核对。')
    for(const k of tests)r[k]=checks[k]
  }
  saved.set(q.id,r);dirty=true;ticket++
  $('question').options[pos].text=label(q,pos)
  pending()
  if(review&&status(keys.get(q.id),r)==='隔离')tell('有分歧，已记入待复查。')
}
for(const id of ['import','more'])$(id).onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  const nonce=++ticket
  try{
    if(file.size>8*1024*1024)throw Error('文件过大')
    const data=JSON.parse(await file.text())
    if(nonce!==ticket)return
    if(id==='more')saved=accept(data,meta,index,checked,saved,attempts)
    else if(review)attempts=accept(data,meta,index,blind,attempts)
    else saved=accept(data,meta,index,blind,saved)
    refresh()
    tell('已读入 '+data.entries.length+' 题。')
  }catch(e){if(nonce===ticket)tell(e instanceof SyntaxError?'请读入导出的 JSON 文件。':e.message)}
}
$('export').onclick=()=>{
  if(!saved.size)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(sheet(meta,review?checked:blind,saved))],{type:'application/json'}))
  a.download=(review?'图解复核-':'独立盲答-')+meta.version+'-'+saved.size+'.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  dirty=false;tell('请核对文件已保存。')
}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}}
const assets=[...document.querySelectorAll('.atlas')]
$('save').disabled=true
$('import').disabled=true
Promise.all(assets.map(asset=>asset.decode())).then(()=>{
  $('save').disabled=false
  $('import').disabled=false
  refresh()
},()=>tell('题图未能载入，请重新打开完整文件。'))
