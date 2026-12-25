// ===== Гра =====
const $=id=>document.getElementById(id), store={get(k,d){try{return JSON.parse(localStorage.getItem('sox-'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('sox-'+k,JSON.stringify(v))}catch(e){}}};
const MOVES={
 toe:{n:'Носком',p:10,h:.36,x:.12,z:.36,d:'Нога вперед, стопа рівна, підйом іде від коліна. Повертає сокс прямо вгору.',c:'Веди палець прямо вгору.'},
 inside:{n:'Внутрішньою',p:10,h:.5,x:-.03,z:.33,d:'Коліно назовні, гомілка майже лежить, внутрішній бік стопи дивиться в небо.',c:'Веди палець угору й до середини екрана.'},
 outside:{n:'Зовнішньою',p:15,h:.46,x:.36,z:.1,d:'Нога піднімається вбік, корпус відхиляється в інший, стопа рівна зовнішнім боком угору.',c:'Веди палець угору й до краю екрана.'},
 knee:{n:'Коліном',p:12,h:.9,x:.1,z:.34,d:'Стегно піднімається до горизонталі. Рятує, коли сокс летить близько до тіла.',c:'Веди палець високо вгору.'},
 clipper:{n:'Кліпер',p:25,h:.42,x:-.27,z:-.27,d:'Удар внутрішнім боком за опорною ногою. Головний рух фрістайлу.',c:'Веди палець через середину, за другу ногу.'},
 head:{n:'Головою',p:15,h:1.8,x:0,z:.02,d:'Тіло стає просто під сокс, коліна пружинять, удар чолом і маківкою вгору. Найвищий підбій у грі.',c:'Торкнись верхньої половини екрана, поки сокс угорі, і змахни вгору.'},
 cap:{n:'У кепку',p:30,d:'Коліна м’яко гасять падіння, руки ловлять рівновагу, сокс лишається на голові.',c:'Торкнись верхньої половини екрана й тримай палець нерухомо. Змах угору скидає сокс далі.'},
 stall:{n:'Стол',p:20,d:'Стопа опускається разом із соксом, гасить швидкість і тримає його на собі.',c:'Підніми ногу й тягни палець униз у мить дотику. Змах угору підкидає знову.'},
 heel:{n:'П’яткою',p:25,z:.34,x1:1},sh:{n:'Плечем',p:25,x1:1},bum:{n:'Задом',p:30,x1:1},chest:{n:'Грудьми',p:25,x1:1},belly:{n:'Пузом',p:30,x1:1},
 atw:{n:'Навколо світу',p:40,d:'Підбив, обвів сокс ногою по колу, поки він у повітрі, і зловив тією ж ногою.',c:'Підбий м’яко й одразу намалюй пальцем коло. Потім злови тією ж ногою.'}};
// тяжіння: 6.2 казуальне, 9.81 справжнє. Висота ударів та сама (GK), але сокс рухається швидше
let GRAV=6.2,GK=1;const setGrav=real=>{GRAV=real?9.81:6.2;GK=Math.sqrt(GRAV/6.2)},myGrav=()=>store.get('grav',0)==1,rec=k=>k+(GRAV>7?'R':'');
const SURF=['toe','inside','outside','knee','clipper','heel'];
let W=1,H=1,ren,scene,cam,world,bagM,shadowRing,tgM,meR,trail,trailP=[];
const G={mode:'menu',ps:[],me:-1,bag:{st:'none',p:V(),v:V(),by:-1,to:-1,t:0},rally:0,hacks:0,cyc:new Set(),pts:0,row:0,last:'',seq:0,lvl:store.get('lvl','easy'),n:store.get('n',3),my:cleanLook(store.get('my',LOOKS[store.get('look',0)%6]||LOOKS[0])),name:store.get('name',''),best:store.get('best',{}),bones:false,now:0,demo:null,wait:0};
// ---------- звук ----------
const AU={tr:clamp(store.get('trk2',0),-1,6),on:store.get('snd',true),c:null,beat:0,
 init(){if(this.c){this.c.resume();if(!this.cl)this.clap();this.play();return}try{const A=window.AudioContext||window.webkitAudioContext;const c=this.c=new A();this.m=c.createGain();this.m.gain.value=this.on?1:0;this.m.connect(c.destination);
  const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=b;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=480;g.gain.value=.035;l.frequency.value=.12;lg.gain.value=.022;l.connect(lg).connect(g.gain);s.connect(f).connect(g).connect(this.m);s.start();l.start();this.socks();setTimeout(()=>{if(!this.cl)this.clap()},900);}catch(e){}this.play()},
 tone(t,f,d,g,type='sine',f2,out){const c=this.c,o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(g,t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(out||this.m);o.start(t);o.stop(t+d+.02)},
 noise(t,d,g,fr,type='bandpass',out){const c=this.c,s=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain();s.buffer=this.nb;f.type=type;f.frequency.value=fr;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(a).connect(out||this.m);s.start(t,Math.random());s.stop(t+d)},
 // ---------- музика: справжні записи з вільною ліцензією, файли в music/ ----------
 // [файл, назва, стиль, удари за хвилину, перша доля]
 TR:[['redwine','Dark Red Wine','регі',94,.38],['sunny','Reggae','регі',79,0],['rhasta','Rhastafarian','регі',66.5,.43],['dub','Dub Eastern','даб',52.5,.1],['beach','Beachfront Celebration','пляжна',120,.03],['street','Street Party','вечірка',114,.47],['lofi','Old Age','лоу-фай',63.8,.62]],
 tname(){return this.tr<0?'Без музики':this.TR[this.tr][1]},
 pickT(d){this.tr+=d;if(this.tr>=this.TR.length)this.tr=-1;if(this.tr<-1)this.tr=this.TR.length-1;store.set('trk2',this.tr);this.play()},
 // файл вантажиться лише тоді, коли трек обрали; після кінця грає наступний
 play(){const T=this.TR[this.tr];let a=this.el;if(!T||!this.on||document.hidden){a&&a.pause();return}
  if(!a){a=this.el=new Audio();a.preload='auto';a.volume=.55;a.onended=()=>{this.tr=(this.tr+1)%this.TR.length;store.set('trk2',this.tr);G.pk&&G.mode=='menu'&&G.pk();this.play()}}
  if(a.k!=T[0]){a.k=T[0];a.src='music/'+T[0]+'.mp3'}if(a.paused)a.play().catch(()=>{})},
 pulse(){const T=this.TR[this.tr],a=this.el;if(!T||!a||a.paused)return;const n=Math.floor((a.currentTime-T[4])*T[3]/60);if(n!=this.bn){this.bn=n;this.beat=1}},
 // ---------- удари сокса: справжні записи, для кожної частини тіла свій набір ----------
 SG:{toe:'toe',inside:'side',outside:'side',heel:'heel',clipper:'heel',knee:'knee',head:'head',sh:'body',sh1:'body','sh-1':'body',chest:'body',belly:'body',bum:'body'},
 GR:{beach:'sand',mick:'grass',wood:'grass',rave:'grass',bar:'hard',baro:'hard',flat:'hard',city:'hard'},
 // стрічка починається з клацання: за ним знаходимо початок, бо телефони по-різному зсувають mp3
 socks(){if(this.sk)return;this.sk=1;const c=this.c;c.decodeAudioData(Uint8Array.from(atob(KICKS),x=>x.charCodeAt(0)).buffer,B=>{const d=B.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.25)i++;this.s0=i/B.sampleRate;this.sb=B},()=>{})},
 // k: набір, g: гучність, r: висота. Той самий запис двічі поспіль не грає
 hit(k,g,r=1){const L=KICKI[k];if(!this.sb||!L)return false;const c=this.c,h=this.hl||(this.hl={});let i=Math.floor(Math.random()*(k in h?L.length-1:L.length));if(k in h&&i>=h[k])i++;h[k]=i;const s=c.createBufferSource(),a=c.createGain();s.buffer=this.sb;s.playbackRate.value=r*(.92+Math.random()*.17);a.gain.value=g*(.88+Math.random()*.24);s.connect(a).connect(this.m);s.start(c.currentTime,Math.max(0,this.s0+L[i][0]-.002),L[i][1]);return true},
 kick(p=.5,su){if(!this.c)return;if(this.hit(su=='wall'?'hard':Object.hasOwn(this.SG,su)?this.SG[su]:'toe',.72+p*.5,.95+p*.12))return;const t=this.c.currentTime;this.tone(t,150+p*60,.1,.5,'sine',60);this.noise(t,.07,.4,900+p*900)},
 stall(){if(!this.c||this.hit('catch',.75))return;const t=this.c.currentTime;this.noise(t,.13,.22,600);this.tone(t,190,.09,.2,'sine',120)},
 hop(s){if(!this.c)return;const t=this.c.currentTime;this.noise(t,s?.3:.16,.16,s?1500:700);if(!s)this.tone(t,170,.14,.14,'sine',330)},
 drop(){if(!this.c)return;const t=this.c.currentTime;if(!this.hit(this.GR[mapK]||'sand',.8))this.noise(t,.22,.4,300,'lowpass');this.tone(t,220,.35,.07,'triangle',110)},
 hack(n){if(!this.c)return;const t=this.c.currentTime;[0,4,7,12,16].slice(0,3+Math.min(2,n)).forEach((s,i)=>this.tone(t+i*.075,440*2**(s/12),.35,.14,'triangle'))},
 clap(big){if(!this.c||!this.on)return;const c=this.c;if(!this.cl){this.cl=[];CROWD.forEach((b,i)=>c.decodeAudioData(Uint8Array.from(atob(b),x=>x.charCodeAt(0)).buffer,d=>this.cl[i]=d,()=>{}))}
  const t=c.currentTime,B=this.cl[big?1:0];if(!B||t<(this.clT||0))return;this.clT=t+(big?3.5:4);const s=c.createBufferSource(),g=c.createGain();s.buffer=B;s.playbackRate.value=.97+Math.random()*.06;g.gain.value=big?.4:.24;s.connect(g).connect(this.m);s.start(t)},
 splash(){if(!this.c)return;const t=this.c.currentTime;this.noise(t,.5,.7,900,'lowpass');this.noise(t+.05,.7,.3,2600);this.tone(t+.12,300,.16,.2,'sine',700);this.tone(t+.3,420,.12,.12,'sine',900)},
 rustle(){if(!this.c)return;const t=this.c.currentTime;for(let i=0;i<9;i++)this.noise(t+i*.055+Math.random()*.03,.07,.35*(1-i/10),3200+Math.random()*2500)},
 yoohoo(big){this.clap(big)},
 set(v){this.on=v;store.set('snd',v);if(this.m)this.m.gain.value=v?1:0;this.play()}};
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
// ---------- гравці ----------
class Player{constructor(look,i,N,R,name,kind){this.i=i;this.kind=kind;this.name=name;const a=N==1?Math.PI:Math.PI+i/N*Math.PI*2;this.seat=V(Math.sin(a)*R,0,Math.cos(a)*R);if(N==1)this.seat.set(0,0,-.6);this.fy=this.fc=0;this.sx=1;this.ry=a+Math.PI;this.off=V();this.vel=V();this.want=null;this.feet={1:nf(1),'-1':nf(-1)};this.rig=new Rig(typeof look=='object'?look:LOOKS[look%LOOKS.length]);this.home=V();this.jy=0;this.sa=0;this.scr=null;this.row=0;scene.add(this.rig.g,this.rig.sk);this.rig.skeleton(G.bones)}
 // ry = r0 (куди дивиться місце в колі) + fy (куди гравець повернув героя)
 get ry(){return this.r0+this.fy}
 set ry(v){this.r0=v}
 // напрямок і точка відносно місця, а не тіла: для камери, ходьби й пасів
 out(x,z){const c=Math.cos(this.r0),s=Math.sin(this.r0);return V(x*c+z*s,0,z*c-x*s)}
 inn(p,o){const c=Math.cos(this.r0),s=Math.sin(this.r0),x=p.x-o.x,z=p.z-o.z;return V(x*c-z*s,p.y,x*s+z*c)}
 get pos(){return this.seat.clone().add(this.off)}
 // світ -> тіло; без base враховує стрибок і оберт
 loc(p,base){const o=base||this.pos,a=base?this.ry:this.ry+this.sa,c=Math.cos(a),s=Math.sin(a),x=p.x-o.x,z=p.z-o.z;return V(x*c-z*s,base?p.y:p.y-this.jy,x*s+z*c)}
 wor(p,base){const o=base||this.pos,a=base?this.ry:this.ry+this.sa,c=Math.cos(a),s=Math.sin(a);return V(o.x+p.x*c+p.z*s,base?p.y:p.y+this.jy,o.z-p.x*s+p.z*c)}
 hand(){return this.rig.b['hand-'].getWorldPosition(V()).add(V(0,-.03,0)).addScaledVector(this.wor(V(0,0,1),V()),.06)}
 dispose(){scene.remove(this.rig.g,this.rig.sk);this.rig.dispose()}}
const nf=s=>({on:false,x:s*.12,y:.12,z:.3,vx:0,vy:0,low:false,surf:'toe',tx:s*.12,ty:.12,rel:0});
function surfOf(s,x,y){const o=x*s-.1;return y>.68?'knee':o>.15?'outside':o<-.33?'clipper':o<-.07?'inside':'toe'}
function clearPs(){G.ps.forEach(p=>p.dispose());G.ps=[]}
const faceMap=()=>{if(world&&world.turn)world.turn(0)};
// ---------- онлайн: спільне поле ----------
// Усі телефони дивляться з одного боку: хто стоїть ліворуч, той ліворуч у кожного. Гравці стоять дугою зліва направо
// в порядку списку й трохи розвернуті до камери, щоб нікого не було видно зі спини. Місця: [x, z]
const ARC={2:[[-.85,0],[.85,0]],3:[[-1,.45],[0,-.75],[1,.45]],4:[[-1.1,.6],[-.58,-.8],[.58,-.8],[1.1,.6]],5:[[-1.15,.8],[-.9,-.55],[0,-1.4],[.9,-.55],[1.15,.8]],6:[[-1.15,.95],[-1.1,-.4],[-.5,-1.5],[.5,-1.5],[1.1,-.4],[1.15,.95]]};
const stage=()=>G.mode=='online'&&!!ARC[G.ps.length];
function toStage(){document.body.classList.toggle('stg',stage());if(stage())G.ps.forEach((P,i)=>{const[x,z]=ARC[G.ps.length][i];P.seat.set(x,0,z);P.ry=-clamp(x*.75,-.8,.8)})}
// куди махати, щоб дати пас j: на спільному полі за тим, де друг на екрані, інакше за напрямком від тіла
function aimAng(P,j){if(!stage()){const l=P.inn(G.ps[j].seat,P.seat);return Math.atan2(l.x,l.z)}
 const o=G.ps.filter(q=>q!=P).map(q=>{const x=q.seat.x-P.seat.x,u=(P.seat.z-q.seat.z)*.5;return{i:q.i,s:x<0?-1:1,a:Math.abs(Math.atan2(x,u))}}),me=o.find(e=>e.i==j);if(!me)return 0;
 const g=o.filter(e=>e.s==me.s).sort((a,b)=>b.a-a.a);let c=g.length>1?1.25:.95;for(const e of g){const a=Math.min(e.a,c);if(e==me)return a*e.s;c=a-.32}return 0}
// коли набиваю я, камера на моєму телефоні трохи обходить героя, щоб він не стояв боком і було видно обидві ноги
function orb(P,on,dt){const th=stage()?wrap(P.ry):P.fy,a=P.sx>0?th:wrap(th-Math.PI);return G.oa=damp(G.oa||0,on?clamp(a*.6,-.42,.42):0,4,dt)}
// де на екрані межа між лівою й правою ногою: по самому герою, а не по середині екрана
const legX=P=>stage()&&P&&wide<.6?clamp(scrP(P.pos.setY(.8)).x,W*.3,W*.7):W/2;
// камера спільного поля: рівно стільки, щоб усі влізли, де б вони не бігали
function stageCam(hf,dt){let a=9,b=-9;for(const q of G.ps){const p=q.pos;a=Math.min(a,p.x);b=Math.max(b,p.x)}const cx=(a+b)/2,t=Math.tan(hf/2);let z=4.6,m=0;for(const q of G.ps){const p=q.pos;z=Math.max(z,p.z+(Math.abs(p.x-cx)+.5)/t);m+=p.z/G.ps.length}
 const B=world.box;if(B)z=Math.min(z,B[2]);const w=V(cx,1.55+(z-m)*.19,z),wl=V(cx,.38,m);
 // камера одна на всіх: їде до того, хто набиває, а після пасу до того, кому летить сокс. Героя не центруємо: хто ліворуч, той і в кадрі ліворуч
 const g=G.bag,P=G.ps[g.to],on=P&&!g.wild&&(g.st=='stall'||g.st=='air');wide=G.cut?1:damp(wide,on?0:1,on?3.6:3.2,dt);
 if(on){const p=P.pos.setY(P.jy);if(!G.fc||G.cut||wide>.97)G.fc=p;else G.fc.lerp(p,1-Math.exp(-4.5*dt))}
 if(G.fc&&wide<.999){const p=G.fc,e=wide*wide*(3-2*wide),my=on&&g.to==G.me,o=orb(G.ps[G.me],my,dt);G.ox=damp(G.ox??.27,my?.1:.27,4,dt);const x=p.x-clamp(p.x,-1,1)*G.ox,d=Math.max(3.7,.84/t+.1),h=p.y*.4;w.lerp(V(B?clamp(x+Math.sin(o)*d,.4-B[0],B[0]-.4):x+Math.sin(o)*d,1.55+h,B?Math.min(p.z+Math.cos(o)*d,B[2]):p.z+Math.cos(o)*d),1-e);wl.lerp(V(x,.74+h,p.z),1-e)}
 const k=1-Math.exp(-(G.cut?999:lerp(12,4,wide))*dt);G.cut=0;camP.lerp(w,k);camL.lerp(wl,k)}
function setup(list,me){clearPs();G.list=list;G.aimP=-1;const N=list.length,R=[0,1,1.45,1.6,1.8,2,2.15][N]||2.3;G.R=R;G.ps=list.map((l,i)=>new Player(l.look,i,N,R,l.name,l.kind));G.ps.forEach((p,i)=>{p.peer=list[i].peer;p.bot=list[i].bot});toStage();G.cut=1;G.me=me;G.aimJ=-1;G.bag={st:'none',p:V(),v:V(),by:-1,to:-1,t:0};G.cyc.clear();G.rally=0;G.hacks=0;G.pts=0;G.row=0;G.last='';hud();chips();faceMap()}
// ---------- сокс ----------
const net=()=>G.mode=='online'&&ON.room, mine=i=>i==G.me, auth=i=>mine(i)||(!net()&&true);
function emitBag(x={}){if(!net())return;const b=G.bag;G.seq++;ON.send({seq:G.seq,n:G.ps.length,st:b.st,p:b.p.toArray().map(r3),v:b.v.toArray().map(r3),by:id(b.by),to:id(b.to),s:b.s||0,su:b.su||'',ks:b.ks||'',pt:b.part||'',ra:G.rally,hk:G.hacks,cy:[...G.cyc].map(id),w:b.wild?1:0,fi:SPC.on*10+SPC.uc,rs:ON.sig,...x})}
const r3=v=>Math.round(v*1000)/1000, id=i=>G.ps[i]?.peer??null;
function hold(i){const b=G.bag;b.st='held';b.by=b.to=i;b.v.set(0,0,0);b.t=0;G.rally=0;G.hacks=0;G.cyc.clear();G.ps.forEach(p=>{p.row=0;p.scr=null;p.want={x:0,z:0}});b.wild=0;b.wh='';G.row=0;trailP=[];hud();
 G.aimJ=-1;if(mine(i))hint(G.ps.length>1?'Подача твоя: свайпни в бік імені того, кому кидаєш':'Торкнись екрана, щоб підкинути сокс');else hint(net()?'Подає '+G.ps[i].name:'')}
function fly(p,v,by,to,extra){const b=G.bag;b.st='air';b.p.copy(p);b.v.copy(v);b.by=by;b.to=to;b.t=0;b.s=0;const P=G.ps[to];b.wild=0;b.why='';b.wind=0;b.wa=null;b.wok=0;b.dd=0;if(P&&P.kind=='bot')botPlan(P,extra);if(mine(to)&&by!=to)hint('')}
const timeTo=(p,v,h)=>{const d=v.y*v.y+2*GRAV*(p.y-h);return d<0?.05:(v.y+Math.sqrt(d))/GRAV};
function aimAt(p,tgt,vy){const T=timeTo(p,{y:vy},tgt.y);return V((tgt.x-p.x)/T,vy,(tgt.z-p.z)/T)}
// де гравець зараз: друг онлайн міг відійти від свого місця
const spot=P=>P.seat.clone().add(P.kind=='net'?P.off:P.home);
function passTo(i,j,p,pow=0,err=0){const P=G.ps[j],r=()=>(Math.random()-.5)*2;const t=P.out(r()*(.14+err),.36+r()*(.08+err*.6)).add(spot(P)).setY(.5);const apex=Math.max(1.95+pow*.45,p.y+.35);const vy=Math.sqrt(2*GRAV*Math.max(.35,apex-p.y));fly(p,aimAt(p,t,vy),i,j)}
function kickTo(i,p,a,sp,err=0){const me=G.ps[i],L=G.lvl,j=pick(a);
 // з друзями онлайн пас завжди долітає: від сили змаху залежить лише висота дуги
 if(L=='easy'||net()){passTo(i,j,p,clamp((sp-3.5)/(L=='easy'?3:8),0,1),net()?Math.min(err,.04):err);return j}
 // сила змаху = дальність; на «чесно» ще й напрям без підправлення
 const rt=L=='mid'?(sp/6)**.32:(sp/6)**.34,lo=L=='mid'?.8:.86,hi=L=='mid'?1.25:1.2,l=me.inn(spot(G.ps[j]),me.pos),D=Math.hypot(l.x,l.z)-.36,ta=Math.atan2(l.x,l.z),l0=me.inn(G.ps[j].seat,me.seat),t0=Math.atan2(l0.x,l0.z),aa=clamp(a,-1.45,1.45)*1.15,ang=L=='mid'?ta+clamp(aa-t0,-.5,.5)*(rt>hi+.2?1:.25):ta+(aa-t0)*.55;
 const far=rt>hi+.24,d=far?5.5+(rt-hi-.24)*34:rt>hi?D*(1+(rt-hi)*2.4):rt<lo?Math.max(.45,D*(1-(lo-rt)*4)):D,pw=rt>hi?1:rt<lo?-1:0;
 const tgt=me.out(Math.sin(ang)*Math.min(d,18),Math.cos(ang)*Math.min(d,18)).add(me.pos).setY(far?.06:.5);const apex=Math.max(p.y+.3,far?2.6+Math.min(d,18)*.13:1.95+(rt-1)*.8),v=aimAt(p,tgt,Math.sqrt(2*GRAV*(apex-p.y)));
 let q=-1,bd=1.2;G.ps.forEach((P,k)=>{if(k==i)return;const u=spot(P).add(P.out(0,.36)),e=Math.hypot(tgt.x-u.x,tgt.z-u.z);if(e<bd){bd=e;q=k}});
 if(far||q<0){fly(p,v,i,i);G.bag.wild=1;G.bag.why=far?'Засильно! ':pw>0?'Перелетів! ':pw<0?'Не долетів! ':'Повз! ';return -1}
 fly(p,v,i,q);return q}
function passed(j){if(j>=0)LEARN.ev('pass');if(G.mode!='pass')return;if(j<0){G.strk=0;return}if(j==G.tg){G.strk++;G.pts+=20+5*Math.min(6,G.strk);const r=G.best[rec('pass')]||0;if(G.strk>r){G.best[rec('pass')]=G.strk;store.set('best',G.best)}pop('Влучив! Серія '+G.strk,G.strk%5==0?'big':'hot');if(G.strk%5==0){AU.yoohoo(true);G.ps.forEach(p=>p.rig.cheer=1)}}else{pop('Це був пас: '+G.ps[j].name,'low');G.strk=0}hud();newTg(j)}
function newTg(not){let j;do j=Math.floor(Math.random()*G.ps.length);while(j==G.me||(j==not&&Math.random()<.8));G.tg=j;hint('Пас: '+G.ps[j].name);hud()}
function selfPop(i,p,vy,lx,lz,ex){const P=G.ps[i];let t=P.wor(V(lx,.5,lz),P.pos);if(P.kind=='me')t=inArea(P,t);fly(p,aimAt(p,t,vy*GK),i,i,ex)}
function touch(i,su,kind,q){const P=G.ps[i];if(G.demo)return;G.bag.ks=su;const J=JMP.tag(P);G.rally++;if(!G.cyc.has(i))G.cyc.add(i);P.row=G.bag.by==i&&G.rally>1?P.row+1:1;let hk=false;
 if(G.ps.length>1&&G.cyc.size==G.ps.length){G.hacks++;G.cyc.clear();hk=true;G.ps.forEach(p=>p.rig.cheer=.9);AU.hack(G.hacks);EMO.mood('hack',i);if(G.mode!='menu')AU.yoohoo(G.hacks>1);pop(['Хак!','Подвійний хак!','Потрійний хак!'][G.hacks-1]||G.hacks+'× хак!','big')}
 LEARN.ev(kind=='stall'?'stall':'touch',su);SPC.gain(P,su,kind,J);const cap=su=='head'&&kind=='stall',epic=kind=='atw'||su[1]=='_'||su=='clipper'||su=='bum'||su=='chest'||su=='belly'||su=='heel'||cap||J.m>2;if(!hk&&(epic||G.rally%10==0))EMO.mood(epic?'epic':'rally',i);if(epic&&!hk&&G.mode!='menu'){AU.yoohoo(kind=='atw');G.ps.forEach((p,j)=>{if(j!=i)p.rig.cheer=1.1})}
 if(su=='head')P.rig.nod=.3;
 if(mine(i)){const hog=G.ps.length>1&&P.row>8;let pts=MOVES[su].p*(kind=='stall'?2:1);if(kind=='atw')pts=MOVES.atw.p;if(cap)pts=MOVES.cap.p;pts*=J.m;if(su[1]=='_')pts*=Math.max(1,SPC.uc);if(G.last==su+kind+J.k)pts=Math.round(pts/2);if(q>.75)pts+=5;pts*=1+G.hacks;G.last=su+kind+J.k;if(hog)pts=0;G.pts+=pts;
  if(hog){if(!hk)pop('Дай і друзям пограти')}else trick(SPC.pre+J.pre+(kind=='atw'?'Навколо світу':cap?(P.rig.look.hat&&P.rig.look.hat!='band'?'У кепку!':'На голову!'):kind=='stall'?'Стол: '+MOVES[su].n.toLowerCase():MOVES[su].n)+(q>.75?', чисто':''),pts,epic)}
 hud()}
function drop(i){const b=G.bag;const wl=b.wild,wh=world.land(b.p);b.wh=wh;G.ps.forEach(p=>{p.want={x:0,z:0};p.scr=null});if(G.ps[i])G.ps[i].shrug=1.6;EMO.mood('drop',i);b.st='dead';b.t=0;b.v.multiplyScalar(.25);b.v.y=0;b.to=i;wh=='water'?AU.splash():wh=='bush'?AU.rustle():AU.drop();if(mine(i))buzz(60);G.strk=0;const k=rec(G.mode=='pass'?'prally':G.ps.length>1?(net()?'online':'circle'):'solo');if(!G.demo&&G.mode!='menu'&&G.rally>0){const old=G.best[k]||0;const top=G.rally>old;if(top){G.best[k]=G.rally;store.set('best',G.best)}pop(top&&G.rally>3?'Рекорд: '+G.rally+' '+tw(G.rally):(wh=='water'?'Плюх, у воду! ':wh=='bush'?(world.say||'Полетів у кущі! '):wl&&Math.hypot(b.p.x,b.p.z)>G.R+1?'За коло! ':wl&&b.why?b.why:G.ps.length>1?G.ps[i].name+': упав. ':'Упав. ')+G.rally+' '+tw(G.rally),'low')}}
const tw=n=>{const a=n%10,b=n%100;return a==1&&b!=11?'дотик':a>1&&a<5&&(b<11||b>14)?'дотики':'дотиків'};
// ---------- бот: план дотику ----------
function botPlan(P,ex){if(SPC.bot(P,ex))return;const D=G.demo,b=G.bag,lv={easy:.05,mid:.03,hard:.012}[G.lvl]||.04;
 let su=D?(D.k=='stall'||D.k=='atw'?'toe':D.k=='cap'?'head':D.k):null;const at=h=>{const T=timeTo(b.p,b.v,h);return{T,l:P.loc(V(b.p.x+b.v.x*T,h,b.p.z+b.v.z*T),P.seat)}};
 const {l}=at(.5);if(!su){const r=Math.random();su=r<.34?'inside':r<.6?'toe':r<.76?'knee':r<.92?'outside':'clipper'}
 if(!D&&b.v.y>0&&b.p.y+b.v.y*b.v.y/(2*GRAV)>1.98&&Math.random()<.16)su='head';if(ex&&ex.land)su='toe';
 let s=l.x-P.loc(P.pos,P.seat).x>0?1:-1;if(ex&&ex.s)s=ex.s;else if(D)s=D.s;else if(Math.random()<.2)s=-s;const m=MOVES[su],a=at(m.h);
 const kind=ex&&ex.land?ex.land:D?(D.k=='stall'||D.k=='cap'?'stall':D.k=='atw'?'atwset':'kick'):Math.random()<(su=='head'?.5:.13)&&su!='knee'?'stall':Math.random()<.1&&su=='toe'?'atwset':'kick';
 const w=V(s*m.x,m.h,m.z);let ox=a.l.x-w.x,oz=a.l.z-w.z;const far=Math.hypot(ox,oz)>1;ox=clamp(ox,-.9,.9);oz=clamp(oz,-.9,.9);
 P.want={x:ox,z:oz};P.scr={s,su,kind,t0:G.now+a.T,h:m.h,w,miss:!D&&G.mode!='pass'&&G.rally>0&&(far||Math.random()<lv*(1+G.rally*.012)),hit:false,left:P.scr&&P.scr.left!=null&&b.by==P.i?P.scr.left-1:Math.floor(Math.random()*3.2)}}
function botFeet(P,dt){const S=P.scr,f0=P.feet;if(!S){if(!P.after)f0[1].on=f0[-1].on=false;return}if(S.su=='head'){botHead(P,S);return}if(S.m){SPC.botStep(P,S);return}const f=f0[S.s],o=f0[-S.s];if(!S.hit)o.on=o.loop?true:false;const t=G.now-S.t0,m=S.w,b=G.bag;const px=f.x,py=f.y;
 if(t<0&&P.after&&P.after.loop)return; // ногу веде «навколо світу»
 if(t>=0&&P.after&&P.after.loop&&P.after.t<S.t0-.1){P.after=null;f.swing=0}
 if(t<-.4){if(!P.after||P.after.s!=S.s)f.on=false}else{f.on=true;f.loop=0;f.surf=S.su;f.x=m.x;f.z=m.z;if(t<0){const u=smooth(-t/.4);f.x=lerp(m.x,S.s*.12,u);f.z=lerp(m.z,.13,u)}
  if(t<0){const u=clamp(-t/.4,0,1);f.y=m.y-.05-(S.su=='knee'?.4:.27)*u*u+(S.miss?-.05:0);if(S.miss)f.x+=S.s*.17}
  else if(!S.hit){S.hit=true;if(b.st=='air'&&b.to==P.i&&!S.miss){b.p.copy(P.wor(V(m.x,m.y,m.z)));
    if(S.kind=='stall'){b.st='stall';b.by=b.to=P.i;b.s=S.s;b.t=0;touch(P.i,S.su,'stall',.5);AU.stall();emitBag()}else{touch(P.i,S.su,S.kind=='atw'?'atw':'kick',.5);AU.kick(.4,S.su);botAct(P,S)}}}
  if(S.hit&&P.scr==S||S.hit){if(S.kind=='stall'&&b.st=='stall'){const u=t;f.y=m.y-.05-(u<.45?.16*Math.sin(u/.45*Math.PI/2):.16-1.3*(u-.45));if(u>.6){AU.kick(.3,S.su);b.st='air';botAct(P,S)}}else f.y=m.y-.05+.1*Math.sin(clamp(t/.2,0,1)*Math.PI)}}
 f.vx=(f.x-px)/dt;f.vy=(f.y-py)/dt}
function botHead(P,S){const b=G.bag,t=G.now-S.t0;for(const s of[1,-1])if(!P.after)P.feet[s].on=false;P.hd=t>-.6&&t<.2;if(t<0)return;if(!S.hit){S.hit=true;if(b.st!='air'||b.to!=P.i||S.miss)return;b.p.copy(headTop(P));if(S.kind=='stall'){b.st='stall';b.s=0;b.part='head';b.by=P.i;b.t=0;touch(P.i,'head','stall',.5);AU.stall();emitBag();return}touch(P.i,'head','kick',.5);AU.kick(.3,'head');botAct(P,S)}else if(S.kind=='stall'&&b.st=='stall'&&b.by==P.i&&b.t>.95){P.rig.nod=.3;AU.kick(.2,'head');botAct(P,S)}}
const headTop=P=>{return P.rig.b.head.localToWorld(V(0,P.rig.topY,-.02))};
// чим приймаємо: голова, плече (знак = бік екрана), зад
const PH={head:1.84,sh1:1.44,'sh-1':1.44,bum:1.0,chest:1.19,belly:1.05},LEAN={bum:.6,chest:-.62,belly:-.4};
const partTop=(P,k)=>k=='sh1'||k=='sh-1'?P.rig.b.chest.localToWorld(V(k=='sh1'?.155:-.155,.215,-.01)):k=='bum'?P.rig.b.hips.localToWorld(V(0,.06,-.165)):k=='chest'?P.rig.b.chest.localToWorld(V(0,.045,.155)):k=='belly'?P.rig.b.spine.localToWorld(V(0,.03,.18)):headTop(P);
function botAct(P,S){botDo(P,S);emitBag()}
function botDo(P,S){const D=G.demo,p=G.bag.p.clone(),i=P.i;P.after=S.su=='head'||S.m?null:{s:S.s,su:S.su,t:G.now,w:S.w,loop:S.kind=='atwset'};
 if(D||G.ps.length==1||S.kind=='atwset'||(S.left>0&&S.kind!='atw')){if(S.kind=='atwset')selfPop(i,p,2.95,S.w.x,S.w.z,{land:'atw',s:S.s});else selfPop(i,p,S.su=='head'?2.5:D?3.5:3.2+Math.random()*.7,D?S.w.x:(Math.random()-.5)*.5,.33);return}
 let j;do j=Math.floor(Math.random()*G.ps.length);while(j==i||G.mode=='menu'&&!j);if(G.me>=0&&Math.random()<.5){const h=human(1);if(h>=0)j=h}if(j==i)j=(i+1)%G.ps.length||1;if(G.mode=='pass'||G.mode=='learn')j=G.me;else if(G.lvl!='easy'&&!net()&&Math.random()<.035){const l=P.loc(G.ps[j].seat,P.seat);kickTo(i,p,Math.atan2(l.x,l.z)+(Math.random()-.5),10+Math.random()*4);P.scr=null;P.want={x:0,z:0};return}
 passTo(i,j,p,Math.random()*.7,{easy:.04,mid:.1,hard:.17}[G.lvl]*(G.mode=='pass'?.3:1)||.05);P.scr=null;P.want={x:0,z:0}}
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
// «навколо світу»: стопа з-під сокса йде всередину, над ним, назовні й знову під нього
const ORB=.5;function orbit(P,f,s,t,dir){const u=clamp(t/ORB,0,1),e=smooth(u),h=e*Math.PI*2,bl=P.loc(G.bag.p),g=Math.min(1,u*5);f.on=true;f.surf='toe';f.swing=Math.sin(u*Math.PI)**.7;f.x=bl.x-dir*s*.21*Math.sin(h);f.y=clamp(bl.y-lerp(.055,.2,g)*Math.cos(h),.1,1.34);f.z=bl.z+.02}
// після удару: проведення ноги або коло навколо сокса
function botAfter(P){const A=P.after;if(!A)return;const t=G.now-A.t,f=P.feet[A.s];if(!A.loop&&P.scr&&P.scr.s==A.s&&G.now-P.scr.t0>-.3){P.after=null;return}
 if(A.loop){const S=P.scr;if(!S||S.kind!='atw'||t>1.5){P.after=null;f.swing=0;return}orbit(P,f,A.s,t,1);const k=smooth((t-.44)/Math.max(.1,S.t0-A.t-.5));if(k>0){f.x=lerp(f.x,S.w.x,k);f.y=lerp(f.y,S.w.y-.05,k);f.z=lerp(f.z,S.w.z,k)}return}
 if(0){const u=clamp((t-.05)/.5,0,1),a=-Math.PI/2+A.s*u*Math.PI*2,bl=P.loc(G.bag.p);f.on=true;f.loop=1;f.surf='toe';f.z=A.w.z+.02;const r=.2;f.x=lerp(A.w.x,bl.x,Math.min(1,u*3))+Math.cos(a)*r;f.y=lerp(A.w.y,clamp(bl.y,.4,.62),Math.sin(u*Math.PI))+Math.sin(a)*r*.75+.12}
 else if(!A.loop&&t<.2){f.on=true;f.surf=A.su;f.x=A.w.x;f.z=A.w.z;f.y=A.w.y-.05+.13*Math.sin(t/.2*Math.PI)}else{f.on=false;f.loop=0;P.after=null}}
// ---------- мої ноги: два пальці — дві ноги ----------
const coming=()=>G.bag.st=='air'&&G.bag.to==G.me&&!G.bag.wild;
const ptr=new Map();let gain=.0044;
// де на екрані плечі мого персонажа
const scrP=v=>{v.project(cam);return{x:(v.x*.5+.5)*W,y:(.5-v.y*.5)*H}};
function shoulderAt(x,y){const P=G.ps[G.me];if(!P||P.turn)return'';const a=scrP(partTop(P,'sh1')),b=scrP(partTop(P,'sh-1')),h=Math.max(10,Math.abs(a.x-b.x)/2),c=(a.x+b.x)/2,d=Math.abs(x-c),Y=(a.y+b.y)/2+h*.25;return Math.abs(y-Y)<Math.max(34,h*1.15)&&d>h*.5&&d<h+Math.max(38,h*1.1)?((x>c)==(a.x>c)?'sh1':'sh-1'):''}
// груди й пузо: палець просто на тулубі, поки сокс летить до мене
function torsoAt(x,y){const P=G.ps[G.me];if(!P||P.turn||!coming())return'';const a=scrP(partTop(P,'sh1')),b=scrP(partTop(P,'sh-1')),n=scrP(P.rig.b.hips.getWorldPosition(V())),h=Math.max(stage()?28:16,Math.abs(a.x-b.x)/2),d=Math.abs(x-(a.x+b.x)/2),t=(y-(a.y+b.y)/2)/Math.max(30,n.y-(a.y+b.y)/2);return t>.12&&t<.48&&d<h*.62?'chest':t>=.42&&t<1&&d<h*1.05?'belly':''}
function down(e){AU.init();if(MT.on){MT.close();return}if(G.mode=='menu'){const el=$('pgs');G.drag={x:e.clientX,l:el.scrollLeft,p:Math.round(pgAt())};el.style.scrollSnapType='none';try{cvs.setPointerCapture(e.pointerId)}catch(_){}return}if(G.mode=='char'){G.spin={x:e.clientX,a:G.ca||0,y:e.clientY};try{cvs.setPointerCapture(e.pointerId)}catch(_){}return}if(G.me<0)return;const r=cvs.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const P0=G.ps[G.me],B0=G.bag,strip=y>H*.86&&!(B0.st=='held'&&mine(B0.by));const sx=P0?P0.sx:1;const mx=legX(P0);let s=strip?0:x>mx?sx:-sx;if(!strip)for(const q of ptr.values())if(q.s==s)s=-s;if([...ptr.values()].some(q=>q.s==s))return;ptr.set(e.pointerId,{s,sx,x0:x,y0:y,x,y,t:performance.now(),hx:x,hy:y,ht:performance.now(),vx:0,vy:0});try{cvs.setPointerCapture(e.pointerId)}catch(_){}
 const hq=ptr.get(e.pointerId);const sh=!strip&&(torsoAt(x,y)||shoulderAt(x,y));hq.head=!strip&&(y<H*.46||!!sh||B0.st=='stall'&&B0.s==0&&mine(B0.by));if(hq.head){G.ht=G.now;P0.part=P0.turn?'bum':B0.st=='stall'?P0.part||'head':sh?sh:x<mx-W*.26?'sh'+-sx:x>mx+W*.26?'sh'+sx:'head'}
 const mv=strip||!hq.head&&G.ps.length>1&&!coming()&&!(B0.st=='held'&&mine(B0.by))&&!(B0.st=='stall'&&mine(B0.by))&&G.mode!='learn';if(mv){hq.strip=strip;hq.head=false;hq.walk=1;hq.head=false;joy(hq);e.preventDefault();return}
 const f=G.ps[G.me]?.feet[s];if(f&&!hq.head&&G.bag.st!='held'&&!(G.bag.st=='stall'&&G.bag.s==0)){f.on=true;f.tx=f.x=s*.12;f.ty=.16;f.y=.12;f.vx=f.vy=0;f.surf='toe'}e.preventDefault()}
function move(e){if(G.mode=='menu'){if(G.drag)$('pgs').scrollLeft=G.drag.l-(e.clientX-G.drag.x);return}if(G.mode=='char'){if(G.spin)G.ca=G.spin.a-(e.clientX-G.spin.x)*.011;return}const q=ptr.get(e.pointerId);if(!q)return;const r=cvs.getBoundingClientRect(),n=performance.now();q.x=e.clientX-r.left;q.y=e.clientY-r.top;if(n-q.ht>45){q.vx=(q.x-q.hx)/(n-q.ht);q.vy=-(q.y-q.hy)/(n-q.ht);q.hx=q.x;q.hy=q.y;q.ht=n}
 if(q.walk){const P=G.ps[G.me],b=G.bag;if(!P)return;if(!q.strip&&coming()&&timeTo(b.p,b.v,.5)<.6){q.walk=0;joy(null);q.x0=q.x;q.y0=q.y;const f=P.feet[q.s];f.on=true;f.tx=f.x=q.s*.12;f.ty=.16;f.y=.12;f.vx=f.vy=0;f.surf='toe'}else{joy(q);return}}
 if(G.bag.st=='held'&&mine(G.bag.by)&&G.ps.length>1){const dx=q.x-q.x0,dy=q.y0-q.y;G.aimJ=Math.hypot(dx,dy)>34&&dy>10?pick(Math.atan2(dx,Math.max(dy,Math.abs(dx)*.35))):-1;hud();return}
 const sb=G.bag;if(q.head&&n-q.ht<90&&Math.hypot(q.vx,q.vy)>.25)G.hf={t:G.now,vx:q.vx*1000*gain,vy:q.vy*1000*gain};
 if(sb.st=='stall'&&sb.s==0&&mine(sb.by)&&sb.t>.12&&q.y0-q.y>42&&q.vy>.15&&!q.used){q.used=1;AIM(-1);headGo(q.vx*1000*gain,q.vy*1000*gain);return}
 if(!q.head&&!q.walk&&q.s&&n-q.ht<60&&!(G.now-(q.fu??-9)<.35)){const vx=q.vx*1000*gain,vy=q.vy*1000*gain;if(vy<.12)G.ff=null;else if(vy>1.5)G.ff={t:G.now,s:q.s,vx,vy,q,id:e.pointerId}}
 if(coming()||sb.st=='stall'&&mine(sb.by)){const v=Math.hypot(q.vx,q.vy)*1000*gain;AIM(G.ps.length>1&&v>PASS()*.8&&q.vy>0&&q.y0-q.y>20?aimed(Math.atan2(q.vx,q.vy)):-1)}
 // коло пальцем = навколо світу
 if(!q.head){const ddx=q.x-(q.cx??q.x0),ddy=q.y-(q.cy??q.y0);if(q.lt!=sb.lt){q.lt=sb.lt;q.turn=0;q.an=null}if(ddx*ddx+ddy*ddy>90){const a=Math.atan2(ddy,ddx);if(q.an!=null){let d=a-q.an;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;q.turn+=d}q.an=a;q.cx=q.x;q.cy=q.y}
  const F=G.ps[G.me]?.feet[q.s];if(F&&!F.orb&&!sb.wok&&Math.abs(q.turn||0)>3.4&&sb.st=='air'&&!sb.wild&&sb.by==G.me&&sb.to==G.me&&sb.s0==q.s&&timeTo(sb.p,sb.v,.35)>.36){F.orb={t:0,dir:(q.turn>0?-1:1)*q.s*q.sx,x:F.x,y:F.y,q};q.turn=0;F.on=true}}
 const f=G.ps[G.me]?.feet[q.s];if(f&&(f.on||f.low)&&!f.orb&&!q.head){f.tx=clamp(q.s*.12+(q.x-q.x0)*gain*q.sx,-.62,.62);f.ty=clamp(.16+(q.y0-q.y)*gain,.1,1.06)}}
// ходьба: джойстик під пальцем, тримаєш і йдеш
const JR=52;function joy(q){const e=$('joy');e.hidden=!q;if(!q)return;let x=q.x-q.x0,y=q.y-q.y0;const l=Math.hypot(x,y);if(l>JR){q.x0+=x*(1-JR/l);q.y0+=y*(1-JR/l);x*=JR/l;y*=JR/l}e.style.left=q.x0+'px';e.style.top=q.y0+'px';e.firstChild.style.transform=`translate(${x}px,${y}px)`;q.jx=x/JR;q.jy=y/JR}
// де можна бігати: вільний прямокутник мапи [x, назад, вперед]; меблі, багаття й друзів обходимо
function area(P,p){const B=world.run||[4.2,-3.4,4],ro=world.rot||0,q=V(p.x,0,p.z);if(ro)q.applyAxisAngle(UPV,-ro);q.x=clamp(q.x,-B[0],B[0]);q.z=clamp(q.z,B[1],B[2]);if(ro)q.applyAxisAngle(UPV,ro);
 const out=(o,r)=>{const x=q.x-o.x,z=q.z-o.z,d=Math.hypot(x,z);if(d<r&&d>1e-4){q.x=o.x+x/d*r;q.z=o.z+z/d*r}};for(const w of world.bushes||[])if(w.g)out(w.position,w.g[2]+.25);for(const o of G.ps)if(o!=P)out(o.pos,.55);return q}
// підкинутий собі сокс теж не летить туди, куди не дійти
const inArea=(P,t)=>{const f=P.wor(V(0,0,.34),V()),q=area(P,t.clone().sub(f)).add(f);q.y=t.y;return q};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// куди дивиться герой: туди, куди потягнули джойстик, і так і стоїть. На пас від друга повертається обличчям до кола,
// а щойно віддасть сокс, стає як стояв. Перед самим дотиком не крутимось, щоб нога влучила
const FACE_ME=1.3;function face(P,dt){const b=G.bag,my=(b.st=='air'&&b.to==P.i||b.st=='stall'&&b.by==P.i)&&!b.wild;
 if(P.kind=='net'){spinTo(P,P.ny||0,dt);return}if(P.kind!='me')return;
 let t=P.fc;if(my&&G.ps.length>1){if(P.st||P.fl==null)P.fl=b.by==P.i?P.fc:clamp(P.fc,-FACE_ME,FACE_ME);t=P.fl}else P.fl=null;
 if(SPC.lock(P)||my&&b.st=='air'&&b.v.y<0&&timeTo(b.p,b.v,P.hd?P.hh:.5)<.2)return;spinTo(P,t,dt)}
function spinTo(P,t,dt){const d=wrap(t-P.fy);P.fy=wrap(P.fy+clamp(d*(1-Math.exp(-13*dt)),-9*dt,9*dt));const c=Math.cos(P.r0+P.fy-(stage()?0:P.r0)-(P.kind=='me'?G.oa||0:0));if(Math.abs(c)>.2)P.sx=c<0?-1:1}
const RNG=1.25;function walk(dt){const P=G.ps[G.me];if(!P)return;P.walk=0;P.st=0;for(const q of ptr.values())if(q.walk){const m=Math.hypot(q.jx||0,q.jy||0);if(m<.2)continue;const d=stage()?V(q.jx,0,q.jy):P.out(q.jx,q.jy);if(q.strip||!coming()&&performance.now()-q.t>150){P.fc=wrap(Math.atan2(d.x,d.z)-P.r0);P.st=1}if(m<.42)continue;P.jv=d;P.home.copy(P.off).addScaledVector(d,.45);P.home.copy(area(P,P.seat.clone().add(P.home)).sub(P.seat));P.walk=m;if((G.walked=(G.walked||0)+dt)>2&&!store.get('walked',0)){store.set('walked',1)}}}
function up(e){if(G.drag){const d=e.clientX-G.drag.x,p=G.drag.p;G.drag=null;if(G.mode=='menu')goPg(clamp(p+(d<-36?1:d>36?-1:0),0,2));return}if(G.mode=='char'){G.spin=null;return}const q=ptr.get(e.pointerId);if(!q)return;ptr.delete(e.pointerId);if(q.walk){joy(null);return}const P=G.ps[G.me];if(!P)return;const f=P.feet[q.s];
 if(G.bag.st=='held'&&mine(G.bag.by)&&!q.used){if(G.ps.length==1)serve();else{const j=G.aimJ;G.aimJ=-1;if(j>=0&&e.type!='pointercancel')serve(j);else{hud();pop('Свайпни в бік імені','low')}}return}
 if(G.bag.st=='stall'&&mine(G.bag.by)&&G.bag.s==q.s){myKick(P,f,q.s,Math.max(1.4,f.vy),true)}
 if(q.head)return;f.rel=.09}
// подача: кидок рукою завжди долітає, хоч який рівень
function serve(j){LEARN.ev('serve');const P=G.ps[G.me],b=G.bag;if(!P||b.st!='held'||!mine(b.by))return;const p=P.hand();P.thr=.35;AU.stall();hint('');if(G.ps.length==1){selfPop(G.me,p,3.6,(Math.random()-.5)*.3,.34);emitBag();return}passTo(G.me,j,p,.2,.01);emitBag();pop('Лови, '+G.ps[j].name+'!','low');if(G.mode=='pass')newTg(j);hud()}
// голова
function headGo(vx,vy){const P=G.ps[G.me],k=G.bag.st=='stall'?G.bag.part||'head':P.part||'head',p=partTop(P,k),sp=Math.hypot(vx,vy);if(k=='head'||LEAN[k]<0)P.rig.nod=.3;AU.kick(.3,k);buzz(12);unturn(P);hint('');if(G.ps.length>1&&sp>PASS()&&vy>1&&aimed(Math.atan2(vx,vy))>=0){passed(kickTo(G.me,p,Math.atan2(vx,vy),sp,.03))}else{const ld=lead(P);selfPop(G.me,p,clamp(1.7+vy*.42,1.9,3.6),clamp(vx*.07*P.sx,-.35,.35)+ld.x,.34+ld.z)}G.bag.s0=0;G.bag.lt=G.now;emitBag()}
const unturn=P=>{if(P.turn)P.ut=.4};
function turn(){const P=G.ps[G.me];if(!P)return;P.turn=P.turn?0:1;P.ut=0;P.part=P.turn?'bum':'head';$('turn').setAttribute('aria-pressed',!!P.turn)}
// палець угорі: тіло біжить під сокс і присідає, якщо той летить низько
function myHead(dt){const b=G.bag,P=G.ps[G.me];if(!P)return;if(SPC.lock(P)){P.hd=false;return}if(P.ut>0&&(P.ut-=dt)<=0&&P.turn)turn();
 const q0=[...ptr.values()].find(q=>q.head);if(q0)G.ht=G.now;const k=P.part||'head',hn=PH[k]+P.jy;const my=b.st=='air'&&b.to==G.me&&!b.wild;P.hd=(q0||G.now-(G.ht??-9)<.3)&&my&&!(b.by==G.me&&G.now-(b.lt||-9)<.12);
 if(!P.hd){P.cr=0;return}const pk=b.p.y+(b.v.y>0?b.v.y*b.v.y/(2*GRAV):0);P.hh=clamp(pk-.05,hn-.52,hn);P.cr=b.v.y>0&&timeTo(b.p,b.v,P.hh)>.9?0:hn-P.hh+(k=='bum'?0:.02);
 if(b.v.y>=0||G.now-(b.lt||-9)<.15)return;const h=partTop(P,k),R={easy:.3,mid:.25,hard:.2}[G.lvl],d=Math.hypot(b.p.x-h.x,b.p.z-h.z);
 if(b.p.y<h.y-.22){P.hd=false;if(q0){q0.head=false;q0.x0=q0.x;q0.y0=q0.y;const f=P.feet[q0.s];f.on=true;f.tx=f.x=q0.s*.12;f.ty=.16;f.y=.12;f.vx=f.vy=0}return}
 if(b.p.y<h.y+.05&&d<R){const F=G.hf&&G.now-G.hf.t<.24?G.hf:null,q=1-d/R,su=k=='sh1'||k=='sh-1'?'sh':k;b.part=k;if(F&&F.vy>.8){touch(G.me,su,'kick',q);headGo(F.vx,F.vy)}else if(k=='bum'){touch(G.me,'bum','kick',q);headGo(0,2.2)}else{b.st='stall';b.by=b.to=G.me;b.s=0;b.su=su;b.t=0;touch(G.me,su,'stall',q);AU.stall();buzz(20);hint('Легко вгору: підкинути собі. Різко в бік імені: пас');emitBag()}}}
// різкий змах у бік імені = пас, усе м'якше лишається собі
const PASS=()=>G.lvl=='easy'?4.4:4.9;
function aimed(a){const P=G.ps[G.me],j=pick(a);if(j<0)return -1;return Math.abs(aimAng(P,j)-clamp(a,-1.3,1.3)*1.15)<(stage()?.6:.5)?j:-1}
const AIM=j=>{if(G.aimP!==j){G.aimP=j;hud()}};
// куди веде джойстик: підкинутий собі сокс летить трохи попереду
const lead=P=>P.walk?P.loc(P.jv,V()).multiplyScalar(.6):V();
function pick(a){const P=G.ps[G.me];let best=-1,bd=9;G.ps.forEach((q,j)=>{if(j==G.me)return;const d=Math.abs(aimAng(P,j)-clamp(a,-1.3,1.3)*1.15);if(d<bd){bd=d;best=j}});return best}
// напрям і силу беремо від пальця: стопа впирається в межі й губить швидкість
function finger(f,s,vy){let vx=f.vx*G.ps[G.me].sx,v=Math.hypot(f.vx,vy);for(const q of ptr.values())if(q.s==s&&!q.head&&!q.walk){const x=q.vx*1000*gain,y=q.vy*1000*gain,m=Math.hypot(x,y);if(y>.8&&m>v){vx=x;vy=y;v=m}}return{vx,vy,v}}
function myKick(P,f,s,vy,soft){const b=G.bag,i=G.me,p=b.p.clone(),F=finger(f,s,vy),sp=F.v,an=Math.atan2(F.vx,F.vy);P.scr=null;
 AIM(-1);unturn(P);if(!soft&&G.ps.length>1&&sp>PASS()&&F.vy>1&&aimed(an)>=0){const j=kickTo(i,p,an,sp,(b.off||0)*.12);passed(j)}
 else{const u=clamp(2.75+Math.max(0,vy)*.42,2.6,5.1);const ld=lead(P);selfPop(i,p,u,clamp(f.x*.55+f.vx*.09+(b.offx||0)*(G.lvl=='easy'?.5:1.3),-.75,.75)+ld.x,.34+ld.z);if(!soft)G.late={t:G.now,s}}
 b.s0=s;b.lt=G.now;AU.kick(clamp(vy/5,0,1),f.surf);buzz(12);emitBag()}
// помах ногою трохи зарано чи вбік однаково дістає сокс, якщо він поряд
function flick(P,b,bl){const F=G.ff;if(!F||G.now-F.t>{easy:.19,mid:.17,hard:.14}[G.lvl])return;if(b.st!='air'||b.to!=G.me||b.wild||b.v.y>0||bl.y<.2||bl.y>.92||Math.abs(bl.x)>.7||Math.abs(bl.z)>.75||b.by==G.me&&G.now-(b.lt||-9)<.2)return;const f=P.feet[F.s];if(!f||f.orb)return;if(ptr.has(F.id)&&performance.now()-F.q.ht>110){G.ff=null;return}G.ff=null;F.q.fu=G.now;f.on=true;f.low=false;P.act=F.s;{const o=P.feet[-F.s];if(o.on){o.on=false;o.low=true}}f.rel=.12;f.x=f.tx=clamp(bl.x,-.62,.62);f.y=f.ty=clamp(bl.y-.05,.12,1);f.z=clamp(bl.z,P.turn?.2:-.05,.5);f.surf=P.turn?'heel':surfOf(F.s,f.x,f.y);f.vx=F.vx*F.q.sx;f.vy=F.vy;const q=F.q;q.x0=q.x-(f.x-F.s*.12)/gain*q.sx;q.y0=q.y+(f.y-.16)/gain;b.off=.2;b.offx=0;const atw=b.wok&&b.s0==F.s;b.wok=0;b.dd=0;touch(G.me,f.surf,atw?'atw':'kick',.7);myKick(P,f,F.s,F.vy)}
// змах розігнався вже після дотику: якщо він сильний і в бік імені, це все одно пас
function lateKick(P,b){const K=G.late;if(!K)return;if(G.now-K.t>.13||b.st!='air'||b.by!=G.me||b.to!=G.me){G.late=null;return}const F=finger(P.feet[K.s],K.s,0),an=Math.atan2(F.vx,F.vy);if(G.ps.length<2||F.v<=PASS()||F.vy<1||aimed(an)<0)return;G.late=null;passed(kickTo(G.me,b.p.clone(),an,F.v,.03));b.s0=K.s;b.lt=G.now;AU.kick(clamp(F.v/8,0,1),'toe');emitBag()}
// одна нога завжди опорна, крім стрибка: у повітрі лише та, яку тягнуть вище; друга чекає на землі
function oneUp(P,b){const A=P.feet[1],B=P.feet[-1],up=f=>f.on||f.low;if(P.air||!up(A)||!up(B)){for(const f of[A,B])if(f.low){f.low=false;f.on=true}return}
 const lock=[1,-1].find(s=>P.feet[s].orb||b.st=='stall'&&b.by==G.me&&b.s==s),w=lock||(P.act&&P.feet[-P.act].ty<P.feet[P.act].ty+.06?P.act:A.ty>=B.ty?1:-1);P.act=w;const f=P.feet[w],o=P.feet[-w];if(f.low){f.low=false;f.on=true}if(!o.low){o.low=true;o.on=false}o.y=damp(o.y,.12,20,.008);o.x=damp(o.x,-w*.12,20,.008);o.vx=o.vy=0}
function myFeet(dt){const P=G.ps[G.me];if(!P)return;SPC.step(P);if(SPC.lock(P)){P.feet[1].on=P.feet[-1].on=false;return}const b=G.bag;oneUp(P,b);lateKick(P,b);const bl=P.loc(b.p);flick(P,b,bl);
 for(const s of[1,-1]){const f=P.feet[s];const held=[...ptr.values()].some(q=>q.s==s);if(!held&&f.low){f.low=false;f.ty=.02}if(!held&&f.on){f.rel-=dt;if(f.rel<0){f.ty=.02;if(f.y<.13)f.on=false}}if(f.orb){const o=f.orb;if(b.st!='air'){f.orb=null;f.swing=0}else{o.t+=dt;orbit(P,f,s,o.t,o.dir);const k=smooth(o.t/.13);f.x=lerp(o.x,f.x,k);f.y=lerp(o.y,f.y,k);f.vx=f.vy=0;if(o.t>=ORB){f.orb=null;f.swing=0;b.wok=1;f.tx=f.x;f.ty=f.y;f.rel=.3;const q=o.q;q.x0=q.x-(f.x-s*.12)/gain*q.sx;q.y0=q.y+(f.y-.16)/gain;pop('Обвів! Лови','hot')}continue}}if(!f.on)continue;
  const ox=f.x,oy=f.y,k=1-Math.exp(-34*dt);f.x+=(f.tx-f.x)*k;f.y+=(f.ty-f.y)*k;const c=1-Math.exp(-32*dt);f.vx=lerp(f.vx,(f.x-ox)/dt,c);f.vy=lerp(f.vy,(f.y-oy)/dt,c);
  if(!(b.st=='stall'&&b.s==s)&&!(b.by==G.me&&b.s0==s&&G.now-(b.lt||-9)<.2))f.surf=P.turn?'heel':surfOf(s,f.x,f.y);const zt={heel:clamp(bl.z,.24,.46),toe:clamp(bl.z,.2,.5),inside:clamp(bl.z,.2,.45),outside:clamp(bl.z,-.05,.32),knee:clamp(bl.z,.24,.4),clipper:-.26}[f.surf];f.z=damp(f.z,b.to==G.me&&b.st=='air'?zt:MOVES[f.surf].z,20,dt);
  // стол: сокс лежить на нозі
  if(b.st=='stall'&&b.by==G.me&&b.s==s){b.peak=Math.max(b.peak||0,f.vy);if(b.peak>1.1&&f.vy<b.peak*.9){f.vy=b.peak;b.p.copy(P.wor(V(f.x,f.y+.06,f.z)));myKick(P,f,s,b.peak)}continue}
  if(b.st!='air'||b.to!=G.me||b.wild)continue;
  // контакт
  const R=G.lvl=='easy'?.25:G.lvl=='mid'?.2:.16,dx=bl.x-f.x,dy=bl.y-(f.y+.055),rv=b.v.y-f.vy-(P.air?P.ju:0);if(G.now-(b.lt||-9)<.2&&b.by==G.me)continue;
  if(Math.abs(dx)<R&&Math.abs(bl.z-f.z)<.42&&rv<0&&dy<.05+Math.max(0,-rv*dt)&&dy>-.17){const q=1-Math.abs(dx)/R;b.off=1-q;b.offx=dx;b.p.copy(P.wor(V(f.x+dx*.5,f.y+.06,f.z)));const ez=(G.lvl=='easy'||G.mode=='learn')&&Math.abs(f.vy)<=.35;if(!ez&&f.vy>=-.25&&f.vy<.35){ // нерухома нога: мішечок м’який, майже не відскакує
    b.dd=(b.dd||0)+1;if(b.dd>2)continue;const dd=b.dd;fly(b.p.clone(),aimAt(b.p,P.wor(V(f.x+dx*2+s*.05,.3,f.z+.06),P.pos),dd>1?.8:1.35),G.me,G.me);b.dd=dd;b.s0=s;b.lt=G.now;AU.stall();emitBag();continue}
   b.dd=0;const atw=b.wok&&b.s0==s;b.wok=0;
   if(f.vy<-.25||ez){b.st='stall';b.by=b.to=G.me;b.s=s;b.su=f.surf;b.peak=0;b.t=0;touch(G.me,f.surf,atw?'atw':'stall',q);AU.stall();buzz(20);emitBag()}
   else{touch(G.me,f.surf,atw?'atw':'kick',q);myKick(P,f,s,f.vy);}}}}
// ---------- крок гри ----------
function step(dt){G.now+=dt;EMO.tick(dt);const b=G.bag;b.t+=dt;if(G.me>=0)walk(dt);if(G.mode!='menu')for(const P of G.ps)face(P,dt);if(G.mode=='learn')LEARN.tick(dt);
 if(b.st=='air'){b.v.y-=GRAV*dt;b.p.addScaledVector(b.v,dt);const B=world.box;if(B){const ro=world.rot||0;if(ro){b.p.applyAxisAngle(UPV,-ro);b.v.applyAxisAngle(UPV,-ro)}if(Math.abs(b.p.x)>B[0]){b.p.x=Math.sign(b.p.x)*B[0];b.v.x*=-.45;AU.kick(.2,'wall')}if(b.p.z<B[1]||b.p.z>B[2]){b.p.z=clamp(b.p.z,B[1],B[2]);b.v.z*=-.45;AU.kick(.2,'wall')}if(ro){b.p.applyAxisAngle(UPV,ro);b.v.applyAxisAngle(UPV,ro)}}}
 G.ps.forEach(P=>JMP.tick(P,dt));
 G.ps.forEach((P,i)=>{ // автокрок тіла під сокс
  let tx=0,tz=0,sp=2.7;const ol=P.loc(P.pos,P.seat);if(P.scr&&P.scr.su=='head')sp=3.6;
  if(P.kind=='me'){const near=b.st=='air'&&b.to==i&&!b.wild&&timeTo(b.p,b.v,.5)<.6;if(P.walk&&!near){tx=P.home.x;tz=P.home.z;sp=3;P.idle=1}else if((b.st=='air'&&b.to==i&&!b.wild)){const T=timeTo(b.p,b.v,.5+P.jy),l=P.loc(V(b.p.x+b.v.x*T,0,b.p.z+b.v.z*T),P.seat);const act=[1,-1].map(s=>P.feet[s]).find(f=>f.on);const su=act?act.surf:'';tx=ol.x;const dz=.24,d=l.x-ol.x;if(Math.abs(d)>dz)tx=l.x-Math.sign(d)*dz;tz=l.z-(su=='clipper'?-.26:su=='outside'?.14:.34);sp=su=='clipper'?5:P.walk?4.4:3.2}else if(b.st=='stall'&&b.by==i){tx=P.off.x;tz=P.off.z}else{tx=P.home.x;tz=P.home.z;sp=P.walk?2.4:1.7;P.idle=1}if(P.hd&&!P.walk){P.idle=0;const h=P.loc(partTop(P,P.part)),T=timeTo(b.p,b.v,P.hh),l=P.loc(V(b.p.x+b.v.x*T,0,b.p.z+b.v.z*T),P.seat);tx=l.x-clamp(h.x,-.3,.3);tz=l.z-clamp(h.z,-.35,.35);sp=5.4}const c=SPC.at(P);if(c){P.idle=0;tx=c.x;tz=c.z;sp=5.4}}
  else if(P.kind=='bot'&&P.want){tx=P.want.x;tz=P.want.z}else if(P.kind=='net'){tx=P.nx||0;tz=P.nz||0}
  const L=P.kind=='bot'?RNG:9;tx=clamp(tx,-L,L);tz=clamp(tz,-L,L);if(P.kind=='bot'||P.kind=='me'){if(!P.idle){const w=P.wor(V(tx,0,tz),P.seat).sub(P.seat);tx=w.x;tz=w.z}P.idle=0;if(P.kind=='me'&&b.st=='stall'&&b.by==i&&!P.walk){tx=P.off.x;tz=P.off.z}else if(P.kind=='me'){const w=area(P,P.seat.clone().add(V(tx,0,tz))).sub(P.seat);tx=w.x;tz=w.z}}
  const dx=tx-P.off.x,dz=tz-P.off.z,d=Math.hypot(dx,dz)||1e-6,m=Math.min(d*(1-Math.exp(-13*dt)),sp*dt);P.off.x+=dx/d*m;P.off.z+=dz/d*m});
 G.ps.forEach(P=>{if(P.kind=='bot'){botFeet(P,dt);botAfter(P)}else if(P.kind=='net'&&P.nf)for(const s of[1,-1]){const n=P.nf[s],f=P.feet[s];f.on=n.on;if(n.on){f.x=damp(f.x,n.x,22,dt);f.y=damp(f.y,n.y,22,dt);f.z=damp(f.z,n.z,22,dt);f.surf=n.su}}});
 if(G.me>=0){myFeet(dt);myHead(dt)}
 if(b.st=='stall'&&b.s==0){const P=G.ps[b.by];b.p.copy(partTop(P,b.part||'head'));if(mine(b.by)&&b.t>5){selfPop(G.me,b.p.clone(),.9,.05,.34);hint('');emitBag()}}
 else if(b.st=='stall'){const P=G.ps[b.by],f=P&&P.feet[b.s];if(f)b.p.copy(P.wor(V(f.x,f.y+(P.kind=='bot'?.05:.06),f.z)))}
 if(b.st=='air'&&b.p.y<.05){b.p.y=.05;const i=b.to;if(own(i)){drop(i);emitBag()}else{b.st='dead';b.t=0;b.rem=1}}
 if(b.st=='dead'){if(b.wh=='water')b.p.y=.07+Math.sin(G.now*4)*.03;b.p.addScaledVector(b.v,dt);b.v.multiplyScalar(Math.exp(-6*dt));if(b.t>(b.wild?2.6:1.5)&&(own(b.to)||(b.t>5&&G.me==0))){hold(own(b.to)?b.to:0);emitBag()}}
 if(b.st=='held'){const P=G.ps[b.by];if(P&&P.kind=='bot'&&b.t>1.2){P.thr=.35;const p=P.hand();if(G.demo||G.ps.length==1){const D=G.demo,su=D&&MOVES[D.k].h?MOVES[D.k]:MOVES.toe;P.off.set(0,0,0);selfPop(P.i,p,D.k=='head'||D.k=='cap'?4.3:3.4,D.s*su.x,su.z)}else{let j;do j=Math.floor(Math.random()*G.ps.length);while(j==P.i||G.mode=='menu'&&!j);if(G.me>=0&&(G.mode=='pass'||Math.random()<.45))j=human();passTo(P.i,j,p,.3,.03);emitBag()}}}}
const heelF=f=>({on:f.on,x:-f.x,y:f.y,z:-f.z,surf:'heel'});
let last=0,acc=0,t0=0;const camP=V(0,2,6),camL=V(0,1,0);let wide=1;
// автоякість: якщо кадри повільні, зменшуємо чіткість, далі оновлюємо тіні через кадр; якщо не допомогло, повертаємо
const Q={i:0,n:0,t:0,was:0,off:0,skip:3000,steps:[2,1.6,1.3,1],set(i){this.i=i;ren.setPixelRatio(Math.min(devicePixelRatio||1,this.steps[Math.min(i,3)]));if(i<4)ren.shadowMap.autoUpdate=true},
 tick(d){if(this.i>3){ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=!(this.f=!this.f)}if(this.off||d<=0||d>250||performance.now()<this.skip){this.n=this.t=0;return}this.t+=d;if(++this.n<50)return;const a=this.t/this.n;this.n=this.t=0;if(this.was){if(a>this.was*.93){this.off=1;this.set(this.i-1);return}this.was=0}if(a<25)return;if(this.i>3){this.off=1;return}let i=this.i+1;while(i<3&&this.steps[i]>=(devicePixelRatio||1))i++;this.was=a;this.set(i);this.skip=performance.now()+300}};
function frame(ms){requestAnimationFrame(frame);Q.tick(ms-last);let dt=Math.min(.05,(ms-last)/1000||.016);last=ms;t0+=dt;if(!G.pause){dt*=SPC.slow();acc+=dt*(G.mode=='learn'?.62:1);while(acc>1/120){step(1/120);acc-=1/120}render(dt)}else render(.0001);AU.pulse();AU.beat=damp(AU.beat,0,7,dt)}
function render(dt){const b=G.bag;
 G.ps.forEach((P,i)=>{const h=b.st=='held'&&b.by==i;P.thr=Math.max(0,(P.thr||0)-dt);P.shrug=Math.max(0,(P.shrug||0)-dt);const lp=b.st=='none'?null:b.p;P.tw=damp(P.tw||0,P.turn?1:0,13,dt);const fl=P.tw>.5;if(P.feet[1].on&&P.feet[-1].on&&P.kind!='me'){const lo=P.feet[1].y<P.feet[-1].y?1:-1;P.feet[lo].on=false}const rf=fl?{1:heelF(P.feet[-1]),'-1':heelF(P.feet[1])}:P.feet;EMO.pre(P);P.rig.update(dt,rf,P.pos,P.ry+P.sa+Math.PI*P.tw+(P.ey||0),{jy:P.jy,air:P.air,vy:P.air?clamp(P.ju/(P.j0||3),-1,1):0,wind:P.chg!=null,imp:P.land>0?P.land/P.ld:0,spin:P.sp!=null,leanX:b.st=='stall'&&b.s==0&&b.by==i?Math.min(0,LEAN[b.part]||0):P.hd?LEAN[P.part]||0:0,look:G.mode=='menu'&&!i?camP:h?null:lp,hold:h,throw:P.thr>0,groove:b.st=='air'&&b.to==i?.004:.016,crouch:Math.min(.55,JMP.cr(P)+(P.cr>0?P.cr:b.st=='air'&&b.to==i?(P.hd?.05:.03):b.st=='stall'&&b.s==0&&b.by==i?.05*Math.exp(-b.t*3)+.01:0)),shrug:P.shrug>0&&P.shrug<1.35,focus:b.st=='air'&&b.to==i&&!b.wild,wow:b.wild&&b.st=='air'||b.st=='air'&&b.p.y>2.35,puff:b.st=='stall'&&b.by==i,head:P.hd&&P.part=='head',bal:b.st=='stall'&&b.s==0&&b.by==i&&(b.part||'head')=='head'});EMO.post(P,dt);P.rig.g.updateMatrixWorld(true)});
 if(b.st=='held'){const P=G.ps[b.by];if(P)b.p.copy(P.hand())}
 if(b.st=='stall'&&b.s==0&&G.ps[b.by])b.p.copy(partTop(G.ps[b.by],b.part||'head'));
 const tj=b.st=='held'&&mine(b.by)&&G.aimJ>=0?G.aimJ:G.mode=='pass'?G.tg:-1;tgM.visible=!!G.ps[tj];if(tgM.visible){tgM.position.copy(G.ps[tj].pos);tgM.position.y=2.12+Math.sin(t0*5)*.05;tgM.rotation.y=t0*2}
 bagM.visible=b.st!='none';const sq=b.st=='stall'?.72:b.st=='dead'?.78:b.t<.09&&b.st=='air'?lerp(.68,1,b.t/.09):1;bagM.position.copy(b.p);bagM.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));if(b.st=='air'){bagM.rotation.x+=b.v.z*dt*3+dt*2.2;bagM.rotation.z-=b.v.x*dt*3}else if(bagM.k=='smile'){const q=bagM.quaternion.clone();bagM.lookAt(cam.position);const e=bagM.quaternion.clone();bagM.quaternion.copy(q).slerp(e,1-Math.exp(-dt*7))}
 if(b.st=='air'){trailP.unshift(b.p.clone());if(trailP.length>16)trailP.pop()}else trailP.pop();trail.forEach((m,k)=>{const p=trailP[k*2+2];m.visible=!!p;if(p)m.position.copy(p)});
 shadowRing.visible=b.st=='air';shadowRing.position.set(b.p.x,.012,b.p.z);const sr=clamp(.55+b.p.y*.35,.5,1.5);shadowRing.scale.set(sr,sr,1);
 const P=G.ps[G.me];
 // на спільному полі під моїми ногами жовте кільце, щоб одразу знайти себе
 meR.visible=!!P&&stage();if(meR.visible)meR.position.set(P.pos.x,.014,P.pos.z);
 // камера
 const asp=W/H,vf=THREE.MathUtils.degToRad(cam.fov),hf=2*Math.atan(Math.tan(vf/2)*asp);let wt=1;
 if(G.mode=='moves'){const a=Math.sin(t0*.4)*.6;const q=G.ps[0].pos,d=asp>1?3.6:3.7;camP.lerp(V(q.x+Math.sin(a)*d,1.35,q.z+Math.cos(a)*d),1-Math.exp(-5*dt));camL.lerp(V(q.x+(asp>1?.75:0),asp>1?.95:.42,q.z),1-Math.exp(-5*dt))}
 else if(G.mode=='char'){const q=G.ps[0].pos,[vy,vd]=VIEW[G.zoom]||VIEW.full,a=(G.ca??.3)+(G.spin?0:Math.sin(t0*.5)*.07),pt=asp<1,fl=G.zoom=='full',d=vd*(pt?1.28:1.15)*(fl?1.28:1),off=pt?-d*(fl?.235:.27):0,sx=pt?0:d*.24;camP.lerp(V(q.x+Math.sin(a)*d,vy+.05*d,q.z+Math.cos(a)*d),1-Math.exp(-9*dt));camL.lerp(V(q.x+Math.cos(a)*sx,vy+off,q.z-Math.sin(a)*sx),1-Math.exp(-9*dt));TH.tick()}
 else if(G.mode=='menu')menuCam(dt,asp,vf);
 else if(!P){const a=Math.sin(t0*.12)*.5,d=Math.max(6.2,(G.R+.35)/Math.tan(hf/2));camP.lerp(V(Math.sin(a)*d,2.5,Math.cos(a)*d),1-Math.exp(-2.5*dt));camL.lerp(V(asp>1?-1.1:0,asp>1?1.1:.2,0),1-Math.exp(-3*dt))}
 else if(stage())stageCam(hf,dt);
 else{const me=(b.to==G.me&&!b.wild&&b.st!='none')||b.st=='held'&&b.by==G.me||G.ps.length==1;const T=b.st=='air'?timeTo(b.p,b.v,.5):0;wt=me&&!(b.st=='air'&&b.by!=G.me&&T>1.25)?0:1;if(b.st=='held'&&G.ps.length>1)wt=.75;wide=damp(wide,wt,wt?3.2:5.5,dt);
  const o=orb(P,!wt&&b.st!='held',dt),f=P.out(0,1),n=P.pos.addScaledVector(P.out(Math.sin(o),Math.cos(o)),Math.max(3.05,.75/Math.tan(hf/2)+.35));n.y=1.5+P.jy*.4;const nl=P.pos.addScaledVector(f,.2);nl.y=.92+P.jy*.4;
  const D=Math.max(5.6,(G.R+.12)/Math.tan(hf/2))+.2;const w=f.clone().multiplyScalar(D);w.addScaledVector(P.out(1,0),D*.3);w.y=3.7;const wl=V(0,.75,0);{const e=P.pos,r=Math.hypot(e.x,e.z);if(r>G.R){e.y=0;e.multiplyScalar((1-G.R/r)*.85);w.add(e);wl.add(e);w.addScaledVector(f,(r-G.R)*.9);w.y+=(r-G.R)*.35;const B=world.box;if(B){const ro=world.rot||0;w.applyAxisAngle(UPV,-ro);w.x=clamp(w.x,.4-B[0],B[0]-.4);w.z=Math.min(w.z,B[2]);w.applyAxisAngle(UPV,ro)}}}const e=wide*wide*(3-2*wide);if(b.wild&&(b.st=='dead'||b.t>.35)){if(b.st=='air'){b.dir=V(b.v.x,0,b.v.z).normalize()}const dr=b.dir||f;camP.lerp(b.p.clone().addScaledVector(dr,-3.4).setY(Math.max(1.7,b.p.y+.5)),1-Math.exp(-3.4*dt));camL.lerp(b.p,1-Math.exp(-6*dt));wide=1}else{camP.lerp(n.lerp(w,e),1-Math.exp(-12*dt));camL.lerp(nl.lerp(wl,e),1-Math.exp(-12*dt))}}
 cam.position.copy(camP);cam.lookAt(camL);SPC.cam(dt);
 G.ps.forEach((q,i)=>{const dx=q.pos.x-camP.x,dz=q.pos.z-camP.z;q.rig.g.visible=i==G.me||G.mode=='menu'||Math.hypot(dx,dz)>2.1||G.ps.length==1});
 {const q=G.me>=0&&[...ptr.values()].find(q=>q.head),P=G.ps[G.me],on=q&&P&&/^sh/.test(P.part||'')&&!P.turn;$('shp').hidden=!on;if(on){cam.updateMatrixWorld();const c=scrP(partTop(P,P.part));$('shp').style.left=c.x+'px';$('shp').style.top=c.y+'px'}}
 if(MT.on)TH.tick();world(t0,AU.beat,dt);if(b.st=='dead'&&b.wh=='bush'){const g=world.bushAt(b.p);bagM.position.y=g?.55:.05}if(!G.nodraw)ren.render(scene,cam);
 const sc=b.p.clone().project(cam);const hi=P&&b.st=='air'&&b.to==G.me&&!b.wild&&sc.y>.98&&sc.z<1;$('up').hidden=!hi;if(hi)$('up').style.left=clamp((sc.x+1)/2*100,8,92)+'%'}
