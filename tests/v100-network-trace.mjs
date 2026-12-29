// Test child process only. Do not inspect payloads, addresses or authentication data.
import {channel} from 'node:diagnostics_channel'
channel('http.server.request.start').subscribe(({request,response})=>{
 if(request.method!=='POST')return
 request.once('aborted',()=>console.error('POST aborted before message end',request.complete))
 response.once('finish',()=>{if(response.statusCode>=500)console.error('POST HTTP failure',response.statusCode)})
 response.once('close',()=>{if(!response.writableFinished)console.error('POST client left before completion')})
})
