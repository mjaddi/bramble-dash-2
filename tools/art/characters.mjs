// The four heroes, drawn pose by pose. Every frame is 32x48, facing right, feet on the bottom row.
import {Pix,ramp,hex,ell,capsule,poly,px,limb,rad,mix,darker,lighter} from './lib.mjs';

export const FW=32,FH=48;
const FORM={
 big:{thigh:6.2,shin:5.6,footH:2.2,torsoH:11,torsoR:5.2,headRx:7.4,headRy:7,armU:5.2,armL:4.6,limbR:2.3,armR:1.9,handR:1.9,bootRx:3.3,bootRy:2.1,eyeH:3},
 small:{thigh:3.4,shin:3.2,footH:2,torsoH:6.6,torsoR:4.6,headRx:7,headRy:6.6,armU:3.4,armL:3,limbR:2,armR:1.7,handR:1.7,bootRx:3,bootRy:1.9,eyeH:2},
};

// ---------- characters ----------
const CHAR={
 pip:{skin:'#f7c89b',hair:'#7a4420',hat:'#1060f0',top:'#2a9cff',bottom:'#1a62d0',boot:'#6b3a1e',accent:'#f2c230',leaf:'#4cc34a',arms:'top'},
 poppy:{skin:'#f4c095',hair:'#b04a1c',hat:'#c8242e',top:'#e8423a',bottom:'#a82030',boot:'#5a3218',accent:'#ffffff',belt:'#5a3218',buckle:'#f2c230',flower:'#ffffff',arms:'top'},
 juniper:{skin:'#d69a6c',hair:'#5e3020',top:'#c45cf0',bottom:'#c45cf0',boot:'#f05aa0',accent:'#ff8ac4',trim:'#fff0fa',arms:'skin'},
 bandit:{fur:'#8e8c9c',light:'#e4ded0',mask:'#2a2a36',top:'#3aa04a',accent:'#f2c230',hand:'#3a3844',boot:'#3a3844',arms:'fur'},
};
export const CHAR_IDS=Object.keys(CHAR);

// Fire form: outfit turns white and flame-orange (same idea as Bramble Dash 1)
const FIRE={pip:{hat:'#f6f0e6',top:'#f6f0e6',bottom:'#e8502a'},poppy:{hat:'#f6f0e6',top:'#f6f0e6',bottom:'#e8502a'},juniper:{top:'#f6f0e6',bottom:'#f0702a',boot:'#e8502a',accent:'#f2c230'},bandit:{top:'#f07a2a',accent:'#ffffff'}};

// themed suits (worlds 4 to 15). 'suit' tells drawing code which extra parts to add
const SUITS={
 wing:{suit:'wing',top:'#4a9af0',bottom:'#e8eefc',boot:'#f2c230',hat:'#e8eefc'},
 frog:{suit:'frog',top:'#4cb848',bottom:'#3a9a40',boot:'#e8d850',hat:'#4cb848'},
 water:{suit:'water',top:'#2a7ae8',bottom:'#e8f6ff',boot:'#1a4a9a',hat:'#e8f6ff',accent:'#60d8f8'},
};
// ---------- poses ----------
// legs/arms: [backLimb, frontLimb] as [upper angle, bend]; angles in degrees from straight down, + = forward
function walkPose(i,n,amp,knee,lean,armAmp,elbow,bobAmp){const ph=i/n*Math.PI*2,s=Math.sin(ph);
 const kn=a=>6+knee*Math.max(0,Math.cos(a+0.6));
 return{legs:[[-amp*s,kn(ph+Math.PI)],[amp*s,kn(ph)]],arms:[[armAmp*s,elbow],[-armAmp*s,elbow]],lean,bob:Math.round(-bobAmp*(1-Math.abs(s)))};}
