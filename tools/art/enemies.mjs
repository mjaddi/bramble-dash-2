// Enemies and the Meadow boss. Facing LEFT (the way enemies usually walk); the game flips them when needed.
import {Pix,ramp,hex,ell,capsule,poly,px,box,limb,lighter,darker} from './lib.mjs';

const D='#1a1424',Wh='#ffffff';
const eyes=(p,x,y,{big=false,look=-1,angry=false}={})=>{const w=big?3:2,h=big?4:3;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(p,x+i,y+j,Wh);px(p,x+(look<0?0:w-1),y+1,D);px(p,x+(look<0?0:w-1),y+2,D);if(big)px(p,x+(look<0?1:w-2),y+2,D);
 if(angry){px(p,x-1,y-1,D);px(p,x,y-1,D);px(p,x+w-1,y,D);}};
const flipH=src=>{const q=new Pix(src.w,src.h);q.blit(src,0,0,true);return q;};

function mudling(f){const p=new Pix(24,24),M=ramp('#a8642e'),G=ramp('#4cc34a');
 const sq=f===2;const cy=sq?20:13,ry=sq?3.6:8,rx=sq?11:9;
 ell(p,12,cy,rx,ry,M);
 if(!sq){for(const[x,l]of(f?[[6,3],[11,2],[16,3]]:[[7,2],[12,3],[17,2]]))capsule(p,x,20,x,20+l,1.3,M,{bias:-0.3});}
 capsule(p,12,cy-ry+0.5,12.5,cy-ry-3,0.9,G);ell(p,14,cy-ry-3,2,1.2,G);
 if(sq){px(p,8,19,D);px(p,9,19,D);px(p,14,19,D);px(p,15,19,D);}
 else{eyes(p,7,9,{big:true});eyes(p,13,9,{big:true});px(p,10,16,M[0]);px(p,11,16,M[0]);px(p,12,16,M[0]);}
 return p.outline();}
function shellback(f,col){const p=new Pix(24,24),S=ramp(col),C=ramp('#f2e2a6'),K=ramp('#e8c040');
 // legs
 const a=f?[[8,-15],[16,15]]:[[8,15],[16,-15]];for(const[x,ang]of a){const e=limb(x,17,ang,4);capsule(p,x,17,e[0],e[1],1.8,K,{bias:-0.2});ell(p,e[0]-0.8,e[1]+0.6,2.3,1.4,K);}
 // head + neck (left)
 capsule(p,6,15,3.5,10,2.3,K);ell(p,4,9,3.8,3.4,K);eyes(p,2,7);
 // shell dome
 ell(p,13,13,8.5,7,S,{clip:(x,y)=>y<17});box(p,4,15,18,3,C,{bev:1});
 for(const[x,y]of[[10,9],[15,8],[13,13],[18,12],[8,13]])px(p,x,y,S[1]);px(p,11,8,S[3]);px(p,9,10,S[3]);
 return p.outline();}
function shell(f,col){const p=new Pix(24,24),S=ramp(col),C=ramp('#f2e2a6');
 ell(p,12,15,8.5,6.5,S,{clip:(x,y)=>y<18});box(p,3,17,18,3,C,{bev:1});
 const off=f?3:-3;for(const[x,y]of[[12+off,12],[12-off,15],[12,10]])px(p,x,y,S[1]);px(p,9+off,11,S[3]);return p.outline();}
function thistle(f){const p=new Pix(24,24),B=ramp('#8a40c8'),P=ramp('#f4ecff'),O=ramp('#3a1a50');
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2+(f?0.3:0);const x=12+Math.cos(a)*9,y=12+Math.sin(a)*8;capsule(p,12+Math.cos(a)*6,12+Math.sin(a)*5.5,x,y,1.3,P,{r2:0.4});}
 ell(p,12,12,7.5,7,B);for(const[x,s]of(f?[[8,-1],[15,1]]:[[9,1],[14,-1]])){ell(p,x+s,20.5,2.6,1.6,O);}
 eyes(p,7,9,{angry:true});eyes(p,13,9,{angry:true});px(p,10,15,D);px(p,11,16,D);px(p,12,16,D);px(p,13,15,D);return p.outline();}
function buzzer(f){const p=new Pix(24,24),Y=ramp('#f8c828'),Dk=ramp('#3a2414'),W=ramp('#dff4ff');
 const wy=f?4:7;ell(p,13,wy,4,3,W,{bias:0.2});ell(p,17,wy+1,3.5,2.6,W,{bias:0.1});
 ell(p,13,13,8,6,Y);for(const x of[12,16])for(let y=8;y<20;y++)if(((x-13)/8)**2+((y-13)/6)**2<1){px(p,x,y,Dk[1]);px(p,x+1,y,Dk[2]);}
 poly(p,[[20,12],[24,13],[20,15]],Dk);ell(p,5.5,12,4,4,Dk);eyes(p,3,10);capsule(p,4,8,2,4,0.6,Dk);capsule(p,6,8,6,4,0.6,Dk);
 for(const x of[9,13])capsule(p,x,18,x-1,21,0.8,Dk);return p.outline();}
