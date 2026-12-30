// Fifad village in 3D. Units are metres, +x east, +z south, origin just north of the SH21 junction.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const $=id=>document.getElementById(id), LAT=21.4252, LON=71.5378, RAD=Math.PI/180;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t, sstep=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const small=Math.min(innerWidth,innerHeight)<560||navigator.maxTouchPoints>1&&innerWidth<900;
let _s=12345;const rnd=()=>{_s=(_s*1664525+1013904223)>>>0;return _s/4294967296}, rr=(a,b)=>a+(b-a)*rnd(), pick=a=>a[Math.floor(rnd()*a.length)];
const say=(m,p)=>{$('msg').textContent=m;$('load').style.setProperty('--p',p+'%')};
const breathe=()=>new Promise(r=>setTimeout(r,0));

// ---------------------------------------------------------------- data
async function inflate(b64,T){
  const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<u.length;i++)u[i]=bin.charCodeAt(i);
  return new T(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
}
async function load(){
  const r=await fetch('town.json');if(!r.ok)throw Error('town.json '+r.status);
  const rd=r.body.getReader(),parts=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;say(`Loading the village map, ${Math.round(n/1024)} KB`,3+n/260000*22)}
  return JSON.parse(await new Blob(parts).text());
}
const D=await load();
const [Bd,Td,Hd]=await Promise.all([inflate(D.b,Int16Array),inflate(D.t,Int16Array),inflate(D.h,Int16Array)]);
const {nx,ny,cell,x0,y0,w:MW,hgt:MH,wl:WL}=D, HT=new Float32Array(nx*ny);
for(let j=0;j<ny;j++){let a=0;for(let i=0;i<nx;i++){a+=Hd[j*nx+i];HT[j*nx+i]=a/100}}
const RV=(()=>{const P=[[-97,14],[-89,24],[-73,41.5],[-49,53],[-29.5,68],[-23.5,86],[-22,104],[-20,121],[-18,138],[-17,154],[-14.5,170],[-11.5,186],[-8.5,202],[-5.5,218],[-4,234],[-4,250],[-6,266],[-6,282],[-5,298],[-6,318],[-11,341],[-21,364],[-39,385],[-58,408],[-70,437],[-84,468],[-97,501],[-111,539],[-124,580]],o=[];
 for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1]));for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)])}}return o})(),RVH=new Map();
RV.forEach((p,i)=>{const X=Math.floor(p[0]/8),Z=Math.floor(p[1]/8);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const k=(X+a)*4096+Z+b;(RVH.get(k)||RVH.set(k,[]).get(k)).push(i)}});
let rvI=0;function rvD(x,z){const L=RVH.get(Math.floor(x/8)*4096+Math.floor(z/8));if(!L)return 99;let m=1e9;for(const i of L){const d=(RV[i][0]-x)**2+(RV[i][1]-z)**2;if(d<m){m=d;rvI=i}}return Math.sqrt(m)}
const rvK=i=>sstep(0,40,i)*sstep(0,55,RV.length-1-i);
const NV=[],NVH=new Map();[[[403,900],[379,843],[358,797],[303,687],[253,576],[235,544],[227,530],[197,489],[163,431],[129,375],[99,328],[79,300],[61,279],[51,271.5],[40,266],[27.6,260.3],[18.8,254.3],[10.7,248.5],[3.9,243.3],[-4.2,238.5]],[[40,266],[36.5,243],[33.8,228],[31.2,214],[29.2,201],[27.2,190],[25.8,180],[25,169],[23.8,158],[22.5,147],[21.2,137],[19.8,125],[18.9,113],[17.8,104],[16.2,96],[14.4,89],[12.6,82],[11.4,73],[9.9,65],[9.1,57],[9.4,47],[10,39],[10.6,31],[11.2,23],[12,13],[13.8,4],[15.6,-6],[17.2,-18]],[[14.4,89],[11,86.6],[5,86.3],[-2,86.8],[-10,87.6],[-17,88],[-23.4,88]]].forEach((P,q)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1]));for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)])}}
 const N=o.length-1;o.forEach((p,i)=>{const K=q===0?sstep(0,50,i):q===1?sstep(0,28,N-i):1;NV.push([p[0],p[1],(.92+(q!==1?.85*(1-sstep(2,15,N-i)):0))*K,K,q])})});
NV.forEach((p,i)=>{const X=Math.floor(p[0]/8),Z=Math.floor(p[1]/8);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=(X+a)*4096+Z+b;(NVH.get(k)||NVH.set(k,[]).get(k)).push(i)}});
let nvI=0;function nlD(x,z){const L=NVH.get(Math.floor(x/8)*4096+Math.floor(z/8));if(!L)return 99;let m=1e9;for(const i of L){const d=(NV[i][0]-x)**2+(NV[i][1]-z)**2;if(d<m){m=d;nvI=i}}return Math.sqrt(m)}
// distance to the nearest bank, on the scale of the larger river; 99 where there is no water
const bankD=(x,z)=>{let r=rvD(x,z);if(r<99&&rvK(rvI)<.15)r=99;const n=nlD(x,z);return n<3.3&&NV[nvI][3]>.2?Math.min(r,2.7+(n-1.25)*2.9):r};
function hgt(x,z){const h=hgt1(x,z),d=nlD(x,z);return d>2.9?h:Math.min(h,hgt0(x,z)-NV[nvI][2]*(1-sstep(.5,2.25,d+.22*Math.sin(nvI*.47)+.14*Math.sin(nvI*.19+1))))}
function hgt1(x,z){const h=hgt0(x,z),d=rvD(x,z);if(d>7)return h;const w=.55*Math.sin(rvI*.21)+.4*Math.sin(rvI*.083+1);return h-2.15*rvK(rvI)*(1-sstep(1.3,5.6,d+w))}
function hgt0(x,z){ // same triangles as the terrain mesh
  const fx=clamp((x-x0)/cell,0,nx-1.001),fz=clamp((z-y0)/cell,0,ny-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*nx+i;
  const a=HT[k],b=HT[k+1],c=HT[k+nx],d=HT[k+nx+1];
  return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
}

// ---------------------------------------------------------------- astronomy
const days=ms=>(ms-946728000000)/864e5;
function toDir(ra,dec,d){
  const th=RAD*(280.16+360.9856235*d+LON)-ra,p=LAT*RAD;
  const az=Math.atan2(Math.sin(th),Math.cos(th)*Math.sin(p)-Math.tan(dec)*Math.cos(p)),el=Math.asin(Math.sin(p)*Math.sin(dec)+Math.cos(p)*Math.cos(dec)*Math.cos(th));
  return {el:el/RAD,dir:new THREE.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))};
}
const OB=23.4397*RAD, ecl=(l,b,d)=>toDir(Math.atan2(Math.sin(l)*Math.cos(OB)-Math.tan(b)*Math.sin(OB),Math.cos(l)),Math.asin(Math.sin(b)*Math.cos(OB)+Math.cos(b)*Math.sin(OB)*Math.sin(l)),d);
function sunAt(ms){const d=days(ms),M=RAD*(357.5291+.98560028*d);return ecl(M+RAD*(1.9148*Math.sin(M)+.02*Math.sin(2*M)+102.9372)+Math.PI,0,d)}
function moonAt(ms){const d=days(ms),L=RAD*(218.316+13.176396*d),M=RAD*(134.963+13.064993*d),F=RAD*(93.272+13.22935*d);return ecl(L+RAD*6.289*Math.sin(M),RAD*5.128*Math.sin(F),d)}

// ---------------------------------------------------------------- clock (always India Standard Time)
const IST=19800000;let live=true,simOff=0,playing=false;
const now=()=>Date.now()+simOff, dayStart=ms=>Math.floor((ms+IST)/864e5)*864e5-IST;
const hourOf=ms=>(ms-dayStart(ms))/36e5;
function sunTimes(ms){const s=dayStart(ms),f=t=>sunAt(s+t*36e5).el+.833,b=(a,c,up)=>{for(let i=0;i<22;i++){const m=(a+c)/2;(f(m)>0)===up?c=m:a=m}return(a+c)/2};return[b(3,12,true),b(12,21,false)]}
const hm=h=>{h=(h%24+24)%24;let H=Math.floor(h),M=Math.floor((h-H)*60+1e-6);return `${(H+11)%12+1}:${String(M).padStart(2,'0')} ${H<12?'am':'pm'}`};

// ---------------------------------------------------------------- sky colours by sun elevation
const KEY=[ // el, zenith, horizon, glow, glow amount, sun colour, sun strength, ambient sky, ambient ground, ambient strength
 [-18,'#070b18','#1a2036','#0b101c',0,'#ff9a55',0,'#4c5f8a','#4a3c2e',.8],
 [-11,'#0a142a','#242c49','#4a3440',.25,'#ff9a55',0,'#4f638f','#4a3c2e',.82],
 [-6,'#142a54','#5a5a74','#c87446',.62,'#ff8a45',0,'#5a6f99','#4c3f33',.88],
 [-2,'#24447c','#c08a70','#ff8a3c',1,'#ff7a30',.0,'#7a8cb2','#54443a',1],
 [2,'#3a68a8','#dcae85','#ffa04e',1,'#ff8f45',1.1,'#98abca','#75604c',1.35],
 [8,'#3f7abf','#dcc7aa','#ffc47c',.7,'#ffc184',2.5,'#a5bcd9','#7d674e',1.45],
 [20,'#397ec8','#c4d2d8','#ffe6bd',.4,'#ffe7c6',3.5,'#b3cce6','#8c765a',1.7],
 [45,'#2f74c2','#b9d0df','#fff3dc',.25,'#fff4e2',4.1,'#b9d3ec','#978062',1.85],
 [90,'#2a6cba','#b4cee0','#fff8ea',.2,'#fff8ee',4.3,'#bcd6ee','#9b8566',1.9]].map(k=>k.map(v=>typeof v==='string'?new THREE.Color(v):v));
function skyAt(el){
  let i=0;while(i<KEY.length-2&&el>KEY[i+1][0])i++;
  const a=KEY[i],b=KEY[i+1],t=clamp((el-a[0])/(b[0]-a[0]),0,1);
  return a.map((v,k)=>v.isColor?v.clone().lerp(b[k],t):lerp(v,b[k],t));
}

// ---------------------------------------------------------------- renderer
const canvas=$('view'),renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(46,1,1,18000);
const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:small?2:4});
if(!small)rt.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);
class Contact extends Pass{ // half-size occlusion from depth, smoothed across equal depths, multiplied into the picture
  constructor(){super();this.r=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',Z='uniform sampler2D d;uniform vec2 nf;float z(vec2 u){float q=texture2D(d,u).r;return nf.x*nf.y/(nf.y-q*(nf.y-nf.x));}\n';
    this.a=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{d:{value:null},nf:{value:new THREE.Vector2()},t:{value:new THREE.Vector2()},s:{value:new THREE.Vector2()}},vertexShader:V,fragmentShader:'varying vec2 v;uniform vec2 t,s;'+Z+`vec3 P(vec2 u){float q=z(u);return vec3((u*2.-1.)*t*q,-q);}
void main(){vec3 p=P(v);if(p.z<-420.){gl_FragColor=vec4(1.);return;}vec3 a=P(v+vec2(s.x,0.))-p,b=p-P(v-vec2(s.x,0.)),c=P(v+vec2(0.,s.y))-p,e=p-P(v-vec2(0.,s.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
float R=1.5,r=clamp(R/(-p.z*t.y*2.),s.y*3.,.16),j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.2832,o=0.;
for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,g=j+float(i)*2.39996;vec2 u=v+vec2(cos(g)*s.x/s.y,sin(g))*r*k;vec3 w=P(u)-p;float l=dot(w,w);o+=max(0.,dot(w,n)-.03-.0009*-p.z)/(l+.12)*step(l,R*R*3.);}
gl_FragColor=vec4(vec3(clamp(1.-o*.14,0.,1.)),1.);}`}));
    this.b=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{c:{value:null},o:{value:null},d:{value:null},nf:{value:new THREE.Vector2()},s:{value:new THREE.Vector2()}},vertexShader:V,fragmentShader:'varying vec2 v;uniform sampler2D c,o;uniform vec2 s;'+Z+`void main(){vec4 q=texture2D(c,v);float y=z(v);if(y<420.){float a=0.,w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 u=v+vec2(i,j)*s;float k=exp(-abs(z(u)-y)*9./(1.+y*.12));a+=texture2D(o,u).r*k;w+=k;}a/=max(w,.001);q.rgb*=mix(pow(a,1.35),1.,smoothstep(160.,420.,y));}gl_FragColor=q;}`}))}
  setSize(w,h){this.r.setSize(Math.ceil(w/2),Math.ceil(h/2));this.a.material.uniforms.s.value.set(2/w,2/h);this.b.material.uniforms.s.value.set(2/w,2/h)}
  render(R,w,r){const D=r.depthTexture,A=this.a.material.uniforms,B=this.b.material.uniforms,k=Math.tan(cam.fov*RAD/2);A.d.value=B.d.value=D;A.nf.value.set(cam.near,cam.far);B.nf.value.set(cam.near,cam.far);A.t.value.set(k*cam.aspect,k);R.setRenderTarget(this.r);this.a.render(R);B.c.value=r.texture;B.o.value=this.r.texture;R.setRenderTarget(this.renderToScreen?null:w);this.b.render(R)}
}
const comp=new EffectComposer(renderer,rt),bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.3,.55,.9);
comp.addPass(new RenderPass(scene,cam));if(!small)comp.addPass(new Contact());comp.addPass(bloom);comp.addPass(new OutputPass());
const sun=new THREE.DirectionalLight('#fff',3),hemi=new THREE.HemisphereLight('#fff','#888',1);
sun.castShadow=true;sun.shadow.mapSize.setScalar(small?2048:4096);sun.shadow.bias=-.0006;sun.shadow.normalBias=.35;sun.shadow.camera.near=10;sun.shadow.camera.far=4200;
scene.add(sun,sun.target,hemi);

// ---------------------------------------------------------------- shared shader code
const htex=new THREE.DataTexture(Uint16Array.from(HT,v=>THREE.DataUtils.toHalfFloat(v)),nx,ny,THREE.RedFormat,THREE.HalfFloatType);
htex.minFilter=htex.magFilter=THREE.LinearFilter;htex.needsUpdate=true;
const mask=await new THREE.TextureLoader().loadAsync('mask.png');mask.flipY=false;mask.generateMipmaps=true;mask.anisotropy=4;
say('Loading scanned surfaces',26);
const sheet=async u=>{const i=new Image();i.src=u;await i.decode();return i};
const [surfI,plantI]=await Promise.all([sheet('surfaces.webp'),sheet('plants.webp')]);
const surf=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(512*512*4*16);for(let i=0;i<16;i++){x.drawImage(surfI,(i%4)*512,(i>>2)*512,512,512,0,0,512,512);d.set(x.getImageData(0,0,512,512).data,i*512*512*4)}
 const t=new THREE.DataArrayTexture(d,512,512,16);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t})();
const plant=i=>{const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(plantI,(i%4)*512,(i>>2)*512,512,512,0,0,512,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const LW=[-620,-440,1240,1240];
const U={uTex:{value:surf},uLm:{value:new THREE.Vector4(...LW)},uRabi:{value:.5},uMilk:{value:new THREE.Vector3(0,1,0)},uCore:{value:new THREE.Vector3(1,0,0)},uMap:{value:new THREE.Vector4(x0,y0,MW,MH)},uH:{value:htex},uMask:{value:mask},uLamp:{value:null},uAO:{value:null},uN:{value:0},uLit:{value:.5},uShop:{value:1},uGreen:{value:.3},uT:{value:0},
 uZen:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uGlow:{value:new THREE.Color()},uGA:{value:0},uSun:{value:new THREE.Vector3(0,1,0)},uSunC:{value:new THREE.Color()},uKey:{value:new THREE.Vector3(0,1,0)},uKeyC:{value:new THREE.Color()},uHz:{value:1}};
const COMMON=`
uniform mediump sampler2DArray uTex;uniform vec4 uMap,uLm;uniform float uRabi;uniform vec3 uMilk,uCore;uniform sampler2D uH,uMask,uLamp,uAO;uniform float uN,uLit,uShop,uGreen,uT,uGA,uHz;uniform vec3 uZen,uHor,uGlow,uSun,uSunC,uKey,uKeyC;
float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.27+vn(p*4.1+3.7)*.15+vn(p*8.3+1.9)*.08;}
float hi(vec2 i,float k){vec2 m=mod(i+500.,251.);float n=mod(m.x*37.+m.y*91.+k*53.,251.);n=mod(n*n*3.+n*7.+11.,251.);return mod(n*n*5.+m.x*13.+n,251.)/251.;}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(uZen,uHor,exp(-y*4.6));float s=max(dot(d,uSun),0.);
 float a=max(dot(normalize(d.xz+1e-5),normalize(uSun.xz+1e-5)),0.);
 c=mix(c,uGlow,uGA*pow(a,3.)*exp(-y*6.5)*.72);c+=uGlow*uGA*(pow(s,12.)*.22+pow(s,120.)*.5);return c;}
vec2 muv(vec3 w){return (w.xz-uMap.xy)/uMap.zw;}
float gH(vec3 w){vec2 u=clamp(muv(w),0.,1.);vec2 n=vec2(${nx}.,${ny}.);return texture2D(uH,(u*(n-1.)+.5)/n).r;}
vec4 tx(float l,vec2 u,vec2 dx,vec2 dy){vec4 t=textureGrad(uTex,vec3(u,l),dx,dy);return vec4(t.r*2.,t.g*2.-1.,t.b*2.-1.,1.);}
vec3 relief(vec3 N,vec3 P,vec2 u,vec2 b){vec3 q0=dFdx(P),q1=dFdy(P);vec2 s0=dFdx(u),s1=dFdy(u);vec3 a=cross(q1,N),c=cross(N,q0),T=a*s0.x+c*s1.x,B=a*s0.y+c*s1.y;float d=max(dot(T,T),dot(B,B));return d<1e-20?N:normalize(N+(T*b.x+B*b.y)*inversesqrt(d));}
vec3 air(vec3 c,vec3 w){vec3 v=w-cameraPosition;float d=length(v);float f=1.-exp(-pow(d*uHz/6900.,1.6));vec3 k=sky(normalize(vec3(v.x,max(v.y,0.)*.4+d*.01,v.z)));return mix(c,k,f);}
`;
function patch(m,o={}){
  m.fog=false;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U,o.uniforms||{});
    s.vertexShader='varying vec3 vW;uniform float uT;'+(o.vd||'')+'\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
${o.vm||''}
vec4 wp_=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp_=instanceMatrix*wp_;
#endif
vW=(modelMatrix*wp_).xyz;`);
    s.fragmentShader='varying vec3 vW;'+COMMON+(o.fd||'')+'\n'+s.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
float rough_=${(o.rough??.92).toFixed(2)};vec3 emi_=vec3(0.);vec2 bu_=vW.xz,bn_=vec2(0.);
${o.fm||''}`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=rough_;')
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(o.leaf?'normal=normalize(vNormal);':'')+'if(dot(bn_,bn_)>1e-5)normal=relief(normal,-vViewPosition,bu_,bn_*faceDirection);')
     .replace('#include <emissivemap_fragment>',`
vec2 mu_=(vW.xz-uLm.xy)/uLm.zw;float in_=step(0.,mu_.x)*step(mu_.x,1.)*step(0.,mu_.y)*step(mu_.y,1.);float up_=max(vW.y-gH(vW),0.);
vec3 lamp_=texture2D(uLamp,mu_).rgb*in_*smoothstep(15.,2.5,up_);
float far_=smoothstep(25.,420.,distance(vW,cameraPosition));totalEmissiveRadiance+=emi_*mix(.6,1.,far_)+diffuseColor.rgb*lamp_*uN*mix(1.5,2.,far_);`)
     .replace('#include <aomap_fragment>',`float ao_=mix(1.,texture2D(uAO,mu_).r,in_*exp(-up_/5.)*${(o.ao??.85).toFixed(2)});
reflectedLight.indirectDiffuse*=ao_;`)
     .replace('#include <opaque_fragment>','outgoingLight=air(outgoingLight,vW);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey=()=>o.key||m.type+(o.fm||'')+(o.vm||'');
  return m;
}

// ---------------------------------------------------------------- mesh builder
class G{
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.a=[];this.i=[];this.at(0,0,0,0)}
  at(x,y,z,r,s=1){this.x=x;this.y=y;this.z=z;this.co=Math.cos(r)*s;this.si=Math.sin(r)*s;this.s=s;return this}
  v(p,n,c,u,a){const{co,si,s}=this;this.p.push(this.x+p[0]*co-p[2]*si,this.y+p[1]*s,this.z+p[0]*si+p[2]*co);
    this.n.push((n[0]*co-n[2]*si)/s*127,n[1]*127,(n[0]*si+n[2]*co)/s*127);this.c.push(c[0],c[1],c[2]);
    if(u)this.u.push(u[0]*50,u[1]*50,u[2]*50,u[3]*50);else this.u.push(0,0,0,0);this.a.push(...(a||[0,0,0,99]))}
  quad(A,B,C,E,n,c,u,a){ // corners in order; winding follows the normal
    const k=this.p.length/3;this.v(A,n,c,u&&u[0],a);this.v(B,n,c,u&&u[1],a);this.v(C,n,c,u&&u[2],a);this.v(E,n,c,u&&u[3],a);
    const e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],f=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],d=(e[1]*f[2]-e[2]*f[1])*n[0]+(e[2]*f[0]-e[0]*f[2])*n[1]+(e[0]*f[1]-e[1]*f[0])*n[2];
    d>0?this.i.push(k,k+1,k+2,k,k+2,k+3):this.i.push(k,k+2,k+1,k,k+3,k+2)}
  box(x,y,z,w,h,d,c,a,skip=''){ // y is the bottom
    const X=x-w/2,Y=y,Z=z-d/2,x1=X+w,y1=y+h,z1=Z+d;
    this.quad([X,Y,Z],[x1,Y,Z],[x1,y1,Z],[X,y1,Z],[0,0,-1],c,0,a);this.quad([X,Y,z1],[x1,Y,z1],[x1,y1,z1],[X,y1,z1],[0,0,1],c,0,a);
    this.quad([X,Y,Z],[X,Y,z1],[X,y1,z1],[X,y1,Z],[-1,0,0],c,0,a);this.quad([x1,Y,Z],[x1,Y,z1],[x1,y1,z1],[x1,y1,Z],[1,0,0],c,0,a);
    if(!skip.includes('t'))this.quad([X,y1,Z],[x1,y1,Z],[x1,y1,z1],[X,y1,z1],[0,1,0],c,0,a);
    if(skip.includes('B'))this.quad([X,Y,Z],[x1,Y,Z],[x1,Y,z1],[X,Y,z1],[0,-1,0],c,0,a)}
  lathe(pr,seg,c,x=0,z=0,fn,a){ // pr: [radius,y] list, fn(angle,t) scales the radius
    const k=this.p.length/3,m=pr.length;
    for(let j=0;j<m;j++)for(let i=0;i<=seg;i++){const an=i/seg*6.28318,r=pr[j][0]*(fn?fn(an,j/(m-1)):1),q=pr[Math.min(j+1,m-1)],o=pr[Math.max(j-1,0)],dr=q[0]-o[0],dy=q[1]-o[1],l=Math.hypot(dr,dy)||1;
      const cc=typeof c==='function'?c(j/(m-1),an):c;this.v([x+Math.cos(an)*r,pr[j][1],z+Math.sin(an)*r],[Math.cos(an)*dy/l,-dr/l,Math.sin(an)*dy/l],cc,0,a)}
    for(let j=0;j<m-1;j++)for(let i=0;i<seg;i++){const q=k+j*(seg+1)+i,e=q+seg+1;this.i.push(q,e,q+1,q+1,e,e+1)}}
  ell(x,y,z,rx,ry,rz,c,a,su=10,sv=7){const k=this.p.length/3;for(let j=0;j<=sv;j++)for(let i=0;i<=su;i++){const t=j/sv*Math.PI,q=i/su*6.28318,X=Math.sin(t)*Math.cos(q),Y=Math.cos(t),Z=Math.sin(t)*Math.sin(q),l=Math.hypot(X/rx,Y/ry,Z/rz);this.v([x+X*rx,y+Y*ry,z+Z*rz],[X/rx/l,Y/ry/l,Z/rz/l],c,0,a)}
    for(let j=0;j<sv;j++)for(let i=0;i<su;i++){const q=k+j*(su+1)+i,e=q+su+1;this.i.push(q,q+1,e,q+1,e+1,e)}}
  bar(A,B,r,c,a){const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],L=Math.hypot(...d)||1,u=Math.abs(d[1])/L>.9?[1,0,0]:[0,1,0],n=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],l=Math.hypot(...n);n.forEach((v,i)=>n[i]=v/l);const m=[(d[1]*n[2]-d[2]*n[1])/L,(d[2]*n[0]-d[0]*n[2])/L,(d[0]*n[1]-d[1]*n[0])/L];
    for(let i=0;i<5;i++){const q=[i,i+1].map(k=>{const t=k/5*6.2832;return[0,1,2].map(j=>n[j]*Math.cos(t)*r+m[j]*Math.sin(t)*r)}),o=[0,1,2].map(j=>(q[0][j]+q[1][j])/r/2),P=(E,v)=>[E[0]+v[0],E[1]+v[1],E[2]+v[2]];this.quad(P(A,q[0]),P(A,q[1]),P(B,q[1]),P(B,q[0]),o,c,0,a)}}
  geo(){const g=new THREE.BufferGeometry(),n=this.p.length/3;
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.BufferAttribute(Int8Array.from(this.n),3,true));
    g.setAttribute('color',new THREE.BufferAttribute(Uint8Array.from(this.c,v=>clamp(v,0,255)),3,true));
    g.setAttribute('aU',new THREE.BufferAttribute(Int16Array.from(this.u),4));g.setAttribute('aI',new THREE.BufferAttribute(Uint8Array.from(this.a),4));
    g.setIndex(n>65535?new THREE.BufferAttribute(new Uint32Array(this.i),1):new THREE.BufferAttribute(new Uint16Array(this.i),1));g.computeBoundingSphere();return g}
}
const rgb=h=>{const c=new THREE.Color(h);return[c.r*255,c.g*255,c.b*255]}; // linear bytes
const mul=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];

