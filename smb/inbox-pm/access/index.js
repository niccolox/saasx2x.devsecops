import policy from './application.json' with {type:'json'}

const origin='https://'+policy.domain
const owner=policy.policies[0].include[0].email.email
function error(status){
 return new Response(status===403?'Access denied':'Request unavailable',{
  status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
 })
}
export default {
 async fetch(req,env,ctx){
  const url=new URL(req.url)
  if(url.origin!==origin||!env.ACCESS_AUD||ctx?.access?.aud!==env.ACCESS_AUD)return error(403)
  let email
  try{email=(await ctx.access.getIdentity())?.email?.toLowerCase()}
  catch{return error(403)}
  if(email!==owner)return error(403)
  if(!['GET','POST'].includes(req.method))return error(405)
  if(url.pathname==='/'&&req.method==='GET')return Response.redirect(origin+'/projects',302)
  if(!['/projects','/projects/api'].includes(url.pathname))return error(404)
  // Never forward client-supplied identity, cookies, Access tokens or credentials.
  const headers=new Headers({'x-pm-actor':email})
  let body
  if(req.method==='POST'){
   if(url.pathname!=='/projects/api'||req.headers.get('origin')!==origin||
      req.headers.get('x-pm-request')!=='board'||req.headers.get('content-type')!=='application/json')return error(403)
   const size=Number(req.headers.get('content-length'))
   if(!Number.isSafeInteger(size)||size<1||size>8192||req.headers.has('content-encoding'))return error(413)
   body=await req.arrayBuffer()
   if(body.byteLength!==size)return error(400)
   headers.set('content-type','application/json')
   headers.set('x-pm-request','board')
  }
  try{
   const result=await env.PROJECT_PM.fetch(new Request('https://pm.internal'+url.pathname+url.search,{method:req.method,headers,body,redirect:'manual'}))
   const response=new Response(result.body,result)
   response.headers.set('Cache-Control','private, no-store')
   response.headers.set('Referrer-Policy','no-referrer')
   response.headers.set('X-Content-Type-Options','nosniff')
   response.headers.set('X-Frame-Options','DENY')
   return response
  }catch{return error(503)}
 }
}