// ---------- інтерфейс ----------
// назва трюку живе окремо від решти написів, щоб її ніщо не перебивало
let trT;function trick(n,pts,hot){if(G.mode=='menu'||G.mode=='moves')return;const e=$('trk'),t=document.createElement('span'),b=document.createElement('b');t.textContent=n;b.textContent='+'+pts;t.append(b);e.replaceChildren(t);e.className=hot?'go hot':'go';clearTimeout(trT);trT=setTimeout(()=>e.className='',hot?2000:1500)}
let popT;function pop(t,c=''){if(G.mode=='menu'||G.mode=='moves')return;const e=$('pop');e.textContent=t;e.className='';void e.offsetWidth;e.className='go '+c;clearTimeout(popT);popT=setTimeout(()=>e.className='',1500)}
function hint(t){$('hint').textContent=t;$('hint').hidden=!t}
function hud(){$('rally').textContent=G.rally;$('rl').textContent=tw(G.rally);$('pts').textContent=G.pts;$('hk').textContent=G.hacks;$('hkw').hidden=G.ps.length<2;[...$('chips').children].forEach(e=>{e.classList.toggle('done',G.cyc.has(+e.dataset.i)&&G.mode!='pass');const sv=G.bag.st=='held'&&G.me>=0&&mine(G.bag.by);e.classList.toggle('srv',sv);e.classList.toggle('tgt',sv?G.aimJ==+e.dataset.i:G.aimP==+e.dataset.i||G.mode=='pass'&&G.tg==+e.dataset.i)})}
function chips(){const w=$('chips');w.textContent='';const P=G.ps[G.me];if(!P||G.ps.length<2)return;const o=G.ps.map((q,i)=>({q,i,a:i==G.me?0:aimAng(P,i)})).filter(e=>e.i!=G.me).sort((a,b)=>a.a-b.a);for(const e of o){const d=document.createElement('span');d.dataset.i=e.i;const ar=document.createElement('i');ar.style.transform=`rotate(${e.a*57}deg)`;ar.textContent='↑';d.append(ar,e.q.name);d.style.setProperty('--c',e.q.rig.look.top);w.append(d)}}
function screen(m){G.mode=m;EMO.show(m);$('more').hidden=$('teach').hidden=true;for(const k of['menu','moves','online','char'])$('s-'+k).hidden=m!=k&&!(k=='online'&&m=='lobby');LEARN.stop();$('hud').hidden=!(m=='learn'||m=='solo'||m=='circle'||m=='online'||m=='pass');if(m=='online')$('s-online').hidden=true;G.demo=null;ptr.clear();hint('');MT.close();MT.btn();$('pop').className='';$('trk').className='';$('code').hidden=true;joy(null);G.aimP=-1;$('top').hidden=m=='learn';$('turn').setAttribute('aria-pressed',false);G.pause=false}
const myName=()=>G.name||'Я';
// меню: мій персонаж спереду, друзі грають позаду; картки гортаються, камера їде слідом
const PG=[{t:1.98,b:.6,a:.42,y:1.35},{t:1.98,b:.02,a:.05,y:1.25},{t:3,b:-.55,a:-.5,y:1.95}];
const pgAt=()=>{const e=$('pgs');return clamp(e.scrollLeft/(e.firstElementChild.offsetWidth+10),0,2)};
function goPg(i,now){const e=$('pgs'),x=i*(e.firstElementChild.offsetWidth+10);if(now||matchMedia('(prefers-reduced-motion:reduce)').matches){e.style.scrollSnapType='';e.scrollLeft=x;return}e.style.scrollSnapType='none';e.scrollTo({left:x,behavior:'smooth'});clearTimeout(goPg.t);goPg.t=setTimeout(()=>{if(!G.drag)e.style.scrollSnapType=''},600)}
function menuCam(dt,asp,vf){const g=pgAt(),r=Math.round(g),b=G.bag,wd=asp>1;if(r!=G.pgr){G.pgr=r;[...$('pgn').children].forEach((e,i)=>e.setAttribute('aria-current',i==r));if(r==0)hold(0);else if(b.st=='held'&&!b.by)hold(1)}
 const i=Math.min(1,Math.floor(g)),f=g-i,e=f*f*(3-2*f),m=k=>lerp(PG[i][k],PG[i+1][k],e),T=G.cardT||[H*.6,H*.6,H*.6],y0=wd?H*.06:Math.min(84,H*.11),y1=wd?H*.94:lerp(T[i],T[i+1],e)-8,top=m('t'),bot=m('b'),hv=(top-bot)*H/Math.max(90,y1-y0),D=hv/(2*Math.tan(vf/2)),q=G.ps[0].pos,a=m('a')+Math.sin(t0*.35)*.05,ly=(top+bot)/2-(.5-(y0+y1)/2/H)*hv,sx=wd?-hv*asp*.2:0;
 const cx=q.x+Math.cos(a)*sx,cz=q.z-Math.sin(a)*sx,k=1-Math.exp(-(G.camNow?999:11)*dt);G.camNow=0;camP.lerp(V(cx+Math.sin(a)*D,m('y'),cz+Math.cos(a)*D),k);camL.lerp(V(cx,ly,cz),k)}
