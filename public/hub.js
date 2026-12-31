/* Going Downhill: the open-world resort. A real mountain with a village at the bottom.
   d runs from the summit (0) down to the village (about 760) and the mountain gates (880). */
const HUBT={n:'Downhill Village',d:'',slope:.3,w:40,curve:0,ai:20,len:1e9,top:'#2459ae',mid:'#8db9ec',hor:'#ffe2c6',fog:'#e6e3ee',sea:'#fbeee8',sun:[-.55,.42,-.42],sunC:'#ffe3bd',sunI:2.5,sky:'#cfdffc',gnd:'#97aee4',hemi:1.45,snow:'#fdfdff',rock:'#6d7590',tree:'#2a6248',trees:30,kind:'fir',fall:.3,balloons:1,cloud:.6,cov:.56,shaft:.55,bloom:.2,ex:.94,lamps:1,village:1,need:0};
const LAKE=[150,752,34],VY=-150;
const hubMask=(x,d)=>{const sl=ss(60,95,d)*ss(690,640,d),a=Math.max(ss(38,30,Math.abs(x-4*Math.sin(d/60))),ss(25,18,Math.abs(x-98)),ss(17,11,Math.abs(x+128-9*Math.sin(d/45))));return Math.max(Math.hypot(x-LAKE[0],d-LAKE[1])<41?1:0,sl*a,.42*ss(118,92,Math.abs(x))*ss(650,690,d)*ss(899,884,d));};
function Hhub(x,d){const t=clamp((d-90)/560,0,1),a=.18,F=t<a?t*t/(2*a*(1-a)):t>1-a?1-(1-t)*(1-t)/(2*a*(1-a)):(t-a/2)/(1-a),sl=ss(95,180,d)*ss(655,590,d),pm=sl>0?hubMask(x,d):1;
  let y=VY*F+.1*noise(x*.16,d*.16);if(sl>0)y+=sl*(2.6*noise(x*.016,d*.016)+1.5*Math.sin(d/20+x*.015)*pm+(1-pm)*(2.2+3.2*noise(x*.035,d*.035)+.9*noise(x*.11,d*.11))+(Math.abs(x+128)<22?.42*Math.sin(x*.8)*Math.sin(d*.7)*ss(300,330,d)*ss(470,440,d):0));
  if(d>655)y+=.35*noise(x*.03,d*.03)*ss(120,150,Math.abs(x));
  const e=Math.max(0,Math.abs(x)-188-10*noise(d*.012,x>0?3:9));if(e>0)y+=.42*Math.pow(e,1.18)+Math.min(1,e/20)*(3*noise(x*.04,d*.04)+noise(x*.12,d*.12));
  if(d<58)y+=.013*(58-d)*(58-d);if(d>901)y-=.05*(d-901)*(d-901);
  const r=Math.hypot(x-LAKE[0],d-LAKE[1]);if(r<48)y=lerp(y,VY-.45,ss(42,35,r));return y;}
function hubCourse(){C={m:HUBT,mi:0,mode:'hub',seed:7,len:1e9,s:.0,w:40,segs:new Map()};return C;}

/* Where things are. act runs when you press E (or tap) inside the ring */
const SPOTS=[
 {id:'ups',n:'Tune-up Shed',t:'Upgrades',x:-32,d:720,act:()=>mUps(),c:'#5fdc86'},
 {id:'kit',n:'Kit Shop',t:'Skis and gear',x:-32,d:774,act:()=>{wt='sk';mKit();},c:'#ffd24a'},
 {id:'war',n:'Wardrobe',t:'Skiers, jackets, trails',x:32,d:720,act:()=>{wt='ch';mWar();},c:'#ff8fb8'},
 {id:'club',n:'Clubhouse',t:'Challenges and settings',x:32,d:774,act:()=>mMore(),c:'#8fc4ff'},
 {id:'pals',n:'Meeting Point',t:'Play with friends',x:0,d:716,act:()=>mPals(),c:'#ffffff'},
 {id:'lift',n:'Chairlift',t:'Ride to the summit',x:-40,d:684,act:()=>rideLift(),c:'#ffd24a'},
 {id:'av',n:'Avalanche Hut',t:'Outrun it',x:-118,d:842,act:()=>mGate(-1),c:'#ff4d6a'},
 ...[0,1,2,3,4,5].map(i=>({id:'g'+i,gate:i,n:MTS[i].n,t:'Race or tricks',x:-80+i*32,d:878-Math.abs(i-2.5)*4,act:()=>mGate(i),c:['#4f9bff','#ffb24a','#b48cff','#4fe0b0','#ff9fc0','#ff6a3c'][i]}))];
const spotOf=id=>SPOTS.find(q=>q.id===id);
/* Ramps, rails and lucky medals on the free-ride mountain */
const HK=[[4,302,2.5,9,7],[-8,425,2.2,8,6],[6,543,3.1,11,8],[92,190,2.1,8,6],[104,250,2.9,10.5,6],[95,368,3.7,12.5,7],[90,490,2.6,9,5.4],[106,491,3.6,12,6],[-128,252,2,7.5,5]],
 HR=[[88,310,17,.85,0],[101,311,18,1.1,1],[96,431,19,.9,1],[108,430,16,.85,0],[-122,551,16,.85,0]],
 MUGS=[[0,40],[-200,300],[205,410],[150,752],[-172,700],[170,880],[-128,600],[60,455],[98,140],[-225,560],[-70,900],[-20,560]];
function planHub(s,i){const D=i*CH,r=rngOf(900+i*7),inI=d=>d>=D&&d<D+CH;
  for(const[x,d,h,len,w]of HK)if(inI(d))s.kick.push({x,d0:d,len,h,w});
  for(const[x,d,len,h,box]of HR)if(inI(d)){s.kick.push({x,d0:d,len:3.6,h:h*.92,w:2.6,mini:1});s.rails.push({x0:x,x1:x,d0:d+3.6,d1:d+3.6+len,h,box});}
  if(D>=120&&D<600)for(const[lx,a]of[[0,14],[98,7],[-128,5]])if(r()<.75){const p=r(0,6);for(let k=0;k<7;k++){const d=D+6+k*3.4;s.coins.push({x:lx+a*Math.sin(k*.45+p),d,lift:.9,got:0});}}
  MUGS.forEach(([x,d],k)=>{if(inI(d)&&!S.mug.includes(k))s.coins.push({x,d,lift:1.5,got:0,mug:k});});
  if(D>=180&&D<900)for(let k=0;k<3;k++){const vil=D>640,x=vil?r(-1,1)*150:r(-1,1)*34,d=D+r(6,54);if(vil&&(Math.abs(x)<70||Math.hypot(x-LAKE[0],d-LAKE[1])<42))continue;s.obs.push({k:'man',x,d,r:.75,h:1.9,s:r(.8,1.25),a:0,near:0});}}

