// ===== Основа: математика, каркас, варіанти вигляду =====
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), C=h=>new THREE.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const AX=.168, LX=.089; // плечовий і кульшовий суглоби від осі
const THIGH=.42, SHIN=.39, HIPY=.9;
const MAT={};const mat=(h,r=.85)=>MAT[h+r]||(MAT[h+r]=new THREE.MeshStandardMaterial({color:C(h),roughness:r}));
const BN=['hips','spine','chest','neck','head','armU+','armL+','hand+','armU-','armL-','hand-','legU+','legL+','foot+','toe+','legU-','legL-','foot-','toe-'];
const BP={hips:[null,0,HIPY,0],spine:['hips',0,1.04,0],chest:['spine',0,1.2,0],neck:['chest',0,1.42,0],head:['neck',0,1.49,.01]};
for(const [k,s] of [['+',1],['-',-1]]){
 BP['armU'+k]=['chest',s*AX,1.37,0];BP['armL'+k]=['armU'+k,s*AX,1.1,0];BP['hand'+k]=['armL'+k,s*AX,.86,0];
 BP['legU'+k]=['hips',s*LX,.88,0];BP['legL'+k]=['legU'+k,s*LX,.88-THIGH,0];BP['foot'+k]=['legL'+k,s*LX,.88-THIGH-SHIN,0];BP['toe'+k]=['foot'+k,s*LX,.045,.1];}
// ---------- шейдери: контрове світло, тканина за формою тіла, волосся, що гойдається ----------
let ENV=null;
function makeEnv(ren){const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(10,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=mix(vec3(.62,.4,.22),vec3(1.,.62,.36),smoothstep(-.25,.02,v.y));c=mix(c,vec3(.42,.46,.55),smoothstep(.05,.7,v.y));c+=vec3(5.,3.4,2.)*pow(max(dot(v,normalize(vec3(-.45,.7,.5))),0.),60.);c+=vec3(1.6,.8,.4)*pow(max(dot(v,normalize(vec3(.4,.25,-.9))),0.),12.);gl_FragColor=vec4(c,1.);}'})));
 const p=new THREE.PMREMGenerator(ren);ENV=p.fromScene(s,.02).texture;p.dispose()}
// o: rim [колір, сила], cloth {tex, scale, print}, sway uniform
function skinMat(p,o={}){const m=new THREE.MeshStandardMaterial({roughness:.8,envMap:ENV,envMapIntensity:.42,...p});const rim=C(o.rim||'#ffb27a'),rk=o.rk??.35;
 m.onBeforeCompile=s=>{s.uniforms.uRim={value:rim};s.uniforms.uRk={value:rk};s.uniforms.uSkin={value:o.skin?1:0};
  if(o.sway){s.uniforms.uSway=o.sway;s.vertexShader='attribute float sway;uniform vec3 uSway;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=uSway*sway;transformed.y+=dot(uSway,uSway)*sway*.45;')}
  let f=s.fragmentShader;
  if(o.cloth){s.uniforms.uTex={value:o.cloth.tex};s.uniforms.uPr={value:o.cloth.print||null};s.uniforms.uPk={value:o.cloth.print?1:0};s.uniforms.uSc={value:o.cloth.scale||1};
   s.vertexShader='attribute vec3 rest;attribute vec3 restn;varying vec3 vR;varying vec3 vRn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=rest;vRn=restn;');
   s.uniforms.uHalo={value:o.cloth.halo||new THREE.Vector4(0,0,0,0)};f='uniform vec4 uHalo;uniform sampler2D uTex;uniform sampler2D uPr;uniform float uPk;uniform float uSc;varying vec3 vR;varying vec3 vRn;\n'+f.replace('#include <color_fragment>',`vec3 an=abs(vRn);float wx=smoothstep(.55,.8,an.x);vec2 q1=vec2(vR.x,vR.y-1.1)*uSc,q2=vec2(vR.z+.25,vR.y-1.1)*uSc;vec3 tc=mix(texture2D(uTex,q1+.5).rgb,texture2D(uTex,q2+.5).rgb,wx);
   if(uPk>.5){vec2 pq=vec2((vRn.z>0.?1.:-1.)*vR.x,vR.y-1.225)/.23+.5;if(pq.x>0.&&pq.x<1.&&pq.y>0.&&pq.y<1.&&an.z>.25){vec4 pc=texture2D(uPr,pq);if(uHalo.w>.5)tc=mix(tc,uHalo.rgb,smoothstep(.04,.16,texture2D(uPr,pq,3.6).a)*(1.-smoothstep(.42,.5,max(abs(pq.x-.5),abs(pq.y-.5)))));tc=mix(tc,pc.rgb/max(pc.a,.01),pc.a);}}
   float wv=sin(vR.x*2100.)*sin(vR.y*2100.);diffuseColor.rgb*=tc*(1.+wv*.035);
   #include <color_fragment>`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {float hh=clothH(vR);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection;vec3 gg=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-gg);
   float hy=abs(vR.y-uHem-.02);diffuseColor.rgb*=1.-.22*smoothstep(.0016,.0006,hy)*step(.35,fract(atan(vR.x,vR.z)*38.));}`);
   // дрібні складки: гострі гребені, що ламаються й сходять нанівець
   f=`uniform float uHem;float rdg(float a){a=1.-abs(sin(a));return a*a*(1.5-.5*a);}
   float clothH(vec3 p){float x=p.x*(p.z<0.?-1.:1.)+p.z*.6,n=sin(p.y*7.+x*5.)*sin(x*9.-p.y*4.+1.3),m=smoothstep(-.35,.6,n),k=smoothstep(.5,-.4,n);return .003*m*rdg(p.y*21.+x*13.+1.4*sin(x*11.+p.y*5.))+.0024*k*rdg(p.y*17.-x*19.+1.2*sin(p.y*13.))+.0012*sin(x*70.+3.*sin(p.y*30.))*m;}
`+f;s.uniforms.uHem={value:o.cloth.hem??-1}}
  f='uniform vec3 uRim;uniform float uRk;uniform float uSkin;\n'+f.replace('#include <output_fragment>',`float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=uRim*fr*uRk*(.22+.5*diffuseColor.rgb);
   if(uSkin>.5){float lum=dot(reflectedLight.directDiffuse,vec3(.33));float dl=dot(diffuseColor.rgb,vec3(.33));float tm=smoothstep(0.,.25,lum/max(dl,.02))*(1.-smoothstep(.25,.8,lum/max(dl,.02)));outgoingLight+=diffuseColor.rgb*vec3(.34,.08,.03)*(tm*.55+.12);}
   #include <output_fragment>`);s.fragmentShader=f};
 m.customProgramCacheKey=()=>'sk'+(o.sway?1:0)+(o.cloth?1:0);return m}
// ---------- гладке ліплення: поверхня з формули (surface nets) ----------
const seg=(x,y,z,ax,ay,az,bx,by,bz,ra,rb)=>{const ux=bx-ax,uy=by-ay,uz=bz-az,px=x-ax,py=y-ay,pz=z-az;let t=(px*ux+py*uy+pz*uz)/(ux*ux+uy*uy+uz*uz);t=t<0?0:t>1?1:t;const dx=px-ux*t,dy=py-uy*t,dz=pz-uz*t;return Math.sqrt(dx*dx+dy*dy+dz*dz)-ra-(rb-ra)*t};
const smin=(a,b,k)=>{const h=k-Math.abs(a-b);return(a<b?a:b)-(h>0?h*h/(4*k):0)}, smax=(a,b,k)=>-smin(-a,-b,k);
// важкі сітки рахуються шматками: у редакторі між шматками гра встигає малювати кадри
let NJ=null,CK='',CN=0;const NEED={};
function nets(f,lo,hi,h){if(NJ){const k=CK+'#'+CN++;if(NJ.done[k])return NJ.done[k];NJ.k=k;NJ.g=netsG(f,lo,hi,h);throw NEED}const g=netsG(f,lo,hi,h);let r;do r=g.next();while(!r.done);return r.value}
function* netsG(f,lo,hi,h){const nx=Math.ceil((hi[0]-lo[0])/h)+1,ny=Math.ceil((hi[1]-lo[1])/h)+1,nz=Math.ceil((hi[2]-lo[2])/h)+1,g=new Float32Array(nx*ny*nz).fill(9),B=6,at=(i,j,k)=>i+nx*(j+ny*k);
 for(let K=0;K<nz;K+=B){yield;for(let J=0;J<ny;J+=B)for(let I=0;I<nx;I+=B){const c=f(lo[0]+(I+B/2)*h,lo[1]+(J+B/2)*h,lo[2]+(K+B/2)*h),far=Math.abs(c)>B*h*1.25+.012;const ie=Math.min(nx,I+B),je=Math.min(ny,J+B),ke=Math.min(nz,K+B);
  if(far){for(let k=K;k<ke;k++)for(let j=J;j<je;j++)for(let i=I;i<ie;i++)g[at(i,j,k)]=c;continue}
  for(let K1=K;K1<ke;K1+=3)for(let J1=J;J1<je;J1+=3)for(let I1=I;I1<ie;I1+=3){const c1=f(lo[0]+(I1+1)*h,lo[1]+(J1+1)*h,lo[2]+(K1+1)*h),f1=Math.abs(c1)>4.2*h+.006;for(let k=K1;k<Math.min(ke,K1+3);k++)for(let j=J1;j<Math.min(je,J1+3);j++)for(let i=I1;i<Math.min(ie,I1+3);i++)g[at(i,j,k)]=f1?c1:f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h)}}}
 const id=new Int32Array(nx*ny*nz).fill(-1),P=[],N=[],T=[];const co=new Float32Array(8);
 for(let k=0;k<nz-1;k++){yield;for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;for(let c=0;c<8;c++){const v=co[c]=g[at(i+(c&1),j+(c>>1&1),k+(c>>2))];if(v<0)m|=1<<c}if(m==0||m==255)continue;
  let sx=0,sy=0,sz=0,n=0;for(let a=0;a<8;a++)for(let b=0;b<3;b++){const q=a|1<<b;if(q==a||(m>>a&1)==(m>>q&1))continue;const t=co[a]/(co[a]-co[q]);sx+=(a&1)+(b==0?t:0);sy+=(a>>1&1)+(b==1?t:0);sz+=(a>>2)+(b==2?t:0);n++}
  let x=lo[0]+(i+sx/n)*h,y=lo[1]+(j+sy/n)*h,z=lo[2]+(k+sz/n)*h;// перший напрям беремо з кутів комірки задарма, точний рахуємо один раз
  let gx=co[1]+co[3]+co[5]+co[7]-co[0]-co[2]-co[4]-co[6],gy=co[2]+co[3]+co[6]+co[7]-co[0]-co[1]-co[4]-co[5],gz=co[4]+co[5]+co[6]+co[7]-co[0]-co[1]-co[2]-co[3],l=Math.hypot(gx,gy,gz)||1;const d=clamp(f(x,y,z),-h*.5,h*.5)/l,e=h*.35;x-=gx*d;y-=gy*d;z-=gz*d;
  gx=f(x+e,y,z)-f(x-e,y,z);gy=f(x,y+e,z)-f(x,y-e,z);gz=f(x,y,z+e)-f(x,y,z-e);l=Math.hypot(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;
  id[at(i,j,k)]=P.length/3;P.push(x,y,z);N.push(gx,gy,gz)}}
 yield;
 const q=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?T.push(a,c,b,b,c,d):T.push(a,b,c,b,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=g[at(i,j,k)]<0;
  if(s!=g[at(i+1,j,k)]<0)q(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j-1,k)],id[at(i,j,k)],!s);
  if(s!=g[at(i,j+1,k)]<0)q(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k-1)],id[at(i,j,k)],!s);
  if(s!=g[at(i,j,k+1)]<0)q(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i-1,j,k)],id[at(i,j,k)],!s)}
 return{P,N,T}}
