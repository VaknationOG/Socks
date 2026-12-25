// ===== Анімації, які гравець кидає під час гри =====
// Лежать поверх звичайного руху: руки й корпус вільні, а ноги віддаються грі, щойно потрібні для сокса.
// Рука: [x вперед(−)/назад, z убік, e лікоть, t скрут до грудей, f передпліччя вбік]
const eS=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
// кулак із піднятим середнім пальцем: пальці вздовж −y, тильний бік −z
let FIST=null;const fistGeo=()=>{if(FIST)return FIST;const f=(x,y,z)=>{let d=seg(x,y,z*1.05,0,.03,0,0,-.012,0,.0235,.023);for(const px of[-.018,0,.018])d=smin(d,seg(x,y,z,px*.7,-.03,0,px,-.074,.002,.0165,.0155),.014);
  [[-.03,.0098],[-.0105,.0108],[.0095,.0104],[.028,.009]].forEach(([fx,r],i)=>{if(i==1){d=smin(d,seg(x,y,z,fx,-.074,-.002,fx,-.118,-.004,r+.0012,r+.0006),.006);d=smin(d,seg(x,y,z,fx,-.118,-.004,fx,-.166,-.001,r+.0006,r*.86),.003)}else{d=smin(d,seg(x,y,z,fx,-.078,0,fx,-.084,.032,r+.0012,r+.0008),.005);d=smin(d,seg(x,y,z,fx,-.084,.032,fx,-.052,.038,r+.0008,r),.004)}});
  d=smin(d,seg(x,y,z,-.03,-.025,.008,-.036,-.056,.034,.013,.0115),.01);return smin(d,seg(x,y,z,-.036,-.056,.034,-.002,-.066,.05,.0112,.0098),.005)},m=nets(f,[-.062,-.185,-.04],[.055,.055,.072],.0045),g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(m.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(m.N,3));g.setIndex([...m.T]);return FIST=g};
