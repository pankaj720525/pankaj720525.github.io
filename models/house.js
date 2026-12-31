// Houses of the village: walls, roofs, verandahs, yards, and the wall shader that every building shares.
// Detail comes in four steps: baseB (always), midB (under 1700 m), nearB (under 560 m), fineB (the houses right around the viewer).
import makeFine from './house-fine.js';
export default function makeHouse(K){
const {THREE,patch,rgb,mul,lerp,clamp,shop}=K;
const FH=3.1;
const hh=(a,b,c,k)=>{let n=(a*37+b*91+c*17+k*53)%251;n=(n*n*3+n*7+11)%251;return((n*n*5+a*13+n)%251)/251}; // exact twin of the GLSL below
const bmat=patch(new THREE.MeshStandardMaterial({vertexColors:true}),{key:'bld',
 vd:'attribute vec4 aU,aI;varying vec4 vU,vI;uniform float uShop;float hh(float a,float b,float c,float k){float n=mod(a*37.+b*91.+c*17.+k*53.,251.);n=mod(n*n*3.+n*7.+11.,251.);return mod(n*n*5.+a*13.+n,251.)/251.;}',
 // shutters of open shops (part 41) are rolled up
 vm:'vU=aU/50.;vI=aI;if(aI.w>40.5&&aI.w<41.5&&aU.z>0.)transformed.y+=step(hh(aI.y,7.,aI.x,4.),uShop)*aU.z/50.;',
 fd:`varying vec4 vU,vI;
float hh(float a,float b,float c,float k){float n=mod(a*37.+b*91.+c*17.+k*53.,251.);n=mod(n*n*3.+n*7.+11.,251.);return mod(n*n*5.+a*13.+n,251.)/251.;}
float sg_(float x){return x<0.?-1.:1.;}
float bx(vec2 c,vec2 o,vec2 h){vec2 q=abs(c-o)-h;return max(q.x,q.y);}`,
 fm:`
int part=int(vI.w+.5),tq=int(vI.y+.5),wk=tq/16,typ=tq-wk*16;float sd=floor(vI.x+.5),fl=floor(vI.z+.5);vec3 col=diffuseColor.rgb;
float px=max(length(vec2(dFdx(vU.x),dFdy(vU.x))),length(vec2(dFdx(vU.y),dFdy(vU.y))));
vec2 ux=dFdx(vU.xy)*vec2(1.,-1.),uy=dFdy(vU.xy)*vec2(1.,-1.);
if(part==0||part==3||part==7){
 float u=vU.x,v=vU.y,W=vU.z,H=vU.w;vec2 uv=vec2(u,-v);
 float t4=hh(sd,4.,2.,8.),t5=hh(sd,9.,1.,5.);
 bool stone=typ==6||(typ==1&&part!=0&&t5<.42),brick=!stone&&(typ<2&&part!=0&&t5>.42&&t5<.56),bare=!stone&&!brick&&typ<2&&t5>.86;if(wk>0){stone=wk==4;brick=wk==3;bare=wk==2;t4=0.;}
 vec4 P=tx(0.,uv/1.7+sd*.13,ux/1.7,uy/1.7),C2=tx(8.,uv/2.9+sd*.31,ux/2.9,uy/2.9);float big=fbm(vec2(u*.33+sd*3.1,v*.42+sd));
 vec3 lime=vec3(.4,.35,.285)*mix(1.,C2.r,.8),wall;bu_=uv;
 if(stone){vec4 T=tx(2.,uv/1.75+sd*.21,ux/1.75,uy/1.75);wall=mix(vec3(.235,.2,.165),vec3(.36,.3,.235),vn(vec2(u,v)*1.9+sd))*pow(T.r,1.15);bn_=T.gb*1.35;}
 else if(brick){vec4 T=tx(10.,uv/1.3+sd*.21,ux/1.3,uy/1.3);wall=mix(vec3(.27,.165,.115),vec3(.31,.27,.225),wk==3?.15*big:smoothstep(.35,.65,big))*T.r;bn_=T.gb*1.1;}
 else{
  vec3 paint=bare?vec3(.36,.345,.315):col;
  if(typ<2&&t4>.45&&v<1.02)paint=mix(paint,(t4<.6?vec3(.1,.2,.33):t4<.74?vec3(.3,.12,.075):t4<.86?vec3(.1,.24,.22):vec3(.42,.3,.12)),1.-smoothstep(.99,1.02,v));
  paint*=mix(1.,P.r,.75)*(.84+.3*big);
  float fl_=fbm(vec2(u,v)*1.15+sd*7.)+.3*exp(-max(v,0.)*1.5)+(P.r-1.)*.35+.07*vn(vec2(u,v)*9.);float peel=bare?0.:wk==1?.55*smoothstep(.8,.84,fl_):smoothstep(.68,.73,fl_)*(typ==1?1.:.75);
  wall=mix(paint,lime,peel);wall*=1.-.35*smoothstep(.64,.69,fl_)*(1.-smoothstep(.69,.76,fl_))*(bare?0.:1.);
  bn_=mix(P.gb*.85,C2.gb*.9,peel);
  if(px<.03){float nr_=1.-smoothstep(.008,.03,px),ck=abs(vn(uv*vec2(1.25,.85)+sd*3.)+.3*vn(uv*4.7+sd)-.66),pa=smoothstep(.78,.795,vn(uv*vec2(.62,.8)+sd*11.)+.04*vn(uv*14.));
   if(!bare)wall=mix(wall,vec3(.25,.24,.22)*P.r*(.85+.3*vn(uv*7.)),pa*.75*nr_);wall*=1.-.5*nr_*(1.-smoothstep(.002,.009+px,ck))*smoothstep(.45,.6,vn(uv*.4+sd*5.));
   float eg=min(u,W-u);wall=mix(wall,lime*.9,nr_*(bare?0.:1.)*(1.-smoothstep(.0,.075,eg-.05*vn(vec2(v*7.+sd,u*3.))))*step(.42,vn(vec2(v*2.3,sd)))*.8);}
 }
 float st=vn(vec2(u*2.4+sd*5.,v*.16))*.65+vn(vec2(u*7.+sd,v*.35))*.35;wall*=1.-.5*smoothstep(.48,.86,st)*(exp(-max(H-v,0.)*.75)+.08);
 float damp=smoothstep(.45,.95,exp(-max(v,0.)*1.35)*1.05+vn(vec2(u*1.6,v*2.6)+sd)*.5-.18+(P.r-1.)*.3);wall=mix(wall,wall*vec3(.3,.29,.27)+vec3(.012,.011,.009),damp*.8);
 if(v<0.)wall=vec3(.2,.175,.145)*P.r;else wall=mix(wall,vec3(.3,.25,.185)*(.8+.3*P.r),.55*smoothstep(.5,.0,v+.3*vn(vec2(u*2.3,v*3.)+sd)));
 float slab=abs(mod(v+.06,${FH})-.06);wall*=1.+.08*(1.-smoothstep(.05,.09+px,slab));
 vec3 c=wall;
 if(typ==6&&part==0){float s=bx(vec2(u-W*.5,v),vec2(0,.95),vec2(min(.5,W*.3),.95));c=mix(c,vec3(.1,.065,.04)*(.7+.5*step(.5,fract(u*5.))),1.-smoothstep(-.02,.02+px,s));}
 if(typ!=4&&typ!=6&&v>0.&&v<fl*${FH}){
  float n=max(1.,floor(W/3.1)),bw=W/n,bi=floor(clamp(u/bw,0.,n-1.)),fi=floor(v/${FH});vec2 q=vec2(u-(bi+.5)*bw,v-fi*${FH});
  float r=hh(bi,fi,sd,float(part)),aa=max(px,.012),L=hh(bi+3.,fi,sd,9.),t3=hh(sd,1.,2.,3.);
  if(typ==2&&part==0&&fi<.5){
${shop.glsl}
  }else{
   bool gd=fi<.5;bool door=part==0&&gd&&bi==floor(hh(sd,2.,5.,1.)*n);bool bal=part==0&&!gd&&hh(bi,1.,sd,6.)>.62;
   float have=part==3?step(.8,r):step(.22,r);if(part==7)have=step(.3,r);if(door||bal)have=1.;
   float hw=door?.52:bal?.6:.48+.2*t3,y0_=(door||bal)?.04:.92,y1_=door?2.1:2.15;hw=min(hw,bw*.5-.25);
   float s=bx(q,vec2(0,(y0_+y1_)*.5),vec2(hw,(y1_-y0_)*.5));
   float w1=(1.-smoothstep(-aa,aa,s))*have,fr=(1.-smoothstep(-aa,aa,s-.07))*have;
   vec3 fc=t3<.4?vec3(.6,.57,.5):t3<.7?vec3(.16,.08,.04):vec3(.1,.22,.2);
   vec3 V=normalize(vW-cameraPosition);vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));vec2 q0=q,pv=vec2(0.);float dp=0.; // the pane lies behind the face of the wall
   if(px<.06){vec3 th=normalize(vec3(N.z,0.,-N.x));float sg=dot(dFdx(vW),th)*dFdx(u)+dot(dFdy(vW),th)*dFdy(u)<0.?-1.:1.;pv=vec2(dot(V,th)*sg,V.y)/max(-dot(V,N),.14);dp=(door?.05:.19)*(1.-smoothstep(.03,.06,px));q=q0+pv*dp;}
   float s2=bx(q,vec2(0,(y0_+y1_)*.5),vec2(hw,(y1_-y0_)*.5)),rv=smoothstep(-.004,.004,s2)*step(1e-4,dp);vec3 jm=wall*(q.y>y1_?.3:q.y<y0_?.95:.5+.18*sg_(q.x));vec2 qb=q0+pv*dp*.3;
   if(!door&&!bal){float sk=(1.-step(y0_,q0.y))*(1.-smoothstep(hw,hw+.13,abs(q0.x)))*exp(-(y0_-q0.y)*1.7)*vn(vec2(q0.x*23.,q0.y*1.1)+r*9.);c*=1.-.6*sk*have;}
   vec3 gl=vec3(.022,.024,.026);{vec3 cu=L<.7?vec3(.23,.19,.13):r<.5?vec3(.09,.15,.17):vec3(.22,.1,.075);float op_=.25+.6*fract(r*7.3+L*3.1),fo=.62+.38*sin(q.x*58.+3.*sin(q.y*1.7+r*9.));gl=mix(gl,cu*fo,step(.4,L)*smoothstep(op_*hw-.01,op_*hw+.01,abs(q.x))*.8);}
   if(door)gl=(t3<.3?vec3(.15,.075,.035):t3<.55?vec3(.05,.17,.34):t3<.8?vec3(.06,.24,.15):vec3(.3,.09,.05))*(.8+.2*step(.05,abs(q.x)));
   gl*=(.3+.7*smoothstep(y1_,y1_-.42,q.y))*(.6+.4*smoothstep(-hw,-hw+.16,q.x));if(door){vec4 Wd=tx(9.,vec2(v,u)/1.4,vec2(ux.y,ux.x)/1.4,vec2(uy.y,uy.x)/1.4);gl*=.55+.6*Wd.r;gl=mix(gl,vec3(.2,.14,.09)*Wd.r,step(.62,vn(vec2(u*9.,v*2.)+sd)*.6+Wd.r*.3));}
   float fs=pow(1.-abs(dot(V,N)),3.)*.6+.05;
   if(!door)gl+=sky(reflect(V,N))*fs*.9*(1.-uN*.5);
   float bars=(1.-smoothstep(.012,.022,abs(fract(qb.x/.13+.5)-.5)*.13))*(1.-smoothstep(.015,.05,px))+(1.-smoothstep(.02,.03,abs(qb.x)))*(1.-smoothstep(.04,.14,px));
   float lit=door?0.:step(L*.98+.01,uLit)*step(.08,r);
   vec3 lc=r<.5?vec3(1.,.6,.27):r<.82?vec3(1.,.8,.52):vec3(.7,.88,1.);
   c=mix(c,fc,fr);c=mix(c,mix(mix(gl,jm,rv),fc*(.45+.3*step(0.,qb.x-floor(qb.x/.13+.5)*.13)),clamp(bars,0.,1.)),w1);
   emi_+=w1*(1.-rv*.75)*lit*uN*lc*(1.-.75*clamp(bars,0.,1.))*(.42+.6*vn(q*2.+sd))*(1.-.2*L);
   rough_=mix(.92,.25,w1*(door?0.:1.-rv));bn_*=1.-w1;
  }
 }
 if(typ==4&&part!=0){c*=.85+.15*sin(u*16.)*(1.-smoothstep(.05,.2,px));}
 if(typ==4&&part==0){float s=bx(vec2(u-W*.5,v),vec2(0,2.),vec2(min(2.4,W*.3),2.));float i1=1.-smoothstep(-.02,.02+px,s);c=mix(c,vec3(.12,.17,.2)*(.8+.3*abs(sin(v*18.))),i1);}
 col=c;
}else if(part==1){
 vec4 T=tx(8.,vW.xz/3.1+sd*.17,dFdx(vW.xz)/3.1,dFdy(vW.xz)/3.1);float m=fbm(vW.xz*.42+sd);col=mix(col*vec3(.93,.92,.88),vec3(.155,.145,.125),smoothstep(.4,.78,m)*.72)*mix(1.,T.r,.95);col=mix(col,vec3(.3,.25,.18),smoothstep(.62,.8,vn(vW.xz*.9+sd*3.))*.4);bu_=vW.xz;bn_=T.gb*.8;
}else if(part==4){
 vec2 uv=vec2(vU.x,-vU.y)/2.05+sd*.37;vec4 T=tx(1.,uv,ux/2.05,uy/2.05);float a=fbm(vW.xz*.4+sd),b=vn(vec2(vU.x*4.9,floor(vU.y*3.2))+sd*3.);
 col*=mix(.62,1.32,b)*pow(max(T.r,.05),.62);col=mix(col,vec3(.075,.068,.058)*T.r,smoothstep(.42,.72,a)*.62);col=mix(col,vec3(.33,.3,.24)*T.r,smoothstep(.66,.8,vn(vW.xz*1.4+sd))*.3);bu_=uv;bn_=T.gb*1.5;rough_=.95;
}else if(part==6){
 vec2 uv=vec2(vU.x,-vU.y)/2.3;vec4 T=tx(11.,uv,ux/2.3,uy/2.3);col*=T.r;float ru=smoothstep(.45,.72,fbm(vW.xz*.32+sd)+.2*vn(vec2(vU.x*9.,vU.y*.7)));col=mix(col,vec3(.17,.075,.035)*(.7+.6*vn(vW.xz*7.)),ru*.8);bu_=uv;bn_=T.gb*1.4;rough_=mix(.42,.9,ru);
}else if(part==5){rough_=.45;}
else if(part==8){vec2 w=vU.xy;vec4 T=tx(8.,w/.8,dFdx(w)/.8,dFdy(w)/.8);float m=fbm(vW.xz*.45+sd),li=vn(vW.xz*4.3+sd*3.);col*=.62+.6*T.r;col=mix(col,vec3(.07,.064,.055),smoothstep(.45,.75,m)*.55);col=mix(col,vec3(.26,.24,.18),smoothstep(.72,.86,li)*.42);bu_=w;bn_=T.gb*.5;rough_=.96;}
else if(part==9){vec3 gn=normalize(cross(dFdx(vW),dFdy(vW)));vec2 w=abs(gn.y)>.6?vW.xz:vec2(vW.x+vW.z,vW.y);w*=26.;vec2 f=fract(w)-.5;float ck=mod(floor(w.x)+floor(w.y),2.),l=1.-smoothstep(.05,.3,length(fwidth(w)));col*=mix(1.,.62+.6*(1.-4.*(ck>.5?f.x*f.x:f.y*f.y)),l)*(.8+.35*vn(vW.xz*5.+vW.y*3.));}
else if(part==10){rough_=.42;metal_=.55;col*=.8+.35*vn(vW.xz*17.+vW.y*13.);vec3 gn=normalize(cross(dFdx(vW),dFdy(vW))),vd=normalize(vW-cameraPosition);emi_+=sky(reflect(vd,gn))*col*.55*(1.-uN*.6);}
else if(part==11){col*=.82+.3*vn(vW.xz*9.+vW.y*7.);}
${shop.parts}
else if(part==98){emi_=col*(uN*2.6+.05);}
else if(part==97){col*=.75+.5*vn(vec2(vW.x+vW.z,vW.y*2.2)*1.6);emi_+=col*uN*.1*vec3(1.,.78,.5);}
else{
 vec3 gn=normalize(cross(dFdx(vW),dFdy(vW)));bool top=abs(gn.y)>.6;vec2 w=top?vW.xz:vec2(vW.x+vW.z,-vW.y),wx=dFdx(w),wy=dFdy(w);
 float L_=part==90?14.:part==91?9.:part==92?8.:part==93?5.:part==94?12.:0.,S_=part==90?1.5:part==91?1.6:part==92?2.4:part==93?1.6:part==94?1.3:1.5;if(part==91||part==94)w=part==91?w.yx:w;
 vec4 T=tx(L_,w/S_,(part==91?wx.yx:wx)/S_,(part==91?wy.yx:wy)/S_);float am=part>=90&&part<97?1.:.55;col*=mix(1.,T.r,am)*(.9+.2*vn(vW.xz*1.3+vW.y));bu_=w;bn_=T.gb*am*.9;
 if(part==90||part==92)col=mix(col,col*.42,smoothstep(.5,.8,fbm(w*1.1+3.))*.6);
}
diffuseColor.rgb=col;`});

const WALLS=['#e6e1d6','#eae6dd','#dfd8c9','#bcd3da','#a9cbd6','#c6dbe0','#e4ddcb','#d9ccb0','#e9e4d9','#9fc4c9','#d2dcd6','#e0d2c0','#d6c39a','#b7b0a3','#e8e3d8','#b5c9cf','#ddc7b4','#c8d3bd'].map(rgb);
const BAZ_=0,BAZ=['#e9e2d2','#e3b1a8','#dba79f','#e8d9ab','#d8c49a','#cfd8d6','#c9b9a4','#bcb4a6','#e5c6a4','#b7c9cf'].map(rgb);
const CONC=rgb('#9d968b'),CONC2=rgb('#b8b1a4'),WHITE=rgb('#ece7dc'),TILE=['#7d5442','#6b4a3c','#5f463a','#865c45'].map(rgb),BLACK=rgb('#17171a');
function baseB(g,b){
  const{w,d,typ,fl,sd,col}=b,X=w/2,Z=d/2,y=b.lo-b.y,I=p=>[sd,typ+16*(b.wk||0),fl,p];if(b.hide)return;g.at(b.x,b.y,b.z,b.a);
  const fh=typ===4?5.4:typ===6?2.15:FH,H=fl*fh,flat=typ!==1&&typ!==4&&typ!==6,T=flat?H+.95:H;
  const wall=(A,B,n,p)=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1]);g.quad([A[0],y,A[1]],[B[0],y,B[1]],[B[0],T,B[1]],[A[0],T,A[1]],n,col,[[0,y,L,H],[L,y,L,H],[L,T,L,H],[0,T,L,H]],I(p))};
  if(typ===2&&shop.frontB)shop.frontB(g,b,{y,H,T,rect:(u0,u1,v0,v1)=>g.quad([-X+u0,v0,-Z],[-X+u1,v0,-Z],[-X+u1,v1,-Z],[-X+u0,v1,-Z],[0,0,-1],col,[[u0,v0,w,H],[u1,v0,w,H],[u1,v1,w,H],[u0,v1,w,H]],I(0))});else wall([-X,-Z],[X,-Z],[0,0,-1],0);
  wall([-X,Z],[X,Z],[0,0,1],7);wall([-X,-Z],[-X,Z],[-1,0,0],3);wall([X,-Z],[X,Z],[1,0,0],3);
  if(flat){
    const t=.14,x=X-t,z=Z-t,pc=mul(col,.86),rc=b.r<.5?CONC2:b.r<.8?CONC:WHITE;
    g.quad([-x,H,-z],[x,H,-z],[x,H,z],[-x,H,z],[0,1,0],rc,0,I(1));
    g.quad([-x,H,-z],[x,H,-z],[x,T,-z],[-x,T,-z],[0,0,1],pc);g.quad([-x,H,z],[x,H,z],[x,T,z],[-x,T,z],[0,0,-1],pc);
    g.quad([-x,H,-z],[-x,H,z],[-x,T,z],[-x,T,-z],[1,0,0],pc);g.quad([x,H,-z],[x,H,z],[x,T,z],[x,T,-z],[-1,0,0],pc);
  }else{
    const ov=typ===1?.45:.3,rise=(typ===1?.5:.24)*Z,p=!b.tin&&(typ===1||sd%3===0)?4:6,c=p===4?TILE[sd%4]:[rgb('#9aa3a6'),rgb('#6f8792'),rgb('#a7a39a'),rgb('#8d6e5c')][sd%4],sl=Math.hypot(Z+ov,rise*(1+ov/Z)),ny=(Z+ov)/sl,nz=rise*(1+ov/Z)/sl,e=H-rise*ov/Z;
    for(const s of[-1,1])g.quad([-X-ov,e,s*(Z+ov)],[X+ov,e,s*(Z+ov)],[X+ov,H+rise,0],[-X-ov,H+rise,0],[0,ny,s*nz],c,[[0,0,0,0],[w,0,0,0],[w,sl,0,0],[0,sl,0,0]],I(p));
    for(const s of[-1,1])g.quad([s*X,H,-Z],[s*X,H,Z],[s*X,H+rise,0],[s*X,H+rise,0],[s,0,0],mul(col,.9));
  }
}
function midB(g,b){ // stair cabins, roof tanks, solar
  const{w,d,typ,fl,sd,col}=b;if(b.hide||typ===1||typ===4||typ===6)return;const H=fl*FH,X=w/2,Z=d/2;g.at(b.x,b.y,b.z,b.a);
  const sx=sd%2?1:-1;
  if(w>5.4&&d>6&&b.r>.5){g.box(sx*(X-1.5),H,Z-1.8,2.6,2.35,3.2,mul(col,.93));g.box(sx*(X-1.5),H+2.35,Z-1.8,3,.12,3.6,CONC2)}
  if(b.r<.7&&d>4.5&&w>4){const r=.5+.12*(sd%3),tx=-sx*(X-1.3),tz=sd%3?Z-1.4:-Z+1.5,c=sd%7===1?rgb('#d9d7cf'):sd%11===2?rgb('#2c5d80'):BLACK;
    g.box(tx,H,tz,1.3,.5,1.3,CONC);g.lathe([[r,H+.5],[r*1.03,H+.62],[r,H+1.15],[r*1.03,H+1.25],[r*.9,H+1.42],[r*.32,H+1.62],[r*.3,H+1.72],[0,H+1.73]],9,c,tx,tz,0,[sd,typ,fl,5]);
    if(typ===3||fl>2)g.lathe([[r,H+.5],[r,H+1.3],[r*.3,H+1.6],[0,H+1.61]],9,c,tx+sx*1.6,tz,0,[sd,typ,fl,5])}
  if(sd%13===0)for(let i=0;i<2;i++)g.quad([-1.6+i*1.8,H+.4,-1],[0+i*1.8,H+.4,-1],[0+i*1.8,H+1.1,.8],[-1.6+i*1.8,H+1.1,.8],[0,.93,-.36],rgb('#1b2a4a'),0,[0,0,0,5]);
}
const WOOD=rgb('#6b4a30'),MUD=rgb('#b39468'),HAY=rgb('#c2a35c'),POT=rgb('#a04f30');
const STN=rgb('#8f8474'),DOORC=['#2f6f8f','#7a5a3c','#2f7a66','#8a3f2c','#3f5f8f'].map(rgb),Q=p=>[0,0,0,p];
function opening(g,u,y0,y1,hw,z,s,door,k,dc){ // proud frame, sill or step, and open shutters
  const c=door?dc||DOORC[k%5]:k%3?mul(DOORC[k%5],.9):rgb('#d8d0bf'),f=.085,o=z+s*.035,A=Q(91);g.box(u-hw-f/2,y0,o,f,y1-y0+f,.15,c,A);g.box(u+hw+f/2,y0,o,f,y1-y0+f,.15,c,A);g.box(u,y1,o,hw*2+f*2,f,.16,c,A);
  if(door){g.box(u,y0-.02,z+s*.05,hw*2+.12,.07,.2,STN,Q(90));for(const t of[-1,1])g.box(u+t*hw*.5,y0+.05,z+s*.015,hw-.02,y1-y0-.05,.05,mul(c,.8),A);for(let i=1;i<4;i++)g.box(u,y0+i*(y1-y0)/4,z+s*.05,hw*1.9,.05,.035,mul(c,.65),A)}
  else{g.box(u,y0-.07,z+s*.08,hw*2+.26,.075,.24,CONC2,Q(92));if(k%4===1)for(const t of[-1,1])g.box(u+t*(hw+hw*.48),y0+.02,z+s*.07,hw*.92,y1-y0-.03,.035,mul(c,.85),A)}
}
function charpai(g,x,z,y=0){for(const s of[-1,1])for(const t of[-1,1])g.box(x+s*.42,y,z+t*.9,.08,.46,.08,WOOD);for(const s of[-1,1]){g.box(x+s*.42,y+.38,z,.07,.07,1.9,WOOD);g.box(x,y+.38,z+s*.9,.9,.07,.07,WOOD)}g.box(x,y+.41,z,.8,.03,1.76,rgb('#a8986f'),Q(9))}
function stack(g,x,z,r,h){g.lathe([[r*.96,-.3],[r,h*.3],[r*.93,h*.55],[r*.62,h*.82],[r*.2,h*.98],[0,h]],14,(t,a)=>mul(HAY,.8+.3*(((Math.floor(a*9)*7+Math.floor(t*9)*13)%10)/10)),x,z,a=>1+.05*Math.sin(a*5+r))}
function village(g,b){
  const{w,d,typ,fl,sd,col,yd}=b,X=w/2,Z=d/2,sp=Math.abs(yd),q=(k,m)=>((sd*k+b.x*3|0)%m+m)%m;if(typ>1&&typ!==6)return;
  if(typ<2){ // rough stone plinth, wider than the wall
    const o=.2,Y=b.lo-b.y,H=-.06-Y;for(const k of[-1,1]){g.box(0,Y,k*(Z+o/2),w+o*2,H,o,mul(STN,.9+.1*k),Q(90));g.box(k*(X+o/2),Y,0,o,H,d,mul(STN,.92),Q(90))}
    for(let i=0;i<Math.min(7,w/1.6);i++){const t=q(37+i*5,97)/97,e=.12+.16*(q(11+i,7)/7);g.ell(-X+t*w,Y+.42+e*.2,-Z-.42-e*.6,e*1.5,e*.8,e,mul(STN,.7+.4*t),Q(90),7,4)}
  }
  if(typ===1){ // ridge tiles, eave boards and rafter ends
    const rise=.5*Z,oz=.45,sl=rise/Z,c=mul(TILE[sd%4],.85),ey=FH*fl-rise*oz/Z;g.bar([-X-.45,FH*fl+rise+.02,0],[X+.45,FH*fl+rise+.02,0],.12,c,Q(94));
    for(const k of[-1,1]){g.box(0,ey-.13,k*(Z+oz-.03),w+.9,.12,.05,mul(WOOD,.8),Q(91));const n=Math.min(26,Math.floor(w/.62));for(let i=0;i<=n;i++){const x=-X-.3+i*(w+.6)/n;g.quad([x-.035,ey-.02,k*(Z+oz)],[x+.035,ey-.02,k*(Z+oz)],[x+.035,ey-.02+sl*oz,k*Z],[x-.035,ey-.02+sl*oz,k*Z],[0,-1,k*.3],mul(WOOD,.6))}
      g.box(k*(X+.43),ey-.1,0,.05,.13,.05,WOOD);g.bar([k*(X+.44),ey-.05,-Z-oz],[k*(X+.44),FH*fl+rise-.05,0],.055,mul(WOOD,.75));g.bar([k*(X+.44),ey-.05,Z+oz],[k*(X+.44),FH*fl+rise-.05,0],.055,mul(WOOD,.75))}
  }
  if(typ<2&&sp>=2.2&&w>4&&(typ===1||q(3,3)!==1)){ // osari: raised verandah, timber posts, lean-to roof
    const D=1.85,n=Math.max(2,Math.round(w/2.3)),c=typ===1?TILE[sd%4]:CONC2;g.box(0,-.9,-Z-D/2,w,.92,D+.15,STN,Q(90));g.box(0,.0,-Z-D/2,w+.06,.05,D+.22,CONC2,Q(92));for(let i=0;i<2;i++)g.box((q(3,3)-1)*w*.22,-.9,-Z-D-.3-i*.36,1.9-i*.1,.66-i*.3,.4,mul(STN,1-.08*i),Q(90));const pc=[rgb('#6fa9bd'),rgb('#c98f7d'),rgb('#8a6a48'),rgb('#7fae9c')][sd%4];
    for(let i=0;i<=n;i++){const x=-X+.18+i*(w-.36)/n,z=-Z-D+.14;if(typ===1){const c=sd%3?mul(WOOD,.85):pc;g.box(x,0,z,.14,2.16,.14,c,Q(91));g.box(x,1.98,z,.5,.1,.16,c,Q(91));g.box(x,1.9,z,.3,.09,.15,c,Q(91));g.box(x,.02,z,.27,.2,.27,STN,Q(90))}
      else{g.lathe([[.17,0],[.17,.75],[.155,.78]],12,rgb('#d9c79a'),x,z,0,Q(92));g.lathe([[.135,.78],[.135,2.1]],12,pc,x,z,0,Q(92));g.lathe([[.15,2.1],[.21,2.2],[.21,2.32]],12,rgb('#d9c79a'),x,z,0,Q(92))}}
    g.box(0,2.14,-Z-D+.12,w,.13,.14,typ===1?mul(WOOD,.8):CONC2,Q(typ===1?91:92));
    if(q(31,3)===0&&w>5){const z=-Z-D+.14,y=1.86,cs=['#e8e2d4','#8d6fb0','#b5423a','#3f6f94','#d9a441','#5f8a62'].map(rgb);g.bar([-X+.3,y,z+.1],[X-.3,y-.04,z+.1],.008,BLACK);for(let i=0;i<Math.min(7,w);i++){const x=-X+.7+i*(w-1.4)/Math.min(6,w-1),h=.45+.35*(q(7+i,5)/5),c=cs[q(i*3+1,6)];g.quad([x-.17,y,z+.1],[x+.17,y,z+.1],[x+.19,y-h,z+.13],[x-.18,y-h,z+.07],[0,.1,-1],c);g.quad([x-.17,y,z+.105],[x+.17,y,z+.105],[x+.19,y-h,z+.135],[x-.18,y-h,z+.075],[0,.1,1],c)}}
    if(typ===1){const o=.35,y0=2.86,y1=2.12,sl=Math.hypot(D+o,y0-y1);for(const s of[1,-1])g.quad([-X-.2,y1-(s<0?.05:0),-Z-D-o],[X+.2,y1-(s<0?.05:0),-Z-D-o],[X+.2,y0-(s<0?.05:0),-Z],[-X-.2,y0-(s<0?.05:0),-Z],[0,s*.94,-s*.33],s>0?c:mul(WOOD,.8),[[0,0,0,0],[w,0,0,0],[w,sl,0,0],[0,sl,0,0]],[sd,1,1,s>0?4:99])}
    else{g.box(0,2.32,-Z-D/2-.12,w+.3,.13,D+.55,CONC2,Q(92),'B');g.box(0,2.45,-Z-D-.36,w+.3,.42,.08,mul(CONC2,.95),Q(92));g.box(0,2.86,-Z-D-.36,w+.34,.06,.13,WHITE);for(const k of[-1,1])g.box(k*(X+.11),2.45,-Z-D/2-.12,.08,.42,D+.5,CONC2,Q(92))}
    if(q(5,3)===0)charpai(g,-X+1.3,-Z-1);if(q(7,3)===1){const k=(x,z,s)=>g.lathe([[.06*s,.05],[.18*s,.09*s+.03],[.24*s,.22*s+.03],[.2*s,.36*s+.03],[.1*s,.44*s+.03],[.15*s,.5*s+.03],[0,.45*s+.03]],9,POT,x,z,0,Q(11));k(X-.7,-Z-.5,1);k(X-1.2,-Z-.45,.85)}
  }
  if(yd>3.5){ // walled yard with a gate
    const h=1.25+q(11,4)*.12,wc=q(13,3)?mul(col,.94):rgb('#a08c70'),gt=1.3,gx=(q(17,5)-2)*.5,Y=-.8,H=h+.8,F=-Z-yd+.12,cap=mul(wc,1.06);
    for(const s of[-1,1]){g.box(s*(X-.1),Y,-Z-yd/2,.2,H,yd,wc);g.box(s*(X-.1),h,-Z-yd/2,.28,.07,yd,cap)}
    const L=gx-gt/2+X,Rr=X-gx-gt/2;for(const[c,l]of[[-X+L/2,L],[X-Rr/2,Rr]]){g.box(c,Y,F,l,H,.2,wc);g.box(c,h,F,l,.07,.28,cap)}
    for(const s of[-1,1]){g.box(gx+s*gt/2,Y,F,.34,H+.45,.34,cap);g.box(gx+s*gt/2,h+.45,F,.44,.1,.44,cap)}
    const gc=[rgb('#1f4a7a'),rgb('#2c6b4a'),rgb('#7a3424')][sd%3];for(let i=0;i<8;i++)g.box(gx-gt/2+.2+i*.128,-.25,F,.03,1.35,.03,gc);g.box(gx,.95,F,gt-.3,.05,.05,gc);g.box(gx,-.15,F,gt-.3,.05,.05,gc);
    const m=Math.min(yd-1.1,4.2);g.box(0,Y,F-.16,w+.1,.95,.14,STN,Q(90));if(q(41,3)===0){g.lathe([[.29,-.45],[.29,.42],[.27,.43]],12,rgb('#6a3a26'),X-.6,-Z-yd+.75);g.lathe([[.27,.4],[0,.4]],12,rgb('#1c2a2c'),X-.6,-Z-yd+.75)}
    g.box(X*.25,-.4,-Z-m,.62,.95,.62,WHITE);g.box(X*.25,.55,-Z-m,.74,.08,.74,rgb('#c2653a'));for(let i=0;i<6;i++)g.ell(X*.25+Math.cos(i*2.4)*.1,.72+i*.085,-Z-m+Math.sin(i*2.4)*.1,.12+.03*(i%3),.1,.12+.03*(i%2),rgb(i%2?'#33561f':'#47682c'),Q(11),6,4); // tulsi kyaro
    if(w>7&&q(19,2))stack(g,-X+1.7,F+1.9,1.25,1.9);else if(q(23,2))charpai(g,-X+1.2,F+1.6,-.3);
    if(q(29,3)===0){g.box(X-1.3,-.4,F+1,1.9,.75,.7,rgb('#9a8f80'));g.box(X-1.3,.32,F+1,1.6,.04,.46,rgb('#6f8a4a'))}
  }
  if(typ===6&&q(3,4)===0)stack(g,X+1.6,0,1.3,2.1);
}
function nearB(g,S,b){ // sunshades, balconies, parapet caps, shop signs, awnings, steps
  if(b.hide)return;
  const{w,d,typ,fl,sd,col}=b,X=w/2,Z=d/2,H=fl*FH;g.at(b.x,b.y,b.z,b.a);if(typ===4)return;village(g,b);if(typ===6)return;
  const n=Math.max(1,Math.floor(w/3.1)),bw=w/n,ch=mul(col,1.05),t3=hh(sd,1,2,3),hw=Math.min(.48+.2*t3,bw/2-.25),dr=Math.floor(hh(sd,2,5,1)*n);
  if(typ!==1){const T=H+.95,c=mul(col,.98);g.box(0,T,-Z+.07,w+.08,.08,.22,c);g.box(0,T,Z-.07,w+.08,.08,.22,c);g.box(-X+.07,T,0,.22,.08,d,c);g.box(X-.07,T,0,.22,.08,d,c)}
  for(let fi=0;fi<fl;fi++)for(let bi=0;bi<n;bi++)for(const pt of[0,7]){
    const r=hh(bi,fi,sd,pt),s=pt?1:-1,u=-X+(bi+.5)*bw,y=fi*FH;
    if(typ===2&&!pt&&!fi)continue;
    const door=!pt&&!fi&&bi===dr,bal=!pt&&fi&&hh(bi,1,sd,6)>.62;
    if(!(door||bal||r>=(pt?.3:.22)))continue;
    opening(g,u,y+(door||bal?.03:.92),y+(door?2.1:2.15),door?.52:bal?Math.min(.6,hw+.1):hw,s*Z,s,door||bal,(sd*3+bi+fi*2)|0,b.door);if(typ!==1||r>.5)g.box(u,y+2.34,s*(Z+.24),hw*2+.5,.07,.5,CONC2,Q(92),'B');
    if(bal){g.box(u,y-.1,-Z-.5,bw-.15,.12,1,ch,0,'B');
      if(sd%3)for(let i=0;i<=7;i++)g.box(u-bw/2+.12+i*(bw-.24)/7,y+.02,-Z-.96,.035,.9,.035,sd%2?BLACK:rgb('#8a8a86'));else g.box(u,y+.02,-Z-.96,bw-.15,.8,.08,ch);
      g.box(u,y+.9,-Z-.96,bw-.15,.06,.08,sd%3?BLACK:ch)}
    if(r>.86&&fi)g.box(u+hw+.55,y+.5,s*(Z+.18),.8,.55,.32,rgb('#dcdcd6'));
    if(door&&Math.abs(b.yd)<2.2){g.box(u,-.62,-Z-.34,1.5,.42,.62,STN,Q(90));g.box(u+.1,-.7,-Z-.8,1.7,.26,.5,mul(STN,.9),Q(90))}
  }
  if(typ===2)shop.nearB(g,S,b);
  
}
function fineB(g,b){ // added on top of nearB for houses within about 75 m of the viewer; one mesh per house
  if(b.hide)return;if(b.typ===2){g.at(b.x,b.y,b.z,b.a);shop.fineB(g,b)}det.fine(g,b);
}
const det=makeFine(K,{FH,hh,CONC,CONC2,WHITE,TILE,BLACK,WOOD,STN,DOORC,POT,Q});
return{FH,hh,bmat,det,CONC,CONC2,WHITE,TILE,BLACK,WALLS,BAZ,WOOD,MUD,HAY,POT,STN,DOORC,Q,baseB,midB,nearB,fineB,charpai,stack,opening};
}
