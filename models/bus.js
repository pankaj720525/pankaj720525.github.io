// The ordinary state-transport bus of the Savarkundla road: open windows with guard bars, people inside, luggage on the roof.
import makeHeavy from './heavy.js';
export default function makeBus(K){
const {Obj,MAT,objMat,seat,lerp,people,small}=K,H=K.heavy??=makeHeavy(K),{W,BLK,ALU,STEEL,text}=H,PI=Math.PI;
const AF=3.2,AR=-2.45,R=.5,AX=[AF,AR],AW=.68,HW=1.25,FL=1.05,SK=.56,SILL=1.74,TOP=2.48;
const S=H.shell({x0:-5.4,x1:5.4,hw:HW,D:.24,Dr:.16,p:5.5,ry:1.6,rake:.1});
const D=H.sheet(1024,{
 dest:[0,0,1024,150,(x,w,h)=>{x.fillStyle='#0b0b0c';x.fillRect(0,0,w,h);text(x,'સાવરકુંડલા – ફીફાદ',w/2,h*.56,104,'#ffb21e',{max:w-60})}],
 plate:[0,160,300,70,(x,w,h)=>{x.fillStyle='#d8c34a';x.fillRect(0,0,w,h);x.strokeStyle='#1a1a1a';x.lineWidth=4;x.strokeRect(4,4,w-8,h-8);text(x,'GJ 18 Z 4127',w/2,h/2+2,40,'#15161a',{f:'Arial'})}],
 side:[0,240,1024,120,(x,w,h)=>text(x,'ગુજરાત  ગ્રામ્ય  બસ  સેવા',w/2,h*.56,84,'#f3ead2',{max:w-30})],
 rear:[0,370,640,170,(x,w,h)=>{text(x,'સલામત અંતર રાખો',w/2,50,58,'#f3ead2');text(x,'STOP      HORN PLEASE',w/2,124,46,'#f3ead2',{f:'Arial'})}],
 exit:[650,370,370,90,(x,w,h)=>{x.fillStyle='#b8231a';x.fillRect(0,0,w,h);text(x,'સંકટ સમયનો દરવાજો',w/2,30,34,'#fff',{max:w-16});text(x,'EMERGENCY EXIT',w/2,67,28,'#fff',{f:'Arial'})}],
 depot:[650,470,370,70,(x,w,h)=>text(x,'સાવરકુંડલા ડેપો',w/2,h/2+4,44,'#2a2a2c')]});
const mat=objMat({key:'bus',bend:H.bend([[AF,R],[AR,R]]),print:D.t,fm:H.fm+`
if(mt==1&&vM.z<.5){float y=vO.y,l=1.-smoothstep(.003,.012,px);if(vM.y>.5&&vM.y<1.5){col=mix(col,vec3(.62,.57,.44),(1.-smoothstep(.045,.05,abs(y-1.47)))+(1.-smoothstep(.012,.016,abs(y-1.38))));}
 if(vM.y>.5&&y<2.7){float g=fract(vO.x/.978+.12),s=min(g,1.-g)*.978;col*=1.-.4*(1.-smoothstep(.003,.007,s))*l;vec2 r=vec2(abs(s-.022),abs(fract(y*11.)-.5)/11.);col*=1.+.35*(1.-smoothstep(.004,.007,length(r)))*l;}
 if(!gl_FrontFacing)emi_+=col*vec3(1.,.8,.5)*uN*.34;if(y>2.9){col=mix(col,vec3(.32,.28,.22),.45*vn(vO.xz*2.));}}`});
const N0=-5.02,NW=9,PW=.978,wx=i=>N0+i*PW; // window i spans wx(i)..wx(i+1)
const FOLK=[['m','#8fa6b8',0,'bare'],['f','#7c2430','#b8662a','pallu'],['m','#c9c2b1',3,'turban'],['m','#b98f86',1,'bare'],['f','#1f4a3f','#94294f','pallu'],['m','#6d7f6b',0,'bare'],['f','#3d2348','#27507c','pallu'],['m','#d2ccbd',3,'cap'],['m','#4b5d73',1,'bare'],['f','#8a6a24','#1f6a52','pallu'],['m','#c4b694',0,'bare']];
const SEATS=[[0,-.98],[0,.95],[1,.97],[1,-.62],[2,-.98],[3,.96],[4,-.98],[5,.96],[5,-.98],[6,.95],[7,-.97]];
function sheetMetal(o,q){const n=[20,10,6][q],lo=H.archLo(AX,R,AW,SK);
  if(q>1){o.pen(W,MAT.PAINT,1).loft([S.ring(SK,0,n),S.ring(SILL,0,n)]);o.pen('#1a2125',MAT.GLASS).loft([S.ring(SILL,.01,n),S.ring(TOP,.01,n)],{cap:false})}
  else{o.pen(W,MAT.PAINT,1);S.nose(o,HW,-HW,SK,1.6,n,3);S.nose(o,HW,-HW,SK,SILL+.1,n,2,0,'rear');
    S.side(o,1,H.archXs(S.xr,S.xe(0),AX,AW,q),lo,SILL,q?1:3);S.side(o,-1,H.archXs(S.xr,3.98,AX,AW,q),lo,SILL,q?1:3);S.side(o,-1,[4.86,S.xe(0)],SK,SILL,1);
    o.pen(W,MAT.PAINT,2);S.nose(o,HW,1.06,1.6,TOP+.02,q?2:5,1);S.nose(o,-HW,-1.06,1.6,TOP+.02,q?2:5,1);S.nose(o,HW,.86,SILL+.1,TOP+.02,q?2:5,1,0,'rear');S.nose(o,-HW,-.86,SILL+.1,TOP+.02,q?2:5,1,0,'rear');
    // posts between the windows, wall above them
    o.both(s=>{for(let i=0;i<=NW;i++)o.rbox(wx(i),SILL,HW-.022,i%3?.055:.085,TOP-SILL+.02,.045,0,0);o.rbox(4.88,SILL,HW-.022,.07,TOP-SILL+.02,.045,0,0)});for(const s of[1,-1]){S.side(o,s,[S.xr,N0],SILL,TOP+.02);S.side(o,s,[4.88,5.1],SILL,TOP+.02,1,true)}}
  o.pen(W,MAT.PAINT,2);const rr=q>1?[[TOP,0],[2.8,.06],[2.98,.3],[3.05,1.0]]:[[TOP,0],[2.6,.0],[2.73,.018],[2.85,.07],[2.945,.17],[3.01,.36],[3.045,.65],[3.06,1.05]];o.loft(rr.map(([y,i])=>S.ring(y,i,n)))}
function build(q){const o=new Obj(),g=new Obj(),n=[20,10,6][q];o.bone(0);
  sheetMetal(o,q);
  o.both(()=>{H.wheel(o,1,AF,R,HW-.06,q);H.wheel(o,2,AR,R,HW-.04,q,{twin:true})});
  // front: lamps, grille, bumper, board, plate
  o.both(()=>{H.lamp(o,5.385,1.0,.86,.105,q);if(q<2){H.lamp(o,5.4,1.0,.6,.085,q);o.pen('#c86a12',MAT.AMBER).rbox(5.33,1.2,.98,.05,.07,.13,.02,1)}});
  if(q<2){o.pen('#1c1d1f',MAT.MATTE).rbox(5.385,.82,0,.05,.42,.86,.03,1);o.pen(ALU,MAT.STEEL);for(let i=0;i<(q?3:7);i++)o.rbox(5.41,.86+i*(q?.13:.055),0,.02,.016,.84,.004,0);H.archRim(o,AX,R,AW,SK,HW,q)}
  o.pen('#3a3c3e',MAT.STEEL).rbox(5.42,.5,0,.09,.17,2.44,.03,q?0:2);o.rbox(-5.42,.55,0,.08,.15,2.4,.03,q?0:2);
  o.pen('#0b0b0c',MAT.MATTE).rbox(5.24,TOP+.02,0,.12,.3,1.84,.02,q?0:1);H.onFront(o,D,'dest',5.306,1.78,TOP+.045,TOP+.295,{c:[255,255,255],tint:0,mat:MAT.GLOW});
  if(q<2){H.onFront(o,D,'plate',5.471,.46,.53,.64,{c:[255,255,255],tint:0,mat:MAT.PRINT});H.onBack(o,D,'plate',-5.463,.46,.57,.68,{c:[255,255,255],tint:0,mat:MAT.PRINT});H.onBack(o,D,'rear',-5.405,1.5,1.02,1.42);for(const s of[1,-1])H.onSide(o,D,'side',s,-1.6,2.4,.98,1.36,HW+.004);H.onSide(o,D,'exit',1,-4.75,-3.95,1.5,1.68,HW+.005);H.onSide(o,D,'depot',-1,-4.7,-3.7,2.5,2.66,HW+.004,{tint:2})}
  // tail lamps
  o.both(()=>{o.pen('#8f1410',MAT.TAIL).rbox(-5.405,.98,1.0,.03,.13,.13,.015,q?0:1);o.pen('#c86a12',MAT.AMBER).rbox(-5.405,1.13,1.0,.03,.11,.13,.015,q?0:1)});
  if(q>1){for(const s of[1,-1])o.pen('#2c2b2a',MAT.MATTE).rbox(-.4,.45,s*.7,3.6,.3,.5,0,0);return{geo:o.geo()}}
  // inside: floor, seats, rails, engine cover, people
  o.pen('#4a4846',MAT.MATTE).rbox(-.35,FL-.05,0,9.9,.05,2.42,0,0);o.pen('#5c5f60',MAT.LEATHER).rbox(4.5,FL,-.05,1.3,.42,.75,.12,q?1:3);o.pen('#2a2c2e',MAT.MATTE).rbox(5.0,FL,.1,.35,.62,2.0,.08,q?0:2);
  for(let r=0;r<NW;r++){const x=wx(NW-1-r)+.12;for(const[z,w]of[[-.76,.88],[.63,1.14]]){if(r===0&&z<0)continue;o.pen(r%2?'#2d4f63':'#31566b',MAT.LEATHER).rbox(x+.02,FL+.36,z,.42,.09,w,.03,q?0:1);o.push(x-.2,FL+.4,z,0,0,.16).rbox(0,0,0,.08,.68,w,.035,q?0:2).pop();if(q)continue;o.pen(ALU,MAT.STEEL).tube([[x-.31,FL+1.0,z-w*.44],[x-.34,FL+1.12,z-w*.42],[x-.34,FL+1.12,z+w*.42],[x-.31,FL+1.0,z+w*.44]],.0125,5).tube([[x+.12,FL,z-w*.4],[x+.12,FL+.38,z-w*.4]],.014,4).tube([[x+.12,FL,z+w*.4],[x+.12,FL+.38,z+w*.4]],.014,4)}}
  if(!q)o.both(()=>{o.pen(ALU,MAT.STEEL).tube([[-4.7,2.78,.32],[3.7,2.78,.32]],.014,5);for(let i=0;i<4;i++)o.tube([[-3.4+i*2,2.78,.32],[-3.4+i*2,3.03,.32]],.01,4)});
  SEATS.forEach(([r,z],i)=>{const[sx,top,b,hd]=FOLK[i],x=wx(NW-1-r)+.1,y=FL+.5,f=sx==='f';people.person(o,seat({hip:[x-.06,y,z],lean:-.06,look:(i%4-1.5)*.35*(z>0?1:-1),hands:i%3?[[x+.3,y+.12,z-.12],[x+.3,y+.12,z+.12]]:[[x+.3,y+.12,z-.12],[x+.62,y+.42,z+.1]],feet:[[x+.42,FL+.02,z-.1],[x+.44,FL+.02,z+.1]]}),{sex:sx,top,bottom:f?b:'#4c4740',face:f?2:b,head:hd,headColor:hd==='turban'?'#8b3a24':'#d6d0c2',plain:i%2>0,sleeve:f?.5:i%2?1.9:.6,grip:false,lod:!q&&(i<4||i===6)?1:2})});
  H.driver(o,4.12,FL,.72,q,{top:'#8a7a55',bottom:'#6b5f45',face:0,sleeve:.6});o.pen('#31343a',MAT.LEATHER).rbox(4.06,FL+.34,.72,.44,.1,.5,.03,1).rbox(3.84,FL+.4,.72,.09,.62,.48,.03,1);
  // windows: aluminium frames, guard bars, sliding panes, some pushed open
  o.both(s=>{o.pen(ALU,MAT.STEEL).rbox((N0+wx(NW))/2,SILL-.02,HW-.0,NW*PW,.035,.06,.008,q?0:1).rbox((N0+wx(NW))/2,TOP-.02,HW-.005,NW*PW,.03,.05,.006,0);const nb=q?2:3;for(let i=0;i<nb;i++)o.tube([[N0,SILL+.13+i*(q?.17:.115),HW-.012],[wx(NW),SILL+.13+i*(q?.17:.115),HW-.012]],.0085,q?3:6)});
  for(const s of[1,-1])for(let i=0;i<NW;i++){const a=wx(i)+.04,b=wx(i+1)-.04,m=(a+b)/2,k=(i*7+(s>0?3:0))%5,z=s*(HW-.045),pane=(x0,x1,d)=>{g.pen('#3c4a4c',MAT.GLASS).quad([x0,SILL+.02,z-s*d],[x1,SILL+.02,z-s*d],[x1,TOP-.02,z-s*d],[x0,TOP-.02,z-s*d],[0,0,s]);if(!q){o.pen(ALU,MAT.STEEL);for(const x of[x0,x1])o.rbox(x,SILL+.02,z-s*d,.026,TOP-SILL-.05,.02,0,0)}};if(k<2){pane(a,m+.03,.0);pane(a+.02,m+.05,.025)}else if(k<4){pane(m-.03,b,0);pane(m-.05,b-.02,.025)}else{pane(a,m+.02,0);pane(m-.02,b,.025)}}
  // windscreen, rear window, driver's window
  g.pen('#39484b',MAT.GLASS);for(const s of[1,-1])S.nose(g,s*.03,s*1.07,1.6,TOP,q?4:9,1,.02);S.nose(g,.86,-.86,SILL+.1,TOP,q?3:6,1,.02,'rear');g.quad([4.4,SILL,HW-.03],[4.86,SILL,HW-.03],[4.86,TOP,HW-.03],[4.4,TOP,HW-.03],[0,0,1]);
  o.pen('#1a1a1b',MAT.RUBBER);const edge=(z,y0,y1,f)=>{const P=[];const A=S.ang(z);for(let i=0;i<=(q?6:12);i++)P.push(S[f](lerp(-A,A,i/(q?6:12)),y0,-.004));o.tube(P,.017,q?3:6);o.tube(P.map((p,i)=>S[f](lerp(-A,A,i/(q?6:12)),y1,-.004)),.017,q?3:6);for(const s of[-1,1])o.tube([S[f](s*A,y0,-.004),S[f](s*A,y1,-.004)],.017,q?3:6)};edge(1.07,1.6,TOP,'front');edge(.86,SILL+.1,TOP,'rear');o.tube([S.front(0,1.6,-.004),S.front(0,TOP,-.004)],.022,5);
  H.wiper(o,[5.42,1.6,.75],[5.37,2.0,.42],q);H.wiper(o,[5.42,1.6,-.2],[5.37,2.0,-.55],q);H.mirror(o,5.12,1.86,HW,q,.42);
  // entrance: steps, handrails, folded leaf; driver's door outline
  o.pen('#3b3c3e',MAT.STEEL).rbox(4.42,.42,-HW+.17,.84,.04,.34,.008,1).rbox(4.42,.74,-HW+.36,.84,.04,.34,.008,1);o.pen('#232425',MAT.MATTE).rbox(4.42,.46,-HW+.34,.84,.3,.02,0,0).rbox(4.42,.78,-HW+.53,.84,.28,.02,0,0).rbox(4.01,.46,-HW+.27,.03,.6,.5,0,0).rbox(4.85,.46,-HW+.27,.03,.6,.5,0,0);o.pen(W,MAT.PAINT,1).rbox(3.99,.5,-HW+.012,.045,1.26,.05,0,0).rbox(4.86,.5,-HW+.012,.045,1.26,.05,0,0).push(4.8,.5,-HW+.26).rbox(0,.02,0,.035,1.2,.42,.01,0).pop();o.pen('#d8b13a',MAT.PAINT).tube([[3.99,1.2,-HW-.03],[3.99,2.1,-HW-.03]],.014,6).tube([[4.88,1.2,-HW-.03],[4.88,2.1,-HW-.03]],.014,6);g.quad([4.8,SILL,-HW+.05],[4.8,SILL,-HW+.46],[4.8,TOP,-HW+.46],[4.8,TOP,-HW+.05],[1,0,0]);
  // trim, chassis, tanks, flaps
  o.pen(ALU,MAT.STEEL);for(const[a,b]of[[-5.2,AR-AW-.03],[AR+AW+.03,AF-AW-.03]])o.both(()=>o.rbox((a+b)/2,.93,HW+.006,b-a,.045,.022,.006,q?0:1).rbox((a+b)/2,SK-.02,HW,b-a,.03,.03,.006,0));
  if(!q){o.pen('#1f2022',MAT.MATTE);o.rbox(4.86,.62,HW+.003,.012,1.1,.006,0,0).rbox(3.98,1.2,HW+.003,.012,.54,.006,0,0);for(const x of[-4.9,-4.05])o.rbox(x,.62,HW+.003,.012,1.86,.006,0,0);o.pen(ALU,MAT.STEEL).rbox(4.1,1.55,HW+.02,.13,.03,.03,.008,1).rbox(-4.15,1.42,HW+.02,.13,.03,.03,.008,1)}
  o.pen('#262627',MAT.MATTE);o.both(()=>o.rbox(-.1,.62,.42,10.3,.2,.08,0,0));for(let i=0;i<5;i++)o.rbox(-4.4+i*2.2,.66,0,.08,.12,.9,0,0);H.axle(o,AF,R,.95,q);H.axle(o,AR,R,.8,q,{back:true});o.pen('#54575a',MAT.STEEL).lathe([[0,-.55],[.22,-.54],[.24,-.5],[.24,.5],[.22,.54],[0,.55]],q?8:18,{axis:'x',x:.6,y:.58,z:.86});o.pen('#2f3133',MAT.STEEL).rbox(.5,.4,-.95,.75,.34,.42,.02,1);o.tube([[2.3,.5,.3],[-1,.46,.32],[-3.4,.5,.4],[-5.45,.46,.42]],.045,q?4:7,{smooth:q?0:10});o.pen('#161617',MAT.RUBBER).both(()=>{o.rbox(AR-.78,.2,HW-.3,.015,.5,.52,0,0).rbox(AF-.78,.22,HW-.18,.015,.44,.3,0,0)});
  // roof: ribs, carrier, luggage, ladder
  if(!q){o.pen(W,MAT.PAINT,2);for(let i=0;i<9;i++){const x=-4.4+i*1.05;o.grid((u,v)=>{const z=(u*2-1)*.86;return[x+(v-.5)*.05,3.07+.012-.07*z*z+(v===0||v===1?-.012:0),z]},8,2,{out:[x,0,0]})}}
  o.pen('#77797b',MAT.STEEL);const c0=-5.0,c1=-.6,cy=3.1;o.both(()=>{for(const y of[cy+.06,cy+.26])o.tube([[c0,y,.92],[c1,y,.92]],.014,q?3:6);for(let i=0;i<=(q?3:6);i++){const x=lerp(c0,c1,i/(q?3:6));o.tube([[x,cy-.14,.94],[x,cy+.26,.92]],.012,q?3:5)}});for(const x of[c0,c1])for(const y of[cy+.06,cy+.26])o.tube([[x,y,-.92],[x,y,.92]],.014,q?3:6);for(let i=1;i<(q?2:7);i++)o.tube([[lerp(c0,c1,i/(q?2:7)),cy+.05,-.92],[lerp(c0,c1,i/(q?2:7)),cy+.05,.92]],.011,q?3:5);
  for(const[x,z,w,h,d,c,m,ry]of[[-4.5,.3,.8,.36,.5,'#a48a5c',MAT.CLOTH,.2],[-4.4,-.4,.7,.3,.5,'#b7a277',MAT.CLOTH,-.3],[-3.5,.1,.62,.3,.44,'#5a2f28',MAT.LEATHER,.1],[-3.4,-.5,.55,.42,.42,'#33566b',MAT.CLOTH,.4],[-2.5,.35,.85,.34,.55,'#a08658',MAT.CLOTH,-.15],[-1.5,-.2,.9,.3,.55,'#8b7d5a',MAT.CLOTH,.2]])o.pen(c,m).push(x,cy+.06,z,0,ry,0).rbox(0,0,0,w,h,d,m===MAT.CLOTH?.14:.03,q?1:4).pop();
  o.pen('#77797b',MAT.STEEL);for(const z of[.42,.76])o.tube([[-5.48,.95,z],[-5.5,2.6,z],[-5.38,3.05,z],[-5.0,3.18,z]],.014,q?3:6,{smooth:q?0:10});for(let i=0;i<(q?4:7);i++)o.tube([[-5.49,1.1+i*(q?.5:.27),.42],[-5.49,1.1+i*(q?.5:.27),.76]],.011,q?3:5);
  // marigolds and the lemon with chillies that hangs from the bumper
  if(!q){for(let i=0;i<34;i++){const u=i/33*2-1;o.pen(i%5?'#c9701a':'#b8301c',MAT.CLOTH).ell(5.45,1.5-.2*(1-u*u),u*.92,.028,.03,.03,6,4)}o.pen('#b8b030',MAT.PAINT).ell(5.5,.42,.0,.03,.036,.03,8,6);o.pen('#2f5a20',MAT.PAINT);for(let i=0;i<4;i++)o.tube([[5.5,.38-i*.035,0],[5.52,.35-i*.035,i%2?.05:-.05]],.008,4)}
  return{geo:o.geo(),glass:g.geo()}}
const lods=[{make:()=>build(0),dist:small?18:36,max:2},{make:()=>build(1),dist:small?60:115,max:3},{make:()=>build(2)}];
return{mat,variants:[{id:'bus',share:1,c1:['#8c1d18','#1d4a5e','#9a4a16'],c2:['#cfc6ae','#d3d1c6','#cbbf9f'],lods}],len:5.4,axles:AX,lamp:1.0,wide:.8,rad:5.6};
}