export function posesFor(id,form){const P={};
 P.idle0={legs:[[-4,4],[5,4]],arms:[[-6,18],[8,18]],lean:0,bob:0};
 P.idle1={legs:[[-4,4],[5,4]],arms:[[-6,22],[8,22]],lean:0,bob:1};
 for(let i=0;i<6;i++)P['walk'+i]=walkPose(i,6,26,34,3,24,25,1);
 for(let i=0;i<6;i++)P['run'+i]=walkPose(i,6,42,62,11,42,80,2);
 P.jump={legs:[[-24,40],[34,72]],arms:[[-55,25],[165,10]],lean:2};
 P.fall={legs:[[-12,26],[22,36]],arms:[[-125,30],[115,30]],lean:0,hair:150};
 P.skid={legs:[[-32,44],[44,4]],arms:[[35,45],[55,45]],lean:-12,mouth:'o'};
 P.crouch={legs:[[32,112],[62,112]],arms:[[12,60],[34,60]],lean:16,crouch:1};
 P.climb0={legs:[[-12,50],[28,62]],arms:[[172,14],[150,34]],lean:2,hair:20};
 P.climb1={legs:[[28,62],[-12,50]],arms:[[150,34],[172,14]],lean:2,hair:20};
 P.swim0={legs:[[-42,22],[8,22]],arms:[[105,12],[62,42]],lean:24,hair:110};
 P.swim1={legs:[[-6,22],[-30,22]],arms:[[70,40],[110,10]],lean:24,hair:110};
 P.swim2={legs:[[-22,44],[-4,10]],arms:[[40,60],[85,30]],lean:24,hair:110};
 P.die={legs:[[-14,22],[14,22]],arms:[[-165,0],[165,0]],lean:0,eyes:'x',mouth:'o',hair:120};
 P.shoot={legs:[[-6,6],[10,6]],arms:[[-14,22],[88,4]],lean:2};
 P.victory={legs:[[-6,4],[8,4]],arms:[[-28,30],[176,0]],lean:0,mouth:'smile'};
 if(id==='bandit'){P.cling0={legs:[[26,84],[46,96]],arms:[[152,40],[132,52]],lean:6,tail:-40};P.cling1={legs:[[30,90],[44,92]],arms:[[160,30],[124,60]],lean:6,tail:-30};}
 if(id==='juniper'){P.twirl0={legs:[[-10,16],[12,30]],arms:[[-96,0],[96,0]],lean:0,hair:95};P.twirl1={legs:[[-16,30],[8,16]],arms:[[-100,0],[100,0]],lean:0,hair:80};}
 if(id==='poppy'){P.pound={legs:[[78,140],[92,140]],arms:[[62,90],[82,90]],lean:28,eyes:'shut'};}
 if(form==='small')delete P.crouch;
 return P;}

