const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),X1=V(1,0,0),Z1=V(0,0,1);
// дим: цівка від кінчика й видих час від часу; живе у світі, тож тягнеться слідом
let SMT=null;const smokeTex=()=>SMT||(SMT=cvTex(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.45,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}));
class Smoke{constructor(rig){this.r=rig;this.n=0;this.t=0;this.b=2.5;this.q=[];this.p=V();for(let i=0;i<26;i++){const m=new THREE.SpriteMaterial({map:smokeTex(),transparent:true,depthWrite:false,opacity:0,color:C('#f3ece2')}),s=new THREE.Sprite(m);s.visible=false;rig.g.add(s);rig.mats.push(m);this.q.push({s,w:V(),v:V(),a:9,l:1,r:1,o:0})}}
 puff(w,v,l,r,o){const k=this.q[this.n++%26];k.w.copy(w);k.v.copy(v);k.a=0;k.l=l;k.r=r;k.o=o;k.f=Math.random()*6;k.s.visible=true}
 tick(dt){if(dt<=0)return;const g=this.r.g;this.t-=dt;this.b-=dt;g.updateMatrixWorld(true);if(this.t<=0){this.t=.13;this.r.tip.getWorldPosition(this.p);this.puff(this.p,V((Math.random()-.5)*.02,.15,(Math.random()-.5)*.02),1.9,.05,.4)}
  if(this.b<=0){if(this.b<-.45)this.b=5+Math.random()*4;if(Math.random()<dt*16){this.r.lipP.getWorldPosition(this.p);const d=V(0,.05,1).transformDirection(this.r.H.matrixWorld);this.puff(this.p,d.multiplyScalar(.42),1.5,.13,.34)}}
  this.r.tip.material.color.setRGB(1,.16+.12*Math.sin(this.r.t*3),.02);const i=this._i||(this._i=new THREE.Matrix4());i.copy(g.matrixWorld).invert();
  for(const k of this.q){if(!k.s.visible)continue;k.a+=dt;const t=k.a/k.l;if(t>=1){k.s.visible=false;continue}k.v.y=damp(k.v.y,.2,2,dt);k.v.x=damp(k.v.x,Math.sin(k.a*4+k.f)*.05,1.6,dt);k.v.z=damp(k.v.z,0,1.6,dt);k.w.addScaledVector(k.v,dt);k.s.position.copy(k.w).applyMatrix4(i);k.s.scale.setScalar(.012+k.r*Math.sqrt(t)*1.7);k.s.material.opacity=k.o*Math.min(1,t*9)*(1-t)**1.4}}}
let BLOBG=null,BLT=null;const blobTex=()=>BLT||(BLT=cvTex(64,64,x=>{const g=x.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.4,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}));
// джинсовка: кілька вершин тягнулися за чужою кісткою
const mend=r=>{r.g.traverse(m=>{if(!m.isSkinnedMesh||!m.geometry.index)return;const G=m.geometry,I=G.index.array,q=G.attributes.position,si=G.attributes.skinIndex,sw=G.attributes.skinWeight,n=q.count;if(G._md)return;G._md=1;const side=i=>{const c=r.skl.bones;let a=0;for(let k=0;k<4;k++){const b=c[si.array[i*4+k]],w=sw.array[i*4+k];if(b==r.b['armL+']||b==r.b['hand+'])a+=w;else if(b==r.b['armL-']||b==r.b['hand-'])a-=w}return a};
 const key=new Map(),id=new Int32Array(n);for(let i=0;i<n;i++){const k=[q.getX(i),q.getY(i),q.getZ(i)].map(v=>Math.round(v*5e3)).join();if(!key.has(k))key.set(k,i);id[i]=key.get(k)}
 const nb=new Map(),ad=(a,b)=>{a=id[a];b=id[b];if(a==b)return;if(!nb.has(a))nb.set(a,new Set());nb.get(a).add(b)};for(let i=0;i<I.length;i+=3)for(const[a,b]of[[0,1],[1,2],[2,0]]){ad(I[i+a],I[i+b]);ad(I[i+b],I[i+a])}
 for(let it=0;it<8;it++){const A=new Map();for(const v of nb.keys())A.set(v,side(v));for(const[v,N]of nb){const L=[...N].sort((a,b)=>A.get(a)-A.get(b)),md=L[L.length>>1];if(Math.abs(A.get(v)-A.get(md))>.22){for(let k=0;k<4;k++){si.array[v*4+k]=si.array[md*4+k];sw.array[v*4+k]=sw.array[md*4+k]}}}}
 for(let i=0;i<n;i++)if(id[i]!=i)for(let k=0;k<4;k++){si.array[i*4+k]=si.array[id[i]*4+k];sw.array[i*4+k]=sw.array[id[i]*4+k]}si.needsUpdate=sw.needsUpdate=true})};