function menu(){FR.done();setGrav(0);const pg=G.mode=='char'?0:1;ON.leave();screen('menu');$('more').hidden=true;setup([{look:G.my,name:'',kind:'show'},...crew(4).map(q=>({...q,name:''}))],-1);
 const M=G.ps[0];M.seat.set(-.3,0,2.35);M.ry=0;G.ps.slice(1).forEach((q,i)=>{const a=Math.PI/4+i*Math.PI/2;q.seat.set(Math.sin(a)*1.5,0,Math.cos(a)*1.35-1.1);q.ry=a+Math.PI});
 hold(1);G.lvl='easy';G.pgr=-1;G.camNow=1;paintMenu();goPg(pg,1)}
function solo(){setGrav(myGrav());G.lvl=store.get('lvl','easy');screen('solo');setup([{look:G.my,name:myName(),kind:'me'}],0);wide=.4;hold(0);teach()}
function circle(){setGrav(myGrav());G.lvl=store.get('lvl','easy');screen('circle');const l=[{look:G.my,name:myName(),kind:'me'}];l.push(...crew(G.n));setup(l,0);wide=1;hold(1);teach()}
function passMode(){setGrav(myGrav());G.lvl=store.get('lvl','easy');screen('pass');const l=[{look:G.my,name:myName(),kind:'me'}];l.push(...crew(3));setup(l,0);G.strk=0;wide=1;hold(2);newTg(-1);teach()}
function moves(k='toe'){screen('moves');G.demo={k,s:1};setup([{look:G.my,name:'',kind:'bot'}],-1);hold(0);G.bag.t=.7;G.ps[0].rig.skeleton(G.bones);const m=MOVES[k];$('mn').textContent=m.n;$('md').textContent=m.d;$('mc').textContent=m.c;[...$('ml').children].forEach(b=>{b.setAttribute('aria-pressed',b.dataset.k==k);if(b.dataset.k==k)$('ml').scrollLeft=b.offsetLeft-$('ml').offsetLeft-90})}
function teach(){if(store.get('taught3',0)||store.get('taught4',0))return;$('teach').hidden=false;G.pause=true}
const MODE={circle:['Коло з ботами на цьому телефоні','circle'],online:['Коло з друзями онлайн, за кодом','online'],solo:['Набивай сам, скільки зможеш','solo'],pass:['Точні паси, серія за серією','pass']};
function paintMenu(){const pr=(id,v)=>[...$(id).children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==v)),m=Object.hasOwn(MODE,store.get('gm','circle'))?store.get('gm','circle'):'circle';G.gm=m;
 $('nv').textContent=G.n+1;pr('lv',store.get('lvl','easy'));pr('gm',m);const real=myGrav();pr('gv',real?1:0);const r=G.best[MODE[m][1]+(real?'R':'')];$('gmd').textContent=MODE[m][0]+(r?'. Рекорд '+r:'');$('nrow').hidden=m!='circle';
 pr('kg',bagM.k);$('knm').textContent=BAGS2[bagM.k][0];pr('wg',mapK);$('wnm').textContent=MAPS[mapK][0];pr('tg',AU.tr);
 const s=G.best;$('rec').textContent=s.circle||s.solo||s.pass?`Рекорд у колі ${s.circle||0}, сам ${s.solo||0}, серія пасів ${s.pass||0}`:'';cardTops()}
