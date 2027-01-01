import {createHash} from 'node:crypto'

const digest=bytes=>createHash('sha256').update(bytes).digest('base64')

// Serialized into the small public HTML. Only release-pinned static files enter
// this loader. It does not know the account, save or competition endpoints.
async function launch(files){
  // A trickling textbook must not keep a different stalled file alive.
  const meter=document.querySelector('#loading progress')
  const total=files.reduce((s,f)=>s+f[2],0)
  let received=0
  function load([path,expected,size]){
    let idle,high=0
    const note=n=>{
      if(n<=high)return
      received+=n-high
      high=n
      if(meter&&meter.value<1)meter.value=.95*received/total
    }
    const main=new AbortController(), spare=new AbortController()
    return new Promise((resolve,reject)=>{
      let done=false,started=false,failed=0
      const limit=setTimeout(()=>finish(null),90000)
      function finish(value){
        if(done)return
        done=true
        clearTimeout(idle)
        window.removeEventListener('online',retry)
        clearTimeout(limit)
        main.abort()
        spare.abort()
        if(value)resolve(value)
        else reject(Error('STARTUP_FILE'))
      }
      function retry(){
        if(started||done)return
        started=true
        clearTimeout(idle)
        void read(true)
      }
      function progress(){
        if(done||started)return
        clearTimeout(idle)
        idle=setTimeout(retry,2450)
      }
      async function read(other){
        try{
          const response=await fetch(path+(other?'?resume=1':''),{
            credentials:other?'omit':'same-origin',mode:'same-origin',redirect:'error',
            signal:(other?spare:main).signal,cache:other?'no-store':'default',
            priority:path===files[0][0]?'high':'auto'
          })
          if(response.status!==200)throw Error('HTTP')
          if(done)return
          let bytes
          if(typeof response.body?.getReader!=='function'){
            // No byte progress signals in older WebViews. Don't double the download.
            clearTimeout(idle)
            bytes=new Uint8Array(await response.arrayBuffer())
          }else{
            bytes=new Uint8Array(size)
            let offset=0
            const reader=response.body.getReader()
            for(;;){
              const part=await reader.read()
              if(done)return
              if(part.done)break
              bytes.set(part.value,offset)
              offset+=part.value.length
              if(part.value.length){note(offset);progress()}
            }
            if(offset!==size)throw Error('SIZE')
          }
          if(done)return
          if(bytes.byteLength!==size)throw Error('SIZE')
          clearTimeout(idle)
          note(size)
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
      window.addEventListener('online',retry)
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
  const pending=files.map(load)
  try{
    if(pending.length===3){
      install(await pending.shift())
      if(typeof window.mistIdentity!=='function')throw Error('NO_PORT')
    }
    const [engine,course]=pending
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

// Both editions load the engine and course. Only the hosted account edition
// prepends a portal. Pin decoded bytes so compressed and cached copies agree.
export function releaseLoader(entries){
  const names=entries.map(([path])=>path)
  const [game,course]=names.slice(-2)
  if(!(names.length===2||names.length===3&&names[0]==='identity.js')||
    !/^game-[a-f0-9]{12}\.js$/.test(game)||!/^lessons-[a-f0-9]{12}\.json$/.test(course))
    throw Error('Unexpected launch files')
  const files=entries.map(([name,body])=>[name,digest(body),Buffer.byteLength(body)])
  // The HTML parser normalizes CRLF even for an inline script.
  const loader='('+launch.toString().replace(/\r\n?/g,'\n')+')('+JSON.stringify(files)+')'
  if(/<\/script/i.test(loader))throw Error('Unexpected loader text')
  const csp=[digest(loader),...files.slice(0,-1).map(f=>f[1])].map(d=>" 'sha256-"+d+"'").join('')
  return {loader,csp}
}

export function splitLanding(html,js,assets){
  const sketch=html.match(/<script id="sketch" type="application\/json">([^<]+)<\/script>/)
  if(!sketch)return null
  const file=html.match(/<script defer src="(game-[a-f0-9]{12}\.js)"><\/script>/)
  const bank=html.match(/<link rel="preload" href="(lessons-[a-f0-9]{12}\.json)" as="fetch" crossorigin="anonymous" integrity="sha256-[A-Za-z0-9+/=]+">/)
  if(!file||!bank||!assets.has(file[1])||!assets.has(bank[1]))throw Error('Invalid launch manifest')
  const port='document.getElementById("sketch").textContent='+JSON.stringify(sketch[1])+';\n'+js
  const {loader,csp}=releaseLoader([['identity.js',port],[file[1],assets.get(file[1])],[bank[1],assets.get(bank[1])]])
  const shell=html.replace(sketch[1],'').replace(bank[0],'')
    .replace('<link rel="preload" as="script" href="'+file[1]+'">','')
    .replace(file[0],()=>'<script>'+loader+'</script>')
  return {html:shell,js:port,csp}
}
