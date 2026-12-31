// Two-wheelers of the village: the everyday 100 cc commuter (alone, with a passenger in a sari, with milk cans), a heavier classic, and a scooter.
export default function makeBike(K){
const {Obj,MAT,objMat,seat,rgb,mul,lerp,clamp,THREE,people,small,v3:{add,sub,norm,mix}}=K,PI=Math.PI;
// axle positions and wheel radius by bone id: 1,2 commuter; 3,4 classic; 5,6 scooter
const AX=[null,[.615,.305],[-.615,.305],[.69,.33],[-.69,.33],[.64,.222],[-.64,.222]];
const bend=`void bend(inout vec3 p,inout vec3 n){float b=aM.z;if(b>.5&&b<6.5){vec2 c=b<2.5?vec2(.615,.305):b<4.5?vec2(.69,.33):vec2(.64,.222);if(mod(b,2.)<.5)c.x=-c.x;float a=-mod(iA.x/c.y,6.28318);p.xy=rot2(p.xy-c,a)+c;n.xy=rot2(n.xy,a);}else if(iA.y>.1)p.y+=.0035*sin(iA.x*2.7)+.002*sin(iA.x*7.1);}`;
const plates=(()=>{const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d'),R=K.seeded(41);for(let i=0;i<4;i++){x.fillStyle='#d9d8d0';x.fillRect(0,i*64,256,64);x.strokeStyle='#222';x.lineWidth=3;x.strokeRect(3,i*64+3,250,58);x.fillStyle='#17181a';x.font='700 34px "Hind Vadodara",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(`GJ 14 ${String.fromCharCode(65+R()*20|0)}${String.fromCharCode(65+R()*20|0)} ${1000+(R()*8999|0)}`,128,i*64+34,236)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t})();
const mat=objMat({key:'bike',bend,print:plates,fm:people.glsl+`
if(mt==5&&vM.z>.5&&vM.z<6.5){float g=smoothstep(.16,.22,abs(fract(vQ.x*34.+abs(vQ.y-.5)*1.4)-.5)),c=1.-smoothstep(.02,.03,abs(abs(vQ.y-.5)-.09));col*=1.-.55*max((1.-g)*step(abs(vQ.y-.5),.34),c)*(1.-smoothstep(.003,.012,px));dust_=.35+.3*step(.3,abs(vQ.y-.5));}
if(mt==1){dust_=.75*smoothstep(.95,.2,vO.y)*(.35+.65*vn(vO.xy*9.+vO.z*5.));if(vM.w<1.5){float s=vO.y-.865-vO.x*.12;vec3 ac=vSd<.5?vec3(.55,.53,.5):vec3(.5,.06,.04);col=mix(col,ac,(1.-smoothstep(.007,.009,abs(s)))+(1.-smoothstep(.0025,.004,abs(s-.018)))*step(-.09,vO.x));}}
if(mt==3)rough_=.24+.3*vn(vO.xy*40.);`});
const BLK='#141416',ALU='#8f9295',CHR='#c9ccce',W=[250,250,250];
function wheel(o,b,w,q,{rim=CHR,alloy=false}={}){const[x,r]=AX[b],at={axis:'z',x,y:r},n=[40,20,11][q];o.bone(b);
  o.pen('#1a1a1b',MAT.RUBBER).lathe(q>1?[[r-.045,-w*.5],[r,-w*.25],[r,w*.25],[r-.045,w*.5]]:[[r-.046,-w*.42],[r-.024,-w*.52],[r-.007,-w*.38],[r,0],[r-.007,w*.38],[r-.024,w*.52],[r-.046,w*.42]],n,{...at,crease:.2});
  o.pen(rim,q>1?MAT.STEEL:MAT.CHROME).lathe([[r-.045,-w*.4],[r-.058,-w*.3],[r-.062,0],[r-.058,w*.3],[r-.045,w*.4]],n,at);
  o.pen(ALU,MAT.STEEL).lathe(q?[[.0,-.05],[.055,-.045],[.055,.045],[0,.05]]:[[.012,-.075],[.03,-.07],[.058,-.045],[.062,-.035],[.05,-.02],[.05,.02],[.062,.035],[.058,.045],[.03,.07],[.012,.075]],q?8:20,at);
  if(alloy){o.pen('#77797b',MAT.STEEL);for(let i=0;i<(q>1?3:5);i++){const a=i/(q>1?3:5)*2*PI;o.push(x,r,0,0,0,a).rbox((r-.03)/2,-.02,0,r-.05,.04,.026,q?0:.008,1).pop()}return}
  const ns=[32,12,5][q],rr=q?.0032+q*.001:.0021;o.pen('#aeb1b3',MAT.STEEL);for(let i=0;i<ns;i++){const a=i/ns*2*PI,s=i%2?1:-1,h=a+(i%4<2?.42:-.42),p=[x+Math.cos(h)*.046,r+Math.sin(h)*.046,s*.032],e=[x+Math.cos(a)*(r-.058),r+Math.sin(a)*(r-.058),s*.006];o.tube([p,e],rr,3,{cap:false})}}
// curved mudguard around an axle, from angle a0 to a1 (0 = forward, PI/2 = up)
const guard=(o,x,y,r,w,a0,a1,q,c=W,t=1)=>{o.pen(c,MAT.PAINT,t);o.grid((u,v)=>{const a=lerp(a0,a1,v),s=u*2-1,R=r+.018*(1-s*s*s*s);return[x+Math.cos(a)*R,y+Math.sin(a)*R,s*w/2]},q?4:8,[16,8,4][q],{out:[x,y,0]})};
const section=(L,n)=>L.map(([x,y,a,b,p=2.6])=>K.ring([x,y,0],a,b,n,{dir:'x',pow:p}));
const spring=(o,a,b,q,c='#c9ccce')=>{const d=sub(b,a);o.pen('#3a3b3d',MAT.STEEL).tube([a,b],.011,q?4:7);if(q>1)return;if(q){o.pen(c,MAT.STEEL).tube([add(a,d,.12),add(a,d,.72)],.022,6);return}const P=[],u=norm(d),v=[u[1],-u[0],0];for(let i=0;i<=80;i++){const t=i/80,g=t*9*2*PI;P.push(add(add(add(a,d,.12+.6*t),v,Math.cos(g)*.023),[0,0,1],Math.sin(g)*.023))}o.pen(c,MAT.CHROME).tube(P,.0045,4);o.pen(BLK,MAT.MATTE).tube([add(a,d,.0),add(a,d,.13)],.026,8).tube([add(a,d,.72),add(a,d,.8)],.026,8)};
const lamp=(o,x,y,r,q)=>{o.pen('#e6e6df',MAT.HEAD).lathe([[r,0],[r*.96,.012],[r*.7,.026],[0,.034]],q>1?7:18,{axis:'x',x,y});if(q<2)o.pen(CHR,MAT.CHROME).lathe([[r*1.08,-.012],[r*1.1,.004],[r*.99,.008]],18,{axis:'x',x,y})};
const plate=(o,x,y,w,h,tilt,k,face)=>{const v=1-(k+1)/4,e=.012;o.pen([255,255,255],MAT.PRINT);o.push(x,y,0,0,0,tilt);const z=w/2*face;o.quad([0,0,-z],[0,0,z],[0,h,z],[0,h,-z],[face,0,0],[[1-e,v+e],[e,v+e],[e,v+.25-e],[1-e,v+.25-e]].map(([a,b])=>face>0?[a,b]:[a,b]));o.pop();o.pen(BLK,MAT.MATTE).push(x-face*.004,y,0,0,0,tilt).box(0,0,0,.004,h,w).pop()};
const bars=(o,y,x,zw,back,q,c=CHR)=>{o.pen(c,MAT.CHROME).tube([[x-back,y+.03,-zw],[x-back*.4,y+.035,-zw*.62],[x,y-.02,-.06],[x,y-.02,.06],[x-back*.4,y+.035,zw*.62],[x-back,y+.03,zw]],.011,q?4:8,{smooth:q?8:22});if(q>1)return;
  o.both(s=>{o.pen('#1b1b1c',MAT.RUBBER).tube([[x-back*.78,y+.034,zw*.72],[x-back*1.02,y+.03,zw*1.03]],.0168,q?5:9);if(q)return;o.pen(ALU,MAT.STEEL).tube([[x-back*.62+.02,y+.03,zw*.66],[x-back*.6+.045,y+.018,zw*.76],[x-back*.95+.05,y+.012,zw*1.0]],.0055,5,{smooth:6,flat:.6});o.pen(BLK,MAT.MATTE).rbox(x-back*.6,y+.012,zw*.68,.04,.04,.035,.01,1)})};
const mirrors=(o,x,y,z,q)=>{if(q>1)return;o.both(()=>{o.pen(BLK,MAT.MATTE).tube([[x,y,z],[x+.01,y+.09,z+.03],[x,y+.16,z+.06]],.005,q?3:5,{smooth:6});o.ell(x+.004,y+.19,z+.075,.014,.04,.062,q?6:14,q?4:8);o.pen('#aab3ba',MAT.CHROME).ell(x-.008,y+.19,z+.075,.006,.035,.056,q?6:14,q?4:6)})};
const blinker=(o,x,y,z,q)=>{if(q<2)o.both(()=>{o.pen(BLK,MAT.MATTE).tube([[x,y,z],[x,y,z+.045]],.007,5);o.pen('#c86a12',MAT.AMBER).ell(x,y,z+.065,.026,.022,.026,q?6:10,q?4:7)})};

function commuter(o,q,{classic=false,cans=false}={}){
  const F=classic?3:1,R=F+1,[fx,r]=AX[F],rx=-fx,k=classic?.045:0,n=[16,10,6][q]; // k lifts and stretches the classic
  wheel(o,F,classic?.092:.072,q);wheel(o,R,classic?.098:.078,q);o.bone(0);
  const top=[fx-.225,.87+k],low=[fx,r],ds=q?4:8;
  // fork, stays, frame tubes, swing arm, shocks
  o.both(()=>{o.pen(ALU,MAT.STEEL).tube([[low[0],low[1],.075],mix([low[0],low[1],.075],[top[0],top[1],.075],.42)],.0235,ds);o.pen(CHR,MAT.CHROME).tube([mix([low[0],low[1],.075],[top[0],top[1],.075],.4),[top[0]-.03,top[1]+.09,.075]],classic?.024:.0165,ds);
    if(q<2){o.pen(BLK,MAT.PAINT).tube([[-.13,.335+k,.075],[rx,r,.088]],.017,ds);spring(o,[-.4-k,.69+k,.112],[rx+.045,r+.04,.112],q)}});
  o.pen(BLK,MAT.PAINT).rbox(top[0]-.012,top[1]-.02,0,.05,.03,.2,.008,1).rbox(top[0]-.05,top[1]+.07,0,.05,.025,.2,.008,1).tube([[top[0]+.005,top[1]-.05,0],[top[0]-.05,top[1]+.1,0]],.026,ds);
  if(q<2){o.tube([[top[0]-.01,top[1]-.03,0],[.24,.42,0],[.17,.25,0],[-.02,.215,0]],.017,ds,{smooth:12});o.both(()=>{o.tube([[top[0]-.03,top[1]+.02,.02],[-.02,.76+k,.075],[-.4,.71+k,.09],[-.74,.72+k,.085]],.0135,ds,{smooth:12});o.tube([[-.06,.74+k,.075],[-.13,.45,.08],[-.13,.3,.08]],.0135,ds)})}
  // engine: crankcase, side covers, finned barrel, carburettor
  const ex=.06,ey=.225;o.pen('#7d8083',MAT.STEEL).rbox(ex-.05,ey,0,classic?.42:.36,.19,.19,.045,q?1:3);if(q<2){o.both(s=>{const z=.092;o.pen(s>0?'#94979a':'#7d8083',MAT.STEEL).lathe([[.092,0],[.09,.03],[.07,.042],[0,.046]],q?10:22,{axis:'z',x:ex+.055,y:ey+.095,z}).lathe([[.07,0],[.068,.026],[.05,.036],[0,.038]],q?8:18,{axis:'z',x:ex-.12,y:ey+.1,z})})}
  const nf=[classic?9:7,4,1][q];o.push(ex+.045,ey+.185,0,0,0,classic?0:-.18);o.pen('#5c5f62',MAT.STEEL).rbox(0,0,0,.1,classic?.26:.2,.11,.01,1);o.pen('#85888b',MAT.STEEL);for(let i=0;i<nf;i++){const h=(classic?.26:.2)/nf;o.rbox(0,i*h+.012,0,.158-.03*Math.abs(i/nf-.4),q>1?.17:h*.36,.17-.02*Math.abs(i/nf-.4),q?0:.004,1)}o.pen('#94979a',MAT.STEEL).rbox(0,classic?.25:.19,0,.13,.04,.14,.014,q?1:2);o.pop();
  if(!q){o.pen(ALU,MAT.STEEL).rbox(ex-.1,ey+.27,0,.09,.07,.06,.012,1).tube([[ex-.1,ey+.3,0],[-.17,.55+k,0]],.024,8);o.pen(BLK,MAT.MATTE).tube([[ex+.02,ey+.41,.05],[.2,.72+k,.06],[.3,.9+k,.05]],.0035,4,{smooth:8});o.tube([[top[0],top[1]+.1,.12],[top[0]+.06,.75,.1],[fx-.03,r+.06,.07]],.004,4,{smooth:8})}
  // exhaust
  o.pen(CHR,MAT.CHROME).tube([[ex+.12,ey+.31,.045],[ex+.2,ey+.27,.07],[ex+.185,ey+.08,.115],[ex+.06,ey-.01,.14],[-.18,ey+.01,.155]],.0185,ds,{smooth:q?8:18});o.tube([[-.14,ey+.012,.155],[-.22,ey+.02,.165],[-.62,ey+.09,.18],[-.76,ey+.115,.183]],t=>t<.2?lerp(.02,.043,t/.2):t>.92?.03:.043,q?6:14,{smooth:q?6:14});
  if(q<2){o.pen('#2a2b2d',MAT.STEEL).rbox(-.42,ey+.075,.215,.24,.035,.012,.005,1);
    // chain case, sari guard, foot rests, levers, stands
    o.pen(BLK,MAT.PAINT).loft([-.098,-.118].map(z=>K.ring([(rx-.1)/2,r+.03,z],.31+k*.6,.062,q?8:18,{dir:'z',pow:3.5})));o.both(s=>{o.pen(ALU,MAT.STEEL).tube([[.02,.285,.08],[.02,.285,.225]],.009,5);o.pen(BLK,MAT.RUBBER).tube([[.02,.288,.15],[.02,.288,.245]],.0155,q?5:8);o.pen(ALU,MAT.STEEL).tube([[-.28,.37,.1],[-.3,.37,.2]],.008,5);o.pen(BLK,MAT.RUBBER).tube([[-.3,.373,.15],[-.3,.373,.225]],.013,5)});
    if(!q){o.pen(CHR,MAT.CHROME).tube([[-.32,.62+k,-.135],[-.4,.33,-.165],[-.72,.33,-.165],[-.78,.6+k,-.13]],.007,5,{smooth:18});for(let i=0;i<4;i++)o.tube([[-.41-i*.09,.335,-.165],[-.4-i*.1,.62+k,-.135]],.004,4);o.pen(ALU,MAT.STEEL).tube([[.0,.3,-.13],[.12,.29,-.15],[.17,.3,-.17]],.006,5).tube([[-.1,.33,.135],[-.05,.42,.16],[.03,.5,.17],[.04,.5,.225]],.008,5,{smooth:8}).tube([[-.06,.22,-.1],[-.2,.12,-.13],[-.3,.1,-.12]],.01,5)}}
  // tank, side panels, seat, tail
  const T=classic?[[.36,.945,.05,.04,2.2],[.33,.945,.1,.085,2.2],[.24,.95,.142,.118,2.2],[.1,.945,.148,.12,2.2],[-.02,.925,.115,.095,2.2],[-.09,.905,.06,.05,2.2]]:[[.345,.868,.055,.045],[.32,.872,.09,.075],[.24,.88,.128,.092],[.12,.88,.142,.098],[.02,.868,.118,.088],[-.06,.85,.09,.068],[-.1,.84,.06,.045]];
  o.pen(W,MAT.PAINT,1,0,1).loft(section(T,[22,12,7][q]));o.pen(o.k.c,MAT.PAINT,1,0,255);if(q<2)o.pen(CHR,MAT.CHROME).lathe([[.034,0],[.034,.012],[.026,.018],[0,.02]],q?8:16,{x:.16,y:T[3][1]+T[3][3]-.004});
  if(classic&&!q)o.both(()=>o.pen('#1d1d1e',MAT.RUBBER).ell(.03,.935,.128,.085,.05,.016,12,6));
  o.both(()=>o.pen(W,MAT.PAINT,1).rbox(-.27,.53+k,.098,.29,.165,.034,.016,q?1:3));if(!q)o.both(()=>o.pen(CHR,MAT.CHROME).rbox(-.27,.6+k,.117,.12,.018,.003,.001,1));
  const sy=.775+k,S=classic?[[-.06,sy+.035,.07,.03],[-.12,sy+.045,.12,.042],[-.32,sy+.03,.155,.048],[-.46,sy+.05,.15,.05],[-.68,sy+.055,.135,.045],[-.76,sy+.05,.08,.03]]:[[-.05,sy+.028,.06,.026],[-.1,sy+.03,.1,.036],[-.28,sy+.018,.128,.042],[-.44,sy+.026,.132,.045],[-.68,sy+.05,.12,.042],[-.755,sy+.055,.075,.03]];
  o.pen('#1c1b1b',MAT.LEATHER).loft(section(S,[18,10,6][q]));if(!q)o.pen('#55524c',MAT.CLOTH).tube([[-.1,sy+.012,.106],[-.3,sy-.002,.13],[-.68,sy+.03,.121]],.004,4,{smooth:8}).tube([[-.1,sy+.012,-.106],[-.3,sy-.002,-.13],[-.68,sy+.03,-.121]],.004,4,{smooth:8});
  if(classic){guard(o,fx,r,r+.03,.15,.1,PI*.92,q);guard(o,rx,r,r+.035,.17,.35,PI*1.02,q)}else{guard(o,fx,r,r+.026,.105,.45,PI*.9,q);guard(o,rx,r,r+.04,.12,.5,PI*.93,q,BLK,0);o.pen(W,MAT.PAINT,1).loft(section([[-.52,.705,.1,.05],[-.68,.72,.1,.055],[-.82,.735,.082,.045],[-.88,.74,.06,.03]],n))}
  if(q<2){o.both(()=>o.pen(ALU,MAT.STEEL).tube([[fx,r,.078],[fx-.13,r+.33,.056]],.0045,4));o.pen(CHR,MAT.CHROME).tube([[-.5,sy-.02,-.14],[-.72,sy+.06,-.15],[-.84,sy+.09,-.09],[-.84,sy+.09,.09],[-.72,sy+.06,.15],[-.5,sy-.02,.14]],.0095,q?4:7,{smooth:q?8:20})}
  // lamps, clocks, bars, mirrors, plates
  const lx=top[0]+.09,ly=top[1]+.055;if(classic){o.pen(BLK,MAT.PAINT).lathe([[0,-.13],[.05,-.115],[.082,-.06],[.09,0]],[18,10,7][q],{axis:'x',x:lx,y:ly});lamp(o,lx+.002,ly,.086,q)}else{o.pen(W,MAT.PAINT,1).loft(section([[lx-.09,ly+.03,.06,.08],[lx-.03,ly+.02,.098,.105],[lx+.005,ly+.005,.094,.092]],[18,10,7][q]));lamp(o,lx+.006,ly-.004,.076,q);if(q<2)o.pen('#22262a',MAT.GLASS).grid((u,v)=>[lx-.05-v*.05+.02*(1-Math.pow(u*2-1,2)),ly+.09+v*.09,(u-.5)*(.17-.04*v)],q?4:8,q?2:4)}
  if(!q){o.pen(BLK,MAT.MATTE).both(()=>o.lathe([[.038,-.03],[.04,.0],[.034,.004]],14,{x:top[0]-.045,y:top[1]+.155,z:.05}));o.pen('#cfd0c8',MAT.MATTE).both(()=>o.lathe([[.034,0],[0,.002]],14,{x:top[0]-.045,y:top[1]+.158,z:.05}))}
  bars(o,top[1]+.12,top[0]-.045,.355,.095,q);mirrors(o,top[0]-.07,top[1]+.16,.225,q);blinker(o,lx-.05,ly-.02,.09,q);blinker(o,-.8,.7+k,.07,q);
  const tx=classic?-1.0:-.885,ty=classic?.62:.735;o.pen('#8f1410',MAT.TAIL).rbox(tx-.008,ty-.032,0,.03,.06,.12,.012,q?1:2);if(q<2){plate(o,tx-.045,ty-.2,.2,.13,classic?-.1:-.16,classic?1:0,-1);plate(o,fx-.02,r+(classic?.4:.385),.2,.055,.25,2,1)}
  if(cans){const c='#a9adb0';o.pen(BLK,MAT.STEEL).both(()=>o.tube([[-.3,.83,.12],[-.3,.83,.36],[-.78,.83,.36],[-.78,.83,.12]],.011,q?4:6));o.both(()=>{for(const x of[-.4,-.69]){const z=.335;o.pen(c,MAT.STEEL).lathe(q>1?[[0,.33],[.128,.33],[.128,.66],[.07,.74],[.07,.8],[0,.8]]:[[0,.32],[.118,.322],[.128,.34],[.13,.4],[.124,.405],[.124,.63],[.13,.635],[.126,.66],[.082,.725],[.07,.735],[.07,.775],[.088,.78],[.088,.8],[.03,.815],[.03,.83],[0,.832]],[22,12,7][q],{x,z});if(!q)o.tube([[x-.075,.75,z],[x-.09,.82,z+.02],[x+.09,.82,z+.02],[x+.075,.75,z]],.006,5,{smooth:8})}})}
}
function scooter(o,q){
  wheel(o,5,.092,q,{alloy:true});wheel(o,6,.092,q,{alloy:true});o.bone(0);const n=[20,12,7][q],[fx,r]=AX[5];
  // steering column with front mudguard, leg shield, floor, rear body, seat
  o.pen(BLK,MAT.PAINT).tube([[fx,r,.07],[fx-.05,r+.2,.07]],.02,q?4:8).tube([[fx,r,-.07],[fx-.05,r+.2,-.07]],.02,q?4:8);guard(o,fx,r,r+.035,.14,.25,PI*.86,q);
  o.pen(W,MAT.PAINT,1).grid((u,v)=>{const s=u*2-1,y=lerp(.3,.98,v),w=lerp(.17,.2,Math.sin(v*3))*(1-.45*Math.pow(v,4));return[lerp(.34,.43,Math.sin(v*2.2))+.0-.1*s*s+.02*v,y,s*w]},q?5:12,q?5:12,{out:[0,.6,0]});o.pen('#26282b',MAT.MATTE).grid((u,v)=>{const s=u*2-1,y=lerp(.3,.98,v),w=lerp(.165,.195,Math.sin(v*3))*(1-.45*Math.pow(v,4));return[lerp(.325,.415,Math.sin(v*2.2))-.1*s*s+.02*v-.012,y,s*w]},q?4:8,q?4:8,{out:[1,.6,0]});
  o.pen('#2a2c2f',MAT.MATTE).rbox(.12,.27,0,.42,.05,.32,.02,q?1:2);
  o.pen(W,MAT.PAINT,1).loft(section([[.0,.5,.12,.2,3],[-.1,.52,.165,.22,3],[-.35,.55,.18,.2,2.8],[-.62,.61,.165,.15,2.6],[-.84,.67,.12,.085,2.4],[-.92,.7,.06,.04,2.2]],n));
  o.pen('#1c1b1b',MAT.LEATHER).loft(section([[.02,.735,.08,.03],[-.05,.745,.125,.045],[-.3,.75,.15,.05],[-.48,.775,.15,.052],[-.74,.79,.13,.045],[-.82,.785,.07,.028]],n));
  o.pen('#6f7275',MAT.STEEL).rbox(-.42,.16,-.1,.46,.17,.14,.04,q?1:3);if(q<2){o.pen('#2b2c2e',MAT.STEEL).tube([[-.3,.24,.14],[-.45,.24,.17],[-.86,.29,.18]],t=>t<.3?.02:.052,q?7:14,{smooth:8});spring(o,[-.5,.56,-.15],[-.62,.26,-.13],q);o.pen(CHR,MAT.CHROME).tube([[-.55,.75,-.15],[-.86,.8,-.13],[-.94,.8,0],[-.86,.8,.13],[-.55,.75,.15]],.0095,q?4:7,{smooth:14})}
  // head: cowl, lamp, bars
  o.pen(W,MAT.PAINT,1).loft(section([[.26,1.03,.1,.05],[.33,1.03,.13,.062],[.4,1.02,.105,.062],[.43,1.01,.085,.052]],n));lamp(o,.432,1.01,.055,q);o.pen('#e6e6df',MAT.MATTE);bars(o,1.01,.31,.34,.1,q,BLK);mirrors(o,.27,1.05,.2,q);
  if(q<2){o.both(()=>o.pen('#c86a12',MAT.AMBER).ell(.41,.86,.11,.02,.03,.045,q?6:10,q?4:7));plate(o,.442,.72,.18,.05,.1,2,1);plate(o,-.945,.44,.2,.13,-.2,3,-1);o.pen(BLK,MAT.MATTE).rbox(-.9,.42,0,.03,.25,.12,.01,1)}o.pen('#8f1410',MAT.TAIL).rbox(-.925,.665,0,.03,.05,.16,.014,q?1:2)}
const rider=(o,q,look,{hip=[-.2,.875,0],hands=[.252,1.02,.31],feet=[.05,.3,.19],lean=.13}={})=>people.person(o,seat({hip,lean,hands:[-1,1].map(s=>[hands[0],hands[1],s*hands[2]]),feet:[-1,1].map(s=>[feet[0],feet[1],s*feet[2]]),knee:.22}),{lod:q,tintTop:2,top:W,bottom:'#2f3542',sleeve:.6,...look});
const side=(o,q,x,y,look)=>people.person(o,seat({hip:[x,y,.0],lean:.02,turn:-PI/2,hands:[[x-.12,y+.12,-.24],[x+.2,y+.24,-.16]],feet:[[x-.02,y-.47,-.4],[x+.1,y-.46,-.38]]}),{sex:'f',lod:q,head:'pallu',grip:false,...look});
const lods=(f,near=13)=>[{make:()=>f(0),dist:small?7:near,max:small?4:8},{make:()=>f(1),dist:small?22:40,max:small?14:24},{make:()=>f(2)}],mk=(m,p)=>lods(q=>{const o=new Obj();m(o,q);p(o,q);return{geo:o.geo()}});
const paint=['#17181a','#17181a','#17181a','#5a1518','#16264a','#6e7276','#7f1d19'],shirt=['#c9c6bb','#8fa6b8','#7c8ea3','#a9b59a','#b98f86','#4b5d73','#c4b694','#6d7f6b'];
const variants=[
 {id:'commuter',share:5,c1:paint,c2:shirt,lods:mk((o,q)=>commuter(o,q),(o,q)=>rider(o,q,{}))},
 {id:'pillion',share:2,c1:paint,c2:shirt,lods:mk((o,q)=>commuter(o,q),(o,q)=>{rider(o,q,{bottom:'#4c4740'},{hip:[-.12,.875,0]});side(o,q,-.5,.9,{top:'#5d1f2a',bottom:'#a8483f'})})},
 {id:'milk',share:1.4,c1:paint,c2:['#c9c2b1','#bdb5a2','#8fa6b8'],lods:mk((o,q)=>commuter(o,q,{cans:true}),(o,q)=>rider(o,q,{plain:true,sleeve:2,bottom:'#c4bca8',head:'turban',headColor:'#c4bca8'}))},
 {id:'classic',share:1.8,len:1.07,axles:[.69,-.69],lamp:.96,c1:['#17181a','#2c3327','#3d1417','#23262b'],c2:shirt,lods:mk((o,q)=>commuter(o,q,{classic:true}),(o,q)=>rider(o,q,{sleeve:2,check:true},{hip:[-.24,.92,0],hands:[.325,1.065,.32],lean:.06}))},
 {id:'scooter',share:2,len:.9,axles:[.64,-.64],lamp:1.0,c1:['#7c8084','#54191c','#23395c','#b9b7ae','#2b2d30'],c2:['#a5566a','#3f7a72','#7b6aa0','#c08a3e'],lods:mk(scooter,(o,q)=>rider(o,q,{sex:'f',suit:true,dupatta:true,bottom:'#c9bfa8',sleeve:1.1,plain:true},{hip:[-.2,.86,0],hands:[.215,1.04,.29],feet:[.16,.33,.1],lean:.03}))}];
return{mat,variants,len:.98,axles:[.615,-.615],lamp:.92,rad:1.2};
}
