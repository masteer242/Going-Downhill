/* Going Downhill: the villagers and the finish-line crowd.
   Everyone shares four sculpted bodies. Each person's bones are worked out here and stored as one row of a small
   texture; the graphics card then bends all the bodies at once, so a crowd costs a handful of draw calls. */
const pickOf=(a,r)=>a[Math.min(a.length-1,r*a.length|0)];
const FROW=51,FKIND=[7,8,9,10],FPIV=k=>{const n=SH[0]-NARROW[k],P=[[0,1.065,0],[0,1.135,0],[0,HB,0]];for(const e of[1,-1])P.push([e*n,SH[1],0],[e*(n+AD[0]*UA),SH[1]+AD[1]*UA,0],[e*(n+AD[0]*(UA+FA)),SH[1]+AD[1]*(UA+FA),0],[e*HIP[0],HIP[1],0],[e*(HIP[0]+LGD[0]*.44),HIP[1]+LGD[1]*.44,0],[e*ANK[0],ANK[1],0]);return P;},FPAR=[-1,0,1,1,3,4,0,6,7,1,9,10,0,12,13];
const FOLKV=`uniform highp sampler2D uFolk;attribute float aSlot;attribute vec4 skinIndex;attribute vec4 skinWeight;
mat4 fBone(float i){int x=int(i+.5)*3,y=int(aSlot+.5);vec4 a=texelFetch(uFolk,ivec2(x,y),0),b=texelFetch(uFolk,ivec2(x+1,y),0),c=texelFetch(uFolk,ivec2(x+2,y),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
mat4 folkM(){return fBone(skinIndex.x)*skinWeight.x+fBone(skinIndex.y)*skinWeight.y+fBone(skinIndex.z)*skinWeight.z+fBone(skinIndex.w)*skinWeight.w;}
`;
function folkMat(tex,kind){const m=personMat({kind:kind===8||kind===9?1:0,skin:'#fff',jacket:'#fff',pants:'#fff',glove:'#2b2622',boot:'#4a3a2b',helm:'#fff',lens:'#fff',pack:'#3a3f49',neck:'#fff',hair:'#fff',wool:'#fff',wool2:'#fff',accent:'#e9ecf0'},false),was=m.onBeforeCompile;
  m.onBeforeCompile=s=>{was(s);s.uniforms.uFolk={value:tex};
   s.vertexShader=s.vertexShader.replace('attribute vec4 aQ;',FOLKV+'flat varying float vSlot;attribute vec4 aQ;').replace('#include <beginnormal_vertex>','mat4 fM=folkM();vSlot=aSlot;\n#include <beginnormal_vertex>\nobjectNormal=mat3(fM)*objectNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(fM*vec4(transformed,1.)).xyz;').replace('vRR=normalMatrix;','vRR=normalMatrix*mat3(fM);');
   s.fragmentShader=s.fragmentShader.replace('uniform vec3 uAcc;','uniform vec3 uAcc;uniform highp sampler2D uFolk;flat varying float vSlot;vec4 fTx(int k){return texelFetch(uFolk,ivec2(45+k,int(vSlot+.5)),0);}').replace('vec3 col=uK[int(id)];','vec3 col=kk(id);').replace('mix(uK[1],vec3(.02),.72)','col*.62').replace(/uK\[1\]/g,'kk(1.)').replace(/uK\[13\]/g,'kk(13.)').replace('float gRg,gMt','vec3 kk(float i){return i<.5?fTx(0).rgb:i<1.5?fTx(1).rgb:i<2.5?fTx(2).rgb:i<9.5?uK[int(i)]:i<10.5?fTx(5).rgb:i<11.5?fTx(4).rgb:i<12.5?fTx(3).rgb:fTx(5).rgb;}float gRg,gMt')
    // eyes, lids and brows: these people wear no goggles
    .replace("gRg=mix(.56,.43,nose",`if(p.z<-.04){vec2 e=vec2(abs(p.x)-.0315,H0-.1125);float op=1.-fTx(0).a,l=length(vec2(e.x/.0128,(e.y+.012*e.x*sign(e.x)*0.)/(.0053*op+.0008))),w=smoothstep(1.08,.92,l);col*=1.-.3*smoothstep(2.6,1.,length(vec2(e.x/.0135,e.y/.0085)));vec3 ey=mix(vec3(.62,.6,.58),fTx(4).rgb*.5+vec3(.03,.035,.04),smoothstep(.0056,.0049,length(e)));ey=mix(ey,vec3(.004),smoothstep(.0027,.0022,length(e)));ey=mix(ey,vec3(.9),smoothstep(.0014,.001,length(e-vec2(-.002,.002))));col=mix(col,ey*(.72+.28*smoothstep(.004,-.001,e.y)),w);col=mix(col,vec3(.02,.014,.012),smoothstep(.3,.12,abs(l-1.1))*step(-.0005,e.y)*.85);
float br=smoothstep(.0032,.0018,abs(e.y-.0175+e.x*e.x*16.))*smoothstep(.0175,.0145,abs(e.x-.001));col=mix(col,fTx(4).rgb*.55,br*.8);}gRg=mix(.56,.43,nose`)
    .replace(KEEP,'');};
  m.customProgramCacheKey=()=>'folk';return m;}
