// ===== Друзі: готові персонажі з іменами =====
// вбудовані в гру друзі: {id, n: ім'я, l: образ}. Нові з прев'ю переносяться сюди
const FRIENDS0=[];
// список живе на телефоні й, де є спільне сховище артефакту, ще й там (колекція friends)
// друзі одним рядком sox1…, щоб перенести їх у свій Telegram: id, час, ім'я, маска змінених полів і самі поля
const FCODE={
 enc(list){const K=Object.keys(DEF),O=[K.length,list.length],str=s=>{const b=new TextEncoder().encode(s);O.push(b.length,...b)};
  for(const f of list){str(f.id);str(f.n);for(let i=5;i>=0;i--)O.push(Math.floor(f.t/256**i)%256);const l=cleanLook(f.l),at=O.length;for(let i=0;i<K.length;i+=8)O.push(0);
   K.forEach((k,i)=>{const v=l[k],d=DEF[k];if(v===d)return;O[at+(i>>3)]|=1<<(i&7);if(ENUM[k])O.push(Object.keys(ENUM[k]).indexOf(v));else if(typeof d=='number')O.push(Math.round(v*10)+20);else for(const j of[1,3,5])O.push(parseInt(v.substr(j,2),16))})}
  O.push(O.reduce((a,b)=>(a*31+b)%251,7));return'sox1'+btoa(String.fromCharCode(...O)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
 dec(s){if(!/^sox1[\w-]+$/.test(s))throw Error('code');const B=[...atob(s.slice(4).replace(/-/g,'+').replace(/_/g,'/'))].map(c=>c.charCodeAt(0));if(B.pop()!==B.reduce((a,b)=>(a*31+b)%251,7))throw Error('sum');
  let p=0;const n=B[p++],m=B[p++],K=Object.keys(DEF),str=()=>{const l=B[p++];p+=l;return new TextDecoder().decode(new Uint8Array(B.slice(p-l,p)))},out=[];if(n>K.length)throw Error('new');
  for(let q=0;q<m;q++){const f={id:str(),n:str().slice(0,14),t:0};for(let i=0;i<6;i++)f.t=f.t*256+B[p++];const M=B.slice(p,p+=Math.ceil(n/8)),l={};
   for(let i=0;i<n;i++)if(M[i>>3]>>(i&7)&1){const k=K[i];l[k]=ENUM[k]?Object.keys(ENUM[k])[B[p++]]:typeof DEF[k]=='number'?(B[p++]-20)/10:'#'+[0,0,0].map(()=>B[p++].toString(16).padStart(2,'0')).join('')}
   if(/^[a-z0-9]{1,24}$/.test(f.id))out.push({...f,l:cleanLook({...DEF,...l})})}return out},
 // по 8 друзів на код, щоб адреса кнопки в боті не була задовга
 all(list){const o=[];for(let i=0;i<list.length;i+=8)o.push(this.enc(list.slice(i,i+8)));return o.join(' ')}};
const FR={list:[],cur:null,own:null,sel:null,db:null,note:'',
 init(){const l=store.get('fr',[]);this.list=(Array.isArray(l)?l:[]).filter(f=>f&&f.id).map(f=>({id:String(f.id),n:String(f.n||'').slice(0,14),l:cleanLook(f.l),t:+f.t||0,s:f.s?1:0}));this.take();this.keep();this.sync()},
 // друзі з адреси ?f=…, яку дає кнопка бота
 take(){const u=new URL(location.href),c=u.searchParams.get('f');if(!c)return;u.searchParams.delete('f');try{history.replaceState(null,'',u)}catch(e){}
  try{const A=FCODE.dec(c);for(const f of A){const o=this.list.find(q=>q.id==f.id);if(!o)this.list.push({...f,s:0});else if(f.t>o.t)Object.assign(o,f)}this.got=A.length;this.note='Перенесено друзів: '+A.length}catch(e){console.info('f',e);this.got=1;this.note='Код друзів пошкоджений. Перенеси їх ще раз.'}},
 all(){const ids=new Set(this.list.map(f=>f.id));return[...FRIENDS0.filter(f=>!ids.has(f.id)).map(f=>({...f,l:cleanLook(f.l),fix:1})),...this.list]},
 keep(){document.documentElement.classList.toggle('fr',!!this.got||this.all().length>0);store.set('fr',this.list.map(f=>({id:f.id,n:f.n,l:packLook(f.l),t:f.t,s:f.s})))},
 async sync(){let d=null;try{d=await(window.claude?.use?window.claude.use('db'):null)}catch(e){}if(!d)return;
  try{const got=await d.collection('friends').get();if(got.metadata&&got.metadata.fromCache)return;this.db=d;const M=new Map(got.docs.map(x=>[x.id,x.data()]));
   for(const id of store.get('frx',[]))if(M.has(id)){M.delete(id);d.doc('friends/'+id).delete().catch(()=>{})}store.set('frx',[]);
   this.list=this.list.filter(f=>!f.s||M.has(f.id)||f===this.cur);
   for(const[id,v]of M){const f=this.list.find(q=>q.id==id),t=+v.t||0;if(!f)this.list.push({id,n:String(v.n||'').slice(0,14),l:cleanLook(v.l),t,s:1});else if(t>f.t&&f!==this.cur){f.n=String(v.n||'').slice(0,14);f.l=cleanLook(v.l);f.t=t;f.s=1}}
   this.list.sort((a,b)=>a.id<b.id?-1:1);const n=pgL().length;this.keep();for(const f of this.list)if(!f.s||f.t>(+M.get(f.id)?.t||0))this.push(f);if(G.mode=='menu'){this.paint();if(n!=pgL().length)goPg(G.pgk||'play',1)}}catch(e){console.info('db',e)}},
 // один запис за раз на кожного друга; останній варіант завжди доходить
 async push(f){if(!this.db||f.busy){f.again=1;return}f.busy=1;do{f.again=0;const t=f.t;try{await this.db.doc('friends/'+f.id).set({n:f.n,l:packLook(f.l),t});f.s=1;this.say('Збережено')}catch(e){this.say('Поки збережено лише на цьому пристрої');break}}while(f.again);f.busy=0;this.keep()},
 say(t){this.note=t;const e=$('fnote');if(e)e.textContent=t},
 save(f){f.t=Date.now();if(!this.list.includes(f))this.list.push(f);this.keep();clearTimeout(f.tm);f.tm=setTimeout(()=>this.push(f),500)},
 add(l){const f={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),n:'',l:cleanLook(l||DEF),t:0,s:0};this.edit(f);if(l)this.save(f);return f},
 edit(f){this.done();this.cur=f;this.own={my:G.my,name:G.name};G.my=cleanLook(f.l);G.name=f.n;this.photo0();this.ask=0;charScreen(f.t?'face':'photo')},
 // правки друга йдуть другові, мій персонаж лишається яким був
 done(){const f=this.cur;if(!f)return;if(!f.n){let k=1;while(this.list.some(q=>q!==f&&q.n=='Друг '+k))k++;f.n='Друг '+k}f.l=cleanLook(G.my);this.save(f);G.my=this.own.my;G.name=this.own.name;this.cur=this.own=null;this.sel=f.id;this.photo0()},
 // показати когось на сцені, не чіпаючи мого персонажа
 view(l){if(G.mode=='menu'){const me=++job,k=cleanLook(l),step=bodyJob(k),go=()=>{if(me!=job||G.mode!='menu')return;Q.skip=performance.now()+400;if(step(14)){const P=G.ps[0],o=P.rig;P.rig=new Rig(k);P.rig.arm=o.arm;P.rig.f=o.f;P.rig.t=o.t;P.rig.blink=o.blink;scene.remove(o.g,o.sk);scene.add(P.rig.g,P.rig.sk);setTimeout(()=>o.dispose(),400)}else requestAnimationFrame(go)};go();return}job++;setup([{look:cleanLook(l),name:'',kind:'show'}],-1);G.bag.st='none'},
 photo0(){photo=null;$('pw').hidden=true;$('pm').textContent=''},
 play(f){G.my=cleanLook(f.l);G.name=f.n;store.set('my',packLook(G.my));store.set('name',G.name);menu()},
 del(f){this.list=this.list.filter(q=>q!==f);clearTimeout(f.tm);this.sel=null;this.view(G.my);this.keep();if(this.db)this.db.doc('friends/'+f.id).delete().catch(()=>this.gone(f));else this.gone(f);this.paint()},
 gone(f){if(f.s)store.set('frx',[...store.get('frx',[]),f.id])},
 // розділ меню «Друзі»: список, під ним дії для вибраного
 paint(){const L=$('fl'),A=$('fa'),y=L.scrollTop,all=this.all(),r=document.createElement('div'),q=all.find(f=>f.id==this.sel);TH.q=[];L.textContent=A.textContent='';r.className='grid';L.append(r);$('fnm').textContent=q?q.n||'Без імені':all.length||'';
  const plus=(t,fn)=>{const b=document.createElement('button');b.className='tile add';b.textContent=t;b.onclick=fn;r.append(b)};
  plus('+ Новий друг',()=>this.add());for(const f of all)r.append(tile(f.n||'Без імені',cleanLook(f.l),'full',f===q,()=>{this.sel=f===q?null:f.id;this.view(this.sel?f.l:G.my);this.paint()}));
  plus('+ Мій теперішній персонаж',()=>this.add(G.my));A.hidden=!q;
  if(q){const act=(t,fn)=>{const x=document.createElement('button');x.textContent=t;x.onclick=fn;A.append(x);return x};act('Грати',()=>this.play(q)).style.background='var(--gold)';if(!q.fix){act('Змінити',()=>this.edit(q));act('Характеристики',()=>{this.edit(q);tab('stats')});const d=act('Видалити',()=>{if(d.dataset.y)this.del(q);else{d.dataset.y=1;d.textContent='Точно видалити?'}})}}
  $('fnote').textContent=this.note||(all.length?'':'Додай друга з фото або збери вручну й підпиши. Потім друзі самі виходитимуть грати з тобою в колі.');
  if(this.list.length&&!window.claude?.telegram)this.send(L);L.scrollTop=y;cardTops()},
 // з прев'ю в Telegram: код іде повідомленням боту, бот відповідає кнопкою. Друзі потрапляють лише тому, хто надіслав
 send(L){const c=FCODE.all(this.list),a=document.createElement('a'),n=document.createElement('p');a.id='ftg';a.className='go1';a.style.cssText='display:flex;align-items:center;justify-content:center;text-align:center;text-decoration:none;border-radius:14px;padding:8px 14px;font-size:17px';a.textContent='Перенести друзів у мій Telegram';a.target='_blank';a.rel='noopener';a.href='https://t.me/Socksgame_bot?text='+encodeURIComponent(c);
  n.textContent='Відкриється бот із готовим повідомленням. Надішли його і натисни кнопку у відповіді. Якщо поле порожнє, встав текст: він уже скопійований.';
  a.onclick=()=>{const old=()=>{const t=document.createElement('textarea');t.value=c;document.body.append(t);t.select();try{document.execCommand('copy')}catch(e){}t.remove()};try{navigator.clipboard.writeText(c).catch(old)}catch(e){old()}};L.append(a,n)}};
// хто грає поруч: спершу друзі, тоді решта
let frMix=null;
function crew(n){const A=FR.all().filter(f=>f.n&&f.n!=G.name);if(!frMix)frMix=Math.random();const k=A.length?Math.floor(frMix*A.length):0,o=[...A.slice(k),...A.slice(0,k)].map(f=>({look:f.l,name:f.n}));for(const i of[2,3,4,5,0,1])o.push({look:i,name:LOOKS[i].n});return o.slice(0,n).map(q=>({...q,kind:'bot'}))}
const saveMy=()=>{const f=FR.cur;if(f){f.l=cleanLook(G.my);FR.save(f)}else store.set('my',packLook(G.my))};
