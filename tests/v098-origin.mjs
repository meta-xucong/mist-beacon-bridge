// Only loaded inside the private loopback test child. Cut the origin itself
// while the browser still has its network interface, as during an outage.
import {Server} from 'node:http'
let down=false
const emit=Server.prototype.emit
Server.prototype.emit=function(event,...args){
  if(down==='hang'&&event==='request'&&args[0].url==='/game/')return true
  if(down==='down'&&event==='request'){
    args[1].writeHead(503,{'Cache-Control':'no-store'})
    args[1].end()
    return true
  }
  return emit.call(this,event,...args)
}
process.on('message',value=>{down=value;process.send?.(value)})