// snapdragon: a purple flower bud with leafy petals that snaps open (an original design)
function snapdragon(f){const p=new Pix(24,32),R=ramp('#9a48d8'),Y=ramp('#f2c230'),G=ramp('#3aa04a'),L=ramp('#6ad05a');
 capsule(p,12,31,12,16,2.2,G);ell(p,6,24,5,2.4,L);ell(p,18,22,5,2.4,L);
 for(const a of[-0.9,0.9]){ell(p,12+a*8,13,3.2,4,L,{bias:-0.1});}
 const o=f?5:1.5;ell(p,12,9-o*0.4,7.5,6,R,{clip:(x,y)=>y<9-o*0.2});ell(p,12,10+o*0.5,7.5,5.5,R,{clip:(x,y)=>y>10+o*0.2});
 for(let x=7;x<18;x+=3){px(p,x,Math.round(4-o*0.4),R[3]);px(p,x+1,Math.round(14+o*0.5),R[1]);}
 if(f){box(p,5,8,14,3,ramp('#3a0a3a'),{bev:1});for(let x=6;x<19;x+=4){px(p,x,8,Y[3]);px(p,x+2,10,Y[3]);}}
 else capsule(p,6,10,18,10,0.6,Y);
 return p.outline();}
function bat(f){const p=new Pix(24,16),B=ramp('#5a3a7a'),M=ramp('#7a5a9a');
 const wy=f?-3:3;poly(p,[[11,7],[1,4+wy],[4,9],[8,8]],M);poly(p,[[13,7],[23,4+wy],[20,9],[16,8]],M);
 ell(p,12,8,4,4,B);poly(p,[[9,5],[10,1],[11,5]],B);poly(p,[[13,5],[14,1],[15,5]],B);px(p,10,7,'#ff4060');px(p,13,7,'#ff4060');px(p,11,10,Wh);px(p,13,10,Wh);return p.outline();}
function spider(f){const p=new Pix(16,16),B=ramp('#3a3044');
 for(const s of[-1,1])for(let i=0;i<3;i++){const y=7+i*2;capsule(p,8,y,8+s*5,y-2+(f?i:2-i),0.6,B);capsule(p,8+s*5,y-2+(f?i:2-i),8+s*7,y+2,0.6,B);}
 ell(p,8,8,4,4,B);px(p,6,7,'#ff4060');px(p,9,7,'#ff4060');px(p,7,10,Wh);px(p,9,10,Wh);return p.outline();}
function thornball(){const p=new Pix(12,12),T=ramp('#7a5a2a'),S=ramp('#e8e0c0');
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2;capsule(p,6,6,6+Math.cos(a)*5.5,6+Math.sin(a)*5.5,1,S,{r2:0.3});}ell(p,6,6,3.5,3.5,T);return p.outline();}

// Meadow boss: Thornback, a huge bramble boar.  64x48
function thornback(pose){const p=new Pix(64,48),B=ramp('#6a4a3a'),T=ramp('#5aa04a'),H=ramp('#f2e2c0'),Ns=ramp('#d88a7a');
 const bob=pose==='run1'?1:0,hurt=pose==='hurt';
 // legs
 const L=pose==='run0'?[[20,-20],[44,25]]:pose==='run1'?[[20,25],[44,-20]]:pose==='leap'?[[18,-50],[46,50]]:[[20,0],[44,0]];
 for(const[x,a]of L){const e=limb(x,34,a,8);capsule(p,x,32,e[0],e[1],3.6,B,{bias:-0.25});ell(p,e[0],e[1]+1,4,2.5,ramp('#3a2a22'));}
 // body
 ell(p,33,26+bob,22,13,B);
 // bramble back: thorny vines
 for(let i=0;i<9;i++){const x=16+i*4.2,y=15+bob-Math.sin(i/8*Math.PI)*4;ell(p,x,y,3.4,3,T);capsule(p,x,y-2,x+1.5,y-6.5,0.9,H,{r2:0.3});}
 // head (left)
 ell(p,13,28+bob,10,9,B,{bias:0.05});ell(p,6,32+bob,5,4,Ns);px(p,4,31+bob,'#5a2a2a');px(p,7,31+bob,'#5a2a2a');
 // tusks
 capsule(p,8,36+bob,3,30+bob,1.4,H,{r2:0.8});capsule(p,14,37+bob,10,31+bob,1.3,H,{r2:0.7});
 // ear and eye
 poly(p,[[16,18+bob],[20,12+bob],[22,20+bob]],B);
 if(hurt){px(p,9,24+bob,D);px(p,11,26+bob,D);px(p,11,24+bob,D);px(p,9,26+bob,D);px(p,10,25+bob,D);}
 else{for(let j=0;j<3;j++)for(let i=0;i<4;i++)px(p,8+i,23+bob+j,i===0||j===0?Wh:'#ffd040');px(p,8,25+bob,D);px(p,9,25+bob,D);capsule(p,7,21+bob,12,22.5+bob,0.6,ramp('#2a1a14'));}
 return p.outline();}

export function build(){const out=[],add=(name,pix)=>out.push({name,pix});
 for(let f=0;f<2;f++){add('mudling_'+f,mudling(f));add('shellG_'+f,shellback(f,'#2f9e44'));add('shellR_'+f,shellback(f,'#d0342c'));add('shellGs_'+f,shell(f,'#2f9e44'));add('shellRs_'+f,shell(f,'#d0342c'));
  add('thistle_'+f,thistle(f));add('buzzer_'+f,buzzer(f));add('snap_'+f,snapdragon(f));add('bat_'+f,bat(f));add('spider_'+f,spider(f));}
 add('mudling_flat',mudling(2));add('thornball',thornball());
 for(const k of['idle','run0','run1','leap','hurt'])add('boss1_'+k,thornback(k));
 return out;}
