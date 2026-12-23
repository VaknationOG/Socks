// ===== Спешл рухи: у кожного героя свій =====
// Заряджається чотирма дотиками, тоді зʼявляється одна кнопка. Натиснув, і наступний сокс, що летить до тебе, береш спешлом.
// Хто який має, вирішує імʼя (SPC.key), тож у друзів онлайн і в ботів рухи ті самі.
const SPC={NEED:4,
 // hit: мить удару, end: кінець, K: точка удару відносно тіла, low/top: на якій висоті дістає сокс, vy: як високо летить потім
 M:{
  capo:{n:'Капоейра',hit:.62,end:1.32,K:[0,1.3,.64],low:.95,vy:3.9,c:'#ff5a3c',s:[1]},
  slam:{n:'Кліпер у стрибку',hit:.6,end:1.3,K:[-.18,1.36,-.5],low:1,vy:5,c:'#ffd23c',s:[1],boom:1,
   k:[[0,{}],[.2,{H:-.02,pit:.3,yaw:-.7,a1:.9,k1:1.5,a2:.9,k2:1.5,r:[.9,.4,.3],l:[.9,.4,.3]}],[.38,{H:.42,pit:.05,yaw:2.2,a1:.1,k1:.9,a2:.1,k2:.5,r:[-1.6,.9,.2],l:[-1.6,.9,.2]}],
    [.6,{H:.7,pit:.12,yaw:6.38,rol:-.1,a1:-.55,o1:-.5,k1:1.55,f1:-.2,a2:.75,o2:.15,k2:1.5,sp:-.35,r:[-.5,1.9,.2],l:[-.3,1.9,.2]}],[.8,{H:.5,yaw:7,a1:.1,k1:.7,a2:.35,k2:.7,r:[-.4,1.5,.2],l:[-.4,1.5,.2]}],[.96,{H:0,pit:.3,yaw:6.7,a1:.95,k1:1.55,a2:.95,k2:1.55,r:[.2,.9,.3],l:[.2,.9,.3]}],[1.3,{yaw:6.283}]]},
  back:{n:'Через себе',hit:.66,end:1.45,K:[-.12,1.66,.16],low:1.2,vy:4.4,c:'#8a5cff',s:[1],
   k:[[0,{}],[.24,{yaw:2.4,pit:.3,a1:.8,k1:1.4,a2:.8,k2:1.4,r:[.8,.3,.3],l:[.8,.3,.3]}],[.44,{yaw:3.14,hy:1.05,pit:-.75,a1:.3,k1:1.1,a2:1.5,k2:1.2,sp:-.1,r:[-1.2,.9,.2],l:[-1.2,.9,.2]}],
    [.66,{yaw:3.14,hy:.82,pit:-1.75,a1:1.6,k1:.05,f1:-.1,a2:.5,k2:1.1,sp:.25,hd:.3,r:[.4,1.2,.2],l:[.4,1.2,.2]}],[.9,{yaw:3.14,hy:.95,pit:-3.9,a1:1.5,k1:1.6,a2:1.5,k2:1.7,sp:.4,r:[-.8,.4,1],l:[-.8,.4,1]}],[1.1,{yaw:3.3,hy:.62,pit:-6.0,a1:.95,k1:1.5,a2:.95,k2:1.5,r:[-.6,.7,.2],l:[-.6,.7,.2]}],[1.45,{yaw:6.283,pit:-6.283,hy:.88}]]},
  long:{n:'Довга нога',hit:.24,end:.75,K:[.1,.3,1.6],low:.1,vy:4.3,c:'#3ce0ff',s:[1],auto:1},
  fkick:{n:'Сальто-удар',hit:.56,end:1.25,K:[.12,1.62,.56],low:1.2,vy:4.2,c:'#ff8ad0',s:[1],
   k:[[0,{}],[.22,{pit:.35,a1:.9,k1:1.5,a2:.9,k2:1.5,r:[.9,.3,.2],l:[.9,.3,.2]}],[.38,{hy:1.0,pit:-.3,a1:-.2,k1:.7,a2:.2,k2:.8,r:[-2.7,.3,.1],l:[-2.7,.3,.1]}],[.56,{hy:.95,pit:-1.15,a1:1.35,k1:.05,a2:.3,k2:.9,r:[-.4,1.1,.2],l:[-.4,1.1,.2]}],[.78,{hy:1.1,pit:-3.7,a1:1.7,k1:1.9,a2:1.7,k2:1.9,sp:.4,r:[-.9,.3,1],l:[-.9,.3,1]}],[.96,{hy:.66,pit:-6.0,a1:.9,k1:1.5,a2:.9,k2:1.5,r:[-.5,.6,.2],l:[-.5,.6,.2]}],[1.25,{pit:-6.283,hy:.88}]]},
  torn:{n:'Торнадо',hit:.64,end:1.25,K:[.05,1.36,.78],low:1,vy:4,c:'#39e07a',s:[1],
   k:[[0,{}],[.18,{pit:.2,yaw:-.9,a1:.7,k1:1.2,a2:.7,k2:1.2,r:[-.6,1.2,.3],l:[-.6,1.2,.3]}],[.42,{H:.3,yaw:7.6,a1:.4,k1:1.2,a2:.2,k2:.8,r:[-.9,.2,1.7],l:[-.9,.2,1.7]}],[.64,{H:.25,yaw:12.4,pit:-.3,a1:1.75,o1:.1,k1:.05,a2:.3,k2:1.3,r:[-.2,1.5,.2],l:[-.2,1.3,.2]}],[.86,{H:.1,yaw:14.2,pit:.1,a1:.7,k1:.7,a2:.5,k2:.9,r:[-.4,1.1,.4],l:[-.4,1.1,.4]}],[1.25,{yaw:12.566}]]},
  scor:{n:'Скорпіон',hit:.58,end:1.2,K:[.11,1.6,.02],low:1.3,vy:4,c:'#ff3c3c',s:[1],
   k:[[0,{}],[.22,{pit:.2,a1:.9,k1:1.2,a2:.6,k2:1,r:[-.8,.8,.3],l:[-.8,.8,.3]}],[.58,{H:0,pit:1.35,a1:-1.25,k1:1.2,a2:1.3,k2:.25,sp:-.35,hd:-.5,r:[-.3,1.7,.1],l:[-.3,1.7,.1]}],[.76,{pit:1.1,a1:-1,k1:.8,a2:1.15,k2:.4,sp:-.2,hd:-.4,r:[-.3,1.5,.2],l:[-.3,1.5,.2]}],[1.2,{}]]},
  hand:{n:'Стійка на руках',hit:.68,end:1.45,K:[0,1.72,-.06],low:1.4,vy:4.2,c:'#ffa53c',s:[1,-1],
   k:[[0,{}],[.2,{pit:.7,a1:.8,k1:.5,a2:.3,k2:.4,r:[-2.4,.15,.1],l:[-2.4,.15,.1]}],[.42,{pit:2.3,a1:.7,k1:1.2,a2:0,k2:.5,sp:.15,r:[-3.05,.16,.05],l:[-3.05,.16,.05]}],[.6,{pit:3.1,a1:1.3,k1:1.9,a2:1.3,k2:1.9,r:[-3.1,.16,.1],l:[-3.1,.16,.1]}],[.68,{pit:3.14,a1:.85,k1:1.5,a2:.85,k2:1.5,r:[-3.1,.16,.05],l:[-3.1,.16,.05]}],[.82,{pit:3.1,a1:0,o1:.5,k1:.1,a2:0,o2:.5,k2:.1,r:[-3.1,.16,.05],l:[-3.1,.16,.05]}],[1.05,{pit:1.9,a1:1.4,k1:1.5,a2:.6,k2:.8,r:[-2.9,.16,.1],l:[-2.9,.16,.1]}],[1.45,{}]]}},
 // початки імен тут лише як хеші: код відкритий, імен справжніх людей у ньому бути не повинно
 WHO:{capo:[2925319563,547316977,2851685431,1036609538],slam:[1876783810,780813244],back:[88454393,1871546268,2116114348,3642544785],long:[3018752717,3893909155,793869970,1936002444,2106735336,3348054577,2421104640,2105352240],fkick:[1940975035,3346719904],torn:[924472780,2112968428],scor:[94442080]},
 // решта ділить чотири рухи
 key(n){n=String(n||'Я').trim().toLowerCase();if(n=='друг 1')return'scor';let q=2166136261;for(let i=0;i<Math.min(6,n.length);i++){q=Math.imul(q^n.charCodeAt(i),16777619)>>>0;for(const k in this.WHO)if(this.WHO[k].includes(q))return k}let h=5;for(const c of n)h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return['hand','scor','torn','fkick'][(h>>>9)%4]},
 of(P){const k=this.key(P.kind=='me'?G.name||P.name:P.name);return{...this.M[k],k}},
 busy:P=>!!(P.em&&P.em.E.pose),
 lock(P){const e=P.em;return!!(e&&e.E.pose&&e.t<this.M[e.k].hit+.25)},
 ready(P){if(G.rally<(P.spx||0))P.spx=0;return G.rally-(P.spx||0)>=this.NEED},
 coming:P=>G.bag.st=='air'&&G.bag.to==P.i&&!G.bag.wild,
 plan(P,m){const b=G.bag,pk=b.p.y+(b.v.y>0?b.v.y*b.v.y/(2*GRAV):0),h=Math.min(m.K[1],pk-.03),T=timeTo(b.p,b.v,h);return h<m.low||T<.3?null:{h,T}},
 kp:(m,h)=>V(m.K[0],h,m.K[2]),
 // куди стати, щоб удар дістав сокс
 spot(P,m,T){const b=G.bag,l=P.loc(V(b.p.x+b.v.x*T,0,b.p.z+b.v.z*T),P.seat);l.x-=m.K[0];l.z-=m.K[2];return l},
 at(P){const c=P.cp;if(!c||!c.h||c.m.auto||P.hd||!this.coming(P))return null;return this.spot(P,c.m,c.go?Math.max(0,c.t0-G.now):timeTo(G.bag.p,G.bag.v,c.h))},
 start(P,k,T,h){const m=this.M[k];if(P.turn&&P.kind=='me')turn();for(const s of[1,-1]){const f=P.feet[s];f.on=f.low=false;f.orb=null;f.swing=0}EMO.start(P,k);const e=P.em;if(!e||e.k!=k)return;e.ct=G.now;e.T=T||m.hit;e.h=h||m.K[1];
  if(AU.c&&G.mode!='menu'){const t=AU.c.currentTime+Math.max(0,e.T-.2),g=P.kind=='bot'?.1:.24;AU.noise(t,.32,g,700);AU.tone(t,140,.24,g*.7,'sawtooth',420)}
  if(P.kind=='me')EMO.send(k);else if(net()&&P.kind=='bot')ON.room.presence({eb:[P.peer,k,'',++EMO.n]}).catch(()=>{})},
 // кнопка: зарядив, а рух спрацює сам, щойно сокс летітиме до тебе
 press(){const P=G.ps[G.me];if(!P||G.pause||this.busy(P))return;if(P.cp){if(!P.cp.go)P.cp=null;this.btn();return}if(!this.ready(P))return;const m=this.of(P);P.cp={m,k:m.k};buzz(15);if(!this.coming(P)||!m.auto&&!this.plan(P,m))pop(m.n+': чекаю на сокс','low');this.btn()},
 btn(){const e=$('spc');if(!e)return;const P=G.ps[G.me],on=!!P&&['solo','circle','online','pass'].includes(G.mode)&&(this.ready(P)||!!P.cp);if(e.hidden==on){e.hidden=!on;if(on){const n=this.of(P).n;e.setAttribute('aria-label','Спешл: '+n);if(!this.told){this.told=1;pop('Спешл готовий: '+n,'hot')}}}const a=String(!!(P&&P.cp));if(e.getAttribute('aria-pressed')!=a)e.setAttribute('aria-pressed',a)},
 // крок гри для мене
 step(P){const c=P.cp,b=G.bag;if(!c)return;const m=c.m;if(m.auto){if(!c.go&&this.coming(P)&&!P.air&&!P.hd&&b.p.y<1.25&&b.v.y<0&&b.t>.2)this.reach(P,.2);return}
  if(!c.go){if(P.air||P.hd||!this.coming(P)){c.h=0;return}const p=this.plan(P,m);if(!p){c.h=0;return}c.h=p.h;if(p.T>m.hit)return;c.go=1;c.sq=b.v.x+b.v.z;c.t0=G.now+p.T;this.start(P,c.k,p.T,p.h);G.ff=null;return}
  if(!this.coming(P)||Math.abs(b.v.x+b.v.z-c.sq)>.01){P.cp=null;return}
  if(G.now<c.t0)return;P.cp=null;const k=P.wor(this.kp(m,c.h)),d=Math.hypot(k.x-b.p.x,k.z-b.p.z),R={easy:.55,mid:.42,hard:.34}[G.lvl]||.45;if(d>R){pop('Повз!','low');return}
  b.p.lerp(k,.7);this.mine(P,c.k,1-d/R)},
 mine(P,k,q){const m=this.M[k],b=G.bag;touch(P.i,'x_'+k,'kick',q);P.spx=G.rally;this.boom(b.p,m);buzz(m.boom?60:30);const l=lead(P);selfPop(P.i,b.p.clone(),m.vy,l.x,.34+l.z);b.s0=0;b.lt=G.now;b.dd=b.wok=0;emitBag()},
 // «Довга нога» рятує сама: сокс майже на землі, а звичайною ногою вже не дістати
 auto(P){const b=G.bag;if(P.lg){this.grab(P);return}if(b.st!='air'||b.to!=P.i||b.v.y>=0||b.p.y>.42||G.demo||!own(P.i)||!['solo','circle','online','pass'].includes(G.mode)||P.kind!='me'&&P.kind!='bot'||P.air||this.busy(P)||!this.M[this.of(P).k].auto||!this.ready(P))return;
  if(P.kind=='bot'&&P.scr&&!P.scr.miss&&G.now<P.scr.t0+.08)return;const T=timeTo(b.p,b.v,.13);if(T>.15)return;this.reach(P,T)},
 reach(P,T){const b=G.bag,l=P.loc(b.p);if(Math.hypot(l.x,l.z)>3.2)return;P.lg={t0:G.now+Math.max(.07,T)};if(P.cp)P.cp.go=1;this.start(P,'long',Math.max(.07,T),.3);if(P.kind=='me')G.ff=null},
 grab(P){const b=G.bag,g=P.lg;if(b.st!='air'||b.to!=P.i){P.lg=P.cp=null;return}if(G.now<g.t0)return;P.lg=P.cp=null;b.wild=0;b.why='';if(P.em&&P.em.k=='long')P.em.at3=b.p.clone();
  if(P.kind=='me'){this.mine(P,'long',.8);return}touch(P.i,'x_long','kick',.5);P.spx=G.rally;this.boom(b.p,this.M.long);selfPop(P.i,b.p.clone(),this.M.long.vy,0,.34);emitBag()},
 // бот
 bot(P,ex){if(G.demo||ex&&ex.land||this.busy(P)||G.mode=='learn'||!this.ready(P)||Math.random()>.35)return false;const m=this.of(P);if(m.auto)return false;const p=this.plan(P,m);if(!p||p.T<.45)return false;const l=this.spot(P,m,p.T);if(Math.hypot(l.x-P.off.x,l.z-P.off.z)>.8)return false;
  P.want={x:l.x,z:l.z};P.after=null;P.scr={s:1,su:'x_'+m.k,m,kind:'kick',t0:G.now+p.T,h:p.h,w:this.kp(m,p.h),miss:false,hit:false,left:0};return true},
 botStep(P,S){const t=S.t0-G.now,b=G.bag;P.feet[1].on=P.feet[-1].on=false;P.after=null;if(t<=S.m.hit&&!S.go){S.go=1;this.start(P,S.m.k,Math.max(.3,t),S.h)}if(t>0||S.hit)return;S.hit=true;if(!this.coming(P))return;b.p.copy(P.wor(S.w));touch(P.i,S.su,'kick',.5);P.spx=G.rally;this.boom(b.p,S.m);botAct(P,S);P.after=null},
 // ---------- ефекти ----------
 fx:[],RT:null,DT:null,ring(p,c,t,s,o={}){const T=this.RT||(this.RT=cvTex(128,128,x=>{const g=x.createRadialGradient(64,64,34,64,64,63);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.62,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));this.add(T,p,c,t,s,o)},
 dot(p,c,t,s){const T=this.DT||(this.DT=cvTex(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}));this.add(T,p,c,t,s,{in:1})},
 add(map,p,c,t,s,o){if(this.fx.length>60)return;const col=C(c);let m;if(o.flat){m=new THREE.Mesh(this.PG||(this.PG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map,color:col,transparent:true,depthWrite:false}))}else m=new THREE.Sprite(new THREE.SpriteMaterial({map,color:col,transparent:true,depthWrite:false,depthTest:p.y>.7}));m.position.copy(p);m.scale.setScalar(.01);m.renderOrder=7;scene.add(m);this.fx.push({m,t:0,d:t,s,in:o.in})},
 boom(p,m){if(G.mode=='menu'&&!G.ps.length)return;this.dot(p,'#ffffff',.2,1);this.ring(p,m.c,.45,1.7);if(m.boom){this.ring(p,'#ffffff',.6,2.8);this.ring(V(p.x,.03,p.z),m.c,.6,4.2,{flat:1})}if(AU.c&&G.mode!='menu'){const t=AU.c.currentTime,g=m.boom?.7:.45;AU.tone(t,m.boom?120:170,.3,g,'sine',38);AU.noise(t,.1,g*.8,1500);AU.noise(t+.02,.28,g*.4,320,'lowpass')}},
 clear(){for(const f of this.fx)this.kill(f);this.fx=[]},kill(f){scene.remove(f.m);f.m.material.dispose()},
 // уповільнення навколо мого удару; онлайн час іде для всіх однаково, тож там його немає
 slow(){const P=G.ps[G.me],e=P&&P.em;if(!e||!e.E.pose||e.ct==null||net()||!['solo','circle','pass'].includes(G.mode))return 1;const x=G.now-e.ct-e.T;return x>-.13&&x<.16?.32:1},
 tick(dt){for(const f of this.fx){f.t+=dt;const u=f.t/f.d;if(u>=1){this.kill(f);f.x=1;continue}const k=1-(1-u)**3;f.m.scale.setScalar(f.s*(f.in?1-u*.7:.15+.85*k));f.m.material.opacity=(1-u)**1.3}if(this.fx.some(f=>f.x))this.fx=this.fx.filter(f=>!f.x);
  for(const P of G.ps)this.auto(P);if((this.bt=(this.bt||0)+dt)>.1){this.bt=0;this.btn()}},
 // ---------- пози ----------
 Y:V(0,1,0),q:new THREE.Quaternion(),q2:new THREE.Quaternion(),
 time(e){const m=this.M[e.k];e.ct??=G.now;e.T??=m.hit;e.h??=m.K[1];const x=G.now-e.ct;return x<e.T?x*m.hit/e.T:x-e.T+m.hit},
 Z0:{hy:null,H:0,yaw:0,pit:0,rol:0,sp:0,hd:0,a1:0,o1:.04,k1:.12,f1:0,a2:0,o2:.04,k2:.12,f2:0,r0:-.12,r1:.2,r2:.45,l0:-.12,l1:.2,l2:.45},
 // ключі у плавні криві (Ерміт), щоб удар не гальмував
 tr(m){if(m.tr)return m.tr;const Z=this.Z0,o={};for(const c in Z)o[c]=m.k.map(([t,p])=>{const i=+c[1],v=c[0]=='r'&&i>=0?p.r?.[i]:c[0]=='l'&&i>=0?p.l?.[i]:p[c];return[t,v??(c=='hy'?.88:Z[c])]});o.fly=m.k.map(([t,p])=>[t,p.hy!=null?1:0]);return m.tr=o},
 ev(a,t){let i=0;while(i<a.length-2&&t>a[i+1][0])i++;const A=a[i],B=a[i+1],d=B[0]-A[0],u=clamp((t-A[0])/d,0,1),sl=j=>{const p=a[j-1],n=a[j+1];return p&&n?(n[1]-p[1])/(n[0]-p[0]):0},u2=u*u,u3=u2*u;let ma=sl(i)*d,mb=sl(i+1)*d;const D=B[1]-A[1];if(D==0)ma=mb=0;return(2*u3-3*u2+1)*A[1]+(u3-2*u2+u)*ma+(3*u2-2*u3)*B[1]+(u3-u2)*mb},
 pose(P,e){const m=this.M[e.k];if(e.k=='capo')CAPO.pose(P,e,m);else if(e.k=='long')this.leg(P,e,m);else this.key3(P,e,m);
  // слід за ногою біля удару
  const x=e.t-m.hit;if(x>-.24&&x<.14&&!G.nofx){P.rig.g.updateMatrixWorld(true);for(const s of m.s){const p=P.rig.b['foot'+(s>0?'+':'-')].getWorldPosition(V());this.dot(p,m.c,.3,.34)}}},
 key3(P,e,m){const R=P.rig,b=R.b,t=Math.min(e.t,m.end),T=this.tr(m),v={};for(const c in T)v[c]=this.ev(T[c],t);const w=eS(t/.1)*(1-eS((t-m.end+.18)/.18)),q=this.q,E=(x,y,z)=>q.setFromEuler(EMO.eu.set(x,y,z));
  const hp=b.hips,hq0=hp.quaternion.clone(),hp0=hp.position.clone(),H=R.heel?HEEL.a:0;
  const q1=this.q2.setFromAxisAngle(this.Y,v.yaw).clone().multiply(E(v.pit,0,v.rol));hp.quaternion.slerp(q1,w);
  b.spine.quaternion.slerp(E(v.sp*.5,0,0),w);b.chest.quaternion.slerp(E(v.sp*.5,0,0),w);b.neck.quaternion.slerp(E(v.hd*.4,0,0),w);b.head.quaternion.slerp(E(v.hd*.6,0,0),w);
  for(const[s,i]of[[1,1],[-1,2]]){const k=s>0?'+':'-',z=s>0?'r':'l';b['legU'+k].quaternion.slerp(E(-v['a'+i],0,s*v['o'+i]),w);b['legL'+k].quaternion.slerp(E(Math.max(0,v['k'+i]),0,0),w);b['foot'+k].quaternion.slerp(E(v['a'+i]-v['k'+i]-v.pit>-.5&&v.fly<.5&&v.H<.05&&Math.abs(v.pit)<.6?v['a'+i]-v['k'+i]-v.pit+H:.35+v['f'+i]+H,0,0),w);
   b['armU'+k].quaternion.slerp(E(v[z+0],0,s*v[z+1]),w);b['armL'+k].quaternion.slerp(E(-v[z+2],0,0),w)}
  // висота: або задана, або тіло спирається на найнижчу ногу чи долоню
  hp.position.lerp(V(0,hp0.y,0),w);hp.updateMatrix();const g=R.g;hp.position.y=0;hp.updateMatrixWorld(true);g.updateMatrixWorld(true);let lo=9;const p=V(),gy=g.position.y;for(const[n,o]of[['foot+',.075+(R.heel?HEEL.h:0)],['foot-',.075+(R.heel?HEEL.h:0)],['hand+',.1],['hand-',.1]]){b[n].getWorldPosition(p);lo=Math.min(lo,p.y-gy-o)}
  const sup=-lo,f=clamp(v.fly,0,1),dh=(e.h-m.K[1])*Math.exp(-(((t-m.hit)/.2)**2));let y=lerp(sup+Math.max(0,v.H),Math.max(sup,v.hy),f)+dh;y=Math.max(y,sup);hp.position.y=lerp(hp0.y,y,w);
  const air=clamp((hp.position.y-sup)*1.4,0,1);for(const s of[1,-1]){const B=R.blob[s];if(B){B.position.set(s*.08*(1-air),.014,.03);B.scale.setScalar(1+air);B.material.opacity=.55*(1-.6*air)}}},
 // нога витягується рівно до сокса й повертається
 leg(P,e,m){const R=P.rig,b=R.b,t=e.t,s=1,q=this.q;let g=eS(t/m.hit)*(1-eS((t-m.hit-.1)/.3));const p=e.at3||(P.lg||G.mode!='char'&&P.kind=='net'&&t<m.hit?G.bag.p:null);const to=p?P.rig.g.worldToLocal(p.clone()):V(.55,.4,1.35);if(!e.at3&&p&&t>=m.hit)e.at3=p.clone();
  const hp=b.hips,yw=clamp(Math.atan2(to.x,to.z),-1.2,1.2)*g;hp.position.y-=.12*g;hp.quaternion.premultiply(q.setFromAxisAngle(this.Y,yw)).multiply(this.q2.setFromAxisAngle(X1,-.25*g));b.spine.rotation.x-=.12*g;
  const S=R.f[-s];R.leg(-s,S.an.clone(),S.pole,S.q);const F=R.f[s],an=F.an.clone().lerp(to.setY(Math.max(.1,to.y-.03)),g);const hip=V(s*LX,.88-HIPY,0).applyQuaternion(hp.quaternion).add(hp.position),D=an.distanceTo(hip),L=THIGH+SHIN-.004,k=Math.max(1,D/L);R.leg(s,an,F.pole,F.q);
  const U=b['legU+'],W=b['legL+'],f=b['foot+'];if(k>1.001){W.quaternion.identity();f.quaternion.identity();const d=an.sub(hip).normalize(),h=hp.quaternion.clone().invert();U.quaternion.setFromUnitVectors(V(0,-1,0),d.applyQuaternion(h))}U.scale.y=k;f.scale.y=1/k;e.sc=1;
  for(const z of[1,-1]){const n=z>0?'+':'-';b['armU'+n].quaternion.slerp(q.setFromEuler(EMO.eu.set(-.2,0,z*1.4)),g);b['armL'+n].quaternion.slerp(q.setFromEuler(EMO.eu.set(-.3,0,0)),g)}},
 rest(P){const b=P.rig.b;for(const n of['legU+','foot+'])b[n].scale.set(1,1,1)},
 init(){for(const k in this.M){const m=this.M[k];EMO.L[k]={i:'',n:m.n,d:m.end,legs:1,pose:1,p:()=>({b:[0,0,0],h:[0,0,0],m:[.35,.7,0,.6]})};MOVES['x_'+k]={n:m.n,p:60,x1:1}}EMO.tap($('spc'),()=>this.press())},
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
