/* Going Downhill: mountains, snow, sky and everything that stands on the slope.
   Physics uses (x, y, d) where d is metres travelled downhill. On screen z = -d. */
const T=THREE,$=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v);};
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const rngOf=s=>{let q=(Math.abs(s)*7919+104729)%2147483647||1;for(let i=0;i<5;i++)q=q*16807%2147483647;return(a=0,b=1)=>{q=q*16807%2147483647;return a+(b-a)*q/2147483647;};};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- The six mountains ---------- */
const MTS=[
 {n:'Bluebird Bowl',d:'Wide, sunny and forgiving. Mostly.',need:0,slope:.27,w:16,curve:.8,ai:21.5,len:1400,
  top:'#1f62c9',mid:'#6fb1ee',hor:'#dcedfb',fog:'#dbeafa',sea:'#f4f9ff',sun:[-.45,.62,-.5],sunC:'#fff3da',sunI:2.6,sky:'#cfe4ff',gnd:'#9db8e6',hemi:1.45,snow:'#fbfdff',rock:'#6d7a92',tree:'#2c6a4c',trees:26,kind:'fir',fall:.25,balloons:1,cloud:.55,cov:0.56,shaft:.35,bloom:.12,ex:.91},
 {n:'Golden Pines',d:'Thick forest, low sun and long shadows.',need:2,slope:.3,w:14,curve:1,ai:25,len:1600,
  top:'#3a62a8',mid:'#f0a873',hor:'#ffdc9e',fog:'#fbd3a4',sea:'#ffe6c2',sun:[.5,.26,-.72],sunC:'#ffd3a0',sunI:2.5,sky:'#e6e2f4',gnd:'#8f9fe8',hemi:1.4,snow:'#fff8f1',rock:'#7d6472',tree:'#3d6440',trees:46,kind:'fir',fall:.15,cloud:.7,cov:0.60,shaft:.5,bloom:.24},
 {n:'Frostlight Village',d:'Twilight chalets, lanterns and jumps over the roofs.',need:5,slope:.31,w:13.5,curve:1.05,ai:28,len:1800,
  top:'#1a2560',mid:'#7a5fb0',hor:'#f4a7b9',fog:'#a893cf',sea:'#cdb3e0',sun:[-.62,.2,-.7],sunC:'#ffc4b8',sunI:1.6,sky:'#a9a6f0',gnd:'#6d75c4',hemi:1.75,snow:'#f0f1ff',rock:'#4c4a7a',tree:'#264d5c',trees:24,kind:'fir',fall:.7,village:1,lamps:1,stars:.45,cloud:.5,cov:0.54,shaft:.7,bloom:.3},
 {n:'Aurora Ridge',d:'Night skiing under a sky that will not sit still.',need:9,slope:.34,w:13,curve:1.15,ai:31,len:2000,
  top:'#050b26',mid:'#0c2250',hor:'#1f5468',fog:'#1a3f5c',sea:'#2c6074',sun:[.35,.6,-.5],sunC:'#bfe2ff',sunI:1.7,sky:'#7fc4d8',gnd:'#3a5cae',hemi:1.3,snow:'#e4f1ff',rock:'#26375e',tree:'#1c4a4e',trees:30,kind:'fir',fall:.35,lamps:1,stars:1,aurora:1,cloud:.12,cov:0.32,shaft:.2,bloom:.34},
 {n:'Blossom Peak',d:'Pink dawn, falling petals, very serious ramps.',need:13,slope:.36,w:13,curve:1.2,ai:34,len:2200,
  top:'#6d8fd8',mid:'#f3b6cf',hor:'#ffe7dd',fog:'#fbd5de',sea:'#fff0f1',sun:[-.3,.36,-.8],sunC:'#ffd9c4',sunI:2.35,sky:'#ffdcec',gnd:'#a9a4e4',hemi:1.45,snow:'#fff9fb',rock:'#8a7690',tree:'#4a7a62',trees:32,kind:'cherry',fall:.5,petals:1,balloons:1,torii:1,cloud:.65,cov:0.58,shaft:.45,bloom:.24},
 {n:'Ember Peak',d:'A ski run on a volcano. Nobody checked.',need:18,slope:.4,w:12.5,curve:1.25,ai:37,len:2450,
  top:'#120c1e',mid:'#5a2130',hor:'#ff7a3c',fog:'#6b3540',sea:'#a3483a',sun:[.4,.34,-.7],sunC:'#ffbd98',sunI:1.9,sky:'#a99cc8',gnd:'#6a66b8',hemi:1.45,snow:'#f3eef4',rock:'#2b2430',tree:'#3a3a40',trees:20,kind:'dead',fall:.4,embers:1,lava:1,stars:.35,cloud:.8,cov:0.66,shaft:.6,bloom:.36}];

/* ---------- Noise ---------- */
const PERM=(()=>{const r=rngOf(77),p=Array.from({length:256},(_,i)=>i);for(let i=255;i>0;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]];}return new Uint8Array([...p,...p]);})();
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=PERM[(i&255)+PERM[j&255]],b=PERM[(i+1&255)+PERM[j&255]],c=PERM[(i&255)+PERM[j+1&255]],d=PERM[(i+1&255)+PERM[j+1&255]];return (a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)/127.5-1;}

/* ---------- Shape of the slope ---------- */
let C=null; // current course
const CH=60;
function newCourse(mi,mode,seed){const m=MTS[mi],r=rngOf(seed*31+mi*7+(mode==='park'?3:mode==='av'?5:1));
  C={m,mi,mode,seed,len:mode==='av'?1e9:mode==='park'?Math.round(m.len*.72/CH)*CH+20:Math.round(m.len/CH)*CH+20,s:m.slope,w:m.w,a1:30*m.curve,l1:105,p1:r(0,6),a2:11*m.curve,l2:44,p2:r(0,6),p3:r(0,6),segs:new Map()};return C;}
const isHub=()=>C.mode==='hub';
const cxAt=d=>{if(isHub())return 0;const e=ss(25,190,d);return e*(C.a1*Math.sin(d/C.l1+C.p1)+C.a2*Math.sin(d/C.l2+C.p2));};
const dirAt=d=>Math.atan((cxAt(d+2)-cxAt(d-2))/4);
const wAt=d=>isHub()?40:C.w*(1+.2*Math.sin(d/63+C.p3));
const baseAt=d=>(d<0?-.12*d:-C.s*d)+ss(30,110,d)*(1.3*Math.sin(d/21+C.p3)+4.5*Math.sin(d/83+C.p1));
const openAt=d=>ss(-.35,.35,Math.sin(d/190+C.p2));
function H(x,d){if(isHub())return Hhub(x,d);
  const u=x-cxAt(d),a=Math.abs(u),w=wAt(d),o=a-w,sg=seg(Math.floor(d/CH)),t=d/CH-Math.floor(d/CH);
  const msk=sg.mog||sg.gul?Math.sin(Math.PI*t)**2:0,bowl=.011+(sg.gul?.034*msk:0),ub=Math.min(a,w+3);
  let y=baseAt(d)+bowl*ub*ub+.13*noise(x*.16,d*.16)+.3*noise(x*.05+9,d*.05);
  if(sg.mog)y+=msk*.45*Math.sin(u*.8)*Math.sin(d*.72)*ss(w,w-5,a);
  if(o>0){const up=.34*Math.pow(o,1.14),dn=1.5*ss(0,6,o)-.55*Math.pow(Math.max(0,o-10),1.12),op=u>0?openAt(d):0;
    y+=lerp(up,dn,op)+Math.min(1,o/14)*(2.6*noise(x*.05,d*.05)+.8*noise(x*.13+5,d*.13));}
  return y;}
/* Ramps sit on top of the snow */
function K(x,d){const g=seg(Math.floor(d/CH));for(const k of g.kick)if(d>=k.d0&&d<=k.d0+k.len&&Math.abs(x-k.x)<k.w/2){const t=(d-k.d0)/k.len;return k.h*t*t;}return 0;}
const G=(x,d)=>H(x,d)+K(x,d);

/* ---------- Course planner: one 60 m piece at a time ---------- */
function seg(i){let s=C.segs.get(i);if(s)return s;
  s={i,kick:[],rails:[],coins:[],obs:[],gates:[],mog:0,gul:0,house:null,mug:null};C.segs.set(i,s);plan(s,i);return s;}
function plan(s,i){if(isHub()){planHub(s,i);return;}const r=rngOf(C.seed*131+i*17+C.mi*977),D=i*CH,m=C.m,df=C.mi,last=Math.floor(C.len/CH),x=(u,d)=>cxAt(d)+u;
  if(i<1||i>=last)return;
  s.prev=C.segs.get(i-1)&&C.segs.get(i-1).type;
  const kick=(u,d,h,len,w=5.4)=>{const k={x:x(u,d+len),d0:d,len,h,w};s.kick.push(k);return k;};
  const arc=(k,n,pow)=>{for(let j=0;j<n;j++){const t=(j+1)*.17,dd=k.d0+k.len+20*t;if(dd<D+CH+30)s.coins.push({x:k.x,d:dd,y:null,lift:k.h+pow*t-6.6*t*t+1,got:0});}};
  const line=(u,d,n,du=0)=>{for(let j=0;j<n;j++){const dd=d+j*3;s.coins.push({x:x(u+du*Math.sin(j*.6),dd),d:dd,lift:.9,got:0});}};
  const obs=(k,u,d,rad,h)=>s.obs.push({k,x:x(u,d),d,r:rad,h,s:r(.8,1.25),a:r(0,6.28),near:0});
  const rail=(u,d,len,h=.85,box=0)=>{const a={x0:x(u,d+3.6),d0:d+3.6,d1:d+3.6+len,h,box};a.x1=a.x0+(x(u,a.d1)-a.x0)*.6;s.kick.push({x:a.x0,d0:d,len:3.6,h:h*.92,w:2.6,mini:1});s.rails.push(a);};
  const pool=C.mode==='park'?['big','trio','rails','trio','big','gully','rails','house','big','mogul']:C.mode==='av'?['wood','rock','med','men','wood','rails','big','rock','house','gully']:['gates','med','wood','gates','rails','mogul','med','men','rock','big','gates','gully','house'];
  let k=i===1?(C.mode==='race'?'gates':'med'):pool[(r()*pool.length)|0];
  if(i>1&&k===s.prev)k=pool[(r()*pool.length)|0];
  if(k==='house'&&df<2&&C.mode!=='park')k='big';
  const w=C.w;s.type=k;
  if(k==='gates'){const sg=r()<.5?1:-1;for(let j=0;j<3;j++){const d=D+9+j*18,u=sg*(j%2?-1:1)*r(3.5,w*.5);s.gates.push({x:x(u,d),d,w:5,c:j%2,hit:0});s.coins.push({x:x(u,d+1),d:d+1,lift:.9,got:0});}}
  else if(k==='med'){const u=r(-w*.4,w*.4),q=kick(u,D+14,r(1.9,2.6),8.5);arc(q,7,8.5);if(df>0)obs('rock',-u+r(-2,2),D+r(8,30),1.1,1.3);}
  else if(k==='big'){const u=r(-w*.25,w*.25),q=kick(u,D+12,r(3.2,4.1),12,6.6);arc(q,10,11);if(C.mode==='park')line(clamp(u-7,-w+2,w-2),D+20,6);}
  else if(k==='trio'){const e=r()<.5?1:-1,q=kick(-e*8,D+16,1.7,7);kick(0,D+14,2.5,9);const b=kick(e*8,D+11,3.7,12,6);arc(b,9,10.5);arc(q,5,7);}
  else if(k==='rails'){const u=r(-w*.45,w*.1);rail(u,D+8,r(16,20),.85,r()<.4);rail(u+r(5.5,7),D+(C.mode==='park'?14:24),r(15,20),1.1,r()<.4);line(u,D+12,5);if(C.mode==='park')kick(u-6.5,D+32,2.2,8,4.6);}
  else if(k==='mogul'){s.mog=1;line(0,D+8,14,4);}
  else if(k==='gully'){s.gul=1;line(0,D+6,15,8);}
  else if(k==='house'){const u=r(-3,3),q=kick(u,D+9,4.3,13,8);const hd=D+31.500;s.house={x:q.x,d:hd,r:3.1,h:4.6,over:0};arc(q,9,11);line(u>0?-w+3:w-3,D+16,8);}
  else if(k==='men'){for(let j=0;j<5;j++)obs('man',r(-w+2,w-2),D+8+j*10,.75,1.9);line(r(-5,5),D+10,8,3);}
  else if(k==='rock'){for(let j=0;j<3+df*.5;j++)obs('rock',r(-w+1.5,w-1.5),D+6+j*(48/(3+df*.5)),r(1,1.5),1.4);line(r(-5,5),D+8,10,4);}
  else if(k==='wood'){const n=4+df*.7+(C.mode==='av'?1:0);for(let j=0;j<n;j++)obs('tree',r(-w+1,w-1),D+5+j*(50/n),.5,7);line(r(-4,4),D+8,10,5);}
  if(r()<.4&&k!=='men')obs('man',r(.6,.95)*w*(r()<.5?-1:1),D+r(40,56),.75,1.9);
  // keep the piste sides honest: nothing solid right in front of a ramp or in its landing
  s.obs=s.obs.filter(o=>!s.kick.some(q=>Math.abs(o.x-q.x)<q.w/2+1.3&&o.d>q.d0-14&&o.d<q.d0+q.len+45)&&!s.rails.some(q=>Math.abs(o.x-q.x0)<2.5&&o.d>q.d0-12&&o.d<q.d1+12));
  const pr=C.segs.get(i-1);if(pr)s.obs=s.obs.filter(o=>!pr.kick.some(q=>!q.mini&&Math.abs(o.x-q.x)<q.w/2+1&&o.d<q.d0+q.len+45));}