const cardTops=()=>{if(G.mode=='menu')G.cardT=[...$('pgs').children].map(c=>c.getBoundingClientRect().top)};
// кулька сокса для кнопки: текстура, натягнута на сферу
function sockPic(cv,k){const n=cv.width=cv.height=80,t=bagTex(k),s=t.image,d=s.getContext('2d').getImageData(0,0,s.width,s.height),x=cv.getContext('2d'),o=x.createImageData(n,n),R=n/2-1,sm=k=='smile',ca=Math.cos(sm?0:.5),sa=Math.sin(sm?0:.5);t.dispose();for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=(i-n/2+.5)/R,Y=(n/2-j-.5)/R,r=X*X+Y*Y;if(r>1.06)continue;const Z=Math.sqrt(Math.max(0,1-r)),y=Y*ca+Z*sa,z=Z*ca-Y*sa,u=(Math.atan2(X,z)/6.2832+(sm?1.25:1.05))%1,v=Math.acos(clamp(y,-1,1))/Math.PI,p=((Math.min(s.height-1,v*s.height|0))*s.width+(u*s.width|0))*4,l=.62+.5*Math.max(0,-X*.35+Y*.6+Z*.7),q=(j*n+i)*4;for(let c=0;c<3;c++)o.data[q+c]=d.data[p+c]*l;o.data[q+3]=255*clamp((1-Math.sqrt(r))*R+.5,0,1)}x.putImageData(o,0,0)}
// ---------- інтерактивне навчання ----------
const LEARN={i:0,n:0,ok:0,w:0,S:[
 {t:'Дві ноги, два пальці',d:'Постав палець ліворуч і потягни вгору, потім праворуч. Нога йде за пальцем.',g:'feet',need:2},
 {t:'Набивай',d:'Сокс опускається до ноги: м’яко веди палець угору, щоб підбити. Три рази.',g:'kick',need:3,feed:'low'},
 {t:'Лови на ногу',d:'Підніми ногу й тримай під соксом. На «Середньо» й «Чесно» ще тягни палець униз у мить дотику.',g:'stall',need:1,feed:'low'},
 {t:'Голова',d:'Тримай палець угорі посередині. Персонаж сам підбіжить і підставить голову, навіть присяде.',g:'head',need:1,feed:'high'},
 {t:'Плече',d:'Натисни на плече персонажа й тримай. Потім легкий рух угору підкине сокс собі.',g:'sh',need:1,feed:'high'},
 {t:'Груди й пузо',d:'Сокс летить: натисни на груди чи живіт персонажа й тримай. Він відхилиться назад і прийме. Легко вгору відбиває.',g:'torso',need:1,feed:'high'},
 {t:'Розворот',d:'Натисни ↻ і вдар п’яткою: палець угору, як завжди. Можна й задом: тримай палець угорі.',g:'turn',need:1,feed:'back'},
 {t:'Стрибок',d:'Велика кнопка зі стрілкою праворуч унизу. Торкнись її, щоб стрибнути.',g:'jump',need:1},
 {t:'Високий стрибок',d:'Затримай ту саму кнопку: персонаж присяде. Відпусти, і злетиш вище.',g:'high',need:1},
 {t:'Удар у стрибку',d:'Стрибни й підбий сокс у повітрі ногою чи головою: очок удвічі більше.',g:'air',need:1,feed:'high'},
 {t:'Оберт на 360°',d:'Стрибни високо й торкнись кнопки ще раз, поки ти в повітрі. Кнопка ↻ у повітрі теж крутить.',g:'spin',need:1},
 {t:'Удар з обертом',d:'Стрибни, крутнись і підбий сокс: очок утричі більше. Зарахує і відразу після приземлення.',g:'spinhit',need:1,feed:'high'},
 {t:'П’яткою у стрибку',d:'Натисни ↻, щоб стати спиною. Стрибни назустріч соксу й вдар п’яткою: палець угору.',g:'heel',need:1,feed:'back'},
 {t:'Ходи',d:'Унизу екрана джойстик. Тягни й дійди до кола. Потягнеш трохи, і герой лише повернеться в той бік.',g:'walk',need:1},
 {t:'Подача',d:'Сокс у руці. Свайпни в бік імені того, кому кидаєш.',g:'swipe',need:1,feed:'hand'},
 {t:'Пас',d:'Друг кидає тобі. У мить дотику різко свайпни вгору в бік імені. Легкий рух лишить сокс собі.',g:'pass',need:1,feed:'bot'}],
 start(){setGrav(0);G.lvl='easy';screen('learn');setup([{look:G.my,name:myName(),kind:'me'},...crew(2)],0);wide=.3;$('ln').hidden=false;$('gh').hidden=false;this.go(0)},
 stop(){$('ln').hidden=$('gh').hidden=true;this.mk&&(this.mk.visible=false)},
 go(i){this.i=i;this.n=0;this.ok=0;this.w=.5;this.f={};const s=this.S[i],P=G.ps[0];G.bag.st='none';P.turn=0;P.fc=0;P.home.set(0,0,0);if(this.mk)this.mk.visible=false;
  if(!s){$('lt').textContent='Готово, ти вмієш усе!';$('ld').textContent='Тепер спробуй зіграти в колі.';$('gh').className='';$('lp').textContent='';$('lk').textContent='Грати з ботами';store.set('taught4',1);AU.yoohoo(true);G.ps.forEach(p=>p.rig.cheer=2);return}
  $('lt').textContent=s.t;$('ld').textContent=s.d;$('lk').textContent='Далі';$('gh').className='';void $('gh').offsetWidth;$('gh').className='g-'+s.g;this.dots();hud();
  if(s.g=='walk'){if(!this.mk){this.mk=new THREE.Mesh(new THREE.RingGeometry(.26,.33,40),new THREE.MeshBasicMaterial({color:C('#ffd84d'),transparent:true,opacity:.95,side:2}));this.mk.rotation.x=-Math.PI/2;scene.add(this.mk)}this.mk.visible=true;this.mk.position.copy(P.wor(V(.95,.03,.25),P.seat))}},
 dots(){const s=this.S[this.i];$('lp').textContent=(this.i+1)+' з '+this.S.length+(s.need>1?'  ·  '+Math.min(this.n,s.need)+' / '+s.need:'')},
 ev(k,su){if(G.mode!='learn'||this.ok)return;const s=this.S[this.i];if(!s)return;const g=s.g;if(g=='kick'&&k=='touch'||g=='stall'&&k=='stall'&&!['head','sh','bum','chest','belly'].includes(su)||g=='head'&&(k=='touch'||k=='stall')&&su=='head'||g=='sh'&&(k=='touch'||k=='stall')&&su=='sh'||g=='torso'&&(k=='touch'||k=='stall')&&(su=='chest'||su=='belly')||g=='turn'&&(su=='heel'||su=='bum')||g=='swipe'&&k=='serve'||['jump','high','air','spin','spinhit'].includes(g)&&k==g||g=='heel'&&(k=='touch'||k=='stall')&&(su=='heel'||su=='bum')&&G.ps[0].air||g=='pass'&&k=='pass'){this.n++;this.dots();if(this.n>=s.need)this.win()}},
 win(){this.ok=1;this.w=1.3;pop(['Клас!','Так тримати!','Чудово!','Є!'][this.i%4],'hot');AU.hack(1);$('gh').className='';G.ps[0].rig.cheer=.8},
 tick(dt){const s=this.S[this.i];if(!s)return;const P=G.ps[0],b=G.bag;if(this.ok){if((this.w-=dt)<0&&!(b.st=='stall'))this.go(this.i+1);else if(b.st=='stall'&&this.w<-.9)this.go(this.i+1);return}
  if(s.g=='feet'){for(const q of[1,-1]){const f=P.feet[q];if(f.on&&f.y>.38&&!this.f[q]){this.f[q]=1;this.n++;this.dots()}}if(this.n>=2)this.win();return}
  if(['jump','high','spin'].includes(s.g))return;if(s.g=='walk'){this.mk.material.opacity=.6+.35*Math.sin(G.now*6);const p=P.pos;if(Math.hypot(p.x-this.mk.position.x,p.z-this.mk.position.z)<.3){this.mk.visible=false;this.win()}return}
  if(b.st=='air'||b.st=='stall'||(b.st=='held'&&(s.feed=='hand'||b.by>0)))return;if(b.st=='held'&&s.feed!='hand')b.st='none';if((this.w-=dt)>0)return;this.w=.8;
  if(s.feed=='hand'){hold(0);hint('');return}if(s.feed=='bot'){const j=1+(Math.random()*2|0);b.p.copy(G.ps[j].hand());passTo(j,0,b.p.clone(),.5,0);return}
  if(s.feed=='back'&&!P.turn){this.w=.1;return}const hi=s.feed=='high',sd=(this.k=-(this.k||1));fly(P.wor(V(sd*.3,1.1,.5)),aimAt(P.wor(V(sd*.3,1.1,.5)),P.wor(V(sd*.14,.5,.34)),hi?4.4:3.1),0,0);b.s0=0;b.lt=G.now}};
