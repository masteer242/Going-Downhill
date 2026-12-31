/* Going Downhill: realistic people.
   Each garment is sculpted as a distance field (digital clay), turned into one smooth skin, and weighted to the skeleton.
   All sizes are metres in the bind pose: feet at y=.05 (ski top), arms 46 degrees out, facing -z. */
const SH=[.172,1.547],AD=[Math.sin(.6),-Math.cos(.6)],UA=.30,FA=.27,LGD=[Math.sin(.1),-Math.cos(.1)],HIP=[.1,1.025],HB=1.645; // shoulder, arm direction, arm lengths, leg direction, hip, head base
const len2=(a,b)=>Math.sqrt(a*a+b*b),len3=(a,b,c)=>Math.sqrt(a*a+b*b+c*c),smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;},smax=(a,b,k)=>-smin(-a,-b,k),st=(a,b,v)=>{v=(v-a)/(b-a);v=v<0?0:v>1?1:v;return v*v*(3-2*v);};
const ell=(x,y,z,a,b,c)=>{const k0=len3(x/a,y/b,z/c),k1=len3(x/(a*a),y/(b*b),z/(c*c));return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1;};
const cap3=(x,y,z,ax,ay,az,bx,by,bz,r0,r1)=>{const dx=bx-ax,dy=by-ay,dz=bz-az,px=x-ax,py=y-ay,pz=z-az;let t=(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz);t=t<0?0:t>1?1:t;return len3(px-dx*t,py-dy*t,pz-dz*t)-(r0+(r1-r0)*t);};
const rbox=(x,y,z,a,b,c,r)=>{const X=Math.abs(x)-a+r,Y=Math.abs(y)-b+r,Z=Math.abs(z)-c+r;return len3(Math.max(X,0),Math.max(Y,0),Math.max(Z,0))+Math.min(Math.max(X,Y,Z),0)-r;};
const n3=(x,y,z)=>.5*(noise(x+z*.71,y-z*.53)+noise(z*1.13-x*.37+7,y*.91+x*.29+3));
/* who is on the bench: 0 Robin, 1 Bobble Bea, 2 Retro Rita, 3 Pengwing (plush onesie), 4 Sir Slalom (plate armour), 5 Moon Unit (pressure suit), 6 The Yeti (fur suit),
   villagers: 7 man in a parka, 8 woman in a long coat, 9 older man with a beard, 10 teenager with a rucksack */
let VK=0;const KIND={robin:0,bea:1,rita:2,pen:3,knight:4,moon:5,yeti:6},NARROW=[0,.017,.014,.015,0,0,0,0,.017,0,.016],FEM=[0,1,1,1,0,0,0,0,1,0,0],BELT=[1,1,1,0,1,1,0],STRAP=[.0035,.0085,-.002,.0265,0,0,.044];
const shag=(x,y,z)=>.016*n3(x*34,y*13,z*34)+.006*Math.abs(Math.sin(y*40+5*n3(x*13,y*5,z*13)))*Math.sin(x*52+z*47);
const quilt=v=>.0115*(Math.pow(Math.abs(Math.sin(v*Math.PI/.074)),.55)-.45);
/* torso outline by height: half width, half depth, centre depth */
const TP=[[.98,.166,.118,.006],[1.05,.174,.13,.004],[1.13,.166,.126,.002],[1.22,.165,.127,0],[1.33,.174,.134,-.006],[1.43,.18,.132,-.006],[1.5,.176,.116,0],[1.545,.156,.1,.006],[1.585,.116,.086,.01],[1.625,.079,.077,.006],[1.68,.071,.073,-.002]];
const TPW=TP.map(q=>q.slice());TPW[0][1]=.176;TPW[1][1]=.18;TPW[2][1]=.163;TPW[3][1]=.15;TPW[3][2]=.114;TPW[4][1]=.16;TPW[4][2]=.122;TPW[5][1]=.172;TPW[5][2]=.124;TPW[6][2]=.108;
function torso(x,y,z){const TP_=FEM[VK]?TPW:TP;let i=0;while(i<TP_.length-2&&y>TP_[i+1][0])i++;const A=TP_[i],B=TP_[i+1];let t=(y-A[0])/(B[0]-A[0]);t=t<0?0:t>1?1:t;const s=t*t*(3-2*t),a=A[1]+(B[1]-A[1])*s,b=A[2]+(B[2]-A[2])*s,c=A[3]+(B[3]-A[3])*s,X=Math.abs(x)/a,Z=Math.abs(z-c)/b,p=2.35,l=Math.pow(Math.pow(X,p)+Math.pow(Z,p),1/p);return(l-1)*Math.min(a,b)*.92;}
const armT=(ax,y)=>(ax-SH[0])*AD[0]+(y-SH[1])*AD[1];
function sleeve(x,y,z){const ax=Math.abs(x),t=armT(ax,y),u=(ax-SH[0])*-AD[1]+(y-SH[1])*AD[0];let k=t<0?0:t>.57?.57:t;
  // deltoid, biceps and triceps, elbow, forearm, gathered cuff
  const r=.061+.006*Math.exp(-((k-.07)**2)/.005)-.009*st(.05,-.0,k)-.012*st(.1,.3,k)+.006*Math.exp(-((k-.37)**2)/.005)-.008*st(.42,.55,k),e=t-k,bend=.007*st(.2,.4,k);
  let d=len3(e*.8,u,(z+bend))-r;const w=Math.sign(x)*3.1;
  d+=.0042*Math.exp(-((t-.30)**2)/.0032)*Math.sin(t*128+u*30+w+z*22)+.003*Math.exp(-((t-.5)**2)/.0014)*Math.sin(t*165+z*30+w)+.0045*n3(t*13+w,u*17,z*17);if(VK===1||VK===8||VK===9)d-=quilt(t+.01)*st(.02,.08,t)*st(.57,.5,t)+.007;else if(VK===3){d-=.009;d=smin(d,rbox(t-.27,u-.078+.06*Math.abs(t-.2),z-.012,.215,.036,.0175,.017),.035);}else if(VK===5)d-=.017-.005*Math.sin(t*95)*Math.exp(-((t-.3)**2)/.0022)-.01*Math.exp(-((t-.19)**2)/.00006);else if(VK===6)d-=.016+shag(x,y,z);return smax(d,t-.555,.008);}
function jacket(x,y,z){let d=torso(x,y,z);const ax=Math.abs(x);
  d=FEM[VK]?smin(d,ell(ax-.073,y-1.385,z+.088,.07,.066,.058),.045):smin(d,ell(ax-.075,y-1.4,z+.075,.085,.07,.05),.05);if(VK===1||VK===8||VK===9){d-=(quilt(y-.978)+.009)*st(1.6,1.52,y);if(VK===9)d=smin(d,ell(x,y-1.14,z+.055,.165,.16,.135)-quilt(y-.978),.05);}else if(VK===3){d-=.01;d=smin(d,ell(x,y-1.17,z+.075,.13,.17,.09),.06);}else if(VK===5)d-=.026*st(1.62,1.52,y);else if(VK===6)d-=.02+shag(x,y,z);d=smin(d,ell(ax-.09,y-1.43,z-.085,.08,.1,.045),.05); // chest, shoulder blades
  d=smin(d,cap3(ax,y,z,.05,1.572,.012,.168,1.545,.004,.05,.054),.05);d=smin(d,sleeve(x,y,z),.052);const b=st(1.2,1.06,y);
  d+=(.0052*n3(x*9,y*8,z*9)+.0036*Math.sin(y*95+x*16+z*9+3*n3(x*5,y*3,z*5))*(.35*b+.65*Math.exp(-((y-1.2)**2)/.004)))*st(1.6,1.5,y);
  d-=.006*Math.exp(-((y-1.0)**2)/.0002); // elastic hem
  if(VK>6)d=smin(d,smax((len2(x/.197,(z-.006)/.15)-1)*.15,y-1.05,.05),.06);d=smax(d,(VK>6?.915:.978)-y,.008);d=smax(d,y-(VK===3||VK===6?1.605:1.668),.006);return smax(d,.057-len2(x,z)-Math.max(0,1.625-y)*3,.006);}
const legF=(ax,y)=>{const t=(ax-HIP[0])*LGD[0]+(y-HIP[1])*LGD[1];return[t,(ax-HIP[0])*-LGD[1]+(y-HIP[1])*LGD[0]];};
function trousers(x,y,z){const ax=Math.abs(x),[t,u]=legF(ax,y),k=t<0?0:t>.73?.73:t,w=Math.sign(x)*2.3;
  const r=.096-.026*st(.08,.42,k)+.006*Math.exp(-((k-.6)**2)/.012)+.006*st(.62,.73,k),kz=-.012*Math.exp(-((k-.44)**2)/.006)+.012*Math.exp(-((k-.57)**2)/.01)-.006*st(.05,.2,k)*st(.4,.25,k);const slim=VK===2?.009:VK===5?-.018+.004*Math.sin(t*88)*Math.exp(-((t-.44)**2)/.003):VK===6?-.018-shag(x,y,z):VK===3?-.012:VK===1?-.004:0;
  let d=len3((t-k)*.8,u-.004*st(.1,.3,k),z-kz)-r+slim*st(.0,.15,k)*st(.74,.6,k);d+=.0048*Math.exp(-((t-.46)**2)/.005)*Math.sin(t*105+u*28+z*18+w)+.0042*Math.exp(-((t-.69)**2)/.0025)*Math.sin(t*140+z*26+u*20+w)+.005*n3(t*10+w,u*13,z*13);
  let h=ell(x,y-1.0,z-.004,FEM[VK]?.174:.168,.115,.118);h=smin(h,ell(ax-.066,y-.965,z-.062,.082,.092,.07),.04);d=smin(d,h,.045);if(VK===3)d=smin(d,ell(x,y-.93+.35*(z-.13),z-.15,.055,.026,.085),.03);if(VK===6)d-=.012*st(.85,.95,y)+shag(x,y,z)*st(.85,.95,y);return smax(smax(d,y-1.075,.01),t-.742,.008);}
/* boots: foot space is measured from the ankle joint */
const ANK=[HIP[0]+LGD[0]*.88,HIP[1]+LGD[1]*.88];
function boot(x,y,z){const X=Math.abs(x)-ANK[0],Y=y-ANK[1],Z=z,s=Math.sign(x);const toe=st(-.08,-.21,Z);
  let foot=rbox(X+.004*s*0,Y+.024,Z+.056,.05-.006*toe,.042-.012*toe,.152,.03);foot=smin(foot,ell(X,Y-.0,Z+.02,.05,.055,.085),.03);
  const cz=Z+.034*(Y/.2),cr=len2(X/.92,cz*.94-.004)-(.061+.008*st(.02,.2,Y));let cuff=smax(smax(cr,Y-.215,.012),-.005-Y,.02);let d=smin(foot,cuff,.018);
  d-=.0028*st(.004,-.002,Math.abs(cr))*0;d+=.0032*Math.exp(-((Y-.052-.14*(-cz))**2)/.00002);d+=.0028*Math.exp(-((Y-.205)**2)/.00003);d+=.0026*Math.exp(-((Y+.02)**2)/.000012);
  let sole=rbox(X,Y+.062,Z+.055,.047,.011,.158,.006);sole=smax(sole,-(rbox(X,Y+.071,Z+.05,.06,.007,.035,.002)),.003);return Math.min(d,sole);}
