// Route capabilities are cumulative. A newer campaign must keep choosing
// the third pilot before it can fire in chapter two.
export const routeVersion=process.argv.reduce((v,arg)=>{
  if(arg==='--v100')return Math.max(v,100)
  const tag=/^--v0(\d+)$/.exec(arg)
  return tag?Math.max(v,Number(tag[1])):v
},0)