/* ---------- Building it ---------- */
let hubKeep=null,hubNpc=null,hubTargets=[];
function stashHub(){if(chunks.size){hubKeep={ch:[...chunks],segs:C.segs,coins:coinsLive.splice(0),lamps:lampLive.splice(0)};for(const[,g]of chunks)scene.remove(g);chunks.clear();}}
function raiseHub(){if(hubKeep){C.segs=hubKeep.segs;for(const[i,g]of hubKeep.ch){chunks.set(i,g);scene.add(g);}coinsLive.push(...hubKeep.coins);lampLive.push(...hubKeep.lamps);for(const c of coinsLive)if(c.mug==null)c.got=0;for(const s of C.segs.values())if(s.men)s.men.forEach((o,k)=>{if(o.gone&&s.manMesh){o.gone=0;_m.compose(_p.set(o.x,H(o.x,o.d),-o.d),_q.identity(),_s.setScalar(o.s));s.manMesh.setMatrixAt(k,_m);s.manMesh.instanceMatrix.needsUpdate=true;}});return;}
  for(let i=0;i<16;i++)buildHubChunk(i);}
function hubTerrain(i,g){const st=FX.q?3:4.6,cols=[];for(let x=-291;x<=291.01;x+=st)cols.push(x);const nc=cols.length,R_=24,D=i*CH,e=CH/R_,h=[];for(let j=-1;j<=R_+1;j++)h.push(cols.map(x=>Hhub(x,D+j*e)));
  const N=nc*(R_+1),pos=new Float32Array(N*3),nor=new Float32Array(N*3),ap=new Float32Array(N*2),idx=[];for(let j=0;j<=R_;j++)for(let k=0;k<nc;k++){const q=j*nc+k,d=D+j*e;pos[q*3]=cols[k];pos[q*3+1]=h[j+1][k];pos[q*3+2]=-d;const a=h[j+1][Math.max(0,k-1)],b=h[j+1][Math.min(nc-1,k+1)];_v.set(a-b,2*st,(h[j+2][k]-h[j][k])*st/e).normalize();nor[q*3]=_v.x;nor[q*3+1]=_v.y;nor[q*3+2]=_v.z;ap[q*2]=cols[k];ap[q*2+1]=hubMask(cols[k],d);if(j<R_&&k<nc-1){const c=q+nc;idx.push(q,q+1,c,q+1,c+1,c);}}
  const t=new T.BufferGeometry();t.setAttribute('position',new T.BufferAttribute(pos,3));t.setAttribute('normal',new T.BufferAttribute(nor,3));t.setAttribute('aP',new T.BufferAttribute(ap,2));t.setIndex(idx);const m=new T.Mesh(t,matSnow);m.receiveShadow=true;g.add(m);}
function sign(g,x,y,z,w,h,ry,text,bg,fg='#fff'){const o=banner(g,x,y,z,w,h,text,bg,fg,1);o.rotation.y=ry;return o;}
/* a shop faces the plaza: ry turns its front (+z) towards the middle */
function shop(B,L,g,x,d,ry,sc,name,col,kind){const y=Hhub(x,d)-.1,z=-d,c=Math.cos(ry),s=Math.sin(ry),P=(a,b,e)=>[x+a*c+e*s,y+b,z-a*s+e*c],bx=(G_,a,b,e,w,h,dd,cl,rx=0,rz=0)=>{const p=P(a,b,e);G_.add(BASE.box,p[0],p[1],p[2],w,h,dd,cl,rx,ry,rz);},W=5.4*sc,D=5*sc,HH=2.7*sc;
  chalet(B,L,x,y,z,sc,ry,name.length);
  // shop front: door, big lit windows, striped awning, deck and stock outside
  bx(B,0,1.5,D/2+.1,2,3,.16,'#3a2416');bx(L,0,1.75,D/2+.2,1.4,1.9,.05,'#ffd9a0');for(const e of[-1,1]){bx(B,e*W*.31,1.65,D/2+.12,3,2.2,.12,'#3a2416');bx(L,e*W*.31,1.65,D/2+.19,2.7,1.9,.05,'#ffe0ac');bx(B,e*W*.31,1.65,D/2+.24,.08,1.9,.05,'#3a2416');}
  for(let k=0;k<12;k++)bx(B,-W/2+W*(k+.5)/12,3.15,D/2+.85,W/12,.08,1.7,k%2?'#ffffff':col,.32);bx(B,0,.12,D/2+1.6,W+1,.3,3.2,'#8a5f3e');for(const e of[-1,1])bx(B,e*(W/2+.2),1.6,D/2+1.5,.16,3.2,.16,'#5a3b28');
  const p=P(0,4.55,D/2+.3);bx(B,0,4.55,D/2+.18,W*.86,1.5,.16,'#0b1f4d');sign(g,p[0],p[1],p[2],W*.82,1.25,ry,name.toUpperCase(),'#0b1f4d');
  if(kind==='ups'){for(let k=0;k<5;k++)bx(B,-W/2+.7+k*.32,1.15,D/2+2.2,.12,1.9,.04,['#ff5a3c','#2a66e0','#5fdc86','#ffd24a','#fff'][k],-.18);bx(B,W/2-1.2,.75,D/2+2,1.7,.12,.8,'#8a5f3e');for(const e of[-1,1])bx(B,W/2-1.2+e*.7,.45,D/2+2,.1,.7,.6,'#5a3b28');const q=P(W/2-1.2,1,D/2+2);B.add(BASE.tor,q[0],q[1],q[2],.22,.22,.3,'#9aa6ba');}
  if(kind==='kit'){for(let k=0;k<6;k++)bx(B,(k<3?-W/2+.6+k*.4:W/2-1.4+(k-3)*.4),1.2,D/2+2.3,.13,2.1,.04,SKIS[k][1],-.14);for(let k=0;k<4;k++)bx(B,-W/2+3.2+k*.02,.5+k*.34,D/2+2.2,.9-.12*k,.32,.7,['#1f57e0','#e8354f','#ffd24a','#5fdc86'][k]);}
  if(kind==='war')for(const e of[-1,1]){const q=P(e*(W/2-1),0,D/2+2);B.cyl(q[0],q[1]+.9,q[2],.04,1.5,'#d9dee8').cap(q[0],q[1]+1.35,q[2],.22,.4,e<0?'#ff4f9a':'#12a6ae').sph(q[0],q[1]+1.95,q[2],.17,'#e9eef7').sph(q[0],q[1]+2.05,q[2],.18,e<0?'#ffd24a':'#1b3f9c',1,.75,1);}
  if(kind==='club'){for(const e of[-1,1]){const q=P(e*(W/2-1.3),0,D/2+2.2);B.cyl(q[0],q[1]+.75,q[2],.6,.08,'#8a5f3e').cyl(q[0],q[1]+.45,q[2],.07,.7,'#5a3b28');L.cyl(q[0]+.1,q[1]+.9,q[2],.08,.2,'#ffd08a');}}
  const b=P(0,0,0),bs=C.segs.get(clamp(Math.floor(d/CH),0,15)).side;for(const e of[-W*.27,W*.27]){const q=P(e,0,0);bs.push({k:'house',x:q[0],d:-q[2],r:D*.56,h:HH+2,near:0});}}