// ---------- drawing ----------
function figure(id,form,pose,colors){const F=FORM[form],c=colors,p=new Pix(FW,FH);const M={};for(const k in c)if(typeof c[k]==='string'&&c[k][0]==='#')M[k]=ramp(c[k]);
 const isR=id==='bandit';
 const legs=pose.legs.map(([a,k])=>{const kn=limb(0,0,a,F.thigh);const an=limb(kn[0],kn[1],a-k,F.shin);return{kn,an};});
 const foot=Math.max(...legs.map(l=>l.an[1]))+F.footH;
 const hx=15.5,hy=46.4-foot;const bob=pose.bob||0,ln=rad(pose.lean||0);
 const tv=[Math.sin(ln)*F.torsoH,-Math.cos(ln)*F.torsoH];
 const top=[hx+tv[0],hy+tv[1]+bob],sh=[hx+tv[0]*0.78,hy+tv[1]*0.78+bob];
 const head=[top[0]+Math.sin(ln)*F.headRy*0.7+0.6,top[1]-F.headRy*0.78];
 const isJ=id==='juniper',legMat=isR?M.fur:isJ&&c.suit!=='frog'?M.skin:M.bottom,armMat=c.arms==='skin'?M.skin:c.arms==='fur'?M.fur:M.top,handMat=isR?M.hand:M.skin;
 const drawLeg=(l,dx,bias)=>{const h0=[hx+dx,hy],k=[h0[0]+l.kn[0],h0[1]+l.kn[1]],a=[h0[0]+l.an[0],h0[1]+l.an[1]];
  capsule(p,h0[0],h0[1],k[0],k[1],F.limbR,legMat,{bias});capsule(p,k[0],k[1],a[0],a[1],F.limbR*0.92,legMat,{bias});
  ell(p,a[0]+1.2,a[1]+0.8,F.bootRx,F.bootRy,M.boot,{bias});};
 const drawArm=(ar,dx,bias,sep)=>{const[s,e]=ar;const q=sep?new Pix(FW,FH):p;const s0=[sh[0]+dx,sh[1]];const el=limb(s0[0],s0[1],s,F.armU);const hd=limb(el[0],el[1],s+e,F.armL);
  capsule(q,s0[0],s0[1],el[0],el[1],F.armR,armMat,{bias});capsule(q,el[0],el[1],hd[0],hd[1],F.armR*0.9,armMat,{bias});
  if(isJ)ell(q,s0[0]+(el[0]-s0[0])*0.2,s0[1]+(el[1]-s0[1])*0.2,F.armR*1.35,F.armR*1.25,M.top,{bias});
  ell(q,hd[0],hd[1],F.handR,F.handR,handMat,{bias});
  if(sep){// keep the shoulder joined to the body, outline the rest so the arm reads in front of the chest
   const o=q.clone().outline(0.5,0.3);for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){const k=j*FW+i;if(q.c[k]<0&&o.c[k]>=0&&Math.hypot(i+0.5-s0[0],j+0.5-s0[1])>F.armR+1.2&&p.get(i,j)>=0)p.set(i,j,o.c[k]);}p.blit(q,0,0);}};
 // tail / back hair behind everything
 if(isR)drawTail(p,hx-2,hy-F.torsoH*0.25+bob,pose.tail??(pose.lean>15?-70:-55),form,M);
 if(isJ)longHair(p,head,F,pose.hair??(pose.lean>8?62:pose.lean<-5?-8:pose.lean>2?26:10),M.hair);
 if(id==='poppy')braids(p,head,F,M.hair,M.accent);
 if(id==='pip')scarfTail(p,top,F,M.accent,pose);
 if(c.suit==='wing')wings(p,sh,pose);
 drawArm(pose.arms[0],-1.2,-0.4);
 drawLeg(legs[0],-1.3,-0.4);
 // torso
 capsule(p,hx,hy-1.2,top[0],top[1]+F.torsoR*0.7,F.torsoR,isR?M.fur:M.top);
 if(isR){ell(p,hx+tv[0]*0.5+2.4,hy+tv[1]*0.5+bob,F.torsoR*0.55,F.torsoH*0.42,M.light);
  capsule(p,hx-1.5,hy-1.5,top[0]-1.5,top[1]+F.torsoR*0.6,F.torsoR*0.75,M.top,{bias:-0.05});}
 else{capsule(p,hx,hy-0.5,hx+tv[0]*0.3,hy+tv[1]*0.3,F.torsoR*0.98,M.bottom);
  const bx=hx+tv[0]*0.33,by=hy+tv[1]*0.33;
  const belt=M.belt||M.accent;capsule(p,bx-F.torsoR+0.6,by,bx+F.torsoR-0.6,by,0.75,belt);
  if(id!=='juniper')px(p,Math.round(bx+F.torsoR-2),Math.round(by),c.buckle?hex(c.buckle):lighter(hex(c.accent),0.6));}
 drawLeg(legs[1],1.3,0);
 if(isJ)skirt(p,hx,hy+bob,tv,F,legs,pose,M);
 // neck accent (scarf or bandana)
 if(id!=='juniper')capsule(p,top[0]-F.torsoR*0.75,top[1]+1.3,top[0]+F.torsoR*0.75,top[1]+1.3,1.4,M.accent);
 drawHead(id,p,head,F,M,pose,form);
 if(c.suit==='frog')frogHood(p,head,F,M);if(c.suit==='water')dropCrest(p,head,F);
 drawArm(pose.arms[1],1.2,0.05,true);
 return p;}