// ---------- онлайн ----------
const ON={xs:[],sig:'',hs:'',
 // творець кола лишається творцем, навіть якщо вийшов і зайшов за тим самим кодом
 saveOwn(){const o=store.get('own',null);if(o&&o.c==this.code)store.set('own',{c:o.c,x:this.xs})},
 room:null,ns:undefined,bag:null,ids:'',lt:0,
 async lobby(){screen('lobby');$('onm').textContent='';$('nick').value=G.name;if(this.ns===undefined){$('onm').textContent='З’єднуюсь…';try{this.ns=await (window.claude?.use?window.claude.use('room'):null)}catch(e){this.ns=null}$('onm').textContent=''}if(!this.ns)$('onm').textContent='Онлайн тут недоступний. Відкрий гру в застосунку Claude, увійшовши в акаунт.'},
 async join(code){if(!this.ns)return this.lobby();code=String(code).replace(/\D/g,'').slice(0,4);if(code.length<4){$('onm').textContent='Код має чотири цифри.';return}G.name=$('nick').value.trim().slice(0,14);store.set('name',G.name);$('onm').textContent='Заходжу в коло…';
  try{const r=await this.ns.join('sox-'+code);this.room=r;this.ids=this.hs=this.sig=this.mir='';this.gone=0;G.fresh=0;G.seq=0;this.code=code;const ow=store.get('own',null),o=ow&&ow.c==code?1:0;this.xs=o?extras(ow.x):[];MT.lk='';setGrav(myGrav());G.lvl=store.get('lvl','easy');screen('online');$('code').hidden=false;$('cd').textContent=code;await r.presence({n:myName(),c:tinyLook(G.my),o,x:this.xs,m:mapK,k:bagM.k,g:myGrav()?1:0});this.un=r.onPeers(()=>this.sync(),e=>{if(this.room==r){menu();this.lobby();$('onm').textContent='Зв’язок обірвався. Зайди в коло ще раз.'}});this.sync()}
  catch(e){this.room=null;screen('lobby');$('onm').textContent=e&&e.code=='not_permitted'?'Для цього акаунта спільні кола закриті.':'Не вийшло зайти. Спробуй ще раз.'}},
 send(b){this.bag=b;this.room?.presence({bag:b}).catch(()=>{})},
 sync(){const r=this.room;if(!r)return;const ps=r.peers().filter(p=>p.kind=='viewer'&&typeof p.presence.n=='string').slice().sort((a,b)=>(b.presence.o==1)-(a.presence.o==1)||(a.peer<b.peer?-1:1)).slice(0,MAXP);if(!ps.some(p=>p.sameTab))return;const hs=ps.map(p=>p.peer).join(),X=extras(ps[0].presence.x).slice(0,MAXP-ps.length),ids=[hs,...X.map(e=>'b:'+e.i)].join();
  // короткий обрив у друга не скидає коло: чекаємо 3 с, чи повернеться
  if(hs!=this.hs&&this.hs&&ps.length<this.hs.split(',').length&&ps.every(p=>this.hs.includes(p.peer))){if(!this.gone){this.gone=performance.now();setTimeout(()=>this.sync(),3100)}if(performance.now()-this.gone<3000)return}else this.gone=0;
  if(ids!=this.ids){const pts=this.ids?G.pts:0;this.ids=ids;this.hs=hs;this.sig=[...ids].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7).toString(36);G.fresh=1;this.gone=0;const me=ps.findIndex(p=>p.sameTab);ps.forEach(p=>{const q=p.presence.bag;if(q&&+q.seq>G.seq&&+q.seq<1e9)G.seq=+q.seq});if(me==0)this.xs=X;setup([...ps.map(p=>({look:p.sameTab?G.my:cleanLook(unwire(p.presence.c)),name:p.sameTab?myName():String(p.presence.n).slice(0,14),kind:p.sameTab?'me':'net',peer:p.peer})),...X.map(e=>({look:cleanLook(unwire(e.l)),name:e.n||'Бот',kind:me?'net':'bot',bot:1,peer:'b:'+e.i}))],me);G.pts=pts;hud();MT.btn();wide=1;$('wait').hidden=ps.length+X.length>1;if(me==0){hold(0);G.seq+=5;emitBag()}else hint('')}
  // мапа й сокс у всіх такі, як у першого в колі
  {const h=ps[0],real=h.presence.g==1;if(real!=GRAV>7){setGrav(real);pop(real?'Справжня гравітація':'Казуальна гравітація','low')}if(!h.sameTab){if(typeof h.presence.m=='string'&&h.presence.m!=mapK&&Object.hasOwn(MAPS,h.presence.m)){swapMap(h.presence.m);pop('Мапа: '+MAPS[h.presence.m][0],'low')}if(typeof h.presence.k=='string'&&Object.hasOwn(BAGS2,h.presence.k)&&h.presence.k!=bagM.k)setBag(bagM,h.presence.k);MT.readFeet(h.presence.bf);
   // копія налаштувань кола: якщо творець вийде, наступний підхопить ту саму мапу й тих самих ботів
   const mr={m:mapK,k:bagM.k,g:GRAV>7?1:0,x:extras(h.presence.x)},mk=JSON.stringify(mr);if(mk!=this.mir){this.mir=mk;r.presence(mr).catch(()=>{})}}}
  let best=null;ps.forEach(p=>{if(p.sameTab)return;const P=G.ps.find(q=>q.peer==p.peer),q=p.presence;if(P)JMP.recv(P,q.j);if(P)EMO.net(P,q.e);EMO.netB(p.peer,q.eb);if(P&&Array.isArray(q.f)&&q.f.length==12){const n=q.f.map(v=>+v||0);P.nx=clamp(n[8],-7,7);P.nz=clamp(n[9],-7,7);P.home.set(P.nx,0,P.nz);const g=k=>({on:n[k]>0,x:clamp(n[k+1],-.7,.7),y:clamp(n[k+2],0,1.1),z:clamp(n[k+3],-.4,.6),su:SURF[(n[k]-1)|0]||'toe'});P.turn=n[10]?1:0;P.ny=Number.isFinite(q.y)?clamp(q.y,-4,4):0;P.cr=clamp(n[11],0,.6);P.nf={1:g(0),'-1':g(4)}}const k=q.bag;if(k&&k.rs==this.sig&&G.fresh&&p===ps[0]){G.fresh=0;const s=G.seq;this.apply(k);G.seq=Math.max(s,G.seq)}else if(k&&k.rs==this.sig&&+k.n==G.ps.length&&+k.seq>G.seq&&(!best||+k.seq>+best.seq))best=k});if(best)this.apply(best)},
 apply(k){const ix=i=>G.ps.findIndex(p=>p.peer===i),num=a=>Array.isArray(a)&&a.length==3&&a.every(Number.isFinite),by=ix(k.by),to=ix(k.to);if(!num(k.p)||!num(k.v)||by<0||to<0)return;G.seq=+k.seq;const b=G.bag,pr=G.rally;
  if(k.st=='held'){hold(by);return}
  G.rally=+k.ra||0;SPC.net(+k.fi||0);const oh=G.hacks;G.hacks=+k.hk||0;G.cyc=new Set((Array.isArray(k.cy)?k.cy:[]).map(ix).filter(i=>i>=0));if(G.hacks>oh){AU.hack(G.hacks);G.ps.forEach(p=>p.rig.cheer=.9);pop(G.hacks>1?G.hacks+'× хак!':'Хак!','big')}
  if(k.st=='air'){fly(V(...k.p),V(...k.v),by,to);if(k.w)b.wild=1;if(G.rally>pr)AU.kick(.5,k.ks);else G.ps[by].thr=.35}else if(k.st=='stall'){b.st='stall';b.by=b.to=by;b.s=Math.sign(+k.s||0);b.part=Object.hasOwn(PH,k.pt)?k.pt:'head';b.t=0;AU.stall()}else if(k.st=='dead'){b.p.set(...k.p);b.by=by;drop(to)}hud()},
 tick(){const P=G.ps[G.me];if(!this.room||!P)return;const n=s=>{const f=P.feet[s];return[f.on?SURF.indexOf(f.surf)+1:0,r3(f.x),r3(f.y),r3(f.z)]};const f=[...n(1),...n(-1),r3(P.off.x),r3(P.off.z),P.turn?1:0,Math.round((P.cr||0)*20)/20],y=Math.round(P.fy*50)/50,k=f.join()+y;if(k!=this.lk){this.lk=k;this.room.presence({f,y}).catch(()=>{})}MT.sendFeet()},
 leave(){if(this.room){setMap(store.get('map','beach'),scene);setBag(bagM,store.get('sock2','ry'));G.pk&&G.pk()}const r=this.room;this.room=null;this.ids='';$('wait').hidden=true;if(this.un){this.un();this.un=null}if(r)r.leave().catch(()=>{})}};
