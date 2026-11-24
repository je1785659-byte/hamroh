// Ikki "telefon" bilyardni onlayn o'ynaydi. O'lchanadi: raqibning mo'ljali necha ms da ko'rinadi, zarba necha ms da boshlanadi, oxirida sharlar bir xilmi.
// Rejim: node live.cjs p2p | node live.cjs server (bevosita ulanish o'chirilgan)
const { chromium } = require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const MODE=process.argv[2]||'p2p';
(async()=>{const br=await chromium.launch();const errs=[];
 const mk=async u=>{const ctx=await br.newContext({viewport:{width:390,height:780}});if(MODE==='server')await ctx.addInitScript(()=>{delete window.RTCPeerConnection;window.RTCPeerConnection=undefined});const p=await ctx.newPage();p.on('pageerror',x=>errs.push(u+': '+x.message.slice(0,160)));await p.goto('http://localhost:8391/fake?u='+u+'&g=bilyard');await sleep(700);return{p,f:p.frames().find(f=>f.url().includes('/bilyard/'))}};
 const A=await mk(1),B=await mk(2);
 await A.f.evaluate(()=>{__bil.netOpen();__bil.netCreate()});await A.f.waitForFunction(()=>__bil.NB.room);const room=await A.f.evaluate(()=>__bil.NB.room);
 await B.f.evaluate(r=>__bil.netJoin(r),room);await A.f.waitForFunction(()=>__bil.s.ST==='play',null,{timeout:15000});await B.f.waitForFunction(()=>__bil.s.ST==='play',null,{timeout:15000});
 if(MODE==='p2p'){await A.f.waitForFunction(()=>__bil.p2Up(),null,{timeout:40000});await B.f.waitForFunction(()=>__bil.p2Up(),null,{timeout:40000})}else await sleep(1500);
 console.log('rejim:',MODE,'| bevosita kanal:',await A.f.evaluate(()=>__bil.p2Up()),await B.f.evaluate(()=>__bil.p2Up()));
 const st=f=>f.evaluate(()=>({ang:__bil.s.ang,sim:__bil.s.sim,turn:__bil.s.turn,you:__bil.NB.you,score:__bil.s.score.join(':'),n:__bil.NBs,b:__bil.balls.map(b=>[Math.round(b.x*1000),Math.round(b.y*1000),+b.on]).join('|')}));
 const res=[];
 for(let k=0;k<8;k++){const a=await st(A.f),b=await st(B.f);const S=a.turn===a.you?A:B,R=S===A?B:A;
  if(await S.f.evaluate(()=>__bil.s.pick)){await S.f.evaluate(()=>__bil.takeBall(__bil.balls.find(b=>b.on&&!b.cue)));await sleep(2500);continue}
  // 1) mo'ljal: urayotgan tomon burchakni o'zgartiradi — raqibda necha ms da ko'rinadi
  const ang=-1.2-k*.13;const t0=Date.now();await S.f.evaluate(a=>__bil.set({ang:a,pow:0}),ang);
  let aimMs=-1;for(let i=0;i<80;i++){const r=await R.f.evaluate(()=>__bil.s.ang);let d=Math.abs(r-ang)%(2*Math.PI);if(d>Math.PI)d=2*Math.PI-d;if(d<.02){aimMs=Date.now()-t0;break}await sleep(50)}
  // 2) zarba: raqibda necha ms da boshlanadi; urgan tomonda necha ms davom etadi
  const t1=Date.now();await S.f.evaluate(()=>{__bil.set({pow:.55});__bil.fire()});
  let startMs=-1;for(let i=0;i<200;i++){if(await R.f.evaluate(()=>__bil.s.sim)){startMs=Date.now()-t1;break}await sleep(25)}
  await S.f.waitForFunction(()=>!__bil.s.sim,null,{timeout:40000});const simMs=Date.now()-t1;
  await R.f.waitForFunction(()=>!__bil.s.sim&&!__bil.NBs.hold&&!__bil.NBs.rp,null,{timeout:40000});await sleep(MODE==='p2p'?700:2600);
  const a2=await st(A.f),b2=await st(B.f);res.push({k,aimMs,startMs,simMs,same:a2.b===b2.b&&a2.turn===b2.turn&&a2.score===b2.score,score:a2.score});
  console.log(JSON.stringify(res[res.length-1]),a2.b===b2.b?'':'\n  A '+JSON.stringify(a2.n)+'\n  B '+JSON.stringify(b2.n))}
 await sleep(3000);const a=await st(A.f),b=await st(B.f);
 const ok=res.filter(r=>r.same).length,am=res.map(r=>r.aimMs).filter(x=>x>=0),sm=res.map(r=>r.startMs).filter(x=>x>=0);
 console.log('YAKUN: bir xil holat',ok+'/'+res.length,'| mo‘ljal ko‘rinishi ms: o‘rtacha',Math.round(am.reduce((x,y)=>x+y,0)/am.length),'eng ko‘p',Math.max(...am),'('+am.length+'/'+res.length+')','| zarba boshlanishi ms: o‘rtacha',Math.round(sm.reduce((x,y)=>x+y,0)/sm.length),'eng ko‘p',Math.max(...sm),'| server tartib raqami',a.n.seq,b.n.seq,'| xatolar',errs.length,errs.slice(0,3));
 await br.close();process.exit(ok===res.length&&!errs.length&&am.length===res.length?0:1)})();