function buildHubChunk(i){const s=seg(i),g=new T.Group(),m=C.m,D=i*CH,B=new Geo(),L=new Geo(),r=rngOf(1300+i),inst={treeA:[],treeB:[],treeC:[],rock:[],man:[]};s.g=g;s.side=s.side||[];hubTerrain(i,g);
  const put=(k,x,d,sc,a,yy=0,sy=1)=>inst[k].push([x,Hhub(x,d)+yy,-d,sc,a,sy]),vil=D>=640,n=vil?34:FX.q?66:38;
  for(let k=0;k<n;k++){const d=D+r()*CH,x=r(-1,1)*(vil?250:235);if(hubMask(x,d)>.02||Math.abs(x+48)<9||(noise(x*.02,d*.02)<-.25&&r()<.8))continue;if(vil&&(Math.abs(x)<100||Math.hypot(x-LAKE[0],d-LAKE[1])<44||d>895))continue;const sc=r(.8,1.55);put(['treeA','treeB','treeC'][r()*3|0],x,d,sc,r(0,6.28),-.25,r(.9,1.2));s.side.push({k:'tree',x,d,r:.42*sc,h:7*sc,near:0});}
  for(let k=0;k<5;k++){const d=D+r()*CH,x=r(-1,1)*240;if(hubMask(x,d)>.02||Math.abs(x+48)<6||(vil&&Math.abs(x)<150))continue;const sc=r(1,3);put('rock',x,d,sc,r(0,6.28),sc*.15);s.side.push({k:'rock',x,d,r:sc*.85,h:sc,near:0});}
  s.men=s.obs.filter(o=>o.k==='man');for(const o of s.men)put('man',o.x,o.d,o.s,0);
  plant(inst,g,s,m);meshKicks(s,B,L,i);meshRails(s,B,i);
  // chairlift line
  if(i>0&&i<12){const x=-48,d=D+30,y=Hhub(x,d),e=d+CH,hh=9.5,yb=Hhub(x,e);if(i<11)s.lift={a:[x,y+hh,-d],b:[x,yb+hh,-e]};B.cyl(x,y+hh/2,-d,.24,hh+1,'#7f8ca4',.75).box(x,y+hh+.2,-d,3.6,.22,.3,'#5b6880').cyl(x,y+.6,-d,.42,1.5,'#ffd24a').box(x,y+hh+.45,-d,3.7,.18,.45,m.snow);s.side.push({k:'pylon',x,d,r:.5,h:10,near:0});
    if(i<11)for(const o of[-1.6,1.6])for(let k=0;k<8;k++){const Q=t=>[x+o,lerp(y,yb,t)+hh-3.2*Math.sin(Math.PI*t),-lerp(d,e,t)],p=Q(k/8),q=Q((k+1)/8);B.quad([p[0],p[1]+.03,p[2]],[p[0],p[1]-.03,p[2]],[q[0],q[1]-.03,q[2]],[q[0],q[1]+.03,q[2]],'#3a4358').quad([q[0],q[1]+.03,q[2]],[q[0],q[1]-.03,q[2]],[p[0],p[1]-.03,p[2]],[p[0],p[1]+.03,p[2]],'#3a4358');}
    if(i===1||i===11){B.box(x,y+hh+1.4,-d,6,2.4,8,'#1b3f9c').box(x,y+hh+2.8,-d,6.6,.5,8.6,m.snow);for(const a of[-2.6,2.6])for(const b of[-3.4,3.4])B.cyl(x+a,y+hh/2,-d+b,.16,hh+1,'#e8edf6');sign(g,x,y+hh+1.4,-d-4.06,5.4,1.4,Math.PI,'CHAIRLIFT','#1b3f9c');sign(g,x,y+hh+1.4,-d+4.06,5.4,1.4,0,i===1?'SUMMIT':'CHAIRLIFT','#1b3f9c');}}
  // lane markers, lamps down the main piste
  if(D>=60&&D<660)for(let k=0;k<3;k++){const d=D+10+k*20;for(const[a,w,c]of[[0,37,'#1f57e0'],[98,24,'#ee2f4a'],[-128,17,'#15181f']])for(const e of[-1,1]){const x=a+e*w,y=Hhub(x,d);B.cyl(x,y+.7,-d,.05,1.7,c).sph(x,y+1.55,-d,.1,'#ffb43c');}
    if(k===1)for(const e of[-1,1]){const x=e*40,y=Hhub(x,d);B.cyl(x,y+1.9,-d,.07,4,'#3b3f5c');L.sph(x,y+3.9,-d,.24,'#ffd58a');lampLive.push({i,x,y:y+3.9,z:-d});}}
  if(i===1){const y=Hhub(0,96);for(const[x,t,c]of[[0,'VILLAGE RUN','#1f57e0'],[98,'SNOW PARK','#d8324a'],[-128,'FOREST TRAIL','#1b1e27']]){const yy=Hhub(x,104);for(const e of[-4,4])B.cyl(x+e,yy+2.2,-104,.12,5,'#5a3b28');sign(g,x,yy+4.3,-104,8.6,1.3,0,t,c);}}
  if(i===11)village(B,L,g,s);
  if(B.p.length)g.add(B.mesh());if(L.p.length)g.add(L.mesh(matGlow,0));for(const c of s.coins){c.i=i;c.y=Hhub(c.x,c.d)+c.lift;coinsLive.push(c);}scene.add(g);chunks.set(i,g);}
