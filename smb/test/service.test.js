import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from '../src/index.js'
import {server} from '../processor/server.mjs'
import {plan} from '../scripts/plan.js'
function fixture(){
 const db=new DatabaseSync(':memory:')
 db.exec(readFileSync('migrations/0001_files.sql','utf8'))
 const objects=new Map(),jobs=[]
 const env={SERVICE_TOKEN:'x'.repeat(40),DB:{prepare(sql){return {bind(...args){const s=db.prepare(sql);return {run:()=>s.run(...args),first:()=>s.get(...args)}}}}},
 FILES:{put:(k,v)=>objects.set(k,v),delete:k=>objects.delete(k),head:k=>({size:objects.get(k)?.byteLength}),get:k=>({body:objects.get(k)})},JOBS:{send:j=>jobs.push(j)}}
 const call=(path,init={})=>worker.fetch(new Request('https://local'+path,{headers:{authorization:'Bearer '+env.SERVICE_TOKEN},...init}),env)
 const upload=(size=3)=>call('/files',{method:'POST',body:'abc',headers:{authorization:'Bearer '+env.SERVICE_TOKEN,'content-length':String(size),'content-type':'application/octet-stream'}})
 const consume=async()=>{let result;await worker.queue({messages:[{body:jobs[0],ack(){result='ack'},retry(){result='retry'}}]},env);return result}
 return {env,objects,call,upload,consume}
}
test('health is public, files fail closed',async()=>{
 const {env,call}=fixture()
 assert.equal((await call('/health')).status,200)
 assert.equal((await call('/files',{headers:{}})).status,401)
 delete env.SERVICE_TOKEN
 assert.equal((await call('/files')).status,401)
})
test('reject oversized and mismatched payloads',async()=>{
 const {upload}=fixture()
 assert.equal((await upload(1048577)).status,413)
 assert.equal((await upload(4)).status,400)
})
test('pending file is withheld, duplicate event safe, download private',async()=>{
 const {upload,call,consume}=fixture()
 const path='/files/'+(await (await upload()).json()).id
 assert.equal((await call(path)).status,202)
 assert.equal(await consume(),'ack')
 assert.equal(await consume(),'ack')
 const r=await call(path)
 assert.equal(await r.text(),'abc')
 assert.match(r.headers.get('cache-control'),/no-store/)
 assert.equal((await call(path,{headers:{}})).status,401)
})
test('processor rejection retries and withholds data',async()=>{
 const {env,upload,consume,call}=fixture()
 env.PROCESSOR={fetch:()=>new Response(null,{status:422})}
 const {id}=await (await upload()).json()
 assert.equal(await consume(),'retry')
 assert.equal((await call('/files/'+id)).status,202)
})
test('DB failure cleans up object',async()=>{
 const {env,objects,upload}=fixture()
 env.DB=null
 assert.equal((await upload()).status,503)
 assert.equal(objects.size,0)
})
test('dispatch failure preserves pending record',async()=>{
 const {env,upload}=fixture()
 env.JOBS=null
 assert.equal((await (await upload()).json()).dispatch,'retry required')
})
test('internal metadata service checks bounds',async t=>{
 for(const [bytes,status] of [[0,422],[10,204],[1048577,422]]){
  const req={url:'/check',method:'POST',async *[Symbol.asyncIterator](){yield JSON.stringify({bytes})}}
  const actual=await new Promise(resolve=>server.emit('request',req,{writeHead(code){return {end(){resolve(code)}}}}))
  assert.equal(actual,status)
 }
})
test('production plan is review only and unknown stages fail',()=>{
 const p=plan('production')
 assert.equal(p.reviewOnly,true)
 if(p.worker.startsWith('acme-')) assert.equal(p.placeholders,true)
 assert.throws(()=>plan('live'))
})
