// Mahalliy sinov serveri: sayt fayllari + haqiqiy bot kodi (xotiradagi D1) + Telegram o'rnini bosuvchi soxta ota sahifa.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';
import { makeD1, initData, TOKEN } from '../../bot/test/helpers.mjs';
const ROOT=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..'),tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'hb-')),'bot.mjs');fs.copyFileSync(ROOT+'/bot.txt',tmp);
const worker=(await import(tmp)).default,DB=makeD1();
const MIME={html:'text/html',js:'text/javascript',json:'application/json',woff2:'font/woff2',wasm:'application/wasm',png:'image/png'};
const FAKE=(u,g,r,l)=>`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%}iframe{position:fixed;inset:0;width:100%;height:100%;border:0}</style>
<script>window.SHARED=[];window.Telegram={WebApp:{initData:'x',openTelegramLink:u=>SHARED.push(u),HapticFeedback:null}};let INIT='';window.OFF=false;
window.CALLS=0;window.rnApi=async(p,o={})=>{if(window.OFF)return null;window.CALLS++;if(!INIT)INIT=await (await fetch('/init?u=${u}')).text();const fd=new FormData();fd.append('initData',INIT);for(const k in o)if(o[k]!=null)fd.append(k,o[k]);return fetch(p,{method:'POST',body:fd}).then(r=>r.json()).catch(()=>null)};</script>
<iframe id=f src="/${g}/index.html#${l}${r?'&r='+r:''}"></iframe>`;
http.createServer(async(q,s)=>{const u=new URL(q.url,'http://x');
  if(u.pathname==='/fake'){s.setHeader('content-type','text/html');return s.end(FAKE(u.searchParams.get('u')||'1',u.searchParams.get('g')||'chess',u.searchParams.get('r')||'',u.searchParams.get('l')||'uz'))}
  if(u.pathname==='/init'){const id=+u.searchParams.get('u');return s.end(await initData({id,first_name:id===1?'Ali':'Bek'}))}
  if(q.method==='POST'){const ch=[];for await(const c of q)ch.push(c);const r=await worker.fetch(new Request('http://x'+u.pathname,{method:'POST',headers:{'content-type':q.headers['content-type']},body:Buffer.concat(ch)}),{BOT_TOKEN:TOKEN,DB});s.writeHead(r.status,{'content-type':'application/json'});return s.end(await r.text())}
  const f=path.join(ROOT,decodeURIComponent(u.pathname));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}
  s.setHeader('content-type',MIME[f.split('.').pop()]||'application/octet-stream');fs.createReadStream(f).pipe(s)}).listen(8391,()=>console.log('up'));