function buckles(x,y,z){const X=Math.abs(x)-ANK[0],Y=y-ANK[1];let d=9;for(const[by,bz,l]of[[-.012,-.105,.03],[.012,-.062,.032],[.082,-.062,.034],[.142,-.07,.034]]){const zz=z-bz,yy=Y-by-zz*.12,sx=X-.012;d=Math.min(d,rbox(sx,yy,zz+.004,l+.012,.0065,.013,.003),rbox(sx-l*.7,yy+.002,zz+.004,.016,.010,.0165,.004));}return d;}
/* gloved fist closed round the pole */
const WR=[SH[0]+AD[0]*(UA+FA),SH[1]+AD[1]*(UA+FA)];
function glove(x,y,z){const ax=Math.abs(x),t=(ax-WR[0])*AD[0]+(y-WR[1])*AD[1],u=(ax-WR[0])*-AD[1]+(y-WR[1])*AD[0],s=Math.sign(x);
  let d=cap3(t,u,z,-.075,0,.004,-.01,0,0,.046,.037);d=smin(d,rbox(t-.036,u-.006,z-.002,.044,.026,.044,.02),.022);
  for(let i=0;i<4;i++){const zz=z+.034-i*.0225,tt=.058-Math.abs(i-1.3)*.0035;d=smin(d,cap3(t,u,zz,tt-.012,.026,0,tt+.018,.006,0,.0135,.0135),.008);d=smin(d,cap3(t,u,zz,tt+.018,.006,0,tt+.006,-.026,0,.0135,.012),.007);}
  d=smin(d,cap3(t,u,z,.006,-.012,-.042,.05,-.032,-.034,.0165,.0135),.012);d+=.0016*n3(t*42+s*5,u*42,z*42);d-=.004*Math.exp(-((t+.07)**2)/.00005);return smax(d,-.092-t,.006);}
/* face, neck */
function face(x,y,z){const Y=y-HB,ax=Math.abs(x),f=FEM[VK];let d=ell(x,Y-.145,z-.012,.076-.002*f,.1,.096);d=smin(d,ell(x,Y-.088,z+.028,.06-.003*f,.082,.064),.03);d=smin(d,ell(x,Y-.036-.003*f,z+.032,.05-.01*f,.034,.053),.024);d=smin(d,ell(x,Y-.012,z+.075,.021,.017,.017),.022);
  d=smin(d,ell(ax-.042,Y-.09,z+.062,.023,.02,.02),.022);d=smin(d,cap3(x,Y,z,0,.118,-.088,0,.079,-.114,.0085,.0125),.014);d=smin(d,ell(ax-.0115,Y-.0735,z+.103,.0085,.0075,.0105),.007);
  d=smin(d,ell(x,Y-.0475,z+.0885,.0235-.001*f,.0062+.001*f,.0095+.0012*f),.006);d=smin(d,ell(x,Y-.0365,z+.0865,.0195-.001*f,.0072+.0012*f,.0095+.0012*f),.006);d+=.0036*Math.exp(-((Y-.0425-5*ax*ax)**2)/.0000035)*st(.027,.018,ax)*st(-.07,-.085,z);d+=.0018*Math.exp(-((ax-.03-(.075-Y)*.25)**2)/.00002)*st(.09,.07,Y)*st(.035,.05,Y)*st(-.05,-.07,z);
  d=smin(d,cap3(x,Y,z,0,-.1,.018,0,.055,.014,.055-.009*f,.053-.008*f),.02);return smax(smax(d,-.09-Y,.004),smax(Y-.172,(z-.03)*st(.02,.05,Y)-.0*z-(1-st(.02,.05,Y))*.05,.004),.004);}
const helmO=(x,Y,z,g=0)=>ell(x,Y-.142,z-.012,.118+g,.131+g,.142+g);
function helmet(x,y,z){const Y=y-HB,ax=Math.abs(x);let o=helmO(x,Y,z);o-=.003*st(.012,.004,Math.abs(ax-.045-.01*st(.05,-.1,z)))*st(.19,.22,Y);
  const low=lerp(.178+.03*0,.052,st(-.055,-.012,z))+.022*st(.05,.12,z);let d=smax(o,low-Y,.009);
  for(const[vx,vz]of[[.026,-.04],[.026,.045],[.072,-.022],[.07,.055]])d=smax(d,-cap3(ax,Y,z,vx,.255-vx*.35,vz-.017,vx*1.08,.262-vx*.35-Math.abs(vz)*.12,vz+.02,.0085,.0085)+.001,.003);
  d=smin(d,rbox(x,Y-.186,z+.124,.05,.005,.013,.004),.012);return d;}
const pads=(x,y,z)=>{const Y=y-HB,ax=Math.abs(x);let d=ell(ax-.096,Y-.085,z-.004,.019,.05,.042);d=Math.min(d,cap3(ax,Y,z,.09,.045,-.006,.034,-.012,-.03,.0058,.0058),cap3(ax,Y,z,.034,-.012,-.03,0,-.016,-.034,.0066,.008));return d;};
/* ---- hats and hair ---- */
const headO=(x,Y,z,g=0)=>ell(x,Y-.145,z-.01,.094+g,.121+g,.113+g);
function hat(x,y,z){const Y=y-HB,ax=Math.abs(x),an=Math.atan2(x,z-.01);let o=headO(x,Y-.012*st(.2,.3,Y),z);const low=lerp(.178,.055,st(-.07,.0,z))+.0*ax,h=Y-low;
  const rib=st(.055,.047,h);o-=rib*(.0095+.0022*Math.cos(an*46))+(1-rib)*(.0022*Math.cos(an*30)*st(.27,.2,Y)+.0);o+=.0045*Math.exp(-((h-.052)**2)/.00002)+.004*n3(x*14,Y*14,z*14)*(1-rib)*st(.19,.24,Y);
  let d=smax(o,-h,.008);return VK>6?d:smax(d,-(headO(x,Y,z,-.009)),.003);}
const pom=(x,y,z)=>{const X=x+.006,Y=y-HB-(VK>6?.292:.302),Z=z-.022,l=len3(X,Y,Z)||1;return l-.044-.0065*Math.sin(X/l*17+Z*60)*Math.sin(Y/l*19+X*70)*Math.sin(Z/l*16+Y*50)-.006*n3(X*60,Y*60,Z*60);};
function hairB(x,y,z){const Y=y-HB,ax=Math.abs(x);let d=headO(x,Y,z,-.004);d=smax(d,-(z+.012+.25*(Y-.1)),.012);d=smax(d,Y-.13,.01);d=smax(d,.015-Y-.0*z,.02); // under the hat
  const s=Math.sign(x);for(let i=0;i<15;i++){const t=i/14,a=t<.56?t/.56:1,b=t<.56?0:(t-.56)/.44,px=.076+.023*a+.006*b*s,py=HB+.045-.14*a-.135*b,pz=.0-.108*a-.05*b,sz=1-.35*b*b,o=(i%2?1:-1)*.0062;d=smin(d,ell(ax-px-o,y-py,z-pz-.002,.0165*sz,.0185*sz,.0145*sz),.005);}
  d=smin(d,ell(ax-.105-.006*s,y-HB+.258,z+.166,.012,.026,.011),.006);return d;}
const bobbles=(x,y,z)=>{const s=Math.sign(x);return ell(Math.abs(x)-.105-.006*s,y-HB+.232,z+.163,.0165,.0085,.0155);};
const bandY=(Y,z)=>Y-(.196-.28*(z+.1));
function hairR(x,y,z){const Y=y-HB,ax=Math.abs(x),h=bandY(Y,z);let d=headO(x,Y-.006,z-.004,.016);
  d=smin(d,ell(ax-.076,Y-.085,z-.02,.062,.085,.066),.04);d=smin(d,ell(ax-.082,Y+.012,z-.022,.05,.075,.055),.04);d=smin(d,ell(x,Y-.05,z-.085,.09,.12,.055),.05);
  d+=.027*Math.exp(-((h/.024)**2))*st(.22,.15,Y-.0);
  const w=Math.sin(Y*62+Math.sin(x*48+z*31)*1.3)*Math.sin(ax*74+z*66+Y*18);d+=.0078*w+.0065*n3(x*22,Y*22,z*22);
  const op=smax(smax(z+.03,ax-(.074-.02*st(.1,-.05,Y)),.02),Y-.19,.018);d=smax(d,-op,.012);return smax(d,-(headO(x,Y,z,-.016)),.004);}
function fringe(x,y,z){const Y=y-HB;let d=9;for(const[a,b,c,e]of[[-.052,.182,-.02,.150],[-.03,.192,.012,.17],[.0,.198,.04,.176],[.035,.19,.066,.15]])d=Math.min(d,smin(cap3(x,Y,z,a,b,-.098,(a+c)/2,(b+e)/2+.008,-.112,.009,.0085),cap3(x,Y,z,(a+c)/2,(b+e)/2+.008,-.112,c,e+.022,-.104,.0085,.004),.006));return d+.0014*Math.sin(x*420+Y*260);}
const band=(x,y,z)=>{const Y=y-HB,h=bandY(Y,z);return smax(Math.abs(headO(x,Y,z,.0065))-.0062,Math.abs(h)-.0205,.004);};
function bumbag(x,y,z){const X=x-.05,k=X*X*2.2;let d=rbox(X,y-1.052+.004*Math.sin(X*30),z+.158-k,.088-.012*st(1.06,1.0,y),.042,.03,.02);d+=.0035*Math.exp(-((y-1.072)**2)/.000012)+.004*n3(x*22,y*22,z*22);return d;}
/* ---- costume heads: a soft hood with the wearer's own face showing ---- */
function hood(x,y,z){const Y=y-HB,ax=Math.abs(x),yt=VK===6;let d=headO(x,Y,z,yt?.026:.02);d=smin(d,smax(len2(x*.95,z-.012)-(.092+.02*st(.0,-.08,Y)),Math.abs(Y+.02)-.075,.012),.03);
  if(yt){d-=shag(x,y,z)*1.1+.006;}else d=smin(d,cap3(x,Y,z,0,.272,.02,.004,.318,.052,.02,.006),.02);
  const q=len2(x/.071,(Y-.098)/(yt?.085:.08)),op=smax((q-1)*.07,z+.012,.012);const rim=(1-st(.0,.02,Math.abs(q-1.18)*.07))*.006*(z<-.01?1:0);d=smax(d-rim,-op,.012);return smax(d,-(headO(x,Y,z,-.006)),.004);}
const beak=(x,y,z)=>{const Y=y-HB,s=st(-.08,-.215,z);return smin(ell(x,Y-.213+.13*(z+.1)*-1*0+.03*s,z+.15,.043-.012*s,.0145,.078),ell(x,Y-.196+.03*s,z+.14,.036-.01*s,.01,.062),.004);};
const eyes=(x,y,z)=>ell(Math.abs(x)-.06,y-HB-.232,z+.0905,.02,.0225,.0165);
const horns=(x,y,z)=>{const Y=y-HB,ax=Math.abs(x),s=x>0?1:.93;let d=cap3(ax,Y,z,.075,.215,.01,.135,.262*s,.004,.03,.024);d=smin(d,cap3(ax,Y,z,.135,.262*s,.004,.166,.318*s,-.012,.024,.015),.012);d=smin(d,cap3(ax,Y,z,.166,.318*s,-.012,.163,.378*s,-.034,.015,.004),.01);d+=.0016*Math.sin((ax+Y)*230);
  return Math.min(d,cap3(ax,Y,z,.03,.205,-.122,.028,.168,-.138,.0095,.002));};
function beard(x,y,z){const Y=y-HB,ax=Math.abs(x);let d=ell(x,Y-.026,z+.055,.06,.058,.052);d=smin(d,ell(x,Y+.03,z+.068,.036,.05,.034),.03);d=smin(d,cap3(ax,Y,z,.004,.0625,-.104,.032,.046,-.092,.0075,.0085),.008);d+=.0055*Math.sin(x*150+Y*36+3*n3(x*30,Y*20,z*30))*n3(x*60,Y*26,z*60)+.003*Math.sin(x*110+z*90);
  d=smax(d,-(ell(x,Y-.0425,z+.1,.021,.0085,.03)),.004);return smax(d,Y-.075-ax*.35,.012);}
