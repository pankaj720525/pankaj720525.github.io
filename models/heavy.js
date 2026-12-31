// Parts shared by the bus and the trucks: wheels, springs, curved sheet-metal shells, painted lettering, weathered paint.
export default function makeHeavy(K){
const {Obj,MAT,THREE,lerp,clamp,mul,rgb,people,seat}=K,PI=Math.PI,DEC=40;
const W=[250,250,250],BLK='#151517',ALU='#a7aaac',STEEL='#5d6063';
// wheels: [[x,radius],…] by bone id from 1; the rest of the body shivers a little on its springs
const bend=C=>`const vec2 WC[${C.length}]=vec2[${C.length}](${C.map(c=>`vec2(${c[0].toFixed(3)},${c[1].toFixed(3)})`)});
void bend(inout vec3 p,inout vec3 n){float b=aM.z;if(b>.5&&b<${C.length}.5){vec2 c=WC[int(b+.5)-1];float a=-mod(iA.x/c.y,6.28318);p.xy=rot2(p.xy-c,a)+c;n.xy=rot2(n.xy,a);}else if(iA.y>.1){p.y+=.006*sin(iA.x*1.9)+.004*sin(iA.x*4.7);p.z+=(p.y-.6)*.0035*sin(iA.x*.83);}}`;
const fm=people.glsl+`
if(mt==5&&vM.z>.5){float g=smoothstep(.12,.2,abs(fract(vQ.x*44.+abs(vQ.y-.5)*2.)-.5)),c=1.-smoothstep(.015,.025,abs(abs(vQ.y-.5)-.06)),t=step(abs(vQ.y-.5),.22);col*=1.-.6*max((1.-g)*t,c)*(1.-smoothstep(.004,.02,px));dust_=.42+.25*(1.-t);}
if(mt==1||mt==${DEC}){rough_=.42;refl_=.72;coat_=1.;if(mt==${DEC}){vec4 P=texture2D(tPrint,vQ);col=col*(1.-P.a)+P.rgb;}
 float st=vn(vec2((vO.x+vO.z)*21.,vO.y*1.3)),lo=smoothstep(2.1,.35,vO.y);dust_=clamp(.12+.62*lo*lo+.35*lo*(st-.4)+.2*(vn(vO.xy*3.+vO.z*2.)-.5),0.,.92);col*=.9+.14*vn(vO.xy*1.7+vO.z);col*=1.-.16*smoothstep(.55,.95,st)*smoothstep(.3,1.6,vO.y);
 bu_=vec2(vO.x+vO.z,vO.y);vec2 q=bu_*2.3;float c0=vn(q);bn_=vec2(vn(q+vec2(.25,0.))-c0,vn(q+vec2(0.,.25))-c0)*.09;}
if(mt==11){vec2 q=vec2(vO.x*3.1,vO.z*2.3+vO.y*1.4);float c0=fbm(q*1.7);bu_=vec2(vO.x,vO.z+vO.y);bn_=vec2(fbm((q+vec2(.12,0.))*1.7)-c0,fbm((q+vec2(0.,.12))*1.7)-c0)*2.4;col*=.75+.4*c0;dust_=.25;}`;
// truck wheel on the +z side; call inside both()
function wheel(o,b,x,r,z,q,{w=.26,twin=false,rim='#9a3b2c',hub='#4a4c4e'}={}){const n=[34,18,9][q],s=z-w/2,at={axis:'z',x,y:r};o.bone(b);
  const tyre=z0=>o.pen('#1b1b1c',MAT.RUBBER).lathe(q>1?[[r*.6,-w/2],[r,-w*.42],[r,w*.42],[r*.6,w/2]]:[[r*.58,-w*.46],[r*.78,-w*.52],[r*.93,-w*.5],[r*.985,-w*.4],[r,-w*.24],[r,w*.24],[r*.985,w*.4],[r*.93,w*.5],[r*.78,w*.52],[r*.58,w*.46]],n,{...at,z:z0,crease:.3});
  tyre(s);if(twin)tyre(s-w-.05);
  o.pen(rim,MAT.PAINT).lathe(q>1?[[r*.6,w*.44],[r*.3,twin?-.02:w*.46],[0,w*.5]]:twin?[[r*.6,w*.47],[r*.565,w*.46],[r*.545,w*.2],[r*.5,-w*.2],[r*.34,-w*.24]]:[[r*.6,w*.47],[r*.565,w*.46],[r*.54,w*.22],[r*.44,w*.2],[r*.34,w*.46]],n,{...at,z:s});
  if(q>1){o.bone(0);return}
  o.pen(hub,MAT.STEEL).lathe(twin?[[r*.36,-w*.24],[r*.33,w*.1],[r*.2,w*.42],[r*.17,w*.5],[0,w*.52]]:[[r*.36,w*.46],[r*.2,w*.52],[r*.17,w*.72],[0,w*.76]],q?9:18,{...at,z:s});
  if(!q){for(let i=0;i<8;i++){const a=i/8*2*PI,zz=s+(twin?-w*.21:w*.46);o.pen('#b9bbbd',MAT.STEEL).lathe([[.017,0],[.017,.03],[0,.032]],6,{axis:'z',x:x+Math.cos(a)*r*.3,y:r+Math.sin(a)*r*.3,z:zz});o.pen('#0c0c0d',MAT.MATTE).ell(x+Math.cos(a+.39)*r*.445,r+Math.sin(a+.39)*r*.445,s+(twin?-w*.215:w*.215),r*.05,r*.05,.012,7,4)}}
  o.bone(0)}
// leaf springs, axle beam and brake drums
function axle(o,x,r,z,q,{back=false}={}){if(q>1)return;o.pen(BLK,MAT.MATTE).tube([[x,r,-z],[x,r,z]],back?.07:.05,q?5:9);if(back)o.ell(x,r,0,.2,.2,.17,q?8:14,q?6:9);o.both(()=>{o.pen('#2c2b2a',MAT.STEEL);for(let i=0;i<(q?1:5);i++){const l=(.62-i*.1),P=[];for(let k=0;k<=6;k++){const u=k/3-1;P.push([x+u*l,r+.13+i*.022-(q?0:.0)+.1*u*u*(l/.62),z*.55])}o.tube(P,.013,4,{flat:3})}o.tube([[x-.6,r+.24,z*.55],[x-.62,r+.42,z*.55]],.03,5).tube([[x+.6,r+.24,z*.55],[x+.62,r+.42,z*.55]],.03,5)})}
// plan of a body: rounded nose at x1 and rounded tail at x0
function shell({x0,x1,hw,D=.25,Dr=.16,p=5,ry=9,rake=0}){const e=2/p,cp=a=>Math.pow(Math.abs(Math.cos(a)),e),sp=a=>Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),e),rk=y=>Math.max(0,y-ry)*rake;
  const S={x0,x1,hw,front:(a,y,i=0)=>[x1-rk(y)-i-D+D*cp(a),y,(hw-i)*sp(a)],rear:(a,y,i=0)=>[x0+i+Dr-Dr*cp(a),y,(hw-i)*sp(a)],ang:z=>Math.sign(z)*Math.asin(Math.min(1,Math.pow(Math.abs(z)/hw,p/2))),xe:y=>x1-rk(y)-D,xr:x0+Dr,
    ring:(y,i,n)=>{const o=[];for(let k=0;k<=n;k++)o.push(S.front(-PI/2+k/n*PI,y,i));for(let k=0;k<=n;k++)o.push(S.rear(PI/2-k/n*PI,y,i));return o},
    // sheet around the nose or tail between two sideways positions and two heights
    nose:(o,z0,z1,y0,y1,nu,nv=1,i=0,f='front')=>{const a=Math.abs(z0)>=hw?Math.sign(z0)*PI/2:S.ang(z0),b=Math.abs(z1)>=hw?Math.sign(z1)*PI/2:S.ang(z1);return o.grid((u,v)=>S[f](lerp(a,b,u),lerp(y0,y1,v),i),nu,nv,{out:[f==='front'?x1-1.2:x0+1.2,(y0+y1)/2,0]})},
    // flat side sheet; lo may bend around wheels; the last column can follow the raked nose
    side:(o,s,xs,lo,hi,nv=1,toNose=false,z=hw)=>{const n=xs.length-1,L=typeof lo==='function'?lo:()=>lo;return o.grid((u,v)=>{const i=Math.round(u*n);let x=xs[i];const y=lerp(L(x),hi,v);if(toNose&&i===n)x=S.xe(y);return[x,y,s*z]},n,nv,{out:[0,1.5,0]})}};return S}
