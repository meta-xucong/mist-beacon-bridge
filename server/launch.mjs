import {createHash} from 'node:crypto'

const digest=bytes=>createHash('sha256').update(bytes).digest('base64')

// Serialized into the small public HTML. Only release-pinned static files enter
// this loader. It does not know the account, save or competition endpoints.
async function launch(files){
  const tasks=new Set()
  let timer
  function progress(){
    clearTimeout(timer)
    if(tasks.size)timer=setTimeout(()=>{
      for(const retry of [...tasks])retry()
    },2450)
  }
  function load([path,expected,size]){
    const main=new AbortController(), spare=new AbortController()
    return new Promise((resolve,reject)=>{
      let done=false,started=false,failed=0
      const limit=setTimeout(()=>finish(null),90000)
      function finish(value){
        if(done)return
        done=true
        tasks.delete(retry)
        if(!tasks.size)clearTimeout(timer)
        clearTimeout(limit)
        main.abort()
        spare.abort()
        if(value)resolve(value)
        else reject(Error('STARTUP_FILE'))
      }
      function retry(){
        if(started||done)return
        started=true
        tasks.delete(retry)
        void read(true)
      }
      async function read(other){
        try{
          const response=await fetch(path+(other?'?resume=1':''),{
            credentials:other?'omit':'same-origin',mode:'same-origin',redirect:'error',
            signal:(other?spare:main).signal,cache:other?'no-store':'default',
            priority:path==='identity.js'?'high':'auto'
          })
          if(response.status!==200)throw Error('HTTP')
          const bytes=new Uint8Array(size)
          let offset=0
          const reader=response.body.getReader()
          for(;;){
            const part=await reader.read()
            if(done)return
            if(part.done)break
            bytes.set(part.value,offset)
            offset+=part.value.length
            if(part.value.length)progress()
          }
          if(offset!==size)throw Error('SIZE')
          const hash=await crypto.subtle.digest('SHA-256',bytes)
          if(btoa(String.fromCharCode(...new Uint8Array(hash)))!==expected)throw Error('CONTENT')
          finish(bytes)
        }catch{
          if(done)return
          ;(other?spare:main).abort()
          if(++failed===2)finish(null)
          else retry()
        }
      }
      tasks.add(retry)
      progress()
      void read(false)
    }).catch(()=>null)
  }
  function install(bytes){
    if(!bytes)throw Error('STARTUP_MISSING')
    const script=document.createElement('script')
    script.textContent=new TextDecoder('utf-8',{fatal:true}).decode(bytes)
    document.head.appendChild(script)
    script.remove()
  }
  const [port,engine,course]=files.map(load)
  try{
    install(await port)
    if(typeof window.mistIdentity!=='function')throw Error('NO_PORT')
    window.mistCourse=course
    install(await engine)
  }catch{
    window.dispatchEvent(new Event('mist-incomplete'))
    const phase=document.getElementById('phase')
    if(phase)phase.textContent='靠岸中断'
    const retry=document.getElementById('retryPort')
    if(retry)retry.style.visibility='visible'
  }
}

export function splitLanding(html,js,assets){
  const sketch=html.match(/<script id="sketch" type="application\/json">([^<]+)<\/script>/)
  if(!sketch)return null
  const file=html.match(/<script defer src="(game-[a-f0-9]{12}\.js)"><\/script>/)
  const bank=html.match(/<link rel="preload" href="(lessons-[a-f0-9]{12}\.json)" as="fetch" crossorigin="anonymous" integrity="sha256-[A-Za-z0-9+/=]+">/)
  if(!file||!bank||!assets.has(file[1])||!assets.has(bank[1]))throw Error('Invalid launch manifest')
  const port='document.getElementById("sketch").textContent='+JSON.stringify(sketch[1])+';\n'+js
  const files=[['identity.js',Buffer.from(port)],[file[1],assets.get(file[1])],[bank[1],assets.get(bank[1])]]
    .map(([name,body])=>[name,digest(body),body.length])
  const loader='('+launch.toString()+')('+JSON.stringify(files)+')'
  if(/<\/script/i.test(loader))throw Error('Unexpected loader text')
  const shell=html.replace(sketch[1],'').replace(bank[0],'')
    .replace('<link rel="preload" as="script" href="'+file[1]+'">','')
    .replace(file[0],()=>'<script>'+loader+'</script>')
  return {html:shell,js:port,csp:[digest(loader),files[0][1],files[1][1]].map(d=>" 'sha256-"+d+"'").join('')}
}
