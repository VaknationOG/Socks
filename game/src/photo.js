// ===== Обличчя з фото: 68 точок рахуються на самому пристрої, фото нікуди не йде =====
const FACE={api:null,
 js:u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('load '+u));document.head.append(s)}),
 async load(){if(this.api)return this.api;const A=self.faceapi||(await this.js('https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/dist/face-api.js'),self.faceapi);if(!self.FACEW)await this.js('face/weights.js');
  const put=(net,k)=>{const b=atob(FACEW[k].b),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);net.loadFromWeightMap(A.tf.io.decodeWeights(u.buffer,FACEW[k].w))};
  await A.tf.setBackend('webgl').catch(()=>0);await A.tf.ready();put(A.nets.tinyFaceDetector,'det');put(A.nets.faceLandmark68Net,'lm');return this.api=A},
 // найбільше обличчя на фото; точки двічі: грубо, потім по рівно повернутому виразу
 async points(cv){const A=await this.load();let best=null;for(const sz of[416,608,320]){const r=await A.detectAllFaces(cv,new A.TinyFaceDetectorOptions({inputSize:sz,scoreThreshold:.35})).withFaceLandmarks();for(const d of r){const b=d.detection.box,a=b.width*b.height;if(!best||a>best.a)best={a,b,p:d.landmarks.positions.map(q=>[q.x,q.y])}}if(best)break}
  if(!best)return null;let P=best.p;
  for(let it=0;it<2;it++){const L=this.mid(P,36,41),R=this.mid(P,42,47),an=Math.atan2(R[1]-L[1],R[0]-L[0]),xs=P.map(q=>q[0]),ys=P.map(q=>q[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,h=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))*1.16,N=224,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),k=N/h;x.translate(N/2,N/2);x.rotate(-an);x.scale(k,k);x.translate(-cx,-cy);x.drawImage(cv,0,0);
   const l=await A.detectFaceLandmarks(c),ca=Math.cos(an),sa=Math.sin(an);const Q=(Array.isArray(l)?l[0]:l).positions.map(q=>{const u=(q.x-N/2)/k,v=(q.y-N/2)/k;return[cx+u*ca-v*sa,cy+u*sa+v*ca]});P=it?Q:Q}
  return P},
 mid(P,a,b){let x=0,y=0;for(let i=a;i<=b;i++){x+=P[i][0];y+=P[i][1]}const n=b-a+1;return[x/n,y/n]},
 // відносні міри обличчя, незалежні від розміру й нахилу
 measure(P){const L=this.mid(P,36,41),R=this.mid(P,42,47),an=Math.atan2(R[1]-L[1],R[0]-L[0]),c=Math.cos(-an),s=Math.sin(-an),o=[(L[0]+R[0])/2,(L[1]+R[1])/2],q=P.map(([x,y])=>[(x-o[0])*c-(y-o[1])*s,(x-o[0])*s+(y-o[1])*c]);
  const w=(a,b)=>q[b][0]-q[a][0],my=(...i)=>i.reduce((t,k)=>t+q[k][1],0)/i.length,W=w(1,15),H=q[8][1],u=Math.sqrt(W*H),U=Math.hypot(R[0]-L[0],R[1]-L[1]),ew=(w(36,39)+w(42,45))/2,eh=(my(40,41)-my(37,38)+my(46,47)-my(43,44))/2;
  return{fw:W/H,jaw:w(4,12)/W,cw:w(6,10)/w(4,12),chin:(H-my(57))/H,ed:U/W,es:ew/W,eo:eh/ew,et:((q[39][1]-q[36][1])+(q[42][1]-q[45][1]))/2/ew,nw:w(31,35)/W,nl:my(33)/H,mh:my(60,64,62,66)/H,mw:w(48,54)/W,lp:(my(61,62,63)-my(50,51,52)+my(56,57,58)-my(65,66,67))/W,bh:-(my(18,19,20)+my(23,24,25))/2/H,open:(my(65,66,67)-my(61,62,63))/W,smile:(my(51,57)-my(48,54))/W,yaw:(q[30][0]-(q[1][0]+q[15][0])/2)/W}},
 // колір шкіри (щоки й перенісся, без відблисків) і густота брів просто з пікселів
 pixels(cv,P){const x=cv.getContext('2d'),W=Math.hypot(P[15][0]-P[1][0],P[15][1]-P[1][1]),px=(a,b)=>x.getImageData(clamp(a|0,0,cv.width-1),clamp(b|0,0,cv.height-1),1,1).data,lum=c=>c[0]*.3+c[1]*.59+c[2]*.11,S=[];
  for(const[a,b,t]of[[41,48,.45],[46,54,.45],[1,31,.55],[15,35,.55],[27,27,0]]){const X=lerp(P[a][0],P[b][0],t),Y=lerp(P[a][1],P[b][1],t);for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)S.push([...px(X+i*W*.012,Y+j*W*.012)])}
  S.sort((a,b)=>lum(a)-lum(b));const M=S.slice(S.length*.45|0,S.length*.8|0),sk=[0,1,2].map(i=>M.reduce((t,c)=>t+c[i],0)/M.length),sl=lum(sk),L=this.mid(P,36,41),R=this.mid(P,42,47),up=[(L[1]-R[1])/Math.hypot(R[0]-L[0],R[1]-L[1]),(R[0]-L[0])/Math.hypot(R[0]-L[0],R[1]-L[1])],T=[];
  for(const i of[18,19,20,23,24,25]){const v=[];for(let k=-24;k<=20;k++){const d=k/24*W*.09;v.push(lum(px(P[i][0]+up[0]*d*-1,P[i][1]+up[1]*d)))}let m=24;for(let k=12;k<=34;k++)if(v[k]<v[m])m=k;const th=(sl+v[m])/2;if(v[m]>sl*.86){T.push(0);continue}let a=m,b=m;while(a>0&&v[a-1]<th)a--;while(b<44&&v[b+1]<th)b++;T.push((b-a+1)/24*.09)}
  T.sort((a,b)=>a-b);return{skin:'#'+sk.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),bt:(T[2]+T[3])/2}},
 // середнє обличчя й розкид: риса відхиляється настільки, наскільки відхиляється людина
 AVG:{fw:[1.19,.07],jaw:[.81,.026],cw:[.635,.028],chin:[.262,.032],ed:[.456,.017],es:[.177,.0095],eo:[.305,.04],et:[.075,.045],nw:[.177,.013],nl:[.445,.034],mh:[.635,.028],mw:[.372,.03],lp:[.104,.02],bh:[.2,.024],bt:[.034,.011]},
 params(m){const yk=1/Math.max(.8,Math.cos(m.yaw*1.9)),v={...m,fw:m.fw*yk,mw:m.mw-Math.max(0,m.smile-.03)*.7,lp:m.lp,es:m.es,eo:m.eo+Math.max(0,m.open-.05)*.3},o={},z=k=>clamp((v[k]-this.AVG[k][0])/this.AVG[k][1],-2.7,2.7);
  for(const k in this.AVG)if(Number.isFinite(v[k]))o[k]=Math.round((5+2.2*z(k))*10)/10;o.fl=Math.round((5-1.9*z('fw'))*10)/10;return o},
 async read(cv){const P=await this.points(cv);if(!P)return null;const m=this.measure(P),x=this.pixels(cv,P);m.bt=x.bt;return{P,m,look:this.params(m),skin:x.skin}},
 dots(cv,P){const x=cv.getContext('2d'),r=Math.max(1.6,Math.hypot(P[15][0]-P[1][0],P[15][1]-P[1][1])*.011);x.lineWidth=r*.8;x.strokeStyle='rgba(255,255,255,.75)';for(const[a,b,c]of[[0,16],[17,21],[22,26],[27,30],[31,35],[36,41,1],[42,47,1],[48,59,1]]){x.beginPath();for(let i=a;i<=b;i++)x.lineTo(...P[i]);if(c)x.closePath();x.stroke()}x.fillStyle='#ffd84d';for(const q of P){x.beginPath();x.arc(q[0],q[1],r,0,7);x.fill()}}};
