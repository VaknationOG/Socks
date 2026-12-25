// ---------- стрибок: натиснув і відпустив; довше тримаєш, глибше присідаєш і вище летиш; ще раз у повітрі = оберт ----------
const JMP={
 // jy висота, ju швидкість угору, sa кут оберту, spn скільки обертів за стрибок
 // тіло важче за сокс: летить за справжнім тяжінням навіть у казуальному режимі, а приземлення пружинить залежно від швидкості
 g:()=>Math.max(GRAV,9.81),
 down(){const P=G.ps[G.me];if(!P||G.pause||P.chg!=null||SPC.busy(P))return;if(P.air)this.spin(P);else P.chg=G.now},
 up(){const P=G.ps[G.me];if(!P||P.chg==null)return;const c=clamp((G.now-P.chg-.08)/.45,0,1);P.chg=null;if(!P.air)this.go(P,(.46+.34*c)*LVL.k(2))},
 go(P,h){P.air=1;P.ju=P.j0=Math.sqrt(2*this.g()*h);SPC.dust(P,.6);P.spn=0;P.did=-9;P.land=0;if(P.kind=='me'){P.jh=r3(h);P.jn=(P.jn||0)+1;AU.hop();buzz(10);LEARN.ev('jump');if(h>=.6)LEARN.ev('high');this.send(P)}},
 spin(P){if(P.sp!=null)return;P.sp=0;P.spn++;if(P.kind=='me'){LEARN.ev('spin');AU.hop(1);this.send(P)}},
 tick(P,dt){if(P.land>0)P.land-=dt;
  if(P.air){P.ju-=this.g()*dt;P.jy+=P.ju*dt;if(P.jy<=0){P.jy=0;P.air=0;P.lv=-P.ju;P.land=P.ld=.3+.03*P.lv;SPC.dust(P,P.lv/3);if(P.kind=='me')AU.stall()}}
  if(P.sp!=null){P.sp+=dt/.42;P.sa=smooth(P.sp)*Math.PI*2;if(P.sp>=1){P.sp=null;P.sa=0;P.did=G.now}}},
 sq:x=>x<.3?Math.sin(x/.3*Math.PI/2):Math.cos((x-.3)/.7*Math.PI*.62)*(1-(x-.3)/.7),
 cr(P){return P.chg!=null?.27*smooth((G.now-P.chg)/.22+.2):P.land>0?.075*P.lv*this.sq(1-P.land/P.ld):0},
 // за удар у повітрі очки ×2, після оберту ×3 і більше; оберт рахується ще мить після приземлення
 tag(P){const s=P.spn&&(P.sp!=null||P.air||G.now-P.did<.5)?P.spn:0;if(P.air&&mine(P.i))LEARN.ev('air');if(s&&mine(P.i))LEARN.ev('spinhit');if(s)P.spn=P.air?s:0;return s?{m:2+s,pre:360*s+'° · ',k:'s'+s}:P.air?{m:2,pre:'У стрибку · ',k:'j'}:{m:1,pre:'',k:''}},
 // онлайн шлемо лише сам стрибок, політ кожен рахує в себе
 send(P){if(net())ON.room.presence({j:[P.jn,P.jh,P.spn]}).catch(()=>{})},
 recv(P,j){if(!Array.isArray(j)||j.length!=3||!j.every(Number.isFinite))return;if(P.jn==null){P.jn=j[0];return}if(j[0]!=P.jn){P.jn=j[0];this.go(P,clamp(j[1],.2,1))}if(P.air&&j[2]>P.spn&&P.sp==null)this.spin(P)}};
