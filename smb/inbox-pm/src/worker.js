import {ingest,fields,transitions} from './core.js'
import {page} from './ui.js'
const json=(obj,status=200)=>Response.json(obj,{status,headers:{'cache-control':'no-store'}})
async function route(req,env){
 const actor=req.headers.get('x-pm-actor')?.toLowerCase()
 if(!actor||!env.REVIEWERS?.toLowerCase().split(',').map(x=>x.trim()).includes(actor))return json({error:'Forbidden'},403)
 const u=new URL(req.url),db=env.DB
 if(req.method==='GET'&&u.pathname==='/projects')return new Response(page(),{headers:{
 'content-type':'text/html;charset=utf-8','cache-control':'no-store',
 'content-security-policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}})
 if(u.pathname!=='/projects/api')return json({error:'Not found'},404)
 if(req.method==='GET'){
  const id=u.searchParams.get('history')
  if(id)return json((await db.prepare('SELECT * FROM history WHERE task=? ORDER BY version DESC').bind(id).all()).results)
  const offset=Number(u.searchParams.get('offset')||0)
  if(!Number.isSafeInteger(offset)||offset<0)return json({error:'Bad page'},400)
  return json((await db.prepare('SELECT * FROM tasks ORDER BY updated DESC,id LIMIT 100 OFFSET ?').bind(offset).all()).results)
 }
 if(req.method!=='POST'||req.headers.get('x-pm-request')!=='board'||req.headers.get('content-type')!=='application/json')return json({error:'Invalid request'},400)
 let p,t
 try{p=await req.json();t=fields(p);if(typeof p.id!=='string'||!Number.isInteger(p.version))throw Error()}catch{return json({error:'Check required fields and date'},400)}
 const old=await db.prepare('SELECT state,version FROM tasks WHERE id=?').bind(p.id).first()
 if(!old||old.version!==p.version)return json({error:'Task changed. Refresh before editing.'},409)
 if(p.state!==old.state&&!transitions[old.state].includes(p.state))return json({error:'Invalid transition'},400)
 const r=await db.prepare(`UPDATE tasks SET title=?,project=?,owner=?,due=?,priority=?,state=?,actor=?,version=version+1,updated=CURRENT_TIMESTAMP WHERE id=? AND version=?`)
 .bind(t.title,t.project,t.owner,t.due,t.priority,p.state,actor,p.id,p.version).run()
 return r.meta.changes?json({ok:true}):json({error:'Concurrent edit. Refresh.'},409)
}
export default {
 async fetch(req,env){try{return await route(req,env)}catch{return json({error:'Project service unavailable'},503)}},
 async queue(batch,env){for(const msg of batch.messages){
  try{await ingest(msg.body,env);msg.ack()}catch{msg.retry()}
 }}
}
