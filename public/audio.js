/* Going Downhill: audio engine. Everything is generated live: no recordings.
   foley + effects -> dry and mountain reverb -> low-pass "world" filter -> limiter
   To use your own recordings, put files beside the game and name them here, e.g. crash:'sounds/crash.mp3'. Keys are the names in sfx below. */
const SAMPLES={};
let AC,master,world,fxBus,musBus,musLP,verb,nB,crB;const loops={},SAM={},BUF={};
function audio(){if(AC){AC.state==='suspended'&&AC.resume();return;}try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  const G_=(v,to)=>{const g=AC.createGain();g.gain.value=v;to&&g.connect(to);return g;},F_=(t,f,q,to)=>{const b=AC.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;to&&b.connect(to);return b;};
  const lim=AC.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;lim.attack.value=.004;lim.release.value=.18;lim.connect(AC.destination);const push=G_(1.7,lim);
  master=G_(S.set.vol,push);world=F_('lowpass',18000,.4,master);fxBus=G_(1,world);musLP=F_('lowpass',1400,.7,world);musBus=G_(.9,musLP);
  const sr=AC.sampleRate,rnB=(s,f,ch=1)=>{const b=AC.createBuffer(ch,sr*s|0,sr);for(let c=0;c<ch;c++)f(b.getChannelData(c));return b;};
  nB=rnB(3,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;});
  // granular snow: thousands of tiny crystal cracks
  crB=rnB(2,d=>{for(let k=0;k<2600;k++){let o=Math.random()*d.length|0;const a=Math.pow(Math.random(),3),l=8+Math.random()*90|0,w=.2+Math.random()*1.4;for(let i=0;i<l&&o+i<d.length;i++)d[o+i]+=a*Math.sin(i*w)*Math.exp(-i/l*5);}});
  // valley echo: early slaps off the rock, then a long soft tail
  verb=AC.createConvolver();verb.buffer=rnB(3.4,d=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=(Math.random()*2-1)*Math.pow(1-t/3.4,3.2)*.35;}for(const[t,a]of[[.09,.6],[.21,.42],[.38,.3],[.61,.18]]){const o=(t+Math.random()*.02)*sr|0;for(let i=0;i<500;i++)d[o+i]+=(Math.random()*2-1)*a*Math.exp(-i/120);}},2);const vr=G_(.34,world);F_('highpass',240,.5,vr);const vh=F_('lowpass',4200,.4,vr);verb.connect(vh);G_(1);fxBus.send=G_(.5,verb);musBus.connect(G_(.16,verb));
  /* Ski textures are baked as long seamless loops of tiny dry events, so they sound like contact with snow, not like a synth.
     They are only ever turned up and down: no sweeping filters, no resonance, no echo. */
  const weave=(sec,f)=>{const n=sec*sr|0,x=sr*.25|0,b=AC.createBuffer(2,n,sr);for(let c=0;c<2;c++){const t=new Float32Array(n+x);f(t,c);const d=b.getChannelData(c);d.set(t.subarray(0,n));for(let i=0;i<x;i++){const k=i/x;d[i]=t[i]*Math.sqrt(k)+t[n+i]*Math.sqrt(1-k);}let p=0;for(const v of d)p+=v*v;p=.16/Math.sqrt(p/n);for(let i=0;i<n;i++)d[i]*=p;}return b;},R_=Math.random;
  // irregular loudness, the way a base chatters over grains: random steps, never a wobble
  const rough=(d,rate,depth)=>{let g=1,to=1,n=0;for(let i=0;i<d.length;i++){if(--n<=0){to=1-depth+R_()*depth*2;n=sr/rate*(.3+R_()*1.4);}g+=(to-g)*.012;d[i]*=g;}};
  const B={
   glide:weave(5.3,d=>{let a=0,b=0;for(let i=0;i<d.length;i++){const w=R_()*2-1;a+=(w-a)*.32;b+=(w-b)*.03;d[i]=a*.75-b*.9+w*.16;}rough(d,75,.42);for(let k=0;k<d.length/sr*240;k++){const o=R_()*d.length|0,l=20+R_()*130|0,g=Math.pow(R_(),4)*1.5;for(let i=0;i<l&&o+i<d.length;i++)d[o+i]+=(R_()*2-1)*g*(1-i/l);}}),
   scrape:weave(4.7,d=>{for(let k=0;k<d.length/sr*520;k++){const o=R_()*d.length|0,l=sr*(.002+R_()*R_()*.022)|0,g=.15+Math.pow(R_(),3)*1.7,q=.25+R_()*.6;let z=0;for(let i=0;i<l&&o+i<d.length;i++){z+=((R_()*2-1)-z)*q;d[o+i]+=z*g*Math.pow(1-i/l,1.6)*Math.min(1,i/14);}}rough(d,38,.35);}),
   powder:weave(5.9,d=>{let z=0,y=0;for(let i=0;i<d.length;i++){z+=((R_()*2-1)-z)*.13;y+=(z-y)*.3;d[i]=y;}rough(d,22,.5);for(let k=0;k<d.length/sr*55;k++){const o=R_()*d.length|0,l=sr*(.015+R_()*.05)|0,g=R_()*R_()*.55;let q=0;for(let i=0;i<l&&o+i<d.length;i++){q+=((R_()*2-1)-q)*.2;d[o+i]+=q*g*Math.sin(Math.PI*i/l);}}}),
   chat:weave(6.1,d=>{let t=0;while(t<d.length){const l=sr*.05|0,f=85+R_()*95,g=.25+R_()*R_();for(let i=0;i<l&&t+i<d.length;i++)d[t+i|0]+=(Math.sin(i/sr*f*6.283)*.8+(R_()*2-1)*.55*Math.exp(-i/sr*420))*g*Math.exp(-i/sr*95);t+=sr*(.035+R_()*.085);}}),
   flap:weave(5.1,d=>{let t=0;while(t<d.length){const l=sr*(.022+R_()*.035)|0,g=.2+R_()*.9;let z=0;for(let i=0;i<l&&t+i<d.length;i++){z+=((R_()*2-1)-z)*.16;d[t+i|0]+=z*g*Math.exp(-i/l*3.6)*Math.min(1,i/40);}t+=sr*(.03+R_()*.07);}}),
   air:weave(7.3,d=>{let a=0,b=0,c=0;for(let i=0;i<d.length;i++){const w=R_()*2-1;a=.997*a+w*.03;b=.97*b+w*.09;c=.8*c+w*.2;d[i]=a*1.6+b*.8+c*.22;}rough(d,3.2,.28);})};
  for(const k in B)BUF[k]=B[k];
  const mk=(k,buf,type,f,q,bus=master,rate=1)=>{const s=AC.createBufferSource(),b=F_(type,f,q),p=AC.createStereoPanner?AC.createStereoPanner():G_(1),g=G_(0,p);s.buffer=buf;s.loop=true;s.playbackRate.value=rate;s.connect(b).connect(g);p.connect(bus);s.start(0,Math.random()*3);loops[k]={g,b,s,p};};
  const dry=G_(1,world);
  mk('glide',B.glide,'highpass',240,.3,dry);mk('scrape',B.scrape,'highpass',420,.3,dry);mk('ice',B.scrape,'highpass',2600,.3,dry,1.18);mk('powder',B.powder,'highpass',90,.3,dry);mk('chat',B.chat,'lowpass',2200,.3,dry);mk('flap',B.flap,'highpass',120,.3,dry);
  mk('wind',B.air,'highpass',70,.3,dry);mk('rush',B.air,'highpass',1300,.3,dry,1.3);
  mk('rumble',nB,'lowpass',95,.7,fxBus,.5);mk('roar',nB,'bandpass',260,.6,fxBus,.6);mk('rail',nB,'bandpass',3300,2.4,dry);mk('rail2',nB,'bandpass',6200,2,dry);mk('lift',B.chat,'lowpass',420,.4,dry,.62);mk('crowd',nB,'bandpass',880,1.1,fxBus,.8);mk('crowd2',nB,'bandpass',1500,1.6,fxBus);
  for(const k in SAMPLES)fetch(SAMPLES[k]).then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(b=>SAM[k]=b).catch(()=>{});}