// ---------------------------------------------------------------- buildings
const FH=3.1;
const hh=(a,b,c,k)=>{let n=(a*37+b*91+c*17+k*53)%251;n=(n*n*3+n*7+11)%251;return((n*n*5+a*13+n)%251)/251}; // exact twin of the GLSL below
const bmat=patch(new THREE.MeshStandardMaterial({vertexColors:true}),{key:'bld',
 vd:'attribute vec4 aU,aI;varying vec4 vU,vI;',vm:'vU=aU/50.;vI=aI;',
 fd:`varying vec4 vU,vI;
float hh(float a,float b,float c,float k){float n=mod(a*37.+b*91.+c*17.+k*53.,251.);n=mod(n*n*3.+n*7.+11.,251.);return mod(n*n*5.+a*13.+n,251.)/251.;}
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
 }
 float st=vn(vec2(u*2.4+sd*5.,v*.16))*.65+vn(vec2(u*7.+sd,v*.35))*.35;wall*=1.-.5*smoothstep(.48,.86,st)*(exp(-max(H-v,0.)*.75)+.08);
 float damp=smoothstep(.45,.95,exp(-max(v,0.)*1.35)*1.05+vn(vec2(u*1.6,v*2.6)+sd)*.5-.18+(P.r-1.)*.3);wall=mix(wall,wall*vec3(.3,.29,.27)+vec3(.012,.011,.009),damp*.8);
 if(v<0.)wall=vec3(.2,.175,.145)*P.r;
 float slab=abs(mod(v+.06,${FH})-.06);wall*=1.+.08*(1.-smoothstep(.05,.09+px,slab));
 vec3 c=wall;
 if(typ==6&&part==0){float s=bx(vec2(u-W*.5,v),vec2(0,.95),vec2(min(.5,W*.3),.95));c=mix(c,vec3(.1,.065,.04)*(.7+.5*step(.5,fract(u*5.))),1.-smoothstep(-.02,.02+px,s));}
 if(typ!=4&&typ!=6&&v>0.&&v<fl*${FH}){
  float n=max(1.,floor(W/3.1)),bw=W/n,bi=floor(clamp(u/bw,0.,n-1.)),fi=floor(v/${FH});vec2 q=vec2(u-(bi+.5)*bw,v-fi*${FH});
  float r=hh(bi,fi,sd,float(part)),aa=max(px,.012),L=hh(bi+3.,fi,sd,9.),t3=hh(sd,1.,2.,3.);
  if(typ==2&&part==0&&fi<.5){
   float hw=bw*.5-.16;float s=bx(q,vec2(0,1.36),vec2(hw,1.24));float in1=1.-smoothstep(-aa,aa,s);
   float op=step(hh(bi,7.,sd,4.),uShop);
   vec3 sh=L<.3?vec3(.1,.2,.36):L<.55?vec3(.13,.3,.24):L<.8?vec3(.36,.36,.36):vec3(.32,.11,.08);
   sh*=mix(.92,.7+.45*abs(sin(v*21.)),1.-smoothstep(.02,.12,px));
   float rw=floor((v-.98)/.4),sy=fract((v-.98)/.4),gx=q.x*(4.+3.*hs(vec2(rw,sd)))+9.*hs(vec2(sd,rw));vec2 g=vec2(floor(gx),rw+bi*7.);
   float hue=hs(g+sd),it=step(sy,.42+.42*hs(g*1.3+sd))*step(.1,fract(gx))*step(.12,hs(g+5.));float fdg=1.-smoothstep(.05,.3,px);
   vec3 ic=hue<.25?vec3(.34,.12,.07):hue<.45?vec3(.42,.3,.12):hue<.6?vec3(.12,.18,.28):hue<.75?vec3(.42,.39,.33):hue<.88?vec3(.13,.22,.13):vec3(.4,.2,.18);
   vec3 goods=mix(vec3(.07,.055,.042),ic*(.7+.5*sy),mix(.5,it,fdg));goods=mix(goods,vec3(.16,.11,.07),step(.93,sy)*fdg);
   vec3 ct=mix(vec3(.2,.12,.07),vec3(.3,.31,.32),step(.5,L))*(.75+.25*step(.04,abs(fract(q.x*1.1)-.5)));goods=v<.98?ct*(v>.92?1.5:.9):goods;
   goods*=(.4+.6*smoothstep(.2,1.6,v))*(1.-.5*smoothstep(hw-.35,hw,abs(q.x)));
   vec3 lc=L<.6?vec3(1.,.93,.8):vec3(1.,.74,.42);
   c=mix(c,mix(sh,goods,op),in1);emi_+=in1*op*uN*lc*(goods*2.2+.32)*(.65+.35*smoothstep(0.,2.4,v));
   float b=1.-smoothstep(-aa,aa,bx(q,vec2(0,2.83),vec2(bw*.5-.03,.24)));
   vec3 sg=t3<.25?vec3(.55,.08,.05):t3<.5?vec3(.06,.18,.45):t3<.7?vec3(.8,.55,.08):t3<.85?vec3(.05,.3,.17):vec3(.7,.68,.62);
   c=mix(c,sg,b);emi_+=b*sg*uN*uShop*.5*step(.4,L);
  }else{
   bool gd=fi<.5;bool door=part==0&&gd&&bi==floor(hh(sd,2.,5.,1.)*n);bool bal=part==0&&!gd&&hh(bi,1.,sd,6.)>.62;
   float have=part==3?step(.8,r):step(.22,r);if(part==7)have=step(.3,r);if(door||bal)have=1.;
   float hw=door?.52:bal?.6:.48+.2*t3,y0_=(door||bal)?.04:.92,y1_=door?2.1:2.15;hw=min(hw,bw*.5-.25);
   float s=bx(q,vec2(0,(y0_+y1_)*.5),vec2(hw,(y1_-y0_)*.5));
   float w1=(1.-smoothstep(-aa,aa,s))*have,fr=(1.-smoothstep(-aa,aa,s-.07))*have;
   vec3 fc=t3<.4?vec3(.6,.57,.5):t3<.7?vec3(.16,.08,.04):vec3(.1,.22,.2);
   vec3 gl=mix(vec3(.028,.033,.038),(L<.7?vec3(.2,.17,.13):r<.5?vec3(.1,.15,.17):vec3(.22,.12,.09)),step(.55,L)*.6);
   if(door)gl=(t3<.3?vec3(.15,.075,.035):t3<.55?vec3(.05,.17,.34):t3<.8?vec3(.06,.24,.15):vec3(.3,.09,.05))*(.8+.2*step(.05,abs(q.x)));
   gl*=(.3+.7*smoothstep(y1_,y1_-.42,q.y))*(.6+.4*smoothstep(-hw,-hw+.16,q.x));if(door){vec4 Wd=tx(9.,vec2(v,u)/1.4,vec2(ux.y,ux.x)/1.4,vec2(uy.y,uy.x)/1.4);gl*=.55+.6*Wd.r;gl=mix(gl,vec3(.2,.14,.09)*Wd.r,step(.62,vn(vec2(u*9.,v*2.)+sd)*.6+Wd.r*.3));}
   vec3 V=normalize(vW-cameraPosition);vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));float fs=pow(1.-abs(dot(V,N)),3.)*.6+.05;
   if(!door)gl+=sky(reflect(V,N))*fs*.9*(1.-uN*.5);
   float bars=(1.-smoothstep(.012,.022,abs(fract(q.x/.13+.5)-.5)*.13))*(1.-smoothstep(.015,.05,px))+(1.-smoothstep(.02,.03,abs(q.x)))*(1.-smoothstep(.04,.14,px));
   float lit=door?0.:step(L*.98+.01,uLit)*step(.08,r);
   vec3 lc=r<.5?vec3(1.,.6,.27):r<.82?vec3(1.,.8,.52):vec3(.7,.88,1.);
   c=mix(c,fc,fr);c=mix(c,mix(gl,fc*.7,clamp(bars,0.,1.)),w1);
   emi_+=w1*lit*uN*lc*(1.-.75*clamp(bars,0.,1.))*(.42+.6*vn(q*2.+sd))*(1.-.2*L);
   rough_=mix(.92,.25,w1*(door?0.:1.));bn_*=1.-w1;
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
const CH=220,chunks=new Map(),blds=[],bhash=new Map();
const ckey=(x,z)=>Math.floor((x-x0)/CH)+','+Math.floor((z-y0)/CH), chunkOf=(x,z)=>{const k=ckey(x,z);let c=chunks.get(k);if(!c){const[i,j]=k.split(',').map(Number);c={k,x:x0+(i+.5)*CH,z:y0+(j+.5)*CH,b:[],poles:[]};chunks.set(k,c)}return c};
function addB(x,z,a,w,d,typ,fl,col,yd=0,grp){
  const c=Math.cos(a),s=Math.sin(a);let lo=1e9,hi=-1e9;
  for(const[p,q]of[[0,0],[1,1],[1,-1],[-1,1],[-1,-1]]){const h=hgt(x+p*w/2*c-q*d/2*s,z+p*w/2*s+q*d/2*c);lo=Math.min(lo,h);hi=Math.max(hi,h)}
  if(hi-lo>4.5)return null;grp??=Math.floor(rnd()*251);
  const b={x,z,a,w,d,typ,fl,y:hi+(typ===6?.06:typ<2?.46:.3),lo:lo-.4,sd:grp,yd,col:col||mul(typ===2?BAZ[grp%BAZ.length]:WALLS[grp%WALLS.length],.88+.14*((grp*7)%10)/10),r:((grp*31)%97)/97};
  blds.push(b);chunkOf(x,z).b.push(b);
  const R=Math.hypot(w,d)/2;for(let i=Math.floor((x-R)/24);i<=Math.floor((x+R)/24);i++)for(let j=Math.floor((z-R)/24);j<=Math.floor((z+R)/24);j++){const k=i+','+j;(bhash.get(k)||bhash.set(k,[]).get(k)).push(b)}
  return b;
}
function baseB(g,b){
  const{w,d,typ,fl,sd,col}=b,X=w/2,Z=d/2,y=b.lo-b.y,I=p=>[sd,typ+16*(b.wk||0),fl,p];if(b.hide)return;g.at(b.x,b.y,b.z,b.a);
  const fh=typ===4?5.4:typ===6?2.15:FH,H=fl*fh,flat=typ!==1&&typ!==4&&typ!==6,T=flat?H+.95:H;
  const wall=(A,B,n,p)=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1]);g.quad([A[0],y,A[1]],[B[0],y,B[1]],[B[0],T,B[1]],[A[0],T,A[1]],n,col,[[0,y,L,H],[L,y,L,H],[L,T,L,H],[0,T,L,H]],I(p))};
  wall([-X,-Z],[X,-Z],[0,0,-1],0);wall([-X,Z],[X,Z],[0,0,1],7);wall([-X,-Z],[-X,Z],[-1,0,0],3);wall([X,-Z],[X,Z],[1,0,0],3);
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
const signs=['કિરાણા સ્ટોર','મેડિકલ સ્ટોર','ચા - નાસ્તો','મોબાઈલ રિપેરિંગ','કાપડ ભંડાર','હાર્ડવેર','ફરસાણ - મીઠાઈ','પાન પાર્લર','જ્વેલર્સ','ખાતર - બિયારણ','ઓટો ગેરેજ','બુક સ્ટોર','ડેરી પાર્લર','ઈલેક્ટ્રિક','વાસણ ભંડાર','ફોટો સ્ટુડિયો'];
let signMat;
async function makeSigns(){
  try{await Promise.race([Promise.all([document.fonts.load('600 60px "Hind Vadodara"','કખગ'),document.fonts.load('400 60px "Kumar One"','કખગ')]),new Promise(r=>setTimeout(r,3500))])}catch{}
  const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d'),P=[['#a01c14','#fff3d0'],['#12336f','#ffffff'],['#e3a81c','#5a1208'],['#0f5a35','#ffffff'],['#f2ece0','#a01c14'],['#7a1450','#ffe9b0'],['#f2ece0','#12336f'],['#c2541a','#ffffff']];
  signs.forEach((s,i)=>{const X=(i%2)*512,Y=(i>>1)*128,[b,f]=P[(i*5+(i>>2))%8];x.fillStyle=b;x.fillRect(X,Y,512,128);x.strokeStyle=f;x.globalAlpha=.5;x.lineWidth=4;x.strokeRect(X+8,Y+8,496,112);x.globalAlpha=1;x.fillStyle=f;x.font=(i%3?'600 66px "Hind Vadodara"':'400 58px "Kumar One"')+',sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(s,X+256,Y+70,470)});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  signMat=patch(new THREE.MeshStandardMaterial({map:t}),{key:'sign',rough:.6,fm:'emi_=diffuseColor.rgb*uN*uShop*.55;'});
}
const WOOD=rgb('#6b4a30'),MUD=rgb('#b39468'),HAY=rgb('#c2a35c'),POT=rgb('#a04f30');
const STN=rgb('#8f8474'),DOORC=['#2f6f8f','#7a5a3c','#2f7a66','#8a3f2c','#3f5f8f'].map(rgb),Q=p=>[0,0,0,p];
function opening(g,u,y0,y1,hw,z,s,door,k,dc){ // proud frame, sill or step, and open shutters
  const c=door?dc||DOORC[k%5]:k%3?mul(DOORC[k%5],.9):rgb('#d8d0bf'),f=.085,o=z+s*.035,A=Q(91);g.box(u-hw-f/2,y0,o,f,y1-y0+f,.15,c,A);g.box(u+hw+f/2,y0,o,f,y1-y0+f,.15,c,A);g.box(u,y1,o,hw*2+f*2,f,.16,c,A);
  if(door){g.box(u,y0-.02,z+s*.05,hw*2+.12,.07,.2,STN,Q(90));for(const t of[-1,1])g.box(u+t*hw*.5,y0+.05,z+s*.015,hw-.02,y1-y0-.05,.05,mul(c,.8),A);for(let i=1;i<4;i++)g.box(u,y0+i*(y1-y0)/4,z+s*.05,hw*1.9,.05,.035,mul(c,.65),A)}
  else{g.box(u,y0-.07,z+s*.08,hw*2+.26,.075,.24,CONC2,Q(92));if(k%4===1)for(const t of[-1,1])g.box(u+t*(hw+hw*.48),y0+.02,z+s*.07,hw*.92,y1-y0-.03,.035,mul(c,.85),A)}
}
function charpai(g,x,z,y=0){for(const s of[-1,1])for(const t of[-1,1])g.box(x+s*.42,y,z+t*.9,.08,.46,.08,WOOD);for(const s of[-1,1]){g.box(x+s*.42,y+.38,z,.07,.07,1.9,WOOD);g.box(x,y+.38,z+s*.9,.9,.07,.07,WOOD)}g.box(x,y+.41,z,.8,.03,1.76,rgb('#cdbf9e'))}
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
    if(q(5,3)===0)charpai(g,-X+1.3,-Z-1);if(q(7,3)===1){g.ell(X-.7,.24,-Z-.5,.24,.26,.24,POT);g.ell(X-1.2,.2,-Z-.45,.2,.22,.2,POT)}
  }
  if(yd>3.5){ // walled yard with a gate
    const h=1.25+q(11,4)*.12,wc=q(13,3)?mul(col,.94):rgb('#a08c70'),gt=1.3,gx=(q(17,5)-2)*.5,Y=-.8,H=h+.8,F=-Z-yd+.12,cap=mul(wc,1.06);
    for(const s of[-1,1]){g.box(s*(X-.1),Y,-Z-yd/2,.2,H,yd,wc);g.box(s*(X-.1),h,-Z-yd/2,.28,.07,yd,cap)}
    const L=gx-gt/2+X,Rr=X-gx-gt/2;for(const[c,l]of[[-X+L/2,L],[X-Rr/2,Rr]]){g.box(c,Y,F,l,H,.2,wc);g.box(c,h,F,l,.07,.28,cap)}
    for(const s of[-1,1]){g.box(gx+s*gt/2,Y,F,.34,H+.45,.34,cap);g.box(gx+s*gt/2,h+.45,F,.44,.1,.44,cap)}
    const gc=[rgb('#1f4a7a'),rgb('#2c6b4a'),rgb('#7a3424')][sd%3];for(let i=0;i<8;i++)g.box(gx-gt/2+.2+i*.128,-.25,F,.03,1.35,.03,gc);g.box(gx,.95,F,gt-.3,.05,.05,gc);g.box(gx,-.15,F,gt-.3,.05,.05,gc);
    const m=Math.min(yd-1.1,4.2);g.box(0,Y,F-.16,w+.1,.95,.14,STN,Q(90));if(q(41,3)===0){g.lathe([[.29,-.45],[.29,.42],[.27,.43]],12,rgb('#6a3a26'),X-.6,-Z-yd+.75);g.lathe([[.27,.4],[0,.4]],12,rgb('#1c2a2c'),X-.6,-Z-yd+.75)}
    g.box(X*.25,-.4,-Z-m,.62,.95,.62,WHITE);g.box(X*.25,.55,-Z-m,.74,.08,.74,rgb('#c2653a'));g.ell(X*.25,.95,-Z-m,.26,.36,.26,rgb('#3f6128')); // tulsi kyaro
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
  if(typ===2){for(let bi=0;bi<n;bi++){const u=-X+(bi+.5)*bw,q=hh(bi,3,sd,2),z=-Z-.09,k=Math.floor(hh(bi,5,sd,8)*16),h=.4,y=2.86,W=bw/2-.12;
      g.box(u,y-h,z+.04,bw-.16,h*2,.08,BLACK);S.push([b,[u-W,y-h+.03,z-.012],[u+W,y+h-.03,z-.012],k]);
      if(q>.45){const c=[rgb('#2d5f95'),rgb('#c9b896'),rgb('#3d7a5a'),rgb('#a8452e')][Math.floor(q*40)%4];g.quad([u-W,2.5,-Z-.05],[u+W,2.5,-Z-.05],[u+W,2.02,-Z-1.5],[u-W,2.02,-Z-1.5],[0,.95,-.3],c);g.quad([u-W,2.49,-Z-.05],[u+W,2.49,-Z-.05],[u+W,2.01,-Z-1.5],[u-W,2.01,-Z-1.5],[0,-.95,.3],mul(c,.7))}
      else if(q<.2){g.box(u+.3,-.2,-Z-.7,.9,.75,.6,rgb('#8a5a35'));g.box(u-.7,-.2,-Z-.6,.45,.45,.45,rgb('#b23a28'))}}
    g.box(0,-.4,-Z-.55,w,.3,1.1,CONC2)}
  
}

// ---------------------------------------------------------------- roads
const routes={};
function route(k,arr,wid){const p=[],l=[0];for(let i=0;i<arr.length;i+=2)p.push([arr[i],arr[i+1]]);for(let i=1;i<p.length;i++)l.push(l[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return routes[k]={p,l,L:l.at(-1),w:wid}}
function along(r,s){s=clamp(s,0,r.L-.01);let a=0,b=r.l.length-1;while(b-a>1){const m=(a+b)>>1;r.l[m]<=s?a=m:b=m}const t=(s-r.l[a])/(r.l[b]-r.l[a]||1),p=r.p[a],q=r.p[b],L=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[lerp(p[0],q[0],t),lerp(p[1],q[1],t),(q[0]-p[0])/L,(q[1]-p[1])/L]}
const BR=(()=>{const[a,b,c,d]=D.bridge,L=Math.hypot(c-a,d-b),e=17,dx=(c-a)/L,dz=(d-b)/L,A=[a-dx*e,b-dz*e],B=[c+dx*e,d+dz*e];return{a:A,b:B,dx,dz,L:L+2*e,ha:Math.max(1.6,hgt(...A)),hb:Math.max(1.6,hgt(...B))}})();
function rh(x,z){const u=(x-BR.a[0])*BR.dx+(z-BR.a[1])*BR.dz,v=Math.abs(-(x-BR.a[0])*BR.dz+(z-BR.a[1])*BR.dx),h=hgt0(x,z);if(v>11||u<-34||u>BR.L+34)return h;const t=clamp(u/BR.L,0,1),y=lerp(BR.ha,BR.hb,t)+.5;return u<0?lerp(h,y,sstep(-34,0,u)):u>BR.L?lerp(y,h,sstep(BR.L,BR.L+34,u)):y}
const RP={p:[],r:[],i:[],n:[]},lamps=[];
function ribbon(o,pts,w,off,cls,ext=0){
  const P=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/7));for(let k=0;k<n;k++)P.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}P.push([...pts.at(-1)]);
  if(ext&&P.length>1){const e=(a,b)=>{const L=Math.hypot(a[0]-b[0],a[1]-b[1])||1;a[0]+=(a[0]-b[0])/L*ext;a[1]+=(a[1]-b[1])/L*ext};e(P[0],P[1]);e(P.at(-1),P.at(-2))}
  let s=0;const k0=o.p.length/3;
  P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const L=Math.hypot(tx,tz)||1;tx/=L;tz/=L;if(i)s+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);
    let m=1;if(i&&i<P.length-1){const c=((p[0]-a[0])*(b[0]-p[0])+(p[1]-a[1])*(b[1]-p[1]))/((Math.hypot(p[0]-a[0],p[1]-a[1])*Math.hypot(b[0]-p[0],b[1]-p[1]))||1);m=Math.min(1.7,1/Math.sqrt(Math.max(.2,(1+c)/2)))}
    for(const e of[-1,0,1]){const x=p[0]-tz*e*w/2*m,z=p[1]+tx*e*w/2*m;o.p.push(x,Math.max(rh(x,z),rh(p[0],p[1])-.5)+off,z);o.r.push(e*w/2,s,w,cls);o.n.push(0,1,0)}
    if(i){const q=k0+i*3;for(const e of[0,1])o.i.push(q-3+e,q-2+e,q+e,q-2+e,q+1+e,q+e)}});
}
const pairs=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o};
const roadMat=patch(new THREE.MeshStandardMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),{key:'road',vd:'attribute vec4 aR;varying vec4 vR;',vm:'vR=aR;',fd:'varying vec4 vR;',fm:`

float ax=abs(vR.x),e=vR.z*.5-ax,px=fwidth(vR.x)+fwidth(vR.y)*.5;vec2 w=vW.xz,wx=dFdx(w),wy=dFdy(w);float n=fbm(w*.55),n2=fbm(w*2.1+5.),al=1.;
vec4 G=tx(5.,w/1.7,wx/1.7,wy/1.7),M=tx(6.,w/1.9+.3,wx/1.9,wy/1.9);vec3 grv=mix(vec3(.2,.168,.135),vec3(.31,.262,.205),n)*G.r,mud=mix(vec3(.175,.142,.11),vec3(.285,.236,.18),n)*mix(1.,M.r,.85),c;bu_=w;
if(vR.w>1.5){c=mix(grv,mud,smoothstep(.4,.62,n2));bn_=mix(G.gb,M.gb,.5)*1.1;al=smoothstep(0.,1.5,e+n2*1.2-.35);}
else if(vR.w>.5){
 vec2 r=vec2(w.y,w.x);vec4 A=tx(3.,r/4.6,vec2(wx.y,wx.x)/4.6,vec2(wy.y,wy.x)/4.6),A2=tx(3.,w/1.13+.37,wx/1.13,wy/1.13);
 c=mix(vec3(.088,.086,.085),vec3(.135,.129,.12),n)*mix(1.,A2.r,.55)*mix(1.,min(A.r*1.05,1.25),.7);bn_=A2.gb*.75+A.gb*.5;
 float tr=exp(-pow((ax-vR.z*.235)/.42,2.));c*=1.-.2*tr;c=mix(c,c*1.18,exp(-ax*ax*4.)*.6);
 float pt=smoothstep(.6,.62,vn(w*vec2(.21,.17)+9.));c=mix(c,vec3(.05,.05,.052)*A2.r,pt*.8*step(.2,e));
 float ph=smoothstep(.77,.81,vn(w*.6+2.)*.8+n2*.25);c=mix(c,grv*.8,ph);bn_=mix(bn_,G.gb*1.2,ph);
 float wear=.35+.65*smoothstep(.35,.6,n2*.6+A2.r*.25);float ln=(1.-smoothstep(.055,.075+px*.6,ax))*step(fract(vR.y/9.),.36)*step(8.,vR.z)+(1.-smoothstep(.045,.065+px*.6,abs(e-.62)))*step(8.,vR.z);
 c=mix(c,vec3(.56,.55,.5),clamp(ln,0.,1.)*wear*.85*(1.-smoothstep(.4,1.3,px)));
 float ed=e+(n2-.5)*.95+(vn(w*3.7)-.5)*.3;c=mix(c,grv,smoothstep(.62,.12,ed)*.85);al=smoothstep(0.,.1+px*.4,ed-.05);bn_*=al;
}else{
 bool cc=vR.z>4.1;vec4 K=tx(8.,w/3.4,wx/3.4,wy/3.4);
 if(cc){ // village street: worn concrete under silt, open drain on one side
  c=mix(vec3(.3,.283,.25),vec3(.385,.362,.32),n)*K.r;float jt=1.-smoothstep(.015,.04+px,abs(fract(vR.y/3.6)-.5)*3.6);c*=1.-.45*jt*(1.-smoothstep(.12,.5,px));bn_=K.gb*.9;
  float silt=smoothstep(.43,.6,n2*.75+n*.35+.22*smoothstep(.9,.0,e));c=mix(c,mud*1.05,silt*.92);bn_=mix(bn_,M.gb,silt);
  float wet=smoothstep(.62,.7,vn(w*.35+3.)*.75+n2*.3);c*=1.-.45*wet;rough_=mix(.93,.3,wet*.8);
  float dr=1.-smoothstep(.13,.17+px,abs(vR.x-(vR.z*.5-.42)));c=mix(c,vec3(.035,.034,.028),dr*.92);c=mix(c,vec3(.37,.35,.31)*K.r,(1.-smoothstep(.05,.07+px,abs(abs(vR.x-(vR.z*.5-.42))-.2)))*.8);
 }else{ // cart track: two ruts, grass between
  c=mix(mud,grv,smoothstep(.35,.7,n2));bn_=mix(M.gb,G.gb,.5)*1.1;float rt=exp(-pow((ax-.68)/.24,2.));c*=1.-.25*rt;bn_*=1.-.6*rt;
  vec4 Y=tx(7.,w/1.3,wx/1.3,wy/1.3);c=mix(c,mix(vec3(.2,.17,.075),vec3(.12,.15,.05),uGreen)*Y.r,(1.-smoothstep(.2,.42,ax+n2*.3-.12))*.75*step(vR.z,3.7)*step(420.,length(w-vec2(-60.,180.))));
 }
 al=smoothstep(0.,.75,e+(n2-.45)*1.1);
}
diffuseColor=vec4(c,al);`});

// ---------------------------------------------------------------- build the town
await makeSigns();say('Shaping the land',28);await breathe();
{ // terrain, fine grid over the mapped area
  const p=new Float32Array(nx*ny*3),n=new Int8Array(nx*ny*4),ix=new Uint32Array((nx-1)*(ny-1)*6);let q=0;
  const FS=new Set();for(const[x,z]of NV)for(const a of[-3,3])for(const b of[-3,3])FS.add(Math.floor((x+a-x0)/cell)+','+Math.floor((z+b-y0)/cell));const fine=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i;p.set([x0+i*cell,HT[k],y0+j*cell],k*3);
    const dx=(HT[j*nx+Math.min(i+1,nx-1)]-HT[j*nx+Math.max(i-1,0)])/(2*cell),dz=(HT[Math.min(j+1,ny-1)*nx+i]-HT[Math.max(j-1,0)*nx+i])/(2*cell),l=Math.hypot(dx,1,dz);n.set([-dx/l*127,127/l,-dz/l*127,0],k*4);
    if(i<nx-1&&j<ny-1){const cx=x0+(i+.5)*cell,cz=y0+(j+.5)*cell;if(FS.has(i+','+j)){fine.push([i,j,small?10:20]);continue}if(rvD(cx,cz)<14.5){fine.push([i,j,10]);continue}ix.set([k,k+nx,k+1,k+1,k+nx,k+nx+1],q);q+=6}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,4,true));g.setIndex(new THREE.BufferAttribute(ix.slice(0,q),1));
  const mat=patch(new THREE.MeshStandardMaterial(),{key:'ground',fm:`
vec2 mq=muv(vW);float im=step(0.,mq.x)*step(mq.x,1.)*step(0.,mq.y)*step(mq.y,1.);vec3 mk=texture2D(uMask,mq).rgb*im;float px=length(fwidth(vW.xz));
float n1=fbm(vW.xz*.011),n2=fbm(vW.xz*.16),n3=mix(vn(vW.xz*2.3)*.35+vn(vW.xz*9.)*.35+vn(vW.xz*31.)*.3,.5,smoothstep(.12,.9,px));
vec2 p=vec2(.93937*vW.x+.3429*vW.z,-.3429*vW.x+.93937*vW.z),ce=p/vec2(118.,74.),id=floor(ce),f=fract(ce);float h=hi(id,1.),h2=hi(id,2.);
vec3 soil=mix(vec3(.135,.1,.07),vec3(.23,.175,.12),n2),dry=mix(vec3(.38,.3,.17),vec3(.3,.23,.125),n2),grn=mix(vec3(.1,.165,.04),vec3(.175,.225,.065),n2);
float mon=smoothstep(.3,.8,uGreen),rab=uRabi;vec3 crop;
if(h2<.32)crop=mix(soil,mix(vec3(.12,.21,.045),vec3(.2,.27,.07),n2),max(rab*.94,mon*.9));
else if(h2<.6)crop=mix(mix(soil,vec3(.27,.21,.13),.75),grn*.9,max(mon,smoothstep(.35,.6,uGreen)*.55));
else if(h2<.74)crop=mix(soil,vec3(.1,.18,.075),max(rab*.8,mon*.7));
else crop=mix(mix(soil,dry,step(.87,h2)*.7),grn,mon*.9);
float rw=sin((h<.5?p.x:p.y)*6.2832/1.5);crop=mix(crop,mix(mix(crop,soil,.6),crop*1.1,smoothstep(-.5,.3,rw)),(1.-smoothstep(.25,.9,px))*.62);crop*=.86+.28*n1+.14*(h-.5);
crop=mix(crop,vec3(.62,.6,.54),step(.32,h2)*step(h2,.6)*smoothstep(.7,.8,vn(vW.xz*3.1))*(1.-mon)*.5*uRabi*(1.-smoothstep(.2,.8,px)));
vec2 ed=min(f,1.-f)*vec2(118.,74.);float bd=1.-smoothstep(.8,2.6+px,min(ed.x,ed.y)+n2*1.4-.6);vec3 c=mix(crop,mix(dry*.9,grn,mon*.8),bd*.75);
vec2 gx=dFdx(vW.xz),gy=dFdy(vW.xz);vec4 Mu=tx(6.,vW.xz/2.1,gx/2.1,gy/2.1),Gr=tx(5.,vW.xz/1.8+.4,gx/1.8,gy/1.8),Di=tx(4.,vW.xz/2.4,gx/2.4,gy/2.4),Dg=tx(7.,vW.xz/1.5,gx/1.5,gy/1.5),Pb=tx(13.,vW.xz/2.6,gx/2.6,gy/2.6);bu_=vW.xz;
float gm=smoothstep(.38,.64,fbm(vW.xz*.31+7.));c*=mix(1.,Di.r,.85);c=mix(c,c*mix(1.,Dg.r,.9),bd);bn_=Di.gb*1.15*(1.-smoothstep(.2,1.2,px));bn_+=(h<.5?vec2(.93937,.3429):vec2(-.3429,.93937))*cos((h<.5?p.x:p.y)*6.2832/1.5)*.42*(1.-bd)*(1.-smoothstep(.2,.7,px));
vec3 tw=mix(vec3(.235,.19,.145),vec3(.365,.3,.225),n2)*mix(mix(1.,Mu.r,.9),Gr.r,gm);tw=mix(tw,vec3(.155,.125,.095)*Mu.r,smoothstep(.55,.75,fbm(vW.xz*.12+2.))*.55);tw=mix(tw,mix(dry,grn,.35+mon*.6),smoothstep(.58,.78,fbm(vW.xz*.06+9.))*.45);tw=mix(tw,vec3(.2,.15,.1),smoothstep(.66,.8,vn(vW.xz*.21+3.))*.35);float tk=smoothstep(.2,.75,mk.r+n2*.2-.1);c=mix(c,tw,tk);bn_=mix(bn_,mix(Mu.gb,Gr.gb,gm)*1.1,tk);
vec3 gn=normalize(cross(dFdx(vW),dFdy(vW)));float sl=1.-abs(gn.y);
float rv=max(smoothstep(.3,.8,mk.b+(n2-.5)*.3),smoothstep(.35,.8,mk.g)*.85);vec3 sand=mix(vec3(.43,.36,.26),vec3(.33,.275,.2),n2)*(.85+.3*n3);float rk=smoothstep(.56,.66,fbm(vW.xz*.09+2.)+.12*n3);sand=mix(sand,mix(vec3(.085,.08,.075),vec3(.16,.15,.135),n3),rk*.9);
vec3 bank=mix(dry*.9,grn*.9,.35+.5*mon);sand=mix(sand,bank,mix(smoothstep(-1.6,-.2,vW.y),smoothstep(1.25,.3,gH(vW)-vW.y),step(.25,mk.g))*.9);sand*=mix(1.,Pb.r,.8);c=mix(c,sand,rv);bn_=mix(bn_,Pb.gb*1.2,rv);c=mix(c,vec3(.27,.2,.13),smoothstep(.1,.3,sl)*.5);
c*=1.-.5*smoothstep(${(WL+.5).toFixed(2)},${WL.toFixed(2)},vW.y);
diffuseColor.rgb=c*(.9+.2*n3);`});
  const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=true;scene.add(m);
  { // river bed: the same cells at one metre
    const P=[],N_=[],I=[];for(const[i,j,n]of fine){const e=cell/n,b=P.length/3;for(let v=0;v<=n;v++)for(let u=0;u<=n;u++){const x=x0+i*cell+u*e,z=y0+j*cell+v*e,h=hgt(x-1e-4*(u===n),z-1e-4*(v===n)),dx=(hgt(x+.4,z)-hgt(x-.4,z))/.8,dz=(hgt(x,z+.4)-hgt(x,z-.4))/.8,l=Math.hypot(dx,1,dz);P.push(x,h,z);N_.push(-dx/l,1/l,-dz/l);if(u<n&&v<n){const k=b+v*(n+1)+u;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}}
    const f=new THREE.BufferGeometry();f.setAttribute('position',new THREE.Float32BufferAttribute(P,3));f.setAttribute('normal',new THREE.Float32BufferAttribute(N_,3));f.setIndex(I);const fm=new THREE.Mesh(f,mat);fm.receiveShadow=true;scene.add(fm)}
  // coarse land out to the horizon
  const ax=(a,b)=>{const o=[];for(const d of[7600,6200,5000,4000,3100,2400,1800,1300,900,560,280,90])o.push(a-d);for(let i=0;i<=12;i++)o.push(lerp(a+cell,b-cell,i/12));for(const d of[90,280,560,900,1300,1800,2400,3100,4000,5000,6200,7600])o.push(b+d);return o};
  const xs=ax(x0,x0+(nx-1)*cell),zs=ax(y0,y0+(ny-1)*cell),pp=[],ii=[];
  const N=(x,z)=>Math.sin(x*.0011+1.3)*Math.cos(z*.0013)+.5*Math.sin(x*.0031+z*.0023);
  for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length;i++){const x=xs[i],z=zs[j],ix_=clamp(x,x0,x0+(nx-1)*cell),iz=clamp(z,y0,y0+(ny-1)*cell),d=Math.hypot(x-ix_,z-iz),e=hgt(ix_,iz),far=3.2+N(x,z)*2+sstep(2600,6500,d)*Math.max(0,N(x*1.7,z*1.4+900))*74;
    pp.push(x,d<1?e-.6:lerp(e,far,sstep(x<x0?700:0,x<x0?1500:700,d)),z);
    if(i<xs.length-1&&j<zs.length-1&&!(i>=12&&i<24&&j>=12&&j<24)){const k=j*xs.length+i,q=k+xs.length;ii.push(k,q,k+1,k+1,q,q+1)}}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));o.setIndex(ii);o.computeVertexNormals();const om=new THREE.Mesh(o,mat);scene.add(om);
}
{ // roads + lamps
  for(const n in D.main){const[w,...a]=D.main[n];if(a.length<6)continue;route(n,a,w)}
  {const l=D.lanes[10];let i=1;while(l[i+1]<843)i+=2;D.lanes[10]=[l[0],...l.slice(i)]} // this part of the track is a stream
  D.lanes.forEach((s,i)=>route('L'+i,s.slice(1),s[0]>=3.6&&Math.hypot(s[1]+60,s[2]-180)<620?Math.max(s[0],4.4):s[0]));
  for(const n in routes)ribbon(RP,routes[n].p,routes[n].w+(n[0]==='P'?4.6:n[0]==='T'?2.6:1.3),.05,2,1.6); // verge
  for(const n in routes)if(n[0]==='L')ribbon(RP,routes[n].p,routes[n].w,.075,0,1.4);
  for(const n in routes)if(n[0]!=='L')ribbon(RP,routes[n].p,routes[n].w+.3,.1,1,2);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(RP.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(RP.n,3));g.setAttribute('aR',new THREE.Float32BufferAttribute(RP.r,4));g.setIndex(RP.i);
  const m=new THREE.Mesh(g,roadMat);m.receiveShadow=true;m.frustumCulled=false;m.renderOrder=.5;scene.add(m);
  const LM_=D.lm,inV=(x,z)=>Math.hypot(x+250,z-150)<300||Math.hypot(x-150,z-120)<260||Math.hypot(x-30,z-480)<200;
  const put=(r,step,off,main)=>{let pr=null;for(let s=step*.4;s<r.L;s+=step){const[x,z,tx,tz]=along(r,s);const px=x-tz*off,pz=z+tx*off,v=inV(x,z);if(!v&&Math.hypot(x+2650,z-1000)>420&&!main){pr=null;continue}const l={x:px,z:pz,dx:tz,dz:-tx,h:6.4,warm:rnd()<.25,pr,on:v||Math.hypot(x+2650,z-1000)<420};pr=l;lamps.push(l);chunkOf(px,pz).poles.push(l)}};
  for(const[q,w,e]of[[-1,-14.5,1],[15,-6,-1],[-15,25,1],[16.300,3,-1]]){const x=LM_.chowk[0]+q,z=LM_.chowk[1]+w,l={x,z,dx:e,dz:0,h:6.4,warm:q>3,pr:null,on:true};lamps.push(l);chunkOf(x,z).poles.push(l)}
  for(const n in D.main)if(routes[n])put(routes[n],38,routes[n].w/2+.9,1);
  for(const n in routes)if(n[0]==='L'&&routes[n].L>26)put(routes[n],33,routes[n].w/2+.35,0);
}
say('Raising the houses',38);await breathe();
for(let i=0;i<Bd.length;i+=8)addB(Bd[i]/10,Bd[i+1]/10,Bd[i+2]/1e4,Bd[i+3]/100,Bd[i+4]/100,Bd[i+5]>>4,Bd[i+5]&15,(Bd[i+5]>>4)===5?rgb('#e6d3a0'):null,Bd[i+6]/100,Bd[i+7]);
const LM=D.lm;
{ // light map (street lamps, shop fronts) and contact shade
  const S=2048,mk=()=>{const c=document.createElement('canvas');c.width=S;c.height=S;return c},c=mk(),x=c.getContext('2d'),sx=S/LW[2],sz=S/LW[3],x0=LW[0],y0=LW[1];x.fillStyle='#000';x.fillRect(0,0,S,S);x.globalCompositeOperation='lighter';
  const sp=col=>{const q=document.createElement('canvas');q.width=q.height=64;const y=q.getContext('2d'),g=y.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,`rgba(${col},.9)`);g.addColorStop(.25,`rgba(${col},.45)`);g.addColorStop(.6,`rgba(${col},.1)`);g.addColorStop(1,`rgba(${col},0)`);y.fillStyle=g;y.fillRect(0,0,64,64);return q};
  const W=sp('225,232,255'),A=sp('255,172,92'),F=sp('255,205,140');const dr=(i,X,Z,r,a=1)=>{x.globalAlpha=a;x.drawImage(i,(X-x0-r)*sx,(Z-y0-r)*sz,2*r*sx,2*r*sz)};
  for(const l of lamps)if(l.on)dr(l.warm?A:W,l.x+l.dx*1.1,l.z+l.dz*1.1,19,.85);
  for(const b of blds)if(b.typ<2&&b.r<.55)dr(F,b.x+Math.sin(b.a)*(b.d/2+1.2),b.z-Math.cos(b.a)*(b.d/2+1.2),6,.5);
  for(const b of blds)if(b.typ===2)dr(F,b.x+Math.sin(b.a)*(b.d/2+2),b.z-Math.cos(b.a)*(b.d/2+2),b.w*.5+6,.62);
  for(const[x,z]of[[-124,212],[-274,180],[53,80],[-29,73],[-215,326],[-271,168],[95,122],[-292,83]])dr(A,x,z,13,.6);dr(A,11,112.6,10,.22);for(const x of[-230,-222])dr(F,x,156,12,.5);for(const[x,z,r]of[[12.4,123.6,8],[-2,130.5,8],[-1.500,135.5,8]])dr(F,x,z,r,.8);dr(W,LM.junction[0],LM.junction[1],30,.8);
  const tx=q=>{const t=new THREE.CanvasTexture(q);t.flipY=false;t.anisotropy=4;return t};U.uLamp.value=tx(c);
  const a=mk(),y=a.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,S,S);y.fillStyle='rgba(0,0,0,.5)';
  for(const g of[1.1,.15])for(const b of blds){y.setTransform(sx*Math.cos(b.a),sz*Math.sin(b.a),-sx*Math.sin(b.a),sz*Math.cos(b.a),(b.x-x0)*sx,(b.z-y0)*sz);y.fillRect(-b.w/2-g,-b.d/2-g,b.w+2*g,b.d+2*g)}
  y.setTransform(1,0,0,1,0,0);const h=document.createElement('canvas');h.width=h.height=S/2;h.getContext('2d').drawImage(a,0,0,S/2,S/2);y.drawImage(h,0,0,S,S);U.uAO.value=tx(a);
}
const town=new THREE.Group();scene.add(town);
{let i=0;for(const c of chunks.values()){if(c.b.length){const g=new G();c.b.forEach(b=>baseB(g,b));c.m=new THREE.Mesh(g.geo(),bmat);c.m.castShadow=c.m.receiveShadow=true;town.add(c.m)}if(++i%12===0){say('Raising the houses',38+i/chunks.size*32);await breathe()}}}

// ---------------------------------------------------------------- village square, bridge, bus stop
say('Building the village square',74);await breathe();
const STONE=rgb('#e9e2d2'),STONE2=rgb('#f3ede0'),GOLD=rgb('#e0a83a'),CREAM=rgb('#efe2bf'),SAF=rgb('#d9622b');
const LMK=new G(),part=p=>[0,0,0,p];const flag=[],boards=[],HARD=[];
function mkTemple(g,X_,Y_,Z_,A_,s,STONE,SAF){const STONE2=mul(STONE,1.05),P=part(97),bz=5;g.at(X_,Y_,Z_,A_,s);
  g.box(0,-1.6,0,14,2.4,22,STONE,P);g.box(0,.8,0,13.2,.35,21,SAF);for(let i=0;i<5;i++)g.box(0,-1.4,-11.2-i*.6,5,2-i*.42,.7,STONE2);
  g.box(0,1.1,bz,8.4,5,8.4,STONE,P);for(let i=0;i<3;i++)g.box(0,2+i*1.5,bz,8.9,.28,8.9,i===1?SAF:STONE2,P);g.box(0,1.1,bz-4.25,2.2,3.4,.2,rgb('#5a3a22'));g.box(0,1.4,bz-4.4,1.3,2.4,.1,rgb('#ffbf70'),part(98));
  const sq=(an,t)=>{const q=1/Math.max(Math.abs(Math.cos(an)),Math.abs(Math.sin(an)));return lerp(Math.min(q,1.16)*(1+.045*Math.cos(an*12)),1,t*.55)},pr=[];
  for(let i=0;i<=40;i++){const t=i/40;pr.push([4.35*(1-Math.pow(t,1.75)*.8)*(1+.022*Math.sin(i*1.57)),6.1+t*11])}g.lathe(pr,56,(t,an)=>mul(STONE2,.88+.14*Math.cos(an*12)),0,bz,sq,P);
  for(let r=0;r<4;r++){const an=r*Math.PI/2,q=[];for(let i=0;i<=12;i++){const t=i/12;q.push([1.35*(1-Math.pow(t,1.8)*.82),6.1+t*5.2])}g.lathe(q,14,STONE,Math.sin(an)*3.9,bz+Math.cos(an)*3.9,0,P);g.lathe([[.5,11.3],[.6,11.5],[.2,12],[0,12.4]],8,GOLD,Math.sin(an)*3.9,bz+Math.cos(an)*3.9)}
  g.lathe([[.8,17.1],[1.5,17.3],[1.62,17.65],[1.4,18],[.7,18.1]],30,SAF,0,bz,an=>1+.07*Math.cos(an*18));g.lathe([[.5,18.1],[.66,18.5],[.5,18.9],[.2,19.1],[.05,20],[0,20.1]],12,GOLD,0,bz);
  for(let i=0;i<4;i++)for(const q of[-1,1])g.lathe([[.42,1.1],[.42,1.5],[.28,1.6],[.3,3],[.26,4.2],[.45,4.5],[.5,4.8]],10,STONE2,q*5,-8.6+i*3.1);
  g.box(0,4.8,-4.1,12,.6,11.6,STONE);g.box(0,5.4,-4.1,11.2,.3,10.8,SAF);const dm=[];for(let i=0;i<=12;i++){const t=i/12*Math.PI/2;dm.push([4.3*Math.cos(t)+.05,5.7+3.6*Math.sin(t)])}g.lathe(dm,32,STONE2,0,-4.1,an=>1+.02*Math.cos(an*16),P);g.lathe([[.4,9.3],[.5,9.6],[.05,10.6],[0,10.7]],10,GOLD,0,-4.1);
  g.box(0,20,bz,.1,4,.1,BLACK);}
const GT=new G(),GB=new G();
HARD.push([-9999,-9999,0,1,1]);
function mkBus(g,C1,C2){g.box(0,-.5,0,6.4,.65,2.8,CONC2);g.box(0,.15,1.25,6.2,2.7,.16,C1);for(const s of[-1,1])g.box(s*3.05,.15,.1,.14,2.7,2.4,C1);for(const s of[-1,0,1])g.box(s*2.95,.15,-1.2,.16,2.7,.16,C2);g.box(0,2.85,0,6.9,.16,3.5,rgb('#cfc8b8'),0,'B');g.box(0,.55,.95,5.4,.1,.45,CONC);g.box(0,.15,.95,.3,.4,.4,CONC);g.box(0,2.76,.2,1.1,.06,.12,rgb('#ffffff'),part(98));
  g.box(0,3.02,-1.6,5.7,.76,.08,BLACK);}
{ // bus stop and name board at the junction
  const x=-9,z=122,g=LMK,y=hgt(x,z)+.1,a=-.08+Math.PI/2;HARD.push([x,z,a,6.4,2.8]);GB.at(x,y,z,a);mkBus(GB,rgb('#e3d49a'),rgb('#2a5f86'));boards.push(['ફીફાદ બસ સ્ટેન્ડ','#1f4f7a','#fff',x,y+3.4,z,a,0,-1.72,5.6,.72]);
  const X=7.5,Zz=-58,Y=hgt(X+6,Zz);g.at(X+6,Y,Zz,Math.PI);for(const s of[-1,1])g.box(s*1.15,-.3,0,.09,2.9,.09,rgb('#8a8f92'));g.box(0,1.5,.03,2.7,1.15,.05,rgb('#17563a'));boards.push(['ફીફાદ|FIFAD','#17563a','#fff',X+6,Y+2.08,Zz,Math.PI,0,-.03,2.7,1.15]);
}
{ // school name over the real classroom block, playground posts
  const b=blds.filter(b=>b.typ===5).sort((p,q)=>q.w-p.w)[0];if(b){const g=LMK;g.at(b.x,b.y,b.z,b.a);g.box(0,FH+.95,-b.d/2+.1,9.4,1.2,.2,CREAM);boards.push(['કે.બી.એચ. ગાર્ડી હાઈસ્કૂલ','#f3ead2','#7a1f16',b.x,b.y+FH+1.55,b.z,b.a,0,-b.d/2-.03,9,1]);
    const n=Math.round(b.w/3.2);for(let i=0;i<=n;i++)g.box(-b.w/2+.15+i*(b.w-.3)/n,-.3,-b.d/2-1.9,.24,3.1,.24,CREAM);g.box(0,2.75,-b.d/2-1,b.w,.16,2.2,CONC2,0,'B');g.box(0,-.6,-b.d/2-1,b.w,.62,2.2,CONC2);g.bar([4,0,-b.d/2-9],[4,7,-b.d/2-9],.05,rgb('#d8d8d4'));}
}
{ // SH21 bridge over the Shetrunji
  const g=LMK,L=BR.L,n=9,an=Math.atan2(BR.dz,BR.dx),dy=BR.hb-BR.ha;
  for(let i=0;i<n;i++){const t=(i+.5)/n,h=lerp(BR.ha,BR.hb,t)+.5;g.at(BR.a[0]+BR.dx*L*t,h,BR.a[1]+BR.dz*L*t,an);g.box(0,-.95,0,L/n+.02,.98,9.6,CONC2,0,'B');for(const s of[-1,1]){g.box(0,.0,s*4.72,L/n+.02,.28,.3,CONC);for(let k=0;k<5;k++)g.box(-L/n/2+(k+.5)*L/n/5,.28,s*4.72,.16,.72,.16,WHITE);g.box(0,.98,s*4.72,L/n+.02,.14,.22,WHITE)}
    if(i){g.at(BR.a[0]+BR.dx*L*i/n,h,BR.a[1]+BR.dz*L*i/n,an);g.box(0,-1.5,0,1.5,.6,8.8,CONC);for(const s of[-1,1])g.lathe([[1,-10],[.72,-8],[.72,-1.4]],14,CONC,0,s*2.7)}}
  for(const[p,s]of[[BR.a,-1],[BR.b,1]]){const h=(s<0?BR.ha:BR.hb)+.5;g.at(p[0],h,p[1],an);g.box(s*.6,-7,0,2,7,10.4,CONC)}
}
{ // SH21 stones: a green-topped kilometre stone every 500 m, painted guard stones at the bridge
  const g=LMK,r=routes.P0,GN=rgb('#2c7a45');for(let s=180;s<r.L;s+=500){const[x,z,tx,tz]=along(r,s),X=x-tz*(r.w/2+1.7),Z=z+tx*(r.w/2+1.7);g.at(X,hgt(X,Z),Z,Math.atan2(tz,tx)+Math.PI/2);g.box(0,-.3,0,.5,.85,.22,WHITE,part(92));g.lathe([[.26,.55],[.24,.68],[.16,.78],[0,.82]],10,GN);g.box(0,.55,0,.52,.1,.24,GN)}
  for(const[p,s]of[[BR.a,-1],[BR.b,1]])for(let i=1;i<9;i++)for(const k of[-1,1]){const X=p[0]+s*BR.dx*i*3.2-BR.dz*k*5.1,Z=p[1]+s*BR.dz*i*3.2+BR.dx*k*5.1;g.at(X,rh(X,Z)-.1,Z,0);g.box(0,-.3,0,.22,.65,.22,WHITE,part(92));g.box(0,.35,0,.225,.28,.225,BLACK)}
}
for(const n in routes){const r=routes[n];for(let s=0;s<r.L;s+=1){const[x,z,tx,tz]=along(r,s);if(rvD(x,z)>1||rvK(rvI)<.3)continue;const g=LMK,y=hgt0(x,z)+.06,W=r.w+2,A=Math.atan2(tz,tx);g.at(x,y,z,A);g.box(0,-.42,0,8.4,.42,W,CONC2,part(92),'B'); // small road bridge
   for(const k of[-1,1]){g.box(0,0,k*(W/2-.17),9.4,.62,.34,WHITE,part(92));g.box(0,.62,k*(W/2-.17),9.6,.1,.44,CONC2);g.box(k*4.3,-2.6,0,1,2.6,W,STN,part(90));for(let i=-2;i<=2;i+=2)g.box(i*1.9,.12,k*(W/2-.17),.7,.36,.36,rgb('#2a2a2c'))}g.box(0,-2.6,0,.7,2.3,W,STN,part(90));s+=30}}
for(const n in routes){const r=routes[n];for(let s=0;s<r.L;s+=.4){const[x,z,tx,tz]=along(r,s);if(nlD(x,z)>.45||NV[nvI][3]<.4||rvD(x,z)<7)continue;const g=LMK,y=hgt0(x,z)+.06,W=r.w+(n[0]==='L'?1.4:n[0]==='P'?4.9:2.9),a=NV[Math.max(0,nvI-2)],b=NV[Math.min(NV.length-1,nvI+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,dz=uz*tx-ux*tz,sk=clamp((ux*tx+uz*tz)/(Math.sign(dz||1)*Math.max(.3,Math.abs(dz))),-1.6,1.6),X=clamp(4.6*Math.hypot(1,sk),4.6,8.6);g.at(x,y,z,Math.atan2(tz,tx)); // pipe culvert, skewed to the stream
   const m=Math.ceil(W/.8);for(let i=0;i<m;i++){const o=((i+.5)/m-.5)*W;g.box(o*sk,-.34,o,X,.34,W/m+.01,CONC2,part(92))}for(const k of[-1,1]){const o=k*(W/2-.14);g.box(o*sk,0,o,X+.5,.46,.28,n[0]==='L'?CONC:WHITE,part(92));for(const e of[-1,1])g.box(o*sk+e*(X/2-.2),-1.5,o,.5,1.3,.5,STN,part(90));if(n[0]!=='L')for(const e of[-1,1])g.box(o*sk+e*X*.36,.1,o,.5,.26,.3,rgb('#2a2a2c'))}s+=14}}
{ // farm wells with pump houses, and hay ricks beside the farm houses
  _s=77;let n=0;for(const b of blds){if(Math.hypot(b.x+60,b.z-200)<560||Math.hypot(b.x+2650,b.z-1050)<560||n>46)continue;n++;const a=rr(0,6.28),x=b.x+Math.cos(a)*(b.w/2+7),z=b.z+Math.sin(a)*(b.w/2+7),k=rnd();if(rvD(x,z)<9||nlD(x,z)<6)continue;
    (chunkOf(x,z).extra??=[]).push(q=>{q.at(x,hgt(x,z),z,a);if(k<.5){q.lathe([[2.1,-.5],[2.1,.85],[1.75,.85],[1.75,-.4]],20,rgb('#9d8f7b'));q.lathe([[1.75,-.2],[0,-.21]],20,rgb('#0e1412'))}else{stack(q,0,0,1.9,3.1);stack(q,4.2,.8,1.5,2.5)}})}
}
const defT=[],defB=[];for(const[g,L]of[[LMK,0],[GB,defB]]){const m=new THREE.Mesh(g.geo(),bmat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);if(L)L.push(m)}
function boardMesh(t,b,f,w,h){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const q=c.getContext('2d');q.fillStyle=b;q.fillRect(0,0,c.width,c.height);q.fillStyle=f;q.textAlign='center';q.textBaseline='middle';const L=t.split('|');L.forEach((s,i)=>{q.font=`600 ${c.height/L.length*.66}px "Hind Vadodara",sans-serif`;q.fillText(s,512,c.height*(i+.56)/L.length,960)});
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),patch(new THREE.MeshStandardMaterial({map:tx,side:THREE.DoubleSide}),{key:'sign',rough:.6,fm:'emi_=diffuseColor.rgb*uN*uShop*.55;'}))}
boards.forEach(([t,b,f,x,y,z,a,lx,lz,w,h],i)=>{const m=boardMesh(t,b,f,w,h),ca=Math.cos(a),sa=Math.sin(a);m.position.set(x+lx*ca-lz*sa,y,z+lx*sa+lz*ca);m.rotation.y=-a+Math.PI;scene.add(m);if(!i)defB.push(m)});
const flagMesh=(x,y,z)=>{const g=new THREE.PlaneGeometry(1.9,1,10,1);g.translate(.95,0,0);const m=new THREE.Mesh(g,patch(new THREE.MeshStandardMaterial({color:'#e2571c',side:THREE.DoubleSide}),{key:'flag',vm:'transformed.z+=sin(uT*5.+position.x*2.6)*.16*position.x;transformed.y*=1.-position.x*.45;'}));m.position.set(x,y,z);return m};
for(const f of flag){const m=flagMesh(...f);scene.add(m);defT.push(m)}

// ---------------------------------------------------------------- water, sky, stars, moon
const waterMat=new THREE.ShaderMaterial({uniforms:{...U,uL:{value:WL}},transparent:true,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:0,
 vertexShader:'varying vec3 vW;attribute float edge;varying float vE;void main(){vE=edge;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:'varying vec3 vW;'+COMMON+`uniform float uL;varying float vE;
float wv(vec2 p){return vn(p*.09+uT*vec2(.16,.1))*1.6+vn(p*.31-uT*vec2(.2,.34))*.7+vn(p*1.1+uT*vec2(.7,-.5))*.22;}
void main(){vec3 v=vW-cameraPosition;float d=length(v);v/=d;float e=.35+d*.0025;float a=wv(vW.xz),k=(.05+.05*vn(vW.xz*.006+uT*.02))/(1.+d*.0009);
 vec3 n=normalize(vec3(-(wv(vW.xz+vec2(e,0))-a)/e*k*3.,1.,-(wv(vW.xz+vec2(0,e))-a)/e*k*3.));
 float dp=uL-gH(vW);vec2 m=muv(vW);if(m.x<0.||m.x>1.||m.y<0.||m.y>1.)dp=.6;
 if(vE>.001)dp=.62*(1.-pow(vE-1.,2.)*1.05);vec3 r=reflect(v,n);r.y=abs(r.y);float f=.03+.97*pow(1.-max(dot(-v,n),0.),5.);
 vec3 lit=(uKeyC*max(uKey.y,0.)*.35+uHor*.9);vec3 deep=mix(vec3(.2,.17,.1),vec3(.035,.085,.085),smoothstep(0.,1.8,dp))*lit;
 vec3 c=mix(deep,sky(r),f);float g=max(dot(r,uKey),0.);c+=uKeyC*(pow(g,900.)*9.+pow(g,90.)*.16);
 gl_FragColor=vec4(air(c,vW),smoothstep(0.,.35,dp)*.96);}`});
{const g=new THREE.PlaneGeometry(MW+2400,MH,1,1).rotateX(-Math.PI/2),m=new THREE.Mesh(g,waterMat);m.position.set(x0+MW/2,WL,y0+MH/2);m.renderOrder=2;scene.add(m);

 {const L=RV.map((p,i)=>{let a=0,n=0;for(let k=-14;k<=14;k+=2){const q=RV[clamp(i+k,0,RV.length-1)];a+=hgt0(...q);n++}return a/n-1.3*rvK(i)-.25}),P=[],E=[],I=[];RV.forEach((p,i)=>{const a=RV[Math.max(0,i-1)],b=RV[Math.min(RV.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx_=-(b[1]-a[1])/l,nz_=(b[0]-a[0])/l;for(const e of[-1,0,1]){P.push(p[0]+nx_*e*3.4,L[i],p[1]+nz_*e*3.4);E.push(e+1.002)}if(i){const q=i*3;for(const e of[0,1])I.push(q-3+e,q-2+e,q+e,q-2+e,q+1+e,q+e)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('edge',new THREE.Float32BufferAttribute(E,1));g.setIndex(I);const m=waterMat.clone();m.uniforms={...U,uL:{value:0}};m.side=THREE.DoubleSide;const w=new THREE.Mesh(g,m);w.renderOrder=2;w.frustumCulled=false;scene.add(w)}
 {const P=[],E=[],I=[];let last=-1,q=0;NV.forEach((p,i)=>{if(p[4]!==last){last=p[4];q=0}if(rvD(p[0],p[1])<1.5||p[4]===2&&q<1&&nlD(p[0],p[1])<0)return;const a=NV[i-1]?.[4]===p[4]?NV[i-1]:p,b=NV[i+1]?.[4]===p[4]?NV[i+1]:p,l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx_=-(b[1]-a[1])/l,nz_=(b[0]-a[0])/l;let h=0,n=0;for(let k=-8;k<=8;k+=2){const c=NV[i+k];if(c?.[4]===p[4]){h+=hgt0(c[0],c[1]);n++}}const y=Math.min(h/n,hgt0(p[0],p[1])+.12)-p[2]+.36-.6*(1-p[3])-p[4]*.004;
   for(const e of[-1,0,1]){P.push(p[0]+nx_*e*1.75,y,p[1]+nz_*e*1.75);E.push(e+1.002)}if(q++){const v=P.length/3-3;for(const e of[0,1])I.push(v-3+e,v-2+e,v+e,v-2+e,v+1+e,v+e)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('edge',new THREE.Float32BufferAttribute(E,1));g.setIndex(I);const m=waterMat.clone();m.uniforms={...U,uL:{value:0}};m.side=THREE.DoubleSide;const w=new THREE.Mesh(g,m);w.renderOrder=2;w.frustumCulled=false;scene.add(w)}
 for(const[l,...a]of[]){const s=new THREE.Shape(pairs(a).map(p=>new THREE.Vector2(p[0],-p[1]))),q=waterMat.clone();q.uniforms={...U,uL:{value:l}};const w=new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI/2),q);w.position.y=l;w.renderOrder=2;scene.add(w)}}
const heaven=new THREE.Group();scene.add(heaven);
const domeU={...U,uCloud:{value:.4}};
{const m=new THREE.Mesh(new THREE.SphereGeometry(9000,48,32),new THREE.ShaderMaterial({uniforms:domeU,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 vD;uniform float uCloud;'+COMMON+`void main(){vec3 d=normalize(vD);vec3 c=sky(d);float s=dot(d,uSun);c+=uSunC*smoothstep(.99992,.99997,s)*14.*smoothstep(-.012,.004,d.y);
 if(d.y>.015){vec2 p=d.xz/(d.y+.12)*1.5+uT*.0035;float n=fbm(p*vec2(1.,1.7)+fbm(p*2.2)*.7),q=fbm(p*5.3+3.);float k=smoothstep(1.-uCloud*.75,1.35-uCloud*.6,n+q*.32)*smoothstep(.015,.2,d.y);
  vec3 lt=uHor*.95+uSunC*.09*(.4+pow(max(s,0.),6.)*2.)+uGlow*uGA*.35*pow(max(s,0.),2.);lt=mix(lt,vec3(.025,.028,.036),uN*smoothstep(0.,1.,uN)*.9);c=mix(c,lt,k*.62);}
 float mb=dot(d,uMilk);float mw=exp(-mb*mb*26.)*(.35+.65*smoothstep(-.6,1.,dot(d,uCore)));mw*=.45+1.1*fbm(d.xz*5.+d.y*4.);mw*=1.-.75*smoothstep(.5,.72,fbm(d.xz*7.3+3.))*exp(-mb*mb*160.);c+=vec3(.05,.052,.066)*mw*smoothstep(.55,1.,uN)*smoothstep(.02,.35,d.y);c+=uN*vec3(.03,.021,.013)*exp(-max(d.y,0.)*9.)*.4;gl_FragColor=vec4(c,1.);}`}));m.renderOrder=-10;m.frustumCulled=false;heaven.add(m)}
const stars=new THREE.Group();heaven.add(stars);
{const n=5200,p=[],s=[];for(let i=0;i<n;i++){const z=rr(-1,1),a=rr(0,6.283),r=Math.sqrt(1-z*z)*8600;p.push(r*Math.cos(a),z*8600,r*Math.sin(a));s.push(Math.pow(rnd(),5)*2.6+.7)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('s',new THREE.Float32BufferAttribute(s,1));
 const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{...U,pr:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute float s;uniform float pr;varying float v;void main(){v=s;vec4 w=modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*w;gl_PointSize=max(1.4,s)*pr;v*=smoothstep(.02,.22,normalize(w.xyz-cameraPosition).y);}',fragmentShader:'varying float v;uniform float uN;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.85,.9,1.)*v*.42*smoothstep(.5,.1,d)*smoothstep(.6,1.,uN),1.);}'}));m.frustumCulled=false;m.renderOrder=-9;stars.add(m);stars.pts=m}
const moonU={s:{value:new THREE.Vector3()},k:{value:1}},moon=new THREE.Mesh(new THREE.PlaneGeometry(230,230),new THREE.ShaderMaterial({uniforms:moonU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform vec3 s;uniform float k;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 q=u*2.6;float r=length(q);float m=0.;if(r<1.){vec3 N=vec3(q,sqrt(1.-r*r));m=smoothstep(-.02,.25,dot(N,s))*(.62+.5*n(q*2.6+4.))*smoothstep(1.,.96,r)*1.5;}gl_FragColor=vec4(vec3(1.,.95,.86)*(m+.05*exp(-r*2.))*k,1.);}`}));moon.renderOrder=-8;heaven.add(moon);

