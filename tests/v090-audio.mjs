// Run after the personal build. No microphone, system volume or remote audio.
import assert from 'node:assert/strict'
import {readFileSync,statSync,existsSync} from 'node:fs'
import {art,packDir,landscape} from '../src/ui/paint.ts'
import {voices,synth,sampleRate} from '../src/platform/chimes.ts'
const root=process.argv.includes('--demo')?'dist/wechat/':'dist/wechat-personal/'
const dirs=['',...JSON.parse(readFileSync(root+'game.json','utf8')).subpackages.map(({root})=>root+'/')]
for(const dir of dirs)assert.ok(statSync(root+dir+'game.js').size>0)
for(const name of art){
 const file='assets/'+name+(landscape(name)?'.jpg':'.png')
 assert.deepEqual(dirs.filter(dir=>existsSync(root+dir+file)),[packDir(name)])
 assert.ok(statSync(root+packDir(name)+file).size>0)
}
const details=[]
for(const name of voices){
 const wav=readFileSync(root+'assets/'+name+'.wav')
 const pcm=synth(name)
 assert.equal(wav.toString('ascii',0,4),'RIFF')
 assert.equal(wav.toString('ascii',8,12),'WAVE')
 assert.equal(wav.readUInt16LE(20),1)
 assert.equal(wav.readUInt16LE(22),1)
 assert.equal(wav.readUInt32LE(24),sampleRate)
 assert.equal(wav.readUInt16LE(34),16)
 assert.equal(wav.readUInt32LE(40),pcm.length*2)
 assert.equal(wav.length,44+pcm.length*2)
 let peak=0,power=0
 for(const [i,v] of pcm.entries()){
  assert.equal(wav.readInt16LE(44+i*2),Math.round(32767*v)||0,name)
  peak=Math.max(peak,Math.abs(v))
  power+=v*v
 }
 details.push({name,ms:1000*pcm.length/sampleRate,peak,rms:Math.sqrt(power/pcm.length),bytes:wav.length})
}
console.log(JSON.stringify({images:art.length,count:details.length,rate:sampleRate,bytes:details.reduce((n,q)=>n+q.bytes,0),peak:Math.max(...details.map(q=>q.peak)),shortest:Math.min(...details.map(q=>q.ms)),longest:Math.max(...details.map(q=>q.ms)),details},null,2))
