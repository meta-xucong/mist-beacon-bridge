import { readFileSync } from 'node:fs'
import Ajv from 'ajv/dist/2020.js'
import assert from 'node:assert/strict'
const ajv=new Ajv({allErrors:true})
for (const name of ['demo','world','bridge-start']){
  const read=path=>JSON.parse(readFileSync('reference/'+path+'.json','utf8'))
  const valid=ajv.compile(read('02-contract/'+name+'.schema'))
  const data=read((name==='bridge-start'?'03-test/':'01-data/')+name)
  assert.ok(valid(data),JSON.stringify(valid.errors))
  console.log(name,'schema OK')
}
const {checkContent}=await import('../src/domain/content.ts')
checkContent('internal-test')
console.log('内部题库与关卡引用通过检查')
