// Independent traversal of visible cells. Positions include current exits, taps do not.
export function countWays(grid){
 const full=[]
 let drift,zero,one,paths=0,blocked=0
 function sail(i,x,fly,key,wind,stars,gems,path,pos,events){
   if(i===grid.length){
     paths++
     if(!stars)zero??=path
     if(stars===1)one??=path
     if(stars===3&&!fly)drift??=path
     if(stars===3&&gems===3)full.push({path,pos,fly,events})
     return
   }
   let found=false
   for(let j=0;j<5;j++){
     const d=Math.abs(j-x),v=grid[i][j]
     if(v==='rock'||v==='gate'&&!key||!wind&&d>(fly?1:2))continue
     const at=j+(v==='right'?2:v==='left'?-2:0),t=grid[i][at]
     if(!t||at!==j&&!['star','shell','pearl'].includes(t))throw Error('current')
     const jump=!wind&&d===2
     const k=Number(t==='star'||t==='gate'),p=t==='shell'?2:Number(t==='pearl')
     const marks=(jump?'F':'')+(wind&&d>=3?'W':'')+(j!==at?'C':'')+(t==='gate'?'K':'')
     found=true
     sail(i+1,at,jump?i+1:fly,key||t==='key',t==='wind',Math.min(3,stars+k),Math.min(3,gems+p),path+'ABCDE'[j],pos+'ABCDE'[at],events+marks)
   }
   if(!found)blocked++
 }
 sail(0,2,0,false,false,0,0,'','','')
 full.sort((a,b)=>a.fly-b.fly)
 const a=full[0],b=full.at(-1)
 const split=a?[...a.pos].findIndex((x,i)=>x!==b.pos[i])+1:0
 const join=split?[...a.pos].findIndex((x,i)=>i>=split&&x===b.pos[i])+1:0
 return {full,split,join,paths,blocked,drift,zero,one}
}
