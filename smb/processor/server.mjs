import {createServer} from 'node:http'
export const server=createServer(async(req,res)=>{
  try{
    if(req.url==='/health'&&req.method==='GET') return res.writeHead(204).end()
    if(req.url!=='/check'||req.method!=='POST') return res.writeHead(404).end()
    let text=''
    for await(const chunk of req){text+=chunk;if(text.length>256) return res.writeHead(413).end()}
    const {bytes}=JSON.parse(text)
    res.writeHead(Number.isSafeInteger(bytes)&&bytes>0&&bytes<=1048576?204:422).end()
  } catch {res.writeHead(400).end()}
})
if(import.meta.main) server.listen(8080,'0.0.0.0')
