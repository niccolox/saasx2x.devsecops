import {test} from 'node:test'
import assert from 'node:assert/strict'
import edge from '../access/index.js'
import config from '../wrangler.json' with {type:'json'}
import wrapper from '../access/wrangler.json' with {type:'json'}
import app from '../access/application.json' with {type:'json'}
import board from '../src/worker.js'

const email='owner@example.com', origin='https://devsecops.example.com'
const context={access:{aud:'expected',getIdentity:async()=>({email})}}
const env={ACCESS_AUD:'expected',PROJECT_PM:{fetch:req=>board.fetch(req,config.vars)}}
const get=(path='/projects',ctx=context,e=env)=>edge.fetch(new Request(origin+path,{headers:{'x-pm-actor':email,'cf-access-authenticated-user-email':email}}),e,ctx)

test('single owner policy, app hostname, model and service wiring agree',()=>{
 assert.deepEqual(app.policies.map(p=>[p.decision,p.include]),[['allow',[{email:{email}}]]])
 assert.equal(origin,'https://'+app.domain)
 assert.deepEqual(wrapper.routes,[{pattern:app.domain,custom_domain:true}])
 assert.equal(wrapper.services[0].service,config.name)
 assert.equal(config.routes,undefined)
 for(const cfg of [wrapper,config]){assert.equal(cfg.workers_dev,false);assert.equal(cfg.preview_urls,false)}
 assert.equal(config.vars.MAILBOX,email)
 assert.equal(config.vars.REVIEWERS,email)
 assert.equal(config.vars.MODEL,'@cf/openai/gpt-oss-20b')
})
test('spoofed headers, absent or incorrect audience and identity errors are denied',async()=>{
 for(const ctx of [{},{access:{...context.access,aud:'wrong'}},{access:{aud:'expected',getIdentity:async()=>({email:'other@example.com'})}},{access:{aud:'expected',getIdentity:async()=>{throw Error()}}}])
  assert.equal((await get('/projects/api',ctx)).status,403)
 assert.equal((await get('/projects',context,{...env,ACCESS_AUD:''})).status,403)
 assert.equal((await edge.fetch(new Request('https://other.example.com/projects'),env,context)).status,403)
})
test('authenticated owner reaches board, only project routes exposed',async()=>{
 assert.equal((await get('/')).headers.get('location'),origin+'/projects')
 const result=await get()
 assert.equal(result.status,200)
 assert.match(await result.text(),/Inbox projects/)
 assert.match(result.headers.get('cache-control'),/no-store/)
 assert.equal((await get('/mcp')).status,404)
})
test('mutation requires matching origin, forwards only verified identity and bounded JSON',async()=>{
 let called=0
 const mock={...env,PROJECT_PM:{async fetch(req){
  called++
  assert.equal(req.headers.get('x-pm-actor'),email)
  for(const h of ['authorization','cookie','cf-access-jwt-assertion'])assert.equal(req.headers.get(h),null)
  assert.equal(await req.text(),'{}')
  return new Response('ok')
 }}}
 const post=(site,length='2')=>edge.fetch(new Request(origin+'/projects/api',{method:'POST',headers:{
  'content-length':length,origin:site,'content-type':'application/json','x-pm-request':'board','x-pm-actor':'forged','cookie':'session','authorization':'bad','cf-access-jwt-assertion':'bad'
 },body:'{}'}),mock,context)
 assert.equal((await post('https://other.example.com')).status,403)
 assert.equal((await post(origin,'9000')).status,413)
 assert.equal((await post(origin)).status,200)
 assert.equal(called,1)
})