/* ---------- Geometry collector: many coloured shapes, one mesh ---------- */
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_p=new T.Vector3(),_s=new T.Vector3(),_c=new T.Color(),_c2=new T.Color(),_n=new T.Matrix3(),_v=new T.Vector3();
const BASE={box:new T.BoxGeometry(1,1,1),sph:new T.SphereGeometry(1,28,20),cone:new T.ConeGeometry(1,1,16),ico:new T.IcosahedronGeometry(1,0),ico1:new T.IcosahedronGeometry(1,2),tor:new T.TorusGeometry(1,.16,12,36)};
const cylB=n=>BASE['c'+n]||(BASE['c'+n]=new T.CylinderGeometry(1,1,1,n)),capB=(r,l)=>{const k='p'+r+'_'+l;return BASE[k]||(BASE[k]=new T.CapsuleGeometry(r,l,9,24));};
class Geo{constructor(){this.p=[];this.n=[];this.c=[];this.i=[];}
  add(b,x,y,z,sx,sy,sz,col,rx=0,ry=0,rz=0,taper=1){_m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz));_n.getNormalMatrix(_m);_c.set(col);const o=this.p.length/3,P=b.attributes.position,N=b.attributes.normal;
    for(let k=0;k<P.count;k++){_v.fromBufferAttribute(P,k);if(taper!==1&&_v.y>0){_v.x*=taper;_v.z*=taper;}_v.applyMatrix4(_m);this.p.push(_v.x,_v.y,_v.z);_v.fromBufferAttribute(N,k).applyMatrix3(_n).normalize();this.n.push(_v.x,_v.y,_v.z);this.c.push(_c.r,_c.g,_c.b);}
    if(b.index)for(const k of b.index.array)this.i.push(o+k);else for(let k=0;k<P.count;k++)this.i.push(o+k);return this;}
  box(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){return this.add(BASE.box,x,y,z,w,h,d,c,rx,ry,rz);}
  cyl(x,y,z,r,h,c,t=1,rx=0,rz=0,n=16){return this.add(cylB(n),x,y,z,r,h,r,c,rx,0,rz,t);}
  sph(x,y,z,r,c,sx=1,sy=1,sz=1){return this.add(BASE.sph,x,y,z,r*sx,r*sy,r*sz,c);}
  cap(x,y,z,r,l,c,rx=0,ry=0,rz=0){return this.add(capB(r,l),x,y,z,1,1,1,c,rx,ry,rz);}
  tri(a,b,c,col){_v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(_p.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize();_c.set(col);const o=this.p.length/3;for(const q of[a,b,c]){this.p.push(...q);this.n.push(_v.x,_v.y,_v.z);this.c.push(_c.r,_c.g,_c.b);}this.i.push(o,o+1,o+2);return this;}
  quad(a,b,c,d,col){return this.tri(a,b,c,col).tri(a,c,d,col);}
  geo(){const g=new T.BufferGeometry(),f=a=>new T.Float32BufferAttribute(a,3);g.setAttribute('position',f(this.p));g.setAttribute('normal',f(this.n));g.setAttribute('color',f(this.c));g.setIndex(this.i);return g;}
  mesh(m=matV,sh=1){const o=new T.Mesh(this.geo(),m);o.castShadow=o.receiveShadow=!!sh;return o;}}
const matV=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0}),matGlow=new T.MeshBasicMaterial({vertexColors:true}),matInst=new T.MeshStandardMaterial({vertexColors:true,roughness:.7});
matGlow.color.setScalar(4.2); // emissive: bright enough to bloom
const mkCanvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f&&f(c.getContext('2d'),w,h);return c;};
const texOf=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};

/* Tileable texture holding fine snow relief: RG = slope, B = height */
const snowTex=(()=>{const N=256,h=new Float32Array(N*N),r=rngOf(5);
  for(const[f,a]of[[6,1],[13,.6],[27,.38],[55,.25],[110,.16]]){const g=Float32Array.from({length:f*f},()=>r());for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*f,v=y/N*f,i=u|0,j=v|0,s=(u-i)**2*(3-2*(u-i)),t=(v-j)**2*(3-2*(v-j)),q=(a,b)=>g[(b%f)*f+a%f];h[y*N+x]+=a*lerp(lerp(q(i,j),q(i+1,j),s),lerp(q(i,j+1),q(i+1,j+1),s),t);}}
  let lo=9,hi=-9;for(const v of h){lo=Math.min(lo,v);hi=Math.max(hi,v);}const D=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=h[y*N+x],i=(y*N+x)*4;D[i]=clamp(128+(h[y*N+(x+1)%N]-a)*900,0,255);D[i+1]=clamp(128+(h[(y+1)%N*N+x]-a)*900,0,255);D[i+2]=(a-lo)/(hi-lo)*255;D[i+3]=255;}
  const t=new T.DataTexture(D,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;})();