// ---------------------------------------------------------------- trees
say('Growing the trees',82);await breathe();
const PARK=[];
function leafTex(palm){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  if(palm){x.translate(128,0);for(let i=0;i<46;i++){const y=6+i*5.3,l=Math.sin(Math.min(1,(i+6)/46*1.1)*Math.PI*.93)*112+10;for(const s of[-1,1]){x.strokeStyle=`hsl(${rr(78,100)},${rr(34,48)}%,${rr(20,36)}%)`;x.lineWidth=rr(3,5);x.beginPath();x.moveTo(0,y);x.quadraticCurveTo(s*l*.5,y+4,s*l,y+rr(22,40));x.stroke()}}x.strokeStyle='#8a8a4a';x.lineWidth=5;x.beginPath();x.moveTo(0,0);x.lineTo(0,250);x.stroke()}
  else for(let i=0;i<1050;i++){const a=rr(0,6.283),r=Math.pow(rnd(),.6)*(98+22*Math.sin(a*5)+10*Math.sin(a*9)),X=128+Math.cos(a)*r,Y=128+Math.sin(a)*r;x.save();x.translate(X,Y);x.rotate(rr(0,6.3));const l=lerp(22,46,(1-Y/256))*rr(.55,1.1);x.fillStyle=`hsl(${rr(74,104)},${rr(28,50)}%,${l*1.02}%)`;x.beginPath();x.ellipse(0,0,rr(5,10),rr(2.2,4),0,0,7);x.fill();x.restore()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function crown(n,shape,card,seed){ // leaf cards around an ellipsoid, normals point outwards
  _s=seed;const p=[],u=[],nn=[],ix=[];
  for(let i=0;i<n;i++){const[c,ry]=shape(i/n),L=new THREE.Vector3(c[0],c[1]*1.15,c[2]).normalize(),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(rr(-.75,.75),rr(0,6.28),rr(0,6.28))),k=p.length/3;
    for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const v=new THREE.Vector3(a*card*ry,b*card*ry,0).applyQuaternion(q);p.push(c[0]+v.x,c[1]+c[3]+v.y,c[2]+v.z);u.push((a+1)/2,(b+1)/2);const m=L.clone().addScaledVector(v,.22).normalize();nn.push(m.x,m.y*.8+.25,m.z)}ix.push(k,k+1,k+2,k,k+2,k+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return g}
const blob=(R,H,y)=>t=>{const a=t*137.508*n_*RAD,yy=1-2*((t*n_+.5)/n_),r=Math.sqrt(1-yy*yy),k=rr(.55,.92);return[[Math.cos(a)*r*R*k,yy*H*k,Math.sin(a)*r*R*k,y],rr(.8,1.2)]};let n_=1;
const mkC=(n,R,H,y,card,s)=>{n_=n;return crown(n,blob(R,H,y),card,s)};
function palmG(n){const p=[],u=[],nn=[],ix=[];for(let i=0;i<n;i++){const a=i/n*6.283+(i%2)*.2,dr=i%3*.35,c=Math.cos(a),s=Math.sin(a),k=p.length/3;for(let j=0;j<=4;j++){const t=j/4,r=t*3.7,y=8.9+Math.sin(t*2.2)*(1.3-dr)-t*t*(1.6+dr*2);for(const e of[-1,1]){p.push(c*r-s*e*.95,y-Math.abs(e)*.12,s*r+c*e*.95);u.push((e+1)/2,1-t);nn.push(c*.3,.95,s*.3)}if(j)ix.push(k+j*2-2,k+j*2,k+j*2-1,k+j*2-1,k+j*2,k+j*2+1)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return g}
const leafM=palm=>patch(new THREE.MeshStandardMaterial({map:palm===1?leafTex(1):plant(palm===2?1:0),alphaTest:palm===1?.36:.26,alphaToCoverage:true,side:THREE.DoubleSide}),{key:'leaf'+palm,leaf:1,rough:.72,ao:.5,vm:'transformed+=vec3(sin(uT*1.3+position.y+instanceMatrix[3].x),0.,cos(uT*1.1+position.x+instanceMatrix[3].z))*.045*position.y*.3;',
  fm:'diffuseColor.rgb*=1.12;diffuseColor.rgb*=.78+.45*vn(vW.xz*.045)+.16*(vn(vW.xz*.7+vW.y)-.5);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.3,1.02,.6),  .45*(1.-uGreen)*vn(vW.xz*.02+5.));{vec3 vd=normalize(vW-cameraPosition);emi_+=diffuseColor.rgb*vec3(1.1,1.15,.5)*uKeyC*(.1+.5*pow(max(dot(vd,uKey),0.),3.))*(1.-uN*.6);}'});
const lm0=leafM(0),lm1=leafM(1),lm2=leafM(2),barkG=g=>{g.at(0,-.4,0,0);return g};
const LOBE=[[0,6.6,0,1.5],[1.7,5.6,.5,1.45],[-1.5,5.7,.9,1.4],[.4,5.5,-1.8,1.4],[-.9,5,-1.2,1.3],[.5,4.9,1.8,1.35],[-2.2,4.7,-.2,1.05],[2.2,4.6,-1,1.05]];
const lobes=(per,card,s)=>{let k=0;const n=LOBE.length*per;return crown(n,()=>{const L=LOBE[k++%LOBE.length],a=rr(0,6.283),y=rr(-.75,1),r=Math.sqrt(1-y*y),q=L[3]*rr(.45,1);return[[L[0]+Math.cos(a)*r*q,(L[1]-5.1)+y*q*.8,L[2]+Math.sin(a)*r*q,5.1],rr(.8,1.2)]},card,s)};
const trunk=(()=>{const g=barkG(new G()),B=rgb('#7d6a57'),A=[0,0,0,94];g.lathe([[.42,-.3],[.3,.35],[.22,1.2],[.19,2.5],[.13,4.2],[.05,6]],10,B,0,0,a=>1+.12*Math.sin(a*3)+.07*Math.sin(a*5),A);for(const[x,y,z]of LOBE.slice(1)){const h=2+(y-4.5)*.7,m=[x*.45,(h+y)/2+.1,z*.45];g.bar([0,h,0],m,.085,B,A);g.bar(m,[x*.92,y+.1,z*.92],.05,B,A)}return g.geo()})();
const strunk=(()=>{const g=barkG(new G()),B=rgb('#7a6a55'),A=[0,0,0,94];for(let i=0;i<5;i++){const a=i*1.3+.3,c=Math.cos(a),s=Math.sin(a);g.bar([c*.1,-.3,s*.1],[c*.4,1.2,s*.4],.07,B,A);g.bar([c*.4,1.2,s*.4],[c*1.25,2.5+i%2*.3,s*1.25],.04,B,A)}return g.geo()})();
const ptrunk=(()=>{const g=barkG(new G());g.lathe([[.3,0],[.2,1],[.17,5],[.15,9.3]],8,rgb('#7a6a58'));return g.geo()})();
const TR=[{far:lobes(2,1.55,5),near:lobes(small?8:12,.98,6),m:lm0,t:trunk},{far:palmG(8),near:palmG(15),m:lm1,t:ptrunk},{far:mkC(8,2,1.05,2.5,1.5,9),near:mkC(34,2.1,1.1,2.5,.95,10),m:lm2,t:strunk}];
const trees=[[],[],[]];{const o=new THREE.Object3D();_s=99;for(let i=0;i<Td.length;i+=4){const x=Td[i]/10,z=Td[i+1]/10;if(rvD(x,z)<4.6||nlD(x,z)<2.7)continue;const t=Td[i+2],s=Td[i+3]/100*(t===1?.98:i/4<D.tn?1.12:1.2);if(Math.abs(x-37)<13&&Math.abs(z-568)<26)continue;o.position.set(x,hgt(x,z),z);o.rotation.y=rr(0,6.28);o.scale.set(s*rr(.88,1.15),s*rr(.88,1.12),s*rr(.88,1.15));o.updateMatrix();trees[t].push({x,z,m:o.matrix.toArray()})}
 for(let i=6;i<RV.length-6;i+=1){if(rnd()>.17)continue;const a=RV[i-3],b=RV[i+3],l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=(rnd()<.5?-1:1)*rr(5.4,9.5),x=RV[i][0]-(b[1]-a[1])/l*k,z=RV[i][1]+(b[0]-a[0])/l*k;if(rvD(x,z)<5||nlD(x,z)<2.7||Object.values(routes).some(r=>{for(let s=0;s<r.L;s+=6){const p=along(r,s);if(Math.hypot(p[0]-x,p[1]-z)<r.w/2+4)return true}return false})||blds.some(b=>Math.hypot(b.x-x,b.z-z)<Math.max(b.w,b.d)*.6+2.4))continue;const t=rnd()<.55?2:0,s=rr(.6,1.1);o.position.set(x,hgt(x,z),z);o.rotation.y=rr(0,6.28);o.scale.setScalar(s);o.updateMatrix();trees[t].push({x,z,m:o.matrix.toArray()})}
 for(const[x,z,t,k]of[[90.4,109,0,1.02],[99.6,106.2,0,1.1],[93,102.6,2,.95],[86.6,110.4,0,.9],[97.6,101.6,0,.86]]){o.position.set(x,hgt(x,z),z);o.rotation.y=x*7;o.scale.set(k,k*1.05,k);o.updateMatrix();trees[t].push({x,z,m:o.matrix.toArray()})}
 for(const[x,z]of PARK){o.position.set(x,hgt(x,z),z);o.scale.setScalar(2.15);o.updateMatrix();trees[0].push({x,z,m:o.matrix.toArray()})}}
TR.forEach((T,i)=>{const n=trees[i].length,mk=(g,m,k,s)=>{const q=new THREE.InstancedMesh(g,m,k);q.frustumCulled=false;q.castShadow=s;q.receiveShadow=true;q.count=0;scene.add(q);return q};T.F=mk(T.far,T.m,n,true);T.N=mk(T.near,T.m,Math.min(n,1800),true);T.K=mk(T.t,bmat,Math.min(n,2600),false)});
function lodTrees(p,R){TR.forEach((T,i)=>{let f=0,n=0,k=0;const R2=R*R,K2=R2*6;for(const t of trees[i]){if(placed.some(b=>b.big?Math.abs((t.x-b.x)*Math.cos(b.a)+(t.z-b.z)*Math.sin(b.a))<b.w/2+1.8&&Math.abs((t.z-b.z)*Math.cos(b.a)-(t.x-b.x)*Math.sin(b.a))<b.d/2+1.8:Math.abs(t.x-b.x)+Math.abs(t.z-b.z)<20&&Math.hypot(t.x-b.x,t.z-b.z)<Math.max(b.w,b.d)*.62+1.5))continue;const d=(t.x-p.x)**2+(t.z-p.z)**2;if(d<R2&&n<T.N.instanceMatrix.count)T.N.instanceMatrix.array.set(t.m,16*n++);else T.F.instanceMatrix.array.set(t.m,16*f++);if(d<K2&&k<T.K.instanceMatrix.count)T.K.instanceMatrix.array.set(t.m,16*k++)}
  T.F.count=f;T.N.count=n;T.K.count=k;T.F.instanceMatrix.needsUpdate=T.N.instanceMatrix.needsUpdate=T.K.instanceMatrix.needsUpdate=true})}

// ---------------------------------------------------------------- standing crops and grass close to the viewer
const crP=new THREE.Vector3(1e9,0,0),blocked=new Set();
for(const k in routes){const r=routes[k];for(let s=0;s<r.L;s+=.7){const[x,z,tx,tz]=along(r,s),q=r.w/2+(k[0]==='L'?.5:1.5);for(let o=-q;o<=q;o+=.7)blocked.add(Math.round((x-tz*o)/1.6)+','+Math.round((z+tx*o)/1.6))}}
const maskD=(()=>{const c=document.createElement('canvas');c.width=mask.image.width;c.height=mask.image.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(mask.image,0,0);return{d:x.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height}})();
const CROP=['wheat','cotton','onion','grass'].map((k,ki)=>{
  let t;_s=500+ki;if(k!=='cotton')t=plant({wheat:7,onion:3,grass:4}[k]);else{  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  {x.strokeStyle='#5a4028';for(let i=0;i<26;i++){x.lineWidth=rr(2,4);const a=rr(-1,1);x.beginPath();x.moveTo(128+a*8,256);x.quadraticCurveTo(128+a*50,170,128+a*105,rr(40,150));x.stroke()}for(let i=0;i<230;i++){const a=rr(0,6.3),r=Math.sqrt(rnd())*108;x.fillStyle=`hsl(${rr(38,95)},${rr(25,42)}%,${rr(19,36)}%)`;x.beginPath();x.ellipse(128+Math.cos(a)*r,122+Math.sin(a)*r*.86,rr(5,11),rr(4,8),rr(0,3),0,7);x.fill()}for(let i=0;i<44;i++){const a=rr(0,6.3),r=Math.sqrt(rnd())*104,X=128+Math.cos(a)*r,Y=118+Math.sin(a)*r*.84;for(let j=0;j<3;j++){x.fillStyle=j?'#f4f1e8':'#dcd7ca';x.beginPath();x.arc(X+rr(-4,4),Y+rr(-4,4),rr(4,7),0,7);x.fill()}}}
t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace}
  const g=new THREE.BufferGeometry(),p=[],u=[],n=[],ix=[],[w,h]={wheat:[1.05,.68],cotton:[1.15,1.05],onion:[.85,.42],grass:[1.15,.62]}[k];
  for(let i=0;i<3;i++){const a=i*Math.PI/3+.2,C=Math.cos(a)*w/2,S=Math.sin(a)*w/2,q=i*4;p.push(-C,0,-S,C,0,S,C,h,S,-C,h,-S);u.push(0,0,1,0,1,1,0,1);for(let j=0;j<4;j++)n.push(0,1,0);ix.push(q,q+1,q+2,q,q+2,q+3)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);
  const m=new THREE.InstancedMesh(g,patch(new THREE.MeshStandardMaterial({map:t,alphaTest:.28,alphaToCoverage:true,side:THREE.DoubleSide}),{key:'crop',leaf:1,ao:.3,vm:'transformed.xz+=vec2(sin(uT*1.7+instanceMatrix[3].x*.6),cos(uT*1.3+instanceMatrix[3].z*.5))*.07*position.y;',fm:'diffuseColor.rgb*=1.2;diffuseColor.rgb*=.55+.55*uv_h_()+.25*(vn(vW.xz*.11)-.5);',fd:'float uv_h_(){return clamp((vW.y-gH(vW))*1.5,0.,1.);}\n'}),small?3500:11000);
  m.frustumCulled=false;m.receiveShadow=true;m.count=0;scene.add(m);return m});
const cmat=new THREE.Matrix4();
function crops(p){ // the same field lattice and hash as the ground shader
  const n=[0,0,0,0],Rr=small?42:84,hi=(i,j,k)=>hh(((i+500)%251+251)%251,((j+500)%251+251)%251,0,k),rabi=U.uRabi.value,mon=U.uGreen.value;
  if(p.y-hgt(p.x,p.z)<48){const pu=.93937*p.x+.3429*p.z,pv=-.3429*p.x+.93937*p.z,st=.75;
    for(let a=Math.floor((pu-Rr)/st);a<(pu+Rr)/st;a++)for(let b=Math.floor((pv-Rr)/st);b<(pv+Rr)/st;b++){
      const r1=hh((a%251+251)%251,(b%251+251)%251,7,1),r2=hh((b%251+251)%251,(a%251+251)%251,3,2),u=a*st,v=b*st,i=Math.floor(u/118),j=Math.floor(v/74),fu=u-i*118,fv=v-j*74,e=Math.min(fu,118-fu,fv,74-fv);let k=-1,s=1;
      if(e<2.1){if(r1<.55)k=mon>.5||r2<.3?2:3;s=.6+r2}
      else{const h=hi(i,j,1),h2=hi(i,j,2),row=h<.5?a:b;if(row%2)continue;if(h2<.32){if(rabi>.3||mon>.5)k=0;s=.55+.6*Math.max(rabi,mon)}else if(h2<.6){if(r1<.8)k=1;s=mon>.6?.8:1}else if(h2<.74){if(rabi>.3)k=2}}
      if(k<0||n[k]>=CROP[k].instanceMatrix.count)continue;
      const U_=u+(r1-.5)*.5,V_=v+(r2-.5)*.5,x=.93937*U_-.3429*V_,z=.3429*U_+.93937*V_,d=Math.hypot(x-p.x,z-p.z);if(d>Rr||d>Rr*.7&&r2>.55)continue;
      const rd=bankD(x,z);if(rd<8.5){if(rd<2.7||r1>.62)continue;k=r2<.62?2:3;s=.8+.7*r2;if(n[k]>=CROP[k].instanceMatrix.count)continue}
      if(blocked.has(Math.round(x/1.6)+','+Math.round(z/1.6))||placed.some(b=>Math.hypot(x-b.x,z-b.z)<Math.max(b.w,b.d)*.62+.6))continue;const q=(clamp(Math.floor((z-y0)/MH*maskD.h),0,maskD.h-1)*maskD.w+clamp(Math.floor((x-x0)/MW*maskD.w),0,maskD.w-1))*4;if(rd>=8.5&&(maskD.d[q]>70||maskD.d[q+1]>60||maskD.d[q+2]>60))continue;
      s*=.8+.4*r2;const c=Math.cos(r1*6)*s,S=Math.sin(r1*6)*s,M=CROP[k].instanceMatrix.array,o=16*n[k]++;M[o]=c;M[o+1]=0;M[o+2]=-S;M[o+3]=0;M[o+4]=0;M[o+5]=s;M[o+6]=0;M[o+7]=0;M[o+8]=S;M[o+9]=0;M[o+10]=c;M[o+11]=0;M[o+12]=x;M[o+13]=hgt(x,z)-.02;M[o+14]=z;M[o+15]=1}}
  CROP.forEach((m,i)=>{m.count=n[i];m.instanceMatrix.needsUpdate=true})}

// ---------------------------------------------------------------- street lamps and wires
const lampPts=(()=>{const p=[],c=[];for(const l of lamps){l.y=hgt(l.x,l.z);if(!l.on)continue;p.push(l.x+l.dx*(l.h>8?1.7:1),l.y+l.h,l.z+l.dz*(l.h>8?1.7:1));l.warm?c.push(1,.62,.3):c.push(.86,.92,1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g})();
const glowMat=k=>new THREE.ShaderMaterial({uniforms:{...U,pr:{value:1},k:{value:k}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,vertexShader:`uniform float pr,k;varying vec3 c;varying float f;uniform float uHz;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=length(v.xyz);gl_Position=projectionMatrix*v;float s=k*900./d;gl_PointSize=clamp(s,3.4,52.)*pr;c=color;f=clamp(s/2.4,.34,1.)*exp(-pow(d*uHz/6500.,1.6));}`,
 fragmentShader:'varying vec3 c;varying float f;uniform float uN;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*uN*f*(exp(-d*d*22.)*3.2+exp(-d*4.)*.34*(1.-smoothstep(.7,1.,d))),1.);}'});
const lampGlow=glowMat(1.15),lampP=new THREE.Points(lampPts,lampGlow);lampP.frustumCulled=false;lampP.renderOrder=3;scene.add(lampP);

// ---------------------------------------------------------------- detail streamed in around the viewer
const wireM=new THREE.LineBasicMaterial({color:'#1b1c1f',transparent:true,opacity:.4});
function buildMid(c){const g=new G();c.b.forEach(b=>midB(g,b));c.mid=new THREE.Mesh(g.geo(),bmat);c.mid.castShadow=c.mid.receiveShadow=true;town.add(c.mid)}
function buildNear(c){
  const g=new G(),S=[],PG=rgb('#a39c90'),W=[];c.b.forEach(b=>nearB(g,S,b));
  for(const f of c.extra||[])f(g);
  for(const l of c.poles){const a=Math.atan2(l.dz,l.dx);g.at(l.x,l.y,l.z,a);const big=l.h>8;if(big)g.lathe([[.11,-.3],[.07,l.h+.1]],6,rgb('#8c9296'));else{g.box(0,-.4,0,.2,l.h+.6,.13,PG,Q(92));const k=(l.x*7+l.z*3|0)&3;if(k){g.box(0,.35,0,.215,.55,.145,WHITE);g.box(0,.9,0,.215,.35,.145,rgb(k===1?'#a83a26':'#2f6d94'))}}g.box(big?.85:.5,l.h+.02,0,big?1.8:1,.06,.06,rgb('#777'));g.box(big?1.75:1,l.h-.05,0,.6,.09,.24,rgb('#cfcfca'));if(!big)g.box(0,l.h-.9,0,.08,.08,1.5,rgb('#666'));
    if(l.pr){const q=l.pr,L=Math.hypot(q.x-l.x,q.z-l.z);if(L<60){const nx_=-(q.z-l.z)/L,nz_=(q.x-l.x)/L;for(const o of[-.6,0,.6]){let pr;for(let k=0;k<=5;k++){const t=k/5,p=[lerp(l.x,q.x,t)+nx_*o,lerp(l.y,q.y,t)+l.h-.8-4*t*(1-t)*.55,lerp(l.z,q.z,t)+nz_*o];if(pr)W.push(...pr,...p);pr=p}}}}}
  const grp=new THREE.Group(),m=new THREE.Mesh(g.geo(),bmat);m.castShadow=m.receiveShadow=true;grp.add(m);
  if(W.length){const w=new THREE.BufferGeometry();w.setAttribute('position',new THREE.Float32BufferAttribute(W,3));grp.add(new THREE.LineSegments(w,wireM))}
  if(S.length){const p=[],u=[],n=[],ix=[];for(const[b,A,B,k]of S){const co=Math.cos(b.a),si=Math.sin(b.a),q=p.length/3,U0=(k%2)/2,V0=1-((k>>1)+1)/8;for(const[X,Y,s,t]of[[A[0],A[1],1,0],[B[0],A[1],0,0],[B[0],B[1],0,1],[A[0],B[1],1,1]]){p.push(b.x+X*co-A[2]*si,b.y+Y,b.z+X*si+A[2]*co);u.push(U0+.004+s*.492,V0+.002+t*.121);n.push(si,0,-co)}ix.push(q,q+2,q+1,q,q+3,q+2)}
    const s=new THREE.BufferGeometry();s.setAttribute('position',new THREE.Float32BufferAttribute(p,3));s.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));s.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));s.setIndex(ix);const q=new THREE.Mesh(s,signMat);q.receiveShadow=true;grp.add(q)}
  c.near=grp;town.add(grp)}
let NEAR=small?280:560,MID=small?700:1700;
function stream(p,h){ // at most one build per call
  let job=null,jd=1e9,ch=false;for(const c of chunks.values()){const d=Math.hypot(c.x-p.x,c.z-p.z,h*.8);
    const wn=d<NEAR,wm=d<MID;if(c.near&&c.near.visible!==wn&&(wn||d>NEAR+90)){c.near.visible=wn;ch=true}if(c.mid)c.mid.visible=wm;
    if(c.near&&d>NEAR+900){c.near.traverse(o=>o.geometry?.dispose());town.remove(c.near);c.near=null}
    if(wn&&!c.near&&d<jd){jd=d;job=()=>buildNear(c)}else if(wm&&!c.mid&&c.b.length&&d+260<jd){jd=d+260;job=()=>buildMid(c)}}
  if(job){job();ch=true}return ch}

// ---------------------------------------------------------------- traffic, train, people, kites
say('Starting the traffic',92);await breathe();_s=4242;
const wheel=(g,x,z,r,w=.18)=>{for(const s of[-1,1]){const k=[];for(let i=0;i<10;i++){const a=i/10*6.283;k.push([x+Math.cos(a)*r,r+Math.sin(a)*r,z+s*w/2])}for(let i=1;i<9;i++)g.quad(k[0],k[i],k[i+1],k[i+1],[0,0,s],BLACK)}for(let i=0;i<10;i++){const a=i/10*6.283,b=(i+1)/10*6.283;g.quad([x+Math.cos(a)*r,r+Math.sin(a)*r,z-w/2],[x+Math.cos(b)*r,r+Math.sin(b)*r,z-w/2],[x+Math.cos(b)*r,r+Math.sin(b)*r,z+w/2],[x+Math.cos(a)*r,r+Math.sin(a)*r,z+w/2],[Math.cos(a),Math.sin(a),0],BLACK)}};
const GLS=rgb('#1c262c'),WH=[250,250,250];
const slab=(g,x0_,x1,y0_,y1,w,tx0,tx1,tw,c)=>{ // tapered body along x
  const A=[[x0_,y0_,-w/2],[x1,y0_,-w/2],[x1,y0_,w/2],[x0_,y0_,w/2]],B=[[tx0,y1,-tw/2],[tx1,y1,-tw/2],[tx1,y1,tw/2],[tx0,y1,tw/2]];g.quad(A[0],A[1],B[1],B[0],[0,.2,-1],c);g.quad(A[3],A[2],B[2],B[3],[0,.2,1],c);g.quad(A[1],A[2],B[2],B[1],[1,.3,0],c);g.quad(A[0],A[3],B[3],B[0],[-1,.3,0],c);g.quad(...B,[0,1,0],c)};
const VEH={
 bike(){const g=new G();wheel(g,.62,0,.3,.09);wheel(g,-.62,0,.3,.09);g.box(.05,.42,0,.9,.3,.24,WH);g.box(-.25,.72,0,.75,.1,.26,BLACK);g.box(.55,.85,0,.08,.3,.62,BLACK);g.box(-.12,.8,0,.32,.62,.42,rgb('#5d6f8c'));g.box(.1,.78,0,.5,.16,.4,rgb('#2c3440'));g.lathe([[.0,1.42],[.13,1.5],[.14,1.62],[.09,1.74],[0,1.77]],8,rgb('#2b1a12'),-.08,0);g.box(.2,1.15,0,.6,.09,.5,rgb('#5d6f8c'));return g},
 auto(){const g=new G(),Y=rgb('#d9a520'),N=rgb('#1f6b3c');wheel(g,1,0,.24,.12);wheel(g,-.85,.55,.24,.14);wheel(g,-.85,-.55,.24,.14);slab(g,-1.3,1.25,.28,.85,1.3,-1.3,1,1.25,N);slab(g,-1.3,.95,1.55,1.78,1.28,-1.15,.6,1.1,Y);for(const s of[-1,1]){g.box(-1.2,.85,s*.6,.1,.75,.06,Y);g.box(.55,.85,s*.58,.07,.75,.06,BLACK)}g.quad([.98,.85,-.55],[.98,.85,.55],[.7,1.58,.55],[.7,1.58,-.55],[.9,.3,0],GLS);g.box(-.7,.8,0,.5,.5,1.1,rgb('#3a2a24'));g.box(-1.28,.8,0,.06,.75,1.2,N);return g},
 car(){const g=new G();for(const x of[1.25,-1.25])for(const z of[.7,-.7])wheel(g,x,z,.31,.2);slab(g,-1.95,1.95,.3,.85,1.66,-1.9,1.75,1.6,WH);slab(g,-1.7,1,.85,1.38,1.52,-1.2,.35,1.24,GLS);g.box(-.42,1.37,0,1.5,.06,1.2,WH);g.box(1.93,.55,0,.06,.14,1.3,rgb('#e8e8e0'));g.box(-1.93,.6,0,.06,.14,1.4,rgb('#a01410'));return g},
 bus(){const g=new G(),R=rgb('#c9402c');for(const x of[3.1,-2.7])for(const z of[1.02,-1.02])wheel(g,x,z,.48,.28);g.box(0,.55,0,10.6,2.5,2.45,rgb('#e8e4d8'));g.box(0,.55,0,10.64,.75,2.49,R);g.box(-.2,1.75,0,9.6,.85,2.5,GLS);for(let i=-4;i<=4;i++)g.box(i*1.05-.2,1.75,0,.12,.85,2.52,rgb('#e8e4d8'));g.box(5.31,1.5,0,.05,1.1,2.2,GLS);g.box(0,3.05,0,10,.12,2.2,WHITE);g.box(5.31,2.68,0,.06,.28,1.8,rgb('#ffb347'),part(98));return g},
 truck(){const g=new G();for(const x of[2.9,-1.6,-2.8])for(const z of[1,-1])wheel(g,x,z,.5,.32);g.box(2.75,.7,0,1.9,2.1,2.3,WH);g.box(3.71,1.7,0,.05,.8,2,GLS);g.box(-1.1,.95,0,5.6,.25,2.4,rgb('#5b4636'));g.box(-1.1,1.2,0,5.6,1.35,2.4,rgb('#8a4b2a'));g.box(-1.1,2.45,0,5.2,.4,2.1,rgb('#d2bf9f'));return g}};
Object.assign(VEH,{
 auto(){const g=new G(),Y=rgb('#d3a21c'),N=rgb('#17181a');wheel(g,1,0,.24,.12);for(const s of[-1,1]){g.at(0,0,s*.55,0);wheel(g,-.85,0,.25,.14)}g.at(0,0,0,0);slab(g,-1.32,1.2,.26,.86,1.32,-1.32,.98,1.26,N);g.ell(1.02,.58,0,.32,.34,.4,N);g.box(-.06,.8,0,2.45,.09,1.33,Y);slab(g,-1.32,.92,1.52,1.8,1.3,-1.16,.55,1.08,N);g.box(-.2,1.5,0,2.2,.06,1.33,Y);for(const s of[-1,1]){g.box(-1.22,.85,s*.61,.12,.7,.06,N);g.bar([.62,.86,s*.6],[.55,1.54,s*.58],.03,N);g.ell(1.12,.72,s*.3,.05,.07,.07,rgb('#e9e4d2'))}g.quad([1,.88,-.55],[1,.88,.55],[.72,1.54,.55],[.72,1.54,-.55],[.9,.3,0],GLS);g.box(-.72,.8,0,.5,.46,1.12,rgb('#3a2a24'));g.box(-1.28,.8,0,.06,.74,1.2,N);g.box(1.3,.36,0,.05,.12,.5,rgb('#c9b23a'));return g},
 bike(){const g=new G(),Sk=rgb('#7a4e35'),Sh=rgb('#dfe3e4'),Pn=rgb('#2f3542'),M=rgb('#9a9da0');wheel(g,.64,0,.3,.1);wheel(g,-.62,0,.3,.11);g.bar([.64,.3,.06],[.42,.92,.05],.03,M);g.bar([.64,.3,-.06],[.42,.92,-.05],.03,M);g.ell(.16,.8,0,.29,.13,.15,WH,0,12,8);g.ell(.02,.45,0,.24,.17,.14,M);g.ell(-.34,.78,0,.42,.07,.14,BLACK);g.ell(-.62,.66,0,.24,.08,.09,WH);g.bar([.42,.95,-.33],[.42,.95,.33],.022,BLACK);g.ell(.52,.82,0,.08,.1,.1,rgb('#e8e4d6'));g.bar([-.1,.32,-.15],[-.95,.4,-.16],.045,M);g.ell(-.86,.66,0,.05,.05,.08,rgb('#a01410'));g.ell(.64,.6,0,.3,.05,.07,WH);
  g.ell(-.3,1.14,0,.16,.34,.2,Sh,0,12,9);g.ell(-.28,1.6,0,.11,.14,.11,Sk);g.ell(-.31,1.67,0,.125,.09,.122,rgb('#1c1410'));for(const s of[-1,1]){g.bar([-.26,1.36,s*.19],[.05,1.12,s*.29],.052,Sh);g.bar([.05,1.12,s*.29],[.4,.98,s*.29],.036,Sk);g.bar([-.3,.86,s*.1],[.12,.78,s*.17],.082,Pn);g.bar([.12,.78,s*.17],[-.02,.36,s*.17],.062,Pn);g.box(.03,.3,s*.17,.22,.07,.09,BLACK)}return g},
 tractor(){const g=new G(),R=WH;wheel(g,-.75,0,.72,1.9*.0+.34);for(const s of[-1,1]){g.at(0,0,s*.72,0);wheel(g,-.75,0,.74,.36);wheel(g,1.25,0,.4,.2)}g.at(0,0,0,0);slab(g,.05,1.75,.62,1.38,.72,.1,1.6,.62,R);g.box(-.7,.7,0,1.1,.5,.8,rgb('#3a3a3c'));for(const s of[-1,1]){g.box(-.75,1.42,s*.74,1.1,.08,.42,R);g.box(1.78,.95,s*.2,.05,.16,.18,rgb('#f2ecd0'))}g.box(-.75,1.3,0,.5,.12,.55,BLACK);g.bar([.05,1.3,0],[-.25,1.75,0],.03,BLACK);g.bar([1.05,1.38,.18],[1.05,2.15,.18],.04,BLACK);
  g.box(-.75,1.42,0,.34,.66,.44,rgb('#d8d4c8'));g.ell(-.72,2.2,0,.12,.15,.12,rgb('#6a4430'));g.ell(-.72,2.31,0,.17,.1,.17,rgb('#c0392b'));
  g.box(-2,.62,0,1.2,.08,.1,BLACK);g.box(-4,.72,0,3,.12,1.9,rgb('#6b4a30'));for(const s of[-1,1]){g.box(-4,.84,s*.93,3,.55,.06,rgb('#2f6b9a'));g.at(0,0,s*.75,0);wheel(g,-4.3,0,.42,.22);g.at(0,0,0,0)}g.box(-5.47,.84,0,.06,.55,1.9,rgb('#2f6b9a'));g.ell(-4,1.3,0,1.45,.55,.88,rgb('#c9ad66'));return g},
 chhakdo(){const g=new G();wheel(g,1.75,0,.34,.13);for(const s of[-1,1]){g.at(0,0,s*.62,0);wheel(g,-.9,0,.36,.18)}g.at(0,0,0,0);g.box(1.2,.62,0,.9,.4,.34,WH);g.bar([1.75,.35,0],[1.4,1.15,0],.045,BLACK);g.box(1.38,1.12,0,.06,.05,.72,BLACK);g.box(.85,.98,0,.5,.12,.5,BLACK);g.box(-.6,.62,0,2.3,.1,1.45,rgb('#5b4030'));for(const s of[-1,1]){g.box(-.6,.72,s*.7,2.3,.34,.05,WH);g.bar([.5,.72,s*.7],[.5,1.75,s*.7],.025,rgb('#c9ccd0'));g.bar([-1.7,.72,s*.7],[-1.7,1.75,s*.7],.025,rgb('#c9ccd0'));g.bar([.5,1.75,s*.7],[-1.7,1.75,s*.7],.025,rgb('#c9ccd0'))}
  for(const[x,z,c]of[[.8,0,'#5b7f3a'],[-.2,.38,'#c0392b'],[-.9,-.38,'#e8e3d6'],[-1.3,.35,'#2f6f9f']]){g.ell(x,1.35,z,.2,.36,.22,rgb(c));g.ell(x,1.82,z,.11,.14,.11,rgb('#6a4430'))}return g}});
const BCOL={bike:['#b3231c','#1b1b1e','#1d3f7a','#7a7d80','#c7c7c2'],chhakdo:['#2b6ea8','#c23a26','#2f8a55'],tractor:['#c4281c','#1f5fa8','#2c7a3f'],car:['#f0efe9','#e9e7df','#b9bdc0','#6c7074','#8e1f1b'],bus:['#ffffff'],truck:['#e07a24','#d9a520','#2a62a0','#c9402c','#f0efe9']};
const traffic=[],VN={bike:34,chhakdo:7,tractor:9,car:14,bus:3,truck:9},LK=Object.keys(routes).filter(k=>k[0]==='L'&&routes[k].L>110);
const beamT=(()=>{const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');for(const s of[22,42]){const g=x.createRadialGradient(8,s,1,56,32,60);g.addColorStop(0,'rgba(255,244,215,.8)');g.addColorStop(.35,'rgba(255,240,205,.32)');g.addColorStop(1,'rgba(255,240,205,0)');x.fillStyle=g;x.fillRect(0,0,128,64)}return new THREE.CanvasTexture(c)})();
let vN=0;for(const k in VN){const n=VN[k],m=new THREE.InstancedMesh(VEH[k]().geo(),bmat,n);m.frustumCulled=false;m.receiveShadow=true;scene.add(m);for(let i=0;i<n;i++){const big=k==='bus'||k==='truck',r=big?'P0':k==='car'?pick(['P0','P0','T0']):k==='bike'&&rnd()<.45?pick(LK):pick(['P0','T0','T0']);m.setColorAt(i,new THREE.Color(pick(BCOL[k])));const R=routes[r],lane=r[0]==='L';traffic.push({m,i,k,r:R,s:rnd()*R.L,d:rnd()<.5?1:-1,v:({bike:10.5,chhakdo:7.5,tractor:5,car:14,bus:12,truck:11.5}[k])*rr(.85,1.12)*(lane?.32:r==='T0'?.75:1),lane:lane?.9:clamp(R.w*(k==='bike'?rr(.3,.38):big?.22:.25),1.2,3),n:rnd(),g:vN++,len:{bike:.7,chhakdo:1.5,tractor:1.8,car:2,bus:5.3,truck:3.8}[k]})}}
const beams=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(.5,0,0),new THREE.MeshBasicMaterial({map:beamT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-20}),vN);beams.frustumCulled=false;beams.renderOrder=1;scene.add(beams);
const shadeT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,6,32,32,32);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const shades=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:shadeT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-16}),vN);shades.frustumCulled=false;scene.add(shades);
const vp=new Float32Array(vN*6),vc=new Float32Array(vN*6),vg=new THREE.BufferGeometry();for(let i=0;i<vN;i++){vc.set([1,.93,.78,1,.08,.04],i*6)}vg.setAttribute('position',new THREE.BufferAttribute(vp,3));vg.setAttribute('color',new THREE.BufferAttribute(vc,3));const carGlow=glowMat(.34),carP=new THREE.Points(vg,carGlow);carP.frustumCulled=false;carP.renderOrder=3;scene.add(carP);
const O=new THREE.Object3D(),HIDE=new THREE.Matrix4().makeScale(0,0,0);
const flow=h=>h<5?.05:h<8?lerp(.15,.9,(h-5)/3):h<21?1:h<24?lerp(1,.15,(h-21)/3):.1;
function moveTraffic(dt,h){const F=flow(h);for(const t of traffic){t.s+=t.v*t.d*dt;if(t.s<0||t.s>t.r.L){t.s=t.d>0?0:t.r.L}
    if(t.n>F){t.m.setMatrixAt(t.i,HIDE);beams.setMatrixAt(t.g,HIDE);shades.setMatrixAt(t.g,HIDE);vp.fill(-9999,t.g*6,t.g*6+6);continue}
    const[x,z,tx,tz]=along(t.r,t.s),dx=tx*t.d,dz=tz*t.d,X=x+dz*t.lane,Z=z-dx*t.lane,y=rh(X,Z)+.22; // drive on the left
    O.position.set(X,y,Z);O.rotation.set(0,-Math.atan2(dz,dx),0);O.scale.setScalar(1);O.updateMatrix();t.m.setMatrixAt(t.i,O.matrix);
    O.position.y=y+.03;O.scale.set(t.len*2.5,1,t.k==='bike'?1.1:t.len>3.5?4:2.6);O.updateMatrix();shades.setMatrixAt(t.g,O.matrix);
    O.position.set(X+dx*t.len*.9,y+.06,Z+dz*t.len*.9);O.scale.set(t.k==='bike'?11:17,1,t.k==='bike'?4:8);O.updateMatrix();beams.setMatrixAt(t.g,O.matrix);
    const hy=y+(t.len>3?1:.75);vp.set([X+dx*(t.len+.15),hy,Z+dz*(t.len+.15),X-dx*(t.len+.1),hy,Z-dz*(t.len+.1)],t.g*6)}
  const s=new Set(traffic.map(t=>t.m));for(const m of s)m.instanceMatrix.needsUpdate=true;beams.instanceMatrix.needsUpdate=shades.instanceMatrix.needsUpdate=true;vg.attributes.position.needsUpdate=true}