function village(B,L,g,s){for(let k=12;k<16;k++)seg(k).side=seg(k).side||[];
  shop(B,L,g,-49,720,Math.PI/2,2.1,'Tune-up Shed','#2fae5f','ups');shop(B,L,g,-49,774,Math.PI/2,2.1,'Kit Shop','#e0a010','kit');shop(B,L,g,49,720,-Math.PI/2,2.1,'Wardrobe','#e0447e','war');shop(B,L,g,49,774,-Math.PI/2,2.25,'Clubhouse','#2a66e0','club');shop(B,L,g,-132,842,Math.PI/2,1.3,'Avalanche Hut','#d8324a','av');
  const side=(x,d,rr,h,k='house')=>{const q=C.segs.get(Math.floor(d/CH));q.keep=q.keep||[];(q.side=q.side||[]).push({k,x,d,r:rr,h,near:0});};
  // homes around the edge
  const r=rngOf(55);for(const[x,d]of[[-78,700],[-82,748],[-86,800],[-74,826],[78,698],[84,748],[78,806],[92,838],[-150,800],[150,845]]){const sc=r(1.05,1.4);chalet(B,L,x,Hhub(x,d)-.2,-d,sc,(x<0?1:-1)*r(1,1.6),d);side(x,d,3.7*sc,7);}
  // the big tree, wrapped in lights
  const ty=Hhub(0,762);B.cyl(0,ty+.5,-762,2.6,1,'#8b909e',.94);const tr=new T.Mesh(PROT.treeA,matTree);tr.position.set(0,ty+.6,-762);tr.scale.setScalar(2.1);tr.castShadow=true;g.add(tr);for(let k=0;k<70;k++){const t=k/70,a=k*.62,R=lerp(4.1,.5,t);L.sph(Math.cos(a)*R,ty+3.2+t*13.2,-762+Math.sin(a)*R,.15,['#ffd58a','#ff7a8a','#8fd0ff','#8ff0a8'][k%4]);}L.add(BASE.ico,0,ty+18.2,-762,.55,.55,.55,'#ffe27a');lampLive.push({i:11,x:0,y:ty+18.2,z:-762});side(0,762,2.7,16,'tree');
  // strings of bulbs across the plaza
  for(const[a,b]of[[[-31,741],[0,746]],[[31,741],[0,746]],[[-31,795],[0,778]],[[31,795],[0,778]]]){const n=16;for(const p of[a])B.cyl(p[0],Hhub(p[0],p[1])+3,-p[1],.12,6.4,'#3b3f5c');for(let k=0;k<=n;k++){const t=k/n,x=lerp(a[0],b[0],t),d=lerp(a[1],b[1],t),y=VY+lerp(6,8.6,t)-2.2*Math.sin(Math.PI*t);L.sph(x,y,-d,.12,'#ffd58a');if(k%4===2)lampLive.push({i:11,x,y,z:-d});}}
  for(const[x,d]of[[-21,700],[21,700],[-21,752],[21,752],[-21,806],[21,806],[-46,846],[46,846],[0,836]]){const y=Hhub(x,d);B.cyl(x,y+1.9,-d,.09,4,'#2b3148').box(x,y+3.95,-d,.5,.7,.5,'#2b3148').box(x,y+4.4,-d,.7,.2,.7,C.m.snow);L.box(x,y+3.95,-d,.4,.5,.54,'#ffd58a').box(x,y+3.95,-d,.54,.5,.4,'#ffd58a');lampLive.push({i:11,x,y:y+3.9,z:-d});side(x,d,.25,4,'pylon');}
  // campfire with benches
  {const x=22,d=768,y=Hhub(x,d);for(let k=0;k<9;k++){const a=k*.7;B.add(BASE.ico1,x+Math.cos(a)*1.2,y+.15,-d+Math.sin(a)*1.2,.34,.28,.34,'#6d7590',a);}for(let k=0;k<5;k++)B.cyl(x,y+.4,-d,.09,1.5,'#5a3b28',1,1.1,k*1.26);for(let k=0;k<4;k++){const a=k*1.57+.5;B.cyl(x+Math.cos(a)*3.4,y+.35,-d+Math.sin(a)*3.4,.3,2.2,'#7a5236',1,Math.PI/2*Math.abs(Math.cos(a+1.57))>.8?Math.PI/2:0,Math.PI/2);}lampLive.push({i:11,x,y:y+.9,z:-d});side(x,d,1.3,1.4,'rock');}
  // meeting point sign
  {const x=0,d=709,y=Hhub(x,d);for(const e of[-2.6,2.6])B.cyl(x+e,y+1.8,-d,.12,3.8,'#5a3b28');B.box(x,y+3.9,-d,6.2,.16,.9,C.m.snow);sign(g,x,y+3,-d+.05,5.6,1.4,0,'MEETING POINT','#1f7a45');sign(g,x,y+3,-d-.05,5.6,1.4,Math.PI,'MEETING POINT','#1f7a45');}
  // frozen lake
  const ice=new T.Mesh(new T.CircleGeometry(37,64).rotateX(-Math.PI/2),new T.MeshPhysicalMaterial({color:'#a9d3f2',roughness:.12,metalness:.05,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.5}));ice.position.set(LAKE[0],VY-.45+.1,-LAKE[1]);ice.receiveShadow=true;g.add(ice);
  // snowball range
  for(let k=0;k<5;k++){const x=-168,d=752+k*9,y=Hhub(x,d);B.cyl(x-.1,y+1,-d,.09,2.6,'#5a3b28');const t=new T.Group();for(const[q,c]of[[.95,'#e5344c'],[.68,'#ffffff'],[.4,'#e5344c'],[.16,'#ffd24a']]){const o=new T.Mesh(cylB(24),new T.MeshStandardMaterial({color:c,roughness:.6}));o.scale.set(q,.1+(.95-q)*.08,q);o.rotation.z=Math.PI/2;t.add(o);}t.position.set(x,y+2.3,-d);g.add(t);hubTargets.push({x,y:y+2.3,d,o:t,down:0});}
  sign(g,-146,Hhub(-146,786)+3.4,-786,7,1.3,.9,'SNOWBALL RANGE','#1b3f9c');B.cyl(-146,Hhub(-146,786)+1.4,-786,.12,3.4,'#5a3b28');
  // six gates out to the mountains
  for(const q of SPOTS.filter(q=>q.gate!=null)){const M=MTS[q.gate],d=q.d+6,y=Hhub(q.x,d),w=5.6;for(const e of[-1,1]){B.box(q.x+e*w,y+3.6,-d,1.3,7.6,1.3,M.rock).box(q.x+e*w,y+7.6,-d,1.7,.5,1.7,M.snow);for(let k=0;k<3;k++)L.box(q.x+e*w,y+1.6+k*2,-d,1.36,.28,1.36,q.c);side(q.x+e*w,d,.9,8,'pylon');}B.box(q.x,y+7.1,-d,w*2+1.6,1.9,.9,'#0b1f4d').box(q.x,y+8.2,-d,w*2+2.2,.4,1.5,M.snow);sign(g,q.x,y+7.1,-d+.5,w*2+.6,1.5,0,M.n.toUpperCase(),'#0b1f4d',q.c);sign(g,q.x,y+7.1,-d-.5,w*2+.6,1.5,Math.PI,'VILLAGE','#0b1f4d');}
  for(let x=-150;x<=150;x+=5){if(SPOTS.some(q=>q.gate!=null&&Math.abs(q.x-x)<6))continue;const d=899,y=Hhub(x,d);B.cyl(x,y+.6,-d,.1,1.5,'#5a3b28').box(x+2.5,y+.95,-d,5,.12,.1,'#7a5236').box(x+2.5,y+.5,-d,5,.12,.1,'#7a5236');}
  // glowing ring at every door
  const ringG=new T.TorusGeometry(1,.035,8,48).rotateX(-Math.PI/2);for(const q of SPOTS){const y=Hhub(q.x,q.d)+.14,o=new T.Mesh(ringG,new T.MeshBasicMaterial({color:new T.Color(q.c).multiplyScalar(2.4),transparent:true,opacity:.85}));o.scale.setScalar(q.gate!=null?3.6:2.6);o.position.set(q.x,y,-q.d);g.add(o);q.ring=o;}
  // villagers
  const N=34,rr=rngOf(12),ps=[];for(let k=0;k<N;k++){let x,d,a;if(k<7){a=k*.9;x=22+Math.cos(a)*4.6;d=768-Math.sin(a)*4.6;a=Math.atan2(22-x,768-d);}else{do{x=rr(-25,25);d=rr(698,840);}while(Math.hypot(x,d-762)<7||SPOTS.some(q=>Math.hypot(q.x-x,q.d-d)<5));a=rr(0,6.28);}ps.push({x,d,a,x0:x,d0:d,w:k>=7&&k%2?rr(.5,1.1):0,p:rr(0,9),act:k<7?['chat','pocket','chat','phone','idle','wave','chat'][k]:pickOf(['idle','phone','pocket','chat'],rr())});}hubNpc={ps,folk:new Folk(ps,5)};}

