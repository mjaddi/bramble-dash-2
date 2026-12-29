// Bramble Dash 2 art toolkit.
// Every sprite is drawn here as real pixels, then saved as PNG image files by build.mjs.
// Shapes are shaded with one light source (top-left) and 4-tone, hue-shifted colour ramps,
// then given a coloured outline, following the pixel-art-sprites guidance.

// ---------- colour ----------
export function hex(c){c=c.replace('#','');if(c.length===3)c=[...c].map(v=>v+v).join('');return parseInt(c,16);}
export const rgbOf=n=>[(n>>16)&255,(n>>8)&255,n&255];
export const intOf=(r,g,b)=>((r&255)<<16)|((g&255)<<8)|(b&255);
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0;const l=(mx+mn)/2;
 if(mx!==mn){const d=mx-mn;s=l>0.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;}return[h,s,l];}
function hsl2rgb(h,s,l){h=(((h%360)+360)%360)/360;if(s===0){const v=Math.round(l*255);return[v,v,v];}
 const q=l<0.5?l*(1+s):l+s-l*s,p=2*l-q;const f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p;};
 return[f(h+1/3),f(h),f(h-1/3)].map(v=>Math.round(v*255));}
const towardH=(h,t,a)=>{const d=((t-h+540)%360)-180;return h+Math.sign(d)*Math.min(Math.abs(d),a);};
export function shift(c,{dl=0,lmul=1,hueT=250,ha=0,ds=0}={}){let[h,s,l]=rgb2hsl(...rgbOf(c));if(s<0.05){h=hueT;s=Math.max(s,0.08);}
 h=towardH(h,hueT,ha);s=Math.min(1,Math.max(0,s+ds));l=Math.min(1,Math.max(0,l*lmul+dl));return intOf(...hsl2rgb(h,s,l));}
export const darker=(c,k=0.72)=>shift(c,{lmul:k,hueT:250,ha:9,ds:0.02});
export const lighter=(c,k=0.42)=>{const[h,s,l]=rgb2hsl(...rgbOf(c));return shift(c,{dl:(1-l)*k,hueT:55,ha:12,ds:-0.04});};
export function mix(a,b,t){const A=rgbOf(a),B=rgbOf(b);return intOf(...A.map((v,i)=>Math.round(v+(B[i]-v)*t)));}
// 4-tone ramp: [deep shadow, shadow, base, highlight]
export function ramp(base){const b=typeof base==='string'?hex(base):base;return[darker(darker(b,0.82),0.8),darker(b),b,lighter(b,0.36)];}

// ---------- pixel canvas ----------
export class Pix{
 constructor(w,h){this.w=w;this.h=h;this.c=new Int32Array(w*h).fill(-1);}
 in(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h;}
 get(x,y){return this.in(x,y)?this.c[y*this.w+x]:-1;}
 set(x,y,v){x|=0;y|=0;if(this.in(x,y)&&v>=0)this.c[y*this.w+x]=v;}
 rect(x,y,w,h,v){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,v);}
 blit(src,dx,dy,flip=false){for(let j=0;j<src.h;j++)for(let i=0;i<src.w;i++){const v=src.c[j*src.w+(flip?src.w-1-i:i)];if(v>=0)this.set(dx+i,dy+j,v);}}
 clone(){const p=new Pix(this.w,this.h);p.c.set(this.c);return p;}
 // swap colours (palette swap for power-up forms)
 recolor(map){for(let i=0;i<this.c.length;i++){const v=this.c[i];if(v>=0&&map.has(v))this.c[i]=map.get(v);}return this;}
 // selective outline: transparent pixels touching the sprite take a deep tint of the colour they touch
 outline(strength=0.3,cap=0.17){const o=this.c.slice();const cache=new Map();
  for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){if(this.c[y*this.w+x]>=0)continue;
   let nb=-1;for(const[a,b]of[[0,1],[0,-1],[-1,0],[1,0]]){const v=this.get(x+a,y+b);if(v>=0){nb=v;break;}}
   if(nb>=0){let v=cache.get(nb);if(v===undefined){v=shift(nb,{lmul:strength,hueT:265,ha:30,ds:0.1});const l=rgb2hsl(...rgbOf(v))[2];if(l>cap)v=shift(v,{lmul:cap/l});cache.set(nb,v);}o[y*this.w+x]=v;}}
  this.c=o;return this;}
}