const loop=(k,v,f,t=.07)=>{const l=loops[k];if(!l)return;l.g.gain.setTargetAtTime(v,AC.currentTime,t);f&&l.b.frequency.setTargetAtTime(f,AC.currentTime,.1);};
const panTo=(k,v)=>{const l=loops[k];l&&l.p.pan&&l.p.pan.setTargetAtTime(clamp(v,-1,1),AC.currentTime,.08);};
function out(g,wet=.4,bus=fxBus){g.connect(bus);if(wet&&bus===fxBus){const w=AC.createGain();w.gain.value=wet;g.connect(w).connect(verb);}}
function tone(f,t=.12,type='sine',v=.2,to=f,at=0,wet=.3,bus=fxBus,att=.002){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+Math.max(0,at);o.type=type;o.frequency.setValueAtTime(f,n);if(to!==f)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),n+t);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+att);g.gain.exponentialRampToValueAtTime(.0005,n+t);o.connect(g);out(g,wet,bus);o.start(n);o.stop(n+t+.02);}
function hiss(t=.15,f=1200,v=.3,at=0,{to=f,q=.8,type='bandpass',buf=nB,wet=.4,bus=fxBus,rate=1,pan=0}={}){if(!AC)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),n=AC.currentTime+Math.max(0,at);s.buffer=buf;s.playbackRate.value=rate;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,n);if(to!==f)b.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0005,n+t);let e=s.connect(b).connect(g);if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;e=g.connect(p);}out(e,wet,bus);s.start(n,Math.random());s.stop(n+t+.02);}
const crisp=(t,v,at=0,rate=1,f=700)=>hiss(t,f,v,at,{type:'highpass',buf:crB,rate,wet:.25});
/* a dry burst cut from one of the baked textures: soft attack, natural decay */
function grit(k,t,v,at=0,{att=.006,hp=120,lp=16000,pan=0,rate=1,wet=.05}={}){if(!AC||!BUF[k])return;const s=AC.createBufferSource(),g=AC.createGain(),a=AC.createBiquadFilter(),b=AC.createBiquadFilter(),n=AC.currentTime+Math.max(0,at);s.buffer=BUF[k];s.playbackRate.value=rate;a.type='highpass';a.frequency.value=hp;a.Q.value=.3;b.type='lowpass';b.frequency.value=lp;b.Q.value=.3;g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+att);g.gain.setTargetAtTime(0,n+att,t/3.2);let e=s.connect(a).connect(b).connect(g);if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;e=g.connect(p);}out(e,wet);s.start(n,Math.random()*3.5);s.stop(n+att+t*1.7);}
/* two hard edges knocking together */
const clack=(v,at=0,f=1)=>{tone(1240*f,.016,'triangle',v*.5,1180*f,at,.08);tone(2150*f,.01,'triangle',v*.3,2050*f,at,.08);hiss(.012,3400,v,at,{q:.6,wet:.08});};
const thud=(v,at=0,f=72)=>{tone(f,.11,'sine',v,f*.72,at,.05,fxBus,.003);grit('powder',.13,v*1.5,at,{lp:900,hp:40});};
/* close the filter over everything, then let it breathe back */
function muffle(f,hold=.25,back=1.2){if(!AC)return;const n=AC.currentTime,p=world.frequency;p.cancelScheduledValues(n);p.setValueAtTime(Math.max(60,p.value),n);p.exponentialRampToValueAtTime(f,n+.05);p.setValueAtTime(f,n+.05+hold);p.exponentialRampToValueAtTime(18000,n+.05+hold+back);}
let coinN=0,coinT=0;
const sfx={
 click(){tone(1500,.04,'sine',.08,900,0,0);hiss(.03,3200,.08,0,{wet:0});},
 coin(){const n=performance.now();coinN=n-coinT<700?Math.min(coinN+1,12):0;coinT=n;const f=880*Math.pow(2,[0,2,4,7,9,12,14,16,19,21,24,26,28][coinN]/12);tone(f,.5,'sine',.09);tone(f*2.76,.22,'sine',.035);tone(f*1.5,.4,'triangle',.05,f*1.5,.05);hiss(.03,8000,.08);},
 jump(){grit('scrape',.13,1.5,0,{hp:300});grit('powder',.2,1.1,.01);clack(.12,.035);},
 land(v){thud(.5+v*.4);grit('scrape',.2+v*.16,1.6+v*1.3,.004,{hp:220});grit('powder',.4+v*.35,1.5+v*1.4,.01);clack(.2+v*.12,.006,.92);clack(.13,.034,1.07);if(v>.6)grit('powder',.9,.7,.12,{wet:.5});},
 skate(e,sp){const v=.55+sp*.03;grit('scrape',.24,v*1.05,0,{att:.045,hp:380,pan:e*.3,rate:rnd(.93,1.08)});grit('powder',.2,v*.8,.02,{att:.03,pan:e*.3});},
 plant(e){for(const p of[-1,1]){const at=p===e?0:.014;hiss(.007,2900,.13,at,{q:.7,wet:.05,pan:p*.45});grit('scrape',.045,.42,at+.004,{hp:1100,pan:p*.45});}},
 trick(n){[0,4,7,12].forEach((s,i)=>tone(392*Math.pow(2,(s+Math.min(n,8))/12),.5,'triangle',.1,undefined,i*.05,.6));},
 perfect(){[784,1175,1568,2349].forEach((f,i)=>tone(f,.9-i*.1,'sine',.09,f,i*.055,.9));hiss(.7,7000,.07,0,{to:11000,wet:.8});},
 crash(){thud(.95,0,62);grit('powder',.9,3,0,{lp:3000});grit('scrape',.55,2.6,.02);for(let i=0;i<8;i++){const at=.05+i*.085+rnd(0,.05);clack(rnd(.12,.3),at,rnd(.7,1.25));if(i%2)thud(rnd(.25,.5),at,rnd(60,95));grit('powder',.18,rnd(.8,1.7),at);}grit('powder',1.1,1,.6,{lp:2200,wet:.3});muffle(520,.3,1.3);},
 smash(){thud(.55,0,90);grit('powder',.35,2.6,0);grit('scrape',.2,1.7,.006,{hp:200});for(let i=0;i<5;i++)grit('powder',.07,rnd(.5,1.2),.12+i*.06+rnd(0,.04));},
 near(){hiss(.32,900,.5,0,{to:3800,q:1.4,pan:rnd(-.8,.8)});tone(1400,.12,'sine',.05,2000);},
 gate(){hiss(.07,1700,.4,0,{q:3});hiss(.12,3600,.2,.03,{q:2});tone(660,.3,'triangle',.12);tone(990,.4,'triangle',.11,990,.07);},
 boost(){thud(.6,0,58);grit('scrape',.3,1.8,0,{hp:300});hiss(.75,2200,.28,.02,{q:.3,wet:.15});},
 bank(){[523,659,784,1047].forEach((f,i)=>tone(f,.5,'triangle',.12,f,i*.06,.6));},
 count(){tone(440,.35,'triangle',.22);tone(880,.2,'sine',.07);hiss(.03,2000,.2);},go(){tone(880,.8,'triangle',.22);tone(1320,.7,'sine',.09);hiss(.6,1800,.18,0,{to:5000});},
 star(i){tone(784*Math.pow(1.26,i),.9,'triangle',.18,undefined,0,.8);tone(1568*Math.pow(1.26,i),.6,'sine',.06,undefined,.03,.8);},
 win(){[523,659,784,1047,1319].forEach((f,i)=>{tone(f,.9,'triangle',.15,f,i*.1,.7);tone(f/2,.7,'sawtooth',.035,f/2,i*.1,.5);});cheerA=3.5;},
 no(){tone(200,.18,'square',.1,130);},buy(){tone(1200,.12,'sine',.12);tone(1800,.4,'sine',.12,1800,.08);hiss(.08,5200,.2);hiss(.14,6800,.14,.09);},
 rail(){tone(1180,.5,'square',.035,1120);tone(1874,.7,'sine',.08,1860);tone(2790,.4,'sine',.05);hiss(.09,3800,.5,0,{q:3});tone(130,.1,'sine',.4,70);},
 pole(){sfx.plant(Math.random()<.5?-1:1);},
 bird(){const f=rnd(2400,3900),p=rnd(-.9,.9);for(let i=0;i<2+Math.random()*4;i++)tone(f*rnd(.92,1.08),.07,'sine',.018,f*rnd(.7,1.35),i*.11,.9);},
 pop(){tone(rnd(60,95),.3,'sine',.25,34,0,.8);hiss(.25,240,.2,0,{to:110,wet:.8});}
};
for(const k in sfx){const f=sfx[k];sfx[k]=(...a)=>{if(!AC)return;if(SAM[k]){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=SAM[k];g.gain.value=.9;s.connect(g);out(g,.3);s.start();return;}f(...a);};}