// people: men in shirts or white, women in sarees
const ppl=[],pplM=[];{const Sk=rgb('#7a4e35'),mk=f=>{const g=new G();
  if(f){g.lathe([[.27,0],[.25,.3],[.2,.75],[.16,1],[.19,1.2],[.2,1.34],[.07,1.46]],12,WH);g.ell(0,1.58,0,.095,.12,.1,Sk);g.ell(-.03,1.6,0,.115,.13,.115,WH);for(const s of[-1,1])g.bar([0,1.33,s*.19],[.07,.92,s*.24],.045,Sk);g.quad([-.12,1.5,-.1],[-.12,1.5,.1],[-.2,.8,.16],[-.2,.8,-.16],[-1,.1,0],WH)}
  else{for(const s of[-1,1])g.bar([0,.82,s*.09],[0,.05,s*.1],.075,rgb('#d5cdbb'));for(const s of[-1,1])g.box(.05,0,s*.1,.24,.07,.09,rgb('#3a2a20'));g.lathe([[.16,.72],[.18,.95],[.17,1.15],[.2,1.36],[.08,1.47]],11,WH);for(const s of[-1,1]){g.bar([0,1.36,s*.2],[.02,1.05,s*.26],.05,WH);g.bar([.02,1.05,s*.26],[.08,.8,s*.25],.038,Sk)}g.ell(0,1.6,0,.1,.13,.1,Sk);g.ell(-.015,1.68,0,.125,.075,.125,rgb('#2a1c14'))}return g.geo()};
 const N=small?70:130,C=[['#efece2','#f3f0e8','#c9d4dc','#2f6f9f','#5b7f3a','#8a5a3a','#d8cdb4'],['#c0392b','#d98324','#1f7a5a','#7d3c7a','#e2b044','#b02a5a','#22558b']];
 for(const f of[0,1]){const m=new THREE.InstancedMesh(mk(f),bmat,N);m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;scene.add(m);pplM.push(m);
  for(let i=0;i<N;i++){m.setColorAt(i,new THREE.Color(pick(C[f])));let r,s,q=0;do{r=routes[pick(LK.concat(['T0','T0']))];s=rnd()*r.L;const p=along(r,s);if(Math.hypot(p[0]+70,p[1]-170)<430)break}while(q++<60);const sq=i%14===0;ppl.push({m,i,r,s,s0:s,d:rnd()<.5?1:-1,o:(r.w/2+rr(-.6,.9))*(rnd()<.5?1:-1),v:sq||rnd()<.35?0:rr(.7,1.25),a:rr(0,6.28),n:rnd(),q:i%28===0?(k=>[LM.chowk[0]+rr(-14,12),LM.chowk[1]+rr(-15,-9)])(rnd()):null})}}}
{let k=0;const S=[[10.900,122.400,.2],[11.300,124.900,-.7],[10.200,123.700,.1],[8.900,111.300,.1],[9.400,113.700,.3],[1.300,130.200,-.2],[1.700,131.300,3],[.9,134.900,-.4],[1.200,136.600,.5],[-206.500,156.500,2.900],[-206,159.300,.2]];for(const p of ppl)if(!p.q&&p.v&&k<S.length&&p.i%5===2){p.q=S[k].slice(0,2);p.a=S[k][2];p.v=0;p.n=.04+k*.05;k++}}
function movePeople(dt,t,h){const F=h<5?.02:h<7?.4:h<20.5?1:h<22.5?.3:.03;for(const p of ppl){if(p.n>F){p.m.setMatrixAt(p.i,HIDE);continue}p.s+=p.v*p.d*dt;if(p.s<2||p.s>p.r.L-2||Math.abs(p.s-p.s0)>160)p.d*=-1;let X,Z,ry;if(p.q){[X,Z]=p.q;ry=p.a}else{const[x,z,tx,tz]=along(p.r,p.s);X=x-tz*p.o;Z=z+tx*p.o;ry=p.v?-Math.atan2(tz*p.d,tx*p.d):p.a}
  O.position.set(X,rh(X,Z)+.1+(p.v?Math.abs(Math.sin(t*5.5+p.a))*.035:0),Z);O.rotation.set(0,ry,p.v?Math.sin(t*5.5+p.a)*.03:0);O.scale.setScalar(.95+.12*p.n);O.updateMatrix();p.m.setMatrixAt(p.i,O.matrix)}for(const m of pplM)m.instanceMatrix.needsUpdate=true}
{ // elders in white with caps, sitting by the tree, the bus stop and along the plinths
  const g=new G(),Sk=rgb('#7a4e35'),Wh=rgb('#ebe7dc'),Pt=rgb('#e2ddd0');g.ell(0,.32,0,.16,.3,.2,Wh,0,12,9);g.ell(.02,.78,0,.1,.13,.1,Sk);g.ell(-.01,.87,0,.115,.06,.115,rgb('#f3f1ea'));for(const s of[-1,1]){g.bar([.02,.06,s*.1],[.42,.1,s*.13],.082,Pt);g.bar([.42,.1,s*.13],[.4,-.36,s*.13],.062,Pt);g.ell(.46,-.4,s*.13,.12,.045,.05,rgb('#3a2a20'));g.bar([0,.5,s*.19],[.2,.24,s*.23],.048,Wh);g.bar([.2,.24,s*.23],[.4,.2,s*.08],.036,Sk)}
  const L=[],tx_=LM.chowk[0]+9.5,tz=LM.chowk[1]+4;for(let i=0;i<0;i++){const a=i*.62+rr(-.1,.1);L.push([tx_+Math.cos(a)*2.75,hgt(tx_,tz)+.66,tz+Math.sin(a)*2.75,-a])}
  for(const b of blds){if(L.length>46)break;if(b.typ<2&&Math.abs(b.yd)>=2.2&&b.w>4&&(b.typ===1||((b.sd*3+b.x*3|0)%3+3)%3!==1)&&Math.hypot(b.x+90,b.z-150)<380&&rnd()<.2){const u=rr(-.3,.3)*b.w,z=-b.d/2-1.72;for(let k=0;k<1+rnd()*2.4;k++){const U_=u+k*.75;if(Math.abs(U_)>b.w/2-.3)break;L.push([b.x+U_*Math.cos(b.a)-z*Math.sin(b.a),b.y+.08,b.z+U_*Math.sin(b.a)+z*Math.cos(b.a),-b.a+Math.PI/2+rr(-.25,.25)])}}}
  const m=new THREE.InstancedMesh(g.geo(),bmat,L.length),o=new THREE.Object3D();L.forEach(([x,y,z,a],i)=>{o.position.set(x,y,z);o.rotation.y=a;o.scale.setScalar(rr(.95,1.05));o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.frustumCulled=false;m.castShadow=m.receiveShadow=true;scene.add(m);window.__sit=m}
{const m=new THREE.InstancedMesh(VEH.auto().geo(),bmat,4),o=new THREE.Object3D();[[-8,95,.2],[-.6,142.600,1.72],[-255,170,1.2],[60,90,-.1]].forEach(([x,z,a],i)=>{o.position.set(x,hgt(x,z)+.12,z);o.rotation.y=a;o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m)}
// cattle: Gir cows and buffalo in the yards, by the square and on the lanes
const cows=[];let cowM;{const g=new G(),L=[205,205,205],D_=rgb('#2a2320');g.ell(0,1.02,0,.82,.4,.33,WH,0,14,9);g.ell(.5,1.16,0,.36,.36,.27,WH);g.ell(.42,1.5,0,.2,.17,.13,WH);g.ell(-.6,1.1,0,.32,.32,.29,WH);g.bar([.65,1.2,0],[1.08,1.42,0],.17,WH);g.ell(.86,1,0,.2,.26,.06,L);
 g.ell(1.2,1.42,0,.22,.15,.13,WH);g.ell(1.4,1.33,0,.14,.1,.1,L);g.ell(1.52,1.31,0,.05,.07,.08,D_);for(const s of[-1,1]){g.ell(1.05,1.4,s*.2,.07,.05,.15,L);g.bar([1.1,1.53,s*.08],[1.0,1.68,s*.22],.032,D_);g.bar([1.0,1.68,s*.22],[1.08,1.86,s*.2],.022,D_);g.ell(1.3,1.47,s*.115,.03,.03,.02,D_);
  for(const x of[.55,-.62]){g.bar([x,.85,s*.19],[x+(x>0?.02:-.06),.42,s*.17],.1,WH);g.bar([x+(x>0?.02:-.06),.44,s*.17],[x,.06,s*.17],.055,L);g.box(x+.02,0,s*.17,.14,.09,.12,D_)}}g.bar([-.9,1.22,0],[-1,.6,0],.028,L);g.ell(-1,.52,0,.05,.12,.05,D_);g.ell(-.35,.66,0,.16,.12,.13,rgb('#c79a8a'));
 const P=[];_s=31;for(const b of blds)if(b.yd>3.5&&P.length<54&&Math.hypot(b.x+60,b.z-200)<520&&rnd()<.42){const k=rr(-.25,.25)*b.w,q=b.d/2+b.yd*.62;P.push([b.x+k*Math.cos(b.a)+q*Math.sin(b.a),b.z+k*Math.sin(b.a)-q*Math.cos(b.a),b.a+(rnd()<.5?0:Math.PI)+rr(-.3,.3),0])}
 for(let i=0;i<5;i++)P.push([rr(-46,-28),rr(196,232),rr(0,6.28),0]);const hr=routes.T0,h0=atS(hr,-430,90);for(let i=0;i<13;i++)P.push([0,0,0,1,h0-i*2.6-rr(0,1.4),rr(-1.7,1.7)]);
 for(let i=P.length;i--;)if(!P[i][3]&&(rvD(P[i][0],P[i][1])<6.5||nlD(P[i][0],P[i][1])<3.6))P.splice(i,1);
 cowM=new THREE.InstancedMesh(g.geo(),bmat,P.length);cowM.frustumCulled=false;cowM.castShadow=cowM.receiveShadow=true;scene.add(cowM);P.forEach((p,i)=>{const bf=rnd()<.42;cowM.setColorAt(i,new THREE.Color(bf?pick(['#2b2726','#38322f','#1f1c1c']):pick(['#9a5230','#b5714a','#e6ddcc','#c9a67e','#8a4528'])));cows.push({p,i,bf,a:rr(0,6.28)})})}
function atS(r,x,z){let b=1e9,o=0;for(let s=0;s<r.L;s+=4){const p=along(r,s),d=Math.hypot(p[0]-x,p[1]-z);if(d<b){b=d;o=s}}return o}
let herdT=0;function moveHerd(dt,t,h){const out=h>6.8&&h<18.6;herdT+=dt*.75;const r=routes.T0;for(const c of cows){const p=c.p;let x,z,a,bob=0;if(p[3]){if(!out){cowM.setMatrixAt(c.i,HIDE);continue}const s=p[4]+80-Math.abs((herdT%620)-310),dir=(herdT%620)<310?1:-1;const q=along(r,s);x=q[0]-q[3]*p[5];z=q[1]+q[2]*p[5];a=-Math.atan2(q[3]*dir,q[2]*dir);bob=Math.abs(Math.sin(t*3.4+c.a))*.03}else{[x,z,a]=p;a=-a;a+=Math.sin(t*.13+c.a)*.12}
  O.position.set(x,rh(x,z)+.08+bob,z);O.rotation.set(0,a,p[3]?Math.sin(t*3.4+c.a)*.018:0);O.scale.set(1,c.bf?.98:1.04,c.bf?1.2:1);O.updateMatrix();cowM.setMatrixAt(c.i,O.matrix)}cowM.instanceMatrix.needsUpdate=true}
// kites over the roofs in the weeks around Uttarayan (14 January)
const kites=[],kiteM=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,.6,0,.55,.05,0,0,-.55,0,-.55,.05,0,-.14,-.75,0,.14,-.75,0],3));g.setIndex([0,3,1,3,2,1,2,4,5]);g.computeVertexNormals();const m=new THREE.InstancedMesh(g,patch(new THREE.MeshStandardMaterial({side:THREE.DoubleSide}),{key:'kite',rough:.7}),90);m.frustumCulled=false;for(let i=0;i<90;i++){m.setColorAt(i,new THREE.Color(pick(['#e0301e','#f2b21b','#1f8a4c','#2857b8','#d23c8c','#f4f0e6','#ef6c1a'])));const b=pick(blds.filter((_,j)=>j%7===0&&Math.hypot(_.x+80,_.z-150)<420));kites.push({x:b.x,z:b.z,h:b.y+rr(28,80),r:rr(8,20),a:rr(0,6.28),v:rr(.25,.6)})}scene.add(m);return m})();
function moveKites(t){kites.forEach((k,i)=>{const a=k.a+t*k.v;O.position.set(k.x+45+Math.sin(a)*k.r,k.h+Math.sin(a*2.1)*5,k.z+20+Math.cos(a*.7)*k.r);O.rotation.set(-.6,.9+Math.sin(a*1.7)*.4,Math.sin(a*2.3)*.7);O.scale.setScalar(1.5);O.updateMatrix();kiteM.setMatrixAt(i,O.matrix)});kiteM.instanceMatrix.needsUpdate=true}

