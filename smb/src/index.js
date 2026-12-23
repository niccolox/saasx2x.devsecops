// One business per deployment. This is an internal service, not end-user auth.
const limit = 1048576
const json = (body,status=200) => Response.json(body,{status,headers:{'cache-control':'no-store'}})
const digest = s => crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))
async function authorized(req,env){
  if (!env.SERVICE_TOKEN || env.SERVICE_TOKEN.length < 32) return false
  const input = req.headers.get('authorization') || ''
  const [a,b] = await Promise.all([digest(input),digest('Bearer '+env.SERVICE_TOKEN)])
  const x=new Uint8Array(a),y=new Uint8Array(b)
  let diff=0
  for(let i=0;i<x.length;i++) diff |= x[i]^y[i]
  return diff===0
}
async function handle(req,env){
  const path=new URL(req.url).pathname
  if(path==='/health' && req.method==='GET') return json({ok:true})
  if(!await authorized(req,env)) return json({error:'unauthorized'},401)
  if(path==='/files' && req.method==='POST'){
    const n=Number(req.headers.get('content-length'))
    if(!Number.isInteger(n)||n<1||n>limit||req.headers.has('content-encoding')) return json({error:'invalid size'},413)
    if(req.headers.get('content-type')!=='application/octet-stream') return json({error:'binary only'},415)
    const bytes=await req.arrayBuffer()
    if(bytes.byteLength!==n) return json({error:'length mismatch'},400)
    const id=crypto.randomUUID()
    await env.FILES.put(id,bytes)
    try {await env.DB.prepare("INSERT INTO files(id,bytes,state) VALUES(?,?,'pending')").bind(id,n).run()}
    catch(e){await env.FILES.delete(id); throw e}
    try {await env.JOBS.send({id})}
    catch {return json({id,state:'pending',dispatch:'retry required'},202)}
    return json({id,state:'pending'},202)
  }
  const m=path.match(/^\/files\/([a-f0-9-]{36})$/)
  if(m && req.method==='GET'){
    const row=await env.DB.prepare('SELECT state FROM files WHERE id=?').bind(m[1]).first()
    if(!row) return json({error:'missing'},404)
    if(row.state!=='ready') return json({state:'pending'},202)
    const obj=await env.FILES.get(m[1])
    if(!obj) return json({error:'object unavailable'},503)
    return new Response(obj.body,{headers:{'content-type':'application/octet-stream','content-disposition':'attachment','x-content-type-options':'nosniff','cache-control':'private, no-store'}})
  }
  return json({error:'not found'},404)
}
export default {
  async fetch(req,env){
    try {return await handle(req,env)}
    catch {return json({error:'service unavailable'},503)}
  },
  async queue(batch,env){
    for(const msg of batch.messages){
      try {
        const {id}=msg.body
        const row=await env.DB.prepare('SELECT bytes,state FROM files WHERE id=?').bind(id).first()
        if(!row) throw Error('missing metadata')
        if(row.state==='pending'){
          const obj=await env.FILES.head(id)
          if(!obj||obj.size!==row.bytes) throw Error('size mismatch')
          if(env.PROCESSOR){
            const result=await env.PROCESSOR.fetch('https://processor/check',{method:'POST',body:JSON.stringify({bytes:obj.size})})
            if(!result.ok) throw Error('processor rejected')
          }
          await env.DB.prepare("UPDATE files SET state='ready' WHERE id=? AND state='pending'").bind(id).run()
        }
        msg.ack()
      } catch {msg.retry()}
    }
  }
}