/* ---- plate armour ---- */
const lame=(v,n)=>{v*=n;v-=Math.floor(v);return .0068*(v<.62?v/.62:st(1,.62,v));};
function cuirass(x,y,z){const ax=Math.abs(x);let d=torso(x,y,z)-.019-.013*Math.exp(-((x/.035)**2))*st(0,-.08,z)-.008*st(1.12,1.1,y);d=smin(d,ell(ax-.07,y-1.39,z+.09,.09,.085,.062),.05);d=smax(d,y-1.515-.25*ax,.008);d=smax(d,1.095-y,.006);d=smax(d,-(ell(ax-.232,y-1.47,z,.085,.13,.15)),.012);d-=.004*Math.exp(-((y-1.502-.25*ax)**2)/.00004);
  const f=(1.1-y)/.15;let k=torso(x,Math.max(y,1.0),z)-.02-.03*f-lame(1.1-y,15);k=smax(smax(k,y-1.105,.005),.952-y-.045*Math.exp(-((x/.05)**2)),.006);return Math.min(d,k);}
function pauldron(x,y,z){const ax=Math.abs(x),t=armT(ax,y),u=(ax-SH[0])*-AD[1]+(y-SH[1])*AD[0];let d=ell(t-.025,u-.004,z,.118,.092,.1)-lame(t+.02,17);d=smax(d,t-.135,.006);d=smax(d,-t-.05,.012);d=smax(d,-(ell(t-.06,u+.09,z,.12,.075,.075)),.01);return d;}
function armplate(x,y,z){const ax=Math.abs(x),t=armT(ax,y),u=(ax-SH[0])*-AD[1]+(y-SH[1])*AD[0],R=len2(u,z+.005);let d=smax(R-(.066-.02*(t-.15)),Math.abs(t-.195)-.052,.006);d=Math.min(d,smax(R-(.0665-.05*(t-.34)-.004*Math.exp(-((t-.365)**2)/.00005)),Math.abs(t-.435)-.082,.006));let c=ell(t-.3,u,z-.002,.052,.067,.066);c=smax(c,-(ell(t-.3,u,z+.07,.045,.05,.03)),.008);d=Math.min(d,c,ell(t-.3,u-.05,z-.012,.036,.034,.05));
  const T_=t-.57;return Math.min(d,smax(R-(.05+.16*Math.max(0,-T_)),Math.abs(T_+.035)-.035,.005));}
function legplate(x,y,z){const ax=Math.abs(x),[t,u]=legF(ax,y),R=len2(u,z+.004);let d=smax(R-(.1-.085*(t-.12)+.004*Math.exp(-((t-.35)**2)/.00006)),Math.abs(t-.245)-.115,.007);d=smax(d,-(ell(t-.13,u+.1,z,.12,.05,.1)),.01);const zg=z+.012*Math.exp(-((t-.44)**2)/.006)-.012*Math.exp(-((t-.57)**2)/.01);d=Math.min(d,smax(len2(u,zg)-(.0835+.012*Math.exp(-((t-.57)**2)/.008))-.008*Math.exp(-((u/.02)**2))*st(0,-.05,z),Math.abs(t-.615)-.105,.007));
  let k=ell(t-.44,u,z+.028,.064,.083,.075)-.006*Math.exp(-((u/.018)**2))*st(0,-.05,z);k=Math.min(k,ell(t-.44,u-.075,z+.012,.05,.024,.05));k=smax(k,z-.02,.01);return Math.min(d,k);}
function helm4(x,y,z){const Y=y-HB,ax=Math.abs(x);let d=ell(x,Y-.142,z-.008,.112,.142,.135);d-=.012*Math.exp(-((x/.011)**2))*st(.15,.22,Y);let v=ell(x,Y-.118,z+.075,.092,.1,.1);v=smin(v,ell(x,Y-.105,z+.135,.032,.075,.055),.05);d=smin(d,v,.02);d=smin(d,smax(len2(x,z+.012)-(.092+.05*st(.0,-.08,Y)),Math.abs(Y+.01)-.075,.008),.03);
  d-=.0035*Math.exp(-((Y-.04)**2)/.00002);const h=Y-.158-.006*Math.cos(ax*20);d=smax(d,-smax(Math.abs(h)-.0062,smax(z+.045,ax-.1,.002),.002),.002);d-=.004*Math.exp(-((Math.abs(h)-.012)**2)/.00001)*st(-.04,-.06,z);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)d=smax(d,-(ell(ax-.028-j*.018,Y-.108+i*.021,z+.16,.0048,.0066,.06)),.002);return smin(d,ell(ax-.11,Y-.13,z-.0,.012,.02,.02),.006);}
function plume(x,y,z){const Y=y-HB;let d=9;for(let i=0;i<9;i++){const t=i/8,a=t*2.05;d=smin(d,ell(x,Y-.285-.075*Math.sin(a+.35)+.09*t*t,z-.02-.155*(1-Math.cos(a))*.75,.021+.01*Math.sin(t*3.1),.04-.012*t,.036),.02);}return d+.009*Math.sin(z*105+Y*60+Math.sin(x*90))*Math.sin(x*120+Y*24)+.004*n3(x*70,Y*40,z*40);}
/* ---- pressure suit ---- */
const domeO=(x,Y,z,g=0)=>ell(x,Y-.128,z-.004,.158+g,.168+g,.166+g),port=(x,Y)=>(len2(x/.122,(Y-.138)/.1)-1)*.1;
const dome=(x,y,z)=>{const Y=y-HB,q=smax(port(x,Y),z+.045,.01);let d=domeO(x,Y,z)-.008*(1-st(.0,.02,Math.abs(port(x,Y)-.012)))*(z<-.03?1:0);d=smax(d,-q,.006);d=smax(d,-.028-Y,.006);d=smin(d,smax(len2(Y-.135,z-.01)-.045,Math.abs(Math.abs(x)-.158)-.014,.006),.006);return d;};
const visor5=(x,y,z)=>{const Y=y-HB;return smax(smax(domeO(x,Y,z,-.007),port(x,Y)-.008,.003),z+.03,.004);};
const neckring=(x,y,z)=>{const R=len2(x,z-.004);return Math.min(rbox(R-.118,y-1.607,0,.016,.017,.1,.006),rbox(R-.132,y-1.585,0,.012,.008,.1,.004));};
const lifepack=(x,y,z)=>{let d=rbox(x,y-1.33,z-.235,.158,.235,.082,.03);d=smax(d,-(rbox(x,y-1.4,z-.32,.105,.002,.01,.001)),.003);d=smin(d,rbox(x,y-1.2,z-.312,.1,.07,.02,.012),.008);d=Math.min(d,cap3(Math.abs(x),y,z,.09,1.1,.24,.09,1.52,.24,.0,.0)-.05*0-.02);return d+.0025*n3(x*18,y*18,z*18);};
const chestbox=(x,y,z)=>smax(rbox(x,y-1.345,z+.2,.088,.055,.034,.01),-(rbox(x,y-1.375,z+.236,.066,.012,.006,.002)),.002);
const knobs=(x,y,z)=>{let d=9;for(const a of[-.055,-.018,.02,.058])d=Math.min(d,smax(len2(x-a,y-1.332)-.0105,Math.abs(z+.237)-.012,.003));return d;};
const hoses=(x,y,z)=>{const ax=Math.abs(x);let d=cap3(ax,y,z,.078,1.325,-.195,.15,1.27,-.165,.0155,.0155);d=smin(d,cap3(ax,y,z,.15,1.27,-.165,.205,1.24,-.02,.0155,.0155),.01);d=smin(d,cap3(ax,y,z,.205,1.24,-.02,.15,1.26,.19,.0155,.0155),.01);return d+.0022*Math.sin((ax*1.2+z)*330);};
const gogC=(x,Y,z,g)=>ell(x,Y-.128,z+.01,.098+g,.058+g*.8,.118+g);
function gogFrame(x,y,z){const Y=y-HB,ax=Math.abs(x);let d=smax(gogC(x,Y,z,.0025),z+.05,.005);d=smax(d,-(gogC(x,Y,z,-.028)),.004);d=smax(d,-(ell(x,Y-.128,z+.13,.086,.0435,.056)),.004);d=smax(d,-(ell(x,Y-.082,z+.13,.021,.026,.05)),.01);
  // strap round the helmet
  const s=Math.abs(VK?headO(x,Y,z,STRAP[VK]):helmO(x,Y,z,.0035))-(VK&&VK!==2?.0085:.0026);return Math.min(d,smax(s,Math.abs(Y-.13-.02*st(-.05,.12,z))-.017,.002)+Math.max(0,-z-.05));}
const lens=(x,y,z)=>{const Y=y-HB;return smax(smax(gogC(x,Y,z,-.0005),ell(x,Y-.128,z+.13,.0885,.046,.06),.003),-(ell(x,Y-.08,z+.13,.02,.025,.05)),.006);};
const gaiter=(x,y,z)=>{const Y=y-HB;let d=len2(x,z-.004)-(.066+.007*st(0,-.05,Y))+.0045*Math.sin(Y*150+x*24+z*10)+.004*n3(x*18,Y*20,z*18);return smax(smax(d,Y-.012+z*.12,.008),-.07-Y,.004);};
/* rucksack, worn slightly off centre, with straps that follow the jacket */
function pack(x,y,z){const X=x-.012+(y-1.3)*.03;let d=rbox(X,y-1.29,z-.19-.03*st(1.45,1.1,y),.125-.02*st(1.35,1.5,y),.195,.068,.045);d=smin(d,rbox(X,y-1.215,z-.27,.088,.085,.026,.022),.014);d=smin(d,rbox(X,y-1.468,z-.185,.108,.034,.075,.03),.012);
  d+=.004*Math.exp(-((y-1.432)**2)/.00003);d+=.0045*n3(x*15,y*15,z*15);return d;}
function straps(x,y,z){const j=jacket(x,y,z),ax=Math.abs(x+.004);const s=Math.abs(j-.0062)-.0058,front=z<.02,w=.021;let a=smax(s,Math.abs(ax-.098-.02*st(1.45,1.1,y)*(front?1:-.4))-w,.003);a=smax(a,1.12-y,.004);a=smax(a,y-1.585,.004);if(!front)a=smax(a,1.44-y,.004);
  let b=smax(s,Math.abs(y-1.385)-.008,.002);b=smax(smax(b,ax-.1,.002),z,.004);let c=smax(Math.abs(j-.0065)-.005,Math.abs(y-1.062)-.018,.003);return Math.min(a,b,c);}
const buck=(x,y,z)=>Math.min(rbox(x,y-1.385,z+.1435,.017,.012,.006,.003),rbox(x,y-1.062,z+.137,.026,.019,.008,.004),rbox(Math.abs(x+.004)-.112,y-1.2,z+.128,.024,.007,.006,.002));