/* ---------- Living in it ---------- */
let near=null,hubMsgT=0,liftHint=0;const adiff=(a,b)=>{a=(a-b)%TAU;return a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a;};
const gear=i=>S.on.gr!==0&&S.own.gr.includes(i);
function freshRun(){return{t:0,cd:0,score:0,combo:[],cp:0,ct:0,coins:0,cash:0,st:{},seen:{},done:0,fin:0,place:1,av:-1e6,avv:0,tips:0,gate:0};}
let hubAt=null;
/* arrive in the village: at the door of the place you last used, or in the plaza */
function goHub(at,then){loopsOff();for(const a of ais)a.r.dispose();ais=[];avMesh.visible=false;$('vig').style.opacity=0;setCourse(0,'hub');dress();P=newP();const q=at?spotOf(at):null;P.x=q?q.x:0;P.d=q?q.d-(q.gate!=null?9:q.x?0:-6):688;if(q&&q.gate==null&&q.x)P.x+=Math.sign(-q.x)*6;P.h=q?(q.gate!=null?0:Math.sign(-q.x||1)*1.2):0;P.y=G(P.x,P.d);P.vd=0;R=freshRun();cy=P.h;camP.set(P.x-Math.sin(cy)*6,P.y+3,-P.d+Math.cos(cy)*6);camL.set(P.x,P.y+1,-P.d);me.root.visible=true;document.body.classList.add('hub');$('prog').hidden=$('pos').hidden=$('av').hidden=true;$('combo').classList.remove('on');$('feed').innerHTML='';hudFor();mode='run';closeModal();if(then)then();}
const hudFor=()=>{const h=isHub();document.body.classList.toggle('hub',h);$('time').hidden=$('cash').hidden=h;$('hud').hidden=false;$('purse').hidden=!h;$('hubbar').hidden=!h;purse();};
/* one haul rope: every chair on it moves together, so nothing can catch anything up */
const LD0=690,LD1=90,SLOTS=17,GAP=(LD0-LD1)/SLOTS;let liftS=0;
function cableY(d){const k=clamp(Math.floor((d-30)/CH),1,10),a=k*CH+30,t=clamp((d-a)/CH,0,1);return lerp(Hhub(-48,a),Hhub(-48,a+CH),t)+9.5-3.2*Math.sin(Math.PI*t);}
function hubChairs(t){let n=0,m=0;const at=(mesh,i,x,y,z,ry,s=1)=>{_m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(Math.sin(t*1.1+i)*.03,ry,Math.sin(t*1.3+i*2)*.04)),_s.setScalar(s));mesh.setMatrixAt(mesh===chairMesh?n++:m++,_m);};const taken=[];if(P.ride){taken.push(P.d);at(emptyChair,0,-46.4,P.y+3.2,-P.d-.02,Math.PI);}for(const q of net.peers.values())if(q.ps==='sit'&&q.loc==='hub'&&q.b){const d=q.d||q.b[2];taken.push(d);at(emptyChair,1,-46.4,(q.y||q.b[1])+3.2,-d,Math.PI);}
  for(let k=0;k<SLOTS;k++){const u=((liftS+k*GAP)%(LD0-LD1)+LD0-LD1)%(LD0-LD1),up=LD0-u,dn=LD1+u;if(!taken.some(d=>Math.abs(d-up)<GAP*.6))at(k%3?emptyChair:chairMesh,k,-46.4,cableY(up),-up,Math.PI);at(k%4?emptyChair:chairMesh,k+5,-49.6,cableY(dn),-dn,0);}
  chairMesh.count=n;emptyChair.count=m;chairMesh.instanceMatrix.needsUpdate=emptyChair.instanceMatrix.needsUpdate=true;}