// feathered wings: raised while falling (ready to flap), swept down while rising
function wings(p,s,pose){const W=ramp('#f4f8ff'),up=pose.wing==='up'?1:pose.wing==='down'?-1:0;for(let i=0;i<4;i++){const a=up>0?-150+i*17:up<0?-52+i*14:-105+i*17,e=limb(s[0]-2,s[1]+1,a,13-i*1.8);capsule(p,s[0]-2,s[1]+1+i*0.6,e[0],e[1],2.3,W,{r2:1.1,bias:-0.06*i});}}
function frogHood(p,h,F,M){const G=M.top,[x,y]=h,rx=F.headRx,ry=F.headRy;ell(p,x-0.6,y-ry*0.35,rx+1,ry*0.9,G,{clip:(X,Y)=>Y<y-ry*0.3||X<x-rx*0.45});for(const o of[-2.6,3]){ell(p,x+o,y-ry*1.05,2.5,2.4,G);px(p,Math.round(x+o),Math.round(y-ry*1.1),'#ffffff');px(p,Math.round(x+o)+1,Math.round(y-ry*1.1),'#1a1424');}}
function dropCrest(p,h,F){const B=ramp('#38a0f0');capsule(p,h[0]-1,h[1]-F.headRy*1.0,h[0]-2.5,h[1]-F.headRy*1.6,2,B,{r2:0.6});capsule(p,h[0]-F.headRx*0.9,h[1]-F.headRy*0.3,h[0]+F.headRx*0.8,h[1]-F.headRy*0.55,0.8,B);}
function scarfTail(p,top,F,mat,pose){const fl=pose.lean>8||pose.hair>90?4:1.5;capsule(p,top[0]-2,top[1]+1.4,top[0]-6,top[1]+1.4+fl,1.1,mat,{r2:0.8});}
function braids(p,h,F,hair,acc){for(const dy of[0,2.2]){const x0=h[0]-F.headRx*0.7,y0=h[1]+dy-0.5;capsule(p,x0,y0,x0-2.6,y0+F.headRy*0.95,1.6,hair,{r2:1.2});px(p,Math.round(x0-2.4),Math.round(y0+F.headRy*0.95),acc[2]);}}
// long loose hair down the back. swing: 0 hangs straight, 90 streams out behind
function longHair(p,h,F,swing,hair){const len=F.headRy*2.5,n=9;let x=h[0]-F.headRx*0.42,y=h[1]-F.headRy*0.1;const step=len/n;
 for(let i=0;i<=n;i++){const t=i/n,a=rad(swing*Math.min(1,0.35+t));const w=F.headRx*(0.62-0.34*t*t)+Math.sin(t*9)*0.35;ell(p,Math.max(w+1,x),y,w,w*0.95,hair,{bias:-0.08+0.1*Math.sin(t*9)});x-=Math.sin(a)*step;y+=Math.cos(a)*step;}}
// flared dress skirt: the hem follows the knees, so it swishes when she runs
function skirt(p,hx,hy,tv,F,legs,pose,M){const kx=(legs[0].kn[0]+legs[1].kn[0])/2,ky=(legs[0].kn[1]+legs[1].kn[1])/2,spread=Math.abs(legs[0].kn[0]-legs[1].kn[0]);
 const wx=hx+tv[0]*0.4,wy=hy+tv[1]*0.4,hem=hy+Math.max(F.thigh*0.45,ky*0.95),cx=hx+kx*0.55-(pose.lean>8?1.2:0),hw=F.torsoR*1.2+Math.min(3,spread*0.28)+(pose.hair>70?1.6:0);
 for(let Y=Math.floor(wy);Y<=Math.round(hem);Y++){const t=Math.max(0,Math.min(1,(Y-wy)/(hem-wy))),w=F.torsoR*0.85+(hw-F.torsoR*0.85)*Math.pow(t,0.8),x=wx+(cx-wx)*t;
  for(let X=Math.round(x-w);X<Math.round(x+w);X++){const u=(X+0.5-x)/w;const fold=t>0.35&&(Math.abs(u+0.35)<0.09||Math.abs(u-0.3)<0.09);px(p,X,Y,M.bottom[u<-0.72||u>0.62||fold?1:u>-0.6&&u<-0.05?3:2]);}}
 for(let X=Math.round(cx-hw);X<Math.round(cx+hw);X++)px(p,X,Math.round(hem)+1,X%3?'#fff4fb':'#f0c8e4');
 capsule(p,wx-F.torsoR+0.8,wy,wx+F.torsoR-0.8,wy,0.8,M.accent);}
