import {type Paint,ink,paper,gold,mint,white} from './paint.ts'
import {artPart} from './atelier.ts'
import {glow,flare,ease,unit} from './shine.ts'
import {bridgeLoad} from './transfer.ts'
import {cable,cut,fibres,hull} from './rescueArt.ts'
import {crestWave} from './rigging.ts'
import {passenger} from './signalArt.ts'

export type CrossingShot='mast'|'storm'|'repair'|'lift'|'sailing'|'home'
// Waterline is the origin of every ship. The deck rotates about fixed sockets.
// On a broken lift the top of each claw touches the underside at its own X.
export function bridgeScene(p:Paint,shot:CrossingShot,t:number,progress:number,solo:boolean){
  const c=p.c,storm=shot==='storm',locked=shot==='lift'||shot==='sailing'||shot==='home'
  const sail=shot==='sailing'||shot==='home',home=shot==='home'
  const load=bridgeLoad(locked,shot==='lift'?progress:1)
  const move=home?1:sail?ease(progress):0
  const lower=home?ease(progress*1.6):0
  const slope=(.058+.988*load.tight)*(1-lower)
  const pier=74,deck=114,span=74,tip=pier-Math.cos(slope)*span,top=deck-Math.sin(slope)*span
  const hookY=38+(1-load.hook)*33
  // Atmospheric separation keeps the low-contrast background behind the rope.
  glow(p,0,123,122,'#10567d',.53)
  if(storm)for(let j=0;j<38;j++){
    const x=(j*73%333)-162,y=(j*43+t*123)%163
    p.line([x,y,x-5,y+13],'#b3dcff78',1.1)
  }
  for(const d of [-1,1]){
    const x=d*pier,edge=d*169
    for(let i=0;i<3;i++){
      const u=x+d*(19+i*29)
      p.box(u-4,deck,8,50,2,'#694432',ink,1)
      p.line([u-2,deck+5,u-2,deck+43],'#d99b61',1.6)
      crestWave(p,u,deck+49,12,t)
    }
    artPart(p,'board',(x+edge)/2,deck,96,10)
    c.save();c.translate(x,162);c.scale(1,-.36);c.globalAlpha*=.28;artPart(p,'tower',0,-68,48,144);c.restore()
    artPart(p,'tower',x,91,48,144)
    crestWave(p,x,163,37,t)
    glow(p,x,35,27,locked?gold:'#88bddd',locked?.85:.33)
    if(locked)flare(p,x,35,4+Math.sin(t*3),gold)
    if(storm){
      const u=d*(28+Math.sin(t*3+d)*4),v=66+Math.sin(t*3+d)*5
      cable(p,x,26,u,v,16,t)
      fibres(p,u,v,-d,t)
      flare(p,u,v,5,'#ffd683')
    }else{
      cable(p,x,26,0,hookY,load.slack*.56,t,1,locked)
      cable(p,x,26,d*tip,top-4,load.slack*.52,t,.91,locked)
      if(locked)cable(p,0,hookY,d*tip,top-4,load.slack*.6,t,.83,true)
    }
    c.save();c.translate(x,deck);c.scale(-d,1);c.rotate(-slope)
    artPart(p,'board',span*.5,0,span+2,11)
    p.line([0,-5,span,-5],locked?gold:'#ffc1a3',1.5)
    for(let i=0;i<4;i++){
      const q=1+i*23
      p.line([q,-3,q,-14],'#452433',3.4)
      p.line([q+1,-4,q+1,-14],'#e0a159',1.3)
    }
    p.line([1,-14,70,-14],'#77412e',3)
    p.line([1,-15,70,-15],'#f7ba72',1)
    c.restore()
    c.save();c.translate(x,deck);c.rotate(d*slope*2);cut(p,'winch',0,0,21);c.restore()
  }
  if(!storm){
    if(load.hook<.9)cut(p,'bolt',0,hookY,43)
    else cut(p,'hook',0,hookY+3,35)
    if(locked&&progress<1)flare(p,0,hookY,18*Math.sin(load.hook*Math.PI),white)
  }
  // The anchor takes the load; the crab stays at water level until the deck
  // clears its claws. A short dive carries it around the outer pier.
  const freed=load.release,sw=88-freed*33,cx=freed*121
  const rest=freed>.14,shore=ease((freed-.51)/.49)
  const underside=deck-Math.tan(.058)*(pier-26)+4
  const cy=underside+39-63*shore+Math.sin(freed*Math.PI)*23
  c.save()
  c.beginPath();c.rect(-162,-8,324,202);c.clip()
  glow(p,cx,cy,sw*.78,rest?mint:'#ffb969',.4)
  cut(p,rest?'rest':'carry',cx,cy,sw)
  c.restore()
  if(freed>0&&freed<.94)crestWave(p,cx,192,34*Math.sin(freed*Math.PI),t)
  if(!locked||load.tight<.09)for(const d of [-1,1]){
    const x=d*27
    p.line([x-10,underside-1,x+10,underside-1],'#692b22',4)
    flare(p,x,underside-2,6+Math.sin(t*4),gold)
    p.line([x+d*14,underside+5,x+d*20,underside+9],'#ffdc92',2)
  }
  if(freed>.88)p.icon('heart',cx,cy-32,17,'#ff889d')
  const human=home?ease((progress-.62)/.38):0
  passenger(p,-118+human*241,deck-5-5*Math.abs(Math.sin(human*12)),.83)
  const red=-61+188*move,green=solo?-135:-135+190*move
  const drift=Math.sin(t*2)*1.7
  if(sail&&!solo)cable(p,green+23,189+drift,red-30,178,5,t,.8,true)
  if(sail&&solo){
    p.box(-166,170,8,30,2,'#a5672d',gold)
    cable(p,-162,174,green-12,192,4,t,.8)
  }
  hull(p,green,199,60,true,t,sail&&!solo)
  hull(p,red,188,move?74:86,false,t,sail)
  if(storm||shot==='mast'){
    const contact=red+13
    glow(p,contact,deck-1,22,'#ffbc61',shot==='mast'?.78:.37)
    flare(p,contact,deck-1,shot==='mast'?8+2*Math.sin(t*4):5,'#fff6b9')
    for(let j=0;j<3;j++){
      const a=2.9+j*.73
      p.line([contact+Math.cos(a)*10,deck+Math.sin(a)*10,contact+Math.cos(a)*16,deck+Math.sin(a)*16],gold,2)
    }
    if(shot==='mast'){
      glow(p,green,188,34,mint,.31)
    }
  }
  if(home&&human>.85)flare(p,114,deck-35,8,mint)
}