class Rig{
 constructor(L,o={}){this.look=L=o.raw?L:{...DEF,...L};this.heel=L.shoe=='heel';this.g=new THREE.Group();this.own=[];this.tex=[];this.mats=[];const b=this.b=makeBones();const nh=o.only&&o.only.length&&!o.headOnly;let H;if(nh){H=new THREE.Group();this.lids=[];this.eyes=[];this.uS={value:V()};this.skinM=skinMat({color:C(L.skin)},{skin:1});this.topY=.3}else H=buildHead(L,this);b.head.add(H);poseBind(b,1);
  this.g.add(b.hips);this.g.updateMatrixWorld(true);const skl=new THREE.Skeleton(BN.map(n=>b[n]),BIND.inv);this.skl=skl;
  if(!o.headOnly){const cloth=(pat,a,c2,pr,hem)=>{const t=patTex(pat,a,c2);this.tex.push(t);let p=null;if(pr){p=printTex(pr,c2,a);this.tex.push(p)}return skinMat({roughness:.9,envMapIntensity:.4},{cloth:{tex:t,print:p,hem,halo:pr&&['dots','check','sailor','wide'].includes(pat)?new THREE.Vector4(...C(a).toArray(),1):null}})};
   const M={skin:()=>this.skinM,top:()=>cloth(L.pat,L.top,L.top2,L.print,TP[L.toph].hem),trim:()=>skinMat({color:C(TP[L.toph].u?L.top2:L.toph=='hoodie'||L.pat=='plain'&&!L.print?mixH(L.top,'#000000',.1):L.top2),roughness:.9}),bot:()=>cloth(L.bpat,L.shorts,L.shorts2,0,L.both=='skirt'?.565:.88-BT[L.both].l*.995),under:()=>skinMat({color:C(mixH(L.toph=='dress'?L.top:L.shorts,'#000000',.35)),roughness:.9}),misc:()=>skinMat({vertexColors:true,roughness:.62})};
   const put=(g,m)=>{const s=new THREE.SkinnedMesh(g,m);s.castShadow=s.receiveShadow=true;s.frustumCulled=false;s.bind(skl,new THREE.Matrix4());this.g.add(s);if(!this.mats.includes(m))this.mats.push(m);return s};
   for(const[k,g]of bodyParts(L))if(!nh||o.only.includes(k))put(g(),M[k]());if(L.tat&&!nh){const t=tatTex(L.tat);this.tex.push(t);const s=put(tatGeo(L.build),new THREE.MeshStandardMaterial({map:t,transparent:true,opacity:.78,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));s.castShadow=false}}
  poseBind(b,0);
  this.sk=new THREE.SkeletonHelper(b.hips);this.sk.material.depthTest=false;this.sk.material.linewidth=2;this.sk.visible=false;this.sk.frustumCulled=false;
  this.joints=[];const jg=new THREE.SphereGeometry(.017,8,6),jm=new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false,transparent:true});for(const n of BN){const j=new THREE.Mesh(jg,jm);j.renderOrder=9;j.visible=false;b[n].add(j);this.joints.push(j)}
  if(L.toph=='denim'&&!nh&&!o.headOnly)mend(this);
  if(this.tip&&!o.raw)this.smoke=new Smoke(this);
  // м'яка тінь під кожною стопою, густішає, коли стопа торкається землі
  this.blob={};if(!o.raw)for(const s of[1,-1]){const m=new THREE.Mesh(BLOBG||(BLOBG=new THREE.PlaneGeometry(.3,.42).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:blobTex(),transparent:true,depthWrite:false,opacity:0,color:C('#3a1c0a')}));m.renderOrder=1;this.g.add(m);this.mats.push(m.material);this.blob[s]=m}
  // стан анімації
  this.f={};for(const s of[1,-1])this.f[s]={q:new THREE.Quaternion(),pole:V(0,0,1),an:V(s*LX,.075,0),plant:null,step:null,surf:'',lift:0};
  this.arm={1:{x:0,z:.12,e:.25},'-1':{x:0,z:.12,e:.25}};this.lean=V();this.hy=0;this.hx=0;this.sway=V();this.swv=V();this.lastHead=null;this.t=Math.random()*9;this.look3=null;this.cheer=0;this.blink=1;this.nod=0;this.nz0=Math.random()*6}
 skeleton(on){this.sk.visible=on;for(const j of this.joints)j.visible=on;for(const m of this.mats){if(m._t==null){m._t=m.transparent;m._o=m.opacity}m.transparent=on||m._t;m.opacity=on?m._o*.4:m._o;m.needsUpdate=true}}
 dispose(){for(const g of this.own)g.keep||g.dispose();for(const t of this.tex)t.keep||t.dispose();for(const m of this.mats)m.dispose();this.skl.dispose();this.sk.geometry.dispose()}
 leg(s,an,pole,fq){const b=this.b,k=s>0?'+':'-';if(this.heel){an=V(0,HEEL.h,0).applyQuaternion(fq).add(an);fq=fq.clone().multiply(_q2.setFromAxisAngle(X1,HEEL.a));b['toe'+k].rotation.x=-HEEL.a}const hq=b.hips.quaternion;const hip=V(s*LX,.88-HIPY,0).applyQuaternion(hq).add(b.hips.position);
  const d=an.clone().sub(hip);let L=d.length();d.divideScalar(L||1);L=clamp(L,.34,THIGH+SHIN-.004);
  const c=(THIGH*THIGH+L*L-SHIN*SHIN)/(2*THIGH*L),sn=Math.sqrt(Math.max(0,1-c*c));
  // нога високо спереду: коліно дивиться вгору, інакше стегно перекручується
  pole=pole.clone();pole.y+=1.1*Math.max(0,d.z)*ss(-.85,-.2,d.y);let x=pole.cross(d);if(x.lengthSq()<1e-5)x.set(1,0,0);x.normalize();const pp=d.clone().cross(x).normalize();
  const kv=d.clone().multiplyScalar(THIGH*c).addScaledVector(pp,THIGH*sn),av=d.clone().multiplyScalar(L);
  const basis=(dir,out)=>{const y=dir.clone().normalize().negate(),z=x.clone().cross(y);return out.setFromRotationMatrix(_m.makeBasis(x,y,z))};
  const tq=basis(kv,new THREE.Quaternion()),sq=basis(av.clone().sub(kv),new THREE.Quaternion());
  b['legU'+k].quaternion.copy(hq).invert().multiply(tq);b['legL'+k].quaternion.copy(tq).invert().multiply(sq);b['foot'+k].quaternion.copy(sq).invert().multiply(fq)}
 // feet: {1:{on,x,y,z,surf},-1:{…}} у локальних координатах тіла; pos/ry — куди стало тіло
 update(dt,feet,pos,ry,o={}){this.t+=dt;const b=this.b,g=this.g;const jy=o.jy||0;g.position.set(pos.x,jy,pos.z);g.rotation.y=ry;
  const cs=Math.cos(ry),sn=Math.sin(ry),toL=p=>V((p.x-pos.x)*cs-(p.z-pos.z)*sn,p.y,(p.x-pos.x)*sn+(p.z-pos.z)*cs),toW=p=>V(pos.x+p.x*cs+p.z*sn,p.y,pos.z-p.x*sn+p.z*cs);
  // біг: фаза кроку йде від швидкості тіла, руки махають навхрест до ніг
  const R=this.run||(this.run={p:pos.clone(),v:V(),ph:0,w:0});if(dt>.001){const v=pos.clone().sub(R.p).divideScalar(dt);v.y=0;if(v.length()>6)v.set(0,0,0);R.v.lerp(v,1-Math.exp(-14*dt));R.p.copy(pos)}
  const sp=R.v.length(),rx=sp>.01?(R.v.x*cs-R.v.z*sn)/sp:0,rz=sp>.01?(R.v.x*sn+R.v.z*cs)/sp:0,rA=clamp(.12+.09*sp,.12,.34)*(1-.35*Math.abs(rx));R.w=damp(R.w,clamp((sp-.3)/.5,0,1),12,dt);const rw=R.w,fast=clamp((sp-.7)/1.3,0,1);R.ph=(R.ph+dt*Math.PI*sp/(2*rA))%(Math.PI*2);
  const gait=s=>{const p=(R.ph+(s>0?0:Math.PI))%(Math.PI*2);if(p<Math.PI)return{u:1-2*p/Math.PI,h:0};const t=p/Math.PI-1;return{u:-Math.cos(t*Math.PI),h:Math.sin(t*Math.PI)}};
  let lift=0,side=0,kn=0;const tgt={};
  for(const s of[1,-1]){const F=this.f[s],f=feet&&feet[s];let an,q=new THREE.Quaternion(),pole=V(s*.12,0,1);
   if(f&&f.on){const S=f.surf,sf=(y,a,m)=>y<a?y:a+(m-a)*(1-Math.exp(-(y-a)/(m-a))),kx=f.x*s,cp=f.swing?V(f.x,f.y,f.z):S=='knee'?V(s*clamp(kx,-.02,.3),sf(f.y,.82,.95),Math.max(.26,f.z)):V(f.x,S=='heel'?sf(f.y,.5,.66):sf(f.y,.52,.7),f.z);F.plant=null;F.step=null;
    if(S=='toe'){q.setFromAxisAngle(X1,-.12);an=cp.clone().add(V(0,-.075,-.115));pole.set(s*.15,0,1);if(f.swing){const w=f.swing;pole.lerp(V(s*.45,1.5,.35),w);q.setFromEuler(new THREE.Euler(-.12-.35*w,s*.25*w,0))}}
    else if(S=='heel'){q.setFromAxisAngle(X1,2.15);an=cp.clone().add(V(0,-.03,.085));pole.set(s*.12,-.25,1)}
    else if(S=='inside'){q.setFromAxisAngle(Z1,-s*1.4);an=cp.clone().add(V(0,-.055,-.05));pole.set(s*1,.1,.35)}
    else if(S=='clipper'){q.setFromAxisAngle(Z1,-s*1.35);an=cp.clone().add(V(0,-.055,-.03));pole.set(s*.9,0,.75)}
    else if(S=='outside'){q.setFromAxisAngle(Z1,s*1.25);an=cp.clone().add(V(0,-.055,-.05));pole.set(-s*.55,0,1)}
    else{q.setFromAxisAngle(X1,.55);an=cp.clone().add(V(0,-.45,-.13));pole.set(s*.1,.3,1)}
    F.lift=damp(F.lift,1,16,dt);lift=Math.max(lift,clamp(f.y/.7,0,1.2));side-=s;kn=f.y;
   }else if(o.air){ // у стрибку вільна нога підібрана, носок униз
    F.plant=null;F.step=null;const u=o.vy||0,k=1-Math.abs(u)**(u>0?.6:.85);an=o.spin?V(s*.045,.16,s*-.03):V(s*lerp(.085,.12,k),lerp(u>0?-.03:.03,.27,k),u>0?lerp(s>0?-.08:-.2,s>0?.04:-.24,k):lerp(s>0?.12:.03,s>0?.04:-.24,k));q.setFromAxisAngle(X1,o.spin?.5:lerp(u>0?.85:-.08,.55,k));F.lift=damp(F.lift,0,14,dt)
   }else{ // опорна/крокуюча нога
    const home=V(s*(.1+(o.wide||0)),.075,s*.02);const hw=toW(home);if(!F.plant){F.plant=toW(F.an);F.step={t:0,a:F.plant.clone()}}
    const oth=this.f[-s];if(!F.step&&F.plant.distanceTo(hw)>.13&&!(oth.step&&oth.step.t<.6)&&!(feet&&feet[-s]&&feet[-s].on&&F.plant.distanceTo(hw)<.3))F.step={t:0,a:F.plant.clone()};
    if(F.step){F.step.t+=dt/(F.step.a.y>.15?.1:.17);const t=Math.min(1,F.step.t),e=t*t*(3-2*t);F.plant.lerpVectors(F.step.a,hw,e);F.plant.y=lerp(F.step.a.y,.075,e)+Math.sin(t*Math.PI)*(F.step.a.y>.15?.02:.09);if(t>=1)F.step=null}
    an=toL(F.plant);if(rw>.02){const c=gait(s);if(feet&&feet[-s]&&feet[-s].on)c.h*=.3;const a=V(s*.085+rx*c.u*rA,.075+c.h*(.07+.13*fast),.01+rz*c.u*rA);an.lerp(a,rw);q.setFromAxisAngle(X1,rw*(c.h*(.35+.55*fast)*Math.max(0,rz+.3)-(c.u>.55&&rz>0?.22*(c.u-.55)/.45:0)));if(rw>.6){F.plant.copy(toW(an));F.step=null}}
    F.lift=damp(F.lift,0,14,dt)}
   const k=1-Math.exp(-(f&&f.on?46*clamp(1-(this.f[-s].an.y-.12)/.22,.08,1):26+34*rw)*dt);F.an.lerp(an,k);F.q.slerp(q,1-Math.exp(-24*dt));F.pole.lerp(pole,1-Math.exp(-20*dt));tgt[s]=an}
  // таз, хребет, голова
  const groove=Math.sin(this.t*4.0)*(o.groove??.012);this.hx=damp(this.hx,side*.045,12,dt);this.hy=damp(this.hy,-.045-.05*Math.min(1,lift)-(o.crouch||0)+.09*Math.min(0,this.lean.x)+(kn>.7?.03:0),14,dt);
  this.lean.x=damp(this.lean.x,lift*.16+(o.leanX||0)+rw*rz*(.05+.13*fast),9,dt);this.lean.z=damp(this.lean.z,-side*.13*lift+(o.leanZ||0)-rw*rx*.1,9,dt);const gu=gait(1).u*rw*(Math.abs(rz)>.35?rz:.35*(rz<0?-1:1)),bob=rw*(.012+.022*fast)*Math.cos(R.ph*2);
  this.nod=Math.max(0,this.nod-dt);const nd=this.nod>0?Math.sin(Math.PI*(1-this.nod/.3)):0;
  b.hips.position.set(this.hx,HIPY+(this.heel?HEEL.h:0)+this.hy+groove*.6+nd*.075+bob,-.01-lift*.03-Math.min(0,this.lean.x)*.16);b.hips.quaternion.setFromEuler(new THREE.Euler(this.lean.x*.25,side*lift*.18-gu*.12,-side*.05*lift+groove*(1-rw)));
  b.spine.rotation.set(this.lean.x*.7,0,this.lean.z*.6-groove);b.chest.rotation.set(this.lean.x*.6,-side*lift*.16+gu*.26,this.lean.z*.6-groove);
  for(const s of[1,-1])this.leg(s,this.f[s].an,this.f[s].pole,this.f[s].q);
  let hx=.05,hyw=0;if(o.look){const l=toL(o.look);l.y-=jy;hyw=clamp(Math.atan2(l.x,Math.max(.25,l.z)),-.9,.9);hx=clamp(-Math.atan2(l.y-1.6,Math.hypot(l.x,Math.max(.3,l.z))),-.75,.8)}if(o.head){hx=-.22;hyw=0}if(o.bal){hx=-.06;hyw=0}hx+=nd*.35;
  b.neck.rotation.x=damp(b.neck.rotation.x,(hx-this.lean.x)*.45,10,dt);b.head.rotation.x=damp(b.head.rotation.x,(hx-this.lean.x)*.5,10,dt);b.head.rotation.y=damp(b.head.rotation.y,hyw*.75,10,dt);b.neck.rotation.y=damp(b.neck.rotation.y,hyw*.25,10,dt);
  for(const s of[1,-1]){const m=this.blob[s];if(m){const a=this.f[s].an,h=Math.max(0,a.y+jy-.075);m.position.set(a.x,.014-jy,a.z+.035);m.scale.setScalar(1+h*1.2);m.material.opacity=.62*Math.exp(-h*5)}}
  // руки: баланс протилежною до ноги
  this.cheer=Math.max(0,this.cheer-dt);for(const s of[1,-1]){const A=this.arm[s],k=s>0?'+':'-',opp=side==s?1:.7;let z=.16+lift*.75*opp,x=-.12-lift*.35+Math.sin(this.t*4+s)*.05,e=.45+lift*.4,ad=11;
   if(rw>.02){const w=rw*(1-.6*Math.min(1,lift)),u=gu/Math.max(rw,.01)*s,am=.38+.42*fast;x=lerp(x,.02+u*am,w);z=lerp(z,.13+.06*fast,w);e=lerp(e,.5+.85*fast-u*.3,w);ad=11+17*w}
   if(o.bal||o.head){const w=o.bal?1:.7;z=.3+.1*w+.07*Math.sin(this.t*1.9+s*1.1);x=-.26-s*.07+.09*Math.sin(this.t*2.3+s*1.7);e=.85+.12*Math.sin(this.t*1.6+s);ad=8}const bk=clamp(-(o.leanX||0)/.62,0,1);if(bk>0){z=lerp(z,.52+.05*Math.sin(this.t*2+s),bk);x=lerp(x,.3+s*.06,bk);e=lerp(e,.8,bk);ad=9}if(o.air){z=o.spin?.12:.85;x=o.spin?-.75:-.45;e=o.spin?1.9:.55;ad=16;if(!o.spin){const u=o.vy||0,r=Math.max(0,u),f=Math.max(0,-u);z=lerp(lerp(1.2,.4,r),1.5,f);x=lerp(lerp(-.3,-2.6,r),-.15,f);e=lerp(.45,.25,f);ad=20}}else if(o.wind){z=.42;x=.95;e=.35;ad=16}else if(o.imp>.35){z=.75;x=-.55;e=.6;ad=14}if(o.shrug){z=.75;x=-.35;e=1.35}if(this.cheer>0){z=.5;x=-2.5+Math.sin(this.t*14+s)*.2;e=.5}
   if(o.hold&&s==-1){z=.12;x=-.75;e=1.05}if(o.throw&&s==-1){z=.1;x=-1.5;e=.25}
   A.x=damp(A.x,x,ad,dt);A.z=damp(A.z,z,ad,dt);A.e=damp(A.e,e,ad,dt);b['armU'+k].rotation.set(A.x,0,s*A.z);b['armL'+k].rotation.set(-A.e,0,s*-.1);b['hand'+k].rotation.x=-.1}
  // міміка: радість, подив, прикрість, зосередженість
  {const M=this.mo||(this.mo=[0,0,0,0,0,0]),j=clamp(this.cheer*3,0,1),sh=o.shrug?1:0,ft=o.focus?1:0,id=Math.max(0,Math.sin(this.t*.37+this.nz0))**6,wow=o.wow?1:0,tk=j*(.6+.4*Math.sin(this.t*17));
   const T=[Math.max(tk*.95,wow*.55,sh*.3),Math.max(j,id*.8),sh*(1-j),Math.max(j*.7,wow,sh*.9,id*.3),ft*(1-wow)*(1-j)*.75,o.puff?1:ft*.0];for(let i=0;i<6;i++){M[i]=damp(M[i],T[i],i==0?18:9,dt);if(this.fm)for(const q of this.fm)q.morphTargetInfluences[i]=M[i]}}
  // кліпання
  this.blink-=dt;if(this.blink<-.12)this.blink=1.5+Math.random()*3;{const c=this.blink<0,eo=sl(this.look,'eo'),up=c?.2:({long:-.52,wing:-.46}[this.look.lash]??-.48)-eo*.17,sq=this.mo[1]*.16+this.mo[4]*.14-this.mo[3]*.16,dn=c?.12:-.46-eo*.12+this.mo[1]*.2;for(const l of this.lids){l.up.rotation.x=damp(l.up.rotation.x,up+(c?0:sq),40,dt);l.dn.rotation.x=Math.PI-damp(Math.PI-l.dn.rotation.x,dn,40,dt)}const ey=clamp(hyw*.3,-.3,.3),ex=clamp((hx-.05)*.35,-.22,.22);for(const e of this.eyes){e.rotation.y=damp(e.rotation.y,ey,12,dt);e.rotation.x=damp(e.rotation.x,ex,12,dt)}}
  if(this.smoke)this.smoke.tick(dt);
  // інерція волосся
  const hw=V(0,1.6+this.hy+jy,0).add(pos);if(this.lastHead){const v=hw.clone().sub(this.lastHead).divideScalar(Math.max(dt,.004));const lx=v.x*cs-v.z*sn,lz=v.x*sn+v.z*cs;const ax=(-lx*.16-this.sway.x)*90-this.swv.x*9,az=(-lz*.16+v.y*.12-this.sway.z)*90-this.swv.z*9;this.swv.x+=ax*dt;this.swv.z+=az*dt;this.sway.x=clamp(this.sway.x+this.swv.x*dt,-.7,.7);this.sway.z=clamp(this.sway.z+this.swv.z*dt,-.7,.7)}this.lastHead=hw;
  const tilt=b.head.rotation.x+b.neck.rotation.x+this.lean.x;this.uS.value.set(clamp(this.sway.x,-.6,.6),0,clamp(tilt*.75+this.sway.z,-.3,.6))
 }}
