// ===== Матч: зміна мапи й гравців просто під час гри =====
// Онлайн змінює лише той, хто створив коло (перший у списку). Додані гравці це боти:
// їх рахує телефон творця, решта бачить готові рухи. Список їде в полі x: [{i: id, n: ім'я, l: образ}]
const PREN=['Рекс','Амара','Руда','Тім','Сурфер','Діджей','Кіра','Дід'],MAXP=6;
// образ коротким рядком: уся присутність гравця онлайн має вміститись у 4 КБ, а в ній ще й усі боти
const tinyLook=l=>'3|'+Object.keys(DEF).map(k=>{const v=l[k];return v===DEF[k]?'':ENUM[k]?Object.keys(ENUM[k]).indexOf(v).toString(36):typeof DEF[k]=='number'?v:String(v).slice(1)}).join('|');
const untiny=s=>{const a=s.split('|').slice(1),o={};Object.keys(DEF).forEach((k,i)=>{const v=a[i];if(v)o[k]=ENUM[k]?Object.keys(ENUM[k])[parseInt(v,36)]:typeof DEF[k]=='number'?+v:'#'+v});return o};
const extras=x=>{const ids=new Set();return(Array.isArray(x)?x:[]).filter(e=>e&&typeof e.i=='string'&&/^[a-z0-9]{1,12}$/.test(e.i)&&typeof e.l=='string'&&e.l.length<900&&!ids.has(e.i)&&ids.add(e.i)).slice(0,MAXP-1).map(e=>({i:e.i,n:String(e.n||'').slice(0,14),l:e.l}))};
// за кого відповідає цей телефон: за мене, а у творця кола ще й за ботів
const own=i=>!net()||i==G.me||G.ps[i]?.kind=='bot';
// випадкова жива людина в колі; un: лише з тих, хто ще не торкався сокса в цьому хаку
const human=un=>{const a=G.ps.filter(p=>p.kind!='bot'&&(!un||!G.cyc.has(p.i)));return a.length?a[Math.floor(Math.random()*a.length)].i:-1};
const swapMap=k=>{setMap(k,scene);G.bag.wh='';faceMap()};
const MT={on:false,
 host:()=>!net()||G.me==0,
 // мапу й гравців можна міняти в колі; у «Сам» і «Паси» лише мапу
 crew:()=>G.mode=='circle'||G.mode=='online',
 btn(){$('b-mt').hidden=!(['circle','solo','pass'].includes(G.mode)||G.mode=='online'&&net()&&G.me==0);if(this.on){if($('b-mt').hidden)this.close();else this.who()}},
 open(){if($('b-mt').hidden)return;this.on=true;ptr.clear();joy(null);if(!net())G.pause=true;$('mt').hidden=false;this.draw();$('mtb').scrollTop=0},
 close(){if(!this.on)return;this.on=false;$('mt').hidden=true;TH.q=[];if(!net())G.pause=false},
 draw(){const w=$('mtm');w.textContent='';for(const k in MAPS){const b=document.createElement('button'),c=new Image(),s=document.createElement('span');b.dataset.v=k;c.src=MAPTH[k];c.alt='';s.textContent=MAPS[k][0];b.append(c,s);b.setAttribute('aria-pressed',k==mapK);b.onclick=()=>this.map(k);w.append(b)}
  $('mtc').hidden=!this.crew();TH.q=[];if(!this.crew())return;this.who();const o=$('mta');o.textContent='';
  const sec=(t,list)=>{if(!list.length)return;const h=document.createElement('b'),r=document.createElement('div');h.textContent=t;r.className='pick';for(const[n,l,p]of list)r.append(tile(n,l,'full',false,()=>this.add(l,n),p));o.append(h,r)};
  sec('Мої друзі',FR.all().filter(f=>f.n).map(f=>[f.n,cleanLook(f.l)]));
  sec('Мої збережені образи',store.get('slots',[]).map((l,i)=>['Образ '+(i+1),cleanLook(l)]));
  sec('Боти',[...LOOKS,...PRE.slice(1)].map((l,i)=>[l.n||PREN[i-LOOKS.length],cleanLook(i<LOOKS.length?l:{...DEF,...l}),['ready',i]]))},
 who(){if(!this.crew())return;const n=G.ps.length,full=n>=MAXP;$('mtn').textContent=n+' з '+MAXP;$('mta').inert=full;$('mta').classList.toggle('full',full);$('mtf').hidden=!full;const w=$('mtp');w.textContent='';
  G.ps.forEach((p,i)=>{const s=document.createElement('span');s.textContent=i==G.me?p.name+' (ти)':p.name;if(p.kind=='bot'&&(net()||n>2)){const x=document.createElement('button');x.textContent='×';x.setAttribute('aria-label','Прибрати: '+p.name);x.onclick=()=>this.del(i);s.append(x)}w.append(s)})},
 map(k){[...$('mtm').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==k));if(k==mapK||!this.host())return;store.set('map',k);swapMap(k);if(net())ON.room.presence({m:k}).catch(()=>{})},
 name(n){const has=q=>G.ps.some(p=>p.name==q);if(!has(n))return n;let k=2;while(has(n.slice(0,12)+' '+k))k++;return n.slice(0,12)+' '+k},
 add(look,n){if(!this.host()||!this.crew()||G.ps.length>=MAXP)return;n=this.name(n);
  if(net())this.push([...ON.xs,{i:Date.now().toString(36)+Math.floor(Math.random()*36).toString(36),n,l:tinyLook(look)}]);else this.local([...G.list,{look,name:n,kind:'bot'}])},
 del(i){if(!this.host())return;if(net()){const id=G.ps[i].peer.slice(2);this.push(ON.xs.filter(e=>e.i!=id))}else this.local(G.list.filter((_,j)=>j!=i))},
 local(list){const pts=G.pts;setup(list,0);G.pts=pts;hold(0);this.who()},
 push(x){ON.xs=x;ON.saveOwn();ON.room.presence({x}).then(()=>ON.sync()).catch(()=>pop('Не вдалося змінити гравців. Спробуй ще раз','low'))},
 // рухи ботів: творець шле, решта читає
 sendFeet(){if(!net()||G.me!=0)return;const r=v=>Math.round(v*100)/100,bf=G.ps.filter(p=>p.kind=='bot').map(P=>{const n=s=>{const f=P.feet[s];return[f.on?SURF.indexOf(f.surf)+1:0,r(f.x),r(f.y),r(f.z)]};return[...n(1),...n(-1),r(P.off.x),r(P.off.z)]}),k=JSON.stringify(bf);if(k!=this.lk){this.lk=k;ON.room.presence({bf}).catch(()=>{})}},
 readFeet(bf){if(!Array.isArray(bf))return;const B=G.ps.filter(p=>p.bot);if(bf.length!=B.length)return;B.forEach((P,i)=>{const q=bf[i];if(!Array.isArray(q)||q.length!=10)return;const n=q.map(v=>+v||0),g=k=>({on:n[k]>0,x:clamp(n[k+1],-.7,.7),y:clamp(n[k+2],0,1.1),z:clamp(n[k+3],-.4,.6),su:SURF[(n[k]-1)|0]||'toe'});P.nx=clamp(n[8],-7,7);P.nz=clamp(n[9],-7,7);P.home.set(P.nx,0,P.nz);P.nf={1:g(0),'-1':g(4)}})}};