setInterval(()=>ON.tick(),66);
// ---------- персонаж: редактор ----------
const packLook=l=>{const o={};for(const k in DEF)o[k]=l[k];return o};
// для мережі: коротким рядком у порядку DEF
const unwire=s=>typeof s=='string'&&s.length<900&&s.startsWith('3|')?untiny(s):unwire2(s);
const wireLook=l=>'2|'+Object.keys(DEF).map(k=>l[k]).join('|'), unwire2=s=>{if(typeof s!='string'||s.length>900||!s.startsWith('2|'))return s;const a=s.split('|').slice(1),o={};Object.keys(DEF).forEach((k,i)=>{if(a[i]!=null)o[k]=a[i]});return o};
const SK=['#fbe0cb','#f6d3b8','#eec3a4','#e2b08c','#d39d74','#c98d66','#a86d48','#8c5a3a','#7a4a30','#5a3423','#46281b','#2f1a12'],HC=['#19110e','#2a1812','#4b2d1b','#7a4a26','#b0702f','#d9ab5a','#efd9a0','#a63a1e','#d4622a','#8f8f93','#e9e6e0','#2f6fd0','#2c9c93','#7a3fb0','#d4476a','#e86fa8'],CL=['#c8322b','#e4573d','#f0a030','#e8b62c','#8fbf3f','#1f8a5b','#176b48','#2c9c93','#5fb4d8','#3e6fb0','#23435c','#4b3a68','#8a4a9c','#d4476a','#f2a7b8','#f3ead5','#ffffff','#c9b48a','#8a5a34','#8f949a','#2b2b33'],EC=['#4a2c1a','#21140e','#7a5a24','#8f7a30','#4d7a4a','#2f8f86','#3f77b0','#6fa6d8','#7c8b94','#6a4a9a'];
// вкладка: [назва, камера, поля]; поле: [ключ, назва, вид, варіанти, камера картинки]
const TABS={friends:['Друзі','full',[]],stats:['Характеристики','full',[]],ready:['Образи','full',[]],face:['Обличчя','head',[['skin','Шкіра','col',SK],['fw','Ширина','sl',['Вузьке','Широке']],['jaw','Щелепа','sl',['Тонка','Масивна']],['chin','Підборіддя','sl',['Мале','Велике']],['cw','Форма підборіддя','sl',['Гостре','Квадратне']],['fl','Довжина обличчя','sl',['Коротке','Довге']],['fh','Чоло','sl',['Низьке','Високе']],['cheek','Вилиці','sl',['Гладкі','Виразні']],['mark','Шкіра й розпис','tile',MARKS,'face'],['er','Вуха','sl',['Малі','Великі']]]],
 eyes:['Очі','face',[['eye','Колір очей','col',EC],['es','Розмір','sl',['Малі','Великі']],['ed','Відстань','sl',['Близько','Далеко']],['et','Нахил','sl',['Униз','Угору']],['eo','Розріз','sl',['Примружені','Відкриті']],['lash','Вії','tile',LASH,'face'],['brow','Брови','tile',BROWS,'face'],['bh','Брови: висота','sl',['Низько','Високо']],['bt','Брови: густота','sl',['Тонкі','Густі']],['nw','Ніс: ширина','sl',['Вузький','Широкий']],['nl','Ніс: довжина','sl',['Короткий','Довгий']],['mouth','Рот','tile',MOUTHS,'face'],['lp','Губи','sl',['Тонкі','Повні']],['mw','Рот: ширина','sl',['Вузький','Широкий']],['mh','Рот: висота','sl',['Високо','Низько']],['lips','Помада','tile',LIPS,'face']]],
 hair:['Волосся','head',[['style','Зачіска','tile',HAIRS,'head'],['hair','Колір','col',HC],['hair2','Кінчики','col',HC],['beard','Борода','tile',BEARDS,'face']]],
 extra:['Аксесуари','head',[['mth','Рот і ніс','tile',MTH,'face'],['hat','Головний убір','tile',HATS,'head'],['hatc','Колір убору','col',CL],['glass','Окуляри','tile',GLASS,'face'],['glassc','Оправа','col',CL],['ear','Сережки','tile',EARR,'side'],['earc','Колір сережок','col',CL],['neck','На шию','tile',NECKS,'neck'],['neckc','Колір прикраси','col',CL],['wrist','Годинники й браслети','tile',WRISTS,'wr'],['wristc','Колір на руках','col',CL],['bag','Сумки','tile',BAGS,'bg'],['bagc','Колір сумки','col',CL]]],
 body:['Тіло','full',[['build','Статура','tile',BUILDS,'full'],['tat','Тату','tile',TATS,'arm']]],
 top:['Верх','top',[['toph','Що вдягти','tile',TOPS,'topo'],['top','Колір','col',CL],['top2','Другий колір','col',CL],['pat','Візерунок','tile',PATS,'topo'],['print','Принт','tile',PRINTS,'topo']]],
 legs:['Низ','legs',[['both','Що вдягти','tile',BOTS,'boto'],['shorts','Колір','col',CL],['bpat','Візерунок','tile',PATS,'boto'],['shorts2','Другий колір','col',CL]]],
 feet:['Взуття','feet',[['shoe','Взуття','tile',SHOES,'feeto'],['shoec','Колір','col',CL],['shoec2','Акценти','col',CL],['sockh','Шкарпетки','chip',SOCKS],['sock','Колір шкарпеток','col',CL]]],photo:['З фото','head',[]]};
