// ===== Характеристики персонажів =====
// Поки лише показ: на гру не впливають. Нічого не зберігають: рахуються з імені, статури та взуття,
// тож в одного персонажа вони однакові на всіх екранах. У кожного разом 30 очок з 50
const ST={sel:null,N:['Швидкість','Сила','Стрибок','Техніка','Баланс'],SUM:30,
 B:{slim:[2,-2,1,0,0],mid:[0,0,0,1,0],fit:[1,1,1,0,-1],big:[-1,2,0,0,1],curvy:[-1,0,0,1,2],heavy:[-2,3,-2,0,2]},
 S:{sneak:[0,0,0,1,0],high:[0,0,1,0,1],run:[2,0,0,0,0],skate:[0,0,0,1,1],slip:[1,0,0,1,0],slide:[-1,0,0,1,0],croc:[-1,0,0,2,0],flip:[-1,0,-1,1,0],boot:[-1,2,0,0,1],chunk:[-1,1,0,0,1],bball:[0,0,2,0,0],bare:[1,-1,0,1,0],heel:[-1,0,0,2,0]},
 of(l,n){let h=2166136261;for(const c of String(n))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;const R=()=>{h=Math.imul(h^h>>>15,2246822519)>>>0;h=(h^h>>>13)>>>0;return h/4294967296},b=this.B[l.build]||[],s=this.S[l.shoe]||[];
  const v=this.N.map((_,i)=>clamp(6+(b[i]||0)+(s[i]||0)+Math.floor(R()*5)-2,2,10));
  for(let d;d=this.SUM-v.reduce((a,b)=>a+b,0);){const i=Math.floor(R()*5),k=v[i]+Math.sign(d);if(k>=2&&k<=10)v[i]=k}return v},
 box(l,n,seed){const d=document.createElement('div'),t=document.createElement('b');d.className='stt';t.textContent=n;d.append(t);
  this.of(l,seed||n).forEach((v,i)=>{const r=document.createElement('div'),a=document.createElement('span'),m=document.createElement('i'),o=document.createElement('span');a.textContent=this.N[i];m.style.setProperty('--v',v*10+'%');m.setAttribute('aria-hidden','true');o.textContent=v;r.append(a,m,o);d.append(r)});return d},
 // усі персонажі: я, друзі, гравці з гри
 all(){const c=FR.cur,me=(l,n)=>({id:'me',n:n||'Я',l});return[['Я',[c?me(FR.own.my,FR.own.name):me(G.my,G.name)]],
  ['Друзі',FR.all().map(f=>({id:'f'+f.id,n:f===c?G.name||'Без імені':f.n||'Без імені',seed:(f===c?G.name:f.n)||f.id,l:f===c?G.my:cleanLook(f.l)}))],
  ['Гравці з гри',[...LOOKS,...PRE.slice(1)].map((l,i)=>({id:'g'+i,n:l.n||PREN[i-LOOKS.length],l:cleanLook(i<LOOKS.length?l:{...DEF,...l}),p:['ready',i]}))]]},
 tab(){const A=this.all(),L=A.flatMap(a=>a[1]);if(!this.sel)this.sel=FR.cur?'f'+FR.cur.id:'me';const q=L.find(e=>e.id==this.sel)||L[0],w=this.box(q.l,q.n,q.seed);w.classList.add('top');const sb=document.createElement('button');sb.className='spb';sb.textContent='▶ Спешл: '+SPC.M[SPC.key(q.n)].n;sb.onclick=()=>SPC.show(q.n);w.append(sb);$('co').append(w);
  for(const[t,list]of A){if(!list.length)continue;const r=row(t);r.className='grid';for(const e of list)r.append(tile(e.n,e.l,'full',e===q,()=>{this.sel=e.id;FR.view(e.l);const s=$('cb').scrollTop;tab('stats');$('cb').scrollTop=s},e.p))}
  const p=document.createElement('p');p.className='sn';p.textContent='Залежать від імені, статури та взуття. Поки що лише для перегляду: на гру не впливають.';$('co').append(p)}};