const EMO={btT:0,n:Math.floor(Math.random()*1e6),seen:{},
 L:{
  hi:{i:'👋',n:'Привіт',d:2,p:t=>({r:[-.15,1.75,.25,0,.95+.42*Math.sin(t*13)],b:[0,0,-.07],h:[-.05,0,.12],m:[.35,1,0,.6]})},
  clap:{i:'👏',n:'Браво',d:2.2,p:t=>{const c=.5+.5*Math.sin(t*20);return{r:[-.72,.1,1.3,.42+.36*c,0],l:[-.72,.1,1.3,.42+.36*c,0],b:[.05,0,0],h:[-.04,0,.05*Math.sin(t*5)],m:[.3,1,0,.5]}}},
  dance:{i:'🕺',n:'Танець',d:6,legs:1,p:(t,b)=>{const a=b*Math.PI,s=Math.sin(a),k=Math.abs(Math.cos(a));return{r:[-.55-.55*s,.3,1.45,.15,0],l:[-.55+.55*s,.3,1.45,.15,0],b:[.16+.05*k,.24*s,.07*s],h:[.12*k-.06,-.15*s,-.08*s],dy:-.045-.035*k,dx:.035*s,up:[Math.max(0,s)*.17,Math.max(0,-s)*.17],m:[.15,1,0,.4]}}},
  laugh:{i:'😂',n:'Сміх',d:2.6,p:t=>{const k=Math.sin(t*19);return{r:[-.12,.34,1.45,.8,0],l:[-.12,.34,1.45,.8,0],b:[.1+.3*Math.sin(t*2.6)+.04*k,0,.07*Math.sin(t*3.4)],h:[-.3+.07*k,0,.06],m:[.8+.2*k,1,0,.7]}}},
  palm:{i:'🤦',n:'Ой-йой',d:2.2,p:t=>({r:[-1.25,.12,2.25,.5,0],l:[.05,.12,.3,0,0],b:[.12,0,0],h:[.42,.16*Math.sin(t*5),0],m:[0,0,1,.1]})},
  come:{i:'🫴',n:'Кидай мені!',d:2,p:t=>{const c=.5+.5*Math.sin(t*10);return{r:[-1.05,.18,.45+1.05*c,0,0],l:[-1.05,.18,.45+1.05*c,0,0],b:[.12,0,0],h:[-.08*c,0,0],m:[.1,.8,0,.8]}}},
  flex:{i:'💪',n:'Сила',d:2.4,p:t=>{const c=eS(.5+.5*Math.sin(t*6));return{r:[0,1.5,.1,0,1.85+.45*c],l:[0,1.5,.1,0,1.85+.45*c],b:[-.08,.3*Math.sin(t*2.6),0],h:[0,.35*Math.sin(t*2.6),0],m:[0,.8,0,.2]}}},
  bow:{i:'🙇',n:'Уклін',d:2.2,legs:1,p:t=>{const k=eS(t/.6)*(1-eS((t-1.45)/.55));return{r:[-.5,.12,1.55,.95,0],l:[.35*k,.75,.15,0,0],b:[.95*k,0,0],h:[.3*k,0,0],dz:-.12*k,m:[0,.8,0,0]}}},
  dab:{i:'😎',n:'Деб',d:1.5,p:()=>({r:[-.35,2.05,0,0,0],l:[-1.75,.1,1.9,.75,0],b:[.1,-.12,.2],h:[.45,-.45,-.1],m:[0,.8,0,0]})},
  kiss:{i:'😘',n:'Поцілунок',d:2.2,aim:1,go:.78,fly:'💋',re:['kiss','kiss','kiss','bow','laugh'],say:'шле тобі поцілунок 😘',p:t=>{const o=eS((t-.62)/.24),k=eS((t-.3)/.12)*(1-o);return{r:[lerp(-1.18,-1.38,o),lerp(.02,.42,o),lerp(2.2,.3,o),lerp(.82,0,o),0],l:[.12,.3,.5,0,-.3*o],b:[lerp(.02,.15,o),lerp(.1,-.14,o),0],h:[lerp(.1,-.12,o)+.06*k,.1*o,.16*o],m:[.16*k,.9*o,.25*k,.5*o]}}},
  fak:{i:'🖕',n:'Фак',d:2.5,fist:1,aim:1,p:t=>{const o=eS((t-.3)/.13),u=t-.43,j=u>0?Math.exp(-u*7)*Math.sin(u*26)*.16:0,q=u>.55?Math.sin(clamp((u-.55)/.34,0,1)*Math.PI)**2:0,k=o-.45*q+j;return{r:[lerp(-.35,-1.42,k),lerp(.6,.95,k),lerp(2.25,1.2,k),0,0],l:[.3,.8,.35,0,-1.35],b:[lerp(-.13,.2,k),lerp(.25,-.2,k),0],h:[lerp(.05,-.2,k),.22*k,.13*k],m:[.25*o,.75*o,0,.95],fz:lerp(1.1,1.9,k),fs:o}}},
  flip:{i:'🤸',n:'Сальто',d:1.2,air:1,p:t=>{const j=clamp((t-.26)/.64,0,1),c=eS(t/.2)*(1-eS((t-.24)/.08))+eS((t-.86)/.07)*(1-eS((t-.96)/.22)),k=Math.sin(j*Math.PI),tk=eS(j/.22)*(1-eS((j-.72)/.26));
   const w=eS((t-.12)/.16)*(1-eS((t-.86)/.12)),a=[lerp(lerp(.7*c,-2.7*w,w),-.95,tk),.25,lerp(.2,1.1,tk),.2*tk,0];return{r:a,l:a,b:[.35*c+.3*tk,0,0],h:[.25*tk,0,0],dy:-.24*c+.62*k,rot:-Math.PI*2*eS(j),tuck:tk,fly:j>0&&j<1?1:0,m:[.4,1,0,.8]}}}},
 // удари музики, щоб танець потрапляв у ритм
 beat(t){const T=AU.TR[AU.tr],a=AU.el;if(!T||!a||a.paused)return t*1.55;const b=(a.currentTime-T[4])*T[3]/60;return T[3]>105?b/2:b},
 start(P,k,at,re){const E=this.L[k];if(!E||P.em&&P.em.E.pose&&P.em.t<(E.pose?SPC.M[P.em.k].hit+.15:P.em.E.d-.1))return;const sn=E.pose&&P.em&&P.em.E.pose?SPC.snap(P):null;if(P.em)this.end(P);P.emQ=null;const m=new THREE.Sprite(new THREE.SpriteMaterial({map:this.tex(k),transparent:true,depthWrite:false,opacity:0}));m.renderOrder=8;P.rig.g.add(m);P.em={k,E,t:0,w:0,lw:1,out:0,m,at:at&&at!=P?at:null,re};if(sn)Object.assign(P.em,sn);if(E.pose)m.visible=false;if(E.fist){const f=P.em.f=new THREE.Mesh(fistGeo(),new THREE.MeshStandardMaterial({color:C(P.rig.look.skin),roughness:.75,envMap:ENV,envMapIntensity:.42}));f.position.y=-.24;f.rotation.y=Math.PI;f.castShadow=true;f.visible=false;P.rig.b['armL+'].add(f)}
  if(k=='flip'&&AU.c)AU.noise(AU.c.currentTime+.25,.45,.16,700)},
 end(P){const e=P.em;if(!e)return;P.em=null;if(e.sc)SPC.rest(P);if(e.f){e.f.parent&&e.f.parent.remove(e.f);e.f.material.dispose();P.rig.b['hand+'].scale.setScalar(1)}e.m.parent&&e.m.parent.remove(e.m);e.m.material.dispose()},
 T:{},tex(k,ic=this.L[k].i){return this.T[ic]||(this.T[ic]=cvTex(128,128,x=>{x.fillStyle='#fff4da';x.beginPath();x.arc(64,58,52,0,7);x.fill();x.beginPath();x.moveTo(40,98);x.lineTo(50,126);x.lineTo(74,104);x.fill();x.font='66px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#1b2a2b';x.fillText(ic,64,63)}))},
 // скільки секунд до того, як цьому гравцеві знадобляться ноги
 free(P){const b=G.bag;if(P.air)return 0;if(b.st=='air'&&b.to==P.i&&!b.wild)return timeTo(b.p,b.v,.5);if(b.st=='stall'&&b.by==P.i)return 0;return 9},
 // голова й шия рахуються від свого попереднього кута, тож перед кроком повертаємо чистий
 pre(P){const s=P.emR;if(s){const b=P.rig.b;b.neck.rotation.copy(s[0]);b.head.rotation.copy(s[1]);P.emR=null}},
 up:new THREE.Quaternion(1,0,0,0),q:new THREE.Quaternion(),eu:new THREE.Euler(),
 mix(o,x,y,z,w){o.quaternion.slerp(this.q.setFromEuler(this.eu.set(x,y,z)),w)},
 post(P,dt){this.yaw(P,dt);
  if(P.emQ){const Q=P.emQ;if(this.free(P)>.95){this.start(P,Q.k);if(P.kind=='me')this.send(Q.k)}else if((Q.t-=dt)<0){P.emQ=null;if(P.kind=='me')pop('Сальто: підкинь сокс вище або віддай пас','low')}}
  const e=P.em;if(!e)return;const b=P.rig.b,R=P.rig,E=e.E;if(E.pose)e.t=SPC.time(e);else e.t+=dt;const fr=this.free(P),st=G.bag.st=='stall'&&G.bag.by==P.i;
  // сокс приймають тілом чи головою або нахил заважає удару: анімація поступається
  if(!E.air&&!E.pose&&(P.hd||st&&G.bag.s==0||E.legs&&fr<.4))e.out=1;
  if(e.t>E.d-.22)e.out=1;e.w=clamp(e.w+(e.out?-dt/.2:dt/.16),0,1);if(e.w<=0&&e.out){this.end(P);return}
  const w=E.air?1:eS(e.w),busy=P.air||P.feet[1].on||P.feet[-1].on||R.run&&R.run.w>.25;e.lw=damp(e.lw,busy?0:1,14,dt);const lw=E.air?1:w*e.lw,p=E.p(e.t,this.beat(e.t)),h=G.bag.st=='held'&&G.bag.by==P.i;
  P.emR=[b.neck.rotation.clone(),b.head.rotation.clone()];
  const mir=h&&!p.l; // сокс у руці «−», тож одноручні жести завжди робить друга
  for(const[s,a]of[[1,p.r],[-1,p.l]]){if(!a||s<0&&(h&&!E.air||P.thr>0)||mir&&s<0)continue;const k=s>0?'+':'-',aw=E.air?eS(e.t/.12)*(1-eS((e.t-E.d+.2)/.18)):w;this.mix(b['armU'+k],a[0],-s*a[3],s*a[1],aw);this.mix(b['armL'+k],-a[2],0,s*a[4],aw)}
  const c=p.b,tw=E.air?1:E.legs?lw:w*(busy?.6:1);b.spine.rotation.x+=c[0]*.5*tw;b.chest.rotation.x+=c[0]*.5*tw;b.spine.rotation.y+=c[1]*.5*tw;b.chest.rotation.y+=c[1]*.5*tw;b.spine.rotation.z+=c[2]*.5*tw;b.chest.rotation.z+=c[2]*.5*tw;
  const H=p.h;b.neck.rotation.x=lerp(b.neck.rotation.x,H[0]*.4,w);b.head.rotation.x=lerp(b.head.rotation.x,H[0]*.6,w);b.neck.rotation.y=lerp(b.neck.rotation.y,H[1]*.4,w);b.head.rotation.y=lerp(b.head.rotation.y,H[1]*.6,w);b.head.rotation.z=H[2]*w;
  let hop=0;if(p.dy||p.dx||p.dz||p.rot){const hp=b.hips;hop=p.fly?p.dy:0;hp.position.x+=(p.dx||0)*lw;hp.position.z+=(p.dz||0)*lw;hp.position.y+=(p.dy||0)*lw;
   if(p.rot)hp.quaternion.multiply(this.q.setFromAxisAngle(X1,p.rot));
   for(const s of[1,-1]){const F=R.f[s],k=s>0?'+':'-';if(p.fly){const t=p.tuck;b['legU'+k].quaternion.setFromEuler(this.eu.set(-1.95*t-.12*(1-t),0,s*.06));b['legL'+k].quaternion.setFromEuler(this.eu.set(2.05*t+.2*(1-t),0,0));b['foot'+k].quaternion.setFromEuler(this.eu.set(.5,0,0));const m=R.blob[s];if(m)m.material.opacity*=clamp(1-hop*1.3,.15,1)}
    else{const an=F.an.clone();if(p.up){an.y+=p.up[s>0?0:1]*lw}R.leg(s,an,F.pole,F.q)}}}
  if(E.pose)SPC.pose(P,e);
  if(R.fm)for(let i=0;i<4;i++){const v=lerp(R.mo[i],p.m[i],w);for(const q of R.fm)q.morphTargetInfluences[i]=v}
  if(e.k=='clap'&&AU.c&&AU.on){const n=Math.floor((e.t*20+Math.PI*1.5)/(Math.PI*2));if(n!=e.cn){e.cn=n;AU.noise(AU.c.currentTime,.05,P.kind=='bot'?.09:.22,1700)}}
  // палець прямо вгору, тильний бік кисті до того, кому показують, хоч як зігнута рука
  if(e.f){const v=w>.35;e.f.visible=v;e.f.scale.setScalar(p.fz*(.6+.4*w));{const q=this.q.identity();for(const n of['hips','spine','chest','armU+','armL+'])q.multiply(b[n].quaternion);e.f.quaternion.identity().slerp(q.invert().multiply(this.up),p.fs*.92)}b['hand+'].scale.setScalar(v?.2:1)}
  if(e.at&&!e.shot&&(E.go?e.t>E.go:p.fs>.9)){e.shot=1;this.shoot(P,e)}
  const pu=eS(e.t/.18);e.m.material.opacity=E.air?1-eS((e.t-E.d+.25)/.25):w;e.m.scale.setScalar(.34*(.6+.4*pu+.12*Math.sin(Math.PI*clamp(e.t/.3,0,1))));e.m.position.set(P.tw>.5?-.36:.36,2.0+.02*Math.sin(e.t*4),0)},
 // тіло розвертається до того, кому адресовано; якщо сокс уже летить у ноги, повертається до гри
 yaw(P,dt){const e=P.em,Q=e&&e.at;let a=0;if(Q&&!e.out&&G.ps.includes(Q)&&this.free(P)>.4&&!P.feet[1].on&&!P.feet[-1].on&&!P.hd){const p=P.pos,q=Q.pos;a=Math.atan2(q.x-p.x,q.z-p.z)-P.ry-Math.PI*P.tw;a=Math.atan2(Math.sin(a),Math.cos(a))}P.ey=damp(P.ey||0,a,12,dt)},
 // значок летить від кулака просто в того, кому показали
 fx:[],shoot(P,e){const Q=e.at;if(!G.ps.includes(Q))return;const m=new THREE.Sprite(new THREE.SpriteMaterial({map:this.tex(e.k,e.E.fly),transparent:true,depthWrite:false}));m.renderOrder=9;scene.add(m);const a=e.f?e.f.getWorldPosition(V()).add(V(0,.12,0)):P.rig.b['hand+'].getWorldPosition(V());m.position.copy(a);this.fx.push({m,a,P,Q,k:e.k,re:e.re,t:0});if(AU.c)e.k=='kiss'?AU.noise(AU.c.currentTime,.07,.3,2600):AU.noise(AU.c.currentTime,.22,.2,1100)},
 fly(dt){for(const f of this.fx){f.t+=dt;if(f.up){const u=f.t/f.up;if(u<0)continue;f.m.position.set(f.a.x+Math.sin(f.t*5+f.s)*.07+f.s*.16*u,f.a.y+.75*u,f.a.z);f.m.scale.setScalar(.16*eS(u*5));f.m.material.opacity=1-eS((u-.6)/.4);if(u>1)this.kill(f);continue}const u=clamp(f.t/.5,0,1),h=f.t-.5,z=f.Q.pos.setY(1.62+f.Q.jy);z.addScaledVector(f.a.clone().sub(z).setY(0).normalize(),.3);f.m.position.lerpVectors(f.a,z,u);f.m.position.y+=.35*Math.sin(u*Math.PI);f.m.scale.setScalar(h<0?.3+.12*u:.42+.5*eS(h/.12));f.m.material.opacity=h<.18?1:1-eS((h-.18)/.3);if(h>=0&&!f.hit){f.hit=1;this.got(f)}if(h>.5)this.kill(f)}if(this.fx.some(f=>f.x))this.fx=this.fx.filter(f=>!f.x)},
 kill(f){f.x=1;scene.remove(f.m);f.m.material.dispose()},
 // долетіло: відповідає саме той, кому показали
 got(f){const{P,Q}=f;if(!G.ps.includes(Q))return;Q.rig.nod=.3;const E=this.L[f.k];if(AU.c)AU.noise(AU.c.currentTime,.09,.3,f.k=='kiss'?1900:500);if(f.k=='kiss')this.hearts(Q);if(Q.kind=='me'){pop(P.name+' '+(E.say||'показує тобі '+E.i),'low');buzz(30)}else if(Q.kind=='bot'&&!f.re)this.say(Q,this.one(E.re||['fak','fak','fak','palm','laugh']),P,.3,1)},
 // сердечка над тим, кого поцілували
 HT:null,hearts(Q){const t=this.HT||(this.HT=cvTex(64,64,x=>{x.fillStyle='#e8325a';x.beginPath();x.moveTo(32,56);x.bezierCurveTo(-8,28,10,2,32,18);x.bezierCurveTo(54,2,72,28,32,56);x.fill()}));for(let i=0;i<5;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:0}));m.scale.setScalar(.001);m.renderOrder=9;scene.add(m);this.fx.push({m,a:Q.pos.setY(1.68+Q.jy),s:i-2,up:1.2,t:-i*.09})}},
 one:a=>a[Math.random()*a.length|0],
 say(q,k,at,d=0,re){q.emL={k,at,re,t:G.now+d+Math.random()*.25}},
 send(k,at){if(net())ON.room.presence({e:[k,++this.n,at?at.peer:'']}).catch(()=>{})},
 // мій вибір; боти поруч інколи відповідають
 mine(k,at){const P=G.ps[G.me],E=this.L[k];if(!P||!E||G.pause)return;if(E.pose)return;const O=G.ps.filter(q=>q!=P);if(E.aim&&!at&&O.length){if(O.length>1){this.who(k);return}at=O[0]}if(k=='come'&&!at)at=G.ps[G.bag.by];if(E.air&&this.free(P)<.95){P.emQ={k,t:4};return}this.start(P,k,at);this.send(k,at);pop(E.aim&&at?E.i+' → '+at.name:E.n,'low');if(E.aim)return;
  if(!net()){const B=G.ps.filter(q=>q.kind=='bot'&&!q.em),r={hi:'hi',clap:'bow',dance:'dance',laugh:'laugh',palm:'laugh',flex:'clap',bow:'clap',dab:'clap',flip:'clap'}[k];if(r)B.sort(()=>Math.random()-.5).slice(0,k=='dance'||k=='hi'?2:1).forEach((q,i)=>this.say(q,r,P,.6+i*.45))}},
 // кому: імена зʼявляються в тій самій панелі, зліва направо, як у колі
 who(k){const e=$('emp'),L=[...$('chips').children];e.classList.add('who');for(const c of L){const b=document.createElement('button');b.className='nm';b.dataset.i=c.dataset.i;b.append(...[...c.childNodes].map(n=>n.cloneNode(true)));this.tap(b,()=>{const Q=G.ps[+b.dataset.i];this.open(0);if(Q)this.mine(k,Q)});e.append(b)}this.open(1)},
 net(P,e){const id=P.peer,o=this.seen[id],n=Array.isArray(e)?+e[1]||0:0;this.seen[id]=n;if(o===undefined||n==o||!n||!Object.hasOwn(this.L,e[0]))return;this.start(P,e[0],G.ps.find(q=>q.peer===e[2]))},
 // бот у спільному колі: рухає ним той, хто створив коло, решта бачить
 netB(p,e){const id='b/'+p,o=this.seen[id],n=Array.isArray(e)?+e[3]||0:0;this.seen[id]=n;if(o===undefined||n==o||!n||!Object.hasOwn(this.L,e[1]))return;const P=G.ps.find(q=>q.peer===e[0]);if(P&&P.kind=='net'&&String(P.peer).startsWith('b:'))this.start(P,e[1],G.ps.find(q=>q.peer===e[2]))},
 // боти самі: хак святкують, на падіння реагують
 mood(ev,i=-1){if(!['circle','pass','online'].includes(G.mode))return;const B=G.ps.filter(q=>q.kind=='bot'&&!q.em&&!q.emL&&q!=G.ps[i]);const A=G.ps[i],own=A&&A.kind=='bot',R=Math.random(),q=B[Math.random()*B.length|0];
  if(ev=='drop'){if(own){if(R<.75)this.say(A,this.one(['palm','palm','palm','bow']),null,.45);if(q&&Math.random()<.4)this.say(q,'laugh',A,.9)}else if(q&&R<.5)this.say(q,this.one(['laugh','palm']),A,.6);return}
  if(G.now-(this.lm??-9)<6)return;let k='';if(ev=='hack')k=R<.65&&this.one(['dance','clap','flex','dab']);else if(ev=='epic'){if(own){if(R<.35&&!A.em){this.lm=G.now;this.say(A,this.one(['dab','flex']),null,.7)}return}k=R<.65&&this.one(['clap','clap','clap','bow'])}else if(ev=='rally')k=R<.6&&'clap';else if(ev=='wait')k=R<.7&&'come';
  if(k&&q){this.lm=G.now;this.say(q,k,A&&!own?A:null,ev=='wait'?0:.95)}},
 tick(dt){this.fly(dt);SPC.tick(dt);const b=G.bag;if(b.st!='held')this.wt=0;else if(b.t>5&&!this.wt&&G.ps[b.by]?.kind=='me'){this.wt=1;this.mood('wait',b.by)}
  for(const P of G.ps){const l=P.emL;if(l&&G.now>=l.t){P.emL=null;if(!this.L[l.k].legs||this.free(P)>1.2){this.start(P,l.k,l.at,l.re);if(net()&&P.kind=='bot')ON.room.presence({eb:[P.peer,l.k,l.at?l.at.peer:'',++this.n]}).catch(()=>{})}}}},
 open(v){const e=$('emp');if(!v||!e.classList.contains('who')||!e.querySelector('.nm')){e.classList.remove('who');e.querySelectorAll('.nm').forEach(b=>b.remove())}e.hidden=!v;$('emb').setAttribute('aria-expanded',!!v);clearTimeout(this.ct);if(v)this.ct=setTimeout(()=>this.open(0),6000)},
 show(m){this.open(0);SPC.clear();SPC.btn();this.fx.forEach(f=>this.kill(f));this.fx=[];$('emb').hidden=!['solo','circle','online','pass'].includes(m)},
 // pointerdown, а не click: другий палець у цей час може тримати ногу, і click тоді не приходить
 tap(b,f){b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();AU.init();f()});b.addEventListener('click',e=>{if(!e.detail)f()})},
 init(){
  for(const k in this.L){if(this.L[k].pose)continue;const b=document.createElement('button');b.textContent=this.L[k].i;b.dataset.k=k;b.setAttribute('aria-label',this.L[k].n);this.tap(b,()=>{this.open(0);this.mine(k)});$('emp').append(b)}
  this.tap($('emb'),()=>this.open($('emp').hidden))}};
