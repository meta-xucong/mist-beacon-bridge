// Missing on some WebViews which can otherwise run our ES2020 bundle.
function at(this:ArrayLike<unknown>,value:number){
  const n=Math.trunc(value)||0
  const index=n<0?this.length+n:n
  if(index>=0&&index<this.length)return this[index]
}
for(const proto of [Array.prototype,String.prototype]){
  if(!proto.at)Object.defineProperty(proto,'at',{value:at,writable:true,configurable:true})
}
if(!Object.hasOwn)Object.defineProperty(Object,'hasOwn',{
  value:(o:object,k:PropertyKey)=>Object.prototype.hasOwnProperty.call(o,k),
  writable:true,configurable:true
})
export {}
