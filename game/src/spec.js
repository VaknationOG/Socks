// ===== Спешл рухи: у кожного героя свій =====
// Мітер ульти набивають трюки: чим крутіший, тим більше. Повний мітер, і кнопка бʼє спешлом.
// Сокс уже в тебе (на нозі, на голові, у руці) або ще летить: спрацює однаково. Після ульти сокс летить випадковому гравцеві.
// Набивай далі повного: 2 чи 3 заряди = комбо-ульта, кілька рухів поспіль, а сокс горить. Ульта у відповідь на ульту теж комбо.
// Скіл можна вибрати; доки не вибрав, його підказує імʼя (SPC.key).
const SPC={UL:100,LV:[100,170,240],pre:'',uc:0,on:0,
 // hit: мить удару, rec: коли вже стоїш і можеш бити далі, end: кінець, K: точка удару відносно тіла (рахує init), low: на якій висоті дістає сокс
 // J: [відрив, приземлення, висота таза на відриві й на приземленні]: політ рахується за тяжінням, а не малюється ключами
 // pit нахил тіла вперед, tw скрут плечей, sp згин спини, ln нахил убік; нога 1 права, 2 ліва: a вперед, o вбік, k коліно, f носок; руки r, l: [мах, убік, лікоть]
 M:{
  capo:{n:'Капоейра',hit:.62,end:1.32,rec:1.05,K:[0,1.3,.64],low:.95,c:'#ff5a3c',s:[1]},
  slam:{n:'Кліпер у стрибку',hit:.56,end:1.36,rec:1,K:[0,1,0],low:1,c:'#ffd23c',s:[1],boom:1,J:[.22,.88,.9,.7],
   k:[[0,{}],[.17,{pit:.5,yaw:-.75,tw:-.45,sp:.25,a1:1.3,k1:1.65,a2:1.2,k2:1.6,r:[1,.4,.4],l:[.7,.6,.5]}],[.27,{pit:-.05,yaw:.5,tw:.55,a1:-.15,k1:.1,f1:.4,a2:.5,k2:.9,r:[-2.3,.4,.4],l:[-1.7,.5,.5]}],[.4,{yaw:3.5,tw:.5,a1:.5,k1:1.2,a2:1,k2:1.6,r:[-.9,.2,1.8],l:[-.9,.2,1.8]}],
    [.56,{pit:.22,yaw:6.28,tw:-.55,ln:-.2,sp:-.15,a1:-.7,o1:-.45,k1:1.45,f1:-.4,a2:1.05,o2:.15,k2:1.75,r:[.35,1.5,.25],l:[-1.5,.7,.35]}],[.72,{pit:.1,yaw:6.75,tw:.15,a1:.1,k1:.55,a2:.55,k2:.7,r:[-.5,1.5,.3],l:[-.6,1.3,.4]}],[.87,{pit:.12,yaw:6.45,a1:.4,k1:.45,a2:.4,k2:.45,f1:-.3,f2:-.3,r:[-.7,1.1,.4],l:[-.7,1.1,.4]}],
    [.99,{pit:.6,yaw:6.3,sp:.35,a1:1.4,k1:1.75,a2:1.3,k2:1.65,r:[-.2,.7,.5],l:[-.9,.45,.5]}],[1.16,{pit:.15,yaw:6.283,a1:.4,k1:.55,a2:.4,k2:.55,r:[-.3,.3,.5],l:[-.3,.3,.5]}],[1.36,{yaw:6.283}]]},
  back:{n:'Через себе',hit:.58,end:1.5,rec:1.1,K:[0,1,0],low:1.25,c:'#8a5cff',s:[1],J:[.28,.98,.84,.52],
   k:[[0,{}],[.2,{yaw:2.7,pit:.42,sp:.25,tw:-.2,a1:1.15,k1:1.55,a2:1.15,k2:1.55,r:[1.1,.35,.3],l:[1.1,.35,.3]}],[.32,{yaw:3.14,pit:-.35,sp:-.3,a1:-.25,k1:.6,a2:.9,k2:1.1,r:[-2.5,.4,.2],l:[-2.5,.4,.2]}],[.45,{yaw:3.14,pit:-1.05,sp:-.15,a1:.3,k1:1.35,a2:1.6,k2:.6,r:[-1.9,1.1,.2],l:[-1.9,1.1,.2]}],
    [.58,{yaw:3.14,pit:-1.75,sp:.3,a1:1.65,k1:.02,f1:.1,a2:.35,k2:1.2,r:[-.6,1.45,.2],l:[-.6,1.45,.2]}],[.76,{yaw:3.14,pit:-3.6,sp:.5,a1:1.7,k1:1.9,a2:1.6,k2:1.9,r:[-1,.35,1.2],l:[-1,.35,1.2]}],[.96,{yaw:3.2,pit:-5.75,sp:.3,a1:1.0,k1:.9,a2:.95,k2:.9,f1:-.3,f2:-.3,r:[-1.2,.7,.3],l:[-1.2,.7,.3]}],
    [1.08,{yaw:3.5,pit:-5.7,sp:.35,a1:1.45,k1:1.75,a2:1.4,k2:1.75,r:[-.6,.7,.4],l:[-.6,.7,.4]}],[1.28,{yaw:5.4,pit:-6.1,a1:.45,k1:.6,a2:.45,k2:.6,r:[-.2,.4,.5],l:[-.2,.4,.5]}],[1.5,{yaw:6.283,pit:-6.283}]]},
  long:{n:'Довга нога',hit:.24,end:.85,rec:.6,K:[.1,.3,1.6],low:.1,c:'#3ce0ff',s:[1],auto:1},
  fkick:{n:'Сальто-удар',hit:.52,end:1.32,rec:1,K:[0,1,0],low:1.25,c:'#ff8ad0',s:[1],J:[.28,.94,.86,.54],
   k:[[0,{}],[.18,{pit:.5,sp:.3,a1:1.25,k1:1.6,a2:1.25,k2:1.6,r:[1.2,.3,.2],l:[1.2,.3,.2]}],[.31,{pit:-.2,sp:-.3,a1:-.35,k1:.5,f1:.4,a2:-.1,k2:.15,f2:.4,r:[-2.8,.25,.1],l:[-2.8,.25,.1]}],[.41,{pit:-.65,sp:-.1,a1:.2,k1:1.2,a2:.35,k2:.8,r:[-2.2,.7,.1],l:[-2.2,.7,.1]}],[.52,{pit:-1.3,sp:.3,a1:1.6,k1:.02,f1:.2,a2:.2,k2:.8,r:[-.3,1.2,.2],l:[-.3,1.2,.2]}],
    [.7,{pit:-3.5,sp:.5,a1:1.8,k1:2,a2:1.7,k2:2,r:[-1,.3,1.2],l:[-1,.3,1.2]}],[.92,{pit:-5.8,sp:.25,a1:.95,k1:.8,a2:.9,k2:.8,f1:-.3,f2:-.3,r:[-1.3,.6,.3],l:[-1.3,.6,.3]}],[1.03,{pit:-5.65,sp:.35,a1:1.5,k1:1.75,a2:1.45,k2:1.75,r:[-.7,.6,.4],l:[-.7,.6,.4]}],[1.18,{pit:-6.1,a1:.4,k1:.55,a2:.4,k2:.55,r:[-.3,.3,.4],l:[-.3,.3,.4]}],[1.32,{pit:-6.283}]]},
  torn:{n:'Торнадо',hit:.66,end:1.38,rec:1.05,K:[0,1,0],low:1,c:'#39e07a',s:[1],J:[.36,.9,.9,.76],
   k:[[0,{}],[.16,{yaw:-1.1,pit:.3,tw:-.6,a1:.95,k1:1.3,a2:.8,k2:1.2,r:[.5,1,.5],l:[-1.2,.5,.8]}],[.36,{yaw:2.2,pit:.05,tw:.7,a1:-.25,k1:.15,f1:.4,a2:1.45,k2:1.5,r:[-1.9,.8,.5],l:[.2,1.2,.4]}],[.5,{yaw:4.7,pit:-.1,tw:.35,a1:.4,o1:.2,k1:1.5,a2:.9,k2:1.6,r:[-.9,.3,1.8],l:[-.9,.3,1.8]}],
    [.66,{yaw:6.1,pit:-.45,tw:-.4,sp:.25,ln:.15,a1:1.85,o1:-.05,k1:.02,f1:-.1,a2:-.15,k2:.75,r:[.7,.8,.3],l:[-1.4,.7,.6]}],[.8,{yaw:7.1,pit:-.1,tw:.1,a1:1.0,k1:.7,a2:.1,k2:.3,f2:-.3,r:[-.3,1.1,.4],l:[-.6,.9,.5]}],[.92,{yaw:7.1,pit:.2,a1:.55,k1:.5,a2:.6,k2:.9,r:[-.5,.9,.4],l:[-.5,.8,.5]}],[1.02,{yaw:6.7,pit:.5,sp:.3,a1:1.25,k1:1.55,a2:1.3,k2:1.65,r:[-.1,.6,.5],l:[-.8,.4,.6]}],[1.38,{yaw:6.283}]]},
  scor:{n:'Скорпіон',hit:.6,end:1.3,rec:.95,K:[0,1,0],low:1.3,c:'#ff3c3c',s:[1],
   k:[[0,{}],[.18,{pit:.25,tw:.4,a1:1.2,k1:1.6,a2:.6,k2:.8,r:[.6,.6,.5],l:[-1.1,.4,.7],pl:1}],[.38,{pit:.55,sp:.1,tw:.1,a1:.1,k1:1,a2:.85,k2:.7,r:[-.8,1.2,.3],l:[-1.2,.9,.4],pl:1}],[.6,{pit:1.38,sp:-.5,a1:-1.3,k1:1.05,f1:.1,a2:1.42,k2:.12,r:[.35,1.65,.05],l:[-.2,1.75,.05],pl:1}],[.72,{pit:1.32,sp:-.45,a1:-1.2,k1:.85,a2:1.4,k2:.2,r:[.25,1.6,.1],l:[-.3,1.65,.1],pl:1}],[.95,{pit:.5,tw:-.15,a1:.3,k1:1.0,a2:.8,k2:.75,r:[-.5,1,.4],l:[-.7,.8,.5],pl:1}],[1.3,{}]]},
  hand:{n:'Стійка на руках',hit:.72,end:1.6,rec:1.25,f:0,K:[0,1,0],low:1.4,c:'#ffa53c',s:[1,-1],
   k:[[0,{}],[.16,{pit:.35,a1:1.0,k1:.8,a2:.3,k2:.4,r:[-2.6,.15,.15],l:[-2.6,.15,.15]}],[.36,{pit:1.75,a1:.3,k1:.15,a2:1.2,k2:.5,r:[-2.95,.16,.05],l:[-2.95,.16,.05],ph:1}],[.5,{pit:2.85,sp:.1,a1:-.15,k1:.1,a2:.85,k2:.3,r:[-3.05,.16,.05],l:[-3.05,.16,.05],ph:1}],[.62,{pit:3.1,sp:.25,a1:1.3,k1:2,a2:1.3,k2:2,r:[-3.1,.2,.35],l:[-3.1,.2,.35],ph:1}],[.72,{pit:3.14,sp:-.1,a1:.02,k1:.02,a2:.02,k2:.02,f1:-.5,f2:-.5,r:[-3.12,.15,0],l:[-3.12,.15,0],ph:1}],
    [.9,{pit:3.2,a1:.35,o1:.75,k1:.1,a2:-.35,o2:.75,k2:.1,r:[-3.1,.16,.05],l:[-3.1,.16,.05],ph:1}],[1.08,{pit:2.2,a1:.3,k1:.3,a2:1.5,k2:.7,r:[-3,.16,.05],l:[-3,.16,.05],ph:1}],[1.26,{pit:.95,sp:.3,a1:.5,k1:.9,a2:1.6,k2:1.4,r:[-1.6,.2,.2],l:[-1.6,.2,.2]}],[1.6,{}]]},
  drag:{n:'Удар дракона',hit:.6,end:1.4,rec:1.05,K:[0,1,0],low:1,c:'#ff7a1a',s:[1],J:[.28,.94,.92,.72],
   k:[[0,{}],[.18,{pit:.45,yaw:.35,sp:.2,tw:-.4,a1:.9,k1:1.4,a2:1.25,k2:1.5,r:[.9,.4,.6],l:[-.8,.4,1]}],[.32,{pit:.05,yaw:.2,tw:.4,a1:1.7,k1:1.9,a2:-.3,k2:.1,f2:.5,r:[-1.6,.3,1.3],l:[.6,.5,1],hz:.1}],[.46,{pit:-.35,yaw:-.7,tw:.4,a1:1.9,k1:2.1,a2:.4,k2:1.6,r:[-1.2,.3,1.9],l:[-.6,.4,1.9],hz:.25}],[.6,{pit:-.6,yaw:-1.05,rol:-.35,tw:.75,ln:.2,a1:.95,o1:.95,k1:0,f1:-.4,a2:1.3,o2:.2,k2:2.1,r:[-.1,1.7,.1],l:[-1.0,.3,2],hz:.35}],[.74,{pit:-.45,yaw:-.95,rol:-.25,tw:.6,a1:.9,o1:.85,k1:.15,a2:1.1,o2:.2,k2:1.8,r:[-.2,1.6,.2],l:[-1,.4,1.8],hz:.35}],
    [.92,{pit:.1,yaw:-.4,a1:.6,k1:.5,a2:.4,k2:.5,f1:-.3,f2:-.2,r:[-.4,1,.4],l:[-.5,.8,.6],hz:.3}],[1.04,{pit:.55,yaw:-.3,sp:.3,a1:1.45,k1:1.7,a2:1.2,k2:1.6,r:[-.1,.7,.5],l:[-.9,.4,.8],hz:.26}],[1.22,{pit:.15,yaw:-.1,a1:.45,k1:.6,a2:.35,k2:.55,r:[-.2,.4,.6],l:[-.4,.3,.6],hz:.1}],[1.4,{}]]},
  axe:{n:'Сокира',hit:.74,end:1.5,rec:1.15,K:[0,1,0],low:1,c:'#ffe14a',s:[1],boom:1,J:[.26,1.0,.9,.62],
   k:[[0,{}],[.18,{pit:.35,sp:.3,a1:1.3,k1:1.7,a2:1.3,k2:1.7,r:[1.1,.4,.2],l:[1.1,.4,.2]}],[.29,{pit:.2,sp:-.15,a1:-.1,k1:.1,f1:.4,a2:-.1,k2:.1,f2:.4,r:[-2.9,.2,.1],l:[-2.9,.2,.1]}],[.44,{pit:2.1,sp:.6,a1:1.7,k1:2,a2:1.7,k2:2,r:[-1.2,.3,1.3],l:[-1.2,.3,1.3]}],[.6,{pit:4.6,sp:.4,a1:1.5,k1:.7,a2:1.2,k2:1.8,r:[-1.1,.6,.8],l:[-1.1,.6,.8]}],[.74,{pit:5.75,sp:.35,a1:1.25,k1:.03,f1:-.5,a2:.25,k2:1.3,r:[.5,1.1,.2],l:[.5,1.1,.2]}],[.86,{pit:6.1,sp:.3,a1:.7,k1:.15,a2:.2,k2:.7,r:[.3,1.2,.3],l:[.3,1.2,.3]}],
    [.99,{pit:6.45,a1:.7,k1:.7,a2:.45,k2:.7,f1:-.3,r:[-.3,1.1,.3],l:[-.3,1.1,.3]}],[1.1,{pit:6.95,sp:.4,a1:1.75,k1:1.9,a2:1.0,k2:1.8,r:[-1.2,.25,.1],l:[.6,1.1,.2]}],[1.28,{pit:6.6,sp:.1,a1:.8,k1:1,a2:.6,k2:.9,r:[-.6,.4,.4],l:[0,.6,.4]}],[1.5,{pit:6.283}]]},
  split:{n:'Шпагат',hit:.56,end:1.34,rec:1,K:[0,1,0],low:1,c:'#ff5ad8',s:[1,-1],J:[.22,.9,.92,.72],
   k:[[0,{}],[.16,{pit:.45,sp:.25,a1:1.25,k1:1.65,a2:1.25,k2:1.65,r:[1,.5,.2],l:[1,.5,.2]}],[.26,{pit:-.05,yaw:.2,sp:-.15,a1:-.1,k1:.05,f1:.4,a2:-.1,k2:.05,f2:.4,r:[-2.9,.2,.1],l:[-2.9,.2,.1]}],[.4,{yaw:4,a1:.9,o1:.3,k1:1.6,a2:.9,o2:.3,k2:1.6,r:[-1.4,.2,1.6],l:[-1.4,.2,1.6]}],[.56,{yaw:6.283,pit:.12,sp:.35,a1:.75,o1:1.38,k1:0,f1:.3,a2:.75,o2:1.38,k2:0,f2:.3,r:[-.75,1.2,.05],l:[-.75,1.2,.05]}],[.7,{yaw:6.283,pit:.08,sp:.2,a1:.55,o1:1,k1:.1,a2:.55,o2:1,k2:.1,r:[-.6,1.5,.1],l:[-.6,1.5,.1]}],
    [.88,{yaw:6.283,pit:.1,a1:.35,o1:.12,k1:.4,a2:.35,o2:.12,k2:.4,f1:-.3,f2:-.3,r:[-.6,1.2,.3],l:[-.6,1.2,.3]}],[.99,{yaw:6.283,pit:.55,sp:.3,a1:1.4,k1:1.75,a2:1.4,k2:1.75,r:[-.5,.6,.4],l:[-.5,.6,.4]}],[1.16,{yaw:6.283,pit:.1,a1:.35,k1:.5,a2:.35,k2:.5,r:[-2.4,.7,.2],l:[-2.4,.7,.2]}],[1.34,{yaw:6.283}]]},
  wheel:{n:'Колесо',hit:.62,end:1.4,rec:1.1,f:-1,K:[0,1,0],low:1.2,c:'#3cc8ff',s:[1,-1],
   k:[[0,{}],[.18,{rol:.25,ln:.15,a1:.2,o1:.6,k1:.5,a2:.3,o2:.1,k2:.5,r:[-.2,2.6,.1],l:[-.2,2.6,.1]}],[.38,{rol:-1.25,ln:-.1,a1:.35,o1:.35,k1:.5,a2:0,o2:.95,k2:.05,r:[0,2.95,.05],l:[0,2.95,.05],ph:.6}],[.62,{rol:-2.85,o1:1.0,k1:0,a1:.05,o2:.95,k2:0,a2:0,r:[0,3.0,0],l:[0,3.0,0],ph:1}],[.84,{rol:-4.5,o1:1.1,k1:0,a1:0,o2:.55,k2:.35,a2:.2,r:[0,2.9,.05],l:[0,2.9,.05],ph:.6}],[1.04,{rol:-5.95,o1:.55,k1:.4,a1:.25,o2:.3,k2:.6,a2:.35,r:[-.2,2.2,.1],l:[-.2,2.2,.1]}],[1.16,{rol:-6.35,pit:.2,a1:.6,o1:.2,k1:.85,a2:.6,o2:.2,k2:.85,r:[-.4,1.4,.2],l:[-.4,1.4,.2]}],[1.4,{rol:-6.283}]]},
  top:{n:'Дзиґа',hit:.86,end:1.75,rec:1.4,K:[0,1,0],low:1.1,c:'#b06cff',s:[1,-1],
   k:[[0,{}],[.18,{pit:.6,sp:.3,a1:1.3,k1:1.5,a2:.7,k2:1.1,r:[-1.6,.35,.4],l:[-1.6,.35,.4]}],[.38,{pit:2.0,yaw:.5,sp:.2,a1:.9,k1:1.4,a2:.4,k2:.8,r:[-2.3,.5,1.2],l:[-2.3,.5,1.2],ph:.5}],[.54,{pit:3.05,yaw:2.6,a1:.9,o1:.5,k1:1.6,a2:.9,o2:.5,k2:1.6,r:[-2.1,.75,1.5],l:[-2.1,.75,1.5]}],[.7,{pit:3.14,yaw:7.2,a1:.2,o1:1.0,k1:.2,a2:-.2,o2:1.0,k2:.2,r:[-2.1,.8,1.5],l:[-2.1,.8,1.5]}],[.86,{pit:3.14,yaw:12.566,a1:.25,o1:.85,k1:0,a2:-.25,o2:.95,k2:0,r:[-2.1,.8,1.5],l:[-2.1,.8,1.5]}],[1.06,{pit:3.14,yaw:17.4,a1:-.1,o1:.9,k1:.3,a2:.1,o2:.9,k2:.3,r:[-2.1,.8,1.5],l:[-2.1,.8,1.5]}],
    [1.24,{pit:2.7,yaw:18.85,a1:1.5,o1:.2,k1:1.8,a2:1.3,o2:.2,k2:1.7,r:[-2.3,.5,1.2],l:[-2.3,.5,1.2]}],[1.42,{pit:1.1,yaw:18.85,sp:.35,a1:1.7,k1:1.7,a2:1.5,k2:1.7,r:[-1.6,.35,.3],l:[-1.6,.35,.3],ph:.4}],[1.75,{yaw:18.85}]]},
  sciss:{n:'Ножиці',hit:.6,end:1.4,rec:1.08,K:[0,1,0],low:1.2,c:'#6cff9a',s:[1],J:[.26,.94,.86,.66],
   k:[[0,{}],[.17,{pit:.45,sp:.25,tw:.35,a1:1.0,k1:1.5,a2:1.2,k2:1.5,r:[1,.4,.4],l:[.4,.5,.6]}],[.3,{pit:-.15,sp:-.2,tw:-.3,a1:-.55,k1:.5,f1:.4,a2:1.2,k2:.9,r:[-1.8,.6,.3],l:[.4,.8,.3]}],[.44,{pit:-.75,sp:-.1,tw:-.2,a1:-.25,k1:1.35,a2:2.0,k2:.05,f2:.2,r:[-1.7,1,.2],l:[-.2,1.2,.2]}],[.6,{pit:-1.0,sp:.25,tw:.35,a1:2.0,k1:.02,f1:.1,a2:.1,k2:.45,r:[.2,1.3,.2],l:[-1.5,1.0,.2]}],[.76,{pit:-.6,sp:.2,a1:1.2,k1:.5,a2:.5,k2:.6,r:[-.2,1.4,.2],l:[-.8,1.3,.2]}],[.92,{pit:0,a1:.55,k1:.55,a2:.4,k2:.5,f1:-.3,f2:-.3,r:[-.5,1.1,.3],l:[-.6,1.1,.3]}],
    [1.04,{pit:.5,sp:.35,a1:1.35,k1:1.7,a2:1.3,k2:1.7,r:[-.2,.7,.5],l:[-.8,.5,.5]}],[1.2,{pit:.1,a1:.4,k1:.55,a2:.35,k2:.5,r:[-.3,.3,.5],l:[-.3,.3,.5]}],[1.4,{}]]}},
 // початки імен тут лише як хеші: код відкритий, імен справжніх людей у ньому бути не повинно
 WHO:{capo:[2925319563,547316977,2851685431,1036609538],slam:[1876783810,780813244],back:[88454393,1871546268,2116114348,3642544785],long:[3018752717,3893909155,793869970,1936002444,2106735336,3348054577,2421104640,2105352240],fkick:[1940975035,3346719904],torn:[924472780,2112968428],scor:[94442080]},
 // решта ділить десять рухів
 nm:n=>String(n||'Я').trim().toLowerCase(),
 sel(n){const v=store.get('skl',{})[this.nm(n)];return typeof v=='string'&&Object.hasOwn(this.M,v)?v:''},
 set(n,k){const o={...store.get('skl',{})};o[this.nm(n)]=k;store.set('skl',o)},
 key(n){return this.sel(n)||this.def(n)},
 def(n){n=this.nm(n);if(n=='друг 1')return'scor';let q=2166136261;for(let i=0;i<Math.min(6,n.length);i++){q=Math.imul(q^n.charCodeAt(i),16777619)>>>0;for(const k in this.WHO)if(this.WHO[k].includes(q))return k}let h=5;for(const c of n)h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return['hand','scor','torn','fkick','drag','axe','split','wheel','top','sciss'][(h>>>9)%10]},
 of(P){const k=this.key(P.kind=='me'?G.name||P.name:P.name);return{...this.M[k],k}},
 busy:P=>!!(P.em&&P.em.E.pose),
 lock(P){const e=P.em;if(P.cp&&P.cp.go&&P.cp.n>1)return true;return!!(e&&e.E.pose&&e.t<this.M[e.k].hit+.25)},
 um:P=>P.kind=='me'?G.um||0:P.um||0,
 fill(P,v){v=clamp(v,0,P.kind=='me'?this.LV[2]:this.UL);if(P.kind=='me')G.um=v;else P.um=v},
 lv(P){const u=this.um(P);return this.LV.filter(x=>u>=x).length},
 ready(P){return this.um(P)>=this.UL},
 // крутіший трюк дає більше; повтор того самого вдвічі менше, спешл сам себе не заряджає
 gain(P,su,kind,J){if(su[1]=='_'){if(++this.uc>1){this.lit(1);if(!mine(P.i)||!P.cp0)pop('Комбо-ульта ×'+this.uc+'!','big')}}else{this.uc=0;this.lit(0)}
  if(su[1]=='_'||!['solo','circle','online','pass'].includes(G.mode)||G.ps.length>1&&P.row>8)return;const id=su+kind+J.k;let v=(kind=='atw'?MOVES.atw.p:su=='head'&&kind=='stall'?MOVES.cap.p:MOVES[su].p*(kind=='stall'?1.5:1))*.48*J.m;if(P.gl==id)v/=2;if(P.kind=='me')v*=LVL.k(1);P.gl=id;const was=this.lv(P);this.fill(P,this.um(P)+v);if(P.kind=='me'){const l=this.lv(P);if(l>was){pop(l>1?'Комбо-ульта ×'+l+' готова':'Ульта готова: '+this.of(P).n,'hot');buzz(25);if(AU.c){const t=AU.c.currentTime;[0,7,12].forEach((s,i)=>AU.tone(t+i*.07,520*2**(s/12),.25,.12,'triangle'))}}this.btn()}},
 coming:P=>G.bag.st=='air'&&G.bag.to==P.i&&!G.bag.wild,
 plan(P,m){const b=G.bag,pk=b.p.y+(b.v.y>0?b.v.y*b.v.y/(2*GRAV):0),h=Math.min(m.K[1],pk-.03),T=timeTo(b.p,b.v,h);return h<m.low||T<.3?null:{h,T}},
 kp:(m,h)=>V(m.K[0],h,m.K[2]),
 // куди стати, щоб удар дістав сокс
 spot(P,m,T){const b=G.bag,l=P.loc(V(b.p.x+b.v.x*T,0,b.p.z+b.v.z*T),P.seat);l.x-=m.K[0];l.z-=m.K[2];return l},
 at(P){const c=P.cp;if(!c||!c.h||c.m.auto||P.hd||!this.coming(P))return null;return this.spot(P,c.m,c.go?Math.max(0,c.t0-G.now):timeTo(G.bag.p,G.bag.v,c.h))},
 start(P,k,T,h){const m=this.M[k];if(P.turn&&P.kind=='me')turn();for(const s of[1,-1]){const f=P.feet[s];f.on=f.low=false;f.orb=null;f.swing=0}EMO.start(P,k);const e=P.em;if(!e||e.k!=k)return;e.ct=G.now;e.T=T||m.hit;e.h=h||m.K[1];
  if(AU.c&&G.mode!='menu'){const t=AU.c.currentTime+Math.max(0,e.T-.2),g=P.kind=='bot'?.1:.24;AU.noise(t,.32,g,700);AU.tone(t,140,.24,g*.7,'sawtooth',420)}
  if(P.kind=='me')EMO.send(k);else if(net()&&P.kind=='bot')ON.room.presence({eb:[P.peer,k,'',++EMO.n]}).catch(()=>{})},
 // кнопка: мітер повний = ульта, неповний = вибір скіла; довге натискання завжди відкриває вибір
 press(){const P=G.ps[G.me],b=G.bag;if(!P||G.pause||this.busy(P))return;this.open(0);if(P.cp){if(!P.cp.go)P.cp=null;this.btn();return}if(!this.ready(P)){this.open(1);return}
  const m=this.of(P);const n=this.lv(P);P.cp={m,k:m.k,n,i:1,q:Object.keys(this.M).filter(k=>k!=m.k&&k!='long').sort(()=>Math.random()-.5).slice(0,n-1)};buzz(15);if(b.by==P.i&&(b.st=='stall'||b.st=='held')&&!P.air)this.combo(P);else if(!this.coming(P))pop(m.n+': чекаю на сокс','low');this.btn()},
 btn(){const e=$('spc');if(!e)return;const P=G.ps[G.me],on=!!P&&['solo','circle','online','pass'].includes(G.mode);if(e.hidden==on){e.hidden=!on;if(!on)this.open(0)}if(!on)return;const U=this.um(P),l=this.lv(P),u=l>2?100:Math.floor((U-(l?this.LV[l-1]:0))/(this.LV[l]-(l?this.LV[l-1]:0))*100),k=l+'/'+u+'|'+!!P.cp+this.key(G.name||P.name);if(k==this.bk)return;this.bk=k;e.style.setProperty('--u',u+'%');e.classList.toggle('full',l>0);l>1?e.dataset.n='×'+l:delete e.dataset.n;e.setAttribute('aria-pressed',!!P.cp);e.setAttribute('aria-label',(l>1?'Комбо-ульта ×'+l+': ':l?'Ульта готова: ':'Ульта '+u+'%: ')+this.of(P).n)},
 // вибір скіла: та сама сітка в грі й у «Характеристиках»
 grid(w,n,f){w.textContent='';const cur=this.key(n);for(const k in this.M){const b=document.createElement('button');b.textContent=this.M[k].n;b.dataset.k=k;b.style.setProperty('--c',this.M[k].c);b.setAttribute('aria-pressed',k==cur);const go=()=>{this.set(n,k);[...w.children].forEach(x=>x.setAttribute('aria-pressed',x==b));f(k)};if(f.tap)EMO.tap(b,go);else b.onclick=go;w.append(b)}},
 open(v){const w=$('skp');clearTimeout(this.ot);if(!v){w.hidden=true;return}EMO.open(0);const P=G.ps[G.me],n=G.name||P.name,f=k=>{this.open(0);const c=P.cp;if(c&&!c.go){c.k=k;c.m=this.of(P)}pop('Скіл: '+this.M[k].n,'low');this.btn()};f.tap=1;this.grid(w,n,f);w.hidden=false;this.ot=setTimeout(()=>this.open(0),7000)},
 go(P,T,h){const c=P.cp,b=G.bag;c.go=1;c.h=h;c.sq=b.v.x+b.v.z;c.t0=G.now+T;G.ff=G.late=null;if(c.n>1&&c.i==1)this.lit(1)},
 // сокс уже в тебе: підкидаємо його самі рівно туди, де його зустріне удар
 combo(P){const c=P.cp,m=c.m,b=G.bag,held=b.st=='held',p=held?P.hand():b.p.clone(),T=m.auto?.6:m.hit,h=m.K[1],t=m.auto?P.wor(V(.35,.5,1.7)):P.wor(this.kp(m,h)),v=t.sub(p).divideScalar(T);v.y+=GRAV*T/2;c.cb=held?0:1;if(held){P.thr=.35;LEARN.ev('serve')}hint('');for(const s of[1,-1])P.feet[s].on=false;
  fly(p,v,P.i,P.i);b.s0=0;b.lt=G.now;this.go(P,T,h);AU.kick(.3,'toe');if(m.auto)P.lg={t0:G.now+T,st:G.now+T-.24};else this.start(P,c.k,T,h);emitBag()},
 // кому полетить сокс після ульти: випадковому гравцеві, а в «Точних пасах» тому, кого названо
 rnd(i){if(G.mode=='pass'&&i==G.me&&G.ps[G.tg]&&G.tg!=i)return G.tg;const L=G.ps.map((_,j)=>j).filter(j=>j!=i);return L.length?L[Math.random()*L.length|0]:-1},
 // крок гри для мене
 step(P){const c=P.cp,b=G.bag;if(!c)return;const m=c.m;if(c.st&&G.now>=c.st){c.st=0;if(this.coming(P))this.start(P,c.k,c.t0-G.now,c.h)}
  if(!c.go){if(P.air||P.hd||!this.coming(P)){c.h=0;return}const l=P.loc(b.p),d=Math.hypot(l.x,l.z),low=b.v.y<0&&b.p.y<.6&&b.t>.12;if(low&&d<.85){this.combo(P);c.cb=1;return}
   if(m.auto){if(d>=.85&&b.p.y<1.1&&b.v.y<0&&b.t>.2)this.reach(P,.2);return}const p=this.plan(P,m);if(!p){c.h=0;return}c.h=p.h;if(p.T>m.hit)return;c.cb=b.by==P.i?1:0;this.go(P,p.T,p.h);this.start(P,c.k,p.T,p.h);return}
  if(m.auto)return;
  if(!this.coming(P)||Math.abs(b.v.x+b.v.z-c.sq)>.01){P.cp=null;hint('');return}
  if(G.now<c.t0)return;P.cp=null;const k=P.wor(this.kp(m,c.h)),d=Math.hypot(k.x-b.p.x,k.z-b.p.z),R={easy:.55,mid:.42,hard:.34}[G.lvl]||.45;if(d>R){pop('Повз!','low');this.fill(P,this.UL/2);hint('');return}
  b.p.lerp(k,.7);this.mine(P,c.k,1-d/R,c)},
 mine(P,k,q,c={}){const m=this.M[k],b=G.bag,nx=c.q&&c.q.length&&c.q[0];this.pre=c.n>1?c.i+' з '+c.n+' · ':'';P.cp0=c.n>1;touch(P.i,'x_'+k,'kick',q);P.cp0=0;this.pre='';this.fill(P,0);this.boom(b.p,m);buzz(m.boom||c.n>1?60:30);hint('');this.hit=1;
  // комбо: сокс злітає рівно настільки, щоб встигнути стати й ударити наступним рухом
  if(nx){const w=this.M[nx],T=m.rec-m.hit+w.hit,p=b.p.clone(),v=P.wor(this.kp(w,w.K[1])).sub(p).divideScalar(T);v.y+=GRAV*T/2;fly(p,v,P.i,P.i);b.s0=0;b.lt=G.now;P.cp={...c,m:{...w,k:nx},k:nx,q:c.q.slice(1),i:c.i+1,go:1,h:w.K[1],sq:v.x+v.z,t0:G.now+T,st:G.now+m.rec-m.hit};pop('Комбо-ульта ×'+c.n,'big');emitBag();this.btn();return}
  this.give(P,m);this.btn()},
 give(P,m){const b=G.bag,j=this.rnd(P.i),p=b.p.clone();if(j>=0){passTo(P.i,j,p,m.boom?1.6:1,.01);if(P.kind=='me'){passed(j);if(G.mode!='pass')pop('Лови, '+G.ps[j].name+'!','low')}}else{const l=lead(P);selfPop(P.i,p,4.2,l.x,.34+l.z)}b.s0=0;b.lt=G.now;b.dd=b.wok=0;emitBag()},
 // «Довга нога» рятує сама: сокс майже на землі, а звичайною ногою вже не дістати
 auto(P){const b=G.bag;if(P.lg){const g=P.lg;if(g.st&&G.now>=g.st){g.st=0;if(this.coming(P))this.start(P,'long',Math.max(.07,g.t0-G.now),.5)}this.grab(P);return}if(b.st!='air'||b.to!=P.i||b.v.y>=0||b.p.y>.42||G.demo||!own(P.i)||!['solo','circle','online','pass'].includes(G.mode)||P.kind!='me'&&P.kind!='bot'||P.air||this.busy(P)||!this.M[this.of(P).k].auto||!this.ready(P))return;
  if(P.kind=='bot'&&P.scr&&!P.scr.miss&&G.now<P.scr.t0+.08)return;const T=timeTo(b.p,b.v,.13);if(T>.15)return;this.reach(P,T)},
 reach(P,T){const b=G.bag,l=P.loc(b.p);if(Math.hypot(l.x,l.z)>3.2)return;P.lg={t0:G.now+Math.max(.07,T)};if(P.kind=='me'){if(!P.cp)P.cp={m:this.of(P),k:'long',n:1,i:1,q:[]};this.go(P,Math.max(.07,T),.3)}this.start(P,'long',Math.max(.07,T),.3);},
 grab(P){const b=G.bag,g=P.lg;if(b.st!='air'||b.to!=P.i){P.lg=P.cp=null;if(P.kind=='me'){hint('')}return}if(G.now<g.t0)return;const c=P.cp||{};P.lg=P.cp=null;b.wild=0;b.why='';if(P.em&&P.em.k=='long')P.em.at3=b.p.clone();
  if(P.kind=='me'){this.mine(P,'long',.8,c);return}touch(P.i,'x_long','kick',.5);this.fill(P,0);this.boom(b.p,this.M.long);this.give(P,this.M.long)},
 // бот
 bot(P,ex){if(G.demo||ex&&ex.land||this.busy(P)||G.mode=='learn'||!this.ready(P)||Math.random()>(this.uc?1:.5))return false;const m=this.of(P);if(m.auto)return false;const p=this.plan(P,m);if(!p||p.T<.45)return false;const l=this.spot(P,m,p.T);if(Math.hypot(l.x-P.off.x,l.z-P.off.z)>.8)return false;
  P.want={x:l.x,z:l.z};P.after=null;P.scr={s:1,su:'x_'+m.k,m,kind:'kick',t0:G.now+p.T,h:p.h,w:this.kp(m,p.h),miss:false,hit:false,left:0};return true},
 botStep(P,S){const t=S.t0-G.now,b=G.bag;P.feet[1].on=P.feet[-1].on=false;P.after=null;if(t<=S.m.hit&&!S.go){S.go=1;this.start(P,S.m.k,Math.max(.3,t),S.h)}if(t>0||S.hit)return;S.hit=true;if(!this.coming(P))return;b.p.copy(P.wor(S.w));touch(P.i,S.su,'kick',.5);this.fill(P,0);this.boom(b.p,S.m);botAct(P,S);P.after=null},
 // ---------- ефекти ----------
 fx:[],RT:null,DT:null,ring(p,c,t,s,o={}){const T=this.RT||(this.RT=cvTex(128,128,x=>{const g=x.createRadialGradient(64,64,34,64,64,63);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.62,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));this.add(T,p,c,t,s,o)},
 dot(p,c,t,s,o={}){const T=this.DT||(this.DT=cvTex(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}));this.add(T,p,c,t,s,{in:1,...o})},
 add(map,p,c,t,s,o){if(this.fx.length>60)return;const col=C(c);let m;if(o.flat){m=new THREE.Mesh(this.PG||(this.PG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map,color:col,transparent:true,depthWrite:false}))}else m=new THREE.Sprite(new THREE.SpriteMaterial({map,color:col,transparent:true,depthWrite:false,depthTest:p.y>.7}));m.position.copy(p);m.scale.setScalar(.01);m.renderOrder=7;scene.add(m);this.fx.push({m,t:0,d:t,s,in:o.in,v:o.v})},
 boom(p,m){if(G.mode=='menu'&&!G.ps.length)return;this.dot(p,'#ffffff',.2,1);this.ring(p,m.c,.45,1.7);if(m.boom){this.ring(p,'#ffffff',.6,2.8);this.ring(V(p.x,.03,p.z),m.c,.6,4.2,{flat:1})}if(AU.c&&G.mode!='menu'){const t=AU.c.currentTime,g=m.boom?.7:.45;AU.tone(t,m.boom?120:170,.3,g,'sine',38);AU.noise(t,.1,g*.8,1500);AU.noise(t+.02,.28,g*.4,320,'lowpass')}},
 clear(){G.um=0;this.uc=0;this.on=0;this.bk='';for(const f of this.fx)this.kill(f);this.fx=[];for(const k in this.rb){const r=this.rb[k];scene.remove(r.m);r.m.geometry.dispose();r.m.material.dispose()}this.rb={};if(this.fl)this.fl.forEach(p=>p.m.visible=false);if(this.gl)this.gl.visible=false},
 kill(f){scene.remove(f.m);f.m.material.dispose()},
 snap(P){const b=P.rig.b,sn={};for(const n of['hips','spine','chest','neck','head','legU+','legU-','legL+','legL-','foot+','foot-','armU+','armU-','armL+','armL-'])sn[n]=b[n].quaternion.clone();return{sn,sp:b.hips.position.clone()}},
 // точку удару беремо з самої пози, тож нога завжди влучає в сокс
 meas(){const R=new Rig({...DEF}),P={rig:R,kind:'x'},e={};for(const k in this.M){const m=this.M[k];if(!m.k)continue;Object.assign(e,{k,t:m.hit,h:1});this.key3(P,e,m);R.g.updateMatrixWorld(true);const p=n=>R.b[n].getWorldPosition(V()),f=m.f??m.s[0],q=f?p(f>0?'foot+':'foot-'):p('foot+').lerp(p('foot-'),.5);m.K=[q.x,q.y+.05,q.z]}},
 // пил з-під ніг
 dust(P,g){if(G.nofx||G.mode=='menu')return;const o=P.pos;for(let i=0;i<7;i++){const a=i/7*6.28+Math.random()*.6,c=Math.cos(a),s=Math.sin(a);this.dot(V(o.x+c*.13,.07,o.z+s*.13),'#f6e7c4',.4+.2*Math.random(),.3*Math.min(1.5,g)+.08,{v:V(c*1.2*g,.3*g,s*1.2*g)})}},
 // стрічка за ногою
 rb:{},trace(P,s,c){const k=P.i+'/'+s,r=this.rb[k]||(this.rb[k]=this.ribbon()),n=s>0?'+':'-',f=P.rig.b['foot'+n].localToWorld(V(0,-.02,.09)),L=r.q[0];r.c=C(c);if(L&&L.t==G.now)return;r.q.unshift({t:G.now,a:f});if(r.q.length>28)r.q.pop()},
 ribbon(){const g=new THREE.BufferGeometry(),I=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(28*6),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(28*8),4));for(let i=0;i<27;i++)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(I);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.renderOrder=6;scene.add(m);return{m,q:[],c:null}},
 // вогонь на соксі
 net(v){this.uc=v%10;this.lit(v>=10?1:0)},
 lit(v){if(v==this.on)return;this.on=v;const b=G.bag;if(v){if(AU.c&&G.mode!='menu'){const t=AU.c.currentTime;AU.noise(t,.5,.35,420,'lowpass');AU.noise(t+.05,.4,.16,1400)}}else if(b.st!='none')for(let i=0;i<4;i++)this.dot(b.p.clone().add(V((Math.random()-.5)*.1,.05,(Math.random()-.5)*.1)),'#8d8680',.6,.3,{v:V((Math.random()-.5)*.3,.5,0)})},
 flame(dt){const b=G.bag;if((b.st=='held'||b.st=='dead')&&b.t>.05){this.uc=0;this.lit(0)}const L=this.fl;if(!this.on&&!(L&&L.some(p=>p.m.visible)))return this.gl&&(this.gl.visible=false);
  if(!L){this.dot(V(0,-9,0),'#fff',.01,.01);const mk=a=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:this.DT,transparent:true,depthWrite:false,blending:a?THREE.AdditiveBlending:THREE.NormalBlending}));m.visible=false;m.renderOrder=7;scene.add(m);return m};this.gl=mk(1);this.fl=[...Array(40)].map((_,i)=>({m:mk(i%6==0),a:0,v:V()}));this.fc=['#ffe27a','#ff9a12','#f2430c','#a01a08'].map(c=>C(c))}
  const P=bagM.position;this.gl.visible=!!this.on;this.gl.position.copy(P);this.gl.scale.setScalar(.4+.07*Math.random());this.gl.material.color.copy(this.fc[2]);this.gl.material.opacity=.7;
  if(this.on){this.fa=(this.fa||0)+Math.min(dt,.05)*85;const o=this.fp||P.clone();while(this.fa>=1){this.fa--;const p=this.fl[this.fi=((this.fi||0)+1)%40];p.a=0;p.l=.26+Math.random()*.24;p.z=.2+Math.random()*.12;p.m.visible=true;p.m.position.lerpVectors(o,P,Math.random()).add(V((Math.random()-.5)*.09,(Math.random()-.5)*.09,(Math.random()-.5)*.09));p.v.set((Math.random()-.5)*.3,.5+Math.random()*.5,(Math.random()-.5)*.3)}}this.fp=P.clone();
  for(const p of this.fl){if(!p.m.visible)continue;p.a+=dt;const u=p.a/p.l;if(u>=1){p.m.visible=false;continue}p.m.position.addScaledVector(p.v,dt);const i=Math.min(2,Math.floor(u*3));p.m.material.color.copy(this.fc[i]).lerp(this.fc[i+1],u*3-i);p.m.scale.setScalar(p.z*(1.1-.75*u));p.m.material.opacity=.95*(1-u*u)}},
 // раз на кадр: стрічки, вогонь, наближення камери в момент удару
 cam(dt){this.flame(dt);for(const k in this.rb){const r=this.rb[k];while(r.q.length&&G.now-r.q[r.q.length-1].t>.2)r.q.pop();r.m.visible=r.q.length>1;if(!r.m.visible)continue;const g=r.m.geometry,p=g.attributes.position,c=g.attributes.color;r.q.forEach((s,i)=>{const u=Math.max(0,1-(G.now-s.t)/.2),d=r.q[Math.max(0,i-1)].a.clone().sub(r.q[Math.min(r.q.length-1,i+1)].a).cross(cam.position.clone().sub(s.a));if(d.lengthSq()>1e-9)d.normalize().multiplyScalar(.1*u);for(const e of[0,1]){const z=e?-1:1;p.setXYZ(i*2+e,s.a.x+d.x*z,s.a.y+d.y*z,s.a.z+d.z*z);c.setXYZW(i*2+e,lerp(r.c.r,1,.55*u*u),lerp(r.c.g,1,.55*u*u),lerp(r.c.b,1,.55*u*u),.85*u)}});g.setDrawRange(0,(r.q.length-1)*6);p.needsUpdate=c.needsUpdate=true}
  const s=this.slow(),z=s<1?this.on?1.14:1.08:1;if(this.hit){this.hit=0;this.sh=this.on?1:.6}this.zm=damp(this.zm||1,z,s<1?26:5,dt);this.sh=(this.sh||0)*Math.exp(-9*dt/Math.max(s,.3));if(Math.abs(cam.zoom-this.zm)>.0005){cam.zoom=this.zm;cam.updateProjectionMatrix()}if(this.zm>1.004)cam.lookAt(camL.clone().setY(camL.y+(this.zm-1)*3.6));
  if(this.sh>.02&&!(this.rm??=matchMedia('(prefers-reduced-motion:reduce)').matches)){cam.position.x+=(Math.random()-.5)*.09*this.sh;cam.position.y+=(Math.random()-.5)*.09*this.sh}},
 // уповільнення навколо мого удару; онлайн час іде для всіх однаково, тож там його немає
 slow(){const P=G.ps[G.me],e=P&&P.em;if(!e||!e.E.pose||e.ct==null||net()||!['solo','circle','pass'].includes(G.mode))return 1;const x=G.now-e.ct-e.T,c=this.on;return x>(c?-.24:-.17)&&x<(c?.2:.14)?c?.24:.34:1},
 tick(dt){for(const f of this.fx){f.t+=dt;const u=f.t/f.d;if(u>=1){this.kill(f);f.x=1;continue}const k=1-(1-u)**3;if(f.v){f.m.position.addScaledVector(f.v,dt);f.v.multiplyScalar(Math.exp(-3*dt))}f.m.scale.setScalar(f.s*(f.in?1-u*.7:.15+.85*k));f.m.material.opacity=(1-u)**1.3}if(this.fx.some(f=>f.x))this.fx=this.fx.filter(f=>!f.x);
  for(const P of G.ps)this.auto(P);if((this.bt=(this.bt||0)+dt)>.1){this.bt=0;this.btn()}},
 // ---------- пози ----------
 Y:V(0,1,0),q:new THREE.Quaternion(),q2:new THREE.Quaternion(),
 time(e){const m=this.M[e.k];e.ct??=G.now;e.T??=m.hit;e.h??=m.K[1];const x=G.now-e.ct;return x<e.T?x*m.hit/e.T:x-e.T+m.hit},
 Z0:{hx:0,hz:0,pl:0,ph:0,yaw:0,pit:0,rol:0,sp:0,tw:0,ln:0,hd:0,a1:0,o1:.04,k1:.12,f1:0,a2:0,o2:.04,k2:.12,f2:0,r0:-.12,r1:.2,r2:.45,l0:-.12,l1:.2,l2:.45},
 // ключі у плавні криві (Ерміт), щоб удар не гальмував
 tr(m){if(m.tr)return m.tr;const Z=this.Z0,o={};for(const c in Z)o[c]=m.k.map(([t,p])=>{const i=+c[1],v=c[0]=='r'&&i>=0?p.r?.[i]:c[0]=='l'&&i>=0?p.l?.[i]:p[c];return[t,v??Z[c]]});return m.tr=o},
 ev(a,t){let i=0;while(i<a.length-2&&t>a[i+1][0])i++;const A=a[i],B=a[i+1],d=B[0]-A[0],u=clamp((t-A[0])/d,0,1),sl=j=>{const p=a[j-1],n=a[j+1];return p&&n?(n[1]-p[1])/(n[0]-p[0]):0},u2=u*u,u3=u2*u;let ma=sl(i)*d,mb=sl(i+1)*d;const D=B[1]-A[1];if(D==0)ma=mb=0;return(2*u3-3*u2+1)*A[1]+(u3-2*u2+u)*ma+(3*u2-2*u3)*B[1]+(u3-u2)*mb},
 pose(P,e){const m=this.M[e.k];if(e.k=='capo')CAPO.pose(P,e,m);else if(e.k=='long')this.leg(P,e,m);else this.key3(P,e,m);
  // перехід від попереднього руху комбо
  if(e.sn){const u=eS(e.t/.2);if(u>=1)e.sn=null;else for(const n in e.sn){const b=P.rig.b[n];b.quaternion.copy(this.q.copy(e.sn[n]).slerp(b.quaternion,u));if(n=='hips')b.position.lerpVectors(e.sp,b.position,u)}}
  const x=e.t-m.hit;if(x>-.3&&x<.2&&!G.nofx){P.rig.g.updateMatrixWorld(true);for(const s of m.s)this.trace(P,s,m.c)}},
 key3(P,e,m){const R=P.rig,b=R.b,t=Math.min(e.t,m.end),T=this.tr(m),v={};for(const c in T)v[c]=this.ev(T[c],c[0]=='r'&&c!='rol'||c[0]=='l'&&c!='ln'?Math.max(0,t-.025):t);const w=eS(t/.1)*(1-eS((t-m.end+.18)/.18)),q=this.q,E=(x,y,z)=>q.setFromEuler(EMO.eu.set(x,y,z)),H=R.heel?HEEL.a:0,hH=R.heel?HEEL.h:0,J=m.J;
  const hp=b.hips,hp0=hp.position.clone();
  hp.quaternion.slerp(this.q2.setFromAxisAngle(this.Y,v.yaw).clone().multiply(E(v.pit,0,v.rol)),w);
  b.spine.quaternion.slerp(E(v.sp*.5,v.tw*.45,v.ln*.5),w);b.chest.quaternion.slerp(E(v.sp*.5,v.tw*.55,v.ln*.5),w);
  for(const[s,i]of[[1,1],[-1,2]]){const k=s>0?'+':'-',z=s>0?'r':'l';b['legU'+k].quaternion.slerp(E(-v['a'+i],0,s*v['o'+i]),w);b['legL'+k].quaternion.slerp(E(Math.max(0,v['k'+i]),0,0),w);
   b['armU'+k].quaternion.slerp(E(v[z+0],0,s*v[z+1]),w);b['armL'+k].quaternion.slerp(E(-Math.max(0,v[z+2]),0,0),w)}
  // опора: найнижча стопа, долоня чи маківка
  hp.position.lerp(V(0,0,0),w);hp.position.y=0;const g=R.g,G0=()=>{hp.updateMatrix();g.updateMatrixWorld(true)},at=n=>g.worldToLocal(b[n].getWorldPosition(V()));G0();const F={};let lo=9;for(const[n,o]of[['foot+',.075+hH],['foot-',.075+hH],['hand+',.1],['hand-',.1]]){F[n]=at(n);lo=Math.min(lo,F[n].y-o)}lo=Math.min(lo,g.worldToLocal(b.head.localToWorld(V(0,(R.topY||.24)+.01,0))).y);
  const sup=-lo;let y=sup,fl=0;
  // політ: лише відрив, тяжіння й приземлення
  if(J){const u=(t-J[0])/(J[1]-J[0]);if(u>0&&u<1){const D=J[1]-J[0];y=Math.max(sup,lerp(J[2],J[3],u)+4*D*u*(1-u)*D);fl=1}}
  y=Math.max(sup,y+(e.h-m.K[1])*Math.exp(-(((t-m.hit)/.2)**2)));
  // опорна нога чи долоні стоять на місці, а рухається тіло
  const lf=F['foot-'],hx=(F['hand+'].x+F['hand-'].x)/2,hz=(F['hand+'].z+F['hand-'].z)/2,X=v.hx+v.pl*(-.09-lf.x)-v.ph*hx,Z=v.hz+v.pl*(-.01-lf.z)+v.ph*(.5-hz);
  hp.position.set(lerp(hp0.x,X,w),lerp(hp0.y,y,w),lerp(hp0.z,Z,w));
  // стопа рівна на землі, у повітрі носок витягнутий
  for(const[s,i]of[[1,1],[-1,2]]){const k=s>0?'+':'-',h=F['foot'+k].y+y-.075-hH,sh=v['a'+i]-v['k'+i]-v.pit,n=Math.atan2(Math.sin(sh),Math.cos(sh)),gr=(1-eS(h/.16))*(Math.abs(n)<1.5?1:0);b['foot'+k].quaternion.slerp(E(lerp(.4+v['f'+i],clamp(n,-.8,.9),gr)+H,0,0),w)}
  this.look(P,e,m,w,v);
  const air=clamp((hp.position.y-sup)*1.4,0,1);G0();for(const s of[1,-1]){const B=R.blob[s];if(B){const f=at('foot'+(s>0?'+':'-')),h=Math.max(0,f.y-.075);B.position.set(f.x,.014,f.z);B.scale.setScalar(1+h*.8);B.material.opacity=.6*Math.exp(-h*3)}}
  if(J&&G.mode!='show'){if(!e.d0&&t>=J[0]){e.d0=1;this.dust(P,.7)}if(!e.d1&&t>=J[1]-.01){e.d1=1;this.dust(P,m.boom?1.6:1);if(P.kind=='me'){AU.stall();buzz(15)}}}},
 // погляд тримається сокса, скільки дозволяє шия
 look(P,e,m,w,v){const b=P.rig.b,B=G.bag,on=B.st=='air'&&G.mode!='char',p=on?B.p.clone():P.rig.g.localToWorld(V(m.K[0],e.h,m.K[2]));b.chest.updateWorldMatrix(true,false);const d=b.chest.worldToLocal(p).sub(V(0,.35,0)),ya=Math.atan2(d.x,d.z),pi=-Math.atan2(d.y,Math.hypot(d.x,d.z)),k=1-eS((Math.abs(ya)-1.2)/1),L=eS(e.t/.15)*(1-eS((e.t-m.end+.3)/.3));
  const x=clamp(pi,-.95,.6)*k*L+v.hd,y=clamp(ya,-1.15,1.15)*k*L;b.neck.quaternion.slerp(this.q.setFromEuler(EMO.eu.set(x*.4,y*.45,0)),w);b.head.quaternion.slerp(this.q.setFromEuler(EMO.eu.set(x*.6,y*.55,0)),w)},
 // нога витягується рівно до сокса й повертається
 leg(P,e,m){const R=P.rig,b=R.b,t=e.t,s=1,q=this.q;let g=eS(t/m.hit)*(1-eS((t-m.hit-.1)/.3));const p=e.at3||(P.lg||G.mode!='char'&&P.kind=='net'&&t<m.hit?G.bag.p:null);const to=p?P.rig.g.worldToLocal(p.clone()):V(.55,.4,1.35);if(!e.at3&&p&&t>=m.hit)e.at3=p.clone();
  const hp=b.hips,yw=clamp(Math.atan2(to.x,to.z),-1.2,1.2)*g;const wb=t>m.hit?Math.sin((t-m.hit)*30)*Math.exp(-(t-m.hit)*7):0,cr=Math.sin(Math.PI*clamp((t-m.end+.35)/.33,0,1))*.1;hp.position.y-=.17*g+cr+.03*wb;hp.quaternion.premultiply(q.setFromAxisAngle(this.Y,yw)).multiply(this.q2.setFromAxisAngle(X1,-.42*g+.07*wb));b.spine.rotation.x+=.16*g;b.chest.rotation.y+=.45*g;b.chest.rotation.z+=.1*wb;
  const S=R.f[-s];R.leg(-s,S.an.clone(),S.pole,S.q);const F=R.f[s],an=F.an.clone().lerp(to.setY(Math.max(.1,to.y-.03)),g);const hip=V(s*LX,.88-HIPY,0).applyQuaternion(hp.quaternion).add(hp.position),D=an.distanceTo(hip),L=THIGH+SHIN-.004,k=Math.max(1,D/L);R.leg(s,an,F.pole,F.q);
  const U=b['legU+'],W=b['legL+'],f=b['foot+'];if(k>1.001){W.quaternion.identity();f.quaternion.identity();const d=an.sub(hip).normalize(),h=hp.quaternion.clone().invert();U.quaternion.setFromUnitVectors(V(0,-1,0),d.applyQuaternion(h))}U.scale.y=k;f.scale.y=1/k;e.sc=1;
  for(const z of[1,-1]){const n=z>0?'+':'-';b['armU'+n].quaternion.slerp(q.setFromEuler(EMO.eu.set(z>0?.5:-1.1,0,z*(z>0?1.5:1.1)+.25*wb)),g);b['armL'+n].quaternion.slerp(q.setFromEuler(EMO.eu.set(-.3,0,0)),g)}},
 rest(P){const b=P.rig.b;for(const n of['legU+','foot+'])b[n].scale.set(1,1,1)},
 init(){this.meas();for(const k in this.M){const m=this.M[k];EMO.L[k]={i:'',n:m.n,d:m.end,legs:1,pose:1,p:()=>({b:[0,0,0],h:[0,0,0],m:[.35,.7,0,.6]})};MOVES['x_'+k]={n:m.n,p:100,x1:1}}
  const e=$('spc');let t=0;e.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();AU.init();clearTimeout(t);const P=G.ps[G.me];if(P&&this.ready(P)&&!P.cp)t=setTimeout(()=>{t=0;this.open(1)},380);else{t=0;this.press()}});const u=()=>{if(t){clearTimeout(t);t=0;this.press()}};e.addEventListener('pointerup',u);e.addEventListener('pointercancel',()=>{clearTimeout(t);t=0});e.addEventListener('contextmenu',v=>v.preventDefault());e.addEventListener('click',v=>{if(!v.detail)this.press()});},
 // показ у «Характеристиках»
 show(n){const P=G.ps[0];if(P&&!this.busy(P))this.start(P,this.key(n))}};