// ---------- збірка шкірної сітки ----------
const SW=.72, SG=.1; // кут рук і ніг у позі ліплення
const SD=[Math.sin(SW),-Math.cos(SW)], LD=[Math.sin(SG),-Math.cos(SG)];
function weightsAt(x,y,z,top){const s=x<0?-1:1,ax=Math.abs(x),k=s>0?'+':'-',o=[];const px=ax-AX,py=y-1.37,a=px*SD[0]+py*SD[1],rx=px-a*SD[0],ry=py-a*SD[1],rad=Math.hypot(rx,ry,z);let arm=0;
 if(y>.95){arm=ss(-.062,.085,a)*(1-ss(lerp(.07,.1,ss(.1,.3,a)),lerp(.11,.15,ss(.1,.3,a)),rad));if(a>.1){const lim=AX+.66*a-.09;arm=lerp(arm,ss(lim-.02,lim+.012,ax),ss(.1,.19,a))}}
 if(arm>0){const e=ss(.225,.315,a),h=ss(.49,.525,a);o.push(['armU'+k,arm*(1-e)],['armL'+k,arm*e*(1-h)],['hand'+k,arm*e*h])}
 const r=1-arm;if(r>.001){const qx=ax-LX,qy=y-.88,l=qx*LD[0]+qy*LD[1];let leg=y<1?ss(-.06,.1,l):0;leg*=top==2?1:top?.75:lerp(ss(-.015,.035,ax),1,ss(.06,.16,l));
  if(leg>0&&top){const w=top==2?.075:.1,u=ss(-w,w,x);o.push(['legU+',r*leg*u],['legU-',r*leg*(1-u)])}else if(leg>0){const kn=ss(.36,.48,l),ft=ss(.785,.825,l);o.push(['legU'+k,r*leg*(1-kn)],['legL'+k,r*leg*kn*(1-ft)],['foot'+k,r*leg*kn*ft])}
  const t=r*(1-leg);if(t>0){const j=(c,w,A,B)=>{const u=ss(c-w,c+w,y);o.push([A,t*(1-u)],[B,t*u])};y<1.12?j(1.02,.08,'hips','spine'):y<1.33?j(1.22,.08,'spine','chest'):y<1.455?j(1.415,.035,'chest','neck'):j(1.49,.03,'neck','head')}}
 o.sort((a,b)=>b[1]-a[1]);return o.slice(0,4)}
// координати тканини: рукав «опущено», щоб смуги йшли рівно
function restOf(x,y,z,flat){if(flat)return[x,y,z];const s=x<0?-1:1,ax=Math.abs(x),px=ax-AX,py=y-1.37,a=px*SD[0]+py*SD[1],b=px*SD[1]*-1+py*SD[0],w=y>.95?ss(-.04,.05,a)*(1-ss(.1,.15,Math.abs(b))):0;return[s*lerp(ax,AX+b,w),lerp(y,1.37-a,w),z]}
class SkGeo{constructor(){this.p=[];this.n=[];this.c=[];this.r=[];this.rn=[];this.si=[];this.sw=[];this.i=[]}
 w(o){let t=0;for(const e of o)t+=e[1];for(let k=0;k<4;k++){const e=o[k];this.si.push(e?BN.indexOf(e[0]):0);this.sw.push(e?e[1]/(t||1):0)}}
 // сітка в позі ліплення; col(x,y,z,n)->Color
 body(m,col,rest,cull,top){const b=this.p.length/3,ok=cull&&[];for(let i=0;i<m.P.length;i+=3){const x=m.P[i],y=m.P[i+1],z=m.P[i+2],c=col(x,y,z);this.p.push(x,y,z);this.n.push(m.N[i],m.N[i+1],m.N[i+2]);this.c.push(c.r,c.g,c.b);if(rest){this.r.push(...restOf(x,y,z,rest==2));this.rn.push(m.N[i],m.N[i+1],m.N[i+2])}this.w(weightsAt(x,y,z,top));if(cull)ok.push(cull(x,y,z))}
  for(let i=0;i<m.T.length;i+=3){const[a,c,d]=[m.T[i],m.T[i+1],m.T[i+2]];if(cull&&ok[a]&&ok[c]&&ok[d])continue;this.i.push(b+a,b+c,b+d)}}
 // сітка в координатах кістки; mir — дзеркало для лівої
 local(m,bone,col,mir,wt){const M=BIND.m[bone],N=new THREE.Matrix3().setFromMatrix4(M),v=V(),b=this.p.length/3,s=mir?-1:1;for(let i=0;i<m.P.length;i+=3){const x=m.P[i],y=m.P[i+1],z=m.P[i+2],c=col(x,y,z);v.set(x*s,y,z).applyMatrix4(M);this.p.push(v.x,v.y,v.z);v.set(m.N[i]*s,m.N[i+1],m.N[i+2]).applyMatrix3(N);this.n.push(v.x,v.y,v.z);this.c.push(c.r,c.g,c.b);this.w(wt?wt(x,y,z):[[bone,1]])}
  for(let i=0;i<m.T.length;i+=3)mir?this.i.push(b+m.T[i],b+m.T[i+2],b+m.T[i+1]):this.i.push(b+m.T[i],b+m.T[i+1],b+m.T[i+2])}
 build(){const g=new THREE.BufferGeometry(),F=THREE.Float32BufferAttribute;g.setAttribute('position',new F(this.p,3));g.setAttribute('normal',new F(this.n,3));g.setAttribute('color',new F(this.c,3));if(this.r.length){g.setAttribute('rest',new F(this.r,3));g.setAttribute('restn',new F(this.rn,3))}g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.si,4));g.setAttribute('skinWeight',new F(this.sw,4));g.setIndex(this.i);return g}}
function makeBones(){const b={};for(const n of BN){const B=new THREE.Bone(),d=BP[n],p=d[0]&&BP[d[0]];B.name=n;B.position.set(d[1]-(p?p[1]:0),d[2]-(p?p[2]:0),d[3]-(p?p[3]:0));b[n]=B;if(p)b[d[0]].add(B)}return b}
const poseBind=(b,on)=>{for(const [k,s] of [['+',1],['-',-1]]){b['armU'+k].rotation.z=on?s*SW:0;b['legU'+k].rotation.z=on?s*SG:0}};
const BIND={};{const b=makeBones();poseBind(b,1);b.hips.updateMatrixWorld(true);BIND.m={};BIND.inv=BN.map(n=>{BIND.m[n]=b[n].matrixWorld.clone();return b[n].matrixWorld.clone().invert()})}
// ---------- тіло ----------
const BUILDS={slim:'Худорлява',mid:'Звичайна',fit:'Спортивна',big:'Міцна',curvy:'Округла',heavy:'Велика'};
const BD={slim:{h:.92,w:.93,c:.9,a:.84,l:.86,sh:-.008},mid:{h:1,w:1,c:1,a:.95,l:.98,sh:0},fit:{h:.98,w:.98,c:1.09,a:1.1,l:1.05,sh:.012,pec:1},big:{h:1.1,w:1.2,c:1.15,a:1.14,l:1.12,sh:.012},curvy:{h:1.1,w:.86,c:.92,a:.82,l:1.06,sh:-.014,bust:1},heavy:{h:1.2,w:1.42,c:1.18,a:1.18,l:1.2,sh:.008,belly:1}};
const TOR=[[.74,.1,.085,0,'h'],[.82,.146,.108,-.006,'h'],[.89,.158,.115,-.008,'h'],[.96,.152,.106,-.002,'w'],[1.04,.141,.098,.004,'w'],[1.13,.146,.103,.003,'c'],[1.23,.155,.109,0,'c'],[1.31,.147,.1,-.004,'c'],[1.37,.112,.078,-.008,'c'],[1.41,.064,.06,-.006,'n'],[1.45,.052,.054,.002,'n'],[1.54,.05,.053,.012,'n']];
const LUT={};function torLut(bd){if(LUT[bd])return LUT[bd];const B=BD[bd],n=176,o=new Float32Array(n*3);const K=TOR.map(k=>{const f=k[4]=='n'?1+(B.a-1)*.35:B[k[4]];return[k[0],k[1]*f,k[2]*(1+(f-1)*(B.belly&&k[4]=='w'?1.25:.85)),k[3]+(B.belly&&k[4]=='w'?.022:0)]});for(let i=0;i<n;i++){const y=.7+i*.005;let j=0;while(j<K.length-2&&K[j+1][0]<y)j++;const t=ss(K[j][0],K[j+1][0],y),u=clamp((y-K[j][0])/(K[j+1][0]-K[j][0]),0,1),e=t*.5+u*.5;for(let q=0;q<3;q++)o[i*3+q]=lerp(K[j][q+1],K[j+1][q+1],e)}return LUT[bd]=o}
// переріз трохи квадратніший за еліпс, як у справжнього торса
function torso(bd,x,y,z,LU){const L=LU||torLut(bd),B=BD[bd];let i=clamp((y-.7)/.005,0,174.99);const j=i|0,t=i-j;const rx=lerp(L[j*3],L[j*3+3],t),rz=lerp(L[j*3+1],L[j*3+4],t),zc=lerp(L[j*3+2],L[j*3+5],t);const qx=Math.abs(x/rx),qz=Math.abs((z-zc)/rz),pw=y<1.36?2.35:2,l=pw==2?Math.sqrt(qx*qx+qz*qz):Math.pow(Math.pow(qx,pw)+Math.pow(qz,pw),1/pw);let d=(l-1)*(l>.001?Math.sqrt(x*x+(z-zc)*(z-zc))/l:rz);d=Math.max(d,.74-y);if(LU)return d;
 if(y>1.1&&y<1.36&&z>0){if(B.pec)d=smin(d,seg(x,y,z,.035,1.262,.066,.09,1.275,.054,.036,.034),.04);if(B.bust)d=smin(d,seg(x,y,z,.058,1.225,.07,.062,1.215,.078,.05,.048),.03)}return d}
