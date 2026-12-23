import {readFileSync} from 'node:fs'
export function plan(stage){
if(!['staging','production'].includes(stage)) throw Error('Unknown stage')
const cfg=JSON.parse(readFileSync('wrangler.'+stage+'.json'))
const db=cfg.d1_databases[0],kv=cfg.kv_namespaces[0],bucket=cfg.r2_buckets[0].bucket_name
const q=cfg.queues.consumers[0],names=[cfg.name,db.database_name,bucket,q.queue,q.dead_letter_queue]
if(!names.every(n=>/^[a-z0-9-]+$/.test(n)&&n.endsWith('-'+stage))||cfg.vars.STAGE!==stage||q.queue!==cfg.queues.producers[0].queue||cfg.workers_dev!==false||cfg.preview_urls!==false) throw Error('Unsafe stage or queue mismatch')
const other=JSON.parse(readFileSync('wrangler.'+(stage==='staging'?'production':'staging')+'.json'))
if(db.database_id===other.d1_databases[0].database_id||kv.id===other.kv_namespaces[0].id) throw Error('Shared data binding')
const placeholders=names.some(n=>n.startsWith('acme-'))||db.database_id.startsWith('00000000-')||kv.id.startsWith('00000000')
return {stage,worker:cfg.name,placeholders,reviewOnly:true,createIfMissing:[
 'wrangler d1 create '+db.database_name,
 'wrangler r2 bucket create '+bucket,
 'wrangler kv namespace create '+cfg.name+'-cache',
 'wrangler queues create '+q.dead_letter_queue,
 'wrangler queues create '+q.queue
]}
}
if(import.meta.main){
const result=plan(process.argv[2]||'staging')
console.log(JSON.stringify(result,null,2))
if(process.argv.includes('--check')&&result.placeholders)process.exitCode=1
}