/* ---------- Clay to mesh: naive surface nets, skipping empty space ---------- */
function nets(f,lo,hi,h){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+2),[nx,ny,nz]=n,V=new Float32Array(nx*ny*nz),B=5;
  for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){const c=f(lo[0]+(i+B/2-.5)*h,lo[1]+(j+B/2-.5)*h,lo[2]+(k+B/2-.5)*h),skip=Math.abs(c)>h*B*1.5,I=Math.min(nx,i+B),J=Math.min(ny,j+B),K=Math.min(nz,k+B);for(let c2=k;c2<K;c2++)for(let b=j;b<J;b++)for(let a=i;a<I;a++)V[(c2*ny+b)*nx+a]=skip?c:f(lo[0]+a*h,lo[1]+b*h,lo[2]+c2*h);}
  const id=new Int32Array(nx*ny*nz).fill(-1),P_=[],I_=[],at=(a,b,c)=>(c*ny+b)*nx+a;
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=at(i,j,k);let m=0,x=0,y=0,z=0,c=0;const v=[V[o],V[o+1],V[o+nx],V[o+nx+1],V[o+nx*ny],V[o+nx*ny+1],V[o+nx*ny+nx],V[o+nx*ny+nx+1]];for(let q=0;q<8;q++)if(v[q]<0)m|=1<<q;if(!m||m===255)continue;
    for(let a=0;a<8;a++)for(const s of[1,2,4]){const b=a|s;if(b===a||(v[a]<0)===(v[b]<0))continue;const t=v[a]/(v[a]-v[b]);x+=(a&1)+(s===1?t:0);y+=(a>>1&1)+(s===2?t:0);z+=(a>>2&1)+(s===4?t:0);c++;}
    id[o]=P_.length/3;P_.push(lo[0]+(i+x/c)*h,lo[1]+(j+y/c)*h,lo[2]+(k+z/c)*h);}
  const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I_.push(a,c,b,a,d,c):I_.push(a,b,c,a,c,d);};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=at(i,j,k),s=V[o]<0;if(s!==(V[o+1]<0))quad(id[o],id[o-nx],id[o-nx-nx*ny],id[o-nx*ny],!s);if(s!==(V[o+nx]<0))quad(id[o],id[o-nx*ny],id[o-1-nx*ny],id[o-1],!s);if(s!==(V[o+nx*ny]<0))quad(id[o],id[o-1],id[o-1-nx],id[o-nx],!s);}
  return[P_,I_];}

/* ---------- Skeleton weights. Bones: 0 hips 1 chest 2 head | right 3 upper arm 4 forearm 5 wrist 6 thigh 7 shin 8 foot | left 9..14 ---------- */
const side=x=>x>0?3:9;
const W={head:()=>[[2,1]],
 body(x,y,z){const ax=Math.abs(x),t=armT(ax,y),da=sleeve(x,y,z)-torso(x,y,z),w=st(.045,-.05,da)*st(-.045,.12,t)*st(.09,.16,ax+Math.max(0,t)*.5),f=st(UA-.06,UA+.06,t),s=side(x),r=[];if(w>0){r.push([s,w*(1-f)],[s+1,w*f]);}const u=1-w,p=st(1.24,1.03,y),h=st(1.61,1.67,y)*.35;r.push([0,u*p],[1,u*(1-p)*(1-h)],[2,u*(1-p)*h]);return r;},
 legs(x,y,z){const ax=Math.abs(x),[t]=legF(ax,y),w=st(-.075,.085,t),k=st(.44-.065,.44+.065,t),m=st(-.03,.03,x),r=[[0,1-w]];r.push([6,w*(1-k)*m],[7,w*k*m],[12,w*(1-k)*(1-m)],[13,w*k*(1-m)]);return r;},
 boot(x,y){const s=side(x)+4,k=st(.0,.11,y-ANK[1])*.92;return[[s,k],[s+1,1-k]];},
 glove(x,y){const ax=Math.abs(x),t=(ax-WR[0])*AD[0]+(y-WR[1])*AD[1],k=st(-.05,.015,t),s=side(x)+1;return[[s,1-k],[s+1,k]];},
 skirt(x,y,z){const f=st(1.06,.78,y)*.8,m=st(-.09,.09,x);return[[0,1-f],[6,f*m],[12,f*(1-m)]];},
 hood(x,y){const k=st(HB-.09,HB+.0,y);return[[1,1-k],[2,k]];},
 torso(x,y){const p=st(1.16,1.04,y);return[[0,p],[1,1-p]];},
 shoulder(x,y,z){const t=armT(Math.abs(x),y),k=.45+.4*st(-.02,.12,t);return[[1,1-k],[side(x),k]];},
 hair(x,y){const k=st(HB-.13,HB+.02,y);return[[1,1-k],[2,k]];},
 neck(x,y){const k=st(HB-.08,HB+.03,y);return[[1,1-k],[2,k]];}};
/* ---- what the villagers wear instead of ski kit ---- */
function mitt(x,y,z){const ax=Math.abs(x),t=armT(ax,y),u=(ax-SH[0])*-AD[1]+(y-SH[1])*AD[0];let d=ell(t-.648,u,z+.004,.066,.0235,.044);d=smin(d,cap3(t,u,z,.612,.0,-.026,.662,-.004,-.056,.0145,.0125),.014);return smin(d,smax(len2(u,z)-.037-.003*Math.sin(t*300),Math.abs(t-.578)-.03,.008),.012);}
function snowboot(x,y,z){const ax=Math.abs(x),t=(ax-HIP[0])*LGD[0]+(y-HIP[1])*LGD[1],u=(ax-HIP[0])*-LGD[1]+(y-HIP[1])*LGD[0];let d=smax(len2(u,z-.012)-(.066+.004*Math.sin(t*120)),Math.abs(t-.79)-.075,.012);d=smin(d,cap3(ax,y,z,ANK[0],.105,.03,ANK[0]+.006,.093,-.125,.052,.045),.04);const s=smax(ell(ax-ANK[0]-.003,y-.07,z+.045,.056,.2,.142),Math.abs(y-.071)-.022,.008);return Math.min(smax(d,.052-y,.006),s);}
const hairS=(x,y,z)=>{const Y=y-HB,ax=Math.abs(x);let d=headO(x,Y,z,-.007)+.0022*Math.sin(x*130+Y*50);d=smax(d,-(z+.022+.35*(Y-.1)),.01);d=smax(d,Y-.15,.01);return smax(d,.028+.05*st(.0,-.05,z)*0-Y,.014);};
function hairL(x,y,z){const Y=y-HB,ax=Math.abs(x);let d=headO(x,Y,z,-.003);d=smin(d,ell(ax-.055,Y-.0,z-.05,.05,.15,.05),.04);d=smin(d,ell(ax-.079,Y-.02,z+.012,.02,.12,.035),.02);d=smax(d,-(z+.05+.0*Y),.01);d=smax(d,Y-.16,.01);d+=.0035*Math.sin(ax*120+z*70+Y*14+2*n3(x*12,Y*6,z*12));return smax(d,-(ell(x,Y-.07,z+.06,.066,.13,.1)),.01);}
function scarf7(x,y,z){const Y=y-HB,an=Math.atan2(x,z);let d=len2(len2(x,z-.004)-(.083+.006*Math.sin(an*2+1)),(Y+.043+.008*Math.sin(an+.6))*.72)-.027;d+=.0055*Math.sin(Y*110+an*2.4)*st(-.09,-.05,Y);const q=rbox(x-.043-.02*(1.52-y),y-1.47,z+.166-.42*Math.max(0,y-1.47)-.02*(1.5-y),.036,.14,.0155,.013)*.9;return smin(d,q+.002*Math.sin(x*190),.02);}
function skirt(x,y,z){const f=st(1.06,.7,y),a=.182+.04*f,b=.137+.05*f;let d=(len2(x/a,(z-.004)/b)-1)*Math.min(a,b)*.95-quilt(y-.978)-.009;d=smax(d,y-1.07,.02);return smax(d,.7-y,.018);}
/* part: field, bounds, cell size, surface id, weights, hard shell? */
const PARTS=()=>[
 [jacket,[-.6,VK>6?.89:.95,-.22],[.6,1.69,.22],VK===1||VK===6||VK===8||VK===9?.0168:.0205,1,W.body,0],[trousers,[-.3,.27,-.17],[.3,1.1,.26],VK===6?.017:.0195,2,W.legs,0],
 ...(VK>6?[]:[[boot,[.1,.04,-.25],[.28,.385,.13],.0145,4,W.boot,1],[boot,[-.28,.04,-.25],[-.1,.385,.13],.0145,4,W.boot,1],
 [glove,[.41,.95,-.08],[.65,1.2,.08],.0105,3,W.glove,0],[glove,[-.65,.95,-.08],[-.41,1.2,.08],.0105,3,W.glove,0]]),
 ...(VK===4||VK===5?[]:[[face,[-.09,HB-.1,-.135],[.09,HB+.18,.09],.0076,0,W.neck,0]]),...(VK?[]:[[helmet,[-.13,HB+.02,-.155],[.13,HB+.29,.165],.0135,7,W.head,1],[pads,[-.13,HB-.04,-.06],[.13,HB+.15,.06],.011,6,W.head,0]]),
 ...(VK===4||VK===5||VK>6?[]:[[gogFrame,[-.125,HB+.05,-.145],[.125,HB+.2,.165],.0098,6,W.head,0],[lens,[-.105,HB+.06,-.145],[.1,HB+.19,-.06],.0072,8,W.head,1],...(VK>2?[]:[[gaiter,[-.09,HB-.08,-.09],[.09,HB+.035,.095],.0125,10,W.neck,0]])]),
 ...(VK>1&&VK!==10?[]:[[pack,[-.16,1.05,.08],[.18,1.53,.32],.02,9,()=>[[1,1]],0]]),
 ...(VK===1?[[hat,[-.115,HB+.03,-.13],[.115,HB+.29,.14],.0092,12,W.head,0],[pom,[-.065,HB+.24,-.04],[.06,HB+.36,.085],.0085,13,W.head,0],[hairB,[-.13,HB-.3,-.2],[.13,HB+.14,.135],.0092,11,W.hair,0],[bobbles,[.085,HB-.25,-.185],[.135,HB-.215,-.14],.0075,13,W.hair,0],[bobbles,[-.13,HB-.25,-.185],[-.08,HB-.215,-.14],.0075,13,W.hair,0]]:VK===2?[[hairR,[-.17,HB-.11,-.14],[.17,HB+.31,.18],.0118,11,W.head,0],[fringe,[-.075,HB+.13,-.13],[.085,HB+.22,-.08],.0072,11,W.head,0],[band,[-.12,HB+.11,-.13],[.12,HB+.24,.15],.0092,12,W.head,0],[bumbag,[-.06,.99,-.21],[.16,1.115,-.08],.0125,9,()=>[[0,1]],0]]:[]),
 ...(VK===3||VK===6?[[hood,[-.15,HB-.11,-.15],[.15,HB+.33,.17],VK===6?.0125:.0125,15,W.hood,0]]:[]),
 ...(VK===3?[[beak,[-.05,HB+.15,-.235],[.05,HB+.235,-.07],.0082,13,W.head,0],[eyes,[.035,HB+.205,-.11],[.085,HB+.26,-.07],.0075,17,W.head,0],[eyes,[-.085,HB+.205,-.11],[-.035,HB+.26,-.07],.0075,17,W.head,0]]:[]),
 ...(VK===6?[[horns,[-.2,HB+.15,-.15],[.2,HB+.39,.05],.0098,16,W.head,0],[beard,[-.07,HB-.085,-.13],[.07,HB+.085,.01],.0082,11,W.neck,0]]:[]),
 ...(VK===4?[[cuirass,[-.25,.93,-.22],[.25,1.6,.2],.0165,14,W.torso,0],[pauldron,[.1,1.4,-.12],[.34,1.68,.12],.0135,14,W.shoulder,0],[pauldron,[-.34,1.4,-.12],[-.1,1.68,.12],.0135,14,W.shoulder,0],[armplate,[.2,1.02,-.09],[.58,1.5,.09],.0125,14,W.body,0],[armplate,[-.58,1.02,-.09],[-.2,1.5,.09],.0125,14,W.body,0],[legplate,[.05,.28,-.13],[.3,.96,.13],.0145,14,W.legs,0],[legplate,[-.3,.28,-.13],[-.05,.96,.13],.0145,14,W.legs,0],[helm4,[-.16,HB-.09,-.2],[.16,HB+.31,.16],.0105,14,W.head,0],[plume,[-.05,HB+.05,-.04],[.05,HB+.42,.34],.0105,16,W.head,0]]:[]),
 ...(VK===5?[[dome,[-.19,HB-.05,-.19],[.19,HB+.31,.19],.0125,7,W.head,1],[visor5,[-.14,HB+.02,-.18],[.14,HB+.25,-.02],.0125,8,W.head,1],[neckring,[-.16,1.56,-.16],[.16,1.635,.16],.0095,14,()=>[[1,1]],0],[lifepack,[-.17,1.07,.12],[.17,1.58,.35],.0165,15,()=>[[1,1]],0],[chestbox,[-.1,1.28,-.25],[.1,1.41,-.15],.0085,7,()=>[[1,1]],1],[knobs,[-.075,1.31,-.255],[.075,1.35,-.22],.0062,13,()=>[[1,1]],0],[hoses,[.05,1.21,-.22],[.23,1.35,.21],.0095,6,()=>[[1,1]],0],[hoses,[-.23,1.21,-.22],[-.05,1.35,.21],.0095,6,()=>[[1,1]],0]]:[]),
 ...(VK>6?[[mitt,[.42,.95,-.08],[.62,1.12,.06],.0125,3,W.glove,0],[mitt,[-.62,.95,-.08],[-.42,1.12,.06],.0125,3,W.glove,0],[snowboot,[.1,.045,-.2],[.27,.33,.12],.015,4,W.boot,0],[snowboot,[-.27,.045,-.2],[-.1,.33,.12],.015,4,W.boot,0],
  [hat,[-.115,HB+.03,-.13],[.115,HB+.29,.14],.0105,12,W.head,0]]:[]),
 ...(VK===7||VK===9||VK===10?[[hairS,[-.11,HB,-.06],[.11,HB+.16,.14],.0115,11,W.head,0]]:[]),...(VK===8?[[hairL,[-.12,HB-.16,-.07],[.12,HB+.17,.14],.0115,11,W.hair,0],[skirt,[-.24,.68,-.2],[.24,1.08,.21],.0168,1,W.skirt,0]]:[]),
 ...(VK===7||VK===8?[[scarf7,[-.13,1.32,-.22],[.13,HB+.02,.13],.0115,10,(x,y)=>y<1.5?[[1,1]]:W.neck(x,y),0]]:VK>6?[[gaiter,[-.09,HB-.08,-.09],[.09,HB+.035,.095],.0125,10,W.neck,0]]:[]),
 ...(VK===8||VK===10?[[pom,[-.065,HB+.24,-.04],[.06,HB+.36,.085],.0095,13,W.head,0]]:[]),...(VK===9?[[beard,[-.07,HB-.085,-.13],[.07,HB+.085,.01],.0092,11,W.neck,0]]:[])];