function rideLift(){liftS=Math.ceil(liftS/GAP)*GAP;P.ride={t:0,up:1};mode='run';closeModal();P.crash=0;P.vx=P.vd=0;sfx.gate();liftHint=6;}
function stepRide(dt){const p=P,q=p.ride;q.v=Math.min(24,(q.v||0)+14*dt);q.t+=dt*q.v/(LD0-LD1);liftS+=dt*q.v;const d=lerp(LD0,LD1,Math.min(1,q.t)),y=cableY(d);p.d=d;p.x=-46.4;p.y=y-3.2;p.h=Math.PI;p.vx=0;p.vd=-6;p.vy=0;
  if(q.t>=1||(IN.jump&&q.t>.03)){p.ride=null;p.load=0;p.vd=q.t>=1?-3:2;p.vx=3;launch(.5);p.y+=.2;if(q.t>=1){p.x=-40;p.d=88;p.y=G(p.x,p.d)+.4;p.h=1.1;big('Summit','#fff');}}}
/* free skiing: any direction, skate on the flat, gravity does the rest */
function stepHub(dt){const p=P;if(!p.ride)liftS+=2.6*dt;p.inv=Math.max(0,p.inv-dt);const ctl=p.crash<=0&&!R.done;let ix=ctl?IN.x:0,iy=ctl?IN.y:0;if(p.ride){stepRide(dt);return;}
  if(p.crash>0){p.crash-=dt;const f=Math.exp(-(p.air?.25:2.2)*dt);p.vx*=f;p.vd*=f;if(p.crash<=0){if(p.air)p.crash=.05;else{p.inv=1.4;p.y=G(p.x,p.d);p.vy=0;p.sw=0;p.flip=p.spin=0;p.lean=0;p.vx=p.vd=0;}}}
  if(ctl&&IN.boost&&p.stoke>.02){if(!p.boost)sfx.boost();p.boost=1;p.stoke=Math.max(0,p.stoke-(.34-.036*U('tank'))*dt);}else p.boost=0;p.stoke=Math.min(1,p.stoke+.02*dt);
  if(p.rail){railStep(dt,ix,ctl);return;}
  if(!p.air){let[gx,gd]=grad(p.x,p.d);const sp=Math.hypot(p.vx,p.vd),ice=Math.hypot(p.x-LAKE[0],p.d-LAKE[1])<37;
    let vf=p.vx*Math.sin(p.h)+p.vd*Math.cos(p.h);if(p.crash<=0)p.h+=ix*(2.7+.2*UB('edge'))*(1-.45*ss(16,44,sp))*(vf<-.3?-.7:1)*dt;const fx=Math.sin(p.h),fd=Math.cos(p.h),q=GR/(1+gx*gx+gd*gd);vf=p.vx*fx+p.vd*fd;let vl=p.vx*fd-p.vd*fx;
    const al=-(gx*fx+gd*fd)*q,la=-(gx*fd-gd*fx)*q;vf+=al*dt;vl+=la*ss(2,9,sp)*dt;p.tuck=iy>.3&&vf>9.5?1:0;p.brake=iy<-.3&&vf>.6?1:0;p.skate=iy>.3&&vf<9.5&&al>-3.5;
    if(p.skate){const g=me.leg1(1),g2=me.leg1(-1),push=Math.max(g.down*g.u*g.u,g2.down*g2.u*g2.u);vf+=(10.5-vf*.75)*(.55+1.15*push)*dt;}if(iy<-.3&&vf<=.6)vf=Math.max(-2.6,vf-7*dt);if(p.brake)vf-=13*dt;const vm=vmax()*(p.tuck?1.13:1)*(p.boost?1.38:1);vf-=GR*.27/(vm*vm)*vf*Math.abs(vf)*dt;vf-=Math.sign(vf)*Math.min(Math.abs(vf),(ice?.12:.75)*dt);if(p.boost)vf+=Math.max(0,1-vf/(vm*1.04))*30*dt;if(!iy&&!p.boost&&Math.abs(vf)<1.3&&Math.abs(al)<4.5)vf*=Math.exp(-7*dt);
    const l2=vl*Math.exp(-(ice?.9:4.4+.8*UB('edge'))*dt);vf+=Math.abs(vl-l2)*.4*Math.sign(vf||1);p.slip=l2;vl=l2;p.vx=vf*fx+vl*fd;p.vd=vf*fd-vl*fx;const vy=gx*p.vx+gd*p.vd,py=p.y;p.x+=p.vx*dt;p.d+=p.vd*dt;edgeOfWorld(p);const gy=G(p.x,p.d);
    if(ctl&&IN.jump){p.load=Math.min(1,p.load+dt*1.9);p.sq=.35+.5*p.load;}else if(p.load>0){const l=p.load;p.load=0;p.y=gy;launch(Math.max(vy,-2)+3.2+l*1.9+UB('pop')*.42,1);return;}
    const yb=py+vy*dt;if(yb-gy>.11&&p.crash<=0&&sp>4){p.y=py;const l=p.load;launch(vy+UB('pop')*.3,vy>1);p.vy+=l*2.2;p.load=0;return;}
    if(gy-yb>.7){p.vx*=.6;p.vd*=.6;}p.y=gy;p.vy=vy;p.spray=Math.abs(p.slip)*(ice?.2:1)+(p.brake?sp*.35:0)+Math.abs(ix)*sp*.1+(hubMask(p.x,p.d)<.3?3+sp*.2:0)+(p.boost?5:0);if(ice)p.spray*=.3;}
  else{p.at+=dt;p.pt=null;if(p.crash<=0){if(!ctl||p.at<.05)ix=iy=0;airCtl(dt,ctl,ix,iy);if(p.boost){p.vx+=Math.sin(p.h)*5*dt;p.vd+=Math.cos(p.h)*5*dt;}}p.vy-=GR*dt;p.x+=p.vx*dt;p.d+=p.vd*dt;p.y+=p.vy*dt;edgeOfWorld(p);const gy=G(p.x,p.d);if(p.y<=gy){const[gx,gd]=grad(p.x,p.d),h=Math.hypot(p.vx,p.vd)>2?Math.atan2(p.vx,p.vd):p.h;land(gy,gx*p.vx+gd*p.vd);p.h=h;}}
  if(p.vd>3)railCatch();}
