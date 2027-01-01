// Embedded reductions of the same source atlases, with the same crop coordinates.
export type Sketch=Record<string,[string,number]>
export async function picture(path:string,timeout=18000){
  const img=new Image()
  let timer=0
  try{
    const ready=new Promise<void>((resolve,reject)=>{
      if(typeof img.decode!=='function'){
        img.onload=()=>img.naturalWidth?resolve():reject(Error('PICTURE_EMPTY'))
        img.onerror=()=>reject(Error('PICTURE_LOAD'))
        img.src=path
      }else{
        img.src=path
        img.decode().then(resolve,reject)
      }
    })
    await Promise.race([ready,new Promise<never>((_,reject)=>{
      timer=window.setTimeout(()=>{img.removeAttribute('src');reject(Error('PICTURE_TIMEOUT'))},timeout)
    })])
    return img
  }finally{clearTimeout(timer);img.onload=null;img.onerror=null}
}
export async function thumbnails(data:Sketch){
  const result:Record<string,HTMLImageElement>={}
  await Promise.all(Object.entries(data).map(async ([key,[path,scale]])=>{
    const img=await picture(path)
    result[key]=Object.assign(img,{atlasScale:1/scale})
  }))
  return result
}
export function boarding(){
  const data=document.getElementById('sketch')?.textContent
  return data?thumbnails(JSON.parse(data)).catch(()=>null):Promise.resolve(null)
}