const armD=(bd,x,y,z,t=0)=>{const B=BD[bd],a=B.a,X=AX+B.sh*.5,p=(l)=>[X+SD[0]*l,1.37+SD[1]*l];if(!B.P){B.P=[p(0),p(.09),p(.2),p(.27),p(.345),p(.51)]}const P=B.P;let d=seg(x,y,z,P[0][0],P[0][1],0,P[1][0],P[1][1],0,.0485*a,.045*a);d=smin(d,seg(x,y,z,P[1][0],P[1][1],.004,P[3][0],P[3][1],0,.043*a,.034*lerp(1,a,.6)),.02);d=smin(d,seg(x,y,z,P[3][0],P[3][1],0,P[4][0],P[4][1],0,.035*lerp(1,a,.6),.037*a),.02);return smin(d,seg(x,y,z,P[4][0],P[4][1],0,P[5][0],P[5][1],0,.037*a,.0235),.02)-t};
const trap=(bd,x,y,z)=>seg(x,y,z,0,1.415,-.012,.142+BD[bd].sh,1.376,-.004,.05,.041*BD[bd].a);
const L0=[LX,.88],lp=(l,z=0,o=0)=>[L0[0]+LD[0]*l+o,L0[1]+LD[1]*l,z];
const legD=(bd,x,y,z)=>{const l=BD[bd].l,k=lerp(1,l,.7),q=(A,B,ra,rb)=>seg(x,y,z,A[0],A[1],A[2],B[0],B[1],B[2],ra,rb);let d=q(LP[0],LP[1],.082*l,.055*k);d=smin(d,q(LP[1],LP[2],.051*k,.048*k),.04);d=smin(d,q(LP[2],LP[3],.046*k,.0515*k),.045);return smin(d,q(LP[3],LP[4],.0505*k,.034),.05)};
const LP=[lp(.02,-.004),lp(.36,.006),lp(.44,.006),lp(.54,-.012),lp(.8,-.004)];
const bodyD=(bd,x,y,z)=>{x=Math.abs(x);let d=1;if(y>.7)d=torso(bd,x,y,z);if(y>1.24)d=smin(d,trap(bd,x,y,z),.05);if(y>.95)d=smin(d,armD(bd,x,y,z),y>1.24?.04:.012);if(y<1.02)d=smin(d,legD(bd,x,y,z),.05);return d};
const armA=(x,y)=>(Math.abs(x)-AX)*SD[0]+(y-1.37)*SD[1], legA=(x,y)=>(Math.abs(x)-LX)*LD[0]+(y-.88)*LD[1];
// ---------- одяг ----------
const TOPS={tee:'Футболка',over:'Оверсайз',tank:'Майка',long:'Лонгслів',hoodie:'Худі',shirt:'Гавайка',polo:'Поло',jersey:'Джерсі',crop:'Топ',jacket:'Олімпійка',denim:'Джинсовка',bomber:'Бомбер',puffer:'Пуховик',vest:'Жилетка',open:'Сорочка навстіж',dress:'Сукня'};
const BOTS={shorts:'Шорти',board:'Бордшорти',run:'Короткі',cargo:'Карго',jogger:'Джогери',jeans:'Джинси',wide:'Широкі штани',slimp:'Вузькі',flare:'Кльош',baggy:'Беггі',leg:'Легінси',skirt:'Спідниця'};
// s рукав, t товщина, hem низ, n виріз, dr наскільки вільно висить, w запас у поясі, c манжет
const TP={tee:{s:.185,t:.009,hem:.835,n:.088,dr:.85,w:.012,sr:.064},over:{s:.245,t:.013,hem:.78,n:.09,dr:1,w:.036,sr:.082},tank:{s:-.045,t:.008,hem:.84,n:.122,dr:.6,w:.006},long:{s:.485,t:.009,hem:.835,n:.084,dr:.8,w:.01,sr:.056,c:.036},hoodie:{s:.487,t:.018,hem:.8,n:.085,dr:1,w:.034,sr:.07,c:.041,rb:1},shirt:{s:.21,t:.011,hem:.8,n:.092,dr:1,w:.03,sr:.076,open:1},polo:{s:.18,t:.01,hem:.83,n:.08,dr:.8,w:.012,sr:.06},jersey:{s:.2,t:.011,hem:.79,n:.098,dr:1,w:.03,sr:.078},crop:{s:-.03,t:.008,hem:1.085,n:.112,dr:.1,w:0},jacket:{s:.488,t:.017,hem:.82,n:.08,dr:.95,w:.022,sr:.066,c:.041,rb:1},denim:{s:.48,t:.021,hem:.86,n:.088,u:.045,dr:.95,w:.022,sr:.066,c:.046},bomber:{s:.485,t:.024,hem:.84,n:.086,u:.03,dr:1,w:.032,sr:.066,c:.041,rb:1},puffer:{s:.48,t:.036,hem:.85,n:.084,u:.022,q:1,dr:1,w:.02,sr:.058,c:.044},vest:{s:-.03,t:.034,hem:.86,n:.088,u:.03,q:1,dr:1,w:.022},open:{s:.46,t:.016,hem:.775,n:.09,u:.06,dr:1,w:.034,sr:.07,c:.05},dress:{s:-.035,t:.008,hem:.5,n:.118,dr:.12,w:0}};
const fold=(x,y,z,a)=>{const w=Math.sin(y*38+Math.sin(x*17+z*9)*1.7+z*12)*.5+Math.sin(y*23-x*24+z*27)*.5;return w*a};
// тканина спадає з грудей: нижче не вужчає за тіло, а збирається лише на резинці
const CLT={};function clothLut(k,bd){const K=k+'|'+bd;if(CLT[K])return CLT[K];const T=TP[k],B=BD[bd],L=torLut(bd),n=176,o=new Float32Array(L);let R=0,Z=0,F=-9;for(let i=n-1;i>=0;i--){const y=.7+i*.005,rx=L[i*3],zf=L[i*3+1]+L[i*3+2],zb=L[i*3+1]-L[i*3+2];if(y>1.28)continue;const leg=y<1.12?ss(1.12,.87,y):0,x0=Math.max(rx,(LX+.108*B.l)*leg);let zf0=Math.max(zf,.108*B.l*leg)+(B.bust?.045*Math.exp(-(((y-1.215)/.05)**2)):0);R=Math.max(x0,R-.0002);F=Math.max(zf0,F-.0005);Z=Math.max(zb,.112*B.l*leg,Z-.0004);const loose=T.w*ss(1.27,1.0,y),rb=T.rb?ss(T.hem+.052,T.hem+.03,y):0;const hx=(LX+.1*B.l),a=lerp(lerp(x0,R,T.dr)+loose,hx,rb*.9),f=lerp(lerp(zf0,F,T.dr)+loose*.8,Math.max(zf0,.11*B.h),rb*.8),q=lerp(lerp(zb,Z,T.dr)+loose*.6,Math.max(zb,.108*B.l)+.004,rb*.8);o[i*3]=a;o[i*3+1]=(f+q)/2;o[i*3+2]=(f-q)/2}return CLT[K]=o}
const clothT=(k,bd,x,y,z)=>torso(bd,x,y,z,clothLut(k,bd));
// спідниця: заміряємо таз і стегна, далі вниз тканина лише ширшає, тож тіло крізь неї не проступає
const SKL={};function skirtLut(bd){if(SKL[bd])return SKL[bd];const o=[],q=(x,y,z)=>smin(torso(bd,x,y,z),legD(bd,x,y,z),.05),ray=(y,f)=>{let r=.3;while(r>.04&&f(r,y)>0)r-=.002;return r};let R=0,F=0,B=0;for(let i=0;i<=30;i++){const y=1.05-i*.01;R=Math.max(R,ray(y,(r,y)=>Math.min(q(r,y,0),q(r,y,-.03))));F=Math.max(F,ray(y,(r,y)=>Math.min(q(0,y,r),q(LX,y,r))));B=Math.max(B,ray(y,(r,y)=>Math.min(q(0,y,-r),q(LX,y,-r))));o.push([R,F,B])}return SKL[bd]=o}
function skirtD(bd,x,y,z,top,hem,fl,n){const L=skirtLut(bd),i=clamp((1.05-y)/.01,0,29.99),j=i|0,t=i-j,e=k=>lerp(L[j][k],L[j+1][k],t),u=clamp((.93-y)/(.93-hem),0,1.1),g=.012+fl*(u*.75+u*u*.25),a=Math.atan2(x,z);const rx=e(0)+g,rz=(z>0?e(1):e(2))+g*.92,qx=Math.abs(x/rx),qz=Math.abs(z/rz),l=Math.pow(qx**2.2+qz**2.2,1/2.2),w=Math.cos(a*n+Math.sin(a*2+1)*.7);
 let d=(l-1)*Math.min(rx,rz)*.94-w*(.0025+.0095*u)*ss(0,.25,u)-.0025*Math.cos(a*n*2+1.3)*u;d=smax(d,hem+.004*w-y,.006);return top?smax(d,y-top,.006):d}
