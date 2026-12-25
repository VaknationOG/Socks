// ===== Характеристики персонажів =====
// Основа рахується з імені, статури та взуття й нічого не зберігає; свою прокачку гравець додає рівнями (level.js),
// тож в одного персонажа вони однакові на всіх екранах. У кожного разом 30 очок з 50
const ST={sel:null,N:['Швидкість','Сила','Стрибок','Техніка','Баланс'],SUM:30,
 B:{slim:[2,-2,1,0,0],mid:[0,0,0,1,0],fit:[1,1,1,0,-1],big:[-1,2,0,0,1],curvy:[-1,0,0,1,2],heavy:[-2,3,-2,0,2]},
 S:{sneak:[0,0,0,1,0],high:[0,0,1,0,1],run:[2,0,0,0,0],skate:[0,0,0,1,1],slip:[1,0,0,1,0],slide:[-1,0,0,1,0],croc:[-1,0,0,2,0],flip:[-1,0,-1,1,0],boot:[-1,2,0,0,1],chunk:[-1,1,0,0,1],bball:[0,0,2,0,0],bare:[1,-1,0,1,0],heel:[-1,0,0,2,0]},
 of(l,n){let h=2166136261;for(const c of String(n))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;const R=()=>{h=Math.imul(h^h>>>15,2246822519)>>>0;h=(h^h>>>13)>>>0;return h/4294967296},b=this.B[l.build]||[],s=this.S[l.shoe]||[];
  const v=this.N.map((_,i)=>clamp(6+(b[i]||0)+(s[i]||0)+Math.floor(R()*5)-2,2,10));
  for(let d;d=this.SUM-v.reduce((a,b)=>a+b,0);){const i=Math.floor(R()*5),k=v[i]+Math.sign(d);if(k>=2&&k<=10)v[i]=k}return v},
 box(l,n,seed){const d=document.createElement('div'),t=document.createElement('b');d.className='stt';t.textContent=n;d.append(t);
  this.of(l,seed||n).forEach((v,i)=>{const r=document.createElement('div'),a=document.createElement('span'),m=document.createElement('i'),o=document.createElement('span');a.textContent=this.N[i];m.style.setProperty('--v',v/15*100+'%');m.setAttribute('aria-hidden','true');o.textContent=v;r.append(a,m,o);d.append(r)});return d},
 // моя вкладка: рівень і прокачка; коли правлю друга, лише його основа й скіл
 tab(){const n=G.name||'Я',c=FR.cur;if(c)$('co').append(this.box(G.my,G.name||'Без імені',G.name||c.id));else LVL.tab(n);
  const sk=row('Скіл для ульти. Натисни, щоб вибрати й подивитися');sk.className='skl';SPC.grid(sk,c?G.name||'Без імені':n,()=>SPC.show(c?G.name||'Без імені':n));if(!c)$('co').append(LVL.info)}};