// ---------------------------------------------------------------- camera, places
const ctl=new OrbitControls(cam,canvas);Object.assign(ctl,{enableDamping:true,dampingFactor:.07,screenSpacePanning:false,minDistance:9,maxDistance:4200,maxPolarAngle:1.53,zoomToCursor:true,rotateSpeed:.55,zoomSpeed:.9});
const near=(lm,dy=0)=>new THREE.Vector3(lm[0],hgt(lm[0],lm[1])+dy,lm[1]),V=(t,az,el,d,dy=0)=>({t:t.clone().add(new THREE.Vector3(0,dy,0)),az,el,d}); // az: compass direction the camera looks towards
const at=(x,z,dy)=>near([x,z],dy),SCH=[22.3,566.5],BM=[(BR.a[0]+BR.b[0])/2,(BR.a[1]+BR.b[1])/2],BP=new THREE.Vector3(BM[0],2,BM[1]);
const PL=[
 ['village','The village',V(at(-205,120,4),312,15,330),null],
 ['masjid','Masjid',V(at(-222,156,4.500),289,19,36),null],
 ['dargah','Pir Dargah',V(at(-124,218,3.4),346,13,33),null],
 ['bhid','Bhid Bhanjan Mandir',V(at(-274,181,2.8),202,20,32),null],
 ['choro','Choro',V(at(-274.3,168,2.4),262,19,27),null],
 ['bus','Bus Stand',V(at(-2.6,132.6,2.1),258,9,17),null],
 ['madhi','Bapa Sitaram Madhi',V(at(13,112.6,2.7),74,12,15),null],
 ['pan','Pan Parlour',V(at(13.6,123.7,1.6),70,12,10.5),null],
 ['tank','Pani ni Tanki',V(at(15.2,296,7),296,9,46),null],
 ['nadi','Small river',V(at(-9,205,.5),349,13,44),null],
 ['swami','Swaminarayan Mandir',V(at(53,74,4),338,17,40),null],
 ['karman','Karmandada Mandir',V(at(-35,73,3),268,14,32),null],
 ['sakariya','Sakariya Hanuman Mandir',V(at(-215.5,322,2.6),24,24,30),null],
 ['sakariya2','Sakariya Hanuman, SH21 side',V(at(95,126,3.9),177,9,20),null],
 ['ramji','Ramji Mandir',V(at(-292.5,76,3),30,38,34),null],
 ['pschool','Primary school',V(at(-355,42,2.4),290,26,46),null],
 ['lane','Old lanes',V(at(-300,140,1.6),340,6,34),null],
 ['road','SH21 road',V(at(128,-240,1.8),32,7,27),null],
 ['school','Gardi High School',V(at(...SCH,2.5),281,12,46),at(...SCH,10)],
 ['farm','Fields',V(at(310,-330,2),215,9,120),null],
 ['river','Shetrunji bridge',V(BP,52,9,125),BP.clone().setY(12)],
 ['mekda','Mekda',V(at(-2640,960,4),300,20,560),at(-2640,960,24)],
 ['whole','Whole area',V(new THREE.Vector3(-60,0,-330),350,35,2250),null]];