function topD(k,bd,x,y,z){const T=TP[k];const X=x;if(k=='dress'){if(y<.86)return topD.raw=skirtD(bd,x,y,z,0,T.hem,.075,11)}x=Math.abs(x);if(y<.72)return .74-y;const hem=T.hem;
 let d=clothT(k,bd,x,y,z);if(T.dr<.3||y>1.1)d=smin(d,torso(bd,x,y,z)+.02*(T.dr<.3?0:ss(1.2,1.1,y)),.012);if(y>1.24)d=smin(d,trap(bd,x,y,z),.05);
 const lo=ss(1.2,.88,y)*T.dr;if(lo>0){const a=Math.atan2(X,z);d-=lo*(.0045*Math.sin(a*6+Math.sin(y*7+a)*1.1)+.003*Math.sin(a*11+y*13))*(T.rb?ss(hem+.03,hem+.09,y):1)}
 if(y>.8&&T.s>0){const a=armA(x,y),px=x-AX,py=y-1.37,rr=Math.hypot(px-a*SD[0],py-a*SD[1],z),B=BD[bd];
  // рукав: рівна труба з запасом, під ліктем ширша, на манжеті зібрана
  let r0=Math.max(.05*B.a+.004,lerp(.05*B.a+.006,T.sr*lerp(1,B.a,.7),ss(.0,.13,a)));if(T.s>.4){r0-=ss(.24,.47,a)*(T.sr*.2);if(T.c)r0=lerp(r0,T.c,T.rb?ss(.448,.462,a):ss(.36,.48,a)*.8);if(T.rb)r0+=.006*Math.exp(-(((a-.425)/.03)**2))}
  let ar=Math.min(a<.02?armD(bd,x,y,z)-.004:9,Math.max(rr-r0,-a));ar=smin(ar,armD(bd,x,y,z)-.003,.012);
  const an=Math.atan2(z,px*SD[1]*-1+py*SD[0]);if(a>.03)ar-=T.s>.4?.0042*ss(.05,.2,a)*Math.sin(a*52+Math.sin(an+a*8)*1.6)*(T.rb&&a>.45?0:1)+.003*Math.exp(-(((a-.27)/.05)**2))*Math.sin(a*115+an*1.4):.003*Math.sin(an*3+a*30)*ss(.05,.18,a);
  ar=smax(ar,a-T.s,.005);d=smin(d,ar,y>1.26?.05:lerp(.018,.05,ss(1.17,1.26,y)))}
 if(k=='dress'&&y<1.06)d=lerp(d,skirtD(bd,X,y,z,0,hem,.075,11)+T.t,ss(1.03,.9,y));
 d-=T.t;d+=fold(X,y,z,k=='dress'?.0014*ss(.88,1.05,y):.0026)*(ss(1.2,1.05,y)*.7+.15);
 if(T.q)d-=.007*Math.sqrt(Math.abs(Math.sin((T.s>0&&armA(x,y)>.02&&x>AX+.66*armA(x,y)-.1?armA(x,y):y)*3.1416/.062)))-.004;if(T.rb){const st=y<hem+.045&&armA(x,y)<.2?Math.sin(Math.atan2(X,z)*70):0;d+=.0008*st}
 if(T.s<=0){const px=x-AX-.02,py=y-1.355;d=smax(d,.088-T.s*.1-Math.sqrt(px*px+py*py*.62),.006);}
 d=smax(d,hem+(T.rb?0:.006*Math.cos(Math.atan2(X,z)*2))-y,.006);topD.raw=d;d=smax(d,y-1.44,.005);const nz=z-(T.n>.1?.045:.03),ny=y-(T.n>.1?1.475:1.468);d=smax(d,T.n-Math.sqrt(x*x+ny*ny*(T.n>.1?.8:1)+nz*nz),.006);
 if(T.u&&z>0)d=smax(d,T.u+Math.max(0,y-1.25)*.25+Math.max(0,1.1-y)*.06-x,.008);if(T.open&&z>0)d=smax(d,Math.max(0,y-1.275)*.42-x,.006);
 return d}
const ringD=(x,y,z,cy,cz,rx,rz,r,h,til=0)=>{const yy=y-cy-z*til,l=Math.hypot(x/rx,(z-cz)/rz),q=(l-1)*Math.min(rx,rz),e=Math.max(0,Math.abs(yy)-h);return Math.sqrt(q*q+e*e)-r};
function topExtra(k,bd,x,y,z){const ax=Math.abs(x);let d=1;if(TP[k].u){d=topD('tee',bd,x,y,z)+.001;if(k!='vest')d=smax(d,ax-.2,.004)}if(k=='dress'){if(y<.9||y>1.08)return 1;const q=topD(k,bd,x,y,z);return smax(smax(q-.0045,-q-.008,.003),Math.abs(y-.995)-.013,.004)}const D0=d;if(y>1.33){if(k=='hoodie'){d=ringD(x,y,z,1.432,-.028,.092,.088,.026,.004,-.42);d=smin(d,seg(x,y,z,0,1.40,-.105,0,1.32,-.125,.055,.035),.05);d=smax(d,.056-Math.hypot(x,z),.008)}else if(k=='polo'||k=='shirt')d=smax(ringD(x,y,z,1.425,-.004,.074,.07,.0055,.021,-.35),(z>.0?.016-ax:-1),.004);else if(k=='denim'||k=='open')d=Math.min(D0,smax(ringD(x,y,z,1.428,-.004,.083,.079,.0065,.021,-.35),z>0?.03-ax:-1,.004));else if(k=='bomber'||k=='puffer'||k=='vest')d=Math.min(D0,smax(ringD(x,y,z,1.436,-.002,.078,.076,.012,.02,-.2),z>0?.022-ax:-1,.004));else if(k=='jacket')d=ringD(x,y,z,1.438,.002,.068,.067,.008,.022,-.12);else if(k=='tee'||k=='long'||k=='over'||k=='jersey'){const T=TP[k],q=topD(k,bd,x,y,z),nz=z-(T.n>.1?.045:.03),ny=y-(T.n>.1?1.475:1.468),R=Math.sqrt(x*x+ny*ny*(T.n>.1?.8:1)+nz*nz)-T.n;d=smax(smax(topD.raw-.0035,-topD.raw-.012,.004),Math.abs(R-.006)-.0085,.004)}}
 if(k=='hoodie'&&y<1.12&&y>.86){const q=topD('hoodie',bd,x,y,z),f=q-.006;d=Math.min(d,smax(smax(f,-q-.012,.004),Math.max(ax-.085-(1.0-y)*.25,.9-y,y-1.04,-z),.012))}return d}
// l довжина, r радіуси: стегно, коліно, низ; t товщина
const BT={shorts:{l:.37,r:[.094,.1,.1],t:.007},board:{l:.44,r:[.092,.094,.094],t:.007},run:{l:.2,r:[.096,.108,.11],t:.006},cargo:{l:.43,r:[.096,.1,.1],t:.01,pk:1},jogger:{l:.775,r:[.094,.076,.06],t:.01,cuff:1},jeans:{l:.79,r:[.09,.069,.064],t:.006},wide:{l:.8,r:[.096,.094,.104],t:.007},slimp:{l:.775,r:[.086,.06,.048],t:.005},flare:{l:.8,r:[.087,.062,.108],t:.005},baggy:{l:.8,r:[.1,.095,.078],t:.012,pk:1},leg:{l:.775,r:0,t:.006},under:{l:.27,r:0,t:.005}};
// що насправді на ногах: під сукнею й спідницею короткі шорти
const legsOf=L=>L.toph=='dress'?'dress':L.both,underOf=L=>L.toph=='dress'||L.both=='skirt'?'under':L.both;
function botD(k,bd,x,y,z){const X=x;x=Math.abs(x);if(y>1)return y-.95;let d=torso(bd,x,y,z);
 if(k=='skirt')return y<.45?.5-y:skirtD(bd,X,y,z,.945,.565,.068,12);
 const B=BT[k],a=legA(x,y),l=BD[bd].l,lk=lerp(1,l,.75);let g=legD(bd,x,y,z);
 if(B.r){const px=x-LX,py=y-.88,rr=Math.hypot(px-a*LD[0],py-a*LD[1],z+.004*ss(.4,.6,a)),r=a<.42?lerp(B.r[0]*l,B.r[1]*lk,ss(-.05,.42,a)*.6+.4*clamp(a/.42,0,1)):lerp(B.r[1],B.r[2],clamp((a-.42)/.36,0,1))*lk,an=Math.atan2(z,px);
  let c=Math.max(rr-r,-a-.02);if(B.l>.6){const st=ss(.66,.77,a);c-=.0035*st*Math.sin(a*85+Math.sin(an)*1.5)+.003*Math.exp(-(((a-.43)/.07)**2))*Math.sin(a*62+an*1.2)+.0022*Math.sin(an*2+a*14)}else c-=.0035*ss(.05,.3,a)*Math.sin(an*4+a*9);g=smin(c,g-.003,.012)}
 if(B.pk)g=smin(g,Math.max(Math.abs(a-.27)-.055,Math.abs(z+.005)-.048,Math.abs(x-LX-B.r[0]*l-.012)-.016)-.006,.01);
 g=smax(g,a-B.l,.006);if(B.cuff)g=smin(g,Math.max(Math.abs(a-B.l+.005)-.022,legD(bd,x,y,z)-.011),.012);
 g=smax(g,-x+.003*ss(.79,.74,y),.012*ss(.82,.74,y)+.0001);
 d=smin(d,g,.035)-B.t;const cr=Math.exp(-(((y-.83)/.05)**2))*ss(.09,.0,x)*(z>0?1:.6);d+=.0028*cr*Math.sin(x*95+y*70);d+=fold(X,y,z+x,k=='leg'?.0006:.002);return smax(d,y-.945,.006)}
// ---------- кисть, стопа, взуття (координати кістки, правий бік) ----------
const handD=(x,y,z)=>{let d=seg(x,y,z,0,.03,0,0,-.012,0,.0235,.022);const qx=x*1.0;let p=Math.max(1e-9,0);const pz=z*.62,pp=seg(x*1.35,y,pz,0,-.03,.004,0,-.066,.0,.0215,.0235);d=smin(d,pp*.8,.02);
 const F=[[.0275,.05,.0092],[.0095,.058,.0095],[-.0085,.054,.0092],[-.0255,.042,.0082]];for(const [fz,l,r] of F){const kz=fz*1.12;d=smin(d,seg(x,y,z,0,-.08,fz,-.005,-.085-l*.5,kz,r+.0012,r),.007);d=smin(d,seg(x,y,z,-.005,-.085-l*.5,kz,-.02,-.085-l,kz*1.02,r,r*.86),.004)}
 d=smin(d,seg(x,y,z,-.002,-.03,.022,-.008,-.062,.044,.0125,.0112),.014);return smin(d,seg(x,y,z,-.008,-.062,.044,-.014,-.09,.05,.011,.0092),.004)};