function edgeOfWorld(p){if(Math.abs(p.x)>262){p.x=Math.sign(p.x)*262;p.vx*=-.3;}if(p.d<14){p.d=14;p.vd=Math.max(0,p.vd);}if(p.d>897){p.d=897;p.vd=Math.min(0,p.vd);}}
function hubTouch(dt){const p=P;if(p.ride)return;const mr=1.5+U('mag')*1.1,sp=Math.hypot(p.vx,p.vd);for(const c of coinsLive){if(c.got||Math.abs(c.d-p.d)>9)continue;if(Math.hypot(c.x-p.x,(c.y-p.y-1)*.8,c.d-p.d)<mr+(c.mug!=null?.7:0)){c.got=1;if(c.mug!=null){if(!S.mug.includes(c.mug))S.mug.push(c.mug);S.st.mug=S.mug.length;S.cash+=100;big('Lucky medal '+S.mug.length+' of '+MUGS.length,'#ffd24a');sfx.win();cheerA=0;save();}else{R.coins++;R.cash+=2;sfx.coin();}for(let i=0;i<7;i++)puff(c.x,c.y,-c.d,rnd(-2,2)+p.vx*.7,rnd(0,3),rnd(-2,2)-p.vd*.7,.12,.45,'#ffd24a',4,0,1);}}
  if(p.crash>0)return;const i=Math.floor(p.d/CH);for(const k of[i-1,i,i+1]){const s=C.segs.get(k);if(!s||!s.side)continue;
    for(const o of s.obs)if(o.k==='man'&&!o.gone&&Math.hypot(o.x-p.x,o.d-p.d)<1.35&&p.y<H(o.x,o.d)+o.h&&sp>4)popMan(o,s,1);
    for(const o of s.side){const dx=p.x-o.x,dd=p.d-o.d,m=o.r+.4;if(Math.abs(dx)>m||Math.abs(dd)>m)continue;const q=Math.hypot(dx,dd)||.01;if(q<m&&p.y<H(o.x,o.d)+o.h){if(sp>12&&(-(p.vx*dx+p.vd*dd)/q/sp)>.55&&p.inv<=0){hit(o);if(p.crash>0){p.vx*=-.25;p.vd*=-.25;}}const n=(m-q)/q;p.x+=dx*n;p.d+=dd*n;const v=(p.vx*dx+p.vd*dd)/q;if(v<0){p.vx-=v*dx/q*1.1;p.vd-=v*dd/q*1.1;}}}}}
function popMan(o,s,mine){o.gone=1;const i=s.men.indexOf(o);if(s.manMesh&&i>=0){s.manMesh.setMatrixAt(i,zeroM);s.manMesh.instanceMatrix.needsUpdate=true;}sfx.smash();if(mine){bump('man');shake=.35;R.cash+=8;}emit(o.x,H(o.x,o.d)+.9,-o.d,.8,P.vx*.5,3,-P.vd*.5,5,1300,.16,1.3);for(let j=0;j<10;j++)puff(o.x+rnd(-.4,.4),H(o.x,o.d)+rnd(.2,1.8),-o.d,rnd(-4,4),rnd(1,6),rnd(-4,4),rnd(.2,.5),rnd(.5,1.1),'#fbfdff');}
function hubTick(dt){const p=P;R.t+=dt;if(R.cash>=1&&!R.combo.length){const v=Math.floor(R.cash);S.cash+=v;R.cash-=v;purse();save();}
  strides(dt);
  let b=null,bd=1e9;for(const q of SPOTS){const d=Math.hypot(q.x-p.x,q.d-p.d),r=q.gate!=null?4.4:3.6;if(q.ring){q.ring.material.opacity=.55+.35*Math.sin(time*3+q.x);q.ring.position.y=Hhub(q.x,q.d)+.14+(d<r?.12:0);}if(d<r&&d<bd){b=q;bd=d;}}near=p.ride||p.crash>0?null:b;
  const u=$('use');u.hidden=!near;if(near)put('usen',near.n+' · '+near.t,u.lastElementChild);
  if(hubNpc){for(const q of hubNpc.ps){const ox=q.x,od=q.d;if(q.w){const a=time*q.w*.25+q.p;q.x=q.x0+Math.sin(a)*5;q.d=q.d0+Math.cos(a*.8)*4;q.a=Math.atan2(Math.cos(a)*5,-Math.sin(a*.8)*3.2);}const away=Math.hypot(q.x-p.x,q.d-p.d);if(away<1.1&&away>0){q.x+=(q.x-p.x)/away*(1.1-away);q.d+=(q.d-p.d)/away*(1.1-away);}q.y=Hhub(q.x,q.d);q.go=q.w?Math.hypot(q.x-ox,q.d-od):0;}hubNpc.folk.tick(time,p);}
  for(const q of hubTargets){if(q.down>0){q.down-=dt;q.o.rotation.x+=dt*9*Math.min(1,q.down/14);if(q.down<=0)q.o.rotation.x=0;}}
  if(Math.hypot(p.x-22,p.d-768)<60){const y=Hhub(22,768);if(Math.random()<.7)puff(22+rnd(-.35,.35),y+.5,-768+rnd(-.35,.35),rnd(-.2,.2),rnd(1.2,2.6),rnd(-.2,.2),rnd(.25,.55),rnd(.3,.7),pick(['#ff7a1c','#ffc04a','#ff4a14']),-1,-.4,.95);}
  let t='';const tc=document.body.classList.contains('touch');if(p.ride)t=tc?'Tap Jump to hop off early':'Press Space to hop off early';else if(S.set.help&&!S.st.tour){if(R.t<9)t=tc?'Push the stick up to skate, and left or right to turn':'Hold W to skate, A and D to turn';else if(R.t<18)t='Glide onto a glowing ring to go inside';else if(R.t<27)t=tc?'Tap Map to see everything, or ride the chairlift and ski back':'Press N for the map, or ride the chairlift and ski back';else S.st.tour=1;}put('tip',t);$('tip').hidden=!t||!!near;}
function openSpot(q){near=null;$('use').hidden=true;audio();sfx.click();if(q.id==='lift'){q.act();return;}P.vx=P.vd=0;P.load=0;mode='menu';loopsOff();$('hud').hidden=true;K_.clear();q.act();}
const useNear=()=>{if(mode==='run'&&isHub()&&near)openSpot(near);};

/* each push: a crunch, a pole plant and a kick of snow, in time with the legs */
function strides(dt){const p=P,on=p.skate&&!p.air&&p.crash<=0&&!p.ride;me.skT=on?1:0;me.sitT=p.ride?1:0;if(me.skA<.02&&!on){me.ph=.95;return;}const sp=Math.hypot(p.vx,p.vd),a=me.ph;me.ph+=dt*(.62+.034*sp);if(!on)return;for(const e of[1,-1]){const o=e>0?0:.5,c0=((a+o)%1+1)%1,c1=((me.ph+o)%1+1)%1,x=(k)=>c0<k&&c1>=k;if(x(.2)){sfx.skate(e,sp);const s=Math.cos(p.h)*e,z=Math.sin(p.h)*e;emit(p.x+s*.35,p.y+.05,-p.d+z*.35,.15,p.vx*.35+s*1.6,.9,-p.vd*.35+z*1.6,.8,170,.03,.55);emit(p.x+s*.35,p.y+.05,-p.d+z*.35,.15,p.vx*.35+s,.5,-p.vd*.35+z,.5,30,.2,.5);}if(x(.08))sfx.plant(e);}}