function drawTail(p,x,y,ang,form,M){const n=form==='big'?6:5,seg=form==='big'?2.1:1.7;let cx=x,cy=y,a=ang;
 for(let i=0;i<n;i++){const r=(form==='big'?2.6:2.1)+Math.sin(i/n*Math.PI)*0.9;const[nx,ny]=limb(cx,cy,a,seg);ell(p,nx,ny,r,r,i%2?M.mask:M.fur,{bias:-0.1});cx=nx;cy=ny;a-=14;}}

function drawHead(id,p,h,F,M,pose,form){const[x,y]=h,rx=F.headRx,ry=F.headRy;
 if(id==='bandit'){
  // ears
  for(const ox of[-3.6,1.2]){poly(p,[[x+ox-2.2,y-ry+2.4],[x+ox+0.4,y-ry-3.2],[x+ox+2.6,y-ry+2.2]],M.fur,{n:[-0.3,-0.6,0.7]});poly(p,[[x+ox-0.9,y-ry+1.6],[x+ox+0.4,y-ry-1.3],[x+ox+1.5,y-ry+1.6]],M.mask[1]);}
  ell(p,x,y,rx+0.4,ry,M.fur);
  ell(p,x+rx*0.55,y+ry*0.35,rx*0.62,ry*0.42,M.light);
  ell(p,x+rx*0.32,y-ry*0.05,rx*0.72,ry*0.3,M.mask);
  ell(p,x-rx*0.1,y-ry*0.55,rx*0.5,ry*0.22,M.light,{bias:0.2});
  const nx=Math.round(x+rx+0.4),ny=Math.round(y+ry*0.25);px(p,nx,ny,M.mask[0]);px(p,nx-1,ny,M.mask[1]);
  eye(p,x+rx*0.42,y-ry*0.05,F,pose,form,true);
  px(p,Math.round(x+rx*0.55),Math.round(y+ry*0.62),M.mask[1]);
  return;}
 ell(p,x,y,rx,ry,M.skin,{bias:0.18});
 // nose bump
 px(p,Math.round(x+rx),Math.round(y+ry*0.2),M.skin[2]);px(p,Math.round(x+rx),Math.round(y+ry*0.2)+1,M.skin[1]);
 // hair (back and top), clipped to the rear of the head
 ell(p,x-rx*0.2,y-ry*0.25,rx*0.95,ry*0.85,M.hair,{clip:(X,Y)=>X<x-rx*0.3||Y<y-ry*0.48});
 px(p,Math.round(x-rx*0.3),Math.round(y+ry*0.1),M.hair[1]);
 if(id==='juniper'){ // side fringe, a lock in front of the ear and a bow
  ell(p,x+rx*0.25,y-ry*0.72,rx*0.6,ry*0.28,M.hair);capsule(p,x-rx*0.42,y-ry*0.3,x-rx*0.5,y+ry*0.95,1.5,M.hair,{r2:0.9});
  const bx=x-rx*0.55,by=y-ry*0.82;for(const[o,q]of[[-2.7,0.7],[2.5,-1]])ell(p,bx+o,by+q,2.3,2,M.accent);ell(p,bx,by,1.1,1.3,M.accent,{bias:-0.5});}
 if(id==='pip'){ // cap with brim and a leaf sprout
  ell(p,x-0.4,y-ry*0.42,rx+0.6,ry*0.7,M.hat,{clip:(X,Y)=>Y<y-ry*0.22});
  capsule(p,x+1,y-ry*0.24,x+rx+3.4,y-ry*0.12,1.15,M.hat,{bias:-0.25});
  capsule(p,x-0.8,y-ry*1.08,x+1.8,y-ry*1.5,1.1,M.leaf,{r2:0.7});px(p,Math.round(x-1),Math.round(y-ry*1.12),M.leaf[1]);}
 if(id==='poppy'){ // beret-style cap with a flower
  ell(p,x-0.8,y-ry*0.5,rx+1.2,ry*0.62,M.hat,{clip:(X,Y)=>Y<y-ry*0.25});
  capsule(p,x+1.5,y-ry*0.28,x+rx+1.8,y-ry*0.2,0.95,M.hat,{bias:-0.25});
  const fx=Math.round(x-2),fy=Math.round(y-ry*0.75);for(const[a,b]of[[0,-1],[-1,0],[1,0],[0,1]])px(p,fx+a,fy+b,M.flower[3]);px(p,fx,fy,'#f2c230');}
 eye(p,x+rx*0.38,y-ry*0.02,F,pose,form,false);
 if(id==='juniper'&&!pose.eyes){const ex=Math.round(x+rx*0.38),ey=Math.round(y-ry*0.02-F.eyeH/2);px(p,ex-1,ey-1,'#1a1424');}
 // mouth
 const mx=Math.round(x+rx*0.6),my=Math.round(y+ry*0.5);
 if(pose.mouth==='o'){px(p,mx,my,'#5a1a1a');px(p,mx,my+1,'#8a2a2a');}
 else if(pose.mouth==='smile'){px(p,mx-1,my,'#8a3a2a');px(p,mx,my+1,'#8a3a2a');px(p,mx+1,my,'#8a3a2a');}
 else px(p,mx,my,M.skin[0]);
 // cheek blush
 px(p,Math.round(x+rx*0.05),Math.round(y+ry*0.35),mix(hex('#ff7a7a'),M.skin[2],0.5));}

