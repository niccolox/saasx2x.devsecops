import { DurableObject } from 'cloudflare:workers'
export class FileCheck extends DurableObject {
  constructor(ctx,env){
    super(ctx,env)
    if(ctx.container.running) ctx.container.setInactivityTimeout(120000)
  }
  async fetch(req){
    const c=this.ctx.container
    if(!c.running){
      c.start({image:c.images.base,instance:'lite',enableInternet:false})
      c.setInactivityTimeout(120000)
    }
    for(let i=0;i<30;i++){
      const port=c.getTcpPort(8080)
      const health=await port.fetch(new Request('http://processor/health',{signal:AbortSignal.timeout(1000)})).catch(()=>null)
      if(health?.ok) return c.getTcpPort(8080).fetch(new Request('http://processor/check',req))
      await new Promise(resolve=>setTimeout(resolve,300))
    }
    return new Response(null,{status:503})
  }
}
export default {
  fetch(request,env){
    if(new URL(request.url).pathname!=='/check'||request.method!=='POST') return new Response(null,{status:404})
    return env.CHECK.getByName('metadata').fetch(request)
  }
}
