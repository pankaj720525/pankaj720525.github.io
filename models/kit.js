// Shared tools for the detailed models: a mesh builder with rounded and organic shapes, one physically based
// material that knows paint, glass, chrome, rubber, cloth and skin, level-of-detail fleets of instances,
// and a small live shadow map for everything that moves. Models face +x, y is up, +z is their right-hand side.
export default function makeKit(A){
  const {THREE,patch,U,rgb,mul,clamp,lerp,small,scene,cam,renderer}=A;
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
    cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
  // surface kinds, stored per vertex and read by the shader
  const MAT={MATTE:0,PAINT:1,GLASS:2,CHROME:3,STEEL:4,RUBBER:5,CLOTH:6,SKIN:7,HAIR:8,LEATHER:9,WOOD:10,CANVAS:11,HEAD:12,TAIL:13,AMBER:14,RUST:15,MUD:16,PRINT:17,GLOW:18,STRAW:19};

  // ---------------------------------------------------------------- mesh builder
  class Obj{
    constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.t=[];this.i=[];this.M=new THREE.Matrix4();this.stack=[];this.rig=null;this.k={c:[200,200,200],mat:0,tint:0,bone:0,w:255}}
    // pen: colour (linear bytes from K.rgb, or a css string), MAT id, tint (0 none, 1 first instance colour, 2 second, 3 skin tone by seed), bone id for the module's bend(), weight 0..255
    pen(c,mat=0,tint=0,bone,w){this.k={c:typeof c==='string'?rgb(c):c,mat,tint,bone:bone??this.k.bone,w:w??this.k.w};return this}
    bone(b,w=255){this.k={...this.k,bone:b,w};return this}
    push(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){this.stack.push(this.M);this.M=this.M.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz)));return this}
    pushM(m){this.stack.push(this.M);this.M=this.M.clone().multiply(m);return this}
    pop(){this.M=this.stack.pop();return this}
    both(f){for(const s of[-1,1]){this.push(0,0,0,0,0,0,1,1,s);f(s);this.pop()}return this} // the same part on the left and the right
    v(p,n,u=0,v=0,c){const e=this.M.elements,k=this.k,q=c||k.c;
      this.p.push(e[0]*p[0]+e[4]*p[1]+e[8]*p[2]+e[12],e[1]*p[0]+e[5]*p[1]+e[9]*p[2]+e[13],e[2]*p[0]+e[6]*p[1]+e[10]*p[2]+e[14]);
      // inverse transpose for a rotation with per-axis scale
      const a=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],b=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],d=e[8]*e[8]+e[9]*e[9]+e[10]*e[10],x=n[0]/a,y=n[1]/b,z=n[2]/d,N=norm([e[0]*x+e[4]*y+e[8]*z,e[1]*x+e[5]*y+e[9]*z,e[2]*x+e[6]*y+e[10]*z]);
      this.n.push(N[0],N[1],N[2]);this.c.push(q[0],q[1],q[2]);if(this.rig){const g=this.rig(this.p.slice(-3));this.m.push(k.mat,k.tint,g[0],clamp(Math.round(g[1]*255),0,255))}else this.m.push(k.mat,k.tint,k.bone,k.w);this.t.push(u,v);return this.p.length/3-1}
    tri(a,b,c){this.i.push(a,b,c)}
    quad(A_,B,C,D,n,uv){n??=norm(cross(sub(B,A_),sub(C,A_)));const u=uv||[[0,0],[1,0],[1,1],[0,1]],k=this.v(A_,n,...u[0]);this.v(B,n,...u[1]);this.v(C,n,...u[2]);this.v(D,n,...u[3]);this.i.push(k,k+1,k+2,k,k+2,k+3);return this}
    // surface from fn(u,v)->[x,y,z] with u,v in 0..1; smooth normals; wrap closes it along u; out is a point the surface should face away from
    grid(fn,nu,nv,{wrap=false,col,out}={}){const P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(fn(wrap&&i===nu?0:i/nu,j/nv));
      const W=nu+1,N=P.map(()=>[0,0,0]),T=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*W+i,b=a+1,c=a+W+1,d=a+W;for(const t of[[a,b,c],[a,c,d]]){const f=cross(sub(P[t[1]],P[t[0]]),sub(P[t[2]],P[t[0]]));if(len(f)<1e-12)continue;for(const q of t)N[q]=add(N[q],f);T.push(t)}}
      if(wrap)for(let j=0;j<=nv;j++){const a=j*W,b=a+nu,s=add(N[a],N[b]);N[a]=N[b]=s}
      // rows that shrink to a point share one normal
      for(const j of[0,nv]){let l=0,s=[0,0,0];for(let i=0;i<nu;i++)l+=len(sub(P[j*W+i],P[j*W+i+1]));if(l<1e-5){for(let i=0;i<=nu;i++)s=add(s,N[j*W+i]);for(let i=0;i<=nu;i++)N[j*W+i]=s}}
      let sg=1;if(out){let s=0;P.forEach((p,i)=>s+=dot(norm(N[i]),sub(p,out)));sg=s<0?-1:1}
      const k=this.p.length/3;P.forEach((p,i)=>this.v(p,norm(mul(N[i],sg)),(i%W)/nu,Math.floor(i/W)/nv,col&&col((i%W)/nu,Math.floor(i/W)/nv)));for(const t of T)this.i.push(k+t[0],k+t[1],k+t[2]);return this}
    // skin over rings of points (all the same length, going round); cap: close the first and last ring
    loft(rings,{cap=true,col,closed=true}={}){const n=rings[0].length,m=rings.length,cen=r=>r.reduce((s,p)=>add(s,p,1/r.length),[0,0,0]),C=cen(rings.map(cen));
      this.grid((u,v)=>rings[Math.round(v*(m-1))][Math.round(u*(closed?n:n-1))%n],closed?n:n-1,m-1,{wrap:closed,col,out:C});
      if(cap)for(const[r,o]of[[rings[0],rings[1]],[rings[m-1],rings[m-2]]]){const c=cen(r),d=sub(c,cen(o)),N=norm(d),k=this.v(c,N,.5,.5,col&&col(.5,r===rings[0]?0:1));r.forEach((p,i)=>this.v(p,N,.5,.5,col&&col(i/n,r===rings[0]?0:1)));for(let i=0;i<n;i++)this.i.push(k,k+1+i,k+1+(i+1)%n)}return this}
    // round bar along a path; r is a number or fn(t); smooth: pass the path through a spline first
    tube(path,r,seg=8,{cap=true,smooth=0,col,flat=1}={}){let P=path;if(smooth){const c=new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(...p)));P=c.getPoints(smooth).map(v=>[v.x,v.y,v.z])}
      const R=typeof r==='function'?r:()=>r,m=P.length;let t0=norm(sub(P[1],P[0])),a=norm(cross(t0,Math.abs(t0[1])>.9?[1,0,0]:[0,1,0]));const rings=[],N=[];
      for(let j=0;j<m;j++){const t=norm(sub(P[Math.min(j+1,m-1)],P[Math.max(j-1,0)]));a=norm(sub(a,mul(t,dot(a,t))));const b=cross(t,a),q=R(j/(m-1)),r_=[],n_=[];for(let i=0;i<=seg;i++){const w=i/seg*6.283185,c=Math.cos(w),s=Math.sin(w)*flat,d=add(mul(a,c),b,s);r_.push(add(P[j],d,q));n_.push(norm(add(mul(a,c*flat),b,Math.sin(w))))}rings.push(r_);N.push(n_)}
      const k=this.p.length/3,W=seg+1;rings.forEach((r_,j)=>r_.forEach((p,i)=>this.v(p,N[j][i],i/seg,j/(m-1),col&&col(i/seg,j/(m-1)))));for(let j=0;j<m-1;j++)for(let i=0;i<seg;i++){const q=k+j*W+i;this.i.push(q,q+W,q+1,q+1,q+W,q+W+1)}
      if(cap)for(const[j,s]of[[0,-1],[m-1,1]]){const t=mul(norm(sub(P[Math.min(j+1,m-1)],P[Math.max(j-1,0)])),s),c=this.v(P[j],t);for(let i=0;i<seg;i++)this.v(rings[j][i],t);for(let i=0;i<seg;i++)this.i.push(c,c+1+i,c+1+(i+1)%seg)}return this}
    bar(a,b,r,seg=7){return this.tube([a,b],r,seg)}
    // turned shape: pr is [radius,height] pairs along the axis; corners sharper than crease stay sharp
    lathe(pr,seg,{axis='y',x=0,y=0,z=0,crease=.75,arc=6.283185,start=0,col}={}){const m=pr.length,S=[];for(let j=0;j<m-1;j++){const dr=pr[j+1][0]-pr[j][0],dy=pr[j+1][1]-pr[j][1],l=Math.hypot(dr,dy)||1;S.push([dy/l,-dr/l])}
      const at=(r,h,an)=>{const c=Math.cos(an),s=Math.sin(an);return axis==='y'?[x+r*c,y+h,z+r*s]:axis==='x'?[x+h,y+r*c,z+r*s]:[x+r*c,y+r*s,z+h]},dir=(q,an)=>{const c=Math.cos(an),s=Math.sin(an);return axis==='y'?[q[0]*c,q[1],q[0]*s]:axis==='x'?[q[1],q[0]*c,q[0]*s]:[q[0]*c,q[0]*s,q[1]]};
      const av=(a,b)=>{if(!a)return b;if(!b)return a;if(a[0]*b[0]+a[1]*b[1]<crease)return null;const q=[a[0]+b[0],a[1]+b[1]],l=Math.hypot(...q)||1;return[q[0]/l,q[1]/l]};
      for(let j=0;j<m-1;j++){const n0=av(S[j-1],S[j])||S[j],n1=av(S[j],S[j+1])||S[j],k=this.p.length/3;if(Math.hypot(pr[j+1][0]-pr[j][0],pr[j+1][1]-pr[j][1])<1e-6)continue;for(const[q,n,h]of[[pr[j],n0,j],[pr[j+1],n1,j+1]])for(let i=0;i<=seg;i++){const an=start+i/seg*arc;this.v(at(q[0],q[1],an),dir(n,an),i/seg,h/(m-1),col&&col(i/seg,h/(m-1)))}
        for(let i=0;i<seg;i++){const q=k+i,e=q+seg+1;this.i.push(q,e,q+1,q+1,e,e+1)}}return this}
    ell(x,y,z,rx,ry,rz,su=14,sv=10){const k=this.p.length/3;for(let j=0;j<=sv;j++)for(let i=0;i<=su;i++){const t=j/sv*Math.PI,q=i/su*6.283185,X=Math.sin(t)*Math.cos(q),Y=Math.cos(t),Z=Math.sin(t)*Math.sin(q);this.v([x+X*rx,y+Y*ry,z+Z*rz],norm([X/rx,Y/ry,Z/rz]),i/su,j/sv)}for(let j=0;j<sv;j++)for(let i=0;i<su;i++){const q=k+j*(su+1)+i,e=q+su+1;this.i.push(q,q+1,e,q+1,e+1,e)}return this}
    // box with rounded edges; y is the bottom, x and z the middle; r edge radius, s segments in the rounding
    rbox(x,y,z,w,h,d,r=.02,s=2){const H=[w/2,h/2,d/2],C=[x,y+h/2,z];r=Math.min(r,...H);if(r<=0)s=0;const L=q=>{const o=[];if(!s)return[-q,q];for(let i=0;i<=s;i++)o.push(-q+r*(i/s));for(let i=0;i<=s;i++)o.push(q-r+r*(i/s));return o};
      for(let ax=0;ax<3;ax++)for(const sg of[-1,1]){const b=(ax+1)%3,c=(ax+2)%3,A1=L(H[b]),A2=L(H[c]),k=this.p.length/3;for(const q of A2)for(const p of A1){const e=[0,0,0];e[ax]=sg*H[ax];e[b]=p;e[c]=q;const I=e.map((v,i)=>clamp(v,-H[i]+r,H[i]-r)),D=s?norm(sub(e,I)):[0,0,0];if(!s)D[ax]=sg;const P=s?add(I,D,r):e;this.v(add(C,P),D,p/(2*H[b])+.5,q/(2*H[c])+.5)}
        const W=A1.length;for(let j=0;j<A2.length-1;j++)for(let i=0;i<W-1;i++){const q=k+j*W+i;this.i.push(q,q+1,q+W+1,q,q+W+1,q+W)}}return this}
    box(x,y,z,w,h,d){return this.rbox(x,y,z,w,h,d,0,0)}
    // organic solid: f(x,y,z) is a signed distance; meshed on a grid of the given step. pen(x,y,z,n) may return a pen {c,mat,tint,bone,w,uv} for each point
    sdf(f,lo,hi,step,pen){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/step)+1),[nx,ny,nz]=n,V=new Float32Array(nx*ny*nz),ix=(i,j,k)=>i+nx*(j+ny*k);
      for(let K_=0;K_<nz;K_+=4)for(let J=0;J<ny;J+=4)for(let I=0;I<nx;I+=4){const c=f(lo[0]+(I+1.5)*step,lo[1]+(J+1.5)*step,lo[2]+(K_+1.5)*step),far=Math.abs(c)>step*5.2; // blocks well away from the surface need no closer look
        for(let k=K_;k<Math.min(K_+4,nz);k++)for(let j=J;j<Math.min(J+4,ny);j++)for(let i=I;i<Math.min(I+4,nx);i++)V[ix(i,j,k)]=far?c:f(lo[0]+i*step,lo[1]+j*step,lo[2]+k*step)}
      const id=new Int32Array(nx*ny*nz).fill(-1),P=[],T=[],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
      for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;const q=[];for(let c=0;c<8;c++){const v=V[ix(i+(c&1),j+(c>>1&1),k+(c>>2))];q.push(v);if(v<0)m|=1<<c}if(!m||m===255)continue;let s=[0,0,0],e=0;for(const[a,b]of E){if((q[a]<0)===(q[b]<0))continue;const t=q[a]/(q[a]-q[b]);s=add(s,[lerp(a&1,b&1,t),lerp(a>>1&1,b>>1&1,t),lerp(a>>2,b>>2,t)]);e++}id[ix(i,j,k)]=P.length;P.push([lo[0]+(i+s[0]/e)*step,lo[1]+(j+s[1]/e)*step,lo[2]+(k+s[2]/e)*step])}
      const Q=(a,b,c,d)=>{if(a<0||b<0||c<0||d<0)return;T.push([a,b,c],[a,c,d])};for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=V[ix(i,j,k)]<0;if(o!==V[ix(i+1,j,k)]<0)Q(id[ix(i,j,k)],id[ix(i,j-1,k)],id[ix(i,j-1,k-1)],id[ix(i,j,k-1)]);if(o!==V[ix(i,j+1,k)]<0)Q(id[ix(i,j,k)],id[ix(i-1,j,k)],id[ix(i-1,j,k-1)],id[ix(i,j,k-1)]);if(o!==V[ix(i,j,k+1)]<0)Q(id[ix(i,j,k)],id[ix(i-1,j,k)],id[ix(i-1,j-1,k)],id[ix(i,j-1,k)])}
      const h=step*.6,N=P.map(p=>norm([f(p[0]+h,p[1],p[2])-f(p[0]-h,p[1],p[2]),f(p[0],p[1]+h,p[2])-f(p[0],p[1]-h,p[2]),f(p[0],p[1],p[2]+h)-f(p[0],p[1],p[2]-h)])),K0=this.k,pk=P.map((p,i)=>pen&&pen(p[0],p[1],p[2],N[i])||K0),seen=new Map();
      const put=(i,k)=>{const q=k.mat*4096+k.tint*1024+(k.bone||0),key=i*1048576+q;let r=seen.get(key);if(r===undefined){this.k={...pk[i],mat:k.mat,tint:k.tint,bone:k.bone};if(pk[i].mat!==k.mat||pk[i].tint!==k.tint)this.k.c=k.c;if(pk[i].bone!==k.bone)this.k.w=k.w;r=this.v(P[i],N[i],...(pk[i].uv||[0,0]));seen.set(key,r)}return r};
      for(const t of T){const[a,b,c]=t.map(i=>pk[i]),same=(p,q)=>p.mat===q.mat&&p.tint===q.tint&&p.bone===q.bone,k=same(b,c)?b:a;this.i.push(put(t[0],k),put(t[1],k),put(t[2],k))}this.k=K0;return this}
    // put a finished piece in place, with this builder's position, bones and rig
    stamp(s){const k0=this.k,b=this.p.length/3;for(let i=0;i<s.p.length/3;i++){const a=i*3,m=i*4;this.k={c:[s.c[a],s.c[a+1],s.c[a+2]],mat:s.m[m],tint:s.m[m+1],bone:k0.bone,w:k0.w};this.v([s.p[a],s.p[a+1],s.p[a+2]],[s.n[a],s.n[a+1],s.n[a+2]],s.t[i*2],s.t[i*2+1])}for(const i of s.i)this.i.push(b+i);this.k=k0;return this}
    get tris(){return this.i.length/3}
    geo(){const g=new THREE.BufferGeometry(),{p,n,i}=this;for(let t=0;t<i.length;t+=3){const a=i[t]*3,b=i[t+1]*3,c=i[t+2]*3,e=[p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],f=[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]],N=cross(e,f);if(N[0]*(n[a]+n[b]+n[c])+N[1]*(n[a+1]+n[b+1]+n[c+1])+N[2]*(n[a+2]+n[b+2]+n[c+2])<0){const q=i[t+1];i[t+1]=i[t+2];i[t+2]=q}}
      const N4=new Int8Array(p.length/3*4),C4=new Uint8Array(p.length/3*4).fill(255);for(let q=0;q<p.length/3;q++)for(let j=0;j<3;j++){N4[q*4+j]=Math.round(clamp(n[q*3+j],-1,1)*127);C4[q*4+j]=clamp(Math.round(this.c[q*3+j]),0,255)}
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(N4,4,true));g.setAttribute('color',new THREE.BufferAttribute(C4,4,true));g.setAttribute('aM',new THREE.BufferAttribute(Uint8Array.from(this.m),4));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.t,2));
      g.setIndex(p.length/3>65535?new THREE.BufferAttribute(new Uint32Array(i),1):new THREE.BufferAttribute(new Uint16Array(i),1));g.computeBoundingSphere();return g}
  }
  // ring of points for loft(): an ellipse in the plane across `dir` ('x','y' or 'z'), pow>2 makes it boxier
  const ring=(c,a,b,n=16,{dir='y',pow=2,rot=0}={})=>{const o=[];for(let i=0;i<n;i++){const t=i/n*6.283185,C=Math.cos(t),S=Math.sin(t),e=2/pow,u=Math.sign(C)*Math.pow(Math.abs(C),e)*a,v=Math.sign(S)*Math.pow(Math.abs(S),e)*b,U_=u*Math.cos(rot)-v*Math.sin(rot),W=u*Math.sin(rot)+v*Math.cos(rot);o.push(dir==='y'?[c[0]+U_,c[1],c[2]+W]:dir==='x'?[c[0],c[1]+W,c[2]+U_]:[c[0]+U_,c[1]+W,c[2]])}return o};
  // signed distance pieces for sdf()
  const SD={cap:(p,a,b,r0,r1=r0)=>{const pa=sub(p,a),ba=sub(b,a),h=clamp(dot(pa,ba)/dot(ba,ba),0,1);return len(sub(pa,mul(ba,h)))-lerp(r0,r1,h)},ell:(p,c,r)=>{const q=[(p[0]-c[0])/r[0],(p[1]-c[1])/r[1],(p[2]-c[2])/r[2]],k0=len(q),k1=len([q[0]/r[0],q[1]/r[1],q[2]/r[2]]);return k1<1e-9?-Math.min(...r):k0*(k0-1)/k1},box:(p,c,h,r=0)=>{const q=[0,1,2].map(i=>Math.abs(p[i]-c[i])-h[i]+r);return len(q.map(v=>Math.max(v,0)))+Math.min(Math.max(...q),0)-r},smin:(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},smax:(a,b,k)=>-SD.smin(-a,-b,k)};

  // ---------------------------------------------------------------- the material
  const VD='attribute vec4 aM,iA,iB;flat varying vec4 vM;varying vec3 vO;varying vec2 vQ;flat varying vec4 vA;flat varying float vSd;\nvec2 rot2(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}\n';
  const NOBEND='void bend(inout vec3 p,inout vec3 n){}';
  const FD=`flat varying vec4 vM;varying vec3 vO;varying vec2 vQ;flat varying vec4 vA;flat varying float vSd;uniform sampler2D tPrint;
vec3 around(vec3 d){float a=atan(d.z,d.x),h=.05+.10*vn(vec2(a*4.,1.))+.05*vn(vec2(a*13.,4.));vec3 g=vec3(.30,.255,.195)*(uHor*.42+uKeyC*max(uKey.y,0.)*.5+uLampG);vec3 f=vec3(.10,.115,.07)*(uHor*.6+uKeyC*.25);vec3 s=sky(vec3(d.x,max(d.y,.01),d.z));s=mix(vec3(dot(s,vec3(.3,.5,.2))),s,.55);return mix(mix(g,f,smoothstep(-.12,.0,d.y)),s,smoothstep(h-.03,h+.03,d.y));}`.replace('uLampG','vec3(.02)*uN');
  const FM=(own)=>`
int mt=int(vM.x+.5);vec3 col=diffuseColor.rgb;float refl_=0.,coat_=0.;vec3 f0_=vec3(.04);float dust_=0.,cloth_=0.;vec3 gN=normalize(cross(dFdx(vW),dFdy(vW)));float px=length(fwidth(vO));float fine=1.-smoothstep(.003,.02,px);
if(mt==1){rough_=.34;refl_=1.;coat_=1.;dust_=.55*smoothstep(1.1,.15,vO.y)*(.5+.5*vn(vO.xz*3.+vO.y*2.));}
else if(mt==2){rough_=.08;refl_=1.;coat_=1.;dust_=.12;}
else if(mt==3){rough_=.2;metal_=1.;refl_=1.;f0_=col;}
else if(mt==4){rough_=.45;metal_=.85;refl_=.45;f0_=col;col*=.85+.3*vn(vO.xy*31.+vO.z*17.);}
else if(mt==5){rough_=.88;dust_=.45;}
else if(mt==6){rough_=.95;cloth_=1.;float wv_=sin(vO.x*900.)*sin(vO.y*900.);col*=.8+.1*vn(vO.xy*14.+vO.z*11.)+.03*wv_*(1.-smoothstep(.0004,.0016,px));}
else if(mt==7){rough_=.56;col*=.93+.12*vn(vO.xy*38.+vO.z*29.);refl_=.12;}
else if(mt==8){rough_=.5;col*=.7+.6*vn(vec2(atan(vO.z,vO.x)*26.,vO.y*9.));refl_=.15;}
else if(mt==9){rough_=.5;refl_=.35;col*=.88+.2*vn(vO.xz*60.);}
else if(mt==10){vec2 w=vec2(vO.x+vO.z*.37,vO.y+vO.z)*.9;vec4 T=tx(9.,w,dFdx(w),dFdy(w));col*=.45+.75*T.r;rough_=.8;}
else if(mt==11){rough_=.86;col*=.8+.32*fbm(vO.xz*2.6+vO.y*2.);refl_=.1;}
else if(mt==12){rough_=.1;refl_=1.;coat_=1.;col*=mix(.34+.3*smoothstep(.2,.8,vn(vec2(vO.z*70.,vO.y*9.))),1.,uN);emi_+=vec3(1.,.95,.8)*uN*2.4;}
else if(mt==13){rough_=.2;refl_=.8;coat_=1.;emi_+=col*uN*1.8;}
else if(mt==14){rough_=.2;refl_=.8;coat_=1.;emi_+=col*uN*.25;}
else if(mt==15){float r=fbm(vO.xy*5.+vO.z*3.);rough_=.85;col=mix(col,vec3(.2,.085,.04)*(.6+.8*vn(vO.xy*23.+vO.z*19.)),smoothstep(.36,.62,r));}
else if(mt==16){rough_=1.;col*=.7+.6*vn(vO.xz*9.);}
else if(mt==17||mt==18){vec4 P=texture2D(tPrint,vQ);col*=P.rgb;rough_=.5;refl_=.4;coat_=1.;if(mt==18)emi_+=col*uN*1.1;}
else if(mt==19){rough_=1.;col*=.62+.75*vn(vec2(vO.x*7.+vO.z*5.,vO.y*60.))*(.6+.5*vn(vO.xz*31.));}
${own}
if(cloth_>.0){bu_=vec2(vO.x+vO.z,vO.y);vec2 cp=bu_*vec2(17.,6.)+vO.zx*2.;float c0=vn(cp)+.45*vn(cp*2.3+4.);bn_=vec2(vn(cp+vec2(.3,0.))+.45*vn(cp*2.3+4.+vec2(.7,0.))-c0,vn(cp+vec2(0.,.3))+.45*vn(cp*2.3+4.+vec2(0.,.7))-c0)*.95*cloth_*(1.-smoothstep(.004,.03,px));col*=.93+.09*c0;}
col=mix(col,vec3(.33,.275,.205),dust_*.6);rough_=mix(rough_,.92,dust_);refl_*=1.-.75*dust_;diffuseColor.rgb=col;`;
  const EM=`{vec3 wn=inverseTransformDirection(normal,viewMatrix),vd=normalize(vW-cameraPosition),rd=reflect(vd,wn);float fr=pow(1.-max(dot(-vd,wn),0.),5.);
vec3 F=metal_>.5?mix(f0_,vec3(1.),fr*.6):vec3(coat_>.5?.045+.75*fr:.03+.25*fr);float up=smoothstep(-.05,.5,vW.y-gH(vW));totalEmissiveRadiance+=around(rd)*F*refl_*(.55+.45*up)*(1.-.5*rough_);
if(mt==7)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.42,.25)*uKeyC*.16*pow(1.-abs(dot(wn,-vd)),2.);
if(mt==6)totalEmissiveRadiance+=diffuseColor.rgb*(uHor*.5+uKeyC*.12)*pow(1.-abs(dot(wn,-vd)),3.)*.5;}`;
  const white=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.colorSpace=THREE.SRGBColorSpace;white.needsUpdate=true;
  // key: unique name. bend: GLSL "void bend(inout vec3 p,inout vec3 n){...}" with aM (kind,tint,bone,weight 0..255), iA (four free instance values), iB.w (seed 0..1), uT (seconds), rot2().
  // fd: GLSL functions; fm: GLSL run after the built-in kinds, may change col, rough_, metal_, refl_, coat_, dust_, cloth_ (depth of folds), emi_ (light given off), using vO (model position), vQ (uv), mt, vM, vA (=iA), vSd (seed), px, fine, vn(), fbm(), hs(), uN (night 0..1)
  // print: texture for MAT.PRINT and MAT.GLOW. clear: see-through, for window glass
  function objMat({key,bend=NOBEND,fd='',fm='',print=white,clear=false}){
    const P={tPrint:{value:print}},m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,...(clear?{transparent:true,depthWrite:false,opacity:.3}:{})});
    patch(m,{key:'obj-'+key+(clear?'-c':''),uniforms:P,vd:VD+bend,ao:.5,fd:FD+fd,fm:FM(fm),em:EM+(clear?'diffuseColor.a=clamp(.16+max(max(totalEmissiveRadiance.r,totalEmissiveRadiance.g),totalEmissiveRadiance.b)*1.1,.1,.92);':''),
      vm:`transformed=p_;vM=aM;vO=position;vQ=uv_();vA=iA;vSd=iB.w;
#ifdef USE_INSTANCING_COLOR
vColor.rgb=color.rgb;if(aM.y>.5&&aM.y<1.5)vColor.rgb*=instanceColor.rgb;else if(aM.y>1.5&&aM.y<2.5)vColor.rgb*=iB.rgb;else if(aM.y>2.5)vColor.rgb*=mix(vec3(.62,.56,.52),vec3(1.3,1.25,1.2),fract(iB.w*7.31));
#endif`});
    const inner=m.onBeforeCompile;m.onBeforeCompile=s=>{inner(s);s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec3 p_=position;bend(p_,objectNormal);').replace('void main() {','vec2 uv_(){return uv;}\nvoid main() {')};
    if(!clear){m.depth=new THREE.ShaderMaterial({uniforms:{uT:U.uT},side:THREE.DoubleSide,colorWrite:false,vertexShader:'attribute vec4 aM,iA,iB;uniform float uT;\nvec2 rot2(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}\n'+bend+'\nvoid main(){vec3 p=position,n=normal;bend(p,n);vec4 q=vec4(p,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\ngl_Position=projectionMatrix*viewMatrix*modelMatrix*q;}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});m.clear=()=>objMat({key,bend,fd,fm,print,clear:true})}
    return m}
  const plainDepth=new THREE.ShaderMaterial({side:THREE.DoubleSide,colorWrite:false,vertexShader:'void main(){vec4 q=vec4(position,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\ngl_Position=projectionMatrix*viewMatrix*modelMatrix*q;}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});

  // ---------------------------------------------------------------- live shadows of moving things
  const DS=small?1024:2048,dyn={list:[],cam:new THREE.OrthographicCamera(-1,1,1,-1,1,600),rt:new THREE.WebGLRenderTarget(DS,DS,{depthTexture:new THREE.DepthTexture(DS,DS,THREE.UnsignedIntType),generateMipmaps:false})};
  dyn.cam.layers.set(1);U.uDyn.value=dyn.rt.depthTexture;
  dyn.add=m=>{m.layers.enable(1);dyn.list.push(m);return m};
  const X3=new THREE.Vector3(),Y3=new THREE.Vector3(),Z3=new THREE.Vector3(),C3=new THREE.Vector3();
  dyn.render=(focus,dist,key,on)=>{U.uDynP.value.x=on?1:0;if(!on)return;const R=clamp(dist*.85,16,small?70:130),c=dyn.cam;Z3.copy(key);Z3.y=Math.max(Z3.y,.07);Z3.normalize();X3.set(0,1,0).cross(Z3).normalize();Y3.crossVectors(Z3,X3);
    const t=2*R/DS,a=Math.round(focus.dot(X3)/t)*t,b=Math.round(focus.dot(Y3)/t)*t;C3.copy(X3).multiplyScalar(a).addScaledVector(Y3,b).addScaledVector(Z3,focus.dot(Z3));c.left=c.bottom=-R;c.right=c.top=R;c.updateProjectionMatrix();c.position.copy(C3).addScaledVector(Z3,300);c.up.copy(Y3);c.lookAt(C3);c.updateMatrixWorld();
    U.uDynM.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);U.uDynP.value.y=1/DS;U.uDynP.value.z=t;
    const old=renderer.getRenderTarget(),sw=[];for(const m of dyn.list)if(m.visible&&m.count!==0){sw.push(m,m.material);m.material=m.material.depth||plainDepth}renderer.setRenderTarget(dyn.rt);renderer.clear(true,true,false);renderer.render(scene,c);for(let i=0;i<sw.length;i+=2)sw[i].material=sw[i+1];renderer.setRenderTarget(old)};

  // ---------------------------------------------------------------- many copies, detailed near the viewer and simple far away
  const FR=new THREE.Frustum(),SP=new THREE.Sphere(),PM4=new THREE.Matrix4();let eye=new THREE.Vector3();
  const look=()=>{cam.updateMatrixWorld();eye.copy(cam.position);FR.setFromProjectionMatrix(PM4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))};
  class Fleet{ // lods: [{geo,glass,dist,max}] nearest first; the last one takes everything beyond. make:()=>({geo,glass}) builds a level the first time somebody comes near
    constructor(mat,lods,n,{shadow=true,rad=1.2,far=1600}={}){this.rad=rad;this.far=far;this.L=lods.map((l,i)=>{const N=i===lods.length-1?n:Math.min(n,l.max||n),A={M:new THREE.InstancedBufferAttribute(new Float32Array(N*16),16),C:new THREE.InstancedBufferAttribute(new Float32Array(N*3),3),a:new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),b:new THREE.InstancedBufferAttribute(new Float32Array(N*4),4)};for(const k in A)A[k].setUsage(THREE.DynamicDrawUsage);
        const mk=(g,m)=>{g.setAttribute('iA',A.a);g.setAttribute('iB',A.b);const q=new THREE.InstancedMesh(g,m,1);q.instanceMatrix=A.M;q.instanceColor=A.C;q.count=0;q.frustumCulled=false;q.receiveShadow=true;scene.add(q);return q},last=i===lods.length-1,o={m:null,A,N,n:0,want:false,dist:last?1e9:l.dist,build:()=>{const r=l.make?l.make():l;o.m=[mk(r.geo,mat)];o.want=false;if(shadow)dyn.add(o.m[0]);if(r.glass){const q=mk(r.glass,this.gm??=mat.clear());q.renderOrder=2.5;o.m.push(q)}}};if(last||!l.make)o.build();return o});Fleet.all.push(this)}
    begin(){for(const l of this.L)l.n=0}
    // M: Matrix4; c1,c2: THREE.Color; seed 0..1; a: four values for the shader
    put(M,c1,c2,seed,a0=0,a1=0,a2=0,a3=0){const e=M.elements;SP.center.set(e[12],e[13]+1,e[14]);SP.radius=this.rad*2;const d=SP.center.distanceTo(eye);if(d>this.far||d>70&&!FR.intersectsSphere(SP))return;let q=null;for(const l of this.L)if(d<l.dist&&l.n<l.N){if(!l.m){l.want=true;continue}q=l;break}if(!q)return;const i=q.n++,A=q.A;A.M.array.set(e,i*16);A.C.array.set([c1.r,c1.g,c1.b],i*3);A.a.array.set([a0,a1,a2,a3],i*4);A.b.array.set([c2.r,c2.g,c2.b,seed],i*4)}
    end(){for(const l of this.L){if(!l.m)continue;for(const m of l.m)m.count=l.n;if(l.n)for(const k in l.A){l.A[k].clearUpdateRanges();l.A[k].addUpdateRange(0,l.n*l.A[k].itemSize);l.A[k].needsUpdate=true}}}
  }

  Fleet.all=[];
  // builds one model that somebody has come near to; true if there was one
  const fetchModel=()=>{for(const f of Fleet.all)for(let i=f.L.length;i--;)if(f.L[i].want){f.L[i].build();return true}return false};

  // ---------------------------------------------------------------- where the joints of a person are
  // two-bone reach from a to b; hint is the direction the elbow or knee points
  const reach=(a,b,l1,l2,hint)=>{let d=sub(b,a),L=len(d);const mx=(l1+l2)*.998;if(L>mx){b=add(a,d,mx/L);d=sub(b,a);L=mx}const u=norm(d),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),v=norm(sub(hint,mul(u,dot(hint,u))));return[add(add(a,u,x),v,h),b]};
  // joints for somebody sitting, riding or driving. hip: seat point; lean: forward tilt in radians; hands and feet: [left,right] targets; knee: how far the knees open sideways
  function seat({hip,lean=.08,hands,feet,turn=0,scale=1,knee=.12,look=0}){const s=scale,f=[Math.cos(turn),0,Math.sin(turn)],r=[-Math.sin(turn),0,Math.cos(turn)],up=norm(add([0,1,0],f,Math.tan(lean))),pt=(b,a,c)=>add(add(b,up,a*s),r,c*s),neck=pt(hip,.52,0),J={hip,f,r,up,s,look,chest:pt(hip,.3,0),neck,head:add(neck,norm(add(up,[0,1,0],2)),.14*s),sh:[pt(hip,.46,-.185),pt(hip,.46,.185)],hj:[pt(hip,.02,-.095),pt(hip,.02,.095)],el:[],ha:[],kn:[],fo:[]};
    [-1,1].forEach((q,i)=>{const[e,h]=reach(J.sh[i],hands[i],.285*s,.265*s,add(add(mul(r,q*.7),[0,-1,0]),f,-.35)),[k,o]=reach(J.hj[i],feet[i],.43*s,.42*s,add(add(f,[0,1,0],.6),r,q*knee));J.el.push(e);J.ha.push(h);J.kn.push(k);J.fo.push(o)});return J}
  return{...A,MAT,Obj,ring,SD,objMat,Fleet,fetchModel,dyn,look,seat,reach,v3:{sub,add,dot,cross,len,norm,mix:mix3},seeded:s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296};
}