/* ---------- Map ---------- */
let mapPic=null;const MW=300,MH=520,mx=x=>(x+270)/540*MW,my=d=>d/930*MH;
function drawMap(c,big_){const x=c.getContext('2d');if(!mapPic){mapPic=mkCanvas(MW,MH,q=>{const I=q.createImageData(MW,MH);for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const X=i/MW*540-270,d=j/MH*930,h=Hhub(X,d),m=hubMask(X,d),l=clamp(.74+(Hhub(X-3,d)-Hhub(X+3,d))*-.13+(h-Hhub(X,d+3))*-.05+(m>.3?.2:0),.1,1),lk=Math.hypot(X-LAKE[0],d-LAKE[1])<37,o=(j*MW+i)*4,t=!lk&&m<.02&&Math.abs(X+48)>6&&(noise(X*.02,d*.02)>-.2)&&d<650&&PERM[(i*7+j*13)&255]<70;const c=lk?[120,185,235]:t?[46,104,82]:[lerp(96,250,l),lerp(128,252,l),lerp(196,255,l)];for(let k=0;k<3;k++)I.data[o+k]=c[k]+(m>.3&&!lk?6:0);I.data[o+3]=255;}q.putImageData(I,0,0);q.strokeStyle='#ffb000';q.setLineDash([4,3]);q.lineWidth=2;q.beginPath();q.moveTo(mx(-48),my(90));q.lineTo(mx(-48),my(690));q.stroke();q.setLineDash([]);});}
  const k=c.width/MW*(big_?1:2.5),ox=big_||!P?0:clamp(mx(P.x)-c.width/k/2,0,MW-c.width/k),oy=big_||!P?0:clamp(my(P.d)-c.height/k/2,0,MH-c.height/k);x.setTransform(k,0,0,k,-ox*k,-oy*k);x.drawImage(mapPic,0,0);const dot=(X,d,r,col,ln)=>{x.fillStyle=col;x.beginPath();x.arc(mx(X),my(d),r,0,7);x.fill();x.strokeStyle=ln||'#0b1f4d';x.lineWidth=1.6;x.stroke();};for(const q of SPOTS)dot(q.x,q.d,big_?4.6:3.4,q.c);if(big_){x.font='600 11px Outfit,sans-serif';x.textAlign='center';for(const[t,X,d]of[['Summit',0,70],['Village Run',0,240],['Snow Park',98,215],['Forest Trail',-150,215],['Village',0,690],['Lake',150,757],['Mountain gates',0,908],['Snowballs',-168,740]]){x.lineWidth=3;x.strokeStyle='#ffffffd0';x.strokeText(t,mx(X),my(d));x.fillStyle='#0b1f4d';x.fillText(t,mx(X),my(d));}}for(const q of net.peers.values())if(q.loc==='hub'&&q.b)dot(q.b[0],q.b[2],5,q.col,'#fff');if(P){x.save();x.translate(mx(P.x),my(P.d));x.rotate(Math.PI-P.h);if(!big_)x.scale(.62,.62);x.fillStyle='#e5344c';x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.moveTo(0,-9);x.lineTo(6,7);x.lineTo(0,3);x.lineTo(-6,7);x.closePath();x.fill();x.stroke();x.restore();}x.setTransform(1,0,0,1,0,0);}
function mWorld(){if(!isHub())return;mode='menu';loopsOff();$('hud').hidden=true;modal(`<header><h2>Resort map</h2>${X_}</header><div class="in mapg"><canvas id="bigmap" width="600" height="1040" aria-label="Map of the resort"></canvas><div class="go2"><p class="soft">Lucky medals found: ${S.mug.length} of ${MUGS.length}. Tap a place to go straight there.</p>${SPOTS.map(q=>`<button data-a="trip" data-k="${q.id}"><i style="background:${q.c}"></i><span>${q.n}<small>${q.gate!=null&&starsAll()<MTS[q.gate].need?'Opens at '+MTS[q.gate].need+' stars':q.t}</small></span></button>`).join('')}<button data-a="trip" data-k="top"><i style="background:#fff"></i><span>Summit<small>Free ride down</small></span></button></div></div>`);drawMap($('bigmap'),1);}
function trip(k){goHub(k==='top'?null:k);if(k==='top'){P.x=0;P.d=92;P.h=0;P.y=G(0,92);cy=0;camP.set(0,P.y+3,-86);}}
/* a mountain gate, or the avalanche hut when i is -1 */
function mGate(i){const av=i<0,m=MTS[Math.max(0,i)],st=starsAll(),need=av?3:m.need,lock=st<need,on=net.n()>0,s=k=>{const n=S.stars[k+i]||0;return'★'.repeat(n)+'☆'.repeat(3-n);};
  const fr=(k,t)=>`<button data-a="inv" data-m="${av?-1:i}" data-k="${k}">${t}</button>`;
  modal(`<header><h2>${av?'Avalanche':m.n}</h2>${X_}</header><div class="in">${av?'':'<canvas id="gart" width="560" height="220"></canvas>'}<p>${av?'No finish line, and it keeps getting faster. Best so far: '+fmt(S.av)+' m.':m.d}</p>${lock?`<p><b>Opens at ${need} stars. You have ${st}.</b></p><p class="soft">Earn stars by winning races and scoring trick points on the mountains you have.</p>`:av?`<div class="btns"><button class="go" data-a="avpick">Outrun it</button></div>`:`<div class="card"><div class="two"><button class="go" data-a="run" data-m="${i}" data-k="race">Race the rivals<small>${s('race')}</small></button><button data-a="run" data-m="${i}" data-k="park">Trick run<small>${s('park')}</small></button></div><p class="soft num">${S.best['race'+i]?'Best time '+mmss(S.best['race'+i]):'Three rivals to beat'} · ${S.best['park'+i]?'best score '+fmt(S.best['park'+i]):'next star at '+fmt(parkGoal(i)[0])+' points'}</p></div>`}
  ${lock?'':`<h3>With friends</h3>${on?`<div class="btns">${av?fr('av','Survive together'):fr('race','Race friends')+fr('park','Trick battle')}</div><p class="soft">Everyone in your group gets an invite and 12 seconds to join.</p>`:'<p class="soft">Start or join a group at the Meeting Point first.</p><div class="btns"><button data-a="pals">Play with friends</button></div>'}`}</div>`,1);const c=$('gart');if(c)art(c,m,i);}
