import {page} from '../src/ui.js'
import {writeFileSync} from 'node:fs'
const tasks=[
 ['Review','Storefront','Verify Shopify checkout handoff','Maya','High','Please test the new cart handoff on the sandbox before Friday.'],
 ['Review','Access','Enroll the remaining eight laptops','','Normal','Both pilot devices worked. Can we enroll the rest of the team?'],
 ['Ready','Storefront','Compare product page cache hits','Eli','Normal','Measure the catalog before and after the promotion.'],
 ['Doing','Recovery','Restore a sample invoice from R2','Jo','High','We need evidence that the invoice backup opens correctly.'],
 ['Blocked','Access','Confirm Slack administrator consent','Maya','Normal','We are waiting on approval for the SaaS review.'],
 ['Done','Storefront','Capture storefront traffic baseline','Eli','Low','Archive the last seven days of traffic metrics.']
].map(([state,project,title,owner,priority,excerpt],i)=>({state,project,title,owner,priority,excerpt,id:'demo-'+i,thread:[0,1,2,3,4,2][i],sender:'operations@example.com',subject:project+' update',due:new Date(Date.now()+(i+1)*86400000).toISOString().slice(0,10),version:1,reason:'Sample proposal'}))
writeFileSync('Inbox-Projects-Demo.html',page(tasks))
