import {Paint} from '../src/ui/paint.ts'
import {originalTask} from '../src/ui/quiz.ts'

// Use the game's original-question view, including number pictures and boards.
const textures=Object.fromEntries([...document.querySelectorAll('.atlas')].map(img=>[img.id,img]))
globalThis.drawQuestion=(canvas,q,level=0,hint='')=>{
  const c=canvas.getContext('2d')
  c.setTransform(2,0,0,2,0,0)
  c.fillStyle='#102f44'
  c.fillRect(0,0,480,268)
  const view={panel:'original',reduced:true,model:{lesson:q},draft:'',marks:[]}
  globalThis.drawCue=q.cue
  try{originalTask(new Paint(c,textures),view,q.prompt,hint,level,12,8,456,252)}
  finally{delete globalThis.drawCue}
}