// ---------- shaded shapes ----------
const L=(()=>{const v=[-0.38,-0.6,0.7];const m=Math.hypot(...v);return v.map(a=>a/m);})();
export function toneOf(nx,ny,nz,bias=0){const i=nx*L[0]+ny*L[1]+nz*L[2]+bias;return i<-0.22?0:i<0.2?1:i<0.8?2:3;}
// mat: a 4-tone ramp array, or a single colour (flat)
const paint=(p,x,y,mat,nx,ny,nz,bias)=>p.set(x,y,Array.isArray(mat)?mat[toneOf(nx,ny,nz,bias)]:(typeof mat==='string'?hex(mat):mat));
export function ell(p,cx,cy,rx,ry,mat,{bias=0,clip=null}={}){
 for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry+1);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx+1);x++){
  const nx=(x+0.5-cx)/rx,ny=(y+0.5-cy)/ry,d=nx*nx+ny*ny;if(d>1)continue;if(clip&&!clip(x,y))continue;
  paint(p,x,y,mat,nx,ny,Math.sqrt(1-d),bias);}}
export function capsule(p,x1,y1,x2,y2,r,mat,{bias=0,r2=r}={}){
 const minx=Math.floor(Math.min(x1,x2)-Math.max(r,r2)-1),maxx=Math.ceil(Math.max(x1,x2)+Math.max(r,r2)+1),miny=Math.floor(Math.min(y1,y2)-Math.max(r,r2)-1),maxy=Math.ceil(Math.max(y1,y2)+Math.max(r,r2)+1);
 const dx=x2-x1,dy=y2-y1,ll=dx*dx+dy*dy||1;
 for(let y=miny;y<=maxy;y++)for(let x=minx;x<=maxx;x++){const px=x+0.5,py=y+0.5;let t=((px-x1)*dx+(py-y1)*dy)/ll;t=Math.max(0,Math.min(1,t));
  const cx=x1+dx*t,cy=y1+dy*t,rr=r+(r2-r)*t;const ex=(px-cx)/rr,ey=(py-cy)/rr,d=ex*ex+ey*ey;if(d>1)continue;paint(p,x,y,mat,ex,ey,Math.sqrt(1-d),bias);}}
export function box(p,x,y,w,h,mat,{bev=2,bias=0}={}){
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const px=i+0.5,py=j+0.5;const qx=Math.max(bev-px,0,px-(w-bev)),qy=Math.max(bev-py,0,py-(h-bev));
  const nx=(px<w/2?-1:1)*qx/bev,ny=(py<h/2?-1:1)*qy/bev,d=Math.min(1,nx*nx+ny*ny);paint(p,x+i,y+j,mat,nx,ny,Math.sqrt(1-d),bias);}}
// filled polygon (flat or shaded by a fixed normal)
export function poly(p,pts,mat,{n=[0,0,1],bias=0}={}){
 const ys=pts.map(q=>q[1]);for(let y=Math.floor(Math.min(...ys));y<=Math.ceil(Math.max(...ys));y++){const cy=y+0.5;const xs=[];
  for(let i=0;i<pts.length;i++){const[a,b]=[pts[i],pts[(i+1)%pts.length]];if((a[1]<=cy&&b[1]>cy)||(b[1]<=cy&&a[1]>cy))xs.push(a[0]+(cy-a[1])/(b[1]-a[1])*(b[0]-a[0]));}
  xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2)for(let x=Math.round(xs[k]);x<Math.round(xs[k+1]);x++)paint(p,x,y,mat,n[0],n[1],n[2],bias);}}
export function line(p,x1,y1,x2,y2,c){const n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1))|0||1;for(let i=0;i<=n;i++)p.set(Math.round(x1+(x2-x1)*i/n),Math.round(y1+(y2-y1)*i/n),typeof c==='string'?hex(c):c);}
export const px=(p,x,y,c)=>p.set(x,y,typeof c==='string'?hex(c):c);

// ---------- maths ----------
export const rad=d=>d*Math.PI/180;
// point at distance len from (x,y), angle measured from straight down, positive = toward facing direction (right)
export const limb=(x,y,ang,len)=>[x+Math.sin(rad(ang))*len,y+Math.cos(rad(ang))*len];
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
export function noise2(seed){const r=rng(seed);const g=Array.from({length:256},()=>r());const h=(x,y)=>g[((x*73856093)^(y*19349663))&255];
 return(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,s=t=>t*t*(3-2*t);const a=h(xi,yi),b=h(xi+1,yi),c=h(xi,yi+1),d=h(xi+1,yi+1);return a+(b-a)*s(xf)+(c-a)*s(yf)+(a-b-c+d)*s(xf)*s(yf);};}
