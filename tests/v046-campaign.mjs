// Start an isolated account service and run the existing campaign against its real UI.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {resolve} from 'node:path'
const child=spawn(process.execPath,[resolve(process.env.TEST_IDENTITY_SCRIPT||'dist/accounts.mjs')],{
  env:{...process.env,MIST_DATA:await mkdtemp(resolve(tmpdir(),'mist-story-')),MIST_ORIGIN:'',PORT:'0'},
  cwd:resolve(process.env.TEST_ROOT||'.'),windowsHide:true
})
try{
  process.env.PLAY_URL=(await once(child.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0].toString().trim()
  process.env.TEST_CLOUD_CAMPAIGN='1'
  process.argv.push('--personal','--homeward','--island-routes',process.argv.includes('--v046')?'--v046':process.argv.includes('--v047')?'--v047':process.argv.includes('--v048')?'--v048':'--v049')
  await import('./full.mjs')
}finally{child.kill()}
