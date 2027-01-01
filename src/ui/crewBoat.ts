import {piece} from './voyageArt.ts'
import {type Paint,gold,mint,ink} from './paint.ts'
import {artPart} from './atelier.ts'

type Rider={index:number}

// The same bow and star identify the leader on the recruit and departure screens.
export function crewBoat(p:Paint,crew:Rider[],x:number,y:number,w:number,h:number,home?:Rider){
  if(!crew.length)return
  const shore=home?Math.min(w*.24,h*.7):0
  const boat=Math.min(w-shore,h*(crew.length*.64+.77)),cx=x-shore/2
  const step=Math.min(h*.75,(boat*.82)/crew.length),diameter=step*.99
  const lip=y+h*.21,keel=h*.28
  const fore=cx-step*(crew.length-1)/2
  p.line([cx-boat*.48,lip+keel*.8,cx-boat*.22,lip+keel,cx+boat*.44,lip+keel*.84],'#59e3ecaa',2)
  for(let j=crew.length-1;j>=0;j--){
    const px=fore+j*step,size=diameter*(j?.92:1)
    if(!j)p.circle(px,lip-size*.37,size*.53,'#493426',gold,1.5)
    p.sprite(crew[j].index,px,lip+size*.15,size)
  }
  piece(p,'skiff',cx,lip+keel*.44,boat,keel+3)
  piece(p,'helm',fore-diameter*.37,lip-diameter*.26,Math.min(h*.4,diameter*.65))
  if(home){
    const dx=x+w/2-shore/2
    p.line([dx-shore*.54,y-h*.34,dx-shore*.54,y+h*.42],'#9cd4d9',1.5)
    p.circle(dx,lip,shore*.49,ink,mint,1)
    p.sprite(home.index,dx,lip+shore*.43,shore*.92)
    artPart(p,'house',dx,lip-shore*.57,shore*.66)
  }
}