/* ---------- Foley: called every frame with what the skis are doing ---------- */
let cheerA=0,poleT=0,birdT=2,popT=2;
function foley(dt,q){if(!AC)return;const{sp,air,rail,slip,brake,off,crash,turn,boost,av,fin,at}=q,g=air||rail||crash?0:1,v=ss(3,40,sp),mi=C.mi;
  const ice=isHub()&&Math.hypot(P.x-LAKE[0],P.d-LAKE[1])<37?1:0,sl=Math.abs(slip),mv=ss(.6,7,sp),carve=clamp(sl*.13+Math.abs(turn)*ss(4,17,sp)*.42+(brake?.95:0),0,1.5);
  loop('glide',g*mv*(.2+.62*v)*(off?.45:1)*(1-.35*Math.min(1,carve)),230,.05);loop('scrape',g*mv*carve*(ice?.25:1)*(off?.5:1)*1.15,420,.035);loop('ice',g*mv*(ice?.25+carve*.8:mi>2?carve*.16:0),2600,.04);loop('powder',g*mv*((off?.95:.12)+carve*.42),90,.05);loop('chat',g*ss(11,38,sp)*(off?.25:1)*(.55+.5*carve),2200,.05);panTo('scrape',turn*.4);panTo('powder',-turn*.3);
  if(!foley.c&&carve>.42&&g)grit('scrape',.16,.8+sp*.02,0,{att:.012,hp:300,pan:turn*.4});foley.c=carve>.42?1:carve<.2?0:foley.c;
  const gust=.86+.14*noise(time*.55,4);loop('wind',(.07+v*.95*(air?1.35:1)+(boost?.15:0))*gust,70,.12);loop('rush',ss(15,46,sp)*.75*(air?1.45:1)*gust,1300,.1);loop('flap',ss(13,38,sp)*.42*(air?1.5:1),120,.08);
  loop('rail',rail?.4:0,3300);loop('rail2',rail?.3:0,6200);const lx=cxAt(P.d)-wAt(P.d)-8-P.x;loop('lift',P.ride?.55:.3*Math.exp(-Math.abs(lx)/16),420);panTo('lift',lx/20);
  loop('rumble',av*1.1+(mi===5?.1:0),70+av*70);loop('roar',av*av*.8,200+av*260);cheerA=Math.max(0,cheerA-dt);const cr=C.mode==='av'?0:Math.max(1-clamp(Math.abs(C.len-P.d)/130,0,1),cheerA>0?1:0)*(cheerA>0?.34:.14);const vq=isHub()?.035*ss(75,20,Math.hypot(P.x,P.d-765)):0;loop('crowd',vq+cr*(.8+.2*Math.sin(time*5)),820+Math.sin(time*3)*90,.2);loop('crowd2',cr*.6,1500+Math.sin(time*4.1)*180,.2);
  if(g&&!q.tuck&&!isHub()&&sp>3&&sp<16){poleT-=dt;if(poleT<0){poleT=.55;sfx.pole();}}if(mi===0||mi===1||mi===4){birdT-=dt;if(birdT<0){birdT=rnd(2.5,7);if(sp<34)sfx.bird();}}if(mi===5){popT-=dt;if(popT<0){popT=rnd(1.5,5);sfx.pop();}}}