/* plate(list): bevelled metal pieces [x,y,z, half sizes, bevel, tilt about x, turn about y] */
function plates(){const L=[];if(VK>6)return L;for(const e of[-1,1]){const ax=ANK[0]*e;for(const[y,z,w]of[[-.016,-.128,.036],[.014,-.088,.04],[.088,-.076,.043],[.15,-.087,.043]]){const t=y>.05?.12:.55;L.push([ax+e*.006,ANK[1]+y,z-.006,w,.006,.0042,.0022,t,e*-.12,W.boot]);L.push([ax+e*(w+.004),ANK[1]+y,z+.026,.004,.0085,.02,.0025,t,0,W.boot]);L.push([ax-e*(w-.002),ANK[1]+y,z+.022,.0035,.005,.016,.002,t,0,W.boot]);L.push([ax+e*(w-.018),ANK[1]+y+.001,z-.0105,.012,.0095,.0028,.002,t,e*-.2,W.boot]);}}
 const f=(x,y)=>{let z=-.3;while(jacket(x,y,z)>.013&&z<0)z+=.002;return z-.004;};for(const[x,y,a,b]of VK>3?(BELT[VK]&&VK!==4?[[0,1.062,.03,.02]]:[]):VK===3?[]:VK===2?[[-.085,1.062,.022,.016]]:[[0,1.385,.019,.012],[0,1.062,.028,.018],[.107,1.21,.024,.008],[-.115,1.21,.024,.008]])L.push([x,y,f(x,y),a,b,.004,.002,0,0,W.body]);return L;}
function addPlate(q,pos,nor,Q,si,sw,out){const[x,y,z,a,b,c,v,rx,ry,wf]=q,cx=Math.cos(rx),sx=Math.sin(rx),cy_=Math.cos(ry),sy=Math.sin(ry),R_=(p)=>{const Y=p[1]*cx-p[2]*sx,Z=p[1]*sx+p[2]*cx;return[p[0]*cy_+Z*sy,Y,-p[0]*sy+Z*cy_];},w=wf(x,y,z).filter(k=>k[1]>.004);while(w.length<4)w.push([0,0]);const T_=w.reduce((s,k)=>s+k[1],0);
 const V=(p,n,c_)=>{const P1=R_(p),N1=R_(n);pos.push(P1[0]+x,P1[1]+y,P1[2]+z);nor.push(...N1);Q.push(5,0,c_,.9);for(let k=0;k<4;k++){si.push(w[k][0]);sw.push(w[k][1]/T_);}return pos.length/3-1;};
 const H=[a,b,c];for(let ax=0;ax<3;ax++)for(const s of[-1,1]){const u=(ax+1)%3,t=(ax+2)%3,n=[0,0,0];n[ax]=s;const inn=[],ed=[];for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0];p[ax]=s*H[ax];p[u]=i*(H[u]-v);p[t]=j*(H[t]-v);inn.push(V(p,n,.1));const e=[0,0,0],m=[0,0,0];e[ax]=s*(H[ax]-v*.42);e[u]=i*(H[u]-v*.42);e[t]=j*(H[t]-v*.42);m[ax]=s*.62;m[u]=i*.55;m[t]=j*.55;ed.push(V(e,m,.9));}
  const Fq=(A,B,C_,D)=>s>0?out.push(A,B,C_,A,C_,D):out.push(A,C_,B,A,D,C_);Fq(...inn);for(let i=0;i<4;i++){const j=(i+1)%4;Fq(inn[j],inn[i],ed[i],ed[j]);}}}
/* webbing: ribbons laid on the jacket by tracing rays onto it, so they follow the body with clean edges */
function webbing(pos,nor,Q,si,sw,out,lod){const lay=(ray,n,hw,off,m=4)=>{const base=pos.length/3,rows=[],tris=[];for(let i=0;i<=n;i++){const row=[];for(let j=0;j<=m;j++){const u=j/m*2-1,[o,d]=ray(i/n,u*hw);let t=0;for(let k=0;k<40;k++){const q=jacket(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t);if(q<.0006)break;t+=q*.7;}row.push([o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t,d]);}rows.push(row);}
   // even out the folds underneath: real webbing bridges them
   for(let p=0;p<3;p++)for(let i=1;i<n;i++)for(let j=0;j<=m;j++)for(let k=0;k<3;k++)rows[i][j][k]=rows[i][j][k]*.5+(rows[i-1][j][k]+rows[i+1][j][k])*.25;
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=rows[Math.min(n,i+1)][j],b=rows[Math.max(0,i-1)][j],c=rows[i][Math.min(m,j+1)],e=rows[i][Math.max(0,j-1)],T1=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],T2=[c[0]-e[0],c[1]-e[1],c[2]-e[2]],p=rows[i][j];let N_=[T1[1]*T2[2]-T1[2]*T2[1],T1[2]*T2[0]-T1[0]*T2[2],T1[0]*T2[1]-T1[1]*T2[0]];const l=len3(...N_)||1,s=N_[0]*p[3][0]+N_[1]*p[3][1]+N_[2]*p[3][2]>0?-1:1;N_=N_.map(v=>v*s/l);const ed=j===0||j===m,o=ed?-.003:off+(j===1||j===m-1?0:.0012);const x=p[0]+N_[0]*o,y=p[1]+N_[1]*o,z=p[2]+N_[2]*o,e2=ed?(j?1:-1)*.75:0,t2=len3(...T2)||1;pos.push(x,y,z);const nn=[0,1,2].map(k=>N_[k]*(ed?.6:1)+T2[k]/t2*e2),nl=len3(...nn);nor.push(nn[0]/nl,nn[1]/nl,nn[2]/nl);Q.push(6,0,ed?.4:.05,.95);const w=W.body(p[0],p[1],p[2]).filter(v=>v[1]>.004).sort((a,b)=>b[1]-a[1]).slice(0,4);let tt=0;for(const v of w)tt+=v[1];for(let k=0;k<4;k++){si.push(w[k]?w[k][0]:0);sw.push(w[k]?w[k][1]/tt:0);}
    if(i<n&&j<m){const A=base+i*(m+1)+j,B=A+1,C_=A+m+1,D=C_+1;{const f=(a,b,c)=>{tris.push([a,b,c]);};f(A,C_,B);f(B,C_,D);}}}
  for(const[a,b,c]of tris){const P_=i=>[pos[i*3],pos[i*3+1],pos[i*3+2]],p=P_(a),q=P_(b),r=P_(c),u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],v=[r[0]-p[0],r[1]-p[1],r[2]-p[2]],d=(u[1]*v[2]-u[2]*v[1])*nor[a*3]+(u[2]*v[0]-u[0]*v[2])*nor[a*3+1]+(u[0]*v[1]-u[1]*v[0])*nor[a*3+2];d>=0?out.push(a,b,c):out.push(a,c,b);}};
 const k=lod<2?1:.5;if(VK<2||VK===10)for(const e of[-1,1])lay((t,u)=>{const x=e*(.102+.012*st(.45,.1,t))-.004+u;if(t<.52)return[[x,1.1+t/.52*.36,-.32],[0,0,1]];const a=(t-.52)/.48*2.75;return[[x*(1-.08*Math.sin(a)),1.46+Math.sin(a)*.3,-Math.cos(a)*.3],[0,-Math.sin(a),Math.cos(a)]];},44*k|0,.023,.0085);
 if(BELT[VK]&&VK!==4)lay((t,u)=>{const a=t*TAU2;return[[Math.sin(a)*.36,1.062+u,Math.cos(a)*.36],[-Math.sin(a),0,-Math.cos(a)]];},56*k|0,.019,.009);if(VK<2||VK===10)lay((t,u)=>[[-.092+t*.18,1.385+u,-.32],[0,0,1]],12*k|0,.0095,.007);}
/* Sir Slalom's cape: a double-sided cloth with hanging folds */
function cape(pos,nor,Q,si,sw,out,lod){const nx=lod<2?22:10,ny=lod<2?18:7,at=(i,j)=>{const u=i/nx*2-1,v=j/ny,w=.155+.13*v,x=u*w,y=1.5-.815*v-.012*Math.cos(u*3),f=(.006+.026*v)*Math.sin(u*11+v*1.6)+.012*v*Math.sin(u*5-1);return[x,y,.15+.055*st(0,.18,v)+.075*v-.03*u*u*(1-v)+f+.012*v*v*Math.sin(u*23)];};
 for(const s of[1,-1]){const base=pos.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const p=at(i,j),a=at(i+.5,j),b=at(i-.5,j),c=at(i,j+.5),d=at(i,j-.5),U=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],V_=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];let n=[U[1]*V_[2]-U[2]*V_[1],U[2]*V_[0]-U[0]*V_[2],U[0]*V_[1]-U[1]*V_[0]];const l=len3(...n)*(n[2]>0?s:-s);n=n.map(q=>q/l);const rim=i===0||i===nx||j===ny?0:.0028;pos.push(p[0]+n[0]*rim,p[1]+n[1]*rim,p[2]+n[2]*rim);nor.push(...n);Q.push(16,0,i%nx===0||j===ny?.5:0,s>0?1:.6);const k=st(1.22,.98,p[1]);si.push(1,0,0,0);sw.push(1-k,k,0,0);
   if(i<nx&&j<ny){const A=base+j*(nx+1)+i,B=A+1,C_=A+nx+1,D=C_+1;s>0?out.push(A,C_,B,B,C_,D):out.push(A,B,C_,B,D,C_);}}}}
