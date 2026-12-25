import type {Frame} from './model.ts'

// One deadline per display. A late frame does not accumulate a queue of paints.
// Forced resize/input paints bypass pacing. Physics always uses elapsed time.
export class PaintClock {
  private due=0
  private interval=0
  private load=0
  get lean(){return this.load>=12}
  sample(ms:number){
    this.load=Math.max(0,Math.min(36,this.load+(ms>15?3:ms<10?-1:0)))
  }
  reset(){this.due=this.interval=this.load=0}
  paint(now:number,urgent:boolean,active:boolean){
    const interval=active&&this.load<29?1000/60:1000/30
    const changed=this.interval!==interval||now<this.due-40
    if(!urgent&&!changed&&now+.9<this.due)return false
    this.due=(changed||urgent||now-this.due>=interval?now:this.due)+interval
    this.interval=interval
    return true
  }
}
export function animated(u:Frame,now:number){
  if(u.reduced||u.busy)return false
  if(u.tension!==undefined||u.dragX!==undefined||u.slide||u.pressed)return true
  if(u.model.task||u.panel==='lesson')return !!u.fx?.miss&&now-u.fx.start<320
  return !!(u.motion&&now-u.motion.start<760||
      u.fx&&now-u.fx.start<(u.fx.win||u.fx.type==='evolve'?1670:860)||
      u.demoAt&&now-u.demoAt<1250||u.tails?.length)
}

// Capture only the appearance of a displaced hit. No commands, clocks, save data,
// damage amounts or callbacks can be replayed from this buffer.
export function carry(u:Frame,next:Frame['model'],now:number):Frame['tails']{
  const a=u.motion,m=u.model
  if(u.panel!=='play'||u.reduced||m.screen!=='fight'||next.screen!=='fight'||
    next.stage.node!==m.stage.node||next.task||next.meeting||next.lighting||next.afterWin||
    next.player.id!==m.player.id||m.afterWin)return
  const live=(u.tails??[]).filter(v=>v.at<=now&&now-v.at<370)
  if(a&&(!m.reef?.current||a.damage>0)&&['guard','burst','light'].includes(a.kind)&&now>=a.start+125&&now<a.start+560){
    live.push({at:Math.min(now,a.start+215),element:m.player.element,guard:a.kind==='guard'})
  }
  return live.slice(-2)
}
