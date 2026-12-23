"""Apply the staging integration to a clean, local Cloudflare Agentic Inbox checkout."""
from pathlib import Path
import sys, json
if len(sys.argv)!=2: raise SystemExit('Usage: python tools/connect.py PATH_TO_INBOX')
root=Path(sys.argv[1])
settings=json.loads((Path(__file__).resolve().parents[1]/'wrangler.json').read_text())
mail=settings['vars']['MAILBOX']
queue=settings['queues']['consumers'][0]['queue']
if not queue or not mail or mail.endswith('@example.com'): raise SystemExit('Configure the mailbox and queue first')
paths=[root/p for p in ('workers/index.ts','wrangler.jsonc')]
idx,cfg=[p.read_text() for p in paths]
def replace(s,marker,new):
 if s.count(marker)!=1: raise SystemExit('Upstream changed or already connected: '+marker[:60])
 return s.replace(marker,new)
if 'PROJECT_INTAKE' in idx+cfg or '"queues":' in cfg or 'PROJECT_PM' in cfg:
 raise SystemExit('Already connected or existing bindings. Merge manually.')
marker='\n\tconst agentStub = env.EMAIL_AGENT.get(env.EMAIL_AGENT.idFromName(mailboxId));'
idx=replace(idx,marker,'''
 // SaaSX2x project intake after successful inbox storage.
 if(mailboxId === MAILBOX_LITERAL && (event as {to?:string}).to?.toLowerCase()===mailboxId) {
   const producer = (env as Env & {PROJECT_INTAKE:Queue}).PROJECT_INTAKE;
   const fingerprint=await crypto.subtle.digest("SHA-256",rawEmail);
   const hash=Array.from(new Uint8Array(fingerprint),x=>x.toString(16).padStart(2,"0")).join("");
   const sender=(parsedEmail.from?.address||"").toLowerCase();
   const source=JSON.stringify([mailboxId,sender.slice(0,200),originalMessageId?.slice(0,500)||hash]);
   ctx.waitUntil(producer.send({
     mailbox:mailboxId, source, id:messageId, thread:threadId.slice(0,500),
     sender:sender.slice(0,200), subject:(parsedEmail.subject||"").slice(0,200),
     text:(parsedEmail.text||"").slice(0,4000)
   }).catch(()=>console.error("Project queue dispatch failed",messageId)));
 }
'''.replace('MAILBOX_LITERAL',json.dumps(mail))+marker)
cfg=replace(cfg,'"main": "./workers/app.ts",','''"main": "./workers/app.ts",
 "queues":{"producers":[{"binding":"PROJECT_INTAKE","queue":QUEUE_LITERAL}]},'''.replace('QUEUE_LITERAL',json.dumps(queue)))
for p,s in zip(paths,(idx,cfg)):p.write_text(s)
print('Applied mail-only connector. Review the diff before deploying.')