const bodyCache={};
function sculpt(lod,kind=0){const key=kind*4+lod;if(bodyCache[key])return bodyCache[key];VK=kind;const mul=[1,1.62,2.6,4.6][lod],soft=[],hard=[],pos=[],nor=[],q=[],si=[],sw=[],ALL=(x,y,z)=>Math.min(jacket(x,y,z),trousers(x,y,z),y>1&&(VK<2||VK===10)?pack(x,y,z):9);
  for(const[f,lo,hi,h0,id,wf,hd]of PARTS()){if(lod===3&&(f===buckles||f===buck||f===pads||f===bobbles||f===fringe||f===knobs))continue;const h=h0*Math.min(mul,f===face||f===gogFrame||f===lens||f===hairB||f===band||f===helm4||f===beak||f===horns||f===neckring?(lod>2?3:2.2):(lod>2?4.6:3.1)),pad=h*2,[p,ix]=nets(f,lo.map(v=>v-pad),hi.map(v=>v+pad),h),base=pos.length/3,out=hd?hard:soft;
    for(let i=0;i<p.length;i+=3){let x=p[i],y=p[i+1],z=p[i+2];const e=Math.min(h*.5,.005);let gx,gy,gz,l,d;for(let k=0;k<2;k++){d=f(x,y,z);gx=f(x+e,y,z)-f(x-e,y,z);gy=f(x,y+e,z)-f(x,y-e,z);gz=f(x,y,z+e)-f(x,y,z-e);l=len3(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;if(k<1){const s=Math.max(-h*.6,Math.min(h*.6,d/Math.max(.3,l/(2*e))));x-=gx*s;y-=gy*s;z-=gz*s;}}
      const E_=.011;let c=-6*f(x,y,z);for(const[a,b,g]of[[E_,0,0],[-E_,0,0],[0,E_,0],[0,-E_,0],[0,0,E_],[0,0,-E_]])c+=f(x+a,y+b,z+g);c=clamp(c/(E_*E_)*.022,-1,1);
      const ao=y>HB+.02||id===3?1:clamp(.35+ALL(x+gx*.05,y+gy*.05,z+gz*.05)/.05*.75,.3,1);pos.push(x,y,z);nor.push(gx,gy,gz);q.push(id,0,c,ao);
      const w=wf(x,y,z).filter(v=>v[1]>.004).sort((a,b)=>b[1]-a[1]).slice(0,4);let t=0;for(const v of w)t+=v[1];for(let k=0;k<4;k++){si.push(w[k]?w[k][0]:0);sw.push(w[k]?w[k][1]/t:0);}}
    for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2],A=(base+a)*3,B=(base+b)*3,C_=(base+c)*3,ux=pos[B]-pos[A],uy=pos[B+1]-pos[A+1],uz=pos[B+2]-pos[A+2],vx=pos[C_]-pos[A],vy=pos[C_+1]-pos[A+1],vz=pos[C_+2]-pos[A+2],s=(uy*vz-uz*vy)*nor[A]+(uz*vx-ux*vz)*nor[A+1]+(ux*vy-uy*vx)*nor[A+2];s>=0?out.push(base+a,base+b,base+c):out.push(base+a,base+c,base+b);}}
  if(VK===4)cape(pos,nor,q,si,sw,soft,lod);
  if(lod<3)webbing(pos,nor,q,si,sw,soft,lod);
  if(lod<3)for(const k of plates())addPlate(k,pos,nor,q,si,sw,soft);
  const rest=pos.slice(),nw=NARROW[VK];if(nw)for(let i=0;i<pos.length;i+=3){const x=pos[i],ax=Math.abs(x);if(pos[i+1]<HB-.03)pos[i]-=Math.sign(x)*nw*st(.06,.172,ax)*(ax>.27?1:st(1.08,1.28,pos[i+1]));}
  VK=0;const g=new T.BufferGeometry(),F=(a,n)=>new T.Float32BufferAttribute(a,n);g.setAttribute('position',F(pos,3));g.setAttribute('normal',F(nor,3));g.setAttribute('aP',F(rest,3));g.setAttribute('aQ',F(q,4));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',F(sw,4));g.setIndex([...soft,...hard]);g.addGroup(0,soft.length,0);g.addGroup(soft.length,hard.length,1);return bodyCache[key]=g;}

/* ---------- Surface library: tiling height and slope maps shared by everyone ----------
   A: slopes of twill weave (rg) and leather grain (ba). B: heights of weave, leather, scratches, pilling */
const wearTex=(()=>{const N=512,h=[0,1,2,3].map(()=>new Float32Array(N*N)),r=rngOf(314),wrap=v=>(v%N+N)%N;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=y*N+x,a=x/16,b=y/16,over=((Math.floor(a)+Math.floor(b))%4+4)%4<2,u=a%1,v=b%1,wa=Math.sqrt(Math.max(0,1-(2*u-1)**2)),we=Math.sqrt(Math.max(0,1-(2*v-1)**2));h[0][o]=(over?wa*.75+.25*Math.sin(v*Math.PI):we*.75+.25*Math.sin(u*Math.PI))*(.86+.14*Math.sin(y*.9+x*2.1));}
  const cells=34,pt=Array.from({length:cells*cells},()=>[r(),r(),r(.7,1)]);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/N*cells,Y=y/N*cells,i=X|0,j=Y|0;let m=9,m2=9,k=1;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const q=pt[(j+b+cells)%cells*cells+(i+a+cells)%cells],d=Math.hypot(i+a+q[0]-X,j+b+q[1]-Y);if(d<m){m2=m;m=d;k=q[2];}else if(d<m2)m2=d;}h[1][y*N+x]=Math.min(1,(m2-m)*2.4)*k;}
  for(let k=0;k<420;k++){let x=r()*N,y=r()*N,a=r(-.5,.5)+(r()<.25?1.57:0);const l=r(12,170),g=r(.25,1);for(let i=0;i<l;i++){a+=r(-.02,.02);x+=Math.cos(a);y+=Math.sin(a);const o=wrap(y|0)*N+wrap(x|0),f=g*Math.sin(Math.PI*i/l);h[2][o]=Math.max(h[2][o],f);if(g>.75)h[2][wrap((y|0)+1)*N+wrap(x|0)]=Math.max(h[2][wrap((y|0)+1)*N+wrap(x|0)],f*.6);}}
  for(let k=0;k<900;k++){const x=r()*N,y=r()*N,R=r(1.6,5),g=r(.4,1);for(let b=-6;b<7;b++)for(let a=-6;a<7;a++){const d=Math.hypot(a,b*1.2)/R;if(d<1){const o=wrap(y+b|0)*N+wrap(x+a|0);h[3][o]=Math.max(h[3][o],g*(1-d*d));}}}
  const mk=f=>{const D=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++)f(D,(y*N+x)*4,x,y);const t=new T.DataTexture(D,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;},sl=(H_,x,y,k)=>[128+(H_[y*N+wrap(x+1)]-H_[y*N+wrap(x-1)])*k,128+(H_[wrap(y+1)*N+x]-H_[wrap(y-1)*N+x])*k];
  return[mk((D,o,x,y)=>{const a=sl(h[0],x,y,150),b=sl(h[1],x,y,190);[a[0],a[1],b[0],b[1]].forEach((v,i)=>D[o+i]=clamp(v,0,255));}),mk((D,o,x,y)=>{for(let i=0;i<4;i++)D[o+i]=h[i][y*N+x]*255;})];})();
const PEOPLE=`varying vec3 vRP,vRN;varying vec4 vQ;varying mat3 vRR;`;
const WEARG=`uniform sampler2D uWA,uWB;uniform vec3 uK[18];uniform float uSnowy,uOld,uSt;float gRg,gMt,gCC,gSkin;
vec3 triW(){vec3 b=pow(abs(vRN),vec3(4.));return b/(b.x+b.y+b.z);}
vec4 tri(sampler2D t,vec3 p,vec3 b){return texture2D(t,p.zy)*b.x+texture2D(t,p.xz)*b.y+texture2D(t,p.xy)*b.z;}
vec3 triG(vec3 p,vec3 b,float w){vec4 X=texture2D(uWA,p.zy)-.502,Y=texture2D(uWA,p.xz)-.502,Z=texture2D(uWA,p.xy)-.502;vec2 a=mix(X.xy,X.zw,w)*b.x,c=mix(Y.xy,Y.zw,w)*b.y,d=mix(Z.xy,Z.zw,w)*b.z;return vec3(c.x+d.x,a.y+d.y,a.x+c.y);}
float vn(vec3 p){return texture2D(uWB,p.xy*.11+p.z*.07).a*0.+.5+.5*sin(p.x*7.1+sin(p.y*5.3+p.z*3.7)*1.7)*sin(p.y*6.3+sin(p.z*6.1+p.x*2.9)*1.9);}
/* seams: x = distance to the nearest seam, y = distance along it (for stitches) */
vec2 near2(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 seam(vec3 p,float id){vec2 r=vec2(9.,0.);float ax=abs(p.x);if(uSt>2.5&&uSt<4.5&&id<2.5||uSt>5.5&&id<2.5)return r;if(uSt>4.5&&id>14.5&&id<15.5){return vec2(abs(abs(p.x)-.12),p.y);}
 if(id<1.5){float t=(ax-.172)*0.5646+(p.y-1.547)*-0.8253,u=(ax-.172)*0.8253+(p.y-1.547)*0.5646;if(uSt>.5&&uSt<1.5){if(t>.06&&ax>.215)return vec2(abs(fract((t+.01)/.074+.5)-.5)*.074,atan(p.z,u)*.07);r=vec2(p.y<1.57?abs(fract((p.y-.978)/.074+.5)-.5)*.074:9.,atan(p.x,p.z)*.15);if(p.z<0.)r=near2(r,vec2(abs(ax-.012),p.y));return r;}if(t>.075&&ax>.225){float an=atan(p.z,u)*.06;r=near2(r,vec2(abs(t-.095-.02*u),an));r=near2(r,vec2(abs(t-.505),an));if(u>-.01){r=near2(r,vec2(abs(t-.235),an));r=near2(r,vec2(abs(t-.375),an));}if(u<0.)r=near2(r,vec2(abs(p.z-.012),t));}
  else{float an=atan(p.x,p.z)*.15;r=near2(r,vec2(abs(p.y-1.445-.03*ax),p.x));if(p.y<1.42&&ax>.12)r=near2(r,vec2(abs(p.z-.02),p.y));r=near2(r,vec2(abs(p.y-1.022),an));r=near2(r,vec2(abs(p.y-1.602),an));if(p.z<0.){float q=(ax-.105)*.93+(p.y-1.15)*.36;if(abs(p.y-1.15)<.062)r=near2(r,vec2(abs(q),p.y));r=near2(r,vec2(abs(ax-.012),p.y));}}}
 else if(id<2.5){float t=(ax-.1)*.0998-(p.y-1.025)*.995;r=near2(r,vec2(abs(p.z-.006),p.y));if(t>.33&&t<.60&&p.z<.0){r=near2(r,vec2(min(abs(t-.345),abs(t-.585)),p.x));}r=near2(r,vec2(abs(t-.715),atan(p.z,ax-.17)*.07));r=near2(r,vec2(abs(p.y-1.055),atan(p.x,p.z)*.15));if(p.y>.9)r=near2(r,vec2(ax,p.y));}
 else if(id<3.5){float t=(ax-0.4938)*0.5646+(p.y-1.0766)*-0.8253;r=near2(r,vec2(abs(t+.03),atan(p.z,1.)*.05));r=near2(r,vec2(abs(t-.026),p.z));}
 else if(id>8.5&&id<9.5){r=near2(r,vec2(abs(p.y-1.432),p.x));r=near2(r,vec2(abs(abs(p.x-.012)-.092),p.y));r=near2(r,vec2(abs(p.y-1.305)+step(p.z,.24)*9.,p.x));}
 return r;}`;