/* Surface grain: world- or object-space triplanar normal and roughness detail from the same relief map */
function grain(m,scale,amt,extra=''){m.onBeforeCompile=s=>{s.uniforms.uN={value:snowTex};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;varying vec3 vON;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vON=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;varying vec3 vON;uniform sampler2D uN;')
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
vec3 bw=abs(vON);bw/=bw.x+bw.y+bw.z+.001;vec3 gx=texture2D(uN,vO.zy*${scale.toFixed(3)}).xyz,gy=texture2D(uN,vO.xz*${scale.toFixed(3)}).xyz,gz=texture2D(uN,vO.xy*${scale.toFixed(3)}).xyz;float gh=dot(vec3(gx.z,gy.z,gz.z),bw);roughnessFactor=clamp(roughnessFactor+(gh-.5)*.3,.04,1.);diffuseColor.rgb*=.86+.28*gh;`)
  .replace('#include <normal_fragment_maps>',`vec2 gg=(gx.xy-.5)*bw.x+(gy.xy-.5)*bw.y+(gz.xy-.5)*bw.z;normal=normalize(normal+vec3(gg*${amt.toFixed(2)},0.));`).replace('#include <opaque_fragment>',extra+'\n#include <opaque_fragment>');};m.customProgramCacheKey=()=>'g'+scale+'_'+amt;return m;}
grain(matV,.55,.7);grain(matInst,1.1,.45);

/* Snow: PBR with layered normal maps, corduroy, glitter, forward scatter, and real displacement near the skier */
const snowU={uN:{value:snowTex},uSun:{value:new T.Vector3(0,1,0)},uSunC:{value:new T.Color('#fff')},uShade:{value:new T.Color('#88a')},uLava:{value:0},uT:{value:0},uTr:{value:null},uHT:{value:null},uPC:{value:new T.Vector2(1e6,1e6)},uPl:{value:new T.Vector2(1e6,1e6)},uOn:{value:0},uRot:{value:new T.Vector2(1,0)},uHub:{value:0}};
const TRM='48.',mkSnow=pt=>{const m=new T.MeshStandardMaterial({color:'#fff',roughness:.82,metalness:0,envMapIntensity:.62});m.defines={...m.defines,...(pt?{PATCH:1}:{})};m.customProgramCacheKey=()=>'snow'+pt;m.onBeforeCompile=s=>{Object.assign(s.uniforms,snowU);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec2 aP;varying vec2 vP;varying vec3 vW;uniform vec2 uPC,uPl,uRot;uniform float uOn;uniform sampler2D uTr,uN;
#ifdef PATCH
uniform highp sampler2D uHT;vec4 hf(ivec2 i){i=ivec2(mod(vec2(i),46.));return texelFetch(uHT,i,0);}
void cr(float t,out vec4 w,out vec4 d){float a=t*t,b=a*t;w=vec4(-.5*b+a-.5*t,1.5*b-2.5*a+1.,-1.5*b+2.*a+.5*t,.5*b-.5*a);d=vec4(-1.5*a+2.*t-.5,4.5*a-5.*t,-4.5*a+4.*t+.5,1.5*a-t);}
vec2 snT(vec2 p){vec2 e=abs(p-uPl);float k=1.-smoothstep(16.,19.,max(e.x,e.y));return texture2D(uTr,p/${TRM}).xy*k;}
#endif`).replace('#include <beginnormal_vertex>',`
#ifdef PATCH
vec2 wp=vec2(position.x*uRot.x-position.z*uRot.y,position.x*uRot.y+position.z*uRot.x)+uPC;vec2 ip=floor(wp),fp=wp-ip;vec4 wx,dx,wz,dz;cr(fp.x,wx,dx);cr(fp.y,wz,dz);float hh=0.,hx=0.,hz=0.;for(int j=0;j<4;j++){vec4 r=vec4(hf(ivec2(ip)+ivec2(-1,j-1)).x,hf(ivec2(ip)+ivec2(0,j-1)).x,hf(ivec2(ip)+ivec2(1,j-1)).x,hf(ivec2(ip)+ivec2(2,j-1)).x);float a=dot(r,wx),b=dot(r,dx);hh+=a*wz[j];hx+=b*wz[j];hz+=a*dz[j];}
vec4 q0=mix(mix(hf(ivec2(ip)),hf(ivec2(ip)+ivec2(1,0)),fp.x),mix(hf(ivec2(ip)+ivec2(0,1)),hf(ivec2(ip)+ivec2(1,1)),fp.x),fp.y);
vec3 objectNormal=normalize(vec3(-hx,1.,-hz));
#else
#include <beginnormal_vertex>
#endif`).replace('#include <begin_vertex>',`
#ifdef PATCH
vP=q0.yz;vec2 tr=snT(wp);float edge=max(abs(position.x),abs(position.z));float ed=smoothstep(14.4,13.4,edge);
float fluff=(texture2D(uN,wp*.07).z-.5)*.13*(1.-vP.y*.85)+(texture2D(uN,wp*.31).z-.5)*.05*(1.-vP.y*.7);
vec3 transformed=vec3(wp.x,hh+(tr.y*.04*(1.-tr.x)-tr.x*.1+fluff)*ed-(1.-ed)*.1,wp.y);vW=transformed;
#else
#include <begin_vertex>
vP=aP;vW=(modelMatrix*vec4(position,1.)).xyz;{vec2 e=vW.xz-uPC;e=abs(vec2(e.x*uRot.x+e.y*uRot.y,-e.x*uRot.y+e.y*uRot.x));float k=uOn*smoothstep(13.9,12.6,max(e.x,e.y));transformed.y-=k*.42;}
#endif`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vP;varying vec3 vW;uniform sampler2D uN,uTr;uniform vec3 uSun,uSunC,uShade;uniform vec2 uPl;uniform float uLava,uT,uOn,uHub;float gRel,gTr;
/* yesterday's ski tracks, criss-crossing the resort */
float oldT(vec2 p){float g=0.;for(float i=0.;i<4.;i++){float a=i*.83+.35,c=cos(a),s=sin(a);vec2 q=vec2(p.x*c+p.y*s,-p.x*s+p.y*c);float W=11.+i*3.7;float y=q.y+3.4*sin(q.x*.043+i*2.1)+1.2*sin(q.x*.13+i);float id=floor(y/W);float on=step(.35,fract(sin(id*12.9+i*78.2)*437.5));float f=abs(fract(y/W)-.5)*W;g=max(g,on*smoothstep(.075,.035,abs(f-.13)));}return g;}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`)
  .replace('#include <normal_fragment_maps>',`
float dist=length(vW-cameraPosition);vec3 t1=texture2D(uN,vW.xz*.021).xyz,t2=texture2D(uN,vW.zx*.11+.3).xyz,t3=texture2D(uN,vW.xz*.52).xyz,t4=texture2D(uN,vW.zx*2.3).xyz;
float near=smoothstep(60.,4.,dist),pis=vP.y;
vec2 rel=(t1.xy-.5)*.7*(1.25-pis*.6)+(t2.xy-.5)*.75*(1.15-pis*.7)*smoothstep(170.,20.,dist)+(t3.xy-.5)*.75*near*(1.1-pis*.45)+(t4.xy-.5)*.75*smoothstep(16.,2.,dist)*(1.25-pis*.5);
vec2 pe=abs(vW.xz-uPl);float trk=(1.-smoothstep(16.,19.,max(pe.x,pe.y)))*uOn;if(uHub>.5&&dist<48.){float k=smoothstep(48.,14.,dist),h0=oldT(vW.xz);rel+=vec2(oldT(vW.xz+vec2(.022,0.))-h0,oldT(vW.xz+vec2(0.,.022))-h0)*-.3*k;}gTr=0.;if(trk>0.){vec2 e=vec2(1./1024.,0.);vec2 u=vW.xz/${TRM};vec2 c=texture2D(uTr,u).xy;vec4 l=vec4(texture2D(uTr,u-e.xy).xy,texture2D(uTr,u+e.xy).xy),v=vec4(texture2D(uTr,u-e.yx).xy,texture2D(uTr,u+e.yx).xy);
#define TH(q) ((q).y*.5*(1.-(q).x)-(q).x*.9)
rel+=vec2(TH(l.zw)-TH(l.xy),TH(v.zw)-TH(v.xy))*1.15*trk;gTr=c.x*trk;}
float cf=smoothstep(.55,.95,pis)*smoothstep(26.,4.,dist)*(1.-gTr);rel.x+=sin(vP.x*30.)*.17*cf;gRel=t1.z*.6+t2.z*.4;
normal=normalize(normal+mat3(viewMatrix)*vec3(-rel.x,0.,-rel.y));`)
  .replace('#include <color_fragment>',`#include <color_fragment>
{float lane=step(.5,fract(vP.x/6.4+.25));diffuseColor.rgb*=1.-.03*lane*smoothstep(.55,.95,vP.y);}`)
  .replace('#include <opaque_fragment>',`
vec3 V=normalize(cameraPosition-vW);float lum=clamp(dot(reflectedLight.directDiffuse,vec3(.5)),0.,1.);
outgoingLight*=mix(vec3(.84,.91,1.04),vec3(1.03,1.015,1.),smoothstep(.25,.75,gRel));outgoingLight*=mix(vec3(1.),vec3(.74,.84,1.),gTr*.75);
outgoingLight+=uShade*(1.-lum)*.03;
float fr=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);
outgoingLight+=uSunC*fr*.2*max(0.,dot(-V,uSun)*.6+.4)*(.35+lum);
{vec2 g=vW.xz*34.;vec2 id=floor(g);float r=h21(id),k=h21(id+7.3);float on=step(.952,r)*smoothstep(.5,.12,length(fract(g)-.5));
float tw=pow(.5+.5*sin(k*40.+dot(V,vec3(70.,50.,90.))*(.6+k)),18.);outgoingLight+=uSunC*on*tw*4.5*smoothstep(22.,3.,dist)*(.12+lum);
vec2 g2=vW.xz*9.;id=floor(g2);r=h21(id+3.);k=h21(id+1.7);on=step(.975,r)*smoothstep(.3,.02,length(fract(g2)-.5));tw=pow(.5+.5*sin(k*40.+dot(V,vec3(60.,40.,80.))),24.);outgoingLight+=uSunC*on*tw*4.*smoothstep(70.,14.,dist)*(.1+lum);}
if(uLava>0.){float c=texture2D(uN,vW.xz*.012).z*.6+texture2D(uN,vW.zx*.045).z*.4;float off=(1.-vP.y);float cr=smoothstep(.028,.0,abs(c-.5))*off*smoothstep(170.,45.,dist);outgoingLight=mix(outgoingLight,vec3(.035,.02,.03),smoothstep(.09,.03,abs(c-.5))*off*.9);outgoingLight+=mix(vec3(2.6,.42,.04),vec3(5.,1.9,.4),cr*cr)*cr*(.8+.2*sin(uT*1.7+vW.x*.2));}
#include <opaque_fragment>`);};return m;};
const matSnow=mkSnow(0),matPatch=mkSnow(1);

/* ---------- Scene ---------- */
const scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.1,5200);let renderer;
const sun=new T.DirectionalLight('#fff',2.6),hemi=new T.HemisphereLight('#fff','#99b',1.4);scene.add(sun,sun.target,hemi);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:260});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.radius=2.2;
scene.fog=new T.Fog('#dbeafa',70,440);

