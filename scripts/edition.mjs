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
  return {bank,images}
}