const posOf=v=>{const a=v.az*RAD,e=v.el*RAD;return new THREE.Vector3(v.t.x-Math.sin(a)*Math.cos(e)*v.d,Math.max(v.t.y+Math.sin(e)*v.d,2),v.t.z+Math.cos(a)*Math.cos(e)*v.d)};
let fly=null,walk=null;
function go(v,ms=2600){const p=posOf(v),d=cam.position.distanceTo(p);fly={a:cam.position.clone(),b:p,c:ctl.target.clone(),d:v.t.clone(),t:0,T:calm?1:clamp(ms+d*.35,1200,4200),up:Math.min(260,d*.13)};ctl.enabled=false}
const setPlace=k=>document.querySelectorAll('#places .b').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
const IC={"mosque": "M12 2.500v2M7 13c0-4 2.200-6.500 5-8 2.800 1.500 5 4 5 8M5.500 13h13M6.500 13v8M17.500 13v8M2.500 21h19M10 21v-3.500a2 2 0 0 1 4 0V21M3.500 21V9l.8-2 .7 2v3M20.500 21V9l-.8-2-.7 2v3", "bus": "M5 17V6.500A2.500 2.500 0 0 1 7.500 4h9A2.500 2.500 0 0 1 19 6.500V17zM5 12h14M7 17v2.500M17 17v2.500M8 14.600h.1M16 14.600h.1M9.500 6.600h5", "shop": "M4 9.500 5.500 4h13L20 9.500M4 9.500a2.700 2.700 0 0 0 5.300 0 2.700 2.700 0 0 0 5.400 0 2.700 2.700 0 0 0 5.300 0M5.500 12.500V20h13v-7.500M9.500 20v-4.500h5V20", "temple": "M12 2.500v2M12 4.500c-2.600 2.300-4 5-4.300 8.500h8.600C16 9.500 14.600 6.800 12 4.500zM5 21v-8h14v8M3.500 21h17M10 21v-4.500h4V21", "dome": "M12 3v2.500M5.500 13c0-4.500 3-7.500 6.500-7.500s6.500 3 6.500 7.500M4 13h16M5.500 13v8M18.500 13v8M3.500 21h17M9.500 21v-3a2.500 2.500 0 0 1 5 0v3", "water": "M3 8c2-1.800 4-1.800 6 0s4 1.800 6 0 4-1.800 6 0M3 13c2-1.800 4-1.800 6 0s4 1.800 6 0 4-1.800 6 0M3 18c2-1.800 4-1.800 6 0s4 1.800 6 0 4-1.800 6 0", "tank": "M5 5.500C7 3.500 17 3.500 19 5.500V11c-2 2.200-12 2.200-14 0zM7.500 12.500 6.500 21M16.500 12.500l1 8.500M12 12.700V21M7 17h10", "road": "M8 3 4 21M16 3l4 18M12 4v3M12 10.500v3M12 17v3", "school": "M3 21h18M5 21V10l7-4.500 7 4.500v11M12 5.500V2.500h4M10 21v-5h4v5M8 13h.1M16 13h.1", "house": "M3.500 11.500 12 4.500l8.500 7M5.500 10v11h13V10M10 21v-6h4v6", "roof": "M3 11 12 5l9 6zM5 11v10M19 11v10M9.500 11v10M14.500 11v10M3.500 21h17", "tree": "M12 21v-8M12 16l-3-2.500M12 3a5 5 0 0 0-4.600 7A3.800 3.800 0 0 0 9 16.500h6A3.800 3.800 0 0 0 16.600 10 5 5 0 0 0 12 3z", "field": "M3 9h18M3 21c1-5 2.500-9 5-12M12 21V9M21 21c-1-5-2.500-9-5-12M12 3v.1M7.500 6 7 5.500M16.500 6l.5-.5", "map": "M3.500 6.500 9 4l6 2.500L20.500 4v13.500L15 20l-6-2.500L3.500 20zM9 4v13.500M15 6.500V20"},PI={"village": "map", "masjid": "mosque", "dargah": "dome", "bhid": "temple", "choro": "roof", "tank": "tank", "nadi": "water", "swami": "temple", "karman": "temple", "sakariya": "temple", "sakariya2": "temple", "ramji": "temple", "pschool": "school", "lane": "house", "road": "road", "bus": "bus", "madhi": "temple", "pan": "shop", "school": "school", "farm": "field", "river": "water", "mekda": "house", "whole": "map"},KC={temple:'var(--saf)',mosque:'var(--grn)',dome:'var(--grn)',water:'var(--wat)',tank:'var(--wat)',tree:'var(--grn)',field:'var(--grn)'};
$('places').innerHTML=PL.map(p=>`<button class="b" data-k="${p[0]}" aria-pressed="false" style="--k:${KC[PI[p[0]]]||'var(--mut)'}"><svg class="i" viewBox="0 0 24 24"><path d="${IC[PI[p[0]]]}"/></svg><span>${p[1]}</span></button>`).join('');
const sheet_=on=>{document.body.classList.toggle('sheet',on);$('all').setAttribute('aria-expanded',on);if(on)($('places').querySelector('[aria-pressed=true]')||$('shut')).focus({preventScroll:true})};$('all').onclick=()=>sheet_(!document.body.classList.contains('sheet'));$('shut').onclick=()=>{sheet_(false);$('all').focus()};$('row').onclick=e=>{if(e.target===$('row'))sheet_(false)};addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('sheet')){sheet_(false);$('all').focus()}});
const arrows=()=>{const p=$('places'),l=p.scrollLeft>6,r=p.scrollLeft<p.scrollWidth-p.clientWidth-6;$('row').classList.toggle('l',l);$('row').classList.toggle('r',r);$('prev').hidden=!l;$('next').hidden=!r};$('places').addEventListener('scroll',arrows,{passive:true});for(const[i,d]of[['prev',-1],['next',1]])$(i).onclick=()=>$('places').scrollBy({left:d*$('places').clientWidth*.7,behavior:calm?'auto':'smooth'});let footH=150;new ResizeObserver(()=>{footH=$('day').offsetHeight+($('all').offsetWidth?8:$('row').offsetHeight+34);arrows()}).observe(document.querySelector('footer'));
$('places').onclick=e=>{const b=e.target.closest('.b');if(!b)return;const p=PL.find(p=>p[0]===b.dataset.k);setPlace(p[0]);go(p[2]);if(document.body.classList.contains('sheet')){sheet_(false);$('all').focus();return}b.scrollIntoView({inline:'center',block:'nearest',behavior:calm?'auto':'smooth'})};
const tags=PL.filter(p=>p[3]).map(p=>{const s=document.createElement('span');s.textContent=p[1];$('labels').append(s);return{s,p:p[3],k:p[0]}});
{const v=PL[0][2];cam.position.copy(posOf(v));ctl.target.copy(v.t);setPlace('village')}
ctl.addEventListener('start',()=>{fly=null;setPlace('')});

// walking
const keys={};let look={x:0,y:0},stick={x:0,y:0};
const HB=[];for(const[x,z,a,w,d]of HARD){const b={x,z,a,w,d};HB.push(b);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const q=(Math.floor(x/24)+i)+','+(Math.floor(z/24)+j);(bhash.get(q)||bhash.set(q,[]).get(q)).push(b)}}
function hit(x,z){for(const b of(bhash.get(Math.floor(x/24)+','+Math.floor(z/24))||[]).concat(placed)){if(b.hide||b.off)continue;const dx=x-b.x,dz=z-b.z,c=Math.cos(b.a),s=Math.sin(b.a);if(Math.abs(dx*c+dz*s)<b.w/2+.45&&Math.abs(-dx*s+dz*c)<b.d/2+.45)return true}return false}
function startWalk(){let best=[1e9];for(const k in routes){const r=routes[k];for(let s=0;s<r.L;s+=8){const p=along(r,s),o=r.w*.2,d=Math.hypot(p[0]-ctl.target.x,p[1]-ctl.target.z);if(d<best[0]&&!hit(p[0]-p[3]*o,p[1]+p[2]*o))best=[d,...p,r]}}
  const[,x,z,tx,tz,r]=best,o=r.w*.2;walk={x:x-tz*o,z:z+tx*o,y:null,yaw:Math.atan2(-tx,-tz),pit:.04};{const d=Math.sin(walk.yaw)*(x-cam.position.x)+Math.cos(walk.yaw)*(z-cam.position.z);if(d>0)walk.yaw+=Math.PI}fly=null;ctl.enabled=false;document.body.classList.add('walk');canvas.focus()}