const skyU={uN:{value:snowTex},uT:{value:0},top:{value:new T.Color()},mid:{value:new T.Color()},hor:{value:new T.Color()},sunC:{value:new T.Color()},sun:{value:new T.Vector3()},cloud:{value:.5},stars:{value:0},aur:{value:0},uP:{value:null},hasP:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(4600,40,28),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 vD;uniform sampler2D uN;uniform sampler2D uP;uniform float uT,cloud,stars,aur,hasP;uniform vec3 top,mid,hor,sunC,sun;
float h3(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec3 curt(vec3 r,float o,float y0,vec3 a,vec3 b){float an=atan(r.x,-r.z);float n=texture2D(uN,vec2(an*.12+o,uT*.004+o)).b;float y=y0+.13*sin(an*2.3+o*9.+uT*.05)+.3*(n-.5);float v=r.y-y;float ray=.45+.9*texture2D(uN,vec2(an*1.3+o,uT*.012)).b;return mix(a,b,clamp(v*4.,0.,1.))*smoothstep(-.015,.03,v)*exp(-v*6.5)*ray;}
void main(){vec3 r=normalize(vD);float y=r.y;vec3 c=mix(hor,mid,smoothstep(0.,.22,y));c=mix(c,top,smoothstep(.14,.75,y));
 float s=max(0.,dot(r,sun));c+=sunC*(pow(s,8.)*.17+pow(s,90.)*.45+pow(s,900.)*1.2);
 if(stars>0.){vec3 g=floor(r*210.);float k=h3(g);float st=step(.9965,k)*smoothstep(.03,.3,y)*stars*(.55+.45*sin(uT*2.+k*900.));c+=vec3(.9,.95,1.)*st*smoothstep(.5,.1,length(fract(r*210.)-.5));}
 if(aur>0.){c+=aur*(curt(r,.13,.16,vec3(.12,1.,.55),vec3(.45,.2,.95))*.95+curt(r,.57,.36,vec3(.1,.85,.8),vec3(.7,.2,.8))*.7+curt(r,.83,.06,vec3(.2,1.,.4),vec3(.1,.4,.9))*.45);}
 c+=sunC*(smoothstep(.99945,.9997,s)*7.);
 if(hasP>.5){if(y>.0){vec4 k=texture2D(uP,vec2(atan(r.x,-r.z)/6.2831853+.5,sqrt(y)));c=c*(1.-k.a)+k.rgb;}}else if(y>.01){vec2 p=r.xz/(y+.13);float n=texture2D(uN,p*.028+uT*.0006).b*.62+texture2D(uN,p.yx*.085+uT*.001).b*.38;float m=smoothstep(.5,.78,n)*cloud*smoothstep(.01,.16,y);vec3 cc=mix(mix(hor,vec3(1.),.45),sunC*1.05,pow(s,3.)*.55);c=mix(c,cc,m);}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`}));sky.renderOrder=-10;sky.frustumCulled=false;
const far=new T.Group();far.add(sky);scene.add(far);

/* Distant peaks rise out of a sea of cloud. Lighting is painted into the vertices. */
let farStuff=[];
function buildFar(m){for(const o of farStuff){far.remove(o);o.geometry.dispose();o.material.dispose();}farStuff=[];
  const r=rngOf(400+MTS.indexOf(m)*13),NA=760,NR=84,R=j=>560+Math.pow(j/(NR-1),1.35)*3000,peaks=[];
  for(let i=0;i<34;i++){const rr=r(900,3300);peaks.push({a:r(0,6.283),r:rr,h:r(170,330)*(.5+rr/2600),w:r(300,560)*(.6+rr/2600)});}
  peaks.push({a:-.42,r:2300,h:760,w:1050},{a:.6,r:2700,h:640,w:950},{a:.12,r:3150,h:520,w:900});
  if(m.lava)peaks.push({a:.02,r:2200,h:900,w:1300,v:1});
  for(const p of peaks){p.x=Math.sin(p.a)*p.r;p.z=-Math.cos(p.a)*p.r;}
  const ht=(x,z)=>{let h=-60;for(const p of peaks){const q=1-Math.hypot(x-p.x,z-p.z)/p.w;if(q>0){let v=p.h*Math.pow(q,1.25);if(p.v&&q>.9)v=p.h*.86-(q-.9)*500;h=Math.max(h,v);}}const n=1-Math.abs(noise(x*.0052,z*.0052)),n2=1-Math.abs(noise(x*.014+3,z*.014));return h+(n*n*112+n2*n2*52+Math.pow(1-Math.abs(noise(x*.035+7,z*.035)),2)*20)*clamp((h+90)/320,.1,1.2);};
  const P=[];for(let j=0;j<NR;j++){P.push([]);for(let i=0;i<=NA;i++){const a=i%NA/NA*6.28318,q=R(j),x=Math.sin(a)*q,z=-Math.cos(a)*q;P[j].push([x,ht(x,z)-190,z]);}}
  const W=NA+1,pos=new Float32Array(NR*W*3),idx=[];for(let j=0;j<NR;j++)for(let i=0;i<W;i++){const q=P[j][i],o=(j*W+i)*3;pos[o]=q[0];pos[o+1]=q[1];pos[o+2]=q[2];if(j<NR-1&&i<NA){const a=j*W+i,b=a+1,c=a+W,d=c+1;(i+j)&1?idx.push(a,b,d,a,d,c):idx.push(a,b,c,b,d,c);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();{const n=g.attributes.normal;for(let j=0;j<NR;j++){const a=j*W,b=a+NA;_v.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,_v.x,_v.y,_v.z);n.setXYZ(b,_v.x,_v.y,_v.z);}}
  const vl=peaks.at(-1);
  const o=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,fog:false,uniforms:{uN:{value:snowTex},sun:skyU.sun,sc:{value:new T.Color(m.sunC).multiplyScalar(m.sunI*.34)},sk:{value:new T.Color(m.sky).multiplyScalar(m.hemi*.27)},bn:{value:new T.Color(m.gnd).multiplyScalar(m.hemi*.17)},sn:{value:new T.Color(m.snow)},rk:{value:new T.Color(m.rock)},hz:{value:new T.Color(m.hor)},sea:{value:new T.Color(m.sea)},lv:{value:m.lava?new T.Vector3(vl.x,vl.z,vl.w):new T.Vector3(0,0,0)},uT:skyU.uT},
   vertexShader:'varying vec3 vD,vN;void main(){vD=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 vD,vN;uniform sampler2D uN;uniform vec3 sun,sc,sk,bn,sn,rk,hz,sea,lv;uniform float uT;
vec3 tp(vec3 p,vec3 b){return texture2D(uN,p.zy).xyz*b.x+texture2D(uN,p.xz).xyz*b.y+texture2D(uN,p.xy).xyz*b.z;}
void main(){vec3 n=normalize(vN);if(n.y<0.)n=-n;vec3 b=pow(abs(n),vec3(3.));b/=b.x+b.y+b.z;vec3 a=tp(vD*.0021,b),c=tp(vD*.0093,b),e=tp(vD*.034,b);float dd=length(vD.xz);
 float hg=smoothstep(-170.,450.,vD.y);float slope=n.y+(a.z-.5)*.42+(c.z-.5)*.34+(e.z-.5)*.2;float s=smoothstep(.53,.68,slope+hg*.07);
 vec3 t=abs(n.y)<.99?normalize(cross(vec3(0.,1.,0.),n)):vec3(1.,0.,0.),bt=cross(n,t);vec2 g=(a.xy-.5)*.9+(c.xy-.5)*mix(1.5,.55,s)+(e.xy-.5)*mix(1.2,.35,s);vec3 N=normalize(n+t*g.x+bt*g.y);
 float strata=.78+.3*texture2D(uN,vec2(vD.y*.011+a.z*.5,.3)).z+.25*(c.z-.5);vec3 al=mix(rk*strata,sn,s);
 float nl=dot(N,sun);float dif=smoothstep(-.06,1.,nl)*1.12;float sh=smoothstep(-.25,.2,dot(n,sun));float ao=.55+.45*smoothstep(.25,.7,a.z*.6+c.z*.4)*(.6+.4*hg);
 vec3 col=al*(sc*dif*sh+sk*ao*(.65+.35*N.y)+bn*ao*(1.-N.y*.4));col+=sn*sc*s*pow(max(0.,1.-abs(dot(N,normalize(vD)))),4.)*.12*sh;
 if(lv.z>0.){float r=length(vD.xz-lv.xy)/lv.z;float f=smoothstep(.055,.0,abs(texture2D(uN,vec2(atan(vD.x-lv.x,vD.z-lv.y)*.9,r*.35)).z-.5))*smoothstep(.62,.08,r);col=mix(col,vec3(3.4,.62,.08)*(.8+.3*sin(uT*.8+r*20.)),f);col+=vec3(1.6,.34,.06)*smoothstep(.13,.0,r);}
 col=mix(col,hz,smoothstep(500.,4600.,dd)*.62);col=mix(col,sea,1.-smoothstep(-178.,40.+90.*(a.z-.5),vD.y));gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`}));o.frustumCulled=false;
  const sea=new T.Mesh(new T.CircleGeometry(4400,96).rotateX(-Math.PI/2),new T.ShaderMaterial({fog:false,uniforms:{uN:{value:snowTex},uT:skyU.uT,a:{value:new T.Color(m.fog)},b:{value:new T.Color(m.sea)},h:{value:new T.Color(m.hor)},sh:{value:new T.Color(m.gnd).lerp(new T.Color(m.fog),.45)},sun:skyU.sun,sc:skyU.sunC},
   vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 vD;uniform sampler2D uN;uniform float uT;uniform vec3 a,b,h,sh,sun,sc;float hf(vec2 p){return texture2D(uN,p*.00042+uT*.0003).z*.58+texture2D(uN,p.yx*.0013-uT*.0005).z*.29+texture2D(uN,p*.0046+uT*.0011).z*.13;}
void main(){vec3 rd=normalize(vec3(vD.x,-178.,vD.z));float d=length(vD.xz);vec3 p=vD;float H0=85.;p-=rd*(H0/-rd.y);vec3 st=rd*(H0/-rd.y)/18.;float w=1.;vec2 hit=vD.xz;float z=0.;for(int i=0;i<18;i++){p+=st;w-=1./18.;z=hf(p.xz);if(z>w){float f=clamp((z-w)*18./(1.+abs(z-w)*18.),0.,1.);hit=p.xz-st.xz*f;break;}}
 float n=hf(hit),q=hf(hit+sun.xz*55.),q2=hf(hit+sun.xz*150.);float l=clamp(.55+(n-q)*3.2+(n-q2)*2.,0.,1.3);vec3 c=mix(sh,mix(b,vec3(1.),.3)+sc*.12,l);c=mix(c,a,smoothstep(.45,.28,n)*.5);c=mix(a,c,smoothstep(330.,950.,d));c=mix(c,h,smoothstep(1500.,4300.,d));gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`}));sea.position.y=-178;sea.frustumCulled=false;
  far.add(sea,o);farStuff.push(sea,o);
  if(m.balloons){const q=new Geo(),cs=['#ff5a6a','#ffd24a','#3c7bff','#5fdc86','#ffffff'];for(let i=0;i<5;i++){const a=r(-.8,.8),d=r(420,900),x=Math.sin(a)*d,z=-Math.cos(a)*d,y=r(-10,95),c=cs[i];q.sph(x,y,z,16,c,1,1.12,1);for(let k=0;k<6;k++)q.add(BASE.sph,x,y,z,16.25,18.2,2.2,i===4?'#0b1f4d':'#ffffff',0,k*Math.PI/6,0);q.cyl(x,y-20,z,6,8,c,1.9);q.box(x,y-31,z,6,5,6,'#8a5a34');}
    const b=new T.Mesh(q.geo(),new T.MeshLambertMaterial({vertexColors:true,fog:false}));b.frustumCulled=false;b.userData.bob=1;far.add(b);farStuff.push(b);}
}

/* ---------- Trees, rocks and props ---------- */
let treeTex=null;
function paintTree(m,kind){const cherry=kind==='cherry',mk=(nrm)=>mkCanvas(512,512,(c)=>{const r=rngOf(12),g=new T.Color(m.tree),sn=new T.Color(m.snow),col=(k,q=0)=>'#'+g.clone().multiplyScalar(k).lerp(sn,q).getHexString();c.clearRect(0,0,512,512);
    // needle spray, tip to the right; snow lies along the middle
    c.lineCap='round';const spray=(x0,y0,x1,y1,len,w)=>{const n=46;for(let i=0;i<n;i++){const t=i/n,x=lerp(x0,x1,t),y=lerp(y0,y1,t),a=Math.atan2(y1-y0,x1-x0),L=len*(1-t*.72)*r(.7,1.1);for(const e of[-1,1]){const b=a+e*r(.55,1);c.strokeStyle=col(r(.5,1.35));c.lineWidth=w*r(.7,1.3);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(b)*L,y+Math.sin(b)*L);c.stroke();}}};
    for(let k=0;k<13;k++){const t=k/12,x=20+t*380,s=(1-t*.7)*105;for(const e of[-1,1])spray(x,175,x+s*.95,175+e*s*1.18,30,3.6);}spray(6,175,500,175,46,4.4);c.strokeStyle='#4a3527';c.lineWidth=7;c.beginPath();c.moveTo(0,175);c.lineTo(400,175);c.stroke();
    for(let k=0;k<330;k++){const t=Math.pow(r(),.8),x=12+t*455,h=(1-t*.78)*100,y=175+(r()+r()-1)*h;c.fillStyle='#'+sn.clone().multiplyScalar(r(.86,1)).getHexString();c.globalAlpha=r(.55,1);c.beginPath();c.ellipse(x,y,r(7,19)*(1-t*.5),r(4,9)*(1-t*.4),r(-.5,.5),0,7);c.fill();}c.globalAlpha=1;
    // bark strip
    const bk=kind==='dead'?'#2b2427':cherry?'#5d3f40':'#5a4232';c.fillStyle=bk;c.fillRect(0,372,512,140);for(let k=0;k<520;k++){c.fillStyle=r()<.5?'#00000040':'#ffffff1e';c.fillRect(r()*512,372+r()*140,r(1,4),r(8,46));}
    if(cherry){c.clearRect(0,0,512,366);for(let k=0;k<420;k++){const a=r(0,6.28),R=Math.sqrt(r())*150,x=170+Math.cos(a)*R,y=182+Math.sin(a)*R,s=r(8,15);for(let q=0;q<5;q++){const b=q*1.2566+a;c.fillStyle=['#ffc1d6','#ffd6e3','#f79fc0','#fff0f5','#f58ab2'][(k+q%2)%5];c.beginPath();c.ellipse(x+Math.cos(b)*s*.6,y+Math.sin(b)*s*.6,s*.62,s*.42,b,0,7);c.fill();}c.fillStyle='#e8557f';c.beginPath();c.arc(x,y,s*.2,0,7);c.fill();}}});
  const t=texOf(mk());t.wrapS=T.ClampToEdgeWrapping;t.anisotropy=4;return t;}
const matTree=new T.MeshStandardMaterial({side:T.DoubleSide,alphaTest:.42,roughness:.85,metalness:0}),matTree2=matTree.clone();
class TGeo{constructor(){this.p=[];this.n=[];this.u=[];this.i=[];}
  grid(f,nu,nv){const o=this.p.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);this.p.push(...q[0]);this.n.push(...q[1]);this.u.push(...q[2]);if(i<nu&&j<nv){const a=o+j*(nu+1)+i;this.i.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1);}}return this;}
  limb(a,b,r0,r1){const d=_v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize().clone(),s=Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0),e=new T.Vector3().crossVectors(d,s).normalize(),f=new T.Vector3().crossVectors(d,e);return this.grid((u,v)=>{const q=u*TAU2,r=lerp(r0,r1,v),n=[e.x*Math.cos(q)+f.x*Math.sin(q),e.y*Math.cos(q)+f.y*Math.sin(q),e.z*Math.cos(q)+f.z*Math.sin(q)];return[[lerp(a[0],b[0],v)+n[0]*r,lerp(a[1],b[1],v)+n[1]*r,lerp(a[2],b[2],v)+n[2]*r],n,[u,.02+v*.22]];},8,1);}
  geo(){const g=new T.BufferGeometry(),f=(a,n)=>new T.Float32BufferAttribute(a,n);g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,3));g.setAttribute('uv',f(this.u,2));g.setIndex(this.i);return g;}}
function firGeo(kind,seed,lo){const r=rngOf(seed),g=new TGeo();
  if(kind==='fir'){const Ht=r(7.6,8.6),R0=r(1.9,2.3),lv=lo?7:FX.q?19:11;g.limb([0,-.5,0],[0,Ht*.8,0],.19,.02);let a0=0;for(let k=0;k<lv;k++){const t=k/(lv-1),y=.75+t*(Ht-1.15),R=lerp(R0,.5,Math.pow(t,.9))*r(.86,1.1),n=Math.round(lerp(lo?6:FX.q?10:7,lo?4:6,t));a0+=1.1;for(let i=0;i<n;i++){const a=a0+i/n*TAU2+r(-.18,.18),L=R*r(.85,1.12),dr=lerp(.34,-.2,t)+r(-.06,.06),W=L*.66,c=Math.cos(a),s=Math.sin(a),tw=r(-.2,.2);
      g.grid((u,v)=>{const w=(v-.5)*W,q=u*L,sag=dr*q+.16*q*q/L*2-Math.abs(v-.5)*W*.34;return[[c*q-s*w,y-sag+w*tw,s*q+c*w],(()=>{const m=[c*(.45+u*.35)-s*(v-.5)*.9,.75,s*(.45+u*.35)+c*(v-.5)*.9],l=Math.hypot(...m);return m.map(x=>x/l);})(),[.02+u*.95,1-(20+v*310)/512]];},lo?1:2,lo?1:2);}}
    for(let i=0;i<3;i++){const a=i*1.05;g.grid((u,v)=>[[Math.cos(a)*(v-.5)*.5,Ht-1.25+u*1.35,Math.sin(a)*(v-.5)*.5],[0,.8,.6],[.02+u*.95,1-(60+v*230)/512]],1,1);}}
  else{const tips=[];const br=(x,y,z,a,b,l,w,n)=>{const X=x+Math.cos(a)*Math.sin(b)*l,Y=y+Math.cos(b)*l,Z=z+Math.sin(a)*Math.sin(b)*l;g.limb([x,y,z],[X,Y,Z],w,w*.68);if(n>0)for(let i=0;i<3;i++)br(X,Y,Z,a+i*2.1+r(-.4,.4),clamp(b+r(.2,.65),0,1.35),l*r(.6,.82),w*.66,n-1);else tips.push([X,Y,Z]);};br(0,-.3,0,r(0,6),.1,2.4,.25,kind==='dead'?3:2);
    if(kind==='cherry')for(const t of tips)for(let k=0;k<(lo?3:FX.q?7:4);k++){const a=r(0,TAU2),b=r(-.7,.9),s=r(1.15,1.75),cx=t[0]+r(-.35,.35),cy=t[1]+r(-.1,.55),cz=t[2]+r(-.35,.35),ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);g.grid((u,v)=>{const x=(u-.5)*s,w=(v-.5)*s,bend=(x*x+w*w)*-.28,p=[ca*x-sa*w*sb+0*bend,w*cb+bend,sa*x+ca*w*sb];const n=[p[0]*.6,.75+p[1]*.3,p[2]*.6],l=Math.hypot(...n);return[[cx+p[0],cy+p[1],cz+p[2]],n.map(q=>q/l),[.02+u*.62,1-(24+v*316)/512]];},2,2);}}
  return g.geo();}
/* Boulders: dense displaced spheres; the shader lays snow on whatever faces up */
const matRock=new T.MeshStandardMaterial({roughness:.88,metalness:0});
matRock.onBeforeCompile=s=>{s.uniforms.uN={value:snowTex};s.uniforms.uSn=matRock.userData.sn;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vON,vWN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vON=normal;vWN=normal;\n#ifdef USE_INSTANCING\nvWN=normalize(mat3(instanceMatrix)*normal);\n#endif');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vON,vWN;uniform sampler2D uN;uniform vec3 uSn;').replace('#include <color_fragment>','#include <color_fragment>\nvec3 bw=pow(abs(vON),vec3(3.));bw/=bw.x+bw.y+bw.z;vec3 q1=texture2D(uN,vO.zy*.35).xyz*bw.x+texture2D(uN,vO.xz*.35).xyz*bw.y+texture2D(uN,vO.xy*.35).xyz*bw.z,q2=texture2D(uN,vO.zy*1.6).xyz*bw.x+texture2D(uN,vO.xz*1.6).xyz*bw.y+texture2D(uN,vO.xy*1.6).xyz*bw.z;float sno=smoothstep(.42,.62,vWN.y+(q1.z-.5)*.7+(q2.z-.5)*.25);diffuseColor.rgb=mix(diffuseColor.rgb*(.55+.9*q1.z)*(.75+.5*q2.z),uSn,sno);')
  .replace('#include <normal_fragment_maps>','normal=normalize(normal+vec3((q1.xy-.5)*1.6+(q2.xy-.5)*1.5*(1.-sno*.7),0.));');};matRock.userData.sn={value:new T.Color('#fff')};
function rockGeo(seed){const g=new T.SphereGeometry(1,FX.q?56:28,FX.q?40:20),P=g.attributes.position,r=rngOf(seed),pl=Array.from({length:9},()=>{const v=new T.Vector3(r(-1,1),r(-.6,1),r(-1,1)).normalize();return[v,r(.62,.86)];});for(let i=0;i<P.count;i++){_v.fromBufferAttribute(P,i);let k=1.1;for(const[n,d]of pl){const q=_v.dot(n);if(q>0)k=Math.min(k,d/q);}k+=.07*noise(_v.x*2.4+_v.z*1.7+5,_v.y*2.4-_v.z*1.3)+.03*noise(_v.x*7+_v.z*5,_v.y*7);P.setXYZ(i,_v.x*k*1.08,_v.y*k*.95,_v.z*k*1.02);}g.computeVertexNormals();return g;}
function manGeo(){const g=new Geo();g.sph(0,.42,0,.56,'#fbfdff',1,.92,1).sph(0,1.12,0,.4,'#fbfdff',1,.95,1).sph(0,1.66,0,.28,'#fbfdff').cyl(0,1.97,0,.2,.32,'#15181f').cyl(0,1.84,0,.33,.04,'#15181f').cyl(0,1.89,0,.21,.07,'#ff4d6a').add(BASE.cone,0,1.66,.4,.05,.34,.05,'#ff8a2e',Math.PI/2).sph(-.1,1.74,.25,.035,'#15181f').sph(.1,1.74,.25,.035,'#15181f').add(BASE.tor,0,1.42,0,.27,.27,.34,'#2fae5f',Math.PI/2);for(const y of[1,1.17,1.32])g.sph(0,y,.4,.035,'#15181f');g.cyl(-.58,1.25,0,.025,.7,'#5b4030',1,0,1).cyl(.58,1.25,0,.025,.7,'#5b4030',1,0,-1);return g.geo();}
let PROT=null;
function buildProtos(){if(PROT)for(const g of Object.values(PROT))g.dispose();const k=C.m.kind;PROT={treeA:firGeo(k==='cherry'?'fir':k,3),treeB:firGeo(k,8),loA:firGeo(k==='cherry'?'fir':k,3,1),loB:firGeo(k,8,1),loC:firGeo(k==='dead'?'fir':k,21,1),treeC:firGeo(k==='dead'?'fir':k,21),rock:rockGeo(4),man:manGeo()};if(treeTex)for(const t of treeTex)t.dispose();treeTex=[paintTree(C.m,k),paintTree(C.m,'fir')];matTree.map=treeTex[0];matTree2.map=treeTex[1];matTree.needsUpdate=matTree2.needsUpdate=true;matRock.color.set(C.m.rock);matRock.userData.sn.value.set(C.m.snow);}

const FL=[ '#1b4bd0','#e8354f','#ffffff','#5fdc86','#ffd24a'];
function chalet(g,gl,x,y,z,s,ry,seed){const r=rngOf(seed),c=Math.cos(ry),q=Math.sin(ry),W=5.4*s,D=5*s,HH=2.7*s,wood=['#8a5a3c','#744a33','#9a6a48'][r()*3|0],P=(a,b,e)=>[x+a*c+e*q,y+b,z-a*q+e*c];
  const bx=(G_,a,b,e,w,h,d,col,rz=0)=>{const p=P(a,b,e);G_.add(BASE.box,p[0],p[1],p[2],w,h,d,col,0,ry,rz);};
  bx(g,0,-.8,0,W+.3,2.4,D+.3,'#8b909e');bx(g,0,HH/2+.3,0,W,HH,D,wood);for(let i=0;i<4;i++)bx(g,0,.6+i*HH/4.2,0,W+.06,.07,D+.06,'#55351f');
  const pk=HH+.3+W*.38;for(const e of[-1,1]){const a=P(-W/2,HH+.3,e*D/2),b=P(W/2,HH+.3,e*D/2),t=P(0,pk,e*D/2);e>0?g.tri(a,b,t,wood):g.tri(b,a,t,wood);}
  const sl=Math.atan2(W*.38,W/2),rl=Math.hypot(W/2,W*.38)+.9;for(const e of[-1,1]){bx(g,e*W*.28,HH+.3+W*.17,0,rl,.16,D+1.5,'#5a3b28',-e*sl);bx(g,e*W*.28,HH+.58+W*.17,0,rl*.98,.42,D+1.35,C.m.snow,-e*sl);}
  bx(g,W*.26,pk+.1,-D*.2,.7,1.5,.7,'#7c7f8c');bx(g,W*.26,pk+.95,-D*.2,.85,.25,.85,C.m.snow);
  for(const e of[-1,1]){for(const a of[-.27,.27]){bx(gl,a*W,1.5*s+.2,e*(D/2+.03),.95*s,.85*s,.05,'#ffd98a');bx(g,a*W,1.5*s+.2,e*(D/2+.07),.07,.85*s,.04,'#40281a');bx(g,a*W,1.02*s+.2,e*(D/2+.12),1.2*s,.14,.24,'#40281a');bx(g,a*W,1.11*s+.2,e*(D/2+.12),1.2*s,.1,.26,C.m.snow);}bx(gl,0,HH+.55*s,e*(D/2+.03),.7*s,.55*s,.05,'#ffe3a8');}}

const LODS=[];
function treeDetail(d){for(let k=LODS.length-1;k>=0;k--){const m=LODS[k];if(m.userData.dead){LODS.splice(k,1);continue;}const far_=Math.abs(m.userData.i*CH+30-d)>(FX.q>1?150:95),g=PROT[(far_?'lo':'tree')+m.userData.t];if(m.geometry!==g)m.geometry=g;}}
function plant(inst,g,s,m){
  for(const k in inst){const a=inst[k];if(!a.length)continue;const im=new T.InstancedMesh(PROT[k],k==='man'?matInst:k==='rock'?matRock:k==='treeB'||(k==='treeA'&&m.kind!=='cherry')||(k==='treeC'&&m.kind!=='dead')?matTree:matTree2,a.length);a.forEach((q,j)=>{_m.compose(_p.set(q[0],q[1],q[2]),_q.setFromEuler(_e.set(0,q[4],0)),_s.set(q[3],q[3]*q[5],q[3]));im.setMatrixAt(j,_m);const v=.88+.2*((j*37%17)/17);im.setColorAt(j,_c.setRGB(v,v,v));});im.castShadow=true;im.receiveShadow=k!=='man';im.computeBoundingSphere();g.add(im);if(k==='man')s.manMesh=im;if(k.startsWith('tree')){im.userData.t=k[4];im.userData.i=s.i;im.computeBoundingSphere();LODS.push(im);}}
}
function meshKicks(s,B,L,i){const m=C.m;
  // ramps, painted with blue edge lines and a bright lip
  for(const q of s.kick){const n=10,hw=q.w/2,top=[],lo=[];for(let j=0;j<=n;j++){const t=j/n,d=q.d0+q.len*t,row=[],lw=[];for(const e of[-1,-.86,-.8,0,.8,.86,1]){const x=q.x+e*hw;row.push([x,H(x,d)+q.h*t*t+.03,-d]);lw.push([x,H(x,d)-.4,-d]);}top.push(row);lo.push(lw);}
    const blue=m.lamps?'#3fd0ff':'#2a66e0',ch='#ff5a3c';for(let j=0;j<n;j++){const a=top[j],b=top[j+1];for(let k=0;k<6;k++)(m.lamps&&(k===1||k===4)?L:B).quad(a[k],a[k+1],b[k+1],b[k],k===1||k===4?blue:j===n-1&&!q.mini?ch:m.snow);
      B.quad(lo[j][0],a[0],b[0],lo[j+1][0],'#b9cdec').quad(a[6],lo[j][6],lo[j+1][6],b[6],'#b9cdec');}
    for(let k=0;k<6;k++)B.quad(top[n][k],top[n][k+1],lo[n][k+1],lo[n][k],'#9db5dd');
    if(!q.mini){for(const e of[-1,1]){const x=q.x+e*(hw+.35),d=q.d0+q.len,y=H(x,d);B.cyl(x,y+q.h/2+1,-d,.05,q.h+2.6,'#e8edf6');const c=FL[(i+(e>0?2:0))%5],yy=y+q.h+2.2;B.tri([x,yy,-d],[x,yy-.75,-d],[x+e*1.1,yy-.3,-d+.25],c).tri([x,yy,-d],[x+e*1.1,yy-.3,-d+.25],[x,yy-.75,-d],c);}
      // chevrons on the run-up
      for(let j=1;j<4;j++){const t0=j/5,t1=t0+.09,y=(x,t)=>H(x,q.d0+q.len*t)+q.h*t*t+.07,p=(e,t)=>[q.x+e*hw,y(q.x+e*hw,t),-(q.d0+q.len*t)];(m.lamps?L:B).quad(p(-.42,t0),p(0,t0+.11),p(0,t1+.11),p(-.42,t1),blue).quad(p(0,t0+.11),p(.42,t0),p(.42,t1),p(0,t1+.11),blue);}}}
}
function meshRails(s,B,i){
  // rails and boxes
  for(const q of s.rails){const len=q.d1-q.d0;q.y0=H(q.x0,q.d0)+q.h;q.y1=H(q.x1,q.d1)+q.h;const yaw=Math.atan2(q.x1-q.x0,len),pit=Math.atan2(q.y1-q.y0,len),mx=(q.x0+q.x1)/2,md=(q.d0+q.d1)/2,my=(q.y0+q.y1)/2,ll=Math.hypot(len,q.y1-q.y0,q.x1-q.x0);
    const rot=(gg,off,w,h,c,sx=0)=>{const o=new T.Euler(pit,-yaw,0,'YXZ');_q.setFromEuler(o);const e=new T.Euler().setFromQuaternion(_q);gg.add(BASE.box,mx+sx,my+off,-md,w,h,ll,c,e.x,e.y,e.z);};
    if(q.box){rot(B,-.1,.95,.2,'#1b3fae');rot(B,.01,.8,.03,'#e9f0fb');rot(B,.02,.07,.05,'#ff5a3c',-.44);rot(B,.02,.07,.05,'#ff5a3c',.44);}else{rot(B,-.07,.14,.14,i%2?'#ffd24a':'#ff5a3c');rot(B,-.07,.05,.05,'#9aa6ba',.16);}
    for(let k=0;k<=4;k++){const t=k/4,x=lerp(q.x0,q.x1,t),d=lerp(q.d0,q.d1,t),yt=lerp(q.y0,q.y1,t),yb=H(x,d)-.4;B.box(x,(yt+yb)/2-.1,-d,.1,Math.max(.1,yt-yb-.1),.1,'#566279');}}
}
const chunks=new Map(),COLS=(()=>{const a=[];for(let i=-14;i<=14;i++)a.push(i*1.35);let v=18.9,st=1.8;while(v<92){v+=st;st*=1.22;a.push(v);a.unshift(-v);}return a;})(),ROWS=40;
const coinsLive=[],lampLive=[];
function buildChunk(i){const s=seg(i),D=i*CH,g=new T.Group(),nc=COLS.length,m=C.m;s.g=g;
  // terrain
  const N=nc*(ROWS+1),pos=new Float32Array(N*3),nor=new Float32Array(N*3),ap=new Float32Array(N*2),idx=[];
  for(let j=0;j<=ROWS;j++){const d=D+j*CH/ROWS,cx=cxAt(d),w=wAt(d);for(let k=0;k<nc;k++){const x=cx+COLS[k],q=j*nc+k,y=H(x,d),e=.55;pos[q*3]=x;pos[q*3+1]=y;pos[q*3+2]=-d;_v.set(H(x-e,d)-H(x+e,d),2*e,H(x,d+e)-H(x,d-e)).normalize();nor[q*3]=_v.x;nor[q*3+1]=_v.y;nor[q*3+2]=_v.z;ap[q*2]=COLS[k];ap[q*2+1]=ss(w+1.6,w-1.2,Math.abs(COLS[k]))*(s.mog?1-.85*Math.sin(Math.PI*j/ROWS)**2:1);
    if(j<ROWS&&k<nc-1){const a=q,b=q+1,c=q+nc,e2=c+1;idx.push(a,b,c,b,e2,c);}}}
  const tg=new T.BufferGeometry();tg.setAttribute('position',new T.BufferAttribute(pos,3));tg.setAttribute('normal',new T.BufferAttribute(nor,3));tg.setAttribute('aP',new T.BufferAttribute(ap,2));tg.setIndex(idx);const tm=new T.Mesh(tg,matSnow);tm.receiveShadow=true;g.add(tm);
  const r=rngOf(C.seed*53+i*29+7),B=new Geo(),L=new Geo(),inst={treeA:[],treeB:[],treeC:[],rock:[],man:[]};
  s.side=[];const put=(k,x,d,sc,a,yy=0,sy=1)=>inst[k].push([x,H(x,d)+yy,-d,sc,a,sy]);
  // forest and boulders beside the piste
  const n=m.trees*(1+.5*Math.sin(i*1.7));for(let k=0;k<n;k++){const d=D+r()*CH,sd=r()<.5?-1:1,w=wAt(d),u=sd*(w+2.6+Math.pow(r(),1.6)*62),x=cxAt(d)+u;if(sd<0&&Math.abs(-u-(w+8))<2.6)continue;const y=noise(x*.03,d*.03);if(y<-.45)continue;const sc=r(.75,1.5)*(Math.abs(u)>w+20?1.25:1),kk=['treeA','treeB','treeC'][r()*3|0];put(kk,x,d,sc,r(0,6.28),-.25,r(.9,1.2));if(Math.abs(u)<w+17)s.side.push({k:'tree',x,d,r:.42*sc,h:7*sc,near:0});}
  for(let k=0;k<(m.lava?9:4);k++){const d=D+r()*CH,sd=r()<.5?-1:1,w=wAt(d),x=cxAt(d)+sd*(w+r(3,40)),sc=r(.8,m.lava?3.6:2.4);if(sd<0&&Math.abs(cxAt(d)-x-(w+8))<4)continue;put('rock',x,d,sc,r(0,6.28),sc*.15);if(Math.abs(x-cxAt(d))<w+17)s.side.push({k:'rock',x,d,r:sc*.85,h:sc,near:0});}
  for(const o of s.obs){if(o.k==='tree')put(['treeA','treeC'][o.s*10&1],o.x,o.d,o.s,o.a,-.2);else if(o.k==='rock')put('rock',o.x,o.d,o.r,o.a,o.r*.2);}
  s.men=s.obs.filter(o=>o.k==='man');for(const o of s.men)put('man',o.x,o.d,o.s,rnd(-.6,.6));
  plant(inst,g,s,m);meshKicks(s,B,L,i);meshRails(s,B,i);
  // slalom gates
  for(const q of s.gates){const c=q.c?'#1f57e0':'#ee2f4a';for(const e of[-1,1]){const x=q.x+e*q.w/2,y=H(x,q.d);B.cyl(x,y+.95,-q.d,.045,2.1,c);B.cyl(x+e*.95,H(x+e*.95,q.d)+.95,-q.d,.045,2.1,c);const y1=y+1.85;B.quad([x,y1,-q.d],[x+e*.95,y1,-q.d],[x+e*.95,y1-.75,-q.d],[x,y1-.75,-q.d],c).quad([x,y1-.75,-q.d],[x+e*.95,y1-.75,-q.d],[x+e*.95,y1,-q.d],[x,y1,-q.d],c);}}
  // the roof you are meant to clear
  if(s.house){const h=s.house;chalet(B,L,h.x,H(h.x,h.d)-.1,-h.d,.86,Math.PI/2,i);}
  // chairlift: a pylon each piece, cable between
  const px=k=>{const d=k*CH+30;return[cxAt(d)-wAt(d)-8,d];};
  {const[a,d]=px(i),y=H(a,d),[b,e]=px(i+1),yb=H(b,e),hh=9.5;s.lift={a:[a,y+hh,-d],b:[b,yb+hh,-e]};B.cyl(a,y+hh/2,-d,.24,hh+1,'#7f8ca4',.75).box(a,y+hh+.2,-d,3.6,.22,.3,'#5b6880').cyl(a,y+.6,-d,.42,1.5,'#ffd24a');B.box(a,y+hh+.45,-d,3.7,.18,.45,m.snow);s.side.push({k:'pylon',x:a,d,r:.5,h:10,near:0});
    for(const o of[-1.6,1.6]){const n=8;for(let k=0;k<n;k++){const P=t=>[lerp(a,b,t)+o,lerp(y,yb,t)+hh-3.2*Math.sin(Math.PI*t),-lerp(d,e,t)],p=P(k/n),q=P((k+1)/n);B.quad([p[0],p[1]+.03,p[2]],[p[0],p[1]-.03,p[2]],[q[0],q[1]-.03,q[2]],[q[0],q[1]+.03,q[2]],'#3a4358').quad([q[0],q[1]+.03,q[2]],[q[0],q[1]-.03,q[2]],[p[0],p[1]-.03,p[2]],[p[0],p[1]+.03,p[2]],'#3a4358');}}}
  // piste markers, fences, lamps and arrows
  for(let k=0;k<4;k++){const d=D+7+k*15,w=wAt(d);for(const e of[-1,1]){const x=cxAt(d)+e*(w+.9),y=H(x,d);B.cyl(x,y+.7,-d,.05,1.7,C.mi<2?'#1f57e0':C.mi<4?'#ee2f4a':'#15181f').sph(x,y+1.55,-d,.1,'#ffb43c');
      if(m.lamps&&k%2===0){const X=x+e*.9,Y=H(X,d);B.cyl(X,Y+1.7,-d,.07,3.6,'#3b3f5c').box(X-e*.35,Y+3.45,-d,.9,.07,.07,'#3b3f5c');L.add(BASE.sph,X-e*.75,Y+3.1,-d,.22,.28,.22,m.village?'#ffd58a':'#9ff5ff');lampLive.push({i,x:X-e*.75,y:Y+3.1,z:-d});}}}
  const cur=dirAt(D+50)-dirAt(D+5);if(Math.abs(cur)>.22){const e=cur>0?-1:1;for(let k=0;k<5;k++){const d=D+18+k*6,x=cxAt(d)+e*(wAt(d)+1.8),y=H(x,d);B.cyl(x,y+.6,-d,.05,1.6,'#5b4030').box(x,y+1.35,-d,1.5,.72,.08,'#ffd24a');const s2=-e;B.quad([x-s2*.4,y+1.6,-d+.06],[x+s2*.05,y+1.35,-d+.06],[x+s2*.35,y+1.35,-d+.06],[x-s2*.1,y+1.6,-d+.06],'#15181f').quad([x-s2*.4,y+1.1,-d+.06],[x-s2*.1,y+1.1,-d+.06],[x+s2*.35,y+1.35,-d+.06],[x+s2*.05,y+1.35,-d+.06],'#15181f').quad([x+s2*.05,y+1.35,-d+.06],[x-s2*.4,y+1.6,-d+.06],[x-s2*.1,y+1.6,-d+.06],[x+s2*.35,y+1.35,-d+.06],'#15181f').quad([x-s2*.1,y+1.1,-d+.06],[x-s2*.4,y+1.1,-d+.06],[x+s2*.05,y+1.35,-d+.06],[x+s2*.35,y+1.35,-d+.06],'#15181f');}}
  const houses=m.village?3:r()<.22?1:0;for(let k=0;k<houses;k++){const d=D+r(6,54),e=r()<.35?-1:1,x=cxAt(d)+e*(wAt(d)+(e<0?17:9)+r(0,16)),sc=r(.95,1.35);chalet(B,L,x,H(x,d)-.2,-d,sc,r(-.5,.5)+(e>0?-.6:.6),i*7+k);s.side.push({k:'house',x,d,r:3.6*sc,h:6,near:0});}
  if(m.torii&&i>1&&i%3===0){const d=D+4,w=wAt(d)+1.5,c=cxAt(d),yl=H(c-w,d),yr=H(c+w,d),yt=Math.max(yl,yr)+8.5,red='#d8352f';for(const[x,y]of[[c-w,yl],[c+w,yr]]){B.cyl(x,(y+yt)/2,-d,.42,yt-y,red,.85).cyl(x,y+.4,-d,.55,1.2,'#22242e');s.side.push({k:'pylon',x,d,r:.6,h:9,near:0});}B.box(c,yt-1.7,-d,w*2+1,.55,.5,red).box(c,yt,-d,w*2+4,.65,.8,red).box(c,yt+.42,-d,w*2+4.6,.3,1.05,'#22242e').box(c,yt+.68,-d,w*2+4.4,.28,1,m.snow).box(c,yt-.85,-d,1.1,1.3,.3,'#22242e');}
  if(B.p.length)g.add(B.mesh());if(L.p.length)g.add(L.mesh(matGlow,0));
  if(C.mode!=='av'&&Math.floor(C.len/CH)===i)finish(g,C.len);if(i===0)startGate(g);
  liftCoins(s,i);
  scene.add(g);chunks.set(i,g);}
function liftCoins(s,i){for(const c of s.coins){c.y=H(c.x,Math.min(c.d,1e9))+c.lift;const gy=H(c.x,c.d)+K(c.x,c.d)+.8;if(c.lift>1){const q=s.kick.find(q=>Math.abs(q.x-c.x)<.1);const yl=H(q.x,q.d0+q.len);c.y=yl+c.lift-0*gy+((c.d-q.d0-q.len)*-0.02);const t=(c.d-q.d0-q.len)/20;c.y=yl+q.h+1+t*20*(2*q.h/q.len-C.s*.9)*.62-6.4*t*t;}c.y=Math.max(c.y,gy);coinsLive.push(c);c.i=i;}}
function dropChunk(i){const g=chunks.get(i);if(!g)return;scene.remove(g);g.traverse(o=>{if(o.isInstancedMesh){o.dispose();o.userData.dead=1;}else if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map&&o.userData.own){o.material.map.dispose();o.material.dispose();}});chunks.delete(i);for(const a of[coinsLive,lampLive])for(let k=a.length-1;k>=0;k--)if(a[k].i===i)a.splice(k,1);C.segs.get(i).g=null;}
function clearWorld(){if(C&&isHub()){stashHub();return;}for(const i of[...chunks.keys()])dropChunk(i);coinsLive.length=lampLive.length=0;}
let viewN=8;
function streamWorld(d,all){if(isHub())return;const c=Math.floor(d/CH);for(const i of[...chunks.keys()])if(i<c-1||i>c+viewN)dropChunk(i);let n=all?99:1;for(let i=c-1;i<=c+viewN&&n>0;i++)if(!chunks.has(i)){buildChunk(i);n--;}}

function banner(g,x,y,z,w,h,text,bg,fg,plain){const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({side:T.DoubleSide,color:'#f2f2f2',map:texOf(mkCanvas(1024,Math.round(1024*h/w),(c,W,HH)=>{c.fillStyle=bg;c.fillRect(0,0,W,HH);c.fillStyle='#fff';if(!plain)for(let i=0;i<W/HH*4;i++)for(const y of[0,1])if((i+y)%2){c.fillRect(i*HH/8*2,y*HH/12,HH/4,HH/12);c.fillRect(i*HH/8*2,HH-HH/6+y*HH/12,HH/4,HH/12);}c.fillStyle=fg;let fs=HH*(plain?.62:.55);c.font=`400 ${fs}px "Bowlby One",sans-serif`;{const w_=c.measureText(text).width;if(w_>W*.92)c.font=`400 ${fs*W*.92/w_}px "Bowlby One",sans-serif`;}c.textAlign='center';c.textBaseline='middle';c.fillText(text,W/2,HH*.54);}))}));o.userData.own=1;o.position.set(x,y,z);g.add(o);return o;}
function arch(g,d,text,bg){const c=cxAt(d),w=wAt(d)*.92,B=new Geo();const y=Math.max(H(c-w,d),H(c+w,d))+7;for(const e of[-1,1]){const x=c+e*w,yb=H(x,d);B.box(x,(y+yb)/2,-d,1,y-yb+1,1,'#0b1f4d').box(x,y+.6,-d,1.3,.4,1.3,C.m.snow);for(let k=0;k<3;k++)B.box(x,yb+1.2+k*2,-d,1.06,.5,1.06,k%2?'#fff':'#5fdc86');}B.box(c,y+1.35,-d,w*2+1,.35,.7,C.m.snow);g.add(B.mesh());banner(g,c,y,-d+.02,w*2-1,2.4,text,bg,'#fff');}
let crowd=null;
function finish(g,d){arch(g,d,'FINISH','#0b1f4d');const n=90,body=new Geo();body.cap(0,.62,0,.24,.5,'#ffffff');body.sph(0,1.25,0,.17,'#e8b894');body.sph(0,1.36,0,.18,'#ffffff',1,.7,1);body.sph(0,1.52,0,.07,'#ffffff');body.cap(-.32,1.05,0,.07,.4,'#ffffff',0,0,.5);body.cap(.32,1.05,0,.07,.4,'#ffffff',0,0,-.5);
  const im=new T.InstancedMesh(body.geo(),matInst,n);im.userData.p=[];const cs=['#ff5a6a','#ffd24a','#3c7bff','#5fdc86','#ffffff','#b06cff','#ff9c4a','#22b8c9'];for(let i=0;i<n;i++){const e=i%2?1:-1,dd=d-14+(i/n)*46+rnd(-.4,.4),x=cxAt(dd)+e*(wAt(dd)*.92+1.8+(i%3)*1.1);im.userData.p.push([x,H(x,dd)-.05,-dd,e]);im.setColorAt(i,_c.set(pick(cs)));}im.castShadow=true;im.frustumCulled=false;g.add(im);crowd=im;
  const B=new Geo();for(const e of[-1,1])for(let k=0;k<16;k++){const dd=d-15+k*3,x=cxAt(dd)+e*(wAt(dd)*.92+.8),y=H(x,dd);B.box(x,y+.5,-dd,.12,1.1,2.9,k%2?'#1f57e0':'#ffffff',-dirAt(dd));}g.add(B.mesh());}
function startGate(g){const B=new Geo(),d=14,w=11,y=H(0,d);for(const e of[-1,1]){B.cyl(e*w,H(e*w,d)+2.6,-d,.2,6,'#0b1f4d').sph(e*w,H(e*w,d)+5.7,-d,.32,'#5fdc86');for(let k=0;k<5;k++){const x=e*(w+2+k*1.6),yy=H(x,-1)-1;B.cyl(x,yy+2,1,.05,4,'#e8edf6').quad([x,yy+4,1],[x+1.1,yy+3.8,1.2],[x+1.1,yy+2.9,1.2],[x,yy+2.7,1],FL[k]).quad([x,yy+2.7,1],[x+1.1,yy+2.9,1.2],[x+1.1,yy+3.8,1.2],[x,yy+4,1],FL[k]);}}
  g.add(B.mesh());banner(g,0,y+5.1,-d,w*2,1.7,C.m.n.toUpperCase(),'#0b1f4d','#fff');}

/* ---------- Coins, chairs, lamp glow ---------- */
const coinMesh=new T.InstancedMesh((()=>{const g=new Geo();g.cyl(0,0,0,.42,.12,'#ffc21f',1,Math.PI/2,0,20).cyl(0,0,.012,.33,.13,'#ffe27a',1,Math.PI/2,0,20).cyl(0,0,-.012,.33,.13,'#ffe27a',1,Math.PI/2,0,20);for(let k=0;k<3;k++)g.box(0,0,0,.44,.07,.17,'#e09a10',0,0,k*Math.PI/3);return g.geo();})(),new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.55,emissive:'#ff9a00',emissiveIntensity:.42,envMapIntensity:1.6}),160);coinMesh.frustumCulled=false;coinMesh.castShadow=true;scene.add(coinMesh);
const chairGeo=(full)=>{const g=new Geo(),bl='#1f57e0',fr='#3a4358';g.cyl(.0,-.95,-.28,.035,1.9,fr).box(0,.02,-.1,.16,.12,.5,fr).cyl(-.93,-1.98,.1,.028,.62,fr,1,.5).cyl(.93,-1.98,.1,.028,.62,fr,1,.5).cyl(0,-1.72,-.02,.03,1.9,fr,1,0,Math.PI/2).cyl(0,-1.8,-.15,.028,.32,fr,1,.9);
  g.box(0,-2.2,.1,1.9,.07,.56,bl).box(0,-2.15,.1,1.86,.06,.52,'#27304a').box(0,-1.87,.39,1.9,.56,.06,bl).box(0,-1.87,.355,1.82,.48,.03,'#27304a').cyl(0,-1.72,-.36,.022,1.86,'#e8edf6',1,0,Math.PI/2);for(const e of[-1,1])g.cyl(e*.9,-1.76,.0,.02,.74,'#e8edf6',1,Math.PI/2);
  if(full)for(const[x,c,h]of[[-.45,'#ff5a6a','#fff'],[.45,'#ffd24a','#1b3576']])g.cap(x,-1.78,.16,.18,.34,c).sph(x,-1.32,.13,.15,'#e8b894').sph(x,-1.23,.14,.16,h,1,.75,1).cap(x-.1,-2.08,-.12,.075,.34,'#26314a',Math.PI/2).cap(x+.1,-2.08,-.12,.075,.34,'#26314a',Math.PI/2).cap(x-.1,-2.32,-.34,.065,.32,'#26314a').cap(x+.1,-2.32,-.34,.065,.32,'#26314a').box(x-.1,-2.62,-.42,.085,.03,1.5,'#fff').box(x+.1,-2.62,-.42,.085,.03,1.5,'#fff');return g.geo();},mkChairs=f=>{const m=new T.InstancedMesh(chairGeo(f),matInst,44);m.frustumCulled=false;m.castShadow=true;m.count=0;for(let i=0;i<44;i++)m.setColorAt(i,_c.set('#fff'));scene.add(m);return m;},chairMesh=mkChairs(1),emptyChair=mkChairs(0);
const glowTex=texOf(mkCanvas(64,64,(c)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64);}));
const lampPts=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({map:glowTex,size:3.2,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:'#ffb04a',fog:true}));lampPts.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(120*3),3));lampPts.frustumCulled=false;scene.add(lampPts);
const zeroM=new T.Matrix4().makeScale(0,0,0);
function tickProps(t,pd){let n=0;for(const c of coinsLive){if(c.got||n>=160||(isHub()?Math.abs(c.d-pd)>190:c.d<pd-12||c.d>pd+260))continue;_m.compose(_p.set(c.x,c.y+Math.sin(t*3+c.d)*.08,-c.d),_q.setFromEuler(_e.set(0,t*3+c.d*.2,0)),_s.setScalar(c.mug!=null?2.1:1));coinMesh.setMatrixAt(n++,_m);}coinMesh.count=n;coinMesh.instanceMatrix.needsUpdate=true;
  if(isHub()&&P)hubChairs(t);else{emptyChair.count=0;
  n=0;for(const i of chunks.keys()){const l=C.segs.get(i).lift;if(!l||n>21)continue;for(const[o,dir]of[[-1.6,1],[1.6,-1]]){let f=(t*.045)%1;if(dir<0)f=1-f;_m.compose(_p.set(lerp(l.a[0],l.b[0],f)+o,lerp(l.a[1],l.b[1],f)-3.2*Math.sin(Math.PI*f),lerp(l.a[2],l.b[2],f)),_q.setFromEuler(_e.set(Math.sin(t+i)*.04,dir>0?0:Math.PI,Math.sin(t*1.3+i)*.05)),_s.set(1,1,1));chairMesh.setMatrixAt(n++,_m);}}chairMesh.count=n;chairMesh.instanceMatrix.needsUpdate=true;}
  const L=lampPts.geometry.attributes.position;n=0;for(const q of lampLive)if(n<120)L.setXYZ(n++,q.x,q.y,q.z);lampPts.geometry.setDrawRange(0,n);L.needsUpdate=true;
  if(crowd&&crowd.parent&&C.mode!=='av'&&C.len-pd<200){crowd.userData.p.forEach((q,i)=>{_m.compose(_p.set(q[0],q[1]+Math.abs(Math.sin(t*(4+i%3)+i))*.35,q[2]),_q.setFromEuler(_e.set(0,q[3]*-1.2,Math.sin(t*5+i)*.12)),_s.set(1,1,1));crowd.setMatrixAt(i,_m);});crowd.instanceMatrix.needsUpdate=true;}}

/* ---------- Powder, sparks and falling snow ---------- */
const PN=1100,pp=[];const pG=new T.BufferGeometry();for(const[k,n]of[['position',3],['aC',3],['aS',2]])pG.setAttribute(k,new T.BufferAttribute(new Float32Array(PN*n),n));
for(let i=0;i<PN;i++)pp.push({l:0});let pI=0;
const ptU={uH:{value:800}};
const puffs=new T.Points(pG,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:ptU,vertexShader:'attribute vec3 aC;attribute vec2 aS;varying vec3 vC;varying float vA;uniform float uH;void main(){vC=aC;vA=aS.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(260.,aS.x*uH/max(.6,-p.z));}',fragmentShader:'varying vec3 vC;varying float vA;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);if(d>.5||vA<=.004)discard;float a=smoothstep(.5,.12,d)*vA;gl_FragColor=vec4(vC*(1.02-.22*(q.y+.5)),a);\n#include <colorspace_fragment>\n}'}));puffs.frustumCulled=false;puffs.renderOrder=5;scene.add(puffs);
function puff(x,y,z,vx,vy,vz,s,l,c,g=9,grow=1.5,a=.8){const i=pI=(pI+1)%PN,p=pp[i];p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.s=s;p.l=p.L=l;p.g=g;p.gr=grow;p.a=a;_c.set(c);pG.attributes.aC.setXYZ(i,_c.r,_c.g,_c.b);pG.attributes.aC.needsUpdate=true;}
function stepPuffs(dt){const P=pG.attributes.position,S_=pG.attributes.aS,dr=Math.exp(-1.6*dt);for(let i=0;i<PN;i++){const p=pp[i];if(p.l<=0){if(p.z0!==1){S_.setXY(i,0,0);p.z0=1;}continue;}p.z0=0;p.l-=dt;p.vy-=p.g*dt;p.vx*=dr;p.vz*=dr;p.vy*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const t=Math.max(0,p.l/p.L);P.setXYZ(i,p.x,p.y,p.z);S_.setXY(i,p.s*(1+(1-t)*p.gr),p.a*Math.min(1,t*1.8));}P.needsUpdate=S_.needsUpdate=true;}
const FN=1500,flU={uT:{value:0},uC:{value:new T.Vector3()},uV:{value:new T.Vector3()},col:{value:new T.Color('#fff')},uH:ptU.uH,sz:{value:.07},al:{value:.9},sq:{value:0}};
const flakes=new T.Points((()=>{const g=new T.BufferGeometry(),a=new Float32Array(FN*3),b=new Float32Array(FN);for(let i=0;i<FN*3;i++)a[i]=Math.random();for(let i=0;i<FN;i++)b[i]=Math.random();g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('aR',new T.BufferAttribute(b,1));return g;})(),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:flU,vertexShader:'attribute float aR;uniform float uT,uH,sz;uniform vec3 uC,uV;varying float vA;varying float vR;void main(){vec3 B=vec3(46.,26.,46.);vec3 p=position*B+vec3(sin(uT*.7+aR*40.)*1.3,0.,cos(uT*.6+aR*50.)*1.3)+uV*(.7+aR*.6);p=mod(p-uC,B)-B*.5+uC;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(26.,(.5+aR)*sz*uH/max(.8,-m.z));vA=smoothstep(23.,14.,-m.z)*smoothstep(.6,2.2,-m.z);vR=aR*6.28+uT*(1.+aR);}',fragmentShader:'uniform vec3 col;uniform float al,sq;varying float vA,vR;void main(){vec2 q=gl_PointCoord-.5;if(sq>0.){float c=cos(vR),s=sin(vR);q=mat2(c,-s,s,c)*q;q.y*=1.9;}float a=smoothstep(.5,.15,length(q))*vA*al;if(a<.01)discard;gl_FragColor=vec4(col,a);\n#include <colorspace_fragment>\n}'}));flakes.frustumCulled=false;flakes.renderOrder=6;scene.add(flakes);
const petals=new T.Points(flakes.geometry.clone(),flakes.material.clone());petals.geometry.setDrawRange(0,420);petals.frustumCulled=false;petals.renderOrder=6;petals.material.uniforms={...flU,col:{value:new T.Color('#ff9fc0')},sz:{value:.17},sq:{value:1},al:{value:.95},uV:{value:new T.Vector3()}};scene.add(petals);

/* Ski tracks pressed into the snow */
const TN=420,trG=new T.BufferGeometry(),trP=new Float32Array(TN*2*12),trC=new Float32Array(TN*2*12);trG.setAttribute('position',new T.BufferAttribute(trP,3));trG.setAttribute('color',new T.BufferAttribute(trC,3));trG.setIndex((()=>{const a=[];for(let i=0;i<TN*2;i++){const o=i*4;a.push(o,o+1,o+2,o+1,o+3,o+2);}return a;})());
const tracks=new T.Mesh(trG,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.5,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,depthWrite:false}));tracks.material.onBeforeCompile=s=>{s.uniforms.uPC=snowU.uPC;s.uniforms.uOn=snowU.uOn;s.uniforms.uRot=snowU.uRot;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform vec2 uPC,uRot;uniform float uOn;').replace('#include <color_fragment>','#include <color_fragment>\n{vec2 e=vW.xz-uPC;e=abs(vec2(e.x*uRot.x+e.y*uRot.y,-e.x*uRot.y+e.y*uRot.x));if(uOn>.5&&max(e.x,e.y)<13.5)discard;}');};tracks.frustumCulled=false;tracks.renderOrder=1;scene.add(tracks);let trI=0;
function track(k,a,b,c,d,col){const o=(trI*2+k)*12;let i=o;for(const q of[a,b,c,d]){trP[i]=q[0];trP[i+1]=q[1];trP[i+2]=q[2];i+=3;}_c.set(col);for(let j=o;j<o+12;j+=3){trC[j]=_c.r;trC[j+1]=_c.g;trC[j+2]=_c.b;}if(k){trI=(trI+1)%TN;trG.attributes.position.needsUpdate=trG.attributes.color.needsUpdate=true;}}

/* ---------- Switch mountain ---------- */
let themed=null;
function setCourse(mi,mode,seed){clearWorld();if(mode==='hub')hubCourse();else newCourse(mi,mode,seed);const m=C.m;trP.fill(0);trG.attributes.position.needsUpdate=true;
  if(themed!==m){themed=m;const sd=new T.Vector3(...m.sun).normalize();buildFar(m);buildProtos();for(const k of['top','mid','hor'])skyU[k].value.set(m[k]);skyU.sunC.value.set(m.sunC);skyU.sun.value.copy(sd);skyU.cloud.value=m.cloud;skyU.stars.value=m.stars||0;skyU.aur.value=m.aurora||0;
    scene.fog.color.set(m.fog);scene.fog.far=viewN*CH-30;sun.color.set(m.sunC);sun.intensity=m.sunI;hemi.color.set(m.sky);hemi.groundColor.set(m.gnd);hemi.intensity=m.hemi*(FX.ok?.42:1);sun.intensity=m.sunI*(FX.ok?1.32:1);snowU.uShade.value.set(m.gnd);matPatch.color.set(m.snow);const cu=cloudM.uniforms;cu.sun.value.copy(sd);cu.sunC.value.set(m.sunC).multiplyScalar(.55+m.sunI*.34);cu.amb.value.set(m.mid).lerp(new T.Color(m.sky),.5).multiplyScalar(.35+m.hemi*.4);cu.hor.value.set(m.hor);cu.cov.value=m.cov;clouds(1);bakeEnv(m);matSnow.color.set(m.snow);snowU.uSun.value.copy(sd);snowU.uSunC.value.set(m.sunC);snowU.uLava.value=m.lava||0;
    flakes.geometry.setDrawRange(0,FN*m.fall|0);petals.visible=!!(m.petals||m.embers);petals.material.uniforms.col.value.set(m.embers?'#ff8a3c':'#ff9fc0');petals.material.uniforms.sz.value=m.embers?.09:.17;petals.material.uniforms.sq.value=m.embers?0:1;lampPts.visible=!!m.lamps;lampPts.material.color.set(m.village?'#ffb04a':'#4fd8ff');}
  hKey.fill(1e9);snowU.uOn.value=0;snowU.uHub.value=mode==='hub'?1:0;snowU.uRot.value.set(1,0);trD=1e6;mode==='hub'?raiseHub():streamWorld(0,1);}
