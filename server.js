// سيرفر اللعبة: بيوزّع حركة اللاعبين 20 مرة بالثانية وبيمرّر القنابل والضربات فوراً
const http=require('http'),{WebSocketServer}=require('ws');
const srv=http.createServer((q,r)=>r.end('party server ok'));
const wss=new WebSocketServer({server:srv}),pl=new Map();let nid=1;
const out=(w,o)=>{if(w.readyState===1)w.send(JSON.stringify(o))};
const all=(o,ex)=>pl.forEach((p,id)=>{if(id!==ex)out(p.w,o)});
wss.on('connection',w=>{
  if(w._socket)w._socket.setNoDelay(true);
  const id=nid++,p={w,n:'لاعب',c:0,s:[0,0,0,0,0]};pl.set(id,p);
  out(w,{t:'id',id,list:[...pl].filter(([i])=>i!==id).map(([i,q])=>({id:i,n:q.n,c:q.c}))});
  w.on('message',d=>{let m;try{m=JSON.parse(d)}catch{return}
    if(m.t==='hi'){p.n=String(m.n||'لاعب').slice(0,12);p.c=m.c|0;all({t:'j',id,n:p.n,c:p.c},id)}
    else if(m.t==='s'&&Array.isArray(m.s))p.s=m.s.slice(0,5);
    else if(m.t==='b')all({...m,id},id);
    else if(m.t==='h'){const q=pl.get(m.to);if(q)out(q.w,{t:'h',by:id})}
    else if(m.t==='k')all({t:'k',v:id,by:m.by},id)});
  w.on('close',()=>{pl.delete(id);all({t:'l',id})});
});
setInterval(()=>{if(pl.size<2)return;const s=[];pl.forEach((p,id)=>s.push([id,...p.s]));pl.forEach(p=>out(p.w,{t:'s',s}))},50);
srv.listen(process.env.PORT||8080,()=>console.log('party server up'));
