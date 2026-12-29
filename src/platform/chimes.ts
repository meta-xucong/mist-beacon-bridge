// Small original scores. The browser and the offline mini-game use the
// same samples, down to the transient at the start of the wooden latch.
const scores={
  tap:['wood',0,.068,340],wrong:['felt',.083,.14,349,294],
  bubble:['drop',.045,.148,392,587],guard:['metal',.046,.21,220,440],
  burst:['wind',.042,.235,196,294,392,587],crest:['wind',.072,.19,330,247,165],
  ignite:['glass',.079,.28,659,988,1318],chime:['glass',.07,.225,784,1047],
  haul:['wood',.08,.16,173,220,293],latch:['wood',.075,.238,196,147,392],
  steady:['felt',.071,.23,392,494,587],bell:['metal',.042,.52,523,1047],
  relay:['pluck',.058,.174,392,659,523],twin:['wind',.108,.147,659,988],
  coach:['pluck',.095,.253,392,587,784,988],shelter:['metal',.069,.315,330,494,660],
  grow:['glass',.071,.32,392,494,587,784,988,1175],join:['pluck',.088,.308,523,659,784,1047],
  win:['glass',.074,.31,587,784,988,1175],haven:['drop',.084,.296,330,494,659],
  convoy:['pluck',.093,.335,330,494,659,784,988],home:['felt',.135,.47,523,659,784,659,1047],
  sail:['felt',.114,.308,392,523,659],pearl:['drop',.072,.25,660,990,1320],
  untie:['wood',.068,.199,247,494,740],lee:['wind',.106,.275,523,659,784]
} as const
export type Tone=keyof typeof scores
export const voices=Object.keys(scores) as Tone[]
export const sampleRate=16000
const tau=2*Math.PI
export function synth(name:Tone){
  const [color,step,life,...pitches]=scores[name]
  const samples=new Float32Array(Math.ceil(sampleRate*(step*(pitches.length-1)+life)))
  const percussive=color==='wood'||color==='pluck'||color==='metal'
  const attack=percussive?.003:color==='felt'?.018:.008
  let seed=17
  for(const [k,hz] of pitches.entries()){
    const start=Math.floor(sampleRate*step*k)
    const gain=(name==='tap'?.095:name==='wrong'?.125:.162)*(k===0?1:.88)
    let air=0
    for(let j=0;j<life*sampleRate&&start+j<samples.length;j++){
      const t=j/sampleRate,q=t/life,w=t*tau*hz
      const envelope=Math.min(1,t/attack)*(1-q)**2*Math.exp(-q*(percussive?3.8:1.9))
      seed=Math.imul(1664525,seed)+1013904223|0
      air=.72*air+.28*(seed/2147483648)
      let z=Math.sin(w)
      switch(color){
        case 'wood': z=Math.sin(w*(1.13-.19*q))+.35*Math.sin(w*2.86)+air*1.23*Math.exp(-t*61);break
        case 'metal':z+=.39*Math.sin(w*2.37)*Math.exp(-t*14)+.34*Math.sin(w*1.008)+air*.7*Math.exp(-60*t);break
        case 'drop':z=Math.sin(w*(.85+q*.35))+.18*Math.sin(w*2.01);break
        case 'wind':z=.72*Math.sin(w*(1-.145*q))+air*.79*Math.sin(q*Math.PI);break
        case 'glass':z+=.24*Math.sin(w*2.01)+.18*Math.sin(w*3.16)*Math.exp(-t*12);break
        case 'felt':z+=.23*Math.sin(w*1.5)+.24*Math.sin(w*.5);break
        case 'pluck':z+=.34*Math.sin(2*w)*Math.exp(-14*t)+.2*Math.sin(3*w)*Math.exp(-42*t);break
      }
      samples[start+j]+=gain*envelope*z
    }
  }
  return samples
}
