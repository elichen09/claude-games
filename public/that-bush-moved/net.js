/* Finding each other: one makes a code, the other types it. Everything here is live presence:
   each page keeps saying what it knows, about 25 times a second in a hunt, and nothing is stored. */
const ABC='abcdefghjkmnpqrstuvwxyz';
export const cleanCode=s=>String(s||'').toLowerCase().replace(/[^a-z]/g,'').slice(0,5);
export class Line{
 constructor(on){this.on=on;this.api=null;this.tried=false;this.R=null;this.clear();setInterval(()=>{if(this.R&&performance.now()-this.last>200)this.send()},200)}
 clear(){this.host=false;this.code='';this.pid=null;this.last=0;this.stage='';this.seen=0;this.err='';this.data=null;this.cf=null;this.lp=null}
 async init(){try{this.api=window.claude&&window.claude.use?await window.claude.use('room'):null}catch(e){this.api=null}this.tried=true;this.on.ready()}
 open(){let c='';for(let i=0;i<5;i++)c+=ABC[Math.random()*ABC.length|0];return this.enter(c,true)}
 async enter(code,host){if(!this.api||this.busy)return false;this.busy=true;this.leave();try{const R=this.R=await this.api.join('bush-'+code);this.host=host;this.code=code;this.stage='wait';this.seen=performance.now();R.onPeers(()=>{},()=>{if(this.R===R){this.leave();this.on.lost('The connection dropped.')}});this.send();if(!host){let h=null;for(let i=0;i<26&&!h&&this.R===R;i++){await new Promise(r=>setTimeout(r,250));h=this.all().find(p=>p.presence.h)}if(this.R!==R){this.busy=false;return false}if(!h)throw Error('Nobody is waiting on that code. Check the letters, and make sure your friend still has the game open.');if(h.presence.p&&h.presence.p!==this.id())throw Error('That hunt already has two players.');this.pid=h.peer}this.busy=false;return true}catch(e){this.leave();this.err=/^(Nobody|That hunt)/.test(e.message)?e.message:'Could not connect. Try again in a moment.';this.busy=false;return false}}
 leave(){const r=this.R;this.R=null;this.clear();if(r)try{r.leave()}catch(e){}}
 all(){return this.R?this.R.peers().filter(p=>!p.sameTab&&p.kind==='viewer'&&p.presence&&p.presence.v===1):[]}
 id(){return this.R?.peers().find(p=>p.sameTab)?.peer||null}
 other(){return this.pid?this.all().find(p=>p.peer===this.pid)||null:null}
 send(){if(!this.R)return;this.last=performance.now();try{this.R.presence({v:1,h:this.host?1:0,p:this.pid,c:this.cf,d:this.data?this.data():null})?.catch?.(()=>{})}catch(e){}}
 // called every frame while linked
 pump(){if(!this.R)return;const t=performance.now();if(this.host&&!this.pid){const q=this.all().find(p=>!p.presence.h);if(q){this.pid=q.peer;this.seen=t;this.send()}}const p=this.other();if(!p){if(this.pid&&t-this.seen>6000){this.leave();this.on.lost('Your friend left.')}return}if(Date.now()-p.updatedAt<9000)this.seen=t;else if(t-this.seen>7000){this.leave();this.on.lost('Lost touch with your friend.');return}const o=p.presence;
  if(this.stage==='wait'&&(this.host||o.p===this.id())){this.stage='met';this.on.met()}if(this.stage==='wait'&&!this.host&&o.p&&o.p!==this.id()){this.leave();this.on.lost('That hunt already has two players.');return}
  if(!this.host&&o.c&&typeof o.c=='object')this.on.config(o.c);if(o!==this.lp){this.lp=o;if(o.d)this.on.data(o.d,t)}if(t-this.last>(this.data?38:200))this.send()}
}
