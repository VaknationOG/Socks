// ===== Друзі: готові персонажі з іменами =====
// вбудовані в гру друзі: {id, n: ім'я, l: образ}. Нові з прев'ю переносяться сюди
const FRIENDS0=[];
// список живе на телефоні й, де є спільне сховище артефакту, ще й там (колекція friends)
const FR={list:[],cur:null,own:null,sel:null,db:null,note:'',
 init(){const l=store.get('fr',[]);this.list=(Array.isArray(l)?l:[]).filter(f=>f&&f.id).map(f=>({id:String(f.id),n:String(f.n||'').slice(0,14),l:cleanLook(f.l),t:+f.t||0,s:f.s?1:0}));this.sync()},
 all(){const ids=new Set(this.list.map(f=>f.id));return[...FRIENDS0.filter(f=>!ids.has(f.id)).map(f=>({...f,l:cleanLook(f.l),fix:1})),...this.list]},
 keep(){store.set('fr',this.list.map(f=>({id:f.id,n:f.n,l:packLook(f.l),t:f.t,s:f.s})))},
 async sync(){let d=null;try{d=await(window.claude?.use?window.claude.use('db'):null)}catch(e){}if(!d)return;
  try{const got=await d.collection('friends').get();if(got.metadata&&got.metadata.fromCache)return;this.db=d;const M=new Map(got.docs.map(x=>[x.id,x.data()]));
   for(const id of store.get('frx',[]))if(M.has(id)){M.delete(id);d.doc('friends/'+id).delete().catch(()=>{})}store.set('frx',[]);
   this.list=this.list.filter(f=>!f.s||M.has(f.id)||f===this.cur);
   for(const[id,v]of M){const f=this.list.find(q=>q.id==id),t=+v.t||0;if(!f)this.list.push({id,n:String(v.n||'').slice(0,14),l:cleanLook(v.l),t,s:1});else if(t>f.t&&f!==this.cur){f.n=String(v.n||'').slice(0,14);f.l=cleanLook(v.l);f.t=t;f.s=1}}
   this.list.sort((a,b)=>a.id<b.id?-1:1);this.keep();for(const f of this.list)if(!f.s||f.t>(+M.get(f.id)?.t||0))this.push(f);if(G.mode=='char'&&G.tab=='friends')tab('friends')}catch(e){console.info('db',e)}},
 // один запис за раз на кожного друга; останній варіант завжди доходить
 async push(f){if(!this.db||f.busy){f.again=1;return}f.busy=1;do{f.again=0;const t=f.t;try{await this.db.doc('friends/'+f.id).set({n:f.n,l:packLook(f.l),t});f.s=1;this.say('Збережено')}catch(e){this.say('Поки збережено лише на цьому пристрої');break}}while(f.again);f.busy=0;this.keep()},
 say(t){this.note=t;const e=$('fnote');if(e)e.textContent=t},
 save(f){f.t=Date.now();if(!this.list.includes(f))this.list.push(f);this.keep();clearTimeout(f.tm);f.tm=setTimeout(()=>this.push(f),500)},
 add(l){const f={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),n:'',l:cleanLook(l||DEF),t:0,s:0};this.edit(f);if(l)this.save(f);return f},
 edit(f){this.done();this.cur=f;this.own={my:G.my,name:G.name};G.my=cleanLook(f.l);G.name=f.n;this.photo0();this.ask=0;charScreen(f.t?'face':'photo')},
 // правки друга йдуть другові, мій персонаж лишається яким був
 done(){const f=this.cur;if(!f)return;if(!f.n){let k=1;while(this.list.some(q=>q!==f&&q.n=='Друг '+k))k++;f.n='Друг '+k}f.l=cleanLook(G.my);this.save(f);G.my=this.own.my;G.name=this.own.name;this.cur=this.own=null;this.sel=f.id;this.photo0()},
 // показати когось на сцені, не чіпаючи мого персонажа
 view(l){job++;setup([{look:cleanLook(l),name:'',kind:'show'}],-1);G.bag.st='none'},
 photo0(){photo=null;$('pw').hidden=true;$('pm').textContent=''},
 play(f){G.my=cleanLook(f.l);G.name=f.n;store.set('my',packLook(G.my));store.set('name',G.name);menu()},
 del(f){this.list=this.list.filter(q=>q!==f);clearTimeout(f.tm);this.sel=null;this.view(G.my);this.keep();if(this.db)this.db.doc('friends/'+f.id).delete().catch(()=>this.gone(f));else this.gone(f);tab('friends')},
 gone(f){if(f.s)store.set('frx',[...store.get('frx',[]),f.id])},
 // вкладка редактора
 tab(){const r=row('Друзі');r.className='grid';const plus=(t,fn)=>{const b=document.createElement('button');b.className='tile add';b.textContent=t;b.onclick=fn;r.append(b)};
  plus('+ Новий друг',()=>this.add());for(const f of this.all()){const b=tile(f.n||'Без імені',cleanLook(f.l),'full',f.id==this.sel,()=>{this.sel=this.sel==f.id?null:f.id;this.view(this.sel?f.l:G.my);const s=$('cb').scrollTop;tab('friends');$('cb').scrollTop=s});r.append(b);
   if(f.id==this.sel){const w=document.createElement('div');w.className='fact';const act=(t,fn)=>{const x=document.createElement('button');x.textContent=t;x.onclick=fn;w.append(x);return x};act('Грати',()=>this.play(f)).style.background='var(--gold)';if(!f.fix){act('Змінити',()=>this.edit(f));const d=act('Видалити',()=>{if(d.dataset.y)this.del(f);else{d.dataset.y=1;d.textContent='Точно видалити?'}})}r.append(w)}}
  plus('+ Мій теперішній персонаж',()=>this.add(G.my));
  const p=document.createElement('p');p.id='fnote';p.setAttribute('role','status');p.textContent=this.note||(this.all().length?'Друзі самі виходять грати з тобою в колі.':'Додай друга з фото або збери вручну й підпиши. Потім друзі самі виходитимуть грати з тобою в колі.');$('co').append(p)}};
// хто грає поруч: спершу друзі, тоді решта
let frMix=null;
function crew(n){const A=FR.all().filter(f=>f.n&&f.n!=G.name);if(!frMix)frMix=Math.random();const k=A.length?Math.floor(frMix*A.length):0,o=[...A.slice(k),...A.slice(0,k)].map(f=>({look:f.l,name:f.n}));for(const i of[2,3,4,5,0,1])o.push({look:i,name:LOOKS[i].n});return o.slice(0,n).map(q=>({...q,kind:'bot'}))}
const saveMy=()=>{const f=FR.cur;if(f){f.l=cleanLook(G.my);FR.save(f)}else store.set('my',packLook(G.my))};
