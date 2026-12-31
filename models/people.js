// People of the village, on foot, seated and riding. Every figure is built from the same joints: standing ones here,
// seated and riding ones from K.seat(). Clothes are lofted around the body, heads are one smooth solid, faces are painted by the shader.
export default function makePeople(K){
const {Obj,MAT,SD,objMat,seat,rgb,mul,lerp,clamp,sstep,v3:{add,sub,norm,cross,dot,len,mix},small}=K;
const FACE=20,SARI=25,SHIRT=26,CHECK=27; // FACE +0 moustache, +1 clean shaven, +2 woman, +3 old man, +4 child
const HIP=.9,KNEE=.47,ANK=.08,SHO=1.36,ELB=1.09;
const bend=`
// walking: each foot follows a path that stands still on the ground for half of the stride, the leg is solved to reach it
void leg(inout vec3 p,inout vec3 n,float ph,float b,float w,float bob,float go){float t=fract(ph),st=step(t,.5),q=(t-.5)*2.,e=q*q*(3.-2.*q),fx=mix(-.28+.56*e,.28-1.12*t,st)*go,fy=(1.-st)*.085*sin(q*3.1416)*go,ro=mix(.75*(1.-q)*(1.-q)-.3*q*q,-.3*max(0.,1.-t*7.)+.5*max(0.,(t-.36)*7.),st)*go;
 fy+=.09*max(0.,ro);vec2 d=vec2(fx,${ANK.toFixed(2)}+fy-(${HIP.toFixed(2)}+bob));float L=min(length(d),.8195),A=acos(clamp((.1849+L*L-.1521)/(.86*L),-1.,1.)),K_=3.14159-acos(clamp((.1849+.1521-L*L)/(.3354),-1.,1.)),th=atan(d.x,-d.y)+A;
 if(b>2.5){p.xy-=vec2(0.,${ANK.toFixed(2)});p.xy=rot2(p.xy,-ro);n.xy=rot2(n.xy,-ro);p.xy+=vec2(fx,${ANK.toFixed(2)}+fy);return;}
 if(b>1.5){p.xy-=vec2(0.,${KNEE.toFixed(2)});p.xy=rot2(p.xy,-K_*w);n.xy=rot2(n.xy,-K_*w);p.xy+=vec2(0.,${KNEE.toFixed(2)});w=1.;}
 p.xy-=vec2(0.,${HIP.toFixed(2)});p.xy=rot2(p.xy,th*w);n.xy=rot2(n.xy,th*w);p.xy+=vec2(0.,${HIP.toFixed(2)}+bob);}
void bend(inout vec3 p,inout vec3 n){float b=aM.z,w=aM.w/255.,go=iA.y,ph=iA.x,f=6.28318*ph;if(b>90.)return;float bob=-(.029+.022*cos(2.*f))*go,tw=.07*sin(f)*go;vec2 sh=vec2(.010*sin(uT*.55+iA.w),.013*sin(uT*.41+iA.w*1.7))*(1.-go);
 if(b>.5&&b<3.5){leg(p,n,ph,b,w,bob,go);p.xz+=sh*smoothstep(0.,1.,p.y);return;}
 if(b>3.5&&b<6.5){leg(p,n,ph+.5,b-3.,w,bob,go);p.xz+=sh*smoothstep(0.,1.,p.y);return;}
 if(b>6.5&&b<10.5){float s=b<8.5?-1.:1.,an=-s*.42*cos(f)*go+.03*sin(uT*.8+iA.w)*(1.-go),el=(.32+.2*max(0.,-s*cos(f)))*go;if(mod(b,2.)<.5){p.xy-=vec2(0.,${ELB});p.xy=rot2(p.xy,el*w);n.xy=rot2(n.xy,el*w);p.xy+=vec2(0.,${ELB});w=1.;}p.xy-=vec2(0.,${SHO});p.xy=rot2(p.xy,-an*w);n.xy=rot2(n.xy,-an*w);p.xy+=vec2(0.,${SHO});}
 if(b>10.5&&b<11.5){float a=(.38*sin(uT*.23+iA.w*3.)*sin(uT*.11+iA.w)*(1.-go)+.05*sin(f)*go)*w;p.xz=rot2(p.xz+vec2(.02,0.),a)-vec2(.02,0.);n.xz=rot2(n.xz,a);}
 if(b>11.5&&b<12.5){float t=fract(ph),u=fract(ph+.5),a=t<.5?.28-1.12*t:-.28+.56*smoothstep(0.,1.,(t-.5)*2.),c=u<.5?.28-1.12*u:-.28+.56*smoothstep(0.,1.,(u-.5)*2.),k=smoothstep(-.13,.13,p.z),x=mix(a,c,k),y=1.-w;p.x+=x*go*(1.-y)*(.55+.35*step(0.,x*p.x));p.y+=(1.-y)*.02*go*abs(x);p.xz+=.012*w*go*vec2(sin(f*2.+p.z*9.),cos(f*2.+p.x*9.));}
 p.xz+=sh*smoothstep(0.,1.,p.y);p.y+=bob*smoothstep(.2,.9,p.y)+.004*sin(uT*1.5+iA.w)*smoothstep(1.,1.3,p.y);p.xz=rot2(p.xz,tw*smoothstep(.95,1.3,p.y));}`;
const fm=`
if(mt>=${FACE}&&mt<${FACE+5}){rough_=.55;refl_=.12;float z=abs(vQ.x),y=vQ.y,aa=max(px,.0008);int fk=mt-${FACE};bool wo=fk==2,old=fk==3,kid=fk==4;
 col*=.95+.1*vn(vQ*170.);col=mix(col,col*vec3(1.12,.86,.8),.35*exp(-dot(vec2(z-.036,y+.022),vec2(z-.036,y+.022))*2600.));
 float lo=smoothstep(-.02,-.05,y)*smoothstep(.075,.05,z);if(!wo&&!kid)col=mix(col,col*vec3(.62,.64,.68),lo*(old?.1:.42)*(.7+.5*vn(vQ*900.)));
 vec2 e=vec2(z-.0315,y-.0115);float ew=e.x/.0142,lid=.0049*(1.-ew*ew),op=1.-smoothstep(-aa,aa,abs(e.y+.0006)-lid);col=mix(col,col*.6,exp(-dot(e*vec2(1.,1.5),e*vec2(1.,1.5))*3800.)*.65);
 vec3 eye=mix(vec3(.4,.365,.33),vec3(.03,.016,.01),1.-smoothstep(.0056-aa,.0056+aa,length(e-vec2(0.,.0002))));eye+=vec3(.3)*(1.-smoothstep(.0008,.0014+aa,length(vec2(vQ.x-sign(vQ.x)*.0315,y-.0115)-vec2(.0016,.0024))));eye*=.55+.45*smoothstep(.006,.0,e.y);col=mix(col,eye,op*step(abs(ew),1.));
 float ld=abs(e.y+.0006-lid);col=mix(col,vec3(.02,.013,.01),(1.-smoothstep(.0009,.0018+aa,ld))*step(abs(ew),1.)*(wo?.95:.7));
 float by=.0285+.004*sin(clamp((z-.012)/.036,0.,1.)*2.4),bw=(wo?.0016:.0031)*(1.-.5*smoothstep(.03,.05,z));vec3 hr=old?vec3(.27,.26,.25):vec3(.022,.016,.013);
 col=mix(col,hr,(1.-smoothstep(bw,bw+.0016+aa,abs(y-by)))*step(.011,z)*(1.-smoothstep(.047,.051,z))*.85);
 float ly=y+.0515,lw=1.-pow(z/.0245,2.);col=mix(col,mix(col*vec3(.86,.55,.52),vec3(.34,.09,.08),wo?.35:.08),step(0.,lw)*(1.-smoothstep(.0072*sqrt(max(lw,0.)),.0085*sqrt(max(lw,0.))+aa,abs(ly))));col*=1.-.6*(1.-smoothstep(.0006,.0014+aa,abs(ly+.0004-z*z*5.)))*step(0.,lw);
 col*=1.-.55*(1.-smoothstep(.0025,.0045+aa,length(vec2(z-.0085,(y+.0285)*1.4))));
 if(fk==0||old){float my=y+.0385+z*z*6.,mh=.0052*(1.-smoothstep(.026,.036,z));col=mix(col,hr*(.8+.5*vn(vec2(vQ.x*900.,y*160.))),(1.-smoothstep(mh,mh+.0018+aa,abs(my)))*step(z,.036));}
 float hl=.066-9.*z*z+.008*vn(vec2(vQ.x*420.,3.))-(wo?.004*step(z,.004):0.);if(!old)col=mix(col,vec3(.02,.015,.012),smoothstep(hl-.007,hl+.004,y)*.93);
 if(wo){float r=length(vec2(z,y-.036));col=mix(col,vec3(.36,.02,.03),1.-smoothstep(.0036,.0046+aa,r));}
 if(old)col*=1.-.16*smoothstep(.35,.9,sin(y*520.+vn(vQ*80.)*5.))*smoothstep(.02,.05,y+z*.4);}
else if(mt==${SARI}){rough_=.8;cloth_=1.;float sh=1.-smoothstep(.002,.009,px),st=floor(fract(vSd*5.7)*3.);vec3 gd=mix(vec3(.5,.31,.06),vec3(.42,.035,.05),step(.6,fract(vSd*3.3)));col*=.93+.12*vn(vO.xy*17.+vO.z*13.);
 vec2 g=fract(vQ/.052)-.5,g2=fract(vQ/.026+.25)-.5;vec3 lt=min(col*2.6+.16,vec3(.85));if(st<.5)col=mix(col,lt,(1.-smoothstep(.09,.15,length(g)))*sh*.8+(1.-smoothstep(.06,.12,length(g2)))*sh*.4);else if(st<1.5)col=mix(col,lt,(1.-smoothstep(.03,.07,abs(abs(g.x)+abs(g.y)-.26)))*sh*.5);else col=mix(col,col*.6,smoothstep(.1,.16,abs(fract(vQ.y/.11)-.5))*.3);
 float bd=vQ.y;col=mix(col,gd*(.75+.5*step(.5,fract(vQ.x/.03+step(.032,bd)*.5))*sh),(1.-smoothstep(.055,.058+px,bd))*.92);col=mix(col,gd*.55,(1.-smoothstep(.002,.004+px,abs(bd-.07)))*.8);}
else if(mt==${SHIRT}||mt==${CHECK}){rough_=.94;cloth_=1.;float u=min(vQ.x,1.-vQ.x),v=vQ.y,d=1.-smoothstep(.0012,.005,px);col*=.8+.1*vn(vO.xy*15.+vO.z*12.);
 if(mt==${CHECK}){vec2 q=vec2(vQ.x*26.,v*17.);vec2 l=smoothstep(.36,.42,abs(fract(q)-.5));col*=1.-.38*max(l.x,l.y)*(.35+.65*d);col*=1.-.25*l.x*l.y;}
 col*=1.-.5*(1.-smoothstep(.0,.0035,abs(u-.017)))*d*step(vQ.x,.5);if(u<.02){vec2 b=vec2(u*.8,(fract(v*7.)-.5)*.1);col=mix(col,vec3(.75),(1.-smoothstep(.004,.006,length(b)))*d*.7);}
 vec2 pk=vec2(abs(vQ.x-.905)-.045,abs(v-.70)-.075);float pd=max(pk.x*.8,pk.y*.6);col*=1.-.42*(1.-smoothstep(.0,.004,abs(pd)))*d;}`;
const mat=objMat({key:'people',bend,fm});

// ---------------------------------------------------------------- heads
const SK=[158,96,62].map(v=>v*.62); // mid brown skin; tint 3 makes it lighter or darker for each person
const heads=new Map(); // the same head serves many figures
function headSolid(o,h){const k=JSON.stringify([h.kind,h.hair,h.q,!!h.bun,!!h.long,!!h.bald]);if(!heads.has(k)){const t=new Obj();t.bone(0);headMesh(t,h);heads.set(k,t)}o.stamp(heads.get(k))}
function headMesh(o,{kind=0,hair='#17120f',q=0,bun=false,long=false,bald=false}){ // around the middle of the head, looking to +x
  const hc=rgb(hair),wo=kind===2,sk={c:SK,mat:FACE+kind,tint:3},hp={c:hc,mat:MAT.HAIR,tint:0},ch=kind===4?1.03:1;
  if(q>1){o.pen(SK,MAT.SKIN,3).ell(.012,-.012,0,.086,.112,.07,8,6);o.pen(hair,MAT.HAIR).ell(-.018,.03,0,.093,.092,.08,8,5);return}
  const line=x=>x>0?lerp(-.002,bald?.1:.079,Math.min(1,x/.08)):lerp(-.002,wo?-.05:-.07,Math.min(1,-x/.055));
  const f=(x,y,z)=>{const p=[x,y,z],s=[x,y,Math.abs(z)];let d=SD.ell(p,[-.010,.028,0],[.093*ch,.094,.0745]);d=SD.smin(d,SD.ell(p,[.022,-.034,0],[.064,.078,.054]),.05);d=SD.smin(d,SD.ell(p,[.054,-.083,0],[.027,.021,wo?.02:.026]),.035);
    d=SD.smin(d,SD.cap(s,[.04,-.055,.034],[-.012,-.022,.056],.017),.03);d=SD.smin(d,SD.cap(p,[-.022,-.07,0],[-.034,-.2,0],wo?.046:.054,wo?.05:.062),.03);
    d=SD.smin(d,SD.cap(s,[.079,.0285,.012],[.066,.027,.044],wo?.009:.0125),.018);d=SD.smin(d,SD.ell(s,[.066,-.018,.037],[.02,.017,.019]),.02);d=SD.smax(d,-SD.ell(s,[.099,.011,.0315],[.02,.0115,.0165]),.014);d=SD.smin(d,SD.ell(s,[.072,.0115,.0315],[.0125,.0115,.0135]),.004);
    d=SD.smin(d,SD.cap(p,[.084,.018,0],[.106,-.018,0],.0065,.0105),.014);d=SD.smin(d,SD.ell(s,[.096,-.024,.0095],[.011,.0075,.0075]),.008);d=SD.smin(d,SD.ell(p,[.083,-.0465,0],[.0125,.0062,.022]),.008);d=SD.smin(d,SD.ell(p,[.082,-.057,0],[.012,.0065,.019]),.007);
    d=SD.smin(d,SD.ell(s,[-.004,.003,.079],[.017,.029,.0095]),.008);
    if(!bald||y<.06){let h=SD.ell(p,[-.013,.034,0],[.105,.107,.0865]);h=SD.smax(h,(line(x)-y)*.72,.034);h+=.0022*Math.sin(z*210+x*60);if(bun)h=SD.smin(h,SD.ell(p,[-.112,-.012,0],[.036,.038,.042]),.02);d=Math.min(d,h)}return d};
  const pen=(x,y,z)=>{let h=SD.ell([x,y,z],[-.013,.034,0],[.105,.107,.0865]);const onHair=(!bald||y<.06)&&(Math.abs(h)<.006&&y>line(x)-.012||bun&&x<-.098);return onHair?{...hp,uv:[z,y]}:{...sk,uv:[z,y],...(!bald&&y>.06-9*z*z?{c:hc,tint:0}:{})}};
  o.sdf(f,[-.17,-.21,-.106],[.135,.155,.106],q?.0205:.0112,pen);
  if(long)for(const s of[-1,1]){o.pen(hair,MAT.HAIR).tube([[-.03,-.03,s*.085],[-.02,-.12,s*.098],[0,-.24,s*.1]],t=>.017-.006*t+.003*Math.sin(t*34),q?5:7,{smooth:q?4:12});o.pen('#b3262c',MAT.CLOTH).ell(0,-.225,s*.1,.016,.012,.016,7,5)}
}
const headLook=(J,yaw=0)=>{const m=new K.THREE.Matrix4(),f=J.f,r=J.r;m.makeBasis(new K.THREE.Vector3(...f),new K.THREE.Vector3(0,1,0),new K.THREE.Vector3(...r));m.setPosition(...J.head);if(yaw)m.multiply(new K.THREE.Matrix4().makeRotationY(-yaw));return m};
function turban(o,c,q,tail){const n=q?12:26,m=q?5:14;o.pen(c,MAT.CLOTH);for(const k of q>1?[0]:[0,1,2]){const y=.052+k*.03,R=.098-k*.012,r=.027-k*.002;o.grid((u,v)=>{const a=u*6.28318,b=v*6.28318,w=r*(1+.16*Math.sin(b*3+a*4+k*2)),t=(k%2?-1:1)*.2;return[-.012+Math.cos(a)*(R+w*Math.cos(b))*1.07,y+w*Math.sin(b)*1.05+t*Math.cos(a+k*2)*.07,Math.sin(a)*(R*.86+w*Math.cos(b))]},n,m,{wrap:true})}
  o.ell(-.012,.1,0,.085,.052,.07,q?8:14,q?5:8);if(tail&&!q)o.tube([[-.1,.05,.03],[-.14,-.06,.05],[-.12,-.2,.06]],t=>.02+.012*t,6,{smooth:6,flat:.35})}
function cap(o,c,q){o.pen(c,MAT.CLOTH);o.loft([K.ring([-.008,.052,0],.101,.083,q?10:20),K.ring([-.01,.095,0],.098,.078,q?10:20),K.ring([-.012,.128,0],.088,.05,q?10:20),K.ring([-.012,.136,0],.07,.02,q?10:20)])}
function helmet(o,c,q){const n=q?10:20;o.pen(c,MAT.PAINT).lathe([[.118,-.055],[.13,.0],[.132,.05],[.112,.11],[.07,.145],[0,.158]],n,{x:-.012,arc:4.5,start:.9});o.lathe([[.131,.035],[.133,.06],[.112,.112],[.07,.146],[0,.159]],n,{x:-.012});o.pen('#161a1f',MAT.GLASS).lathe([[.127,-.04],[.134,.0],[.133,.04]],q?6:12,{x:-.01,arc:1.8,start:-.9})}
// end of a sari or dupatta over the head, falling behind the shoulders
function hood(o,q,m=SARI,drop=.42){const nu=q?8:22,nv=q?6:18;o.grid((u,v)=>{const s=(u-.5)*2,a=Math.abs(s),g=Math.sign(s),k=Math.min(1,v/.55),th=lerp(-.98,1.5,k),ph=Math.min(a/.62,1)*1.42,dn=Math.max(0,(a-.62)/.38),bk=Math.max(0,(v-.55)/.45);
    let x=-.016-Math.sin(th)*.124*Math.max(.25,Math.cos(ph*.8)),y=.032+Math.cos(ph)*(Math.cos(th)*.106+.012)+.012,z=g*Math.sin(ph)*.099;y-=dn*(.155+.05*k);z+=g*dn*(.018+.03*k);x-=dn*.02-(1-k)*.012;if(bk){y-=bk*drop*(1-.25*a);x-=.05*Math.sin(bk*2.6)-.012*bk;z*=1+.75*bk}
    const w=.004*Math.sin(s*17+v*9)*(k*.7+bk);return[x-w,y,z+w]},nu,nv,{});const c=(nu+1)*(nv+1),t=o.t;for(let i=0;i<c;i++){const k=(t.length/2-c+i)*2;const u=t[k],v=t[k+1];t[k]=u*.6;t[k+1]=v*.75+.0}}

// ---------------------------------------------------------------- hands and feet
function hand(o,w,d,side,grip,q,J){ // w: wrist, d: direction of the forearm, side -1 left, 1 right
  o.pen(SK,MAT.SKIN,3);if(q>1){o.tube([w,add(w,d,.13)],.032,4);return}
  if(grip){const c=add(w,d,.055);o.ell(...c,.042,.034,.045,q?7:12,q?5:8);if(!q)for(let i=0;i<4;i++){const z=side*(-.03+i*.02),b=add(c,J.r,z),P=[];for(let k=0;k<=5;k++){const a=2.3-k*.72;P.push(add(add(b,J.f,Math.cos(a)*.034+.012),[0,1,0],Math.sin(a)*.032-.004))}o.tube(P,.0098,6)}return}
  const hang=Math.abs(d[1])>.7,t=hang?norm(sub(J.f,mul(d,dot(J.f,d)))):mul(J.r,-side),s=hang?mul(J.r,-side):norm(sub([0,-1,0],mul(d,-d[1]))),sm=(a,b,c)=>add(add(add(w,d,a),t,b),s,c);
  {const R=[];for(const[a,b,c]of[[-.01,.024,.02],[.03,.034,.02],[.07,.04,.0165],[.098,.038,.012]]){const k=[];for(let i=0;i<(q?6:10);i++){const g=i/(q?6:10)*6.283;k.push(add(add(add(w,d,a),t,Math.cos(g)*b),s,Math.sin(g)*c))}R.push(k)}o.loft(R)}if(q){o.tube([sm(.08,0,0),sm(.165,0,.018)],.02,5,{flat:.6});return}
  for(let i=0;i<4;i++){const b=-.028+i*.0188,L=[.058,.075,.08,.07][i];o.tube([sm(.09,b,0),sm(.09+L*.55,b*1.02,.008),sm(.09+L*.95,b,.027)],k=>.0096-.0022*k,6)}
  o.tube([sm(.02,.024,.004),sm(.055,.046,.014),sm(.09,.05,.026)],k=>.0125-.0035*k,6)}
function foot(o,p,J,q,shoe='#4a3324',closed=false){ // p: point on the ground under the ankle
  const f=J.f,r=J.r;if(q>1){o.pen(closed?shoe:SK,closed?MAT.LEATHER:MAT.SKIN,closed?0:3).tube([add(p,[0,.035,0],1),add(add(p,f,.15),[0,.02,0])],.036,4);return}
  const n=q?6:12,R=[[-.062,.022,.02,.026],[-.05,.032,.032,.036],[0,.05,.05,.038],[.05,.042,.042,.043],[.1,.03,.028,.047],[.145,.022,.018,.044],[.168,.018,.009,.026]],S=[];for(const[x,y,h,w]of R){const c=add(add(p,f,x),[0,y+.006,0]),k=[];for(let i=0;i<n;i++){const a=i/n*6.283;k.push(add(add(c,r,Math.cos(a)*w),[0,1,0],Math.sin(a)*h))}S.push(k)}
  o.pen(closed?shoe:SK,closed?MAT.LEATHER:MAT.SKIN,closed?0:3).loft(S);const so=[];for(const[x,w]of[[-.072,.03],[-.05,.042],[.02,.04],[.1,.052],[.15,.048],[.178,.026]])so.push([x,w]);
  o.pen('#2a211b',MAT.RUBBER);const ed=[...so.map(([x,w])=>[x,w]),...so.slice().reverse().map(([x,w])=>[x,-w])];o.loft([0,.017].map(y=>ed.map(([x,z])=>add(add(add(p,f,x),r,z),[0,y,0]))));
  if(!closed&&!q){o.pen(shoe,MAT.LEATHER);for(const[x,h]of[[.075,.052],[.03,.074]]){const P=[];for(let i=0;i<=8;i++){const a=i/8*3.1416;P.push(add(add(add(p,f,x),r,Math.cos(a)*.05),[0,.012+Math.sin(a)*h,0]))}o.tube(P,.008,5,{flat:.5})}}}

// ---------------------------------------------------------------- the dressed body
// rows of [height above the hip joint, half depth, half width, forward shift]
const TORSO={m:[[-.13,.150,.206,.004],[-.05,.146,.200,.002],[.05,.128,.176,0],[.14,.116,.160,.004],[.24,.118,.168,.004],[.34,.122,.184,0],[.41,.112,.192,-.006],[.462,.09,.168,-.012],[.497,.068,.105,-.018],[.52,.058,.066,-.02]],
 f:[[-.02,.128,.165,0],[.06,.112,.146,0],[.13,.1,.130,.003],[.2,.104,.136,.008],[.28,.122,.150,.016],[.34,.12,.158,.012],[.41,.098,.166,-.004],[.455,.078,.142,-.012],[.49,.058,.088,-.018],[.512,.05,.056,-.02]]};
const legBone=s=>p=>{const b=s<0?1:4;if(p[1]<KNEE+.06)return[b+1,sstep(KNEE+.06,KNEE-.06,p[1])===undefined?1:1-sstep(KNEE-.06,KNEE+.06,p[1])];return[b,1-sstep(HIP-.12,HIP+.05,p[1])]};
const armBone=s=>p=>{const b=s<0?7:9;return p[1]<ELB+.05?[b+1,1-sstep(ELB-.05,ELB+.05,p[1])]:[b,1-sstep(SHO-.02,SHO+.06,p[1])]};
function body(o,J,L){
  const q=L.lod||0,wo=L.sex==='f',up=J.up,r=J.r,F=norm(sub(J.f,mul(up,dot(J.f,up)))),S=J.s||1,T=TORSO[wo?'f':'m'],rig=L.rig,pt=(h,a,off=0,k=0)=>{ // point on the clothed trunk
      let i=0;while(i<T.length-2&&h>T[i+1][0])i++;const A=T[i],B=T[i+1],t=clamp((h-A[0])/(B[0]-A[0]),0,1),g=j=>lerp(A[j],B[j],t),c=Math.cos(a),s=Math.sin(a),e=.86,U_=Math.sign(c)*Math.pow(Math.abs(c),e)*(g(1)+off),W=Math.sign(s)*Math.pow(Math.abs(s),e)*(g(2)+off);return add(add(add(J.hip,up,h*S),F,(U_+g(3)+k)*S),r,W*S)};
  const seg=[22,12,7][q],top=L.top||'#dfe3e4',bot=L.bottom||'#2f3542',tt=L.tintTop||0,tb=L.tintBottom||0,R=f=>{if(rig)o.rig=f},kind=L.face??(wo?2:0),J2=J.sit;
  R(()=>[0,0]);
  // trunk
  const h0=L.hem??(wo?-.02:-.13),rows=[14,7,4][q],flare=L.flare||0;o.pen(top,q>1?MAT.CLOTH:L.check?CHECK:L.plain||wo?MAT.CLOTH:SHIRT,tt);
  o.grid((u,v)=>{const h=lerp(h0,T.at(-1)[0],v),a=u*6.28318,lo=Math.max(0,1-(h+.13)/.32),fl=flare*Math.max(0,.1-h)/.3;return pt(h,a,.004+fl+(q>1?0:(.0045+.004*lo)*Math.sin(a*5+h*31)*Math.sin(h*17+a*2)+.003*Math.sin(a*11-h*40)*lo+fl*.35*Math.sin(a*14)))},seg,rows,{wrap:true,out:add(J.hip,up,.2)});
  if(!wo&&!q){const c=add(add(J.hip,up,.512*S),F,-.018*S),P=[];for(let i=0;i<=16;i++){const a=.32+i/16*5.64;P.push(add(add(add(c,F,Math.cos(a)*.066),r,Math.sin(a)*.07),up,.006-.016*Math.cos(a)))}if(!L.tee)o.tube(P,.0125,6,{flat:.6})}
  // seat of the trousers or petticoat
  o.pen(bot,wo&&!L.suit?SARI:MAT.CLOTH,tb);if(!wo||L.suit)o.ell(...add(J.hip,up,.01),.118*S,.12*S,.158*S,[14,9,6][q],[9,6,4][q]);
  // legs
  const sari=wo&&!L.suit&&!L.frock;
  if(J2&&wo&&!L.suit){R(null);const m=(a,b)=>mix(a,b,.5),k=m(...J.kn),h=add(J.hip,up,.03),fo=add(m(...J.fo),[0,.1,0]);o.pen(bot,SARI,tb);const c=o.t.length;o.tube([add(h,J.f,-.05),mix(h,k,.5),add(k,J.f,.0),mix(k,fo,.5),fo],t=>(t<.5?lerp(.172,.128,t*2):lerp(.128,.15,t*2-1))*(1+.03*Math.sin(t*30)),[16,10,6][q],{smooth:[14,8,4][q],flat:.68});for(let i=c;i<o.t.length;i+=2){o.t[i]*=.9;o.t[i+1]=(1-o.t[i+1])*.95}}
  else if(sari||L.frock){const y0=L.frock?.5:.035,y1=HIP+.1;R(p=>[12,Math.pow(clamp((HIP+.02-p[1])/HIP,0,1),1.15)]);o.pen(bot,L.frock?MAT.CLOTH:SARI,tb);const c=o.t.length,nu=[40,16,8][q],nv=[14,6,3][q];o.grid((u,v)=>{const a=u*6.28318,k=1-v,fr=Math.exp(-Math.pow(Math.min(a,6.28318-a)/.42,2)),am=q>1?0:k*(.011*Math.sin(a*8+k*2)+.008*Math.sin(a*13+1.7)+fr*.012*Math.sin(a*36)),g=L.frock?1.25:1,x=lerp(.118,.186*g,Math.pow(k,.75))+am,z=lerp(.142,.212*g,Math.pow(k,.7))+am;return[Math.cos(a)*x+.012*k,lerp(y0,y1,v)+(q?0:.008*Math.sin(a*8)*k*k),Math.sin(a)*z]},nu,nv,{wrap:true,out:[0,.5,0]});for(let i=c;i<o.t.length;i+=2){o.t[i]*=1.2;o.t[i+1]*=y1-y0}}
  const n=[12,8,5][q],bare=L.frock||L.shorts,w=L.wide||0;
  for(const i of[0,1]){const s=i?1:-1,k=J.kn[i],a=J.hj[i],g=J.fo[i],an=add(g,[0,.085*S,0]);if(sari&&q>1&&!J2)continue;
    if(!(wo&&!L.suit&&!L.frock)||bare){R(legBone(s));const tr=[a,mix(a,k,.5),k,mix(k,an,.5),add(an,[0,-.028,0])];
      if(bare){o.pen(SK,MAT.SKIN,3).tube([mix(a,k,.55),k,add(mix(k,an,.4),J.f,-.014),an],t=>[.062,.05,.05,.033][Math.min(3,Math.round(t*3))],n,{smooth:[9,5,2][q],cap:false});if(L.shorts){o.pen(bot,MAT.CLOTH,tb).tube([a,mix(a,k,.5),mix(a,k,.92)],t=>.088-.004*t,n,{smooth:[5,3,2][q]})}}
      else o.pen(bot,MAT.CLOTH,tb).tube(tr,t=>{const b=t<.5?lerp(.094+w,.068+w*1.3,t*2):lerp(.068+w*1.3,.058+w*.9,t*2-1);return S*(b+(q>1?0:.0035*Math.sin(t*46+s)*Math.max(0,1-Math.abs(t-.52)*4)+.0055*Math.sin(t*70)*Math.max(0,(t-.84)*6)))},n,{smooth:[16,8,3][q]});
      if(L.drape&&!q){o.pen(bot,MAT.CLOTH,tb);for(let j=0;j<5;j++){const z=s*(.1+.028*Math.sin(j*2.1)),x=.05-.03*j;o.tube([[x*.6,.84,z*.7],[x+.02,.6,z+s*.03],[x*.8,.32,z+s*.02],[x*.7,.17,z]],t=>.017+.005*Math.sin(t*3),5,{smooth:9})}}}
    R(()=>[s<0?3:6,1]);foot(o,g,J,q,L.shoe,L.closed)}
  // arms
  for(const i of[0,1]){const s=i?1:-1,a=J.sh[i],e=J.el[i],h=J.ha[i],d=norm(sub(h,e)),wr=add(h,d,L.grip?-.055:0),held=L.held?.[i]||J2;R(held?()=>[0,0]:armBone(s));const sl=L.sleeve??(wo?.5:.62),full=sl>1.5,na=[11,7,4][q];
    const in_=add(add(a,r,-s*.1),up,-.034),cap=add(add(a,r,-s*(wo?.036:.022)),up,wo?-.062:-.054);o.pen(SK,MAT.SKIN,3);if(!full)o.tube([mix(a,e,Math.max(0,sl-.2)),e,mix(e,wr,.35),wr],t=>lerp(.046,.027,t)*(wo?.86:1)*(1+.13*Math.sin(clamp((t-.3)*2.2,0,1)*3.14)),na,{smooth:[10,5,2][q],cap:false});
    const E=full?[in_,cap,mix(a,e,.55),e,mix(e,wr,.5),mix(e,wr,.96)]:[in_,cap,mix(a,e,lerp(.34,sl,.4)),mix(a,e,sl)];o.pen(L.sleeveC||top,L.check&&q<2?CHECK:MAT.CLOTH,L.sleeveC?tb:tt).tube(E,t=>(wo?.85:1)*Math.pow(Math.min(1,(t+.06)/(full?.22:.4)),.35)*(full?lerp(.066,.041,t)+(q>1?0:.004*Math.sin(t*50)*Math.max(0,1-Math.abs(t-.5)*3.4)):lerp(.066,.061,t))+(L.loose||0)*t,na,{smooth:[full?16:9,full?8:5,3][q]});
    hand(o,wr,d,s,L.grip,q,J);if(wo&&!q){o.pen('#b4872f',MAT.CHROME);for(let k=0;k<4;k++){const c=add(wr,d,-.012-k*.011),P=[],x=norm(cross(d,[.3,.2,1])),y=cross(d,x);for(let j=0;j<=10;j++)P.push(add(add(c,x,Math.cos(j*.628)*.029),y,Math.sin(j*.628)*.029));if(k%2)o.pen('#8e1f2b',MAT.PAINT);else o.pen('#b4872f',MAT.CHROME);o.tube(P,.0036,4)}}}
  // the sari end comes over the right shoulder and spreads across the front, the Gujarati way
  if(wo&&(sari||L.dupatta)&&q<2){R(p=>[0,0]);const m=L.dupatta?MAT.CLOTH:SARI;o.pen(bot,m,tb);const c=o.t.length,nu=q?6:16,nv=q?6:16;o.grid((u,v)=>{const s=u*2-1,a=lerp(1.12,-.12,Math.pow(v,.8))+s*lerp(.42,1.18,v),h=lerp(.482,L.dupatta?.13:-.12,v)-(L.dupatta?.0:.03)*s*v-.035*(1-v)*Math.abs(s);let p=pt(Math.max(h,T[0][0]),a,.013+.006*v+.026*v*v*v+(q?0:.007*Math.sin(s*11+v*6)*v));if(h<T[0][0])p=add(p,up,h-T[0][0]);return p},nu,nv,{out:add(J.hip,up,.2)});for(let i=c;i<o.t.length;i+=2){o.t[i]*=.5;o.t[i+1]=(1-o.t[i+1])*.62}
    if(sari)o.grid((u,v)=>{const s=u*2-1;return pt(lerp(.485,-.02,v),3.05-s*lerp(.55,1.2,v)+.45*(1-v),.012+(q?0:.005*Math.sin(s*9)))},q?5:10,q?4:9,{out:add(J.hip,up,.2)})}
  // head
  R(p=>[11,sstep(SHO+.06,SHO+.16,p[1])]);o.pushM(headLook(J,J.look));const hd=L.head||'bare';if(S!==1)o.push(0,-.02,0,0,0,0,L.headScale||1);
  headSolid(o,{kind,q,hair:L.hair||(kind===3?'#8d8a84':'#17120f'),bun:wo&&hd!=='pallu'&&!L.plaits,long:L.plaits,bald:L.bald});
  if(hd==='turban')turban(o,L.headColor||'#ece7dc',q,true);else if(hd==='cap')cap(o,L.headColor||'#d9d5ca',q);else if(hd==='helmet')helmet(o,L.headColor||'#b3b6b8',q);else if(hd==='pallu'){o.pen(bot,q>1?MAT.CLOTH:SARI,tb);if(q>1)o.ell(-.028,.022,0,.105,.115,.095,7,5);else hood(o,q,SARI,J2?.34:.42)}
  if(L.onHead)L.onHead(o,q);if(S!==1)o.pop();o.pop();o.rig=null;return o}
// a seated, riding or driving person for vehicles: joints from K.seat()
function person(o,J,look={}){const b=o.k.bone;o.bone(99);const r=o.rig;o.rig=()=>[99,255];const p=body(o,{...J,sit:1,fo:J.fo.map(f=>add(f,[0,-.01,0]))},{grip:true,...look,hem:look.sex==='f'?-.02:-.07,rig:false,top:look.top,bottom:look.bottom});o.rig=r;o.bone(b);return p}

// ---------------------------------------------------------------- standing joints
function standJ({arms,z=.092,s=1}={}){const J={s:1,hip:[0,HIP,0],f:[1,0,0],r:[0,0,1],up:norm([.02,1,0]),look:0,neck:[0,HIP+.52,0],head:[.012,1.575,0],sh:[[-.012,SHO,-.182],[-.012,SHO,.182]],hj:[[0,HIP,-z],[0,HIP,z]],kn:[[.006,KNEE,-z],[.006,KNEE,z]],fo:[[0,0,-z-.008],[0,0,z+.008]],el:[[-.03,ELB,-.232],[-.03,ELB,.232]],ha:[[.028,.845,-.236],[.028,.845,.236]]};
  if(arms)arms.forEach((a,i)=>{if(!a)return;const[e,h]=K.reach(J.sh[i],a.h,.275,.25,a.e);J.el[i]=e;J.ha[i]=h});return J}
const make=(L,J=standJ(),extra)=>[0,1,2].map(q=>()=>{const o=new Obj(),l={rig:true,...L,lod:q};body(o,J,l);if(extra){o.rig=null;o.bone(0,0);extra(o,q)}return{geo:o.geo()}});
const lods=g=>[{make:g[0],dist:small?9:15,max:small?8:20},{make:g[1],dist:small?26:42,max:small?26:60},{make:g[2]}];
const W=[250,250,250],shirts=['#d9d6cb','#bccad4','#8fa6b8','#a9b59a','#c9b48e','#7c8ea3','#c7a9a0','#e4e1d6','#6d7f6b'],pants=['#3a3f4a','#4c4740','#2c3038','#6b6252','#55606b','#7a7058'],saris=['#9e2f2c','#b8662a','#1f6a52','#6b3566','#b98d34','#94294f','#27507c','#3f7a72','#a8483f'],blouse=['#7c2430','#8a6a24','#1f4a3f','#3d2348','#30343f'];
const pot=(o,q,y,k,c)=>{const n=[24,12,7][q];o.pen(c,q>1?MAT.STEEL:MAT.CHROME).lathe([[.05*k,0],[.112*k,.03*k],[.15*k,.095*k],[.14*k,.15*k],[.075*k,.2*k],[.062*k,.222*k],[.088*k,.245*k],[.084*k,.25*k],[.055*k,.228*k]],n,{y,x:-.012})};
const stick=(z,x=.2)=>(o,q)=>o.pen('#6b4a2c',MAT.WOOD).tube([[x+.03,0,z],[x,.5,z],[x-.01,.98,z]],t=>.012+.004*t,q>1?4:7);
const bag=c=>(o,q)=>{o.pen(c,MAT.CLOTH).rbox(-.205,.98,0,.15,.36,.28,.05,q?1:3);if(q>1)return;o.pen(mul(rgb(c),.6),MAT.CLOTH).rbox(-.285,1.0,0,.05,.17,.21,.02,1);for(const s of[-1,1])o.tube([[-.13,1.32,s*.1],[-.02,1.415,s*.115],[.105,1.33,s*.105],[.112,1.18,s*.115],[.02,1.03,s*.15],[-.13,1.0,s*.13]],.014,5,{smooth:12,flat:.5})};
const V=[];
const addV=(v,L,J,x)=>V.push({...v,stride:1.12*(v.size||1),lods:lods(make({sex:v.sex,tintTop:1,tintBottom:2,top:W,bottom:W,...L},J,x))});
addV({id:'shirt',sex:'m',share:4,c1:shirts,c2:pants},{shoe:'#3b2a20'});
addV({id:'check',sex:'m',share:2.4,c1:['#a7b6c4','#b98f86','#a9b08f','#c4b694','#8c99ad'],c2:pants},{check:true,sleeve:2,face:1},standJ({arms:[null,{h:[-.13,.93,.13],e:[-.6,-.2,.8]}]}));
addV({id:'farmer',sex:'m',share:3,c1:['#bab3a2','#aea694','#c4beae'],c2:['#b5ad9b','#aaa28e','#beb7a6']},{plain:true,sleeve:2,flare:.12,hem:-.13,wide:.03,drape:true,head:'turban',headColor:'#c9c2b0',shoe:'#5a3a24'});
addV({id:'farmer-red',sex:'m',share:1.4,c1:['#bab3a2','#aea694'],c2:['#b5ad9b','#aaa28e']},{plain:true,sleeve:2,flare:.1,wide:.028,drape:true,head:'turban',headColor:'#74251d',face:3,shoe:'#5a3a24'});
addV({id:'elder',sex:'m',share:1.4,c1:['#beb8a8','#b4ad9c'],c2:['#b8b1a0','#a9a18f']},{plain:true,sleeve:2,hem:-.13,flare:.05,wide:.02,head:'cap',face:3,held:[0,1]},standJ({arms:[null,{h:[.19,.97,.235],e:[-.8,-.5,.6]}]}),stick(.245));
addV({id:'youth',sex:'m',share:2.4,c1:['#4b5d73','#8b3a34','#50604d','#c9c6bc','#2f3238','#b08a3c'],c2:['#3c4d63','#2b3442','#55606b','#3a3a3c']},{tee:true,plain:true,sleeve:.55,face:1,closed:true,shoe:'#c9c6bf',held:[1,0]},standJ({arms:[{h:[.24,1.13,-.1],e:[-.7,-1,-.4]},null]}),(o,q)=>{if(q<2)o.pen('#15171b',MAT.GLASS).push(.268,1.166,-.098,0,0,-1.05).rbox(0,0,0,.011,.145,.07,.004,1).pop()});
addV({id:'sari',sex:'f',share:4,c1:blouse,c2:saris},{head:'pallu',shoe:'#6a4630'});
addV({id:'sari-pot',sex:'f',share:1.7,c1:blouse,c2:saris},{head:'pallu',shoe:'#6a4630',held:[0,1],onHead:(o,q)=>{o.pen('#a8483f',MAT.CLOTH).lathe([[.045,.142],[.082,.15],[.08,.172],[.05,.18]],q?8:16,{x:-.012});pot(o,q,.172,1,'#b98a45');pot(o,q,.39,.74,'#b9bcbc')}},standJ({arms:[null,{h:[.02,1.8,.15],e:[.1,.3,1]}]}));
addV({id:'suit',sex:'f',share:2,c1:['#3f7a72','#a5566a','#7b6aa0','#c08a3e','#4f7da0','#8c3f3c'],c2:['#d9cdb4','#e1d9c6','#5c3a55','#c9b37a']},{suit:true,dupatta:true,plain:true,hem:-.02,sleeve:1.2,wide:.012,shoe:'#7a5236',long:true},standJ(),(o,q)=>{o.rig=p=>[12,.5*clamp((HIP+.02-p[1])/HIP,0,1)];o.pen(W,MAT.CLOTH,1).grid((u,v)=>{const a=u*6.28318,k=1-v,w=q>1?0:k*.01*Math.sin(a*9);return[Math.cos(a)*(lerp(.126,.176,k)+w),lerp(.44,1.0,v),Math.sin(a)*(lerp(.156,.226,Math.pow(k,.6))+w)]},[26,12,7][q],[8,4,2][q],{wrap:true,out:[0,.7,0]});o.rig=null});
addV({id:'schoolgirl',sex:'f',child:true,size:.76,share:1,c1:['#dfe2e4'],c2:['#2f4566','#7a2f33']},{frock:true,plain:true,plaits:true,face:4,sleeve:.6,closed:true,shoe:'#1c1a1a'},standJ(),bag('#5a3f6e'));
addV({id:'schoolboy',sex:'m',child:true,size:.79,share:1.1,c1:['#dfe2e4','#c4d3de'],c2:['#2f4566','#6b5236']},{shorts:true,face:4,sleeve:.6,closed:true,shoe:'#1c1a1a'},standJ(),bag('#2f5a7a'));
// elders on the edge of a verandah, seat at y 0
const SJ=(ha,o={})=>({...seat({hip:[-.02,.1,0],lean:.1,hands:ha,feet:[[.43,-.38,-.11],[.45,-.38,.12]],...o}),sit:1}),sitV=(L,J,x)=>lods([0,1,2].map(q=>()=>{const o=new Obj();o.rig=()=>[99,1];person(o,J,{...L,lod:q});if(x){o.rig=()=>[99,1];x(o,q)}o.rig=null;return{geo:o.geo()}}));
const knees=[[.33,.27,-.13],[.33,.27,.13]],sitters=[
 {id:'sit-turban',share:2,c1:['#bbb4a4','#aea694'],c2:['#b3ab99','#a79f8b'],lods:sitV({sex:'m',face:3,top:W,tintTop:1,bottom:W,tintBottom:2,plain:true,sleeve:2,wide:.02,head:'turban',headColor:'#dcd6c6',grip:false},SJ(knees))},
 {id:'sit-stick',share:1.5,c1:['#bfb9aa','#b2ab99'],c2:['#b8b1a0','#a59d88'],lods:sitV({sex:'m',face:3,top:W,tintTop:1,bottom:W,tintBottom:2,plain:true,sleeve:2,wide:.02,head:'cap'},SJ([[.4,.36,-.03],[.4,.33,.04]],{lean:.24}),(o,q)=>o.pen('#6b4a2c',MAT.WOOD).tube([[.5,-.38,0],[.42,.42,0]],.013,q>1?4:7))},
 {id:'sit-sari',share:1,c1:blouse,c2:saris,lods:sitV({sex:'f',hair:'#5e5a55',top:W,tintTop:1,bottom:W,tintBottom:2,head:'pallu',grip:false},SJ(knees))}];
return{mat,person,variants:V,sitters,glsl:fm};
}