// капоейра: руки на землю, оберт, пʼята дістає сокс угорі
const CAPO={q:new THREE.Quaternion(),q2:new THREE.Quaternion(),Y:V(0,1,0),
 pose(P,e,m){const R=P.rig,b=R.b,t=e.t,H=m.hit,s=1,q=this.q,q2=this.q2;
  const dn=eS(t/(H-.1))*(1-eS((t-H-.1)/(m.end-H-.2))), // нахил до землі
   st=eS(t/.2)*(1-eS((t-m.end+.24)/.2)), // нога відставлена назад
   u=clamp((t-.1)/(m.end-.3),0,1),u0=(H-.1)/(m.end-.3),y=u<u0?Math.PI*Math.pow(u/u0,1.7):Math.PI*(2-Math.pow((1-u)/(1-u0),1.7)), // у мить удару спина до сокса
   up=eS((t-.26)/(H-.26))*(1-eS((t-H-.06)/.4));
  const yaw=v=>v.applyAxisAngle(this.Y,y),hp=b.hips,hy=lerp(hp.position.y,.73,dn);
  hp.position.set(hp.position.x*(1-st),hy-.1*st*(1-dn),lerp(hp.position.z,0,st));hp.position.add(yaw(V(0,0,-.03*dn)));
  hp.quaternion.slerp(q.identity(),st).premultiply(q.setFromAxisAngle(this.Y,y)).multiply(q2.setFromAxisAngle(X1,1.4*dn+.12*st*(1-dn)));
  b.spine.rotation.x+=.42*dn;b.chest.rotation.x+=.42*dn;b.neck.rotation.x=lerp(b.neck.rotation.x,.25,dn);b.head.rotation.x=lerp(b.head.rotation.x,.2,dn);b.head.rotation.y*=1-dn;b.neck.rotation.y*=1-dn;
  const S=R.f[-s],K=R.f[s],pole=yaw(V(-s*.25,0,1)),fq=q2.setFromAxisAngle(this.Y,y+s*.25*dn).clone();
  R.leg(-s,S.an.clone().lerp(yaw(V(-s*.08,.075,.04)),st),pole,S.q.clone().slerp(fq,st));
  // бойова нога завжди позаду тіла, тож разом з обертом описує коло
  const hip=V(s*LX,.88-HIPY,0).applyQuaternion(hp.quaternion).add(hp.position),L=.79,ey=clamp((e.h-.02-hip.y)/L,-.9,.8),dir=yaw(V(0,ey,-Math.sqrt(1-ey*ey))).multiplyScalar(L),hi=hip.clone().add(dir),lo=yaw(V(s*.1,.085,-.42)),an=K.an.clone().lerp(lo,st).lerp(hi,up);an.y=Math.max(.075,an.y);
  R.leg(s,an,yaw(V(s*.2,-1.2*up,1-.6*up)),q2.setFromAxisAngle(this.Y,y));
  if(st>.01)b['foot'+(s>0?'+':'-')].quaternion.slerp(q.setFromAxisAngle(X1,lerp(.45,.1,up)+(R.heel?HEEL.a:0)),st);
  // руки: спершу захист перед обличчям, далі долоні на землю
  for(const k of[1,-1]){const n=k>0?'+':'-',A=b['armU'+n],F=b['armL'+n];A.quaternion.slerp(q.setFromEuler(new THREE.Euler(-1.05,-k*.35,k*.35)),st*(1-dn));F.quaternion.slerp(q.setFromEuler(new THREE.Euler(-1.7,0,0)),st*(1-dn));
   if(dn>.01){const pq=hp.quaternion.clone().multiply(b.spine.quaternion).multiply(b.chest.quaternion).invert();const w=q2.setFromAxisAngle(this.Y,y).clone().multiply(q.setFromEuler(new THREE.Euler(-.12,0,k*.2)));A.quaternion.slerp(pq.multiply(w),dn);F.quaternion.slerp(q.setFromEuler(new THREE.Euler(-.12,0,0)),dn)}}
  for(const k of[1,-1]){const m=R.blob[k],a=k==s?an:S.an;if(m){const h=Math.max(0,a.y-.075);m.position.set(a.x,.014,a.z);m.scale.setScalar(1+h);m.material.opacity=.62*Math.exp(-h*5)}}}};