function personMat(o,hard){const m=hard?new T.MeshPhysicalMaterial({clearcoat:1,clearcoatRoughness:.12,envMapIntensity:1.05}):new T.MeshStandardMaterial({envMapIntensity:.75}),L=c=>new T.Color(c),K_=[L(o.skin),L(o.jacket),L(o.pants),L(o.glove),L(o.boot),L('#8d939c'),L('#1b1e25'),L(o.helm),L(o.lens),L(o.pack),L(o.neck),L(o.hair),L(o.wool),L(o.wool2),L('#a9b0ba'),L(o.jacket),L(o.trim),L('#f3f1ea')];m.userData.k={value:K_};m.userData.ac={value:L(o.accent)};
  m.onBeforeCompile=s=>{s.uniforms.uWA={value:wearTex[0]};s.uniforms.uWB={value:wearTex[1]};s.uniforms.uK=m.userData.k;s.uniforms.uAcc=m.userData.ac;s.uniforms.uSnowy={value:1};s.uniforms.uSt={value:o.kind};s.uniforms.uOld={value:o.old??1};
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aQ;attribute vec3 aP;'+PEOPLE).replace('#include <skinnormal_vertex>','#include <skinnormal_vertex>\nvRP=aP;vRN=normal;vQ=aQ;\n#ifdef USE_SKINNING\nvRR=normalMatrix*mat3(skinMatrix);\n#else\nvRR=normalMatrix;\n#endif');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uAcc;'+PEOPLE+WEARG)
   .replace('#include <color_fragment>',`
float id=floor(vQ.x+.5),dist=length(vViewPosition),fine=smoothstep(7.,2.2,dist);vec3 p=vRP,tb=triW();float cv=vQ.z,edge=clamp(cv,0.,1.),pit=clamp(-cv,0.,1.);float blot=vn(p*3.1),blot2=vn(p*9.7+4.);
vec4 det=vec4(.5);vec3 gr=vec3(0.);float sc=id<.5?26.:id<1.5?17.:id<2.5?13.:id<3.5?15.:id>9.5?11.:id>8.5?12.:9.;det=tri(uWB,p*sc,tb);vec4 det2=tri(uWB,p*3.7+.37,tb);vec3 col=uK[int(id)];gRg=.8;gMt=0.;gCC=0.;gSkin=0.;float bump=0.,leath=0.;vec2 sm=vec2(9.,0.);
float H0=p.y-${HB.toFixed(3)};
if(id<.5){gSkin=1.;leath=1.;bump=.1;float cheek=exp(-(pow(abs(p.x)-.04,2.)+pow(H0-.078,2.))/.0005),nose=exp(-(p.x*p.x+pow(H0-.077,2.)+pow(p.z+.115,2.))/.0004);col*=.9+.16*blot2;col=mix(col,col*vec3(1.12,.66,.6),clamp(cheek*.5+nose*.62,0.,.75));float lip=smoothstep(.0265,.02,abs(p.x))*smoothstep(.0075,.0045,abs(H0-.0425-5.*p.x*p.x))*smoothstep(-.078,-.086,p.z);col=mix(col,col*vec3(.98,.55,.53),lip*(uSt>.5?.95:.8));col=mix(col,col*vec3(.78,.74,.74),smoothstep(.045,.0,H0)*smoothstep(-.02,-.05,p.z)*.35*(.6+.8*det.y));gRg=mix(.56,.43,nose*.7+lip*.6)+.1*(det.y-.5);}
else if(uSt>2.5&&(id<2.5||id>14.5&&id<15.5)){bool hd=id>14.;float ax=abs(p.x),t=(ax-.172)*0.5646+(p.y-1.547)*-0.8253;bool arm=t>.09&&ax>.225&&!hd;sm=seam(p,id);
 if(uSt<3.5){ // plush onesie: short fleece, white belly and cheeks
  float b=0.;if(!hd&&!arm&&p.z<.02)b=smoothstep(1.02,.95,length(vec2(p.x/.142,(p.y-1.2)/.31)));if(hd)b=smoothstep(-.035,-.05,p.z)*smoothstep(.17,.155,H0+.25*abs(ax-.075))*smoothstep(-.06,-.045,H0);col=mix(col,vec3(.78,.77,.73),b);float fz=.6*det.a+.4*det2.a;col*=.78+.3*fz*fine+.12*(blot2-.5);col=mix(col,col*1.25+.03,edge*.5);col=mix(col,vec3(.2,.17,.14),clamp((pit*.4+smoothstep(.46,.3,p.y)*.7)*blot2*uOld,0.,.6)*(.35+.4*b));gRg=.96;bump=.5;gr=vec3(0.);}
 else if(uSt<4.5){ // riveted mail over a padded coat
  float k=440.;vec2 q=(abs(vRN.z)>.55?p.xy:p.zy)*k;q.x+=1.57*step(0.,sin(q.y*.5));float ring=abs(length(vec2(sin(q.x*.5),sin(q.y)))-.62);float w=smoothstep(.5,.1,ring);col=mix(vec3(.05,.052,.06),vec3(.5,.52,.56),mix(.5,w,fine));gMt=.85;gRg=mix(.55,.38,w);bump=.1;}
 else if(uSt<5.5){ // pressure suit: heavy white canvas, coloured bands, grey dust
  bump=.5;gRg=.8;col*=.86+.12*det.x;float band=id<1.5&&arm?smoothstep(.0165,.0155,abs(t-.15)):id>1.5&&id<2.5?smoothstep(.0165,.0155,abs(p.y-.8)):0.;col=mix(col,vec3(.55,.05,.04),band);col=mix(col,vec3(.3,.29,.28),clamp((pit*.75+smoothstep(.6,.28,p.y)*.7+smoothstep(.42,.55,arm?t:0.)*.6)*(.3+.9*blot2)*uOld,0.,.7));col=mix(col,col*.92,edge*.2);}
 else{ // shaggy synthetic fur
  vec3 fp=p*vec3(5.5,.75,5.5)+vec3(0.,.05*sin(p.x*21.+p.z*17.),0.);fp.xz+=.12*sin(p.y*19.+blot2*4.);vec4 f1=tri(uWB,fp,tb),f2=tri(uWB,fp*2.3+.31,tb);float st1=f1.a*.6+f1.g*.4,st2=f2.g;col*=.74+.3*st1+.26*st2*fine;col=mix(col,vec3(.36,.45,.56),clamp(pit*.8+.25*(1.-vQ.w),0.,.7));col=mix(col,vec3(.96,.97,1.),edge*.5);col=mix(col,vec3(.3,.26,.21),clamp(smoothstep(.5,.28,p.y)*blot2*.7*uOld,0.,.5));gRg=.88;bump=.35;}}
else if(id>13.5&&id<14.5){ // worn steel plate
 gMt=1.;float sw=smoothstep(.3,.9,det2.b);col=vec3(.56,.575,.6)*(.86+.2*blot);gRg=.3+.16*blot2+.18*sw*fine;col=mix(col,vec3(.82,.84,.87),edge*.6);gRg=mix(gRg,.2,edge*.5);float gm=clamp((pit*1.3+.12*smoothstep(.6,.9,blot2))*uOld,0.,.85);col=mix(col,vec3(.085,.07,.055),gm);gMt=1.-gm*.8;gRg+=gm*.35;col*=.9+.2*det2.y*0.+.1*sw*fine;
 if(uSt<4.5&&H0>.0){float h=H0-.158-.006*cos(p.x*20.);if(abs(h)<.0085&&p.z<-.045&&abs(p.x)<.1&&pit>.02||abs(h)<.0045&&p.z<-.045&&abs(p.x)<.1){col=vec3(.004);gMt=0.;gRg=1.;}}bump=.0;}
else if(id>15.5&&id<16.5){bump=.55;gRg=.9;col*=.8+.25*det.x;if(uSt>5.5){float rg=sin((abs(p.x)+H0)*230.);col*=.82+.16*rg;col=mix(col,vec3(.14,.11,.08),clamp(smoothstep(.27,.2,H0)*.4+pit*.4,0.,.6));gRg=.5;}else{if(H0>.02&&p.z<.36&&p.y>1.7)col*=.8+.25*sin(p.z*300.+H0*160.);col=mix(col,vec3(.13,.1,.08),smoothstep(.95,.68,p.y)*blot2*.6*uOld);if(p.y<1.6)col=mix(col,vec3(.75,.56,.2),smoothstep(.0,.45,edge)*.75);}}
else if(id>16.5){vec2 e=vec2(abs(p.x)-.062,H0-.231);float pu=smoothstep(.0125,.0115,length(e-vec2(-.003,-.001))),gl=smoothstep(.004,.003,length(e-vec2(-.007,.006)));col=mix(mix(col*.9,vec3(.008),pu),vec3(.9),gl);gRg=mix(.7,.12,pu);}
else if(id<1.5||(id>1.5&&id<2.5)||(id>8.5&&id<9.5)){bool jk=id<1.5;sm=seam(p,id);bump=jk?.34:id<2.5?.55:.5;float ax=abs(p.x),t=(ax-.172)*0.5646+(p.y-1.547)*-0.8253;
  if(jk){bool arm=t>.09&&ax>.225;float yoke=arm?step(t,.235):step(1.445+.03*ax,p.y);if(uSt<.5)col=mix(col,col*.55+vec3(.004,.005,.008),yoke);else if(uSt>1.5)col=mix(col,vec3(.03,.42,.55),yoke);float tape=arm?smoothstep(.0085,.0075,abs(t-.2)):smoothstep(.0045,.0035,abs(p.y-1.452-.03*ax));if(uSt>.5&&uSt<1.5)tape=0.;if(uSt>1.5){tape=arm?smoothstep(.0215,.0205,abs(t-.212)):smoothstep(.0165,.0155,abs(p.y-1.428-.03*ax));float w=arm?t-.272:p.y-1.345-.03*ax;col=mix(col,vec3(.8,.8,.78),smoothstep(.0085,.0075,abs(w)));}col=mix(col,uAcc*.82,tape);if(tape>.5){bump*=.5;gRg=.5;}
   if(!arm&&p.z<0.&&ax<.0105&&p.y<1.66){float th=step(.5,fract(p.y*190.+step(0.,p.x)*.5));float z0=smoothstep(.0065,.005,ax);col=mix(col*.5,mix(vec3(.035),vec3(.42,.43,.45),th),z0);gMt=z0*th*.9;gRg=mix(.8,.36,z0*th);}}
  gRg=(gRg==.5?.5:jk?(uSt>.5?(uSt<1.5?.5:.6):.79):.88)+.1*(det.x-.5);col*=.9+.2*det.x*fine+.1*(blot-.5);
  // sun-faded high edges, grubby cuffs, hems and seat, pilling where the straps rub
  col=mix(col,mix(col,vec3(dot(col,vec3(.33)))*1.25+.035,.55),edge*edge*.5*uOld);float cuff=jk?smoothstep(.45,.55,t)*step(.22,ax)+smoothstep(1.06,.985,p.y)*.7:id<2.5?smoothstep(.46,.3,p.y)+smoothstep(.05,.11,p.z)*smoothstep(.88,.94,p.y)*smoothstep(1.03,.98,p.y):.25+.5*smoothstep(1.2,1.08,p.y);float dirt=clamp((cuff*.55+pit*.45)*(.35+.9*blot2)*uOld,0.,.75);col=mix(col,vec3(.115,.098,.08),dirt*.5);gRg+=dirt*.08;
  float pill=det2.a*(jk?smoothstep(.07,.02,abs(ax-.12))*step(p.y,1.55)+smoothstep(.08,.0,abs(p.y-1.06)):.3)*uOld;col=mix(col,col*1.35+.02,pill*.45*fine);}
else if(id<3.5){leath=1.;bump=.5;sm=seam(p,id);float t=(abs(p.x)-0.4938)*0.5646+(p.y-1.0766)*-0.8253;if(t<-.02){leath=0.;col=mix(col,uK[1]*.4,.65);gRg=.85;}else{float kn=edge*smoothstep(.02,.05,t);col=mix(col,vec3(.21,.165,.125),clamp(kn*1.1*(.5+det2.y)*uOld,0.,.8));col*=.75+.45*det.y;gRg=mix(.62,.48,kn)+.12*(.5-det.y);}}
else if(id<4.5){float Y=p.y-.149;bool sole=Y<-.05;float sw=det2.b;bump=.0;if(sole){col=vec3(.05,.052,.058);gRg=.8;}else{float cz=p.z+.17*Y;float tongue=smoothstep(.052,.05,Y+.14*cz*-1.);col=mix(mix(col,uK[1]*.75,.0),mix(uK[1],vec3(.02),.72),tongue*.0+step(Y,-.022)*1.);gRg=.4+.1*blot;if(uSt>3.5&&uSt<4.5){gMt=.95;gRg=.36+.15*blot2;}}
  float toe=smoothstep(-.14,-.2,p.z)+smoothstep(.0,-.05,Y)*.5+edge*.9;float sf=smoothstep(.2,.9,sw*(.4+toe)*1.2*uOld)*(sole?.35:1.);col=mix(col,mix(col*.45,vec3(.5),step(Y,-.022)),sf*.7);gRg=mix(gRg,.72,sf);gCC=(1.-sf)*(sole?0.:.35);col=mix(col,vec3(.13,.11,.09),clamp(pit*.7*blot2,0.,.6));}
else if(id<5.5){gMt=1.;float br=texture2D(uWB,vec2(p.x*2.+p.z*2.,p.y*46.)).b;col*=.75+.35*br+.35*edge;gRg=.34+.22*br;float gr_=clamp(pit*1.2*blot2*uOld,0.,.8);col=mix(col,vec3(.09,.07,.05),gr_);gMt*=1.-gr_;gRg+=gr_*.3;}
else if(id<6.5){bump=.7;float wb=.5+.5*sin(p.y*1500.*step(.5,1.));gRg=.74;col*=.8+.5*det.x*fine;col=mix(col,vec3(.16),edge*.3*uOld);}
else if(id<7.5){float sw=det2.b*(.35+edge*.9)*uOld;float g=smoothstep(.0035,.0025,abs(abs(p.x)-.058+.05*(H0-.2)));col=mix(col,uAcc*0.+uK[1],g*smoothstep(.17,.18,H0));col*=.97+.05*blot;sw=smoothstep(.35,.95,sw)*fine;col=mix(col,col*.72,sw*.55);gRg=mix(.3,.58,sw);gCC=1.-sw*.7;if(dot(normalize(vRN),normalize(vec3(p.x,H0-.142,p.z-.012)))<-.2){col=vec3(.035);gRg=.95;gCC=0.;}}
else if(id<8.5){float f=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);col=mix(uK[8]*vec3(1.,.35,.75),uK[8],f);col*=.55;gMt=.75;gRg=.1+.25*det2.b*uOld*.6;gCC=1.;}
else if(id>10.5&&id<11.5){float a=atan(p.x,p.z-.01),f=sin((uSt>1.5?a*34.+sin(p.y*62.+a*3.)*2.6:abs(p.x)*900.+p.y*420.)+det2.x*2.),f2=sin(a*70.+sin(p.y*48.)*3.+p.y*40.)*fine;gRg=.46+.12*f2;col*=.72+.2*f+.14*f2;col=mix(col,col*1.5+.02,edge*.55);col*=1.-pit*.55;}
else if(id>11.5){if(uSt>4.5&&uSt<5.5){float q=p.x;col=q<-.035?vec3(.6,.05,.05):q<0.?vec3(.08,.4,.15):q<.04?vec3(.7,.45,.05):vec3(.06,.2,.6);gRg=.35;}bump=.35;gRg=.95;float a=atan(p.x,p.z-.01);if(id<12.5&&uSt<1.5){float low=mix(.178,.055,smoothstep(-.07,.0,p.z)),h=H0-low;float st_=step(.066,h)*step(h,.088)+step(.1,h)*step(h,.108);col=mix(col,uK[13],clamp(st_+step(h,.05)*0.,0.,1.));float kx=abs(fract(a*14.+floor(H0*170.)*.0)-.5)*2.,kn=sin((H0*170.+kx*.8)*6.283);col*=.86+.16*kn*fine*(1.-step(h,.05))+.1*(1.-kx);}else if(id<12.5){float h=H0-(.196-.28*(p.z+.1));col=mix(col,uK[13],step(abs(h),.0052));col*=.86+.16*sin(h*2400.)*fine;}else col*=.82+.3*blot2*.6+.25*det2.x;col=mix(col,col*1.2+.02,edge*.4);col*=1.-pit*.4;}
else{bump=.5;gRg=.95;col*=.8+.3*det.x+.12*(blot-.5);col=mix(col,vec3(dot(col,vec3(.4))),pit*.2);}
// stitched seams: a pressed groove with a row of thread each side
float grv=0.,thr=0.;if(sm.x<.02){grv=exp(-sm.x*sm.x/.0000045);float da=smoothstep(.16,.28,abs(fract(sm.y*(id>2.5&&id<3.5?230.:165.))-.5)*2.*.8);thr=smoothstep(.0017,.0009,abs(sm.x-.0052))*da*fine;col*=1.-.42*grv*(.4+.6*fine);col=mix(col,min(col*1.9+.03,vec3(.7)),thr*.6);}
// snow caught low on the legs and packed into the boots
float sn=uSnowy*smoothstep(.62,.14,p.y+.1*blot)*smoothstep(.42,.74,blot2*.55+det2.a*.3+det.a*.28+.18*vRN.y-.2*edge+.16*step(vRN.z,-.2));if(id>1.5&&id<2.5||id>3.5&&id<5.5){col=mix(col,vec3(.86,.9,.96),sn*.92);gRg=mix(gRg,.8,sn);gMt*=1.-sn;gCC*=1.-sn;bump*=1.-sn*.7;}
col*=mix(1.,vQ.w,.55);diffuseColor.rgb=col;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(gRg,.06,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=gMt;')
   .replace('#include <normal_fragment_maps>',`{vec3 g=triG(p*sc,tb,leath)*bump*fine;if(sm.x<.016){float e=.0014;vec3 d_=vec3(seam(p+vec3(e,0.,0.),id).x,seam(p+vec3(0.,e,0.),id).x,seam(p+vec3(0.,0.,e),id).x)-sm.x;d_=clamp(d_/e,-1.,1.);float gx=sm.x/.0021;g+=d_*gx*exp(-sm.x*sm.x/.0000045)*1.3*smoothstep(11.,3.,dist);g-=d_*sign(sm.x-.0052)*thr*.35;}
if(id>3.5&&id<8.5)g+=(tri(uWB,p*3.7+.3723,tb).b-det2.b)*vec3(3.,3.,3.)*.08*fine;g-=vRN*dot(g,vRN);normal=normalize(normal-vRR*g);}`)
   .replace('#include <clearcoat_normal_fragment_maps>','').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=gCC;\n#endif')
   .replace('#include <opaque_fragment>',`{float f=1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.);outgoingLight+=vec3(.55,.68,.95)*pow(f,3.5)*(id>.5&&id<3.5||id>10.5?.16:.08)*vQ.w;
if(gSkin>.5){float l=clamp(dot(reflectedLight.directDiffuse,vec3(.4)),0.,1.);outgoingLight+=diffuseColor.rgb*vec3(.62,.16,.09)*(1.-l)*.17+diffuseColor.rgb*vec3(.5,.12,.06)*pow(f,2.)*.22;}}
#include <opaque_fragment>`).replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+KEEP);};
  m.customProgramCacheKey=()=>'person'+hard;return m;}
const PANTS2='#2b303b';
/* put the skin on an existing skeleton */
function wearBody(sk){const o=sk.o,B=[sk.pel,sk.tor,sk.head,...[1,0].flatMap(i=>[sk.arm[i].a,sk.arm[i].f,sk.arm[i].w,sk.leg[i].a,sk.leg[i].s,sk.leg[i].f])];
  // bind pose
  const save_=B.map(b=>[b.position.clone(),b.rotation.clone()]);sk.pel.position.set(0,1.065,0);for(const b of B)b.rotation.set(0,0,0);for(const a of sk.arm)a.a.rotation.z=a.e*.6;for(const l of sk.leg)l.a.rotation.z=l.e*.1;
  const holder=new T.Group();const par=sk.body.parent,pp=sk.body.position.clone();par.remove(sk.body);sk.body.position.set(0,0,0);holder.add(sk.body);holder.updateMatrixWorld(true);
  const kind=sk.kind,rp=c=>'#'+new T.Color(c).getHexString(),opt={kind,skin:['#d9a07c','#8a5638','#e6b190','#c98f6b','#d9a07c','#d9a07c','#dba384'][kind],jacket:CHARS[o.ch].suit||o.jacket,trim:['#fff','#fff','#fff','#fff','#9c1f2b','#fff','#8f7f64'][kind],pants:[PANTS2,'#cfd0cd',rp(new T.Color(o.jacket).offsetHSL(.1,-.12,-.1)),'#171b24','#7f8aa0','#dfe2e6','#e3e9f0'][kind],helm:o.helm||'#e8ebf0',lens:o.lens||(kind===5?'#ffb02e':'#ff9a2e'),pack:['#3a3f49','#a87a2a','#23262e','#22283a','#22283a','#dfe2e6','#22283a'][kind],neck:o.scarf||['#30353f','#b23a3a','#1c6573','#171b24','#30353f','#30353f','#30353f'][kind],accent:o.accent||(kind===2?'#f2cf3a':'#ffffff'),glove:['#2c2320','#5b3d26','#b9b2a6','#d9772a','#4a3527','#c9ccd1','#7d9db8'][kind],boot:['#d9dee6','#4a4f5a','#e3b83a','#dd7a2b','#9aa1ac','#cfd3d8','#6d87a0'][kind],hair:['#2a1c12','#1d130e','#c08a3e','#2a1c12','#2a1c12','#2a1c12','#7a4a26'][kind],wool:['#888888',o.hat||'#d9a02c','#e0468c','#888','#888','#888','#888'][kind],wool2:['#888888','#efe9dc','#f0ece2','#e08a2c','#888','#c33','#888'][kind]};
  const m=new T.SkinnedMesh(sculpt(2,kind),[personMat(opt,false),personMat(opt,true)]);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;sk.body.add(m);m.updateMatrixWorld(true);m.bind(new T.Skeleton(B),m.matrixWorld);holder.remove(sk.body);sk.body.position.copy(pp);par.add(sk.body);B.forEach((b,i)=>{b.position.copy(save_[i][0]);b.rotation.copy(save_[i][1]);});sk.skinM=m;sk.lod=2;for(const l of[1,3,0])setTimeout(()=>sculpt(l,kind),150+l*220);}
function bodyDetail(sk){if(!sk.skinM)return;const d=sk.root.getWorldPosition(_v).distanceTo(cam.position),f=FX.q>1?1.4:FX.q?1:.55,want=mode==='menu'&&sk===me?0:d<(sk===me?16:7)*f?1:d<42*f?2:3;if(want!==sk.lod){sk.lod=want;sk.skinM.geometry=sculpt(want,sk.kind);}}