function folkDepth(tex){const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});m.onBeforeCompile=s=>{s.uniforms.uFolk={value:tex};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+FOLKV).replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(folkM()*vec4(transformed,1.)).xyz;');};m.customProgramCacheKey=()=>'folkD';return m;}
/* arms per pose: [forward, out, elbow, turned in] right then left, then head pitch, chest pitch */
const FACT={idle:[.04,.15,.28,.1,.0,.17,.22,.1,0,0],chat:[.38,.2,1.25,.35,.02,.16,.3,.1,0,.02],phone:[.62,.12,1.72,.45,.05,.16,.3,.1,.42,.04],pocket:[-.12,.26,.95,.75,-.12,.26,.95,.75,.03,-.02],wave:[2.75,.35,.45,0,.0,.16,.25,.1,-.05,0],clap:[.95,.16,1.05,.42,.95,.16,1.05,.42,-.03,.03],cheer:[2.7,.25,.35,0,2.7,.25,.35,0,-.12,-.04],walk:[0,.13,.5,.08,0,.13,.5,.08,.02,.05]};
const _fq=new T.Quaternion(),_fa=new T.Quaternion(),_fX=new T.Vector3(1,0,0),_fY=new T.Vector3(0,1,0),_fZ=new T.Vector3(0,0,1),_fM=Array.from({length:15},()=>new T.Matrix4()),_fL=new T.Matrix4(),_fR=new T.Matrix4(),_fp=new T.Vector3(),_fs=new T.Vector3();
class Folk{
  constructor(ps,nearD){this.ps=ps;this.nearD=nearD;this.g=new T.Group();this.g.visible=false;scene.add(this.g);const n=ps.length,r=rngOf(77),D=this.D=new Float32Array(FROW*n*4);this.tex=new T.DataTexture(D,FROW,n,T.RGBAFormat,T.FloatType);this.last=0;
   const skin=['#e8b894','#d9a07c','#c68a62','#8a5638','#5e3a26','#f0c6a8'],jk=['#b23340','#c98f1f','#27539f','#2f7d54','#d6d9de','#5b3f8c','#c2622a','#1f7f8e','#2a3040','#7d2f55'],pt=['#262b36','#3a4150','#4b4238','#20242b','#5a5f69'],ht=['#d9a02c','#b23a3a','#e8e4da','#2c4a7c','#3b6b4d','#8c3f6d','#2b2f38'],hr=['#2a1c12','#4a2f1b','#8a5c2e','#14100d','#b08a4e'];
   this.meshes=[];this.byKind={};ps.forEach((q,i)=>{const k=q.kind=FKIND[(i*7+(i/4|0))%4];(this.byKind[k]||(this.byKind[k]=[])).push(i);q.i=i;q.s=k===10?r(.8,.88):k===8?r(.9,.97):k===9?r(.95,1):r(.97,1.05);q.ph=r();q.yaw=0;q.pit=0;q.v=0;q.pose=FACT[q.act].slice();q.bl=r(1,5);
     const C_=[pickOf(skin,r()),pickOf(jk,r()),pickOf(pt,r()),pickOf(ht,r()),k===9&&r()<.6?'#8d8a86':pickOf(hr,r()),pickOf(ht,r())];C_.forEach((c,j)=>{const o=(i*FROW+45+j)*4;_c.set(c);D[o]=_c.r;D[o+1]=_c.g;D[o+2]=_c.b;D[o+3]=0;});});
   const dm=folkDepth(this.tex);for(const k of FKIND){const n_=(this.byKind[k]||[]).length;if(!n_)continue;const mat=folkMat(this.tex,k),L=[1,2,3].map(lod=>{const m=new T.InstancedMesh(new T.BufferGeometry(),mat,n_);m.customDepthMaterial=dm;m.castShadow=true;m.receiveShadow=lod<3;m.frustumCulled=false;m.count=0;m.visible=false;m.userData.lod=lod;for(let i=0;i<n_;i++)m.setMatrixAt(i,_fL.identity());this.g.add(m);return m;});this.meshes.push([k,L]);}
   this.piv={};for(const k of FKIND)this.piv[k]=FPIV(k);}
  /* a distance version appears once its body has been sculpted; until then the next coarser one stands in */
  dress(m,k){const lod=m.userData.lod,src=bodyCache[k*4+lod];if(!src)return false;const g=m.geometry;for(const a of['position','normal','aP','aQ','skinIndex','skinWeight'])g.setAttribute(a,src.attributes[a]);g.setIndex(src.index);const a=new T.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count),1);a.setUsage(T.DynamicDrawUsage);g.setAttribute('aSlot',a);m.userData.ok=1;return true;}
  tick(t,pl){const dt=clamp(t-this.last,0,.1);this.last=t;const f=FX.q>1?1.3:FX.q?1:.6;this.odd=(this.odd|0)+1;
   for(const[k,L]of this.meshes){for(const m of L){m.userData.ok||this.dress(m,k);m.count=0;}for(const i of this.byKind[k]){const q=this.ps[i],d=Math.hypot(q.x-cam.position.x,q.d+cam.position.z);let l=d<this.nearD*f?0:d<15*f?1:2;while(l<2&&!L[l].userData.ok)l++;if(!L[l].userData.ok)continue;const m=L[l];m.geometry.attributes.aSlot.array[m.count++]=i;if(d<45||(i+this.odd)%3===0)this.pose(q,t,dt*(d<45?1:3),pl,d);}
    for(const m of L){m.visible=m.count>0;if(m.count)m.geometry.attributes.aSlot.needsUpdate=true;}}
   this.tex.needsUpdate=true;}
  pose(q,t,dt,pl,cd){const P=this.piv[q.kind],D=this.D,s=q.s,w=dt>0?clamp((q.go||0)/dt,0,2.2)/s:0;q.v+=(w-q.v)*(1-Math.exp(-6*dt));const mv=clamp(q.v/.35,0,1),T1=FACT[mv>.5?'walk':q.act],ez=1-Math.exp(-7*dt),A=q.pose;for(let i=0;i<10;i++)A[i]+=(T1[i]-A[i])*ez;
   // walking: a planted foot slides back exactly as fast as the body moves on
   const hs=.12+.18*q.v,cyc=2*hs/.6;q.ph=(q.ph+(q.go||0)/s/cyc)%1;let hop=0;if(q.act==='cheer')hop=Math.max(0,Math.sin(t*(5+q.i%3)+q.p*3))*.16;
   const sway=(1-mv)*Math.sin(t*.55+q.p)*.022,br=Math.sin(t*1.7+q.p*2)*.012,dip=.012+(q.act==='cheer'?.03*(1-hop/.16):0);
   let reach=9;for(const o of[0,.5]){const c=(q.ph+o)%1;if(c<.6){const z=hs*(1-2*c/.6)*(c>.42?1-(c-.42)*1.2:1);reach=Math.min(reach,Math.sqrt(.7656-z*z));}}const py=lerp(1.065-dip,reach+.189,mv);
   // look at the player when they come near
   let wy=Math.sin(t*.4+q.p*2)*.35*(1-mv),wp=A[8];if(pl){const dx=pl.x-q.x,dd=pl.d-q.d,L_=Math.hypot(dx,dd);if(L_<6){const y=adiff(Math.atan2(dx,dd),q.a);if(Math.abs(y)<1.7){wy=clamp(y,-1.05,1.05);wp=.04;}}}q.yaw+=(wy-q.yaw)*(1-Math.exp(-4*dt));q.pit+=(wp-q.pit)*(1-Math.exp(-4*dt));
   const chatK=q.act==='chat'&&mv<.5?1:0,R=[];
   const root=_fR.compose(_fp.set(q.x,q.y+(.0-.045)*s+hop*s,-q.d),_fq.setFromAxisAngle(_fY,-q.a),_fs.setScalar(s));
   const put=(b,qt,px=0,pyo=0,pz=0,sc=1)=>{const pr=FPAR[b],a=P[b],o=pr<0?[0,0,0]:P[pr];_fL.compose(_fp.set(a[0]-o[0]+px,a[1]-o[1]+pyo,a[2]-o[2]+pz),qt,_fs.setScalar(sc));_fM[b].multiplyMatrices(pr<0?root:_fM[pr],_fL);};
   const E=(x,y,z,o='XYZ')=>{_e.set(x,y,z,o);const u=_fq.setFromEuler(_e);_e.order='XYZ';return u;};
   put(0,E(0,mv*Math.sin(q.ph*TAU)*.1,sway*1.1),sway,py-1.065);
   put(1,E(-A[9]-br*.5,-mv*Math.sin(q.ph*TAU)*.19+chatK*Math.sin(t*.8+q.p)*.07,-sway*2.2));
   put(2,E(-q.pit+chatK*Math.sin(t*2.3+q.p)*.05-br,-q.yaw,Math.sin(t*.7+q.p)*.03,'YXZ'),0,0,0,q.kind===10?1.12:1);
   for(const h of[0,1]){const e=h?-1:1,b=3+h*6,o=h*4,sw=mv*Math.sin(q.ph*TAU+(h?0:Math.PI))*.42;let fx=A[o]+sw+br,out=A[o+1],el=A[o+2]+mv*Math.max(0,sw)*.5,yw=A[o+3];
    if(q.act==='chat'&&!h&&mv<.5){el+=Math.sin(t*2.6+q.p)*.28;yw+=Math.sin(t*1.9+q.p*2)*.25;}if(q.act==='wave'&&!h&&mv<.5)out+=Math.sin(t*7+q.p)*.28;if(q.act==='clap')yw+=.2*Math.sin(t*13+q.p*4);if(q.act==='cheer'){out+=.18*Math.sin(t*8+q.p+h);fx+=.2*Math.sin(t*(5+q.i%3)+q.p*3);}
    put(b,E(fx,e*yw,-e*(.6-out)));_fa.setFromAxisAngle(_fZ,e*.6);const u=_fq.setFromAxisAngle(_fX,el);u.premultiply(_fa);_fa.setFromAxisAngle(_fZ,-e*.6);u.multiply(_fa);put(b+1,u);put(b+2,_fq.identity());
    // legs: reach for a foot target, knee follows
    const c=(q.ph+(h?.5:0))%1;let fz=0,fy=0,ft=0;if(c<.6){fz=hs*(1-2*c/.6);ft=c>.42?-(c-.42)/.18*.35:0;}else{const v=(c-.6)/.4,k=v*v*(3-2*v);fz=-hs+2*hs*k;fy=Math.sin(Math.PI*v)*(.07+.05*q.v);ft=lerp(-.45,.18,k);}fz=fz*mv+(1-mv)*(h?-.035:.05);fy*=mv;ft*=mv;
    const dn=py-.04-(ANK[1]+fy)-(ft<0?-ft*.05:0),fw=fz,LL=.4425,l=Math.min(Math.hypot(dn,fw),LL*2-.0006),kn=Math.PI-Math.acos(clamp((2*LL*LL-l*l)/(2*LL*LL),-1,1)),th=Math.atan2(fw,dn)+kn/2,rl=-e*.055-sway*1.1;
    put(b+3,E(th,0,rl));put(b+4,E(-kn,0,0));put(b+5,E(kn-th+ft,-e*.12,-rl));}
   for(let b=0;b<15;b++){const m=_fM[b].elements,a=P[b],o=(q.i*FROW+b*3)*4;for(let r=0;r<3;r++){D[o+r*4]=m[r];D[o+r*4+1]=m[r+4];D[o+r*4+2]=m[r+8];D[o+r*4+3]=m[r+12]-m[r]*a[0]-m[r+4]*a[1]-m[r+8]*a[2];}}
   q.bl-=dt;if(q.bl<-.14)q.bl=rnd(1.8,5.5);D[(q.i*FROW+45)*4+3]=q.bl<0?Math.sin(Math.PI*clamp(-q.bl/.14,0,1)):0;}
}
/* sculpt the four bodies: coarse ones while loading, close-up ones quietly afterwards */
function folkPrep(){for(const k of FKIND)for(const l of[3,2])sculpt(l,k);FKIND.forEach((k,i)=>setTimeout(()=>sculpt(1,k),2500+i*700));}