/*FRIENDS*/
// камера: [висота, відстань, кут]
const VIEW={full:[.9,3.4,.35],head:[1.585,.86,.32],face:[1.585,.62,.12],side:[1.57,.62,1.1],neck:[1.42,.8,.1],arm:[1.18,1.15,-1.1],wr:[.97,.62,1.15],bg:[1.12,1.9,.75],top:[1.16,1.5,.3],topo:[1.13,1.32,.25],boto:[.52,1.75,.3],legs:[.52,1.9,.35],feet:[.1,.95,.7],feeto:[.07,.72,.85]};
const PRE=[{},{build:'fit',skin:'#7a4a30',hair:'#19110e',hair2:'#19110e',style:'fade',toph:'tank',top:'#2b2b33',top2:'#e8b62c',print:'bolt',both:'jogger',shorts:'#8f949a',shoe:'run',shoec:'#c8322b',shoec2:'#f3ead5',neck:'chain',tat:'band',beard:'stubble',jaw:7},{build:'curvy',skin:'#a86d48',hair:'#19110e',hair2:'#7a3fb0',style:'braids',toph:'crop',top:'#e8b62c',both:'jeans',shorts:'#3e6fb0',shoe:'high',shoec:'#ffffff',shoec2:'#d4476a',ear:'big',lash:'wing',lips:'plum',es:7,lp:7,jaw:2,wrist:'gold',wristc:'#e8b62c'},{skin:'#f6d3b8',hair:'#d4622a',hair2:'#efd9a0',style:'curlong',eye:'#4d7a4a',mark:'freck',toph:'shirt',top:'#f3ead5',top2:'#1f8a5b',pat:'tropic',both:'run',shorts:'#23435c',shoe:'flip',shoec:'#2c9c93',shoec2:'#f3ead5',sockh:'',neck:'shell',lash:'long',build:'slim',jaw:2,mouth:'grin'},{skin:'#e2b08c',hair:'#4b2d1b',hair2:'#d9ab5a',style:'curtain',toph:'hoodie',top:'#4b3a68',top2:'#f0a030',print:'smile',both:'cargo',shorts:'#c9b48a',shoe:'skate',shoec:'#2b2b33',shoec2:'#f0a030',build:'slim',hat:'',nl:7},{skin:'#d39d74',hair:'#19110e',hair2:'#19110e',style:'manbun',beard:'full',glass:'aviator',glassc:'#e8b62c',toph:'over',top:'#f3ead5',top2:'#2c9c93',print:'wave',both:'wide',shorts:'#8a5a34',shoe:'slide',shoec:'#2b2b33',shoec2:'#c9b48a',sockh:'mid',sock:'#f3ead5',build:'mid',tat:'waves'},{skin:'#46281b',hair:'#19110e',hair2:'#a63a1e',style:'afro',hat:'phones',hatc:'#e4573d',toph:'jacket',top:'#1f8a5b',top2:'#e8b62c',pat:'two',both:'jogger',shorts:'#1f8a5b',bpat:'plain',shoe:'sneak',shoec:'#ffffff',shoec2:'#1f8a5b',nw:7,lp:8},{skin:'#eec3a4',hair:'#e86fa8',hair2:'#5fb4d8',style:'bang',eye:'#6a4a9a',mark:'star',lash:'wing',lips:'rose',toph:'over',top:'#2b2b33',top2:'#e86fa8',print:'heart',both:'skirt',shorts:'#d4476a',bpat:'check',shorts2:'#2b2b33',shoe:'boot',shoec:'#2b2b33',shoec2:'#8f949a',sockh:'knee',sock:'#f3ead5',build:'slim',es:8,jaw:1},{skin:'#c98d66',hair:'#8f8f93',hair2:'#e9e6e0',style:'short',beard:'longb',hat:'straw',hatc:'#1f8a5b',toph:'shirt',top:'#5fb4d8',top2:'#f3ead5',pat:'tropic',both:'shorts',shorts:'#f3ead5',shoe:'flip',shoec:'#8a5a34',shoec2:'#8a5a34',sockh:'',build:'heavy',cheek:8}];
// одяг і аксесуари в одному розділі з другим рядком кнопок
const WEAR=['top','legs','feet','extra'];let ghost=0,rmT=0;
function charScreen(k='ready'){screen('char');setup([{look:G.my,name:'',kind:'bot'}],-1);G.ps[0].kind='show';G.bag.st='none';G.spin=null;G.hist=[];$('undo').disabled=true;$('cn').value=G.name;FR.sel=ST.sel=null;tab(k);$('cn').placeholder=FR.cur?'Ім’я друга':'Ім’я гравця'}
let job=0,cost=0;
function remake(){job++;Q.skip=performance.now()+400;const t=performance.now(),P=G.ps[0],o=P.rig;P.rig=new Rig(G.my);P.rig.arm=o.arm;P.rig.f=o.f;P.rig.t=o.t;P.rig.blink=o.blink;P.rig.run=o.run;scene.remove(o.g,o.sk);scene.add(P.rig.g,P.rig.sk);saveMy();cost=performance.now()-t;
 // старий образ прибираємо трохи згодом, щоб шейдери не збирались наново щоразу
 setTimeout(()=>o.dispose(),400)}
// повзунки й кольори: наступна перебудова лише після паузи, щоб палець не залипав
const later=()=>{if(rmT)return;rmT=setTimeout(()=>requestAnimationFrame(()=>{rmT=0;if(G.mode=='char')remake()}),Math.min(260,cost*1.3))};
// новий одяг чи статура ліпляться між кадрами, а не одним ривком
function build(done){const me=++job,step=bodyJob(G.my),go=()=>{if(me!=job||G.mode!='char')return done&&done();Q.skip=performance.now()+400;if(step(14)){remake();done&&done()}else requestAnimationFrame(go)};go()}
function keep(){G.hist.push(packLook(G.my));if(G.hist.length>40)G.hist.shift();$('undo').disabled=false}
function wear(o,done){keep();G.my=cleanLook({...G.my,...o});saveMy();build(done)}
// ---- картинки варіантів: рендер по одній за кадр, лише видимі ----
const TH={c:new Map(),q:[],rt:null,scene:null,cam:null,
 want(cv,look,view){const only={topo:'top,trim',boto:'bot,under',feeto:'misc'}[view]||(['full','arm','wr','bg','neck'].includes(view)?'':'head'),k=view+'|'+wireLook(look);const h=this.c.get(k);if(h){cv.getContext('2d').drawImage(h,0,0);cv.style.opacity=1;return}this.q.push({cv,look,view,only,k})},
 init(){const S=this.scene=new THREE.Scene();S.add(new THREE.HemisphereLight(C('#fff1df'),C('#b98a68'),.9));const a=new THREE.DirectionalLight(C('#ffe6c8'),1.5);a.position.set(-2,3,3);const b=new THREE.DirectionalLight(C('#ffb488'),.8);b.position.set(2,1.5,-2);S.add(a,b);this.cam=new THREE.PerspectiveCamera(28,1,.05,20);this.rt=new THREE.WebGLRenderTarget(168,168,{encoding:THREE.sRGBEncoding});this.rt.texture.encoding=THREE.sRGBEncoding;this.buf=new Uint8Array(168*168*4)},
 tick(){if(!this.q.length||!window.BAKE&&performance.now()-(G.touch||0)<500)return;const r=$(MT.on?'mtb':'cb').getBoundingClientRect(),i=window.BAKE?0:this.q.findIndex(j=>{const b=j.cv.getBoundingClientRect();return b.width&&b.right>r.left-60&&b.left<r.right+60&&b.bottom>r.top-40&&b.top<r.bottom+40});if(i<0){this.q=this.q.filter(j=>j.cv.isConnected);return}const J=this.q[i];if(!J.only&&!window.BAKE&&!(J.st||(J.st=bodyJob(J.look)))(9)){Q.skip=performance.now()+300;return}const j=this.q.splice(i,1)[0];if(!j.cv.isConnected)return;if(!this.scene)this.init();
  const g=new Rig(j.look,{only:j.only.split(',').filter(Boolean),headOnly:j.only=='head',raw:1});g.blink=9;for(let k=0;k<14;k++)g.update(.08,null,V(),0,{groove:0});const[y,d,a]=VIEW[j.view];this.scene.add(g.g);g.g.updateMatrixWorld(true);this.cam.position.set((j.view=='wr'?.24:0)+Math.sin(a)*d,y+.03*d,Math.cos(a)*d);this.cam.lookAt(j.view=='wr'?.24:0,y,0);const cc=ren.getClearColor(new THREE.Color()),ca=ren.getClearAlpha(),se=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.setClearColor(C('#e9c79a'),1);ren.setRenderTarget(this.rt);ren.clear();ren.render(this.scene,this.cam);ren.readRenderTargetPixels(this.rt,0,0,168,168,this.buf);ren.setRenderTarget(null);ren.setClearColor(cc,ca);ren.shadowMap.autoUpdate=se;this.scene.remove(g.g);g.dispose();
  const h=document.createElement('canvas');h.width=h.height=168;const x=h.getContext('2d'),im=x.createImageData(168,168);for(let r=0;r<168;r++)im.data.set(this.buf.subarray((167-r)*672,(168-r)*672),r*672);x.putImageData(im,0,0);if(this.c.size>260)this.c.delete(this.c.keys().next().value);this.c.set(j.k,h);j.cv.getContext('2d').drawImage(h,0,0);j.cv.style.opacity=1}};
function tile(t,look,view,on,fn,pic){const b=document.createElement('button'),c=document.createElement('canvas'),s=document.createElement('span');b.className='tile';c.width=c.height=168;c.setAttribute('aria-hidden','true');s.textContent=t;b.append(c,s);b.setAttribute('aria-pressed',on);b.onclick=fn;if(pic&&!window.BAKE){const d=document.createElement('i');d.style.backgroundImage=`url(tiles/${pic[0]}.webp)`;d.style.backgroundPosition=-80*pic[1]+'px 0';c.replaceWith(d)}else TH.want(c,look,view);return b}
const press=(r,b)=>[...r.querySelectorAll('button')].forEach(x=>x.setAttribute('aria-pressed',x==b));
function row(nm){const d=document.createElement('div'),h=document.createElement('b'),r=document.createElement('div');h.textContent=nm;r.className='pick';d.append(h,r);$('co').append(d);return r}
function field([key,nm,ty,op,view]){const r=row(nm);
 if(ty=='sl'){r.className='sld';const a=document.createElement('span'),i=document.createElement('input'),b=document.createElement('span');a.textContent=op[0];b.textContent=op[1];i.type='range';i.min=0;i.max=10;i.step=1;i.id='r-'+key;i.value=G.my[key];i.setAttribute('aria-label',nm);let st=0;i.oninput=()=>{if(!st){keep();st=1}G.my[key]=+i.value;DRAFT=1;later()};i.onchange=()=>{st=0;DRAFT=0;later()};r.append(a,i,b);return}
 if(ty=='col'){let cust;const set=(v,b)=>{G.my[key]=v;if(key=='hair'&&G.tie)G.my.hair2=v;press(r,b);cust.classList.toggle('on',!b);later()};G.tie=G.my.hair==G.my.hair2;for(const v of op){const b=document.createElement('button');b.className='sw';b.style.background=v;b.setAttribute('aria-label',nm+' '+v);b.setAttribute('aria-pressed',G.my[key]===v);b.onclick=()=>{keep();if(key=='hair2')G.tie=0;set(v,b)};r.append(b)}
  cust=document.createElement('label');cust.className='sw any';cust.textContent='+';const i=document.createElement('input');i.type='color';i.id='c-'+key;i.value=G.my[key];i.setAttribute('aria-label',nm+', свій колір');let st=0;i.oninput=()=>{if(!st){keep();st=1}set(i.value.toLowerCase(),null)};i.onchange=()=>st=0;cust.append(i);if(!op.includes(G.my[key]))cust.classList.add('on');r.prepend(cust);return}
 for(const[v,t]of Object.entries(op)){const go=()=>{$('dnote')?.remove();press(r,b);b.classList.add('busy');if(G.tab=='extra')G.zoom={wr:'full',bg:'full',neck:'top'}[view]||'head';wear({[key]:v,...(key=='both'&&G.my.toph=='dress'?{toph:'tank'}:{})},()=>b.classList.remove('busy'))};let b;if(ty=='chip'){b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',G.my[key]===v);b.onclick=go}else{const L={...G.my,[key]:v};if(key!='hat'&&view=='head')L.hat='';if(key=='brow'||key=='lash')L.glass='';if(key=='ear'&&['','bob','straight','wavy','curlong','dreads','long','braids','bang'].includes(L.style))L.style='bun';if(key=='tat')L.toph='tank';if(key=='toph')L.print=L.print;b=tile(t,L,view,G.my[key]===v,go,[key,Object.keys(op).indexOf(v)])}r.append(b)}
 const on=r.querySelector('[aria-pressed=true]');if(on)requestAnimationFrame(()=>r.scrollLeft=on.offsetLeft-r.offsetLeft-110)}
function tab(k){if(k!='friends'&&FR.sel){FR.sel=null;FR.view(G.my)}if(k!='stats'&&ST.sel){ST.sel=null;FR.view(G.my)}for(const b of['undo','rnd'])$(b).style.visibility=k=='stats'?'hidden':'';G.tab=k;$('cn').classList.remove('need');G.zoom=TABS[k][1];TH.q=[];const wr=WEAR.includes(k);$('ct2').hidden=!wr;if(wr)G.wt=k;for(const id of['ct','ct2'])[...$(id).children].forEach(b=>{const on=b.dataset.k==k||wr&&b.dataset.k=='wear';b.setAttribute('aria-pressed',on);if(on)$(id).scrollLeft=b.offsetLeft-$(id).offsetLeft-110});$('ph').hidden=k!='photo';$('co').textContent='';
 if(k=='friends')FR.tab();if(k=='stats')ST.tab();
 if(k=='ready'){const mine=store.get('slots',[]),r=row('Мої збережені');const s=document.createElement('button');s.className='tile add';s.textContent='Зберегти цей';s.onclick=()=>{const a=store.get('slots',[]);a.unshift(packLook(G.my));store.set('slots',a.slice(0,10));tab('ready')};r.append(s);mine.forEach((l,i)=>{const L=cleanLook(l),w=document.createElement('div');w.className='slot';const x=document.createElement('button');x.className='del';x.textContent='×';x.setAttribute('aria-label','Видалити образ '+(i+1));x.onclick=()=>{const a=store.get('slots',[]);a.splice(i,1);store.set('slots',a);tab('ready')};w.append(tile('Образ '+(i+1),L,'full',false,()=>wear(L)),x);r.append(w)});
  const q=row('Готові');q.className='grid';[...LOOKS,...PRE.slice(1)].forEach((l,i)=>{const L=cleanLook(i<LOOKS.length?l:{...DEF,...l});q.append(tile(l.n||PREN[i-LOOKS.length],L,'full',false,()=>wear(L),['ready',i]))})}
 if(k=='legs'&&G.my.toph=='dress'){const p=document.createElement('p');p.id='dnote';p.style.margin='0';p.textContent='Зараз на тобі сукня. Обери низ, і вона зміниться на майку.';$('co').append(p)}
 for(const f of TABS[k][2])field(f);$('cb').scrollTop=0}
let photo=null,phPick='skin';
function charInit(){const add=(id,k,t)=>{const b=document.createElement('button');b.textContent=t;b.dataset.k=k;b.onclick=()=>tab(k=='wear'?G.wt||'top':k);$(id).append(b)};for(const k in TABS)if(!WEAR.includes(k)){if(k=='photo')add('ct','wear','Одяг');add('ct',k,TABS[k][0])}for(const k of WEAR)add('ct2',k,TABS[k][0]);
 for(const e of['pointerdown','pointermove','scroll'])$('s-char').addEventListener(e,()=>G.touch=performance.now(),{capture:true,passive:true});
 $('cn').oninput=()=>{G.name=$('cn').value.trim().slice(0,14);if(FR.cur){FR.cur.n=G.name;saveMy()}else store.set('name',G.name);if(G.tab=='stats')tab('stats')};
 $('undo').onclick=()=>{const l=G.hist.pop();if(!l)return;G.my=cleanLook(l);$('undo').disabled=!G.hist.length;remake();const s=$('cb').scrollTop;tab(G.tab);$('cb').scrollTop=s};
 $('rnd').onclick=()=>{const p=a=>a[Math.floor(Math.random()*a.length)],K=o=>p(Object.keys(o)),mb=(q,o)=>Math.random()<q?K(o):'',o={};for(let i=0;i<19;i++)o[['fw','jaw','chin','cheek','es','ed','et','nw','nl','lp','mw','er','fl','mh','cw','eo','bh','bt','fh'][i%19]]=Math.round(2+Math.random()*3+Math.random()*3);const h=p(HC),a=p(CL),c=p(CL),e=p(CL);wear({...o,skin:p(SK),hair:h,hair2:Math.random()<.65?h:p(HC),eye:p(EC),style:K(HAIRS),hat:mb(.35,HATS),hatc:a,beard:mb(.35,BEARDS),glass:mb(.3,GLASS),glassc:p(CL),brow:K(BROWS),mouth:K(MOUTHS),mth:'',lips:mb(.3,LIPS),lash:mb(.4,LASH),mark:mb(.25,MARKS),ear:mb(.4,EARR),build:K(BUILDS),toph:K(TOPS),pat:Math.random()<.5?'plain':K(PATS),print:mb(.4,PRINTS),top:c,top2:a,both:K(BOTS),bpat:Math.random()<.75?'plain':K(PATS),shorts:e,shorts2:a,shoe:K(SHOES),shoec:p(CL),shoec2:a,sockh:K(SOCKS),sock:p(CL),neck:mb(.4,NECKS),wrist:mb(.5,WRISTS),wristc:a,bag:mb(.3,BAGS),bagc:p(CL),tat:mb(.3,TATS)});tab(G.tab)};
 $('pf').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('pm').textContent='';try{const u=URL.createObjectURL(f),im=new Image();im.src=u;await im.decode();const c=$('pc'),k=Math.min(1,900/Math.max(im.naturalWidth,im.naturalHeight));c.width=im.naturalWidth*k;c.height=im.naturalHeight*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);photo=document.createElement('canvas');photo.width=c.width;photo.height=c.height;photo.getContext('2d').drawImage(c,0,0);$('pw').hidden=false;scan()}catch(x){$('pm').textContent='Це фото не відкрилось. Спробуй JPG або PNG.'}e.target.value=''};
 $('scan').onclick=()=>scan();for(const k of['skin','hair'])$('pk-'+k).onclick=()=>setPick(k);
 $('pc').onclick=e=>{const c=$('pc'),r=c.getBoundingClientRect(),k=Math.min(r.width/c.width,r.height/c.height),x=(e.clientX-r.left-(r.width-c.width*k)/2)/k,y=(e.clientY-r.top-(r.height-c.height*k)/2)/k;const q=photo.getContext('2d').getImageData(clamp(x-4|0,0,c.width-9),clamp(y-4|0,0,c.height-9),9,9).data;let a=[0,0,0];for(let i=0;i<q.length;i+=4)for(let j=0;j<3;j++)a[j]+=q[i+j]/81;keep();G.my[phPick]='#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');if(phPick=='hair')G.my.hair2=G.my.hair;remake();if(phPick=='skin')setPick('hair')}}