const archXs=(a,b,axles,R,q)=>{const o=new Set([a,b]);for(const x of axles)for(let k=0,n=q?6:14;k<=n;k++){const v=x-R*Math.cos(k/n*PI);if(v>a&&v<b)o.add(v)}return[...o].sort((p,q_)=>p-q_)};
const archLo=(axles,r,R,y0)=>x=>{for(const a of axles){const d=x-a;if(Math.abs(d)<R)return Math.max(y0,r+Math.sqrt(R*R-d*d))}return y0};
const archRim=(o,axles,r,R,y0,z,q,c=BLK)=>{if(q>1)return;for(const x of axles){const a0=Math.asin(clamp((y0-r)/R,-1,1));o.pen(c,MAT.MATTE).both(()=>o.grid((u,v)=>{const a=lerp(a0,PI-a0,u);return[x+Math.cos(a)*R,r+Math.sin(a)*R,z-v*.42]},q?7:14,1,{out:[x,r,z]}))}};
// drawn sheets: named regions of one canvas, laid on panels as paint
function sheet(size,items){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),R={};for(const k in items){const[X,Y,w,h,f]=items[k];R[k]=[X/size,1-(Y+h)/size,(X+w)/size,1-Y/size];x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.translate(X,Y);x.textAlign='center';x.textBaseline='middle';f(x,w,h);x.restore()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.premultiplyAlpha=true;return{t,R}}
const text=(x,s,X,Y,px,c,{w=700,max,stroke,f='"Hind Vadodara","Nirmala UI",Arial,sans-serif'}={})=>{x.font=`${w} ${px}px ${f}`;if(stroke){x.lineWidth=px*.16;x.lineJoin='round';x.strokeStyle=stroke;x.strokeText(s,X,Y,max)}x.fillStyle=c;x.fillText(s,X,Y,max)};
// picture from the sheet on a flat panel: corners bottom-left, bottom-right, top-right, top-left as read by the viewer
const decal=(o,S,name,A,B,C,D,{c=W,tint=1,mat=DEC}={})=>{const[r0,s0,r1,s1]=S.R[name];o.pen(c,mat,tint).quad(A,B,C,D,null,[[r0,s0],[r1,s0],[r1,s1],[r0,s1]])};
const onSide=(o,S,name,s,x0,x1,y0,y1,z,k)=>{const a=s>0?x0:x1,b=s>0?x1:x0;decal(o,S,name,[a,y0,s*z],[b,y0,s*z],[b,y1,s*z],[a,y1,s*z],k)};
const onFront=(o,S,name,x,w,y0,y1,k,tilt=0)=>decal(o,S,name,[x,y0,w/2],[x,y0,-w/2],[x+tilt,y1,-w/2],[x+tilt,y1,w/2],k);
const onBack=(o,S,name,x,w,y0,y1,k)=>decal(o,S,name,[x,y0,-w/2],[x,y0,w/2],[x,y1,w/2],[x,y1,-w/2],k);
const lamp=(o,x,y,z,r,q)=>{o.pen('#e6e6df',MAT.HEAD).lathe([[r,0],[r*.95,.015],[r*.6,.034],[0,.042]],[18,9,6][q],{axis:'x',x,y,z});if(q<2)o.pen('#c9ccce',MAT.CHROME).lathe([[r*1.14,-.03],[r*1.16,.006],[r*1.02,.014]],q?9:18,{axis:'x',x,y,z})};
const mirror=(o,x,y,z,q,h=.34)=>{if(q>1)return;o.both(()=>{o.pen(BLK,MAT.MATTE).tube([[x-.05,y+h*.75,z],[x+.16,y+h*.7,z+.17],[x+.17,y-h*.1,z+.18],[x-.02,y-h*.2,z]],.011,q?3:6,{smooth:q?0:12});o.rbox(x+.165,y,z+.18,.035,h*.72,.17,.014,q?0:2);o.pen('#98a3aa',MAT.CHROME).rbox(x+.146,y+.015,z+.18,.004,h*.64,.148,0,0)})};
const wiper=(o,a,b,q)=>{if(!q)o.pen(BLK,MAT.MATTE).tube([a,[(a[0]+b[0])/2+.02,(a[1]+b[1])/2,(a[2]+b[2])/2],b],.007,4).tube([[b[0]-.002,b[1]-.2,b[2]+.06],[b[0],b[1]+.14,b[2]-.05]],.009,4)};
// steering wheel with its column, and the person at it
function driver(o,x,floor,z,q,look={},{sx=.5,h=.46}={}){const y=floor+h;if(q<2){o.pen(BLK,MAT.MATTE).push(x+sx,y+.3,z,0,0,-.62);const P=[];for(let i=0;i<=(q?10:22);i++){const a=i/(q?10:22)*2*PI;P.push([Math.cos(a)*.215,0,Math.sin(a)*.215])}o.tube(P,.014,q?4:7,{cap:false}).tube([[-.2,-.01,0],[.2,-.01,0]],.012,4).tube([[0,0,-.2],[0,0,.2]],.012,4).tube([[0,0,0],[0,-.55,0]],.022,5).pop()}
  people.person(o,seat({hip:[x,y,z],lean:.05,hands:[[x+sx-.07,y+.32,z-.2],[x+sx-.07,y+.32,z+.2]],feet:[[x+.62,floor,z-.13],[x+.62,floor,z+.12]],knee:.25}),{lod:q?2:1,top:'#b8a98a',bottom:'#4c4740',...look})}
return{bend,fm,wheel,axle,shell,archXs,archLo,archRim,sheet,text,decal,onSide,onFront,onBack,lamp,mirror,wiper,driver,DEC,W,BLK,ALU,STEEL};
}