function endWalk(){const p=walk;walk=null;document.body.classList.remove('walk');ctl.target.set(p.x,hgt(p.x,p.z)+3,p.z);go({t:ctl.target.clone(),az:(-p.yaw/RAD+360)%360,el:28,d:150},1400);setPlace('')}
$('walk').onclick=startWalk;$('exit').onclick=endWalk;
addEventListener('keydown',e=>{if(e.target.matches?.('input'))return;keys[e.code]=1;if(walk&&e.code==='Escape')endWalk();if(walk&&/Arrow|Space/.test(e.code))e.preventDefault()});addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
let drag=null;canvas.addEventListener('pointerdown',e=>{if(walk){drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener('pointermove',e=>{if(walk&&drag&&e.pointerId===drag.id){walk.yaw+=(e.clientX-drag.x)*.0042;walk.pit=clamp(walk.pit+(e.clientY-drag.y)*.0035,-1.2,1.3);drag.x=e.clientX;drag.y=e.clientY}});
for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,()=>drag=null);
{const s=$('stick');const mv=e=>{const r=s.getBoundingClientRect();let x=(e.clientX-r.left-52)/42,y=(e.clientY-r.top-52)/42;const l=Math.max(1,Math.hypot(x,y));stick.x=x/l;stick.y=y/l;s.style.setProperty('--x',stick.x*34+'px');s.style.setProperty('--y',stick.y*34+'px')};s.onpointerdown=e=>{s.setPointerCapture(e.pointerId);mv(e)};s.onpointermove=e=>{if(e.buttons)mv(e)};s.onpointerup=s.onpointercancel=()=>{stick.x=stick.y=0;s.style.setProperty('--x','0px');s.style.setProperty('--y','0px')}}
function stepWalk(dt){const w=walk,f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-stick.y,r=(keys.KeyD?1:0)-(keys.KeyA?1:0)+stick.x;w.yaw-=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*dt*1.5;
  const v=(keys.ShiftLeft||keys.ShiftRight?9:3.6)*dt,dx=(-Math.sin(w.yaw)*f+Math.cos(w.yaw)*r)*v,dz=(-Math.cos(w.yaw)*f-Math.sin(w.yaw)*r)*v;
  if(!hit(w.x+dx,w.z))w.x=clamp(w.x+dx,x0+60,x0+MW-60);if(!hit(w.x,w.z+dz))w.z=clamp(w.z+dz,y0+160,y0+MH-60);
  const y=Math.max((rvD(w.x,w.z)<7||nlD(w.x,w.z)<2.9)&&!blocked.has(Math.round(w.x/1.6)+','+Math.round(w.z/1.6))?hgt(w.x,w.z):rh(w.x,w.z),WL)+1.75;w.y=w.y===null?y:lerp(w.y,y,Math.min(1,dt*9));cam.position.set(w.x,w.y,w.z);cam.rotation.set(w.pit,w.yaw,0,'YXZ');ctl.target.set(w.x-Math.sin(w.yaw)*8,w.y,w.z-Math.cos(w.yaw)*8)}

// ---------------------------------------------------------------- time
const T=$('t');let stripDay=0;
function strip(ms){const d0=dayStart(ms);if(d0===stripDay)return;stripDay=d0;const c=$('sky'),x=c.getContext('2d');c.width=288;c.height=26;for(let i=0;i<288;i++){const k=skyAt(sunAt(d0+(i+.5)*3e5).el),g=x.createLinearGradient(0,0,0,26);g.addColorStop(0,'#'+k[1].getHexString());g.addColorStop(1,'#'+k[2].getHexString());x.fillStyle=g;x.fillRect(i,0,1,26)}
  const[a,b]=sunTimes(ms);$('ticks').innerHTML=[[a,'<u>↑ </u><em>Sunrise </em>'+hm(a)],[b,'<u>↓ </u><em>Sunset </em>'+hm(b)]].map(([h,t])=>`<i style="left:${h/24*100}%">${t}</i>`).join('')}
const setLive=()=>{live=true;playing=false;simOff=0;$('live').setAttribute('aria-pressed','true');$('play').setAttribute('aria-pressed','false')};
$('live').onclick=setLive;T.oninput=()=>{live=playing=false;$('live').setAttribute('aria-pressed','false');$('play').setAttribute('aria-pressed','false');simOff=dayStart(Date.now())+T.value*6e4-Date.now()};
$('play').onclick=()=>{playing=!playing;live=false;$('live').setAttribute('aria-pressed','false');$('play').setAttribute('aria-pressed',playing)};
$('info').onclick=()=>$('about').showModal();$('close').onclick=()=>$('about').close();$('about').onclick=e=>{if(e.target===$('about'))$('about').close()};
const RABI=[.95,.95,.6,.15,0,0,0,0,0,.1,.4,.75],GREEN=[.36,.26,.14,.08,.07,.3,.85,1,.92,.66,.48,.4],CLOUD=[.3,.28,.3,.3,.4,.75,.95,.95,.7,.42,.34,.34];
let lastTxt='',lastKey=new THREE.Vector3(9,9,9),env={};
function applyTime(ms){
  const h=hourOf(ms),d=new Date(ms+IST),mo=d.getUTCMonth(),s=sunAt(ms),m=moonAt(ms),k=skyAt(s.el),N=1-sstep(-5.5,1.5,s.el);
  U.uZen.value.copy(k[1]);U.uHor.value.copy(k[2]);U.uGlow.value.copy(k[3]);U.uGA.value=k[4];U.uSun.value.copy(s.dir);U.uMilk.value.copy(toDir(192.86*RAD,27.13*RAD,days(ms)).dir);U.uCore.value.copy(toDir(266.4*RAD,-29*RAD,days(ms)).dir);U.uRabi.value=RABI[mo]+(RABI[(mo+1)%12]-RABI[mo])*d.getUTCDate()/31;U.uSunC.value.copy(k[5]).multiplyScalar(k[6]/4);
  U.uN.value=N;U.uGreen.value=lerp(GREEN[mo],GREEN[(mo+1)%12],d.getUTCDate()/31);domeU.uCloud.value=CLOUD[mo];
  U.uLit.value=h<4.5?.05:h<7.5?.32:h<21.5?.6:h<23.5?lerp(.6,.14,(h-21.5)/2):.1;U.uShop.value=h<6?.02:h<9.5?lerp(.05,.92,(h-6)/3.5):h<21?.93:h<23?lerp(.93,.04,(h-21)/2):.03;
  // key light: sun, then moon
  const ph=(1-s.dir.dot(m.dir))/2,mI=s.el<-3?sstep(-1,14,m.el)*ph*ph*.42*sstep(-3,-8,s.el):0,sI=k[6]*sstep(-.6,1.2,s.el);
  const useSun=sI>0||mI<=0;env.key=useSun?s.dir:m.dir;env.sunI=sI;
  sun.color.copy(useSun?k[5]:new THREE.Color('#a9bfe6'));sun.intensity=useSun?sI:mI;U.uKey.value.copy(env.key);U.uKeyC.value.copy(sun.color).multiplyScalar(sun.intensity/3);
  hemi.color.copy(k[7]);hemi.groundColor.copy(k[8]);hemi.intensity=(1.12+.75*N)*k[9]*(1+(useSun?0:ph*.25));
  bloom.strength=lerp(.08,walk?.2:.42,N);bloom.threshold=lerp(1.1,.62,N);beams.material.opacity=N*.2;beams.visible=N>.05;shades.material.opacity=(1-N)*.75;
  lampP.visible=carP.visible=N>.02;stars.visible=N>.5;
  stars.rotation.set(0,0,0);stars.quaternion.setFromAxisAngle(new THREE.Vector3(0,Math.sin(LAT*RAD),-Math.cos(LAT*RAD)),-(days(ms)*360.9856%360)*RAD);
  moon.visible=m.el>-3;moon.position.copy(m.dir).multiplyScalar(8300);moonU.k.value=lerp(.16,1.15,N)*sstep(-2,5,m.el);env.moon=m;env.s=s;
  kiteM.visible=s.el>1&&(mo===11&&d.getUTCDate()>=20||mo===0&&d.getUTCDate()<=16);
  document.body.classList.toggle('night',s.el<-1);strip(ms);
  const txt=hm(h);if(txt!==lastTxt){lastTxt=txt;$('hhmm').textContent=txt;$('dateLine').textContent=d.toLocaleDateString('en-IN',{timeZone:'UTC',weekday:'short',day:'numeric',month:'long'});const st=s.el>-.83?`Sun ${Math.max(0,Math.round(s.el))}° high`:s.el>-12?'Twilight':m.el>0?`Moon ${Math.round(ph*100)}% lit`:'Night, no moon';$('sunLine').textContent=st;T.setAttribute('aria-valuetext',txt)}
  if(document.activeElement!==T||live||playing)T.value=Math.floor(h*60);
  return h;
}

// ---------------------------------------------------------------- frame loop
let PR=Math.min(devicePixelRatio||1,small?1.5:1.75),W=0,Hh=0;
function size(){W=innerWidth;Hh=innerHeight;renderer.setPixelRatio(PR);renderer.setSize(W,Hh,false);comp.setPixelRatio(PR);comp.setSize(W,Hh);bloom.resolution.set(W/2,Hh/2);cam.aspect=W/Hh;cam.fov=W<Hh?58:46;cam.updateProjectionMatrix();for(const m of[lampGlow,carGlow,stars.pts.material])m.uniforms.pr.value=PR}
let resize=false;addEventListener('resize',()=>resize=true);size(); // resizing clears the canvas, so it happens just before a draw
const shC=new THREE.Vector3(1e9,0,0);let shR=0,shT=0,lodP=new THREE.Vector3(1e9,0,0),last=performance.now(),acc=0,fr=0,slow=0,tick=0;const v3=new THREE.Vector3();
function shadows(force){
  const d=cam.position.distanceTo(ctl.target),R=clamp(d*.95,90,small?600:950),c=v3.copy(ctl.target);if(d<R)c.lerp(cam.position,.25);c.y=hgt(c.x,c.z);
  if(!force&&c.distanceTo(shC)<R*.12&&Math.abs(R-shR)<shR*.15&&env.key.distanceTo(lastKey)<.0035)return;
  shC.copy(c);shR=R;lastKey.copy(env.key);const k=env.key.clone();k.y=Math.max(k.y,.045);k.normalize();const S=sun.shadow.camera;S.left=S.bottom=-R;S.right=S.top=R;S.updateProjectionMatrix();sun.shadow.normalBias=R/1400+.05;
  sun.position.copy(c).addScaledVector(k,2000);sun.target.position.copy(c);sun.target.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
}
function frame(t){
  const raw=(t-last)/1000,dt=Math.min(.1,raw);last=t;tick++;if(resize){resize=false;size()}
  if(playing)simOff+=dt*24*36e5/70;
  const ms=now(),h=applyTime(ms);U.uT.value=calm?0:(t/1000)%5000;
  if(walk)stepWalk(dt);else if(fly){fly.t+=dt*1000;const q=clamp(fly.t/fly.T,0,1),e=q*q*q*(q*(q*6-15)+10);cam.position.lerpVectors(fly.a,fly.b,e);cam.position.y+=Math.sin(e*Math.PI)*fly.up;ctl.target.lerpVectors(fly.c,fly.d,e);cam.lookAt(ctl.target);if(q>=1){fly=null;ctl.enabled=true}}
  else{ctl.enabled=true;ctl.update();ctl.target.x=clamp(ctl.target.x,x0+150,x0+MW-150);ctl.target.z=clamp(ctl.target.z,y0+150,y0+MH-150);}
  const g=Math.max(hgt(cam.position.x,cam.position.z),WL)+1.7;if(cam.position.y<g)cam.position.y=g;
  const dist=cam.position.distanceTo(ctl.target);cam.near=walk?.12:clamp(Math.min(dist,cam.position.y-g+8)*.05,.25,14);cam.updateProjectionMatrix();U.uHz.value=clamp(1.15-dist/5200,.5,1.15);
  heaven.position.copy(cam.position);moon.lookAt(cam.position);{const q=moon.quaternion.clone().invert();moonU.s.value.copy(env.s.dir).applyQuaternion(q)}
  const foc=walk?cam.position:v3.copy(ctl.target).lerp(cam.position,.35).clone();
  if(tick%2===0||first)if(stream(foc,cam.position.y-g))shadows(tick%8===0);
  if(cam.position.distanceTo(crP)>7){crP.copy(cam.position);crops(cam.position)}
  if(foc.distanceTo(lodP)>22){lodP.copy(foc);lodTrees(foc,small?130:clamp(330-(cam.position.y-g)*.35,110,330))}
  if(!calm||tick<3){moveTraffic(dt,h);movePeople(dt,t/1000,h);moveHerd(dt,t/1000,h);if(kiteM.visible)moveKites(t/1000)}
  shadows(false);
  comp.render(dt);
  const used=[[0,0,235,W<480?104:106],[W-260,0,W,118],[0,Hh-(document.body.classList.contains('walk')?0:footH),W,Hh]];for(const L of tags){v3.copy(L.p).project(cam);const d=L.p.distanceTo(cam.position),on=!walk&&v3.z<1&&Math.abs(v3.x)<1.05&&Math.abs(v3.y)<.95&&d<(L.mine?520:4600)&&d>14;L.w||=L.s.offsetWidth;const lx=(v3.x+1)/2*W,ly=(1-v3.y)/2*Hh,bx=[lx-L.w/2-4,ly-52,lx+L.w/2+4,ly-6],ok=on&&bx[0]>4&&bx[2]<W-4&&!used.some(u=>bx[0]<u[2]&&bx[2]>u[0]&&bx[1]<u[3]&&bx[3]>u[1]);if(ok)used.push(bx);L.s.style.visibility=ok?'':'hidden';if(ok)L.s.style.transform=`translate(${((v3.x+1)/2*W).toFixed(1)}px,${((1-v3.y)/2*Hh).toFixed(1)}px) translate(-50%,-150%)`}
  // keep it fluid: lower the resolution on slow machines
  acc+=raw;fr++;if(acc>2.5){const f=fr/acc;acc=fr=0;if(f<26&&PR>.75&&!document.hidden){if(++slow>1){PR=Math.max(.75,PR*.8);NEAR=Math.max(200,NEAR*.8);MID=Math.max(450,MID*.75);resize=true;slow=0}}else slow=0}
}
// ---------------------------------------------------------------- match my village: the viewer says what each building is
// BAKED holds changes that have been made permanent; the viewer's own are kept in this browser until copied out.
// Named places marked by a resident on 30 December 2026. Positions are matched to open building data; the buildings' looks are not yet known.
const kb=(x,z)=>{let r=null,q=9;for(const b of blds){const d=Math.hypot(b.x-x,b.z-z);if(d<q){q=d;r=b}}return Math.round(r.x*10)+','+Math.round(r.z*10)};
const BAKED={h:{},p:{
 'dargah':{k:'dargah',n:'Hazrat Saiyed Dhantarshah Pir Dargah',x:-124,z:218,a:3.14,s:.95},
 'temple:bhid':{k:'temple',n:'Bhid Bhanjan Mahadev and Ramdev Pir Mandir',x:-274,z:185.4,a:-.06,s:.74,c:'#eeeae0',t:'#c9702f'},
 'temple:swami':{k:'temple',n:'Shri Swaminarayan Mandir',x:53,z:72,a:3.14,s:1.12,c:'#ecd9c2',t:'#c98a5a'},
 'temple:karman':{k:'temple',n:'Karmandada Mandir',x:-35,z:73,a:1.57,s:.72,c:'#efeadd',t:'#d9622b'},
 'temple:sakariya':{k:'temple',n:'Sakariya Hanuman Ji Mandir',x:-215.5,z:322,a:2.95,s:.62,c:'#e9b277',t:'#c0391f'},
 'temple:sakariya2':{k:'deri',n:'Sakariya Hanuman Ji Mandir, SH21 side',x:95,z:127,a:0,s:1.08,c:'#f3e6c8',t:'#dd5a1b'},
 'choro':{k:'choro',n:'Choro',x:-274.3,z:167.4,a:1.484,s:.76,sx:1.18,sz:.78},
 'masjid':{k:'masjid',n:'Masjid',x:-226.5,z:156.2,a:1.675,s:1},
 'bus':{k:'bus',n:'Bus Stand',x:-3.4,z:133,a:1.71,s:1},
 'madhi':{k:'madhi',n:'Bapa Sitaram Madhi',x:13.1,z:112.4,a:-1.71,s:1},
 'pan':{k:'pan',n:'Pan Parlour',x:13.9,z:123.7,a:-1.71,s:1},
 'tank':{k:'tank',n:'Pani ni Tanki',x:15.2,z:296,a:.15,s:1},
 'temple:ramji':{k:'temple',n:'Ramji Mandir',x:-292.5,z:76,a:3.1,s:.82,c:'#f0ece2',t:'#d9822b'}}};
for(const[x,z]of[[-124,218],[-274,183],[48,71],[58,71],[-216,321],[-296,76],[-289,75],[94.5,107.2],[13.1,80.4]])BAKED.h[kb(x,z)]={x:1};
BAKED.h[kb(-358,47)]={u:'school',r:0,k:1,c:'#ece8dd',d:'#5b7a90'};for(const[x,z]of[[-354,22],[-342,28]])BAKED.h[kb(x,z)]={r:0,k:1,c:'#ece8dd',d:'#5b7a90'};
const KEY_='fifad-match-v2',kindOf=i=>ED.p[i]?.k||i.split(':')[0],nameOf=i=>ED.p[i]?.n||KIND[kindOf(i)];const KIND={house:'House',me:'My house',temple:'Temple',deri:'Small Hanuman temple',dargah:'Dargah',choro:'Choro',panchayat:'Panchayat office',school:'Primary school',bus:'Bus stand',tank:'Water tank',masjid:'Masjid',madhi:'Bapa Sitaram Madhi',pan:'Pan parlour',shop:'Shop'};
const MODEL=['temple','deri','dargah','choro','bus','tank','masjid','madhi','pan'],SIGN={panchayat:['ફીફાદ ગ્રામ પંચાયત','#f3ead2','#7a1f16'],school:['ફીફાદ પ્રાથમિક શાળા','#1f4f7a','#ffffff']};
const DEF={temple:['#efe8d9','#d9622b'],dargah:['#f1f0e8','#2f7d5b'],choro:['#e6dcc6','#6fa9bd'],bus:['#e3d49a','#2a5f86'],tank:['#d6d0c1','#3f7fae'],deri:['#f3e6c8','#dd5a1b'],masjid:['#f4f2ea','#1f7a4d'],madhi:['#f6f0e0','#e0661f'],pan:['#1f7d78','#e8b62c']};

// only what the viewer changed is stored, so later corrections to the shared places still reach them
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),diff=(E,B)=>{const o={h:{},p:{}};for(const g in o)for(const k of new Set([...Object.keys(E[g]),...Object.keys(B[g])]))if(!same(E[g][k],B[g][k]))o[g][k]=E[g][k]??null;return o};
let ED=structuredClone(BAKED);const lay=d=>{for(const g of['h','p'])for(const k in d[g]||{})d[g][k]===null?delete ED[g][k]:ED[g][k]=d[g][k]};
try{const q=JSON.parse(localStorage.getItem(KEY_)||'null');if(q)lay(q);else{const o=JSON.parse(localStorage.getItem('fifad-match-v1')||'null');if(o&&o.h&&o.p){ // first saves held everything: keep only real changes
  const B=structuredClone(BAKED);B.p['temple:bhid']={...B.p['temple:bhid'],x:-283,z:190,a:o.v==='2'?-.24:2.9,s:.72};B.p.choro={k:'choro',n:'Choro',x:-270.5,z:212,a:-.15,s:.82};delete B.h[kb(-274,183)];for(const[x,z]of[[-284,186],[-281,193]])B.h[kb(x,z)]={x:1};const d=diff(o,B);for(const k in d.p)if(d.p[k]===null&&o.v!=='3')delete d.p[k];lay(d)}}}catch{}
const byKey=new Map(),hist=[];for(const b of blds){b.key=Math.round(b.x*10)+','+Math.round(b.z*10);b.o={typ:b.typ,fl:b.fl,col:b.col,a:b.a,w:b.w,d:b.d,yd:b.yd};byKey.set(b.key,b)}
function arch(g,x,z,w,h,c){g.box(x,.02,z,w,h-w/2,.12,c);g.lathe([[w/2,h-w/2],[w*.42,h-w*.22],[w*.2,h-.04],[0,h+.12]],12,c,x,z+.0)}
function mkDargah(g,c1,c2){ // whitewashed tomb: green dome, corner turrets, arches, low wall
  const W=rgb(c1),GR=rgb(c2),D_=rgb('#23392f');g.box(0,-1.2,0,9.6,1.45,9.6,STN,part(90));g.box(0,.25,0,9.3,.08,9.3,CONC2,part(92));g.box(0,.3,.4,6.2,3.7,6.2,W,part(92));g.box(0,4,.4,6.7,.22,6.7,W);g.box(0,4.2,.4,6.4,.42,6.4,mul(W,.97));g.box(0,3.1,.4,6.26,.12,6.26,GR);
  for(let i=-3;i<=3;i++)for(const s of[-1,1]){g.box(i*.95,4.62,.4+s*3.15,.42,.34,.16,W);g.box(s*3.15,4.62,.4+i*.95,.16,.34,.42,W)}
  for(const x of[-1.95,0,1.95]){const w=x?1:1.35;g.box(x,.32,-2.72,w,x?1.5:1.75,.14,D_);g.lathe([[w/2,x?1.8:2.05],[w*.4,x?2.15:2.5],[w*.16,x?2.42:2.85],[0,x?2.52:2.98]],14,D_,x,-2.6)}
  g.box(0,.3,-3.5,2.4,.12,1.4,CONC2);g.box(0,-.2,-5,2.2,.35,.7,STN,part(90));
  g.lathe([[2.3,4.4],[2.3,5.1],[2.45,5.15]],32,W,0,.4);const p=[];for(let i=0;i<=18;i++){const t=i/18*Math.PI/2;p.push([2.55*Math.cos(t)*(1+.13*Math.sin(t*2)),5.15+2.9*Math.sin(t)])}g.lathe(p,36,GR,0,.4,a=>1+.012*Math.cos(a*16));g.lathe([[.35,7.95],[.42,8.1],[.12,8.3],[.2,8.55],[.05,9.1],[0,9.3]],12,GOLD,0,.4);
  for(const x of[-1,1])for(const z of[-1,1]){const X=x*3.05,Z=.4+z*3.05;g.lathe([[.36,.3],[.33,5.2],[.5,5.35],[.5,5.5],[.3,5.55],[.28,6.4],[.42,6.5]],12,W,X,Z);g.lathe([[.34,6.5],[.4,6.75],[.26,7.1],[.05,7.45],[0,7.8]],12,GR,X,Z)}
  for(const s of[-1,1])g.box(s*4.65,.3,0,.18,.75,9.4,W);g.box(0,.3,4.65,9.4,.75,.18,W);for(const s of[-1,1])g.box(s*2.95,.3,-4.65,3.5,.75,.18,W);
  for(const q of[[-4.2,-4.1],[4.2,-4.1]]){g.bar([q[0],.3,q[1]],[q[0],6.6,q[1]],.04,rgb('#c9c9c2'));for(const s of[1,-1])g.quad([q[0],6.5,q[1]],[q[0]+1.3,6.2,q[1]+.15],[q[0]+1.2,5.75,q[1]-.1],[q[0],5.6,q[1]],[0,.1,s],GR)}
}
function mkChoro(g,c1,c2){ // village choro: high stone otlo, open pillared hall, tiled roof
  const W=rgb(c1),P=rgb(c2),X=5.4,Z=3.4;g.box(0,-1.2,0,11.8,2,7.8,STN,part(90));g.box(0,.8,0,12,.12,8,CONC2,part(92));for(let i=0;i<3;i++)g.box(0,-1.2,-4.1-i*.38,3.4,1.75-i*.36,.42,mul(STN,1.05),part(90));
  g.box(0,.9,Z-.15,X*2,3.1,.3,W,part(92));g.box(0,.92,Z-.32,X*2,.95,.05,P);for(const s of[-1,1])g.box(s*(X-.15),.9,1.9,.3,3.1,3,W,part(92));
  for(let i=0;i<=5;i++)for(const z of[-Z+.2,0]){if(!z&&(i<1||i>4))continue;const x=-X+.2+i*(X*2-.4)/5;g.box(x,.9,z,.36,.62,.36,W);g.lathe([[.15,1.5],[.13,3.1],[.2,3.25],[.24,3.45]],12,P,x,z);g.box(x,3.42,z,.7,.16,.3,W)}
  for(const z of[-Z+.2,0])g.box(0,3.58,z,X*2,.3,.28,WOOD,part(91));for(const s of[-1,1])g.box(s*(X-.15),3.58,0,.28,.3,Z*2,WOOD,part(91));
  const H=3.88,ov=.75,r=2.1,c=TILE[1],sl=Math.hypot(Z+ov,r+.45);for(const s of[-1,1]){g.quad([-X-ov,H-.45,s*(Z+ov)],[X+ov,H-.45,s*(Z+ov)],[X-1.6,H+r,0],[-X+1.6,H+r,0],[0,(Z+ov)/sl,s*(r+.45)/sl],c,[[0,0,0,0],[X*2+ov*2,0,0,0],[X*2-1.6+ov,sl,0,0],[1.6+ov,sl,0,0]],[7,1,1,4]);
    g.quad([s*(X+ov),H-.45,-Z-ov],[s*(X+ov),H-.45,Z+ov],[s*(X-1.6),H+r,0],[s*(X-1.6),H+r,0],[s*.7,.7,0],c,[[0,0,0,0],[8.3,0,0,0],[4.15,sl,0,0],[4.15,sl,0,0]],[7,1,1,4]);g.quad([-X-ov,H-.47,s*(Z+ov)],[X+ov,H-.47,s*(Z+ov)],[X-1.6,H+r-.04,0],[-X+1.6,H+r-.04,0],[0,-1,0],mul(WOOD,.7))}
  g.bar([-X+1.6,H+r+.03,0],[X-1.6,H+r+.03,0],.12,mul(c,.8));charpai(g,-3.6,1.2,.92);charpai(g,3.4,1.4,.92);g.box(0,4.7,1.5,.5,.06,.14,rgb('#ffffff'),part(98));
}
function mkBusStand(g,C,B){ // village bus stand: raised floor, three open bays, benches, painted band
  const P=part(92),W=mul(C,1.05),K=rgb('#22211f'),Y=rgb('#e9b92a');g.box(0,-.6,0,10.6,.82,4.5,CONC2,P);g.box(0,-.4,-3.5,11.6,.47,2.6,CONC,P);for(let i=0;i<14;i++)g.box(-4.92+i*.757,-.02,-2.28,.757,.25,.08,i%2?K:Y);
  g.box(0,.2,1.95,10.2,3.05,.22,C,P);g.box(0,.2,1.82,10,.95,.05,B,P);for(const s of[-1,1]){g.box(s*5,.2,.75,.2,3.05,2.6,C,P);g.box(s*4.88,.2,.75,.05,.95,2.5,B,P);g.box(s*5,.2,-1.1,.2,.95,1.2,C,P)}
  for(const x of[-5,-1.68,1.68,5]){g.box(x,.2,-1.9,.3,3.05,.3,W,P);g.box(x,.2,-1.9,.36,.6,.36,B,P)}g.box(0,3.02,-1.9,10.3,.22,.26,W,P);g.box(0,3.22,-.12,11,.16,4.7,W,P);g.box(0,3.18,-2.38,11.05,.68,.12,B,P);g.box(0,3.86,-2.38,11.15,.07,.2,W);for(const s of[-1,1])g.box(s*5.46,3.36,-.1,.12,.4,4.5,W,P);
  for(const x of[-3.35,0,3.35]){g.box(x,.62,1.35,2.7,.09,.5,rgb('#b9b2a2'),P);for(const s of[-1,1])g.box(x+s*1.05,.2,1.35,.14,.42,.42,CONC,P);if(x!==3.35){g.box(x,1.55,1.8,1.5,1.05,.06,rgb('#2c3135'));for(let i=-3;i<=3;i++)g.box(x+i*.21,1.55,1.76,.03,1.05,.03,W)}g.box(x,2.94,-.1,1.2,.06,.1,rgb('#ffffff'),part(98))}
  g.lathe([[.2,.2],[.25,.85],[.27,.9]],12,rgb('#2f7a46'),-5.55,-2.5);g.box(4.35,.2,-.2,.5,.55,.5,CONC,P);g.lathe([[.1,.75],[.24,.9],[.27,1.08],[.2,1.26],[.12,1.32],[.15,1.38],[0,1.39]],14,rgb('#a5542f'),4.35,-.2);
}
function archS(g,x,y,z,w,h,d,c,a){const r=h*.56;g.box(x,y,z,w,r,d,c,a);const N=w>1.4?44:w>.8?16:9;for(let i=0;i<N;i++){const t=(i+.5)/N,q=w*Math.pow(1-Math.pow(t,1.75),.62);g.box(x,y+r+(h-r)*i/N,z,q,(h-r)/N+.004,d,c,a)}}
function mkMasjid(g,C,G){ // village masjid: walled courtyard, three-arched prayer hall, domes, two minarets, wuzu tank
  const P=part(92),V=part(97),W=mul(C,1.03),K=rgb('#22382f'),L=rgb('#ffe3b0'),M=rgb('#e9e5da'),D=mul(G,.8);
  const moon=(x,y,z,s)=>{g.lathe([[.26*s,0],[.34*s,.16*s],[.1*s,.34*s],[.17*s,.56*s],[.05*s,.76*s],[.035*s,1.15*s]].map(([a,b])=>[a,y+b]),12,GOLD,x,z);for(let i=0;i<14;i++){const a=.75+i/14*4.8,b=.75+(i+1)/14*4.8,q=r=>[x+Math.sin(r)*.3*s,y+1.44*s+Math.cos(r)*.3*s,z],k=1-Math.abs(i-6.5)/7.5;g.bar(q(a),q(b),(.02+.055*k)*s,GOLD)}};
  const dome=(x,y,z,r,n)=>{g.lathe([[r*1.05,y],[r*1.05,y+r*.32],[r*1.13,y+r*.36],[r*1.13,y+r*.44]],n,W,x,z,0,V);const p=[];for(let i=0;i<=22;i++){const t=i/22*Math.PI/2;p.push([r*Math.cos(t)*(1+.15*Math.sin(t*2)),y+r*.44+r*1.22*Math.pow(Math.sin(t),1.02)])}g.lathe(p,n,G,x,z,a=>1+.014*Math.cos(a*20),V);moon(x,y+r*1.62,z,r*.42)};
  g.box(0,-1.8,0,19,2.08,33,CONC2,P);g.box(0,.28,-4.8,18.3,.05,22,rgb('#d9d3c4'),P);for(let i=0;i<5;i++)g.box(0,.33,3.6-i*2.5,13.6,.012,.1,D);
  for(const s of[-1,1]){g.box(s*9.35,.28,0,.26,1.7,33,W,V);g.box(s*9.35,1.98,0,.36,.1,33.1,G);for(let i=0;i<13;i++)archS(g,s*9.49,.62,-15+i*1.72,.92,1.15,.02,mul(C,.86))}g.box(0,.28,16.4,19,1.7,.26,W,V);g.box(0,1.98,16.4,19,.1,.36,G);
  for(const s of[-1,1]){g.box(s*5.85,.28,-16.4,7.2,1.7,.26,W,V);g.box(s*5.85,1.98,-16.4,7.2,.1,.36,G);g.box(s*1.95,-.6,-16.4,.9,4.6,.9,W,V);g.box(s*1.95,3.9,-16.4,1.06,.14,1.06,G);dome(s*1.95,4,-16.4,.36,16);for(let i=-4;i<=4;i++)g.box(s*5.85+i*.75,2.1,-16.4,.34,.32,.14,W)}
  g.box(0,3.05,-16.4,3.1,.95,.6,W,V);archS(g,0,3.98,-16.4,2.4,.8,.5,W,V);for(const s of[-1,1]){g.box(s*1.2,.3,-15.9,.06,2.5,1.2,G);for(let i=0;i<4;i++)g.box(s*1.2,.45+i*.6,-15.9,.09,.05,1.15,mul(G,.7))}for(let i=0;i<3;i++)g.box(0,-1.4,-16.9-i*.34,3.2+i*.5,1.55-i*.16,.4,CONC,P);
  const z0=5.6,hz=10.6,H=5.3;g.box(0,.28,hz,15.6,.4,10,M,P);g.box(0,.28,z0-.55,8,.2,.9,M,P);g.box(0,.68,hz+.1,15,H-.4,9.6,W,V);g.box(0,.68,hz+.1,15.1,.55,9.7,G);g.box(0,H-.35,hz+.1,15.12,.14,9.72,G);g.box(0,H+.2,hz+.1,15.8,.22,10.3,W,V);g.box(0,H+.42,hz+.1,15.4,.5,9.9,W,V);g.box(0,H+.94,hz+.1,15.5,.08,10,G);
  for(let i=0;i<=20;i++){const x=-7.5+i*.75;if(Math.abs(x)>2.7)archS(g,x,H+1,5.28,.46,.52,.16,W)}for(let i=0;i<=12;i++)for(const s of[-1,1])archS(g,s*7.62,H+1,6+i*.76,.3,.5,.3,W);
  g.box(0,.68,z0-.1,5.5,H+1.35,1,W,V);g.box(0,H+2.03,z0-.1,5.8,.16,1.25,G);for(let i=-3;i<=3;i++)archS(g,i*.8,H+2.19,z0-.35,.5,.6,.16,i%2?W:G);
  archS(g,0,.68,z0-.62,3.9,5.5,.08,G);archS(g,0,.68,z0-.66,3.5,5.2,.08,W,V);archS(g,0,.68,z0-.71,2.9,4.6,.08,K);archS(g,0,.68,z0-.75,2,3.4,.05,L,part(98));for(const s of[-1,1])g.box(s*.5,.7,z0-.8,.06,2.7,.05,rgb('#5a3a22'));g.box(0,2.1,z0-.8,2,.07,.05,rgb('#5a3a22'));
  for(const s of[-1,1]){archS(g,s*5,.68,z0-.36,2.9,4,.1,G);archS(g,s*5,.68,z0-.41,2.55,3.75,.1,W,V);archS(g,s*5,.68,z0-.46,2.1,3.3,.08,K);archS(g,s*5,.9,z0-.5,1.5,2.5,.05,L,part(98));for(let i=-2;i<=2;i++)g.box(s*5+i*.3,.9,z0-.55,.05,2.05,.04,G);for(let i=0;i<4;i++){const z=7.2+i*2.2;archS(g,s*7.54,1.5,z,.08,2.2,1.1,G);g.box(s*7.6,1.6,z,.06,1.4,.8,K);for(let k=-1;k<=1;k++)g.box(s*7.64,1.6,z+k*.24,.03,1.4,.04,W)}}
  g.box(0,.4,15.75,2.6,4.2,.9,W,V);g.box(0,4.6,15.75,2.7,.12,1,G);
  dome(0,H+.95,10.9,3,48);for(const s of[-1,1])dome(s*4.9,H+.95,10.9,1.65,32);
  for(const s of[-1,1]){const X=s*7.7,Z=5.7,oc=a=>1/Math.cos(((a+6.2832)%(Math.PI/4))-Math.PI/8)*.94;g.box(X,-.4,Z,1.9,2.2,1.9,W,V);g.box(X,1.8,Z,2.05,.14,2.05,G);g.lathe([[.82,1.94],[.76,7.2]],32,W,X,Z,oc,V);
   for(const[y,r]of[[7.2,1.18],[11.2,1.02]]){g.lathe([[.72*r,y-.5],[r,y-.05],[r,y+.14]],32,G,X,Z,0);g.lathe([[r,y+.14],[0,y+.15]],32,W,X,Z);for(let i=0;i<16;i++){const a=i/16*6.283;g.box(X+Math.sin(a)*(r-.06),y+.14,Z+Math.cos(a)*(r-.06),.05,.6,.05,W)}g.lathe([[r-.02,y+.72],[r+.03,y+.76],[r-.02,y+.8],[r-.09,y+.76]],32,G,X,Z)}
   g.lathe([[.66,7.3],[.6,11.2]],32,W,X,Z,oc,V);for(const y of[3.6,5.4,9.2])g.lathe([[.84-.012*y,y],[.9-.012*y,y+.07],[.84-.012*y,y+.14]],32,G,X,Z,oc);for(let i=0;i<8;i++){const a=i/8*6.283;g.lathe([[.08,11.3],[.07,13]],8,W,X+Math.sin(a)*.54,Z+Math.cos(a)*.54)}g.lathe([[.4,11.3],[.4,13]],14,L,X,Z,0,part(98));
   g.lathe([[.62,13],[.72,13.08],[.72,13.22],[.6,13.25]],24,W,X,Z);const p=[];for(let i=0;i<=14;i++){const t=i/14*Math.PI/2;p.push([.6*Math.cos(t)*(1+.16*Math.sin(t*2)),13.25+1.25*Math.sin(t)])}g.lathe(p,24,G,X,Z,0,V);moon(X,14.45,Z,.75);
   for(const[dx,dz]of[[0,-1],[s,0]]){g.lathe([[.08,8.35],[.1,8.5]],8,rgb('#8a9094'),X+dx*.75,Z+dz*.75);g.ell(X+dx*.95,8.5,Z+dz*.95,dx?.12:.26,.26,dx?.26:.12,rgb('#c9ccce'))}}
  g.box(-6.6,.3,-6,3.4,.62,5,W,P);g.box(-6.6,.9,-6,3.5,.07,5.1,G);g.box(-6.6,.94,-6,2.7,.05,4.3,rgb('#5b94a0'));for(let i=0;i<5;i++){g.box(-4.45,.3,-8+i,.45,.36,.45,M,P);g.bar([-4.85,.78,-8+i],[-4.7,.7,-8+i],.03,rgb('#c0c4c6'))}for(const z of[-8.6,-3.4])for(const x of[-8.4,-4.1])g.lathe([[.1,.3],[.09,3.1]],10,W,x,z);g.box(-6.25,3.1,-6,5,.12,6,G);g.box(-6.25,3.02,-6,4.8,.09,5.8,W);
  for(const s of[-1,1])for(const z of[-13,-1.5]){g.box(s*7.9,.3,z,1.1,.5,1.1,W,P);g.box(s*7.9,.78,z,.9,.05,.9,rgb('#4a3626'));for(let i=0;i<9;i++){const a=i*2.4;g.ell(s*7.9+Math.sin(a)*.26,1.1+(i%4)*.17,z+Math.cos(a)*.26,.24,.2,.24,mul(rgb('#3f7a2f'),.8+.08*(i%5)),0,8,6)}}
}
function mkMadhi(g,C,F){ // Bapa Sitaram Madhi: open otlo with pillars, a small shrine with the gadi, tiled hipped roof
  const P=part(97),W=mul(C,1.04),M=rgb('#f3f0e8'),T=rgb('#a4502f'),Q=part(92),S=rgb('#aeb4b6');g.box(0,-1.2,0,5.7,1.72,5.4,C,P);g.box(0,.36,0,5.8,.12,5.5,F);g.box(0,.52,0,5.5,.04,5.2,rgb('#dccfb8'),Q);for(let i=0;i<2;i++){g.box(0,-1,-2.9-i*.34,2.4,1.36-i*.2,.36,W,Q);g.box(0,.36-i*.2,-2.92-i*.34,2.44,.03,.38,F)}
  g.box(0,.55,2.35,4.9,2.55,.2,C,P);for(const s of[-1,1]){g.box(s*2.4,.55,1.45,.2,2.55,1.9,C,P);g.box(s*2.4,.55,1.45,.24,.5,1.94,F)}g.box(0,.55,2.22,4.7,.5,.05,F);g.box(0,1.12,2.2,2.6,1.75,.05,rgb('#ffdca6'),part(98));
  for(const s of[-1,1]){g.box(s*1.38,.55,2.12,.14,2.4,.14,F);for(let i=0;i<7;i++){const a=i/6*1.57;g.ell(s*(1.38-Math.sin(a)*1.38),2.95-.42*(1-Math.sin(a)),2.08,.13,.1,.06,i%2?rgb('#f0a21c'):F,0,7,5)}}
  g.box(0,.55,1.75,2.3,.48,.9,M,Q);g.box(0,1.03,1.72,1.7,.2,.72,F);g.ell(0,1.42,2.02,.62,.34,.14,mul(F,1.12),0,14,9);for(const s of[-1,1])g.ell(s*.72,1.3,1.75,.13,.13,.34,M,0,10,8);g.box(0,1.72,2.14,.86,1,.05,GOLD);g.box(0,1.78,2.1,.74,.88,.04,rgb('#fbe7bd'),part(98));g.lathe([[.13,1.98],[.15,2.1],[.05,2.42],[0,2.44]],12,F,0,2.08);
  for(let i=0;i<=14;i++){const t=i/14*2-1;g.ell(t*.46,2.68-.85*(1-t*t),2.04,.06,.06,.05,i%3?rgb('#f0a21c'):rgb('#d8421a'),0,7,5)}for(const s of[-1,1]){g.lathe([[.1,1.03],[.05,1.08],[.04,1.3],[.12,1.35],[.1,1.38]],10,GOLD,s*.98,1.5);g.ell(s*.98,1.43,1.5,.03,.07,.03,rgb('#ffb640'),part(98))}
  for(const z of[-2.35,-.1])for(const s of[-1,1])g.lathe([[.2,.55],[.2,.85],[.13,.92],[.115,2.55],[.2,2.75],[.2,2.95]],14,t=>t<.2||t>.85?F:W,s*2.45,z,0,P);for(const s of[-1,1]){for(const y of[.95,1.3])g.bar([s*2.45,y,-2.2],[s*2.45,y,.5],.026,S);for(let i=0;i<7;i++)g.bar([s*2.45,.56,-2+i*.36],[s*2.45,1.3,-2+i*.36],.013,S)}
  g.box(0,2.95,0,5.4,.2,5.2,W,P);g.box(0,2.76,-2.64,4.5,.54,.1,F);const E=3.35,Z=3.25,y0=3.02,yt=5.15,n=10;for(let i=0;i<n;i++){const a=1-i/n,b=1-(i+1.12)/n,ya=y0+(yt-y0)*i/n+.05,yb=y0+(yt-y0)*(i+1.12)/n,c=mul(T,.86+.3*((i*37)%7)/7),bb=Math.max(b,.02);
   g.quad([-E*a,ya,-Z*a],[E*a,ya,-Z*a],[E*bb,yb,-Z*bb],[-E*bb,yb,-Z*bb],[0,.84,-.54],c,0,Q);g.quad([-E*a,ya,Z*a],[E*a,ya,Z*a],[E*bb,yb,Z*bb],[-E*bb,yb,Z*bb],[0,.84,.54],c,0,Q);for(const s of[-1,1])g.quad([s*E*a,ya,-Z*a],[s*E*a,ya,Z*a],[s*E*bb,yb,Z*bb],[s*E*bb,yb,-Z*bb],[s*.54,.84,0],c,0,Q);
   const m=Math.round(E*a*2/.42);for(let k=0;k<=m;k++)for(const s of[-1,1]){const u=(k/m*2-1);g.bar([u*E*a,ya+.03,s*Z*a],[u*E*bb,yb+.03,s*Z*bb],.05,mul(c,.92),Q);g.bar([s*E*a,ya+.03,u*Z*a],[s*E*bb,yb+.03,u*Z*bb],.05,mul(c,.92),Q)}}
  g.box(0,2.98,0,E*2,.06,Z*2,mul(T,.55));for(const s of[-1,1])for(const k of[-1,1])g.bar([s*E,y0+.1,k*Z],[0,yt+.08,0],.09,mul(T,1.12),Q);g.lathe([[.34,5.05],[.4,5.16],[.2,5.28],[.27,5.46],[.2,5.62],[.06,5.72],[.02,6],[0,6.01]],14,GOLD,0,0);g.bar([0,5.6,0],[0,6.75,0],.022,S);
  g.box(2.1,.55,-1.9,.45,.45,.45,M,Q);g.lathe([[.1,1],[.21,1.14],[.23,1.28],[.17,1.42],[.1,1.47],[.13,1.52],[0,1.53]],14,rgb('#a5542f'),2.1,-1.9);
}
function mkPan(g,C,F){ // pan parlour: painted tin cabin on blocks, open counter, packed shelves, awning, bench
  const P=part(92),I=rgb('#e9dfc6'),K=['#c8281e','#e8b62c','#2a6fb0','#f1ece0','#2f8a4e','#8c2f7a','#e4731f'].map(rgb),W=rgb('#f4f0e4');g.box(0,-.5,-.35,4.2,.58,3.9,CONC,P);for(const x of[-1.4,1.4])for(const z of[-.9,1])g.box(x,.05,z,.35,.3,.35,CONC2,P);g.box(0,.34,.1,3.2,.1,2.4,rgb('#4a4038'),P);
  g.box(0,.44,1.25,3.2,2.2,.06,C,P);for(const s of[-1,1]){g.box(s*1.57,.44,.1,.06,2.2,2.36,C,P);for(let i=0;i<9;i++)g.box(s*1.61,.46,-.95+i*.26,.03,2.14,.07,mul(C,.86));g.box(s*1.47,.44,-1.07,.2,2.2,.06,C)}g.box(0,.44,-1.07,3.2,.68,.06,C);for(let i=0;i<8;i++)g.box(-1.32+i*.377,.5,-1.11,.3,.56,.02,i%2?F:W);g.box(0,2.42,-1.07,3.2,.22,.06,C);
  g.box(0,1.12,-1.18,3.3,.06,.62,rgb('#c9ccd0'));g.box(0,.5,1.18,3,2.1,.04,I);g.box(0,2.5,.2,1.6,.05,.09,rgb('#fff6e0'),part(98));for(let r=0;r<4;r++){const y=1.12+r*.36;g.box(0,y,1.02,3,.03,.3,rgb('#8a6a48'));for(let i=0;i<19;i++){const q=(i*37+r*53)%11;g.box(-1.4+i*.155,y+.03,1,.125,.16+q*.012,.16,K[(i*3+r*5+q)%7])}}
  for(let i=0;i<5;i++){const x=-1.2+i*.3;g.lathe([[.11,1.18],[.12,1.24],[.12,1.42],[.08,1.46],[.09,1.5],[0,1.51]],12,t=>t>.7?K[i%7]:mul(K[(i*2+1)%7],1.1),x,-1.2)}g.box(.75,1.18,-1.15,.62,.05,.4,rgb('#b98a3a'));for(let i=0;i<8;i++)g.ell(.52+(i%4)*.15,1.26,-1.24+(i>>2)*.17,.07,.035,.06,rgb('#3f8a35'),0,7,5);
  for(let k=0;k<9;k++){const x=-1.32+k*.33;for(let i=0;i<5;i++)if(!(k>2&&k<7&&i>1))g.box(x,2.33-i*.125,-1.13,.12,.11,.015,K[(k*2+(i&1?0:0))%7])}
  g.box(0,2.62,.05,3.5,.07,2.75,mul(C,.75));g.box(0,2.7,-1.38,3.12,.56,.06,F);for(let i=0;i<10;i++){const x=-1.7+i*.34,c=i%2?W:K[0];g.quad([x,2.64,-1.3],[x+.34,2.64,-1.3],[x+.34,2.16,-2.35],[x,2.16,-2.35],[0,.9,-.42],c);g.quad([x,2.63,-1.3],[x+.34,2.63,-1.3],[x+.34,2.15,-2.35],[x,2.15,-2.35],[0,-.9,.42],mul(c,.7));g.box(x+.17,2.02,-2.35,.34,.15,.02,c)}for(const s of[-1,1])g.bar([s*1.66,.08,-2.3],[s*1.66,2.2,-2.3],.03,rgb('#7d8488'));
  g.box(2.35,.42,-.8,.36,.06,1.6,rgb('#7a5a3c'),P);for(const z of[-1.45,-.15])g.box(2.35,.05,z,.3,.38,.07,rgb('#7a5a3c'));for(let i=0;i<3;i++)g.box(-2.05,.08+i*.3,.55,.5,.28,.38,i%2?K[1]:K[0]);
}
function mkDeri(g,C,F){ // small roadside Hanuman temple: raised floor, pillared porch, open shrine with the murti, painted spire
  const P=part(97),W=mul(C,1.06),D=mul(F,.8),M=rgb('#f4f1ea'),S=rgb('#aeb4b6'),K=rgb('#e8641a');
  g.box(0,-1.2,0,6.6,1.82,8.8,C,P);g.box(0,.42,0,6.72,.12,8.92,F);g.box(0,.62,0,6.3,.05,8.5,rgb('#d9cdb8'),part(92));for(let i=0;i<3;i++){g.box(0,-1.1,-4.55-i*.36,2.8,1.5-i*.2+.02,.4,W,part(92));g.box(0,.4-i*.2+.02,-4.57-i*.36,2.84,.03,.42,F)}for(const s of[-1,1]){g.box(s*1.6,-1.1,-4.95,.3,1.95,1.25,C,P);g.ell(s*1.6,.98,-5.35,.17,.17,.17,F)}
  for(const s of[-1,1]){g.box(s*1.75,.65,2.1,.3,3.1,3.8,C,P);g.box(s*1.28,.65,.32,.66,3.1,.24,C,P);g.box(s*1.93,.65,2.1,.1,.75,3.86,F)}g.box(0,.65,3.88,3.8,3.1,.26,C,P);g.box(0,3.05,.32,1.95,.7,.24,C,P);g.box(0,.65,4.05,3.86,.75,.1,F);g.box(0,.65,3.7,3.2,2.9,.06,rgb('#ffd59a'),part(98));
  for(const s of[-1,1])g.box(s*1.02,.65,.17,.13,2.42,.1,F);g.box(0,3.02,.17,2.17,.14,.1,F);for(let i=-3;i<=3;i++)g.ell(i*.3,2.93-.05*Math.abs(i)%.1,.1,.09,.1,.05,i%2?rgb('#e9b020'):K,0,7,5);
  g.box(0,.65,2.7,1.9,.7,1.1,M,part(92));g.box(0,1.35,3.2,1.7,1.65,.12,M);const V_=rgb('#dfe3e4');g.lathe([[.5,1.35],[.52,1.5],[.47,1.85],[.4,2.12],[.36,2.35],[.27,2.58],[.12,2.7],[0,2.72]],26,K,0,2.86,an=>1-.38*Math.abs(Math.sin(an)));g.lathe([[.3,2.52],[.33,2.58],[.27,2.68],[.29,2.72],[.13,2.86],[.05,2.98],[0,3]],18,V_,0,2.86,an=>1-.3*Math.abs(Math.sin(an)));
  for(const s of[-1,1]){g.ell(s*.115,2.36,2.63,.062,.04,.025,V_,0,10,7);g.ell(s*.115,2.36,2.607,.022,.024,.012,BLACK,0,8,6)}g.box(0,2.46,2.63,.035,.09,.02,rgb('#f4c23a'));for(let i=0;i<=16;i++){const t=i/16*2-1;g.ell(t*.36,2.16-.42*(1-t*t),2.6-.03*(1-t*t)+.06*t*t,.05,.05,.045,i%3?rgb('#f0a21c'):rgb('#d8421a'),0,7,5)}g.box(0,1.36,2.62,1.05,.16,.34,rgb('#b3261c'));
  for(const s of[-1,1])g.bar([s*.8,1.36,2.45],[s*.8,1.5,2.45],.05,GOLD);
  for(const s of[-1,1])for(const z of[-3.85,-1.75,.05]){g.lathe([[.27,.65],[.27,1],[.19,1.08],[.165,2.5],[.2,2.86],[.29,2.98],[.29,3.2]],14,t=>t<.22||t>.86?F:W,s*2.75,z,0,P);if(z<0){const e=z<-2?-1.95:-.15;for(const y of[1.05,1.4])g.bar([s*2.75,y,z+.2],[s*2.75,y,e],.028,S);for(let i=1;i<6;i++)g.bar([s*2.75,.66,z+(e-z)*i/6],[s*2.75,1.4,z+(e-z)*i/6],.014,S)}}
  g.box(0,3.2,-1.9,6.3,.2,4.6,W,P);g.box(0,3.4,-1.95,7,.55,4.9,C,P);g.box(0,3.38,-2,7.3,.09,5.2,F);g.box(0,3.93,-1.95,7.14,.09,5.04,F);for(let i=0;i<13;i++)g.ell(-3.3+i*.55,4.08,-4.25,.17,.24,.12,i%2?F:W,0,8,6);for(const s of[-1,1])for(let i=1;i<8;i++)g.ell(s*3.38,4.08,-4.25+i*.6,.12,.24,.17,i%2?F:W,0,8,6);
  g.lathe([[.05,3.2],[.05,2.86],[.13,2.8],[.17,2.6],[.25,2.42],[0,2.42]],12,GOLD,0,-2.6);
  g.box(0,3.75,2.1,4,.3,4,F);g.box(0,4.05,2.1,3.8,.4,3.8,C,P);const sq=(an,t)=>{const q=1/Math.max(Math.abs(Math.cos(an)),Math.abs(Math.sin(an)));return lerp(Math.min(q,1.2)*(1+.03*Math.cos(an*16)),1,t*.5)},pr=[];for(let i=0;i<=30;i++){const t=i/30;pr.push([1.82*(1-Math.pow(t,1.6)*.83),4.42+t*4])}
  g.lathe(pr,56,(t,an)=>(t*7.99|0)%2?mul(W,.94+.08*Math.cos(an*16)):Math.cos(an*4)>.72?F:mul(W,.94+.08*Math.cos(an*16)),0,2.1,sq,P);for(let r=0;r<4;r++){const a=r*Math.PI/2;g.box(Math.sin(a)*1.72,4.45,2.1+Math.cos(a)*1.72,.8,.95,.8,W,P);g.lathe([[.5,5.4],[.34,5.75],[.1,6.05],[0,6.1]],10,F,Math.sin(a)*1.72,2.1+Math.cos(a)*1.72);g.ell(Math.sin(a)*1.72,6.16,2.1+Math.cos(a)*1.72,.08,.13,.08,GOLD)}
  g.lathe([[.3,8.4],[.62,8.5],[.68,8.68],[.58,8.84],[.26,8.9]],24,F,0,2.1,an=>1+.07*Math.cos(an*14));g.lathe([[.2,8.9],[.29,9.08],[.2,9.26],[.07,9.36],[.02,9.75],[0,9.76]],12,GOLD,0,2.1);g.bar([0,8.8,2.35],[0,10.7,2.35],.03,S);
}
function mkTank(g,C,B){ // overhead water tank on eight columns, with a ladder
  g.box(0,-1,0,7,1.15,7,CONC,part(92));const P=part(92);for(let i=0;i<8;i++){const t=(i+.5)/8*6.283;g.box(Math.cos(t)*2.75,0,Math.sin(t)*2.75,.4,12.2,.4,C,P)}for(const h of[3.6,7.4,11])g.lathe([[2.5,h],[3,h],[3,h+.36],[2.5,h+.36]],8,C,0,0,0,P);
  g.lathe([[.5,11.7],[2.9,11.9],[3.9,13],[4,13.2],[4,16.4],[4.2,16.5],[4.2,16.68],[3.3,17.15],[.6,17.8],[0,17.85]],34,t=>t>.42&&t<.5?B:C,0,0,0,P);g.lathe([[.16,.1],[.16,11.9]],10,rgb('#8a9296'),0,0);
  for(const s of[-1,1])g.bar([3.35,.1,s*.22],[4.3,16.6,s*.22],.03,rgb('#6f777b'));for(let i=1;i<40;i++){const t=i/40;g.bar([3.35+.95*t,.1+16.5*t,-.22],[3.35+.95*t,.1+16.5*t,.22],.018,rgb('#6f777b'))}for(let i=0;i<20;i++){const a=i/20*6.283,b=(i+1)/20*6.283;g.bar([Math.cos(a)*4.1,17.5,Math.sin(a)*4.1],[Math.cos(b)*4.1,17.5,Math.sin(b)*4.1],.025,rgb('#6f777b'));g.bar([Math.cos(a)*4.1,16.6,Math.sin(a)*4.1],[Math.cos(a)*4.1,17.5,Math.sin(a)*4.1],.022,rgb('#6f777b'))}
}
const PM={},placed=[];let sel=null,moving=null;
function drop(k){const q=PM[k];if(!q)return;q.traverse(o=>{if(o.isMesh)o.geometry.dispose()});scene.remove(q);delete PM[k]}
function place(id){drop(id);const p=ED.p[id];if(!p)return;const k=kindOf(id);const grp=new THREE.Group(),g=new G(),s=p.s||1,y=(k==='masjid'?Math.max(...[-1,0,1].flatMap(i=>[-1,0,1].map(j=>hgt(p.x+i*14*s,p.z+j*9*s)))):hgt(p.x,p.z))+.1,c=[p.c||DEF[k][0],p.t||DEF[k][1]];
  if(k==='temple')mkTemple(g,0,0,0,0,.52*s,rgb(c[0]),rgb(c[1]));else{g.at(0,0,0,0,s);k==='dargah'?mkDargah(g,...c):k==='choro'?mkChoro(g,...c):k==='masjid'?mkMasjid(g,rgb(c[0]),rgb(c[1])):k==='madhi'?mkMadhi(g,rgb(c[0]),rgb(c[1])):k==='pan'?mkPan(g,rgb(c[0]),rgb(c[1])):k==='deri'?mkDeri(g,rgb(c[0]),rgb(c[1])):k==='tank'?mkTank(g,rgb(c[0]),rgb(c[1])):mkBusStand(g,rgb(c[0]),rgb(c[1]))}
  const m=new THREE.Mesh(g.geo(),bmat);m.castShadow=m.receiveShadow=true;grp.add(m);for(const[t,bg,fg,w,h,y,z,x=0]of{bus:[['ફીફાદ બસ સ્ટેન્ડ',c[1],'#fff',6.4,.66,3.52,-2.47],['સમય પત્રક','#f4ecd2','#7a1f16',1.7,.9,2.15,1.79,3.35]],masjid:[['મસ્જિદ',c[1],'#fff',2.5,.56,3.42,-16.78]],madhi:[['બાપા સીતારામ',c[1],'#fff6da',4.2,.56,3.03,-3.36]],pan:[['પાન પાર્લર',c[1],'#8c1c14',3,.52,2.97,-1.42]]}[k]||[]){const b=boardMesh(t,bg,fg,w*s,h*s);b.position.set(x*s,y*s,z*s);b.rotation.y=Math.PI;grp.add(b)}
  if(k==='madhi'){const f=flagMesh(0,6.1*s,0);f.scale.setScalar(.62);grp.add(f)}
  if(k==='deri'){const b=boardMesh('શ્રી હનુમાનજી મંદિર',c[1],'#fff6da',4.6*s,.52*s);b.position.set(0,3.67*s,-4.42*s);b.rotation.y=Math.PI;grp.add(b);const f=flagMesh(0,9.9*s,2.1*s);f.scale.setScalar(.8);grp.add(f)}
  if(k==='temple')grp.add(flagMesh(0,(23)*.52*s,5*.52*s));grp.position.set(p.x,y,p.z);grp.rotation.y=-p.a;grp.scale.set(p.sx||1,1,p.sz||1);grp.userData.kind=id;scene.add(grp);PM[id]=grp}
const HT_={temple:13,dargah:11,choro:8.5,bus:4.6,tank:18.5,deri:9.6,masjid:18.4,madhi:6.6,pan:3.9},FOOT={temple:[7.4,12],dargah:[9.6,9.6],choro:[11.8,7.8],bus:[10.6,4.6],tank:[6.4,6.4],deri:[6.6,8.8],masjid:[19,33],madhi:[5.7,5.4],pan:[3.4,2.8]};
function setB(b){const e=ED.h[b.key];Object.assign(b,b.o,{wk:0,door:null,tin:false,hide:false,sign:null});if(!e)return;
  if(e.t!=null){for(let i=0;i<e.t;i++){b.a+=Math.PI/2;[b.w,b.d]=[b.d,b.w]}if(e.t)b.yd=0}
  if(e.u==='shop')b.typ=2;else if(SIGN[e.u]){b.typ=5;b.sign=e.u}
  if(e.r!=null){b.typ=e.r?1:b.typ===2||b.typ===5?b.typ:0;b.tin=e.r===2}if(e.f)b.fl=e.f;if(e.c)b.col=rgb(e.c);if(e.k)b.wk=e.k;else if(e.c)b.wk=1;if(e.d)b.door=rgb(e.d);if(e.x)b.hide=true}
const signM=new Map();
function refresh(keys){const cs=new Set();for(const k of keys){const b=byKey.get(k);if(!b)continue;setB(b);cs.add(chunkOf(b.x,b.z));const o=signM.get(k);if(o){scene.remove(o);signM.delete(k)}
    if(b.sign&&!b.hide){const[t,f,c]=SIGN[b.sign],w=Math.min(b.w*.86,7.5),m=boardMesh(t,f,c,w,w*.13),z=-b.d/2-.1;m.position.set(b.x-z*Math.sin(b.a),b.y+b.fl*FH+.5,b.z+z*Math.cos(b.a));m.rotation.y=-b.a+Math.PI;scene.add(m);signM.set(k,m)}}
  for(const c of cs){for(const n of['m','mid','near'])if(c[n]){c[n].traverse(o=>o.geometry?.dispose());town.remove(c[n]);c[n]=null}const g=new G();c.b.forEach(b=>baseB(g,b));if(g.p.length){c.m=new THREE.Mesh(g.geo(),bmat);c.m.castShadow=c.m.receiveShadow=true;town.add(c.m)}}
  retag();save();lastKey.set(9,9,9)}
function save(){try{localStorage.setItem(KEY_,JSON.stringify(diff(ED,BAKED)))}catch{}}
function retag(){defB.forEach(o=>o.visible=!ED.p.bus);HB[1].off=!!ED.p.bus;placed.length=0;for(const k in ED.p){const p=ED.p[k],s=p.s||1;const F=FOOT[kindOf(k)];placed.push({x:p.x,z:p.z,a:p.a,w:F[0]*s*(p.sx||1),d:F[1]*s*(p.sz||1),big:F[1]>20})}
  for(let i=tags.length-1;i>=0;i--)if(tags[i].mine){tags[i].s.remove();tags.splice(i,1)}
  const add=(t,p)=>{const s=document.createElement('span');s.textContent=t;$('labels').append(s);tags.unshift({s,p,mine:true,w:0})};
  for(const k in ED.p)if(k!=='tank')add(nameOf(k),near([ED.p[k].x,ED.p[k].z],HT_[kindOf(k)]*(ED.p[k].s||1)));for(const k in ED.h){const e=ED.h[k],b=byKey.get(k);if(b&&!b.hide&&e.u&&e.u!=='house')add(KIND[e.u],new THREE.Vector3(b.x,b.y+b.fl*FH+3,b.z))}
  crP.set(1e9,0,0);lodP.set(1e9,0,0);$('mcount').textContent=(n=>n?`${n} ${n===1?'change':'changes'} of yours, saved in this browser.`:'Nothing changed yet.')((d=>Object.keys(d.h).length+Object.keys(d.p).length)(diff(ED,BAKED)))}
const remember=()=>{hist.push(JSON.stringify(ED));if(hist.length>60)hist.shift();$('mundo').disabled=false};
function restore(q){const ks=new Set([...Object.keys(ED.h),...Object.keys(q.h)]),ps=new Set([...Object.keys(ED.p),...Object.keys(q.p)]);ED=q;for(const k of ps)place(k);refresh(ks);show(null)}
// ---- picking
const ray=new THREE.Raycaster(),ring=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1)),new THREE.LineBasicMaterial({color:'#ffd34d',depthTest:false,transparent:true}));ring.renderOrder=9;ring.visible=false;scene.add(ring);
function pickAt(X,Y){ray.setFromCamera(new THREE.Vector2(X/W*2-1,1-Y/Hh*2),cam);const o=ray.ray.origin,d=ray.ray.direction,L=[];for(const c of chunks.values())if(c.m&&ray.ray.intersectsSphere(c.m.geometry.boundingSphere))L.push(c.m);const hb=ray.intersectObjects(L)[0],hp=ray.intersectObjects(Object.values(PM),true)[0];
  let t=0,gp=null;while(t<5000){t+=Math.max(.25,t*.004);const y=o.y+d.y*t;if(y<hgt(o.x+d.x*t,o.z+d.z*t)){gp=[o.x+d.x*t,o.z+d.z*t];break}}
  if(hp&&(!hb||hp.distance<hb.distance)&&hp.distance<t+3){let q=hp.object;while(q.parent&&!q.userData.kind)q=q.parent;return{p:q.userData.kind}}
  if(hb&&hb.distance<t+1){let best=null,bd=1e9;const{x,z}=hb.point;for(const c of chunks.values())if(Math.hypot(c.x-x,c.z-z)<CH)for(const b of c.b){if(b.hide)continue;const co=Math.cos(b.a),si=Math.sin(b.a),dx=x-b.x,dz=z-b.z,e=Math.max(Math.abs(dx*co+dz*si)-b.w/2,Math.abs(-dx*si+dz*co)-b.d/2);if(e<bd){bd=e;best=b}}if(best&&bd<1)return{b:best}}
  return gp?{g:gp}:null}
