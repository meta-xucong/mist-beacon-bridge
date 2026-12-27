// Embedded reductions of the same source atlases, with the same crop coordinates.
export type Sketch=Record<string,[string,number]>
export async function thumbnails(data:Sketch){
  const result:Record<string,HTMLImageElement>={}
  await Promise.all(Object.entries(data).map(async ([key,[path,scale]])=>{
    const img=new Image()
    img.src=path
    await img.decode()
    result[key]=Object.assign(img,{atlasScale:1/scale})
  }))
  return result
}
export function boarding(){
  const data=document.getElementById('sketch')?.textContent
  return data?thumbnails(JSON.parse(data)).catch(()=>null):Promise.resolve(null)
}
