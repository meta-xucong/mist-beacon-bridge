// Some Android WebViews dispatch detail=0 compatibility clicks to the NEW
// element under a released pointer. Accept independent keyboard / AT clicks.
type Sample=Pick<MouseEvent,'clientX'|'clientY'|'timeStamp'>
type Click=Sample & Pick<MouseEvent,'detail'> & {
  sourceCapabilities?:{firesTouchEvents:boolean}|null
  pointerType?:string
}
export function activation(){
  let last:Sample|undefined
  return {
    pointer(e:Sample){last={clientX:e.clientX,clientY:e.clientY,timeStamp:e.timeStamp}},
    allow(e:Click){
      if(e.detail!==0||e.pointerType==='touch'||e.pointerType==='pen')return false
      if(!last||e.timeStamp<last.timeStamp||e.timeStamp-last.timeStamp>750)return true
      if(e.sourceCapabilities?.firesTouchEvents)return false
      if(!e.clientX&&!e.clientY)return true
      return Math.abs(e.clientX-last.clientX)>3||Math.abs(e.clientY-last.clientY)>3
    }
  }
}