// ---- panel
const SW=['#ece8dd','#a9cbd6','#8fb9cf','#c6dbe0','#e4d3a4','#dfc0a8','#e2b5ad','#cfdcc0','#9fc4a8','#b9b2a6'],DW=['#5b7a90','#2f6f8f','#2f7a66','#7a5a3c','#8a3f2c','#b9bdbd'];
const opt=(n,L,v)=>`<fieldset><legend>${n}</legend><div class="row">${L.map(([k,t])=>`<button class="o" data-n="${n}" data-v="${k}" aria-pressed="${String(k)===String(v)}">${t}</button>`).join('')}</div></fieldset>`;
const sws=(n,L,v,id)=>`<fieldset><legend>${n}</legend><div class="row">${L.map(c=>`<button class="sw" data-n="${n}" data-v="${c}" aria-label="${n} ${c}" aria-pressed="${c===v}" style="background:${c}"></button>`).join('')}<label class="sw pickc">Other<input type="color" id="${id}" data-n="${n}" value="${v||L[0]}"></label></div></fieldset>`;
function show(q){sel=q;moving=null;ring.visible=false;const f=$('mform');if(!q){f.innerHTML='';$('mhint').textContent='Tap a building to say what it is, or tap empty ground to add something there.';return}
  if(q.b){const b=q.b,e=ED.h[b.key]||{};ring.visible=true;ring.position.set(b.x,b.y+(b.fl*FH+.6)/2,b.z);ring.rotation.y=-b.a;ring.scale.set(b.w+.7,b.fl*FH+1.6,b.d+.7);$('mhint').textContent='Set how this building really looks.';
    f.innerHTML=opt('What is it?',Object.entries(KIND),e.u||'house')+opt('Roof',[[0,'Flat'],[1,'Clay tile'],[2,'Tin sheet']],b.tin?2:b.typ===1?1:b.typ===6?'':0)+opt('Floors',[[1,1],[2,2],[3,3]],b.fl)+opt('Walls',[[1,'Plaster'],[2,'Cement block'],[3,'Brick'],[4,'Stone']],b.wk)+sws('Wall colour',SW,e.c,'cw')+sws('Door colour',DW,e.d,'cd')+`<div class="row"><button class="o" data-n="turn">Turn the front</button><button class="o" data-n="hide">Remove building</button><button class="o" data-n="reset">Undo this building</button></div>`}
  else if(q.p){const p=ED.p[q.p];const K=kindOf(q.p);$('mhint').textContent=nameOf(q.p);const F=FOOT[K],s=p.s||1;ring.visible=true;ring.position.set(p.x,hgt(p.x,p.z)+HT_[K]*s/2-1,p.z);ring.rotation.y=-p.a;ring.scale.set(F[0]*s*(p.sx||1)+.6,HT_[K]*s,F[1]*s*(p.sz||1)+.6);
    f.innerHTML=`<label class="rg">Turn<input type="range" id="ra" min="0" max="359" value="${Math.round((p.a/RAD%360+360)%360)}"></label><label class="rg">Size<input type="range" id="rs" min="40" max="200" value="${Math.round(s*100)}"></label>`+sws('Main colour',SW.slice(0,8).concat('#ffffff'),p.c,'cm')+sws('Second colour',['#d9622b','#2f7d5b','#6fa9bd','#c0392b','#e0a83a','#2a5f86'],p.t,'ct')+`<div class="row"><button class="o" data-n="move">Move it</button><button class="o" data-n="del">Remove it</button></div>`}
  else{$('mhint').textContent='What stands here?';ring.visible=true;ring.position.set(q.g[0],hgt(...q.g)+.6,q.g[1]);ring.rotation.y=0;ring.scale.set(5,1.2,5);f.innerHTML=`<div class="row">${MODEL.map(k=>`<button class="o" data-n="add" data-v="${k}">${KIND[k]}</button>`).join('')}</div><p>For the panchayat office, a school or a house, tap its building instead.</p>`}}
function put(n,v){const q=sel;if(!q)return;remember();
  const fresh=v=>{let i=v,n=2;while(ED.p[i])i=v+':'+n++;return i};if(q.g&&n==='add'){v=fresh(v);ED.p[v]={x:+q.g[0].toFixed(1),z:+q.g[1].toFixed(1),a:+Math.atan2(cam.position.x-q.g[0],-(cam.position.z-q.g[1])).toFixed(3),s:1};place(v);retag();save();lastKey.set(9,9,9);show({p:v});return}
  if(q.p){const p=ED.p[q.p];if(n==='del'){delete ED.p[q.p];drop(q.p);retag();save();lastKey.set(9,9,9);show(null);return}if(n==='move'){moving=q.p;$('mhint').textContent='Tap the right spot.';return}if(n==='Main colour')p.c=v;if(n==='Second colour')p.t=v;place(q.p);retag();save();show(q);return}
  if(q.b){const b=q.b,e=ED.h[b.key]=ED.h[b.key]||{};
    if(n==='What is it?'){if(v==='me')for(const k in ED.h)if(ED.h[k].u==='me')delete ED.h[k].u;if(MODEL.includes(v)){e.x=1;delete e.u;const F=FOOT[v],k=v;v=fresh(k);ED.p[v]={x:+b.x.toFixed(1),z:+b.z.toFixed(1),a:+b.a.toFixed(3),s:+clamp(Math.min(b.w/F[0],b.d/F[1]),.5,1.8).toFixed(2)};place(v);refresh([b.key]);show({p:v});return}
      v==='house'?delete e.u:e.u=v;if(SIGN[v]&&e.r==null)e.r=0}
    if(n==='Roof')e.r=+v;if(n==='Floors')e.f=+v;if(n==='Walls')e.k=+v;if(n==='Wall colour'){e.c=v;if(e.k>1)e.k=1}if(n==='Door colour')e.d=v;if(n==='turn')e.t=((e.t||0)+1)%4;if(n==='hide')e.x=1;if(n==='reset')delete ED.h[b.key];
    refresh([b.key]);show(n==='hide'?null:{b})}}
$('mform').onclick=e=>{const b=e.target.closest('button');if(b)put(b.dataset.n,b.dataset.v)};
$('mform').onchange=e=>{if(e.target.type==='color')put(e.target.dataset.n,e.target.value)};
$('mform').oninput=e=>{const t=e.target;if(!sel?.p||t.type!=='range')return;const p=ED.p[sel.p];if(!t.dataset.on){remember();t.dataset.on=1}if(t.id==='ra')p.a=t.value*RAD;else p.s=t.value/100;place(sel.p);retag();save();lastKey.set(9,9,9);ring.rotation.y=-p.a};
const mode=on=>{document.body.classList.toggle('match',on);if(!on)show(null);else{show(null);if(walk)endWalk();if(cam.position.distanceTo(ctl.target)>500)go({t:at(-240,140,2),az:350,el:42,d:190})}};
$('match').onclick=()=>mode(true);$('mdone').onclick=()=>mode(false);
$('mundo').onclick=()=>{if(hist.length)restore(JSON.parse(hist.pop()));$('mundo').disabled=!hist.length};
$('mclear').onclick=()=>{remember();restore(structuredClone(BAKED))};
$('mcopy').onclick=async()=>{const t='Fifad changes '+JSON.stringify(diff(ED,BAKED));const x=$('mtext');try{await navigator.clipboard.writeText(t);$('mcount').textContent='Copied. Paste it in the chat with Claude.'}catch{x.hidden=false;x.value=t;x.select();$('mcount').textContent='Select the text below, copy it, and paste it in the chat.'}};
let tap=null;canvas.addEventListener('pointerdown',e=>{tap=document.body.classList.contains('match')&&e.isPrimary?{x:e.clientX,y:e.clientY,t:e.timeStamp}:null});
canvas.addEventListener('pointerup',e=>{if(!tap||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>7||e.timeStamp-tap.t>600)return;const q=pickAt(e.clientX,e.clientY);if(!q)return;
  if(moving){const p=q.g||(q.b&&[q.b.x,q.b.z]);if(!p)return;const k=moving;ED.p[k].x=+p[0].toFixed(1);ED.p[k].z=+p[1].toFixed(1);place(k);retag();save();lastKey.set(9,9,9);show({p:k});return}show(q);$('panel').scrollTop=0});
for(const k in ED.p)place(k);refresh(Object.keys(ED.h));
let first=true;
if(location.hash==='#test'){window.__r={pickAt,show,put,get ED(){return ED},byKey,blds,cam,ctl,PL,posOf,go,frame,scene,renderer,at,startWalk,endWalk,hgt,LM,setT(h,day){live=false;simOff=dayStart(day||Date.now())+h*36e5-Date.now()},settle(v){fly=null;cam.position.copy(posOf(v));ctl.target.copy(v.t);cam.lookAt(v.t);cam.updateMatrixWorld();applyTime(now());const f=v3.copy(ctl.target).lerp(cam.position,.35).clone();for(let i=0;i<400&&stream(f,Math.max(0,cam.position.y-hgt(cam.position.x,cam.position.z)));i++);shadows(true);last=performance.now();frame(last+16)},V,near,stop(){renderer.setAnimationLoop(null)}}}
applyTime(now());{const f=v3.copy(ctl.target).clone();for(let i=0;i<14;i++)stream(f,60)}
say('Opening the village',98);await breathe();frame(performance.now());first=false;
$('load').style.opacity=0;setTimeout(()=>$('load').remove(),950);
if(!window.__r)renderer.setAnimationLoop(frame);
window.__ready=true;ctl.listenToKeyEvents(canvas);ctl.keyPanSpeed=22;