function setPick(k){phPick=k;for(const j of['skin','hair'])$('pk-'+j).setAttribute('aria-pressed',j==k)}
async function scan(){if(!photo||G.scanning)return;setPick('skin');G.scanning=true;const who=FR.cur,ph=photo,same=()=>FR.cur===who,use=o=>{if(same()){G.my=cleanLook({...G.my,...o});put()}else if(who){who.l=cleanLook({...who.l,...o});FR.save(who)}else{FR.own.my=cleanLook({...FR.own.my,...o});store.set('my',packLook(FR.own.my))}};$('scan').disabled=true;const m=t=>{if(same())$('pm').textContent=t};m('Знаходжу риси обличчя…');
 let fc=null,side='';const put=()=>{if(G.mode=='char'){remake();G.ps[0].rig.cheer=1.2}else saveMy()};try{fc=await FACE.read(ph)}catch(e){console.info('face',e)}
 if(fc){if(same()){keep();FACE.dots($('pc'),fc.P)}use({...fc.look,skin:fc.skin});if(Math.abs(fc.m.yaw)>.14)side=' Голова повернута вбік: з фото прямо в камеру вийде точніше.'}m(fc?'Обличчя зняв. Тепер підбираю зачіску й одяг, це до хвилини…':'Дивлюсь на фото, це до хвилини…');
 const hand='Автоматично не вийшло. Обери «Шкіра» чи «Волосся» і торкнись цього місця на фото, решту зміни у вкладках.';
 try{const s=window.claude?.use?await window.claude.use('sample'):null,lim=s&&await s.limits().catch(()=>null);if(!lim?.images){m(fc?'Обличчя з фото готове.'+side+' Зачіску й одяг обери у вкладках.':hand);return}
  const bl=await new Promise(r=>ph.toBlob(r,'image/jpeg',.88));
  const keys=k=>JSON.stringify(Object.keys(k));if(!fc&&same())keep();const o=await s.json(`The image is a photo the player chose for making a small stylised game avatar. Do not identify anyone and do not comment. Pick the avatar options that best match the visible look of the main person. Reply with only one JSON object with these keys.
Colours as "#rrggbb" (natural colour in neutral light, not shadow; guess a matching colour for parts not visible): skin, hair (roots), hair2 (hair tips, same as hair unless clearly different), eye, hatc (hat), glassc (glasses frame), wristc (watch or bracelet), bagc (bag), neckc (necklace), top (main colour of the upper garment), top2 (its second colour), shorts (lower garment), shorts2, shoec, shoec2, sock.
Whole numbers 0 to 10, where 5 is average: fw face width, jaw jaw heaviness, chin chin size, cheek cheekbones, es eye size, ed distance between eyes, et eye tilt (10 = outer corners up), nw nose width, nl nose length, lp lip fullness, mw mouth width, er ear size, fl face length, cw chin width (0 pointed, 10 square), fh forehead height, eo eye openness, bh brow height above eyes, bt brow thickness, mh mouth height (10 low). Use the range to capture what is distinctive.
One of the listed ids ("" means none): style ${keys(HAIRS)} (rows = cornrows, hitop = high-top fade, manbun = bun with shaved sides, htail = high ponytail, pig = two braids, bang = bob with fringe, curtain = curtain fringe, side = side parting); hat ${keys(HATS)} (capb = cap worn backwards, beanie = rasta beanie, knit = plain beanie, phones = headphones); beard ${keys(BEARDS)}; glass ${keys(GLASS)}; brow ${keys(BROWS)}; mouth ${keys(MOUTHS)}; lips ${keys(LIPS)} (lipstick); lash ${keys(LASH)}; mark ${keys(MARKS)} (freck = freckles, vit = vitiligo; otherwise ""); ear ${keys(EARR)} (earrings); neck ${keys(NECKS)}; wrist ${keys(WRISTS)} (watches and bracelets); bag ${keys(BAGS)} (waist = belt bag, back = backpack, cross = crossbody); tat ${keys(TATS)} (arm tattoo, only if visible); sockh ${keys(SOCKS)}; print ${keys(PRINTS)} (chest print); build ${keys(BUILDS)}; toph ${keys(TOPS)} (dress = a dress, worn instead of bottoms, over = oversized tee, shirt = button-up shirt, long = long sleeve, jacket = zipped track jacket, denim, bomber, puffer, vest and open = worn open over a tee, then top2 is the tee colour); pat ${keys(PATS)} (pattern of the upper garment); both ${keys(BOTS)}; shoe ${keys(SHOES)} (croc = Crocs clogs, slide = slides, flip = flip-flops). If no person is visible, reply {"none":true}.`,{images:[bl],modelTier:'default',cache:false});
  if(!o||o.none||!HEX.test(o.skin)){m('Не бачу тут людини. Спробуй фото, де добре видно обличчя.');return}
  delete o.mth;if(fc){Object.assign(o,fc.look);o.skin=mixH(o.skin,fc.skin,.5)}use(o);if(G.mode=='char')AU.yoohoo(false);m('Готово!'+side+' Підправ, що хочеш, в інших вкладках.')}
 catch(e){m(fc?'Обличчя з фото готове.'+side+' Зачіску й одяг цього разу обери у вкладках.':e&&e.code=='rate_limited'?'Забагато спроб. Зачекай хвилину.':hand)}finally{G.scanning=false;$('scan').disabled=false;if(photo&&photo!==ph)scan()}}
// ---------- запуск ----------
const cvs=$('cv');
function size(){W=innerWidth;H=innerHeight;ren.setSize(W,H,false);cam.aspect=W/H;cam.fov=W>H?42:54;cam.updateProjectionMatrix();cardTops();gain=clamp(1.75/Math.min(W,560),.0028,.0052)}
function boot(){
 ren=new THREE.WebGLRenderer({canvas:cvs,antialias:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.outputEncoding=THREE.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
 makeEnv(ren);scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(50,1,.1,260);setMap(store.get('map','beach'),scene);bagM=makeBag();setBag(bagM,store.get('sock2','ry'));scene.add(bagM);
 shadowRing=new THREE.Mesh(new THREE.CircleGeometry(.09,20),new THREE.MeshBasicMaterial({color:C('#5a3517'),transparent:true,opacity:.42,depthWrite:false}));shadowRing.rotation.x=-Math.PI/2;scene.add(shadowRing);
 tgM=new THREE.Mesh(new THREE.ConeGeometry(.11,.2,4),new THREE.MeshBasicMaterial({color:C('#ffd84d')}));tgM.rotation.x=Math.PI;scene.add(tgM);meR=new THREE.Mesh(new THREE.RingGeometry(.3,.36,40),new THREE.MeshBasicMaterial({color:C('#ffd84d'),transparent:true,opacity:.9,depthWrite:false}));meR.rotation.x=-Math.PI/2;scene.add(meR);
 
 trail=[];for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.036*(1-i/9),8,6),new THREE.MeshBasicMaterial({color:C('#fff1cf'),transparent:true,opacity:.42*(1-i/7),depthWrite:false}));trail.push(m);scene.add(m)}
 Object.entries(MOVES).filter(([,m])=>!m.x1).forEach(([k,m])=>{const b=document.createElement('button');b.textContent=m.n;b.dataset.k=k;b.onclick=()=>moves(k);$('ml').append(b)});
 $('b-char').onclick=()=>{AU.init();charScreen()};charInit();$('b-photo').onclick=()=>{AU.init();charScreen('photo')};$('b-fr').onclick=()=>{AU.init();charScreen('friends')};$('b-go').onclick=()=>{AU.init();({circle,solo,pass:passMode,online:()=>ON.lobby()})[G.gm]()};[...$('gm').children].forEach(b=>b.onclick=()=>{AU.init();store.set('gm',b.dataset.v);paintMenu()});[...$('pgn').children].forEach((b,i)=>b.onclick=()=>{AU.init();goPg(i)});
 $('b-more').onclick=()=>{AU.init();$('more').hidden=false};$('more').onclick=e=>{if(e.target==$('more')||e.target==$('more-x'))$('more').hidden=true};addEventListener('keydown',e=>{if(e.key=='Escape')$('more').hidden=true});
 $('b-moves').onclick=()=>{AU.init();G.bones=true;$('bn').setAttribute('aria-pressed',true);moves()};
 $('nm').onclick=()=>{G.n=Math.max(1,G.n-1);store.set('n',G.n);paintMenu()};$('np').onclick=()=>{G.n=Math.min(5,G.n+1);store.set('n',G.n);paintMenu()};[...$('gv').children].forEach(b=>b.onclick=()=>{store.set('grav',+b.dataset.v);paintMenu()});[...$('lv').children].forEach(b=>b.onclick=()=>{store.set('lvl',b.dataset.v);paintMenu()});
 document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{G.bones=false;if(FR.cur){if(!G.name&&!FR.ask){FR.ask=1;const e=$('cn');e.focus();e.classList.add('need');e.placeholder='Впиши ім’я';return}FR.done();charScreen('friends')}else menu()});
 $('bn').onclick=()=>{G.bones=!G.bones;$('bn').setAttribute('aria-pressed',G.bones);G.ps.forEach(p=>p.rig.skeleton(G.bones))};
 const sn=()=>{$('snd').textContent=AU.on?'Звук є':'Без звуку'};sn();$('snd').onclick=()=>{AU.init();AU.set(!AU.on);sn()};
const btn=(id,v,f)=>{const b=document.createElement('button');b.dataset.v=v;b.onclick=()=>{AU.init();f(v);paintMenu()};$(id).append(b);return b};
 for(const k in BAGS2){const b=btn('kg',k,k=>{store.set('sock2',k);setBag(bagM,k)}),c=document.createElement('canvas');b.setAttribute('aria-label',BAGS2[k][0]);sockPic(c,k);b.append(c)}
 for(const k in MAPS){const b=btn('wg',k,k=>{store.set('map',k);setMap(k,scene)}),c=new Image();c.src=MAPTH[k];c.alt=MAPS[k][0];b.append(c)}
 document.addEventListener('visibilitychange',()=>{if(AU.el)AU.play()});[...AU.TR.map((t,i)=>[i,t[1],t[2]]),[-1,'Без музики','']].forEach(([i,n,k])=>{const b=btn('tg',i,v=>AU.pickT(v-AU.tr)),s=document.createElement('small');b.textContent=n;s.textContent=k;if(k)b.append(s)});G.pk=paintMenu;
 $('mh').onclick=()=>{AU.init();AU.pickT(1);pop('♪ '+AU.tname(),'low')};
 $('t-ok').onclick=()=>{store.set('taught3',1);$('teach').hidden=true;G.pause=false;AU.init()};$('turn').onclick=()=>{AU.init();const P=G.ps[G.me];P&&P.air?JMP.spin(P):turn()};
 {const e=$('jump'),dn=v=>{AU.init();v.preventDefault();try{e.setPointerCapture(v.pointerId)}catch(_){}JMP.down()},u=()=>JMP.up(),sp=v=>v.key==' '&&!$('hud').hidden&&!(v.target.matches?.('input,button')&&v.target!=e);e.addEventListener('pointerdown',dn);e.addEventListener('pointerup',u);e.addEventListener('pointercancel',u);e.addEventListener('contextmenu',v=>v.preventDefault());addEventListener('keydown',v=>{if(sp(v)){v.preventDefault();if(!v.repeat)JMP.down()}});addEventListener('keyup',v=>{if(sp(v)){v.preventDefault();JMP.up()}})}
 $('lk').onclick=()=>{AU.init();if(LEARN.S[LEARN.i])LEARN.go(LEARN.i+1);else circle()};$('lx').onclick=()=>menu();$('b-learn').onclick=$('t-go').onclick=()=>{$('more').hidden=true;store.set('taught3',1);$('teach').hidden=true;AU.init();LEARN.start()};$('b-mt').onclick=()=>{AU.init();MT.on?MT.close():MT.open()};$('mtx').onclick=()=>MT.close();$('help').onclick=()=>{MT.close();$('teach').hidden=false;G.pause=!net()};
 $('mk').onclick=()=>{AU.init();const c=String(1000+Math.floor(Math.random()*9000));store.set('own',{c,x:[]});ON.join(c)};$('jn').onsubmit=e=>{e.preventDefault();AU.init();ON.join($('rc').value)};
 for(const e of['gesturestart','gesturechange','dblclick'])document.addEventListener(e,e=>e.preventDefault(),{passive:false}); // щипок і подвійний дотик на iPhone не збільшують сторінку
 cvs.addEventListener('pointerdown',down);cvs.addEventListener('pointermove',move);cvs.addEventListener('pointerup',up);cvs.addEventListener('pointercancel',up);cvs.addEventListener('contextmenu',e=>e.preventDefault());
 SPC.init();EMO.init();FR.init();addEventListener('resize',size);size();menu();if(FR.got||FRIENDS0.length&&!store.get('my',0))charScreen('friends');$('load').hidden=true;requestAnimationFrame(frame);window.sox={SPC,CAPO,ST,FCODE,MT,tinyLook,untiny,selfPop,area,EMO,JMP,touch,FR,crew,scan,setup,TH,TABS,Q,setMap,setBag,MAPS,BAGS2,get world(){return world},get bagM(){return bagM},FACE,LEARN,turn,serve,partTop,hold,fly,passTo,V,Rig,LOOKS,DEF,ENUM,cleanLook,get scene(){return scene},get cam(){return cam},get ren(){return ren},G,step,render,solo,circle,passMode,charScreen,tab,kickTo,moves,menu,ON,down,move,up}}
try{boot()}catch(e){$('load').textContent='3D тут не запустилось. Відкрий гру в Chrome або в застосунку Claude.';console.error(e)}