const sole2=(x,z,g=0)=>{let d=1;const c=(cx,cz,r)=>Math.hypot(x-cx,z-cz)-r;const s=(ax,az,bx,bz,ra,rb)=>{const ux=bx-ax,uz=bz-az,t=clamp(((x-ax)*ux+(z-az)*uz)/(ux*ux+uz*uz),0,1);return Math.hypot(x-ax-ux*t,z-az-uz*t)-lerp(ra,rb,t)};d=smin(s(0,-.052,0,.02,.036,.035),s(.002,.03,.004,.085,.036,.046),.03);return smin(d,s(.004,.085,-.002,.138,.046,.036),.03)-g};
const SHOES={sneak:'Кеди',high:'Високі кеди',run:'Кросівки',skate:'Скейтерські',slip:'Сліпони',slide:'Шльопанці',croc:'Крокси',flip:'В’єтнамки',boot:'Черевики',chunk:'Масивні',bball:'Баскетбольні',bare:'Босоніж',heel:'Підбори'};
// підбори: стопа нахилена на HEEL.a, пальці лишаються на землі, кісточка вища на HEEL.h
const HEEL={a:.5,h:.047};
const SP={sneak:{sh:.024,g:.004,t:.012,to:.0},high:{sh:.024,g:.004,t:.075,to:.0},run:{sh:.032,g:.007,t:.014,to:.004},skate:{sh:.026,g:.01,t:.014,to:.006},slip:{sh:.02,g:.004,t:-.008,to:.0},boot:{sh:.032,g:.008,t:.09,to:.006},chunk:{sh:.042,g:.012,t:.016,to:.012},bball:{sh:.03,g:.008,t:.066,to:.005}};
const topY=(k,z)=>{const S=SP[k];return lerp(lerp(S.t,S.t*.4+.012,ss(-.01,.05,z)),-.022+S.to,ss(.015,.12,z))};
const upperD=(k,x,y,z)=>{const S=SP[k];let d=smax(sole2(x,z,S.g-.003+ -.012*ss(-.05,.02,y)*(z>-.03?1:.4)),y-topY(k,z),.05);d=smax(d,-.052-y,.006);if(S.t>.05)d=smin(d,seg(x,y,z,0,-.02,-.012,0,S.t,-.008,.044,.045),.03),d=smax(d,y-S.t,.008);d=smax(d,-(seg(x,y,z,0,-.005,-.01,0,.2,-.006,.035,.037)),.006);return d};
const soleD=(k,x,y,z)=>{const S=SP[k],h=S.sh/2,cy=-.07+h+.001;const bump=k=='run'?.006*ss(0,-.09,z):0;const e=Math.abs(y-cy-ss(.1,.18,z)*.01-bump*.5)-h-bump;return smax(sole2(x,z,S.g+.004),e,.012)};
const footD=(x,y,z)=>{let d=seg(x,y,z,0,.05,-.004,0,-.02,-.02,.034,.034);d=smin(d,seg(x,y,z,0,-.035,-.052,0,-.03,-.03,.03,.032),.03);d=smin(d,seg(x,y*1.1,z,0,-.03,0,.004,-.05,.085,.034,.03),.04);const w=[[-.024,.133,.0145],[-.004,.136,.0105],[.012,.13,.01],[.0265,.121,.0095],[.039,.11,.009]];for(const[a,b,r]of w)d=smin(d,seg(x,y,z,a*.9,-.051,.08,a,-.0555,b,r+.003,r),.008);return smax(d,-.0695-y,.006)};
const GC=new Map();const cached=(k,f)=>{let g=GC.get(k);if(!g){if(GC.size>220)GC.delete(GC.keys().next().value);const pk=CK,pn=CN;CK=k;CN=0;try{g=f()}finally{CK=pk;CN=pn}GC.set(k,g)}return g};
// тіло й одяг для образу: один крок роботи до ms мілісекунд; true, коли все готово
function bodyJob(L){const q=bodyParts(L).map(p=>p[1]);if(L.tat)q.push(()=>tatGeo(L.build));const J={done:{},g:null,k:''};return ms=>{const t0=performance.now();while(q.length){if(J.g){let r;do r=J.g.next();while(!r.done&&performance.now()-t0<ms);if(!r.done)return false;J.done[J.k]=r.value;J.g=null}NJ=J;try{q[0]();q.shift()}catch(e){if(e!==NEED)throw e}finally{NJ=null}if(performance.now()-t0>=ms&&(J.g||q.length))return false}return true}}
const footW=k=>(x,y,z)=>{const t=ss(.055,.105,z),s=y>.0?ss(.0,.07,y)*.7:0;return t>0?[['foot'+k,1-t],['toe'+k,t]]:[['foot'+k,1-s],['legL'+k,s]]};
// узори й принти
const PATS={plain:'Однотонна',two:'Дві смуги',sailor:'Тільняшка',wide:'Широкі смуги',tie:'Тай-дай',tropic:'Тропіки',check:'Клітинка',grad:'Градієнт',camo:'Камуфляж',dots:'Горох',rasta:'Раста'};
// рок-принти: власні малюнки, без назв і логотипів справжніх гуртів
const ROCK={skull:'Череп',fskull:'Череп у вогні',tour:'Рок-тур',metal:'Метал',axe:'Гітара',horns:'Коза',wings:'Крила'};
const PRINTS={'':'Без принта',sun:'Сонце',palm:'Пальма',num:'Номер 7',star:'Зірка',smile:'Смайл',wave:'Хвиля',sock:'Сокс',bolt:'Блискавка',heart:'Серце',...ROCK};
const rng=s=>()=>{s=Math.imul(s^s>>>15,s|1);s^=s+Math.imul(s^s>>>7,s|61);return((s^s>>>14)>>>0)/4294967296};
function cvTex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
const mixH=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(lerp(v,y[i],t)).toString(16).padStart(2,'0')).join('')};
// текстура охоплює 1 м тіла: v=.5 це висота 1.1
function patTex(k,a,b){return cvTex(512,512,(x,W)=>{const R=rng(7),y=m=>(1-(m-1.1+.5))*W,bar=(m0,m1,c)=>{x.fillStyle=c;x.fillRect(0,y(m1),W,(m1-m0)*W)};x.fillStyle=a;x.fillRect(0,0,W,W);
 if(k=='two'){bar(1.135,1.165,b);bar(1.19,1.22,b)}if(k=='sailor')for(let m=.6;m<1.6;m+=.05)bar(m,m+.02,b);if(k=='wide')for(let m=.62;m<1.6;m+=.16)bar(m,m+.08,b);
 if(k=='grad'){const g=x.createLinearGradient(0,y(1.4),0,y(.6));g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,W,W)}
 if(k=='tie'){const c=[a,b,mixH(a,'#ffffff',.55),mixH(a,b,.5)];x.translate(W/2,y(1.2));for(let r=360;r>0;r-=3)for(let s=0;s<5;s++){x.fillStyle=c[(s+(r/34|0))%4];x.globalAlpha=.75;x.beginPath();x.moveTo(0,0);x.arc(0,0,r+R()*2,s*1.2566+r*.018+R()*.05,(s+1.05)*1.2566+r*.018);x.fill()}x.setTransform(1,0,0,1,0,0);x.globalAlpha=1}
 if(k=='tropic'){const lf=[b,mixH(b,'#0f3a2a',.55),mixH(b,'#ffffff',.3)];for(let i=0;i<46;i++){const X=R()*W,Y=R()*W,an=R()*7,s=24+R()*20;for(const ox of[-W,0,W])for(const oy of[-W,0,W]){if(X+ox<-60||X+ox>W+60||Y+oy<-60||Y+oy>W+60)continue;x.save();x.translate(X+ox,Y+oy);x.rotate(an);if(i%3){x.fillStyle=lf[i%3];for(let j=-3;j<=3;j++){x.save();x.rotate(j*.33);x.beginPath();x.ellipse(s*.55,0,s*.55,s*.11,0,0,7);x.fill();x.restore()}}else{x.fillStyle=mixH(b,'#ffffff',.72);for(let j=0;j<5;j++){x.rotate(1.2566);x.beginPath();x.ellipse(s*.27,0,s*.27,s*.17,0,0,7);x.fill()}x.fillStyle='#f0bd35';x.beginPath();x.arc(0,0,s*.13,0,7);x.fill()}x.restore()}}}
 if(k=='check'){x.fillStyle=b;x.globalAlpha=.55;for(let i=0;i<W;i+=32){x.fillRect(i,0,14,W);x.fillRect(0,i,W,14)}x.globalAlpha=.8;for(let i=23;i<W;i+=32){x.fillRect(i,0,2,W);x.fillRect(0,i,W,2)}x.globalAlpha=1}
 if(k=='camo')for(let i=0;i<120;i++){x.fillStyle=[b,mixH(a,'#000000',.35),mixH(a,b,.5)][i%3];const X=R()*W,Y=R()*W;x.beginPath();for(let j=0;j<7;j++){x.ellipse(X+(R()-.5)*44,Y+(R()-.5)*26,10+R()*15,6+R()*9,R()*3,0,7)}x.fill()}
 if(k=='dots'){x.fillStyle=b;for(let i=0;i<16;i++)for(let j=0;j<16;j++){x.beginPath();x.arc(i*32+(j%2)*16,j*32+8,7,0,7);x.fill()}}
 if(k=='rasta'){bar(1.2,1.235,'#c8322b');bar(1.165,1.2,'#e8b62c');bar(1.13,1.165,'#1f8a5b')}},true)}