function eye(p,x,y,F,pose,form,mask){const X=Math.round(x),Y=Math.round(y-F.eyeH/2);const D='#1a1424';
 if(pose.eyes==='x'){px(p,X-1,Y,D);px(p,X+1,Y,D);px(p,X,Y+1,D);px(p,X-1,Y+2,D);px(p,X+1,Y+2,D);return;}
 if(pose.eyes==='shut'){px(p,X-1,Y+1,D);px(p,X,Y+1,D);px(p,X+1,Y+1,D);return;}
 if(mask){px(p,X-1,Y,'#ffffff');px(p,X-1,Y+1,'#ffffff');px(p,X-1,Y+2,'#ffffff');}
 for(let j=0;j<F.eyeH;j++){px(p,X,Y+j,D);px(p,X+1,Y+j,D);}px(p,X,Y,'#ffffff');}

// ---------- build all frames ----------
export function buildCharacters(){const out=[];
 for(const id of CHAR_IDS)for(const form of['small','big','fire']){const base=CHAR[id];const colors=form==='fire'?{...base,...FIRE[id]}:base;
  const poses=posesFor(id,form==='small'?'small':'big');
  for(const[name,pose]of Object.entries(poses)){const pix=figure(id,form==='small'?'small':'big',pose,colors).outline();out.push({name:`${id}_${form}_${name}`,pix});}}
 
 for(const id of CHAR_IDS)for(const suit of Object.keys(SUITS)){const poses=posesFor(id,'big');delete poses.idle1;poses.idle1=posesFor(id,'big').idle1;
  if(suit==='wing'){poses.jump={legs:[[-20,30],[10,40]],arms:[[-60,20],[70,20]],lean:8,wing:'down'};poses.fall={legs:[[-16,24],[6,30]],arms:[[-70,20],[80,20]],lean:8,wing:'up'};}
  if(suit==='frog')poses.swim2={...poses.swim2,legs:[[-60,70],[-30,80]]};
  for(const[name,pose]of Object.entries(poses)){const pix=figure(id,'big',pose,{...CHAR[id],...SUITS[suit]}).outline();out.push({name:`${id}_${suit}_${name}`,pix});}}
 // riding the beetle: legs tucked forward, hands on the reins
 for(const id of CHAR_IDS)out.push({name:`${id}_ride`,pix:figure(id,'big',{legs:[[62,70],[74,80]],arms:[[40,40],[56,36]],lean:4},CHAR[id]).outline()});
 return out;}