const loopsOff=()=>{for(const k in loops)loop(k,0);};

/* ---------- Adaptive soundtrack: layers join as speed, combos and danger build ---------- */
let mN=0,mS=0,mI=0,mT=0;
const SCL=[[0,4,7,11,14],[0,3,7,10,14],[0,4,7,9,14],[0,3,7,8,14],[0,4,7,11,16],[0,3,7,10,13]],PRG=[[0,-3,5,-5],[0,-4,3,-2],[0,5,-3,-5],[0,-4,-2,-5],[0,4,-3,5],[0,1,-4,-2]],ROOT=[0,-3,2,-5,3,-7],BPM=[118,112,108,122,120,132];
const musicState=(i,t)=>{mI+=(clamp(i,0,1)-mI)*.02;mT=t;if(AC){if(!(window.speechSynthesis&&speechSynthesis.speaking))musBus.gain.setTargetAtTime(mode==='run'?.5+mI*.75:.6,AC.currentTime,.3);const c=mode==='pause'?420:mode==='run'?(t===2?700:2600+mI*mI*14000):1500;musLP.frequency.setTargetAtTime(c,AC.currentTime,t===1?.18:.35);musLP.Q.setTargetAtTime(.5,AC.currentTime,.2);}};
function chordPad(fs,len,v,at){for(const f of fs)for(const e of[-5,6]){const o=AC.createOscillator(),g=AC.createGain(),l=AC.createBiquadFilter(),n=AC.currentTime+at;o.type='sawtooth';o.frequency.value=f;o.detune.value=e;l.type='lowpass';l.frequency.setValueAtTime(380,n);l.frequency.linearRampToValueAtTime(700+mI*1500,n+len*.5);l.frequency.linearRampToValueAtTime(380,n+len);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+len*.25);g.gain.linearRampToValueAtTime(.0001,n+len*1.1);o.connect(l).connect(g).connect(musBus);o.start(n);o.stop(n+len*1.12);}}
function music(){if(!AC||!S.set.mus||!C)return;if(mN<AC.currentTime)mN=AC.currentTime+.05;const m=C.mi,run=mode==='run',av=run&&C.mode==='av',bpm=run?BPM[m]+(av?8:0):78,sx=60/bpm/4,sc=av?SCL[3]:SCL[m],pr_=av?PRG[3]:PRG[m],M=(o)=>({bus:musBus,wet:0,...o});
  while(mN<AC.currentTime+.28){const at=mN-AC.currentTime,b=mS%16,bar=mS/16|0,ch=pr_[bar%4],hz=n=>220*Math.pow(2,(n+ROOT[m])/12),I=run?mI:.12,T_=(f,t,ty,v,to,a=0)=>tone(f,t,ty,v,to||f,at+a,0,musBus,.004),fill=bar%4===3&&b>11;
    if(b===0){chordPad([hz(ch-12),hz(ch+sc[1]),hz(ch+sc[2]),hz(ch+sc[3])],sx*16,.013,at);T_(hz(ch-24),sx*7,'sine',.12);}
    if(run){if(b%4===0&&(I>.16||b%8===0)){T_(150,.2,'sine',.42,40);hiss(.02,2500,.12,at,M());}if(I>.6&&(b===7||b===14))T_(140,.14,'sine',.28,42);
      if(b%8===4){hiss(.15,1900,.17,at,M({q:.6}));T_(210,.08,'triangle',.12,140);}if(fill&&I>.3)hiss(.06,1500+b*200,.12,at,M());
      if(I>.22&&b%2===0)hiss(.035,9000,.045+(b%4===2?.03:0),at,M({type:'highpass'}));if(I>.68&&b%2)hiss(.02,10500,.03,at,M({type:'highpass'}));if(I>.45&&b%4===2)hiss(.16,8200,.045,at,M({type:'highpass'}));
      if(I>.2&&[0,3,6,8,11,14].includes(b))T_(hz(ch-24+(b===6||b===14?12:0)),sx*1.8,'sawtooth',.07);
      if(I>.38){const k=[0,2,1,3,2,4,3,2][(mS+bar)%8];T_(hz(ch+sc[k%5]+12),sx*2.4,'triangle',.045);if(I>.75)T_(hz(ch+sc[k%5]+24),sx*1.6,'square',.011,0,sx*.5);}
      if(I>.55&&[0,3,6,10,12].includes(b)){const k=[4,3,2,4,1][[0,3,6,10,12].indexOf(b)];T_(hz(ch+sc[(k+bar)%5]+12),sx*3,'sawtooth',.026);}
      if(av&&b%8<2)T_(52,.16,'sine',.35*I+.1,36);}
    else if([0,3,6,10,13].includes(b)&&(mS*7%5)>1)T_(hz(ch+sc[(mS*3)%5]+12),.9,'sine',.05);
    mS++;mN+=sx;}}

/* ---------- Announcer: the browser's own speech synthesis ---------- */
let vox=null,sayT=0;function pickVoice(){const v=speechSynthesis.getVoices();vox=v.find(q=>/en-GB/i.test(q.lang)&&/natural|google|online|daniel|sonia|ryan/i.test(q.name))||v.find(q=>/en-GB/i.test(q.lang))||v.find(q=>/^en/i.test(q.lang))||null;}
function say(t,now=0){if(!S.set.say||!window.speechSynthesis)return;const n=performance.now();if(!now&&(n<sayT||speechSynthesis.speaking))return;try{if(now)speechSynthesis.cancel();vox||pickVoice();const u=new SpeechSynthesisUtterance(t);if(vox)u.voice=vox;u.lang='en-GB';u.rate=1.13;u.pitch=1.02;u.volume=Math.min(1,S.set.vol*1.25);u.onstart=()=>musBus&&musBus.gain.setTargetAtTime(.45,AC.currentTime,.08);u.onend=u.onerror=()=>musBus&&musBus.gain.setTargetAtTime(.9,AC.currentTime,.4);speechSynthesis.speak(u);sayT=n+3800;}catch(e){}}
