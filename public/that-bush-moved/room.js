/* Online play for this site. net.js asks for a "room"; on claude.ai the page provides one, and here this file does.
   The free PeerJS service introduces the two browsers by code, then they talk to each other directly over WebRTC.
   Whoever opens a code first holds it; anyone else who opens the same code connects to them. Nothing is stored. */
const LIB='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js',PRE='that-bush-moved-';
let lib;
const load=()=>lib??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB;s.onload=ok;s.onerror=()=>{lib=null;s.remove();no(Error('PeerJS did not load'))};document.head.append(s)});
// a Peer once the service has answered, or null if somebody already holds that id
const peer=id=>new Promise((ok,no)=>{const o=window.BUSH_PEER||{},p=id?new window.Peer(id,o):new window.Peer(o),t=setTimeout(()=>{p.destroy();no(Error('No answer'))},12000);
 p.once('open',()=>{clearTimeout(t);ok(p)});p.on('error',e=>{clearTimeout(t);if(e.type==='unavailable-id'){p.destroy();ok(null)}else no(e)})});
async function join(name){
 await load();const self={peer:'',sameTab:true,kind:'viewer',presence:null,updatedAt:Date.now()},P=new Map();let changed=()=>{},failed=()=>{},gone=false,n=0;
 const tell=(c,m)=>{if(c.open)try{c.send(m)}catch(e){}};
 const wire=c=>{let last=0;
  c.on('open',()=>{if(gone||P.size>3){c.close();return}P.set(c.peer,{c,o:{peer:c.peer,sameTab:false,kind:'viewer',presence:null,updatedAt:Date.now()}});if(self.presence)tell(c,{n:++n,p:self.presence});changed()});
  // messages can arrive out of order, and only the newest one matters
  c.on('data',m=>{const e=P.get(c.peer);if(!e||e.c!==c||!m||typeof m!='object'||!(m.n>last)||!m.p||typeof m.p!='object')return;last=m.n;e.o={...e.o,presence:m.p,updatedAt:Date.now()};changed()});
  const end=()=>{if(P.get(c.peer)?.c===c){P.delete(c.peer);changed()}};c.on('close',end);c.on('error',end)};
 let p=await peer(PRE+name);const holder=!!p;p??=await peer();self.peer=p.id;
 p.on('connection',c=>holder?wire(c):c.close());
 // the service is only needed to be found, so a dropped line matters only while waiting
 p.on('disconnected',()=>{if(!gone&&!p.destroyed&&holder)setTimeout(()=>{if(!gone&&!p.destroyed&&p.disconnected)p.reconnect()},1000)});
 p.on('error',()=>{});p.on('close',()=>{if(!gone&&!P.size)failed()});
 if(!holder)await new Promise(ok=>{const c=p.connect(PRE+name,{serialization:'json',reliable:false}),t=setTimeout(ok,12000),go=()=>{clearTimeout(t);ok()};wire(c);c.on('open',go);c.on('close',go);p.on('error',go)});
 // say goodbye when the page closes, so the friend isn't left waiting
 const bye=()=>{gone=true;removeEventListener('pagehide',bye);p.destroy()};addEventListener('pagehide',bye);
 return{presence:async m=>{self.presence=m;self.updatedAt=Date.now();n++;for(const e of P.values())tell(e.c,{n,p:m})},peers:()=>[self,...[...P.values()].map(e=>e.o)],onPeers:(f,g)=>{changed=f;if(g)failed=g},leave:bye}}
window.claude??={use:async k=>k==='room'&&window.RTCPeerConnection?{join}:null};
