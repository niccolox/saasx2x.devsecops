import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import worker from '../src/worker.js'
import {ingest} from '../src/core.js'
import {page} from '../src/ui.js'
const mail={id:'m1',mailbox:'projects@example.com',thread:'t1',source:'unique',text:'Review DNS by 2027-01-08.\ntoken: sampleSecret\n> old message',subject:'DNS cutover',sender:'user@example.com'}
const task={title:'Review DNS',project:'Migration',owner:'Rae',priority:'High',due:'2027-01-08',state:'Done'}
function setup(){
 const sql=new DatabaseSync(':memory:')
 sql.exec(readFileSync(new URL('../migrations/0001_inbox.sql',import.meta.url),'utf8'))
 const env={MAILBOX:mail.mailbox,REVIEWERS:'admin@example.com',DB:{prepare(query){return{bind(...v){
  const st=sql.prepare(query)
  return{first:()=>st.get(...v),all:()=>({results:st.all(...v)}),run:()=>({meta:st.run(...v)})}
 }}}},AI:{run:async(_,input)=>{
  assert.doesNotMatch(input.messages[1].content,/sampleSecret|old message/)
  return {response:JSON.stringify(task)}
 }}}
 const call=(body,path='/projects/api',actor=env.REVIEWERS)=>worker.fetch(new Request('https://internal'+path,{method:body?'POST':'GET',headers:{'x-pm-actor':actor,'x-pm-request':'board','content-type':'application/json'},body:body?JSON.stringify(body):undefined}),env)
 const list=async()=>await (await call()).json()
 return {env,call,list}
}
test('redacted intake ignores AI state and duplicate delivery',async()=>{
 const {env,list}=setup()
 await ingest(mail,env);await ingest({...mail,id:'m2'},env)
 const rows=await list()
 assert.equal(rows.length,1);assert.equal(rows[0].state,'Review');assert.equal(rows[0].title,task.title)
 assert.doesNotMatch(rows[0].excerpt,/sampleSecret|old message/)
})
test('bad date, malformed model output or outage retain manual review',async()=>{
 for(const response of ['oops',JSON.stringify({...task,due:'2027-02-31'}),null]){
 const {env,list}=setup();env.AI.run=async()=>{if(!response)throw Error();return {response}}
 await ingest(mail,env);assert.match((await list())[0].reason,/Manual review/)
 }
})
test('wrong mailbox never enters the board',async()=>{
 const {env,list}=setup()
 await assert.rejects(ingest({...mail,mailbox:'other'},env));assert.deepEqual(await list(),[])
})
test('no plain text bypasses AI, queue retry on persistence failure',async()=>{
 const {env,list}=setup()
 let count=0
 await worker.queue({messages:[{body:{...mail,text:''},ack(){count++}}]},env)
 assert.equal(count,1);assert.match((await list())[0].reason,/no plain text/)
 await worker.queue({messages:[{body:mail,retry(){count++}}]},{...env,DB:null})
 assert.equal(count,2)
})
test('reviewer identity required on both UI and API',async()=>{
 const {call}=setup()
 for(const p of ['/projects','/projects/api'])assert.equal((await call(null,p,'outsider@example.com')).status,403)
 assert.equal((await call(null,'/projects')).status,200)
})
test('human approval, version conflicts, history and reopening',async()=>{
 const {env,call,list}=setup();await ingest(mail,env)
 const [row]=await list()
 assert.equal((await call({...row,state:'Done'})).status,400)
 assert.equal((await call({...row,state:'Ready',owner:'Ada'})).status,200)
 assert.equal((await call({...row,state:'Dismissed'})).status,409)
 for(const state of ['Doing','Blocked','Ready','Done','Ready'])assert.equal((await call({...((await list())[0]),state})).status,200)
 const history=await (await call(null,'/projects/api?history=m1')).json()
 assert.equal(history.length,7);assert.equal(history[0].actor,env.REVIEWERS)
 assert.equal(JSON.parse(history[0].snapshot).owner,'Ada')
})
test('demo board renders safely and allows approval',async()=>{
 const nodes={}
 class Element{
  constructor(){this.value='';this.children=[]}
  replaceChildren(...args){this.children=args}
  append(...args){this.children.push(...args)}
  showModal(){}
  close(){}
 }
 const document={getElementById:id=>nodes[id]??=new Element(),createElement:()=>new Element()}
 const html=page([{...task,...mail,state:'Review',version:1,subject:'</script><img>'}])
 assert.ok(!html.includes('</script><img>'))
 vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],{document,Option:Element})
 const card=nodes.cards.children[0].children[1]
 await card.onclick();nodes['f-state'].value='Ready'
 await nodes.edit.onsubmit({preventDefault(){}})
 assert.equal(nodes.cards.children[1].children[0].textContent,'Ready  ·  1')
})
test('GPT-OSS task extraction from configured mailbox never auto-approves',async()=>{
 const {env,list}=setup()
 const config=JSON.parse(readFileSync(new URL('../wrangler.json',import.meta.url)))
 Object.assign(env,config.vars)
 env.AI.run=async(model,payload)=>{
  assert.equal(model,'@cf/openai/gpt-oss-20b')
  assert.equal(payload.response_format.type,'json_object')
  return {choices:[{message:{content:JSON.stringify(task)}}]}
 }
 await ingest({...mail,mailbox:env.MAILBOX},env)
 const [row]=await list()
 assert.equal(row.reason,'AI proposal')
 assert.equal(row.state,'Review')
})
