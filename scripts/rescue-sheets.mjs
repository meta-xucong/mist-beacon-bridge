import {rescueSheets,voyageSheets,voyageWidth,cabinetWidth,coastViews,cabinetSheets} from '../src/ui/sheets.ts'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {fileURLToPath} from 'node:url'

// The browser, offline export and mini-game all crop from this exact same grid.
export async function rescuePng(key){
  const voyage=voyageSheets.includes(key)
  assert.ok(voyage||rescueSheets.includes(key))
  const image=sharp(fileURLToPath(new URL('../assets/'+key+'.png',import.meta.url)))
  const {width,height,hasAlpha}=await image.metadata()
  assert.deepEqual([width,height,hasAlpha],[1254,1254,true],key)
  return image.resize(voyage?voyageWidth:480).png({palette:true,colours:256,dither:.28}).toBuffer()
}

export async function galleryImage(key){
  assert.ok(coastViews.includes(key)||cabinetSheets.includes(key))
  const src=sharp(fileURLToPath(new URL('../assets/'+key+'.png',import.meta.url)))
  const {width,height,hasAlpha}=await src.metadata()
  if(coastViews.includes(key)){
    assert.ok(width>height&&height>=768,key)
    return src.resize(1440,960,{fit:'cover'}).jpeg({quality:90,mozjpeg:true}).toBuffer()
  }
  assert.ok(width===height&&hasAlpha&&width>=1024,key)
  return src.resize(cabinetWidth).png({palette:true,colours:256,dither:.22}).toBuffer()
}

export async function harbourJpeg(){
  const bg=sharp(fileURLToPath(new URL('../assets/rainport.png',import.meta.url)))
  const {width,height}=await bg.metadata()
  assert.deepEqual([width,height],[1536,1024])
  return bg.resize(1152).jpeg({quality:86,mozjpeg:true}).toBuffer()
}
