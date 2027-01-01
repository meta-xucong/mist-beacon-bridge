import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import ts from 'typescript'
import assert from 'node:assert/strict'
import {art} from '../src/ui/paint.ts'

export function edition(html){
  // Read only data literals. Neither run the old game nor depend on minified variable names.
  function literal(n){
    if(ts.isStringLiteral(n))return n.text
    if(ts.isNumericLiteral(n))return Number(n.text)
    if(n.kind===ts.SyntaxKind.NullKeyword)return null
    if(ts.isArrayLiteralExpression(n))return n.elements.map(literal)
    if(!ts.isObjectLiteralExpression(n))throw Error('Expected release data')
    return Object.fromEntries(n.properties.map(p=>{
      assert.ok(ts.isPropertyAssignment(p)&&ts.isIdentifier(p.name))
      return [p.name.text,literal(p.initializer)]
    }))
  }
  const script=html.match(/<script>([\s\S]+)<\/script>/)[1]
  const tree=ts.createSourceFile('edition.js',script,ts.ScriptTarget.Latest,false,ts.ScriptKind.JS)
  assert.equal(tree.parseDiagnostics.length,0)
  let bank,images
  function visit(node){
    const value=ts.isVariableDeclaration(node)&&node.initializer
    if(value&&ts.isObjectLiteralExpression(value)){
      const keys=value.properties.map(p=>p.name?.text)
      if(keys.includes('courses')&&keys.includes('rows')){bank=literal(value);return}
      if(art.every(k=>keys.includes(k))){images=literal(value);return}
    }
    ts.forEachChild(node,visit)
  }
  visit(tree)
  assert.ok(bank&&images)
  // The legacy HTML supplies the artwork. Only the reviewed game data ships.
  const data=gunzipSync(readFileSync(new URL('../assets/lessons-v26.json.gz',import.meta.url)),{maxOutputLength:4507726})
  assert.equal(createHash('sha256').update(data).digest('hex'),'b6cc0c42e71f0887b0e000089313f1e0315e809cb08787e8ff5872cf8ea35ced')
  const current=JSON.parse(data)
  assert.deepEqual(current.tutors,JSON.parse(readFileSync(new URL('../src/domain/studyCues.json',import.meta.url),'utf8')))
  return {bank:current,images}
}