function rockTex(k,c,c2){return cvTex(512,512,x=>{x.translate(256,262);const z=2*({skull:.88,horns:.95,metal:.62,axe:.78}[k]||.74);x.scale(z,z);x.lineCap=x.lineJoin='round';const mid=mixH(c,c2,.42),TAU=7;
 const path=(q,f)=>{x.beginPath();for(const p of q)p.length==2?x[p===q[0]?'moveTo':'lineTo'](...p):x.bezierCurveTo(...p);x.closePath();x.fillStyle=f;x.fill()};
 const sym=f=>{for(const s of[1,-1]){x.save();x.scale(s,1);f(s);x.restore()}};
 const at=(X,Y,s,r,f)=>{x.save();x.translate(X,Y);x.rotate(r);x.scale(s,s);f();x.restore()};
 const line=(w,f,...q)=>{x.strokeStyle=f;x.lineWidth=w;x.beginPath();q.forEach(p=>x.lineTo(...p));x.stroke()};
 const blade=(a,b,w,f=c,t=.5)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),X=a[0]+dx*t,Y=a[1]+dy*t;path([a,[X-dy/l*w,Y+dx/l*w],b,[X+dy/l*w,Y-dx/l*w]],f)};
 const skull=()=>{
  sym(()=>path([[64,34],[63,60,54,86,34,100],[22,108,8,107,-1,107],[-1,90],[14,90,30,86,38,74],[43,64,46,52,50,42]],c));
  sym(()=>path([[-1,-94],[60,-96,88,-52,72,-10],[68,2,73,8,69,22],[64,37,46,36,41,43],[38,58],[24,62,10,63,-1,63]],c));
  sym(()=>{for(const[X,w,h]of[[6.5,11,16],[19,10.5,14],[30.5,9,11]]){x.fillStyle=c;x.beginPath();x.roundRect(X-w/2,60,w,h,3.5);x.fill();x.beginPath();x.roundRect(X-w/2,79-(X>25?3:0),w,14,3.5);x.fill()}
   for(const X of[.6,13,25])line(2,c2,[X,50],[X,62]);
   path([[9,2],[12,-16,46,-36,58,-22],[66,-4,52,20,34,20],[18,20,6,14,9,2]],c2);path([[-1,15],[8,20,16,35,12,42],[7,47,3,41,-1,37]],c2);
   line(3,mid,[8,-13],[26,-27],[46,-36]);line(2.6,mid,[71,-34],[63,-46]);line(2.6,mid,[73,-24],[61,-38]);line(2.6,mid,[66,-52],[59,-58]);line(2.6,mid,[56,28],[42,32]);line(2.6,mid,[52,72],[44,80]);line(2.6,mid,[45,82],[38,88]);line(2.4,mid,[4,97],[4,102])});
  line(3.4,c2,[22,-93],[14,-76],[24,-66],[15,-52],[20,-42]);line(2.4,c2,[24,-66],[34,-60]);line(2.4,c2,[14,-76],[4,-72])};
 const back=w=>{x.fillStyle=x.strokeStyle=c2;x.lineWidth=w;sym(()=>{path([[-1,-94],[60,-96,88,-52,72,-10],[68,2,73,8,69,22],[66,34],[64,62,54,86,34,100],[22,108,8,107,-1,107]],c2);x.stroke()})};
 const fl=()=>{const g=x.createLinearGradient(0,-110,0,90);g.addColorStop(0,'#d8321c');g.addColorStop(.55,'#ee6a1f');g.addColorStop(1,'#f8c23a');return g};
 const flames=f=>sym(()=>path([[-1,100],[-1,-84],[6,-92,14,-104,8,-122],[30,-112,36,-94,32,-80],[42,-88,48,-100,44,-114],[66,-98,70,-78,64,-62],[76,-68,82,-78,82,-92],[100,-68,98,-44,88,-28],[98,-30,106,-38,110,-48],[118,-16,106,8,94,22],[102,24,108,20,114,14],[110,46,86,72,60,84],[40,96,20,100,-1,100]],f));
 const arc=(t,r,sz,f)=>{x.font=`400 ${sz}px "Dela Gothic One",Impact,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=f;const w=[...t].map(q=>x.measureText(q).width+1.5),W=w.reduce((a,b)=>a+b,0);let s=-W/2;[...t].forEach((q,i)=>{const a=(s+w[i]/2)/r;s+=w[i];x.save();x.rotate(a);x.fillText(q,0,-r);x.restore()})};
 if(k=='skull')at(0,-6,1.08,0,skull);
 if(k=='fskull'){flames(fl());at(0,4,1,0,()=>{x.save();x.translate(0,10);x.scale(.74,.74);flames('#f8c23a');x.restore()});at(0,14,.76,0,()=>{back(13);skull()})}
 if(k=='tour'){for(const r of[.6,-.6])at(0,26,.8,r,()=>{x.fillStyle=c;x.fillRect(-90,-7,180,14);for(const s of[-1,1])for(const t of[-1,1]){x.beginPath();x.arc(s*92,t*8.5,11.5,0,TAU);x.fill()}});
  at(0,16,.6,0,()=>{back(16);skull()});x.save();x.translate(0,24);arc('СОКС У КОЛІ',118,30,c);x.restore();x.font='400 18px "Dela Gothic One",Impact,sans-serif';x.textAlign='center';x.fillStyle=c;x.fillText('СВІТОВИЙ ТУР',0,108)}
 if(k=='metal'){const B=(w,...q)=>q.forEach(([a,b,d,e])=>blade([a,b],[d,e],w)),C=X=>{path([[X+27,-58],[X-6,-46],[X-9,0],[X-6,46],[X+27,58],[X+10,66],[X-16,60],[X-22,86],[X-27,46],[X-36,0],[X-27,-46],[X-22,-86],[X-16,-60],[X+10,-66]],c)};
  C(-84);C(100);path([[-26,-92],[-19,-62],[0,-44],[9,0],[0,44],[-19,62],[-26,92],[-33,62],[-52,44],[-61,0],[-52,-44],[-33,-62]],c);path([[-26,-44],[-14,-32],[-9,0],[-14,32],[-26,44],[-38,32],[-43,0],[-38,-32]],c2);
  path([[20,-104],[29,-58],[29,-8],[54,-76],[52,-42],[39,0],[52,42],[54,76],[29,8],[29,62],[20,112],[11,62],[11,-58]],c);
  B(5,[-124,-86,-40,-72],[124,-86,52,-72],[-124,86,-40,72],[124,86,52,72]);B(4,[-100,102,10,82],[106,102,30,82],[-100,-102,10,-82],[106,-102,30,-82])}
 if(k=='axe'){at(0,8,.94,0,()=>flames(fl()));at(-4,2,1.02,.6,()=>{const body=[[0,14],[14,-2,30,-12,44,-26],[36,2,26,16,28,34],[34,58,50,84,60,104],[32,92,14,82,0,82],[-14,82,-38,96,-66,112],[-52,84,-34,58,-28,36],[-24,18,-32,0,-50,-18],[-28,-10,-12,0,0,14]];
   x.lineWidth=11;x.strokeStyle=c2;path(body,c2);x.stroke();x.strokeRect(-5,-92,10,110);path([[-9,-88],[-13,-122],[4,-128],[13,-112],[8,-88]],c2);x.stroke();
   path(body,c);x.fillStyle=c;x.fillRect(-5.5,-92,11,110);path([[-8,-86],[-13,-122],[4,-128],[13,-112],[8,-86]],c);for(let i=0;i<4;i++){x.beginPath();x.arc(-15,-92-i*8,3,0,TAU);x.fill()}
   for(let i=0;i<9;i++)line(1.8,c2,[-5.5,-80+i*11],[5.5,-80+i*11]);x.fillStyle=c2;x.fillRect(-13,32,26,8);x.fillRect(-13,48,26,8);x.fillRect(-11,66,22,5);for(const X of[-2.4,0,2.4])line(.9,mid,[X,-88],[X,67]);for(const[X,Y]of[[24,58],[31,70]]){x.beginPath();x.arc(X,Y,4,0,TAU);x.fill()}})}
 if(k=='horns')at(0,4,1,-.08,()=>{const F=(X,Y,w,h,r=0)=>{x.save();x.translate(X,Y);x.rotate(r);x.beginPath();x.roundRect(-w/2,-h,w,h,w/2);x.fillStyle=c;x.fill();x.lineWidth=4.5;x.strokeStyle=c2;x.stroke();x.restore()};
   for(const a of[-1.95,-1.57,-1.2,-.9]){const p=r=>[Math.cos(a)*r,Math.sin(a)*r-4];blade(p(84),p(a==-1.57?122:118),4)}
   path([[-34,60],[34,60],[31,84],[38,112],[-38,112],[-31,84]],c);line(5,c2,[-31,86],[31,86]);line(5,c2,[-33,98],[33,98]);
   F(-34,14,23,104,-.1);F(37,14,21,88,.14);path([[-46,-2],[48,-2],[52,30,44,56,34,68],[-34,68],[-50,56,-52,28,-46,-2]],c);F(-11,26,24,52);F(14,26,24,50);
   x.save();x.translate(-34,42);x.rotate(1.15);x.beginPath();x.roundRect(-12,-72,24,76,12);x.fillStyle=c;x.fill();x.lineWidth=4.5;x.strokeStyle=c2;x.stroke();x.restore();});
 if(k=='wings'){sym(()=>{const N=8;for(let j=2;j>=0;j--)for(let i=0;i<N-j;i++){const a=-.98+i*.235+j*.05,L=[112,80,52][j]*(1-i*.055),X=20+j*1,Y=-6+i*3;x.save();x.translate(X,Y);x.rotate(a);path([[0,-7],[L*.5,-13,L*.86,-9,L,4],[L*.7,9,L*.3,9,0,7]],j==1?mid:c);x.lineWidth=2.4;x.strokeStyle=c2;x.stroke();x.restore()}});
  x.fillStyle=c2;x.beginPath();x.arc(0,0,45,0,TAU);x.fill();x.fillStyle=c;x.beginPath();x.arc(0,0,40,0,TAU);x.fill();x.save();x.beginPath();x.arc(0,0,40,0,TAU);x.clip();for(const[Y,b]of[[-24,-9],[-8,-4],[8,4],[24,9]]){x.strokeStyle=c2;x.lineWidth=5;x.beginPath();x.moveTo(-44,Y-b*.6);x.quadraticCurveTo(0,Y+b*1.4,44,Y-b*.6);x.stroke()}for(let i=-3;i<=3;i++){x.lineWidth=1.6;x.strokeStyle=c2;x.beginPath();x.moveTo(i*9,-42);x.quadraticCurveTo(i*15,0,i*9,42);x.stroke()}x.restore();
  path([[6,50],[-15,82],[-1,82],[-9,118],[17,74],[4,74],[20,50]],c)}
 })}
function printTex(k,c,c2){return ROCK[k]?rockTex(k,c,c2):cvTex(256,256,(x,W)=>{x.translate(128,128);x.fillStyle=c;x.strokeStyle=c;x.lineCap=x.lineJoin='round';const circ=(X,Y,r)=>{x.beginPath();x.arc(X,Y,r,0,7);x.fill()};
 if(k=='sun'){circ(0,0,44);x.lineWidth=13;for(let i=0;i<12;i++){const a=i*Math.PI/6;x.beginPath();x.moveTo(Math.cos(a)*62,Math.sin(a)*62);x.lineTo(Math.cos(a)*86,Math.sin(a)*86);x.stroke()}}
 if(k=='palm'){circ(0,-10,82);x.strokeStyle=x.fillStyle=c2;x.lineWidth=12;x.beginPath();x.moveTo(-10,72);x.quadraticCurveTo(-8,10,14,-28);x.stroke();for(const a of[-2.9,-2.2,-1.2,-.4,.3,2.8]){x.save();x.translate(14,-30);x.rotate(a);x.beginPath();x.ellipse(27,0,29,8,0,0,7);x.fill();x.restore()}}
 if(k=='num'){x.font='400 190px "Dela Gothic One",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('7',0,8)}
 if(k=='star'||k=='bolt'||k=='heart'){x.beginPath();if(k=='star')for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?38:92;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}else if(k=='bolt')for(const[a,b]of[[18,-95],[-52,14],[-8,14],[-24,95],[54,-22],[8,-22],[40,-95]])x.lineTo(a,b);else{x.moveTo(0,80);x.bezierCurveTo(-130,-10,-70,-110,0,-42);x.bezierCurveTo(70,-110,130,-10,0,80)}x.closePath();x.fill()}
 if(k=='smile'){circ(0,0,86);x.fillStyle=x.strokeStyle=c2;x.beginPath();x.ellipse(-28,-22,10,17,0,0,7);x.ellipse(28,-22,10,17,0,0,7);x.fill();x.lineWidth=12;x.beginPath();x.arc(0,4,48,.25,Math.PI-.25);x.stroke()}
 if(k=='wave'){x.lineWidth=17;for(let j=0;j<3;j++){x.beginPath();for(let i=-90;i<=90;i+=6)x.lineTo(i,j*42-42+Math.sin(i*.07+j)*13);x.stroke()}}
 if(k=='sock'){circ(0,0,80);const q=['#c8322b','#e8b62c','#1f8a5b','#f3ead5'];x.save();x.beginPath();x.arc(0,0,72,0,7);x.clip();for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){x.fillStyle=q[(i+j+20>>1)%4];x.fillRect(i*18,j*18,17,17)}x.restore()}})}
// усі частини тіла для образу L: масив [геометрія, матеріал]
const COL0=new THREE.Color(1,1,1);
function bodyParts(L){const bd=L.build,ps=[],lg=legsOf(L),un=underOf(L),k=`${bd}|${L.toph}|${un}|`,hT=.0125;
 const inTop=(x,y,z)=>y>Math.max(.8,TP[L.toph].hem+.07)&&topD(L.toph,bd,x,y,z)<-.0045,inBot=(x,y,z)=>y<.85&&botD(un,bd,x,y,z)<-.0045;
 const shod=SP[L.shoe]?1:0,sl=Math.min({'':0,low:1,mid:2,high:3,knee:4}[L.sockh],BT[un].l>.6?1:9);
 const skin=()=>cached('S'+k+(shod?1:0),()=>{const g=new SkGeo();g.body(nets((x,y,z)=>{const a=armA(x,y),l=legA(x,y);let d=bodyD(bd,x,y,z);if(y>.95)d=Math.max(d,a-.52,y-1.53);else d=Math.max(d,l-(shod?.84:.8));return d},[-.6,.03,-.21],[.6,1.55,.22],hT),()=>COL0,0,(x,y,z)=>inTop(x,y,z)||inBot(x,y,z));
  const hm=cached('hand',()=>nets(handD,[-.045,-.165,-.055],[.045,.05,.075],.0048));for(const s of[1,-1])g.local(hm,s>0?'hand+':'hand-',()=>COL0,s<0,(x,y)=>{const u=ss(-.01,.045,y)*.6,q=s>0?'+':'-';return[['hand'+q,1-u],['armL'+q,u]]});
  if(!shod){const fm=cached('foot',()=>nets(footD,[-.055,-.08,-.095],[.06,.09,.165],.0055));for(const s of[1,-1])g.local(fm,s>0?'foot+':'foot-',()=>COL0,s<0,footW(s>0?'+':'-'))}return g.build()});
 ps.push(['skin',skin]);
 const T=()=>cached('T'+bd+L.toph,()=>{const g=new SkGeo();g.body(nets((x,y,z)=>topD(L.toph,bd,x,y,z),[-.6,L.toph=='dress'?.46:.72,-.3],[.6,1.5,.3],.0108),()=>COL0,TP[L.toph].s<=0?2:1,0,L.toph=='dress'?2:1);return g.build()});ps.push(['top',T]);
 if(!['tank','crop'].includes(L.toph))ps.push(['trim',()=>cached('X'+bd+L.toph,()=>{const g=new SkGeo();g.body(nets((x,y,z)=>topExtra(L.toph,bd,x,y,z),TP[L.toph].u||L.toph=='dress'?[-.36,.8,-.26]:[-.19,.8,-.24],TP[L.toph].u||L.toph=='dress'?[.36,1.5,.27]:[.19,1.5,.26],TP[L.toph].u?.0095:.006),()=>COL0,1,0,1);return g.build()})]);
 if(un=='under')ps.push(['under',()=>cached('U'+bd,()=>{const g=new SkGeo();g.body(nets((x,y,z)=>smax(botD('under',bd,x,y,z),y-.9,.004),[-.33,.52,-.26],[.33,.93,.26],.0106),()=>COL0,1);return g.build()})]);
 if(lg!='dress')ps.push(['bot',()=>cached('B'+bd+L.both,()=>{const g=new SkGeo();g.body(nets((x,y,z)=>botD(L.both,bd,x,y,z),[-.36,.03,-.32],[.36,.97,.32],.0106),()=>COL0,1,(x,y,z)=>y>Math.max(.86,TP[L.toph].hem+.03)&&TP[L.toph].hem<.9||y>.86&&topD(L.toph,bd,x,y,z)<-.02,L.both=='skirt'?2:0);return g.build()})]);
 // взуття, шкарпетки, прикраси — одна сітка з кольором у вершинах
 const mk=['M',bd,L.shoe,L.shoec,L.shoec2,L.sockh,L.sock,L.neck,L.neckc,L.wrist,L.wristc,lg,L.bag,L.bagc,L.neck||L.bag?L.toph:''].join('|');
 ps.push(['misc',()=>cached(mk,()=>{const g=new SkGeo(),c1=C(L.shoec),c2=C(L.shoec2),w=C('#f6f0e2'),so=C(L.sock),so2=C(mixH(L.sock,'#ffffff',.6)),dk=C('#2a2522');
  if(sl){const top={1:.745,2:.66,3:.55,4:.47}[sl];const m=cached('K'+bd+sl+shod,()=>nets((x,y,z)=>{const l=legA(x,y);return smax(smax(legD(bd,Math.abs(x),y,z)-.0055-(l<top+.03?.003:0),top-l,.004),l-.83,.004)},[-.3,.02,-.1],[.3,.5,.1],.0085));const strip=l=>sl>1&&((l>top+.035&&l<top+.05)||(l>top+.06&&l<top+.075));g.body(m,(x,y)=>strip(legA(x,y))?so2:so);
   if(!shod){const f=cached('footS',()=>nets((x,y,z)=>smin(footD(x,y,z),seg(x,y,z,0,-.05,.09,.004,-.052,.118,.03,.024),.02)-.004,[-.06,-.085,-.1],[.066,.05,.17],.0062));for(const s of[1,-1])g.local(f,s>0?'foot+':'foot-',()=>so,s<0,footW(s>0?'+':'-'))}}
  const put=(m,col)=>{for(const s of[1,-1])g.local(m,s>0?'foot+':'foot-',col,s<0,footW(s>0?'+':'-'))},nn=(key,f,h=.0052,hy=.12)=>cached('shoe'+key,()=>nets(f,[-.075,-.085,-.115],[.08,hy,.2],h)),q=L.shoe;
  if(shod){const toeCap=q=='sneak'||q=='high';put(nn(q+'u',(x,y,z)=>upperD(q,x,y,z)),(x,y,z)=>toeCap&&z>.118?w:q=='run'&&z>.09?c2:q=='bball'?(z>.115||y>.03&&z<.0?c2:y<-.03&&Math.abs(z)<.05?w:c1):q=='chunk'&&(z<-.04||z>.1)?c2:q=='boot'&&y>.075?c2:c1);put(nn(q+'s',(x,y,z)=>soleD(q,x,y,z)),(x,y,z)=>q=='run'?(y<-.058?dk:w):q=='chunk'?(y<-.056?c2:w):q=='bball'?(y<-.06?c2:w):q=='boot'?dk:toeCap&&Math.abs(y+.054)<.0035?c2:w);
   if(q!='slip'){put(nn(q+'l',(x,y,z)=>{let d=1;const n=SP[q].t>.05?6:4;for(let i=0;i<n;i++){const zz=.082-i*.02,lift=i>3?(i-3)*.03:0,zc=i>3?.034-(i-3)*.002:zz,yy=topY(q,Math.min(zz,.08))+.0+lift+(i>3?.0:0);d=Math.min(d,seg(x,y,z,-.02,yy-.002,zc,0,yy+.0035,zc,.0036,.0036),seg(x,y,z,.02,yy-.002,zc,0,yy+.0035,zc,.0036,.0036))}return d},.0042),()=>q=='boot'?c2:w);
    put(nn(q+'t',(x,y,z)=>{const t=SP[q].t;return seg(x*.45,y,z,0,-.008,.066,0,t+.018,.032,.0085,.0075)*.9}),()=>q=='run'||q=='skate'||q=='chunk'?c2:c1)}
   if(q=='skate'||q=='run'||q=='chunk'||q=='bball')put(nn(q+'b',(x,y,z)=>{const a=Math.abs(x);let d=Math.min(seg(a,y,z,.041,-.04,-.045,.037,-.012,.035,.0042,.0042),seg(a,y,z,.037,-.012,.035,.045,-.04,.075,.0042,.0042));return d},.0045),()=>c2)}
  else if(q=='croc'){const HO=[];for(const[z,xs]of[[.047,[-.021,0,.021]],[.064,[-.03,-.0105,.0105,.03]],[.081,[-.021,0,.021]],[.097,[-.0105,.0105]]])for(const x of xs)HO.push([x-.004,z]);const pit=(x,z)=>{let d=1;for(const[a,c]of HO)d=Math.min(d,Math.hypot(x-a,z-c));return d};
   put(nn(q+'u',(x,y,z)=>{const top=lerp(.022,-.022,ss(.03,.135,z));let d=smax(sole2(x,z,.013-.02*ss(-.05,.03,y)),y-top,.034);d=smax(d,-(footD(x,y,z)-.0035),.004);d=smax(d,Math.min(y+.05,.028-z+(y+.03)*.35),.008);d=smax(d,-.074-y,.004);return z>.03&&y>-.05?smax(d,-(pit(x,z)-.0045),.002):d},.0042),(x,y,z)=>z>.03&&y>-.05&&pit(x,z)<.0056?c1.clone().multiplyScalar(.42):c1);
   put(nn(q+'s',(x,y,z)=>smax(sole2(x,z,.013),Math.abs(y+.0775)-.0125,.008),.0055),(x,y)=>c1.clone().multiplyScalar(y<-.078?.8:.93));
   put(nn(q+'h',(x,y,z)=>{const r=(Math.hypot(x/.047,(z+.012)/.071)-1)*.052;return smax(smax(Math.abs(r)-.0032,Math.abs(y+.03-Math.max(0,-z)*.16)-.0085,.004),z-.03,.004)},.0045),()=>c1.clone().multiplyScalar(.93));
   put(nn(q+'r',(x,y,z)=>smax(Math.hypot(y+.031,z-.022)-.0085,Math.abs(Math.abs(x)-.047)-.005,.003),.0042),()=>c2)}
  else if(q=='slide'||q=='flip'){put(nn(q+'s',(x,y,z)=>smax(sole2(x,z,.007),Math.abs(y+.079)-.0085,.006),.0055),()=>c1);put(nn(q+'b',(x,y,z)=>q=='slide'?smax(smax(footD(x,y,z)-.0085,-(footD(x,y,z)-.002),.002),Math.abs(z-.055)-.03,.006):Math.min(seg(x,y,z,-.014,-.05,.108,-.036,-.05,.035,.0055,.006),seg(x,y,z,-.014,-.05,.108,.04,-.052,.03,.0055,.006),seg(x,y,z,-.014,-.05,.108,-.014,-.075,.11,.005,.005))-(q=='flip'?.0:0),.005),()=>c2)}
  else if(q=='heel'){const up=z=>lerp(lerp(.012,-.04,ss(-.08,.015,z)),.05,ss(.062,.105,z)),ca=Math.cos(HEEL.a),sa=Math.sin(HEEL.a),ln=.088;
   put(nn(q+'u',(x,y,z)=>smax(smin(footD(x,y,z)-.0045,seg(x,y,z,.003,-.05,.095,.004,-.057,.146,.036,.012),.02),y-up(z),.005),.0045),()=>c1);
   put(nn(q+'s',(x,y,z)=>smax(sole2(x,z,-.001),Math.abs(y+.0725)-.0028,.002),.0045),()=>c2);
   put(cached('shoe'+q+'h',()=>nets((x,y,z)=>smin(seg(x,y,z,0,-.066,-.062,0,-.066-ca*ln,-.062+sa*ln,.021,.0062),seg(x,y,z,0,-.064,-.05,0,-.07,-.03,.024,.018),.02),[-.04,-.165,-.1],[.04,-.03,.03],.0045)),()=>c1)}
  // шия
  const nc=C(L.neckc),bead=(x,y,z,r,c,bone='chest')=>{const s=new THREE.IcosahedronGeometry(r,1),M=BIND.m[bone];s.translate(x,y,z);g.local({P:[...s.attributes.position.array],N:[...s.attributes.normal.array],T:[...Array(s.attributes.position.count).keys()]},bone,()=>c)};
  if(L.neck){const n=L.neck=='chain'?52:L.neck=='cuban'?40:L.neck=='shell'?26:34,big=L.neck=='medal'||L.neck=='chain'||L.neck=='cuban';const TT=TP[L.toph].t;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,f=Math.cos(a),dr=big?.115:.052,rx=big?.088:.071,y=1.43-dr*(f*.5+.5)*(f>0?1:.4),x=Math.sin(a)*rx;let z=.0;if(f>0||1){z=(f>0?1:-1)*.02;for(let t=0;t<14;t++){const d=Math.min(bodyD(bd,x,y,z),topD(L.toph,bd,x,y,z),topExtra(L.toph,bd,x,y,z))-.004;if(d>.0008){if(t&&d<.002)break}z+=(f>0?1:-1)*Math.max(.004,-d)*(d<.001?1:0);if(d>=.001)break}}
    bead(x,y-1.2,z,{cuban:.0098,chain:.0052,medal:.0045,beads:.0088,shell:.0085}[L.neck],L.neck=='beads'?[C('#c8322b'),C('#e8b62c'),C('#1f8a5b')][i%3]:L.neck=='shell'?(i%2?C('#f6ecd8'):C('#c99b6d')):nc);if(i==0&&L.neck=='medal'){const s=new THREE.CylinderGeometry(.024,.024,.007,20);s.rotateX(Math.PI/2);s.translate(x,y-1.225,z+.006);g.local({P:[...s.attributes.position.array],N:[...s.attributes.normal.array],T:[...s.index.array]},'chest',()=>nc)}}}
  // сумки
  if(L.bag){const bc=C(L.bagc),b2=C(mixH(L.bagc,'#000000',.4)),b3=C('#e8c66a'),sur=(x,y,z)=>{let d=Math.min(torso(bd,Math.abs(x),y,z),y>.74?topD(L.toph,bd,x,y,z):1,TP[L.toph].u&&y>.8?topExtra(L.toph,bd,x,y,z):1,y<1&&lg!='dress'?botD(L.both,bd,x,y,z):1);return d},box=(x,y,z,cx,cy,cz,a,b,c,r)=>{const q=Math.abs(x-cx)-a+r,w=Math.abs(y-cy)-b+r,e=Math.abs(z-cz)-c+r;return Math.hypot(Math.max(q,0),Math.max(w,0),Math.max(e,0))+Math.min(0,Math.max(q,w,e))-r},K=L.bag;
   const zf=y=>{let z=.05;for(let i=0;i<30;i++){const d=sur(0,y,z);z+=Math.max(.002,-d);if(d>0)break}return z},zb=y=>{let z=-.05;for(let i=0;i<30;i++){const d=sur(0,y,z);z-=Math.max(.002,-d);if(d>0)break}return z};
   const F=K=='waist'?zf(.95):K=='cross'?zf(1.02):zb(1.18);const strapPl=(x,y)=>K=='waist'?Math.abs(y-.958)-.011:K=='cross'?Math.abs((x*.79+(y-1.2)*.61))-.012:Math.abs(Math.abs(x)-.092-Math.max(0,1.2-y)*.12)-.014;
   const f=(x,y,z)=>{const q=sur(x,y,z);let d=smax(smax(q-.006,-q-.004,.003),strapPl(x,y),.004);if(K=='back')d=Math.max(d,1.02-y,y-1.46);if(K!='back')d=Math.max(d,y-1.47,.85-y);const c=K=='waist'?box(x,y,z,.03,.95,F+.022,.082,.044,.03,.024):K=='cross'?box(x,y,z,-.1,.99,F-.0,.075,.058,.034,.018):Math.min(box(x,y,z,0,1.19,F-.055,.128,.17,.07,.05),box(x,y,z,0,1.1,F-.125,.09,.065,.028,.024));return Math.min(d,c)};
   g.body(nets(f,[-.24,.84,-.42],[.24,1.49,.3],.0082),(x,y,z)=>{const pz=K=='waist'?Math.abs(y-.965)<.004&&z>F+.03:K=='cross'?Math.abs(y-1.015)<.004&&z>F+.02:Math.abs(y-1.135)<.004&&z<F-.12||Math.abs(y-1.27)<.0045&&z<F-.05;if(pz)return b3;return Math.min(...(K=='back'?[box(x,y,z,0,1.19,F-.055,.128,.17,.07,.05),box(x,y,z,0,1.1,F-.125,.09,.065,.028,.024)]:[K=='waist'?box(x,y,z,.03,.95,F+.022,.082,.044,.03,.024):box(x,y,z,-.1,.99,F,.075,.058,.034,.018)]))>.003?b2:bc})}
  // зап’ястя
  if(L.wrist){const wc=C(L.wristc),tor=(bone,y,r,t,c,sy=1)=>{const s=new THREE.TorusGeometry(r,t,8,22);s.rotateX(Math.PI/2);s.scale(1,sy,1);s.translate(0,y,0);g.local({P:[...s.attributes.position.array],N:[...s.attributes.normal.array],T:[...s.index.array]},bone,()=>c)};const s=L.wrist;
   if(s=='band')for(const b of['armL+','armL-'])tor(b,-.2,.0275,.0095,wc,2.1);if(s=='rasta')['#c8322b','#e8b62c','#1f8a5b'].forEach((c,i)=>{tor('armL-',-.19-i*.011,.0285,.0055,C(c));tor('armL+',-.19-i*.011,.0285,.0055,C(c))});
   if(s=='watch'){tor('armL+',-.205,.0265,.0048,dk,2);const c=new THREE.CylinderGeometry(.0165,.0165,.009,18);c.rotateZ(Math.PI/2);c.translate(.032,-.205,0);g.local({P:[...c.attributes.position.array],N:[...c.attributes.normal.array],T:[...c.index.array]},'armL+',x=>x>.036?w:wc)}
   if(s=='smart'){tor('armL+',-.205,.0262,.0045,wc,2.3);const c=new THREE.BoxGeometry(.011,.034,.029,1,3,3);c.translate(.031,-.205,0);g.local({P:[...c.attributes.position.array],N:[...c.attributes.normal.array],T:[...c.index.array]},'armL+',x=>x>.0364?C('#123a4a'):dk)}
   if(s=='cuff')for(const b of['armL+','armL-']){tor(b,-.195,.0272,.0055,wc,3.4);tor(b,-.183,.0285,.003,mixC(wc));tor(b,-.207,.0278,.003,mixC(wc))}
   if(s=='bead'||s=='mix')for(const b of s=='mix'?['armL-']:['armL+','armL-'])for(let j=0;j<(s=='mix'?3:2);j++)for(let i=0;i<14;i++){const a=i/14*6.283,q=new THREE.IcosahedronGeometry(.0056,1);q.translate(Math.cos(a)*.0295,-.188-j*.0125,Math.sin(a)*.0295);g.local({P:[...q.attributes.position.array],N:[...q.attributes.normal.array],T:[...Array(q.attributes.position.count).keys()]},b,()=>s=='mix'?[wc,C('#8a5a34'),C('#f0bd35')][j]:(i%4==0?C('#f3ead5'):j?C(mixH(L.wristc,'#000000',.45)):wc))}
   if(s=='mix'){tor('armL+',-.205,.0265,.0048,dk,2);const c=new THREE.CylinderGeometry(.0165,.0165,.009,18);c.rotateZ(Math.PI/2);c.translate(.032,-.205,0);g.local({P:[...c.attributes.position.array],N:[...c.attributes.normal.array],T:[...c.index.array]},'armL+',x=>x>.036?w:C('#e8b62c'))}
   if(s=='gold')for(let i=0;i<3;i++)tor(i<2?'armL+':'armL-',-.2-i%2*.014,.029,.0032,wc)}
  return g.build()})]);
 return ps}
const mixC=c=>c.clone().multiplyScalar(.55);
// татуювання: тонкий рукав з малюнком
const TATS={'':'Без тату',band:'Кільця',waves:'Хвилі',sleeve:'Рукав',leaf:'Листя',sun:'Сонце'};
function tatGeo(bd){return cached('tat'+bd,()=>{const g=new SkGeo(),P=[],N=[],T=[],uv=[],nr=26,na=24;for(const s of[-1])for(let i=0;i<=nr;i++)for(let j=0;j<=na;j++){const a=lerp(.06,.5,i/nr),t=j/na*Math.PI*2,cx=AX+SD[0]*a,cy=1.37+SD[1]*a,dx=-SD[1]*Math.cos(t),dy=SD[0]*Math.cos(t),dz=Math.sin(t);let r=.02;for(let q=0;q<9;q++){const d=armD(bd,cx+dx*r,cy+dy*r,dz*r);r-=d*.9}r+=.0007;P.push(s*(cx+dx*r),cy+dy*r,dz*r);N.push(s*dx,dy,dz);uv.push(j/na,i/nr);if(i<nr&&j<na){const b=i*(na+1)+j;T.push(b,b+1,b+na+1,b+1,b+na+2,b+na+1)}}g.body({P,N,T},()=>COL0);const o=g.build();o.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return o})}
function tatTex(k){return cvTex(256,512,(x,W,H)=>{x.fillStyle=x.strokeStyle='#17262c';x.lineCap='round';const R=rng(5),leaf=(X,Y,a,s)=>{x.save();x.translate(X,Y);x.rotate(a);for(let j=-3;j<=3;j++){x.save();x.rotate(j*.36);x.beginPath();x.ellipse(s*.5,0,s*.5,s*.1,0,0,7);x.fill();x.restore()}x.restore()};
 if(k=='band')for(const y of[380,404,418,300,312]){x.fillRect(0,y,W,y%5?7:15)}if(k=='waves'||k=='sleeve')for(let j=0;j<(k=='sleeve'?16:7);j++){x.lineWidth=k=='sleeve'?6:8;x.beginPath();for(let i=0;i<=W;i+=4)x.lineTo(i,H-60-j*27+Math.sin(i/W*Math.PI*2*3+j*1.4)*11);x.stroke()}
 if(k=='leaf'||k=='sleeve')for(let i=0;i<(k=='leaf'?15:9);i++)leaf(20+R()*216,40+R()*420,R()*7,50);
 if(k=='sun'){for(const X of[64,192]){x.beginPath();x.arc(X,380,22,0,7);x.fill();x.lineWidth=6;for(let i=0;i<12;i++){const a=i*.5236;x.beginPath();x.moveTo(X+Math.cos(a)*30,380+Math.sin(a)*30);x.lineTo(X+Math.cos(a)*44,380+Math.sin(a)*44);x.stroke()}}}})}
