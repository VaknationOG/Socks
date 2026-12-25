// ===== Акаунт, рівні й досвід =====
// Досвід дають лише мої дотики, хаки кола й рекорди. Рівень = очко, яке можна вкласти в характеристику.
// Акаунт окремо не заводять: це акаунт Claude або Telegram, з якого відкрито гру. Без нього прогрес живе на телефоні.
// x: досвід окремо з кожного пристрою, він лише росте, тож два телефони не затирають один одного; a: вкладені очки, at: коли; b: рекорди
const LVL={s:null,cl:null,where:'',MAX:5,PCT:[5,6,5,5,5],
 E:['швидше бігаєш','швидше набивається ульта','вище стрибаєш','більше очок за трюки','ноги легше дістають сокс'],
 ok:o=>{const r={u:'',x:{},a:[0,0,0,0,0],at:0,b:{}},n=(v,m)=>Number.isFinite(+v)?clamp(Math.floor(+v),0,m):0;if(!o||typeof o!='object')return r;r.u=String(o.u||'').slice(0,80);for(const[k,v]of Object.entries(o.x||{}).slice(0,60))if(/^[a-z0-9]{1,16}$/.test(k))r.x[k]=n(v,1e8);if(Array.isArray(o.a))r.a=r.a.map((_,i)=>n(o.a[i],5));r.at=n(o.at,1e14);for(const[k,v]of Object.entries(o.b||{}).slice(0,30))if(/^[a-zA-Z]{1,12}$/.test(k))r.b[k]=n(v,1e7);return r},
 merge(p,q){const r=this.ok(p),o=this.ok(q);for(const k in o.x)r.x[k]=Math.max(r.x[k]||0,o.x[k]);for(const k in o.b)r.b[k]=Math.max(r.b[k]||0,o.b[k]);if(o.at>r.at){r.a=o.a;r.at=o.at}return r},
 init(){this.dev=store.get('dev','');if(!/^[a-z0-9]{6,16}$/.test(this.dev)){this.dev=Math.random().toString(36).slice(2,10).padEnd(8,'0');store.set('dev',this.dev)}
  this.s=this.ok(store.get('acc',null));this.best();this.keep();this.join();document.addEventListener('visibilitychange',()=>{if(document.hidden)this.push()});this.paint()},
 // рекорди: і в акаунт, і з акаунта
 best(){const b=this.s.b;for(const k in G.best)b[k]=Math.max(b[k]||0,+G.best[k]||0);G.best={...b};store.set('best',G.best)},
 keep(){store.set('acc',this.s)},
 xp(){let n=0;for(const k in this.s.x)n+=this.s.x[k];return n},
 // з рівня l на наступний
 need:l=>100+50*(l-1),
 at(x=this.xp()){let l=1;while(x>=this.need(l))x-=this.need(l++);return{l,x,n:this.need(l)}},
 // очок рівно стільки, скільки можна вкласти: 5 характеристик по 5
 free(){return Math.min(this.at().l-1,5*this.MAX)-this.s.a.reduce((a,b)=>a+b,0)},
 // множник від вкладених очок: без прокачки все рівно так, як було
 k(i){return this.s?1+this.s.a[i]*this.PCT[i]/100:1},
 on:()=>['solo','circle','online','pass'].includes(G.mode)&&!G.demo&&G.me>=0,
 gain(v){v=Math.round(v);if(!this.on()||!(v>0))return;const was=this.at().l;this.s.x[this.dev]=(this.s.x[this.dev]||0)+v;this.keep();this.later(20000);const l=this.at().l;if(l>was)this.up(l);this.paint()},
 trick(p){if(p>0)this.gain(Math.max(1,p/5))},
 hack(n){this.gain(Math.min(30,10+5*(n-1)))},
 record(d){this.gain(25+Math.min(75,2*d))},
 up(l){this.later(1500);const P=G.ps[G.me];if(P)P.rig.cheer=1.2;buzz(30);if(AU.c){const t=AU.c.currentTime;[0,4,7,12].forEach((s,i)=>AU.tone(t+i*.09,440*2**(s/12),.3,.12,'triangle'))}
  const e=$('xph');e.classList.remove('lup');void e.offsetWidth;e.classList.add('lup');clearTimeout(this.tp);this.tp=setTimeout(()=>{if(this.on())pop('Рівень '+l+'!'+(this.free()>0?' Є очко прокачки':''),'big')},1300)},
 add(i){if(this.free()<1||this.s.a[i]>=this.MAX)return;this.s.a[i]++;this.touch()},
 reset(){this.s.a=[0,0,0,0,0];this.touch()},
 touch(){this.s.at=Math.max(Date.now(),this.s.at+1);this.keep();this.later(1000);this.paint()},
 // ---------- акаунт ----------
 async join(){let c=null;try{const w=window.claude;if(w?.use){const t=await w.use('acc');if(t)c={id:t.id,get:()=>t.get(),set:v=>t.set(v),w:'Telegram'};else if(!w.telegram){const[u,d]=[await w.use('user'),await w.use('db')],id=u&&d&&await u.id();if(id){const doc=d.doc('data/users/'+id+'/progress');c={id,w:'Claude',set:v=>doc.set(v),get:async()=>{const s=await doc.get();if(s.metadata?.fromCache)throw Error('cache');return s.exists?s.data():null}}}}}}catch(e){console.info('acc',e)}
  if(!c)return;const id=String(c.id).slice(0,80);
  // на цьому телефоні вже грали з іншого акаунта: його прогрес відкладаємо, а не зливаємо
  if(this.s.u&&this.s.u!=id){store.set('acc-'+this.s.u,this.s);this.s=this.ok(store.get('acc-'+id,null));G.best={...this.s.b};store.set('best',G.best)}
  this.s.u=id;this.keep();this.cl=c;await this.push();this.draw()},
 later(ms){const t=Date.now()+ms;if(this.tm&&this.due<=t)return;clearTimeout(this.tm);this.due=t;this.tm=setTimeout(()=>{this.tm=0;this.push()},ms)},
 async push(){if(!this.cl)return;if(this.busy){this.again=1;return}this.busy=1;clearTimeout(this.tm);this.tm=0;
  try{do{this.again=0;const got=await this.cl.get(),was=this.at().l;this.best();this.s={...this.merge(this.s,got),u:this.s.u};this.best();this.keep();const{u,...v}=this.s,j=JSON.stringify(v);if(!got||JSON.stringify((({u,...o})=>o)(this.ok(got)))!=j)await this.cl.set(JSON.parse(j));this.where=this.cl.w;if(this.at().l!=was)this.draw()}while(this.again)}catch(e){console.info('acc',e);this.where='';this.later(60000)}
  this.busy=0;this.paint()},
 // ---------- екран ----------
 draw(){this.paint();if(G.mode=='char'&&G.tab=='stats'&&!FR.cur){const s=$('cb').scrollTop;tab('stats');$('cb').scrollTop=s}},
 bar(e,q){const b=document.createElement('b'),i=document.createElement('i');b.textContent='Рівень '+q.l;i.style.setProperty('--v',q.x/q.n*100+'%');i.setAttribute('aria-hidden','true');e.replaceChildren(b,i)},
 paint(){if(!this.s)return;const q=this.at(),f=this.free();for(const id of['xph','lvl']){const e=$(id);if(!e)continue;this.bar(e,q);if(id=='lvl'&&f>0){const s=document.createElement('span');s.textContent='+'+f;s.setAttribute('aria-label','Вільні очки: '+f);e.append(s)}}const w=$('acw');if(w)w.textContent=this.say()},
 say(){return this.where?'Прогрес зберігається у твоєму акаунті '+this.where+'.':this.cl?'Акаунт зараз недоступний, прогрес поки на цьому пристрої.':'Прогрес зберігається лише на цьому пристрої.'},
 // моя прокачка у вкладці «Характеристики»
 tab(name){const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},q=this.at(),f=this.free(),o=$('co'),h=el('div','lvc'),r=el('div','hd');
  r.append(el('h2','','Рівень '+q.l),el('output','',q.x+' / '+q.n+' досвіду'));const m=el('i');m.style.setProperty('--v',q.x/q.n*100+'%');m.setAttribute('aria-hidden','true');const w=el('p','sn',this.say());w.id='acw';h.append(r,m,w);
  const full=this.s.a.every(v=>v>=this.MAX),t=el('b','lvf',f>0?'Вільні очки: '+f+'. Куди вкласти?':full?'Усе прокачано до максимуму!':'Новий рівень дасть очко прокачки');if(f>0)t.classList.add('on');o.append(h,t);
  const L=el('div','lvs');ST.of(G.my,name).forEach((v,i)=>{const a=this.s.a[i],d=el('div'),n=el('div'),bar=el('i'),b=el('button','','+');n.append(el('span','',ST.N[i]),el('small','',a?'+'+a*this.PCT[i]+'%: '+this.E[i]:this.E[i]));bar.style.setProperty('--v',v/15*100+'%');bar.style.setProperty('--w',(v+a)/15*100+'%');bar.setAttribute('aria-hidden','true');
   b.setAttribute('aria-label','Додати очко: '+ST.N[i]);b.disabled=f<1||a>=this.MAX;b.onclick=()=>{this.add(i);this.draw();$('co').querySelectorAll('.lvs button')[i]?.focus({preventScroll:true})};d.append(n,el('b','',v+a),bar,b);L.append(d)});o.append(L);
  if(this.s.a.some(v=>v)){const b=el('button','','Перерозподілити очки');b.onclick=()=>{this.reset();this.draw()};o.append(b)}
  this.info=el('p','sn','Досвід: простий удар 2, кліпер 5, навколо світу 8, ульта 12. У стрибку вдвічі більше, повтор того самого вдвічі менше. Хак, коли сокса торкнулись усі в колі, від 10 до 30. Новий рекорд від 27 до 100.')}};
