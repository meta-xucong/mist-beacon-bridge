// Logical canvas coordinates, shared by mouse, touch and the mini game.
// Cancellation is sticky within a contact, even if the pointer re-enters.
export function pullDistance(peak:number,dx:number,dy:number,inside:boolean){
  if(!inside||!Number.isFinite(dx+dy)||Math.abs(dx)>=68||dy< -14||dy>158||peak-dy>=24)return null
  return Math.max(peak,dy)
}

export function releasePull(peak:number,dx:number,dy:number,inside:boolean,sameTarget:boolean){
  if(pullDistance(peak,dx,dy,inside)===null)return null
  if(dy<=14&&Math.abs(dx)<=14&&sameTarget)return 0
  if(dy<=0||Math.abs(dx)>Math.max(14,dy*1.7))return null
  return Math.min(1,dy/46)
}
