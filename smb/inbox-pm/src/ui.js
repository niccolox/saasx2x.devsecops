import {transitions} from './core.js'
const boardSource=String.raw`function board(seed,moves){
 const $=id=>document.getElementById(id)
 const make=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n}
 const demo=!!seed
 let rows=[],active,filter='All',project='',history={},generation=0
 async function api(query='',body){
  const r=await fetch('/projects/api'+query,body?{method:'POST',headers:{'Content-Type':'application/json','X-PM-Request':'board'},body:JSON.stringify(body)}:{})
  const v=await r.json();if(!r.ok)throw Error(v.error);return v
 }
 async function load(){
  const stamp=++generation
  try{
   let list=[]
   if(demo)list=seed
   else for(;;){const batch=await api('?offset='+list.length);list.push(...batch);if(batch.length<100)break}
   if(stamp!==generation)return
   rows=list
   $('notice').textContent=demo?'Interactive demo · changes reset on reload':'Updated '+new Date().toLocaleTimeString()
   render()
  }catch{$('notice').textContent='Could not refresh. Check Access and retry.'}
 }
 function render(){
  const projects=[...new Set(rows.map(x=>x.project))].sort()
  if(!projects.includes(project))project=''
  $('project').replaceChildren(new Option('All projects',''),...projects.map(x=>new Option(x,x)))
  $('project').value=project
  const search=$('search').value.toLowerCase()
  const matches=rows.filter(x=>(!project||x.project===project)&&[x.title,x.owner,x.sender,x.subject,x.project].join(' ').toLowerCase().includes(search))
  const visible=matches.filter(x=>filter==='All'?x.state!=='Dismissed':x.state===filter)
  $('tabs').replaceChildren()
  for(const name of ['All',...Object.keys(moves)]){
   const count=matches.filter(x=>name==='All'?x.state!=='Dismissed':x.state===name).length
   const b=make('button',name+'  '+count,name===filter?'active':'')
   b.onclick=()=>{filter=name;render()};$('tabs').append(b)
  }
  $('cards').replaceChildren()
  const lanes=filter==='All'?['Review','Ready','Doing','Blocked','Done']:[filter]
  for(const state of lanes){
   const col=make('section',''), group=visible.filter(x=>x.state===state)
   group.sort((a,b)=>['High','Normal','Low'].indexOf(a.priority)-['High','Normal','Low'].indexOf(b.priority)||(a.due||'z').localeCompare(b.due||'z'))
   col.append(make('h3',state+'  ·  '+group.length))
   if(!group.length)col.append(make('p','No tasks','empty'))
   for(const x of group){
    const btn=make('button','','card')
    const overdue=x.due&&x.due<new Date().toISOString().slice(0,10)&&!['Done','Dismissed'].includes(x.state)
    btn.append(make('small',x.project,'project'),make('strong',x.title),make('span',x.priority+' priority',x.priority==='High'?'hot':''),
      make('span',x.owner||'Unassigned'),make('span',(overdue?'Overdue · ':'')+(x.due||'No date'),overdue?'hot':''),make('small',x.state==='Review'?x.reason:x.sender,'origin'))
    btn.onclick=()=>edit(x);col.append(btn)
   }
   $('cards').append(col)
  }
 }
 async function edit(x){
  active=x
  $('message').textContent=x.subject+' — '+x.sender
  $('excerpt').textContent=x.excerpt||'Read the original message in Agentic Inbox.'
  $('source').textContent='Inbox ID '+x.id+' · '+rows.filter(t=>t.thread===x.thread).length+' in this thread'
  $('related').textContent=rows.filter(t=>t.thread===x.thread&&t.id!==x.id).map(t=>t.state+' · '+t.title).join('\n')
  for(const key of ['project','title','owner','due','priority'])$('f-'+key).value=x[key]
  $('f-state').replaceChildren(...[x.state,...moves[x.state]].map(s=>new Option(s==='Ready'&&x.state==='Review'?'Approve → Ready':s,s)))
  $('error').textContent='';$('log').textContent='Loading…';$('dialog').showModal()
  try{
   const entries=demo?(history[x.id]||[{changed:'Today',actor:'intake',state:x.state}]):await api('?history='+encodeURIComponent(x.id))
   if(active===x)$('log').textContent=entries.map(h=>h.changed+' · '+h.actor+' → '+h.state).join('\n')
  }catch{$('log').textContent='History unavailable'}
 }
 $('edit').onsubmit=async e=>{
  e.preventDefault()
  const x=active,data={id:x.id,version:x.version}
  for(const key of ['title','project','owner','due','priority','state'])data[key]=$('f-'+key).value.trim()
  if(!data.title||!data.project){$('error').textContent='Title and project are required.';return}
  $('save').disabled=true
  try{
   if(demo){
    history[x.id]??=[{changed:'Today',actor:'intake',state:x.state}]
    history[x.id].unshift({changed:'Now',actor:'You',state:data.state})
    Object.assign(x,data,{version:x.version+1})
   }else await api('',data)
   $('dialog').close();filter='All';project='';$('search').value='';await load()
  }catch(err){$('error').textContent=err.message}finally{$('save').disabled=false}
 }
 $('close').onclick=()=>$('dialog').close()
 $('project').onchange=e=>{project=e.target.value;render()}
 $('search').oninput=render
 $('refresh').onclick=load
 load()
}`
export function page(seed=null){
return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Inbox projects · SaaSX2x</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#173042;background:#f7f7f2;font:15px/1.45 system-ui,sans-serif}header{background:#132c40;color:white;padding:26px 4% 32px;border-top:5px solid #f58335}header div,.top,footer{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}header b,.project{color:#ffac68;letter-spacing:1.5px;text-transform:uppercase;font-size:12px}h1{font-size:34px;margin:14px 0 3px;letter-spacing:-1px}header p{margin:0;color:#c4d6e1}main{padding:25px 4%}button,input,select{font:inherit;padding:9px 12px;border:1px solid #c7d2d6;border-radius:7px;background:white;color:inherit;min-width:0}button{cursor:pointer;font-weight:600}button:hover{border-color:#d6621b}nav{display:flex;gap:5px;flex-wrap:wrap;margin:18px 0}nav button{background:none;border-color:transparent;font-size:14px}.active,#save{background:#183f55;color:white}#cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,195px),1fr));gap:15px}section{min-width:0;background:#ebeeed;padding:12px;border-radius:10px;border-top:3px solid #9cb4c0}section:first-child{border-color:#eb812f}h3{margin:1px 3px 14px;font-size:16px}.card{display:grid;text-align:left;gap:5px;width:100%;margin-bottom:12px;padding:15px;box-shadow:0 2px 4px #14283b09;overflow-wrap:anywhere}.card strong{font-size:17px;line-height:1.3;margin:3px 0 10px}.card span,.origin,.empty,#notice,#source,details{font-size:13px;font-weight:400;color:#50646e}.project{color:#126285}.hot,#error{color:#ac3f16!important}.origin{margin-top:7px;border-top:1px solid #eee;padding-top:9px}.empty{text-align:center;padding:24px 0}dialog{color:inherit;width:min(600px,95%);border:0;border-radius:14px;padding:24px}dialog::backdrop{background:#0b2339aa}dialog h2{margin:0}blockquote{margin:12px 0;padding:10px 15px;border-left:3px solid #ee8a41;background:#f8f5ef;white-space:pre-wrap}dialog p,blockquote,details{overflow-wrap:anywhere}label{display:grid;gap:4px;font-size:14px;font-weight:600}form{display:grid;gap:12px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:10px}#log,#related{white-space:pre-wrap}summary{cursor:pointer}#search{flex:1;max-width:460px}#close{border:none;font-size:18px}@media(max-width:540px){.pair{grid-template-columns:1fr}#search{flex-basis:100%}}
</style>
<header><div><b>SaaSX2x &nbsp; / &nbsp; Agentic Inbox</b><span>Project operations</span></div><h1>Inbox projects</h1><p>Review email requests, assign work and track delivery. Select any task to see the source.</p></header>
<main><div class="top"><input id="search" type="search" aria-label="Search" placeholder="Search tasks, senders or owners"><select id="project" aria-label="Project"></select><button id="refresh">Refresh</button><span id="notice"></span></div>
<nav id="tabs"></nav><div id="cards"></div></main>
<dialog id="dialog"><div class="top"><h2>Review task</h2><button id="close" aria-label="Close">×</button></div><p id="message"></p><blockquote id="excerpt"></blockquote><p id="source"></p><p id="related"></p>
<form id="edit"><label>Task<input id="f-title" required maxlength="150"></label><div class="pair"><label>Project<input id="f-project" required maxlength="60"></label><label>Owner<input id="f-owner" maxlength="80"></label></div><div class="pair"><label>Due date<input id="f-due" type="date"></label><label>Priority<select id="f-priority"><option>High</option><option>Normal</option><option>Low</option></select></label></div>
<label>Status<select id="f-state"></select></label><details><summary>Change history</summary><p id="log"></p></details>
<footer><span id="error" role="alert"></span><button id="save">Save changes</button></footer></form></dialog>
<script>(${boardSource})(${JSON.stringify(seed).replaceAll('<','\\u003c')},${JSON.stringify(transitions)})</script></html>`
}
