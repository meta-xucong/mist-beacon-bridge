// Published-source builds may be restored from the bundled library without the
// private, earlier source ledger. Check the actual game against this release.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {isDeepStrictEqual} from 'node:util'
import assert from 'node:assert/strict'
import {expand} from '../src/domain/compact.ts'
import {installLibrary,allQuestions} from '../src/domain/content.ts'
const text=file=>readFileSync(file,'utf8')
const official=expand(JSON.parse(gunzipSync(readFileSync('assets/lessons-v26.json.gz'))))
assert.ok(isDeepStrictEqual(official,JSON.parse(text('.local-bank/bank.json'))),'Local bank differs from release')
const wx=text('dist/wechat-personal/lessons/game.js')
const data=wx.match(/^GameGlobal\.lessonData=(.+);$/s)
assert.ok(data)
assert.ok(isDeepStrictEqual(official,expand(JSON.parse(data[1]))),'Packaged bank differs from release')
assert.deepEqual(official.tutors,JSON.parse(text('src/domain/studyCues.json')))
installLibrary(official)
const html=text('dist/雾海灯塔队-个人题库.html')
assert.ok(html.includes('V0.99.12 · 逆潮归航 · 个人题库'))
assert.ok(!html.includes('id="source"')&&!html.includes('xgteacher-self-study-skills/data/kgraph/'))
const ids=new Set(html.match(/Q_[a-z0-9_]+_rjb_[a-z0-9_]+/g)??[])
assert.deepEqual(ids,new Set(official.items.map(q=>q.id)))
const hand=allQuestions.filter(q=>/^H(?:2[06]|33|41)_/.test(q.id))
assert.equal(hand.length,54)
for(const q of hand)assert.ok(html.includes(q.prompt),q.id)
console.log('PASS bundled library, tutors, H5 card IDs, lesson subpackage',official.courses.length,ids.size,hand.length)
