// 16x16 tiles for each tile set, plus parallax background layers for each world.
import path from 'node:path';
import {Pix,ramp,hex,ell,capsule,poly,px,box,line,rng,noise2,mix,lighter,darker,shift} from './lib.mjs';
import {writePNG} from './png.mjs';

// ---------- tile sets ----------
export const SETS={
 meadow:{grass:'#5cc84a',dirt:'#b8743e',stone:'#a8a0b0',brick:'#c8643a',wood:'#a8703a',leaf:'#3aa04a',flower:['#f8e060','#f06a8a','#ffffff']},
 forest:{grass:'#3fa04e',dirt:'#7a5038',stone:'#8a8a9a',brick:'#a8583a',wood:'#8a5a30',leaf:'#2a7a3a',flower:['#a0e0ff','#f8e060','#d0a0ff']},
 hills: {grass:'#d0b040',dirt:'#a8603a',stone:'#b0a090',brick:'#c8703a',wood:'#9a6030',leaf:'#d8702a',flower:['#f8e060','#e84a3a','#ffffff']},
 keep:  {grass:'#6a6a80',dirt:'#4a4658',stone:'#7a7890',brick:'#5a5468',wood:'#6a4a30',leaf:'#4a6a4a',flower:['#a0a0c0','#a0a0c0','#a0a0c0']},
};
export const TILE_NAMES=['ground','groundT','groundTL','groundTR','groundL','groundR','groundTLR','groundLR','brick','qblock0','qblock1','qblock2','used','hard','plat','platL','platR','logTL','logTR','logL','logR','vine','vineTop','spikes','water','waterT0','waterT1','bridge','wall','wallT','door0','door1','crumble','tuft','flowers','rock','fence','bushL','bushM','bushR','torch0','torch1','chain','banner'];

function tileSet(S,id){const T={},R=k=>ramp(S[k]),rnd=rng(id.length*977+3),hs=(x,y)=>{const n=Math.sin(x*12.9898+y*78.233+id.length)*43758.5453;return n-Math.floor(n);};
 const keep=id==='keep';
 const dirt=(p,seed)=>{const Dt=R('dirt');p.rect(0,0,16,16,Dt[2]);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){const n=hs(x+seed*16,y);if(n<0.07)px(p,x,y,Dt[1]);else if(n>0.95)px(p,x,y,Dt[3]);}
  for(const[a,b,w]of[[2,4,3],[9,9,4],[4,13,2]]){line(p,a,b,a+w,b,Dt[1]);line(p,a,b-1,a+w-1,b-1,Dt[3]);}
  if(keep){p.rect(0,0,16,16,R('stone')[1]);for(const[y,o]of[[0,0],[8,8]]){for(let x=0;x<16;x++){px(p,x,y,R('stone')[0]);}px(p,(o+7)%16,y+1,R('stone')[0]);for(let j=1;j<8;j++){px(p,o%16,y+j,R('stone')[0]);px(p,(o+1)%16,y+j,R('stone')[3]);}}}};
 const grassTop=(p,l,r)=>{const G=R('grass');const bl=[4,5,3,6,4,5,3,4,6,4,5,3,5,4,6,4];
  for(let x=0;x<16;x++){const h=bl[x];for(let y=0;y<h;y++)px(p,x,y,y===0?G[3]:y<h-1?G[2]:G[1]);px(p,x,h,G[0]);if(x%5===2)px(p,x,h+1,G[0]);}
  if(!keep){px(p,3,1,G[3]);px(p,11,2,G[3]);}
  if(l)for(let y=0;y<16;y++){px(p,0,y,y<5?G[1]:R('dirt')[0]);}if(r)for(let y=0;y<16;y++){px(p,15,y,y<5?G[0]:R('dirt')[0]);}};
 const side=(p,l,r)=>{const Dt=R('dirt');if(l){for(let y=0;y<16;y++){px(p,0,y,Dt[0]);px(p,1,y,Dt[3]);}}if(r){for(let y=0;y<16;y++){px(p,15,y,Dt[0]);px(p,14,y,Dt[1]);}}};
 const mk=(fn)=>{const p=new Pix(16,16);fn(p);return p;};
 T.ground=mk(p=>dirt(p,0));
 T.groundT=mk(p=>{dirt(p,1);grassTop(p,0,0);});T.groundTL=mk(p=>{dirt(p,2);side(p,1,0);grassTop(p,1,0);});T.groundTR=mk(p=>{dirt(p,3);side(p,0,1);grassTop(p,0,1);});
 T.groundTLR=mk(p=>{dirt(p,4);side(p,1,1);grassTop(p,1,1);});T.groundL=mk(p=>{dirt(p,5);side(p,1,0);});T.groundR=mk(p=>{dirt(p,6);side(p,0,1);});T.groundLR=mk(p=>{dirt(p,7);side(p,1,1);});
 T.brick=mk(p=>{const B=R('brick');p.rect(0,0,16,16,darker(hex(S.brick),0.55));
  for(const[y,o]of[[0,0],[8,4]])for(let x=-o;x<16;x+=8){box(p,x+1,y+1,7,7,B,{bev:1.5});px(p,x+3,y+3,B[1]);}});
 for(let f=0;f<3;f++)T['qblock'+f]=mk(p=>{const Y=ramp(['#f2b830','#f8c840','#f2b830'][f]);box(p,0,0,16,16,Y,{bev:2.5});box(p,0,0,16,16,Y,{bev:2.5});
  for(let y=0;y<16;y++){px(p,0,y,hex('#8a5a10'));px(p,15,y,hex('#6a4008'));}for(let x=0;x<16;x++){px(p,x,0,hex('#ffe8a0'));px(p,x,15,hex('#6a4008'));}
  // leaf emblem
  const G=ramp('#3aa04a');ell(p,8,7.5,3.6-f*0.3,4.8,f===1?ramp('#fff4c0'):G);line(p,8,4,8,11,f===1?hex('#c89a30'):G[0]);for(const[a,b]of[[2,2],[13,2],[2,13],[13,13]])px(p,a,b,hex('#a06a10'));});
 T.used=mk(p=>{const U=ramp('#9a6a3a');box(p,0,0,16,16,U,{bev:2.5});for(const[a,b]of[[2,2],[13,2],[2,13],[13,13]])px(p,a,b,U[0]);});
 T.hard=mk(p=>{const St=R('stone');box(p,0,0,16,16,St,{bev:3});line(p,3,3,12,3,St[3]);});
 const plat=(p,l,r)=>{const W=R('wood');box(p,0,0,16,6,W,{bev:1.5});for(let x=3;x<16;x+=6)px(p,x,2,W[0]);if(l){for(let y=0;y<6;y++)px(p,0,y,W[0]);}if(r){for(let y=0;y<6;y++)px(p,15,y,W[0]);}};
 T.plat=mk(p=>plat(p,0,0));T.platL=mk(p=>plat(p,1,0));T.platR=mk(p=>plat(p,0,1));
 // hollow logs (instead of pipes): 2 tiles wide
 const log=(p,side,top)=>{const W=ramp(S.wood),Bk=ramp(darker(hex(S.wood),0.7));
  for(let x=0;x<16;x++){const gx=side?x+16:x;const nx=(gx-15.5)/16;const t=nx<-0.55?3:nx<0.1?2:nx<0.6?1:0;for(let y=0;y<16;y++)px(p,x,y,W[t]);if(gx%5===1)for(let y=0;y<16;y++)if((y+gx)%7<4)px(p,x,y,W[Math.max(0,t-1)]);}
  if(top){const L=ramp('#e8c890');for(let x=0;x<16;x++){const gx=side?x+16:x;for(let y=0;y<7;y++){const d=((gx-15.5)/15)**2+((y-3)/3.5)**2;if(d<1)px(p,x,y,d<0.55?Bk[0]:L[d<0.8?2:1]);}}}
  if(!side)for(let y=0;y<16;y++)px(p,0,y,W[0]);else for(let y=0;y<16;y++)px(p,15,y,W[0]);};
 T.logTL=mk(p=>log(p,0,1));T.logTR=mk(p=>log(p,1,1));T.logL=mk(p=>log(p,0,0));T.logR=mk(p=>log(p,1,0));
 T.vine=mk(p=>{const G=R('leaf');for(let y=0;y<16;y++)px(p,7+Math.round(Math.sin(y/2.5)),y,G[1]),px(p,8+Math.round(Math.sin(y/2.5)),y,G[2]);ell(p,4,4,3,1.6,G);ell(p,12,11,3,1.6,G);});
 T.vineTop=mk(p=>{const G=R('leaf');for(let y=6;y<16;y++)px(p,7,y,G[1]),px(p,8,y,G[2]);ell(p,8,5,4,3.5,G);ell(p,5,9,2.6,1.4,G);});
 T.spikes=mk(p=>{const M=ramp('#c8c8d8');for(let i=0;i<4;i++)poly(p,[[i*4,16],[i*4+2,6],[i*4+4,16]],M,{n:[-0.4,-0.3,0.8]});for(let i=0;i<4;i++)line(p,i*4+2,7,i*4+3,15,M[1]);});
 const Wt=ramp('#3a90e0');T.water=mk(p=>{p.rect(0,0,16,16,Wt[1]);for(let x=0;x<16;x+=5)px(p,x,(x*3)%16,Wt[2]);});
 for(let f=0;f<2;f++)T['waterT'+f]=mk(p=>{p.rect(0,4,16,12,Wt[1]);for(let x=0;x<16;x++){const y=4+Math.round(Math.sin((x+f*4)/2.5)*1.2);for(let j=y;j<y+2;j++)px(p,x,j,j===y?Wt[3]:Wt[2]);}});
 T.bridge=mk(p=>{const W=R('wood');for(let x=0;x<16;x+=4)box(p,x,2,4,5,W,{bev:1});line(p,0,1,15,1,W[0]);line(p,0,8,15,8,W[0]);});
 T.wall=mk(p=>{const St=ramp(keep?'#5a5668':S.stone);p.rect(0,0,16,16,St[0]);for(const[y,o]of[[0,0],[8,6]])for(let x=-o;x<16;x+=12){box(p,x+1,y+1,11,7,St,{bev:1.5});}});
 T.wallT=mk(p=>{p.blit(T.wall,0,0);const M=ramp('#4a7a4a');for(let x=0;x<16;x++)if(hs(x,1)<0.5)px(p,x,0,M[1]);});
 T.door0=mk(p=>{const W=ramp('#7a4a2a'),I=ramp('#5a5a6a');box(p,1,1,14,15,W,{bev:2});ell(p,8,6,3,2.5,I);for(let y=2;y<16;y+=4)line(p,2,y,13,y,W[0]);});
 T.door1=mk(p=>{const W=ramp('#7a4a2a'),Y=ramp('#f2c230');box(p,1,0,14,16,W,{bev:2});for(let y=1;y<16;y+=4)line(p,2,y,13,y,W[0]);ell(p,8,6,2.6,2.6,Y);px(p,8,6,hex('#1a1424'));px(p,8,7,hex('#1a1424'));px(p,8,8,hex('#1a1424'));});
 T.crumble=mk(p=>{const C=ramp('#c8a070');box(p,0,0,16,16,C,{bev:2});line(p,3,2,7,8,C[0]);line(p,7,8,5,14,C[0]);line(p,10,1,12,9,C[0]);});
 // decorations (no collision)
 const L2=R('leaf'),G2=R('grass');
 T.tuft=mk(p=>{for(const[x,h]of[[4,5],[6,7],[8,4],[10,6],[12,4]])line(p,x,15,x+(x%3-1),15-h,G2[x%2?2:1]);});
 T.flowers=mk(p=>{for(const[x,h,c]of[[3,6,0],[8,9,1],[12,5,2]]){line(p,x,15,x,15-h,G2[1]);const F=ramp(S.flower[c]);ell(p,x,15-h,1.6,1.6,F);}});
 T.rock=mk(p=>{ell(p,8,12,6,4,R('stone'));});
 T.fence=mk(p=>{const W=R('wood');for(const x of[2,10])box(p,x,4,3,12,W,{bev:1});box(p,0,6,16,2,W,{bev:0.6});box(p,0,11,16,2,W,{bev:0.6});});
 T.bushL=mk(p=>{ell(p,14,13,9,7,L2,{clip:(x,y)=>y<16});});T.bushM=mk(p=>{ell(p,8,11,10,9,L2,{clip:(x,y)=>y<16});});T.bushR=mk(p=>{ell(p,2,13,9,7,L2,{clip:(x,y)=>y<16});});
 for(let f=0;f<2;f++)T['torch'+f]=mk(p=>{const W=ramp('#5a3a2a'),F=ramp(f?'#f8d040':'#f07a20');box(p,6,8,4,7,W,{bev:1});ell(p,8,5+f*0.5,2.6,3.6-f*0.6,F,{bias:0.3});px(p,8,5,hex('#fff4c0'));});
 T.chain=mk(p=>{const M=ramp('#7a7890');for(let y=0;y<16;y+=4)ell(p,8,y+2,1.6,2.2,M);});
 T.banner=mk(p=>{const B=ramp('#8a2a4a'),Y=ramp('#f2c230');poly(p,[[3,0],[13,0],[13,16],[8,12],[3,16]],B);ell(p,8,6,2.4,2.4,Y);});
 return T;}

// ---------- backgrounds ----------
export const WORLD_BG={
 1:{set:'meadow',sky:['#7ec8f8','#c8ecff'],far:'#9cc8d8',mid:'#6cc860',near:'#3aa04a',snow:true,trees:'round'},
 2:{set:'forest',sky:['#5aa0d0','#b0e0e8'],far:'#5a8a8a',mid:'#3a8a50',near:'#22603a',snow:false,trees:'pine'},
 3:{set:'hills', sky:['#f0a060','#ffe0a0'],far:'#c08a80',mid:'#c87a3a',near:'#a8502a',snow:false,trees:'round'},
 keep:{set:'keep',sky:['#1a1828','#2a2840'],far:'#2e2c40',mid:'#3a3850',near:'#46445c',snow:false,trees:'none'},
};
const BW=512;
function wave(seed,amps){const r=rng(seed);const ks=amps.map((a,i)=>({a,k:i+1+Math.floor(r()*2)*(i+1),ph:r()*Math.PI*2}));return x=>ks.reduce((s,o)=>s+o.a*Math.sin(2*Math.PI*o.k*x/BW+o.ph),0);}
function layerFar(cfg,seed){const H=150,p=new Pix(BW,H),C=ramp(cfg.far),hgt=wave(seed,[26,14,7,3]);
 for(let x=0;x<BW;x++){const top=Math.round(60-hgt(x)),sl=hgt(x+1)-hgt(x-1);
  for(let y=Math.max(0,top);y<H;y++){let c=sl>0.3?C[3]:sl<-0.3?C[1]:C[2];if(cfg.snow&&y<top+5&&top<52)c=y<top+3?hex('#ffffff'):hex('#dfefff');if(y>H-30)c=mix(c,hex(cfg.sky[1]),0.35);p.set(x,y,c);}}
 return p;}
function layerMid(cfg,seed){const H=130,p=new Pix(BW,H),C=ramp(cfg.mid),hgt=wave(seed,[18,10,5]);const r=rng(seed+5);
 for(let x=0;x<BW;x++){const top=Math.round(62-hgt(x)),sl=hgt(x+1)-hgt(x-1);for(let y=Math.max(0,top);y<H;y++){const d=y-top;p.set(x,y,d<1?C[3]:sl>0.25&&d<6?C[3]:sl<-0.25&&d<4?C[1]:C[2]);}}
 // distant trees along the ridge
 if(cfg.trees!=='none')for(let i=0;i<26;i++){const x=Math.floor(r()*BW),top=Math.round(62-hgt(x));const T=ramp(mix(hex(cfg.mid),hex(cfg.near),0.6));
  if(cfg.trees==='pine'){for(let j=0;j<16;j++){const w=Math.round(j*0.45);for(let k=-w;k<=w;k++)p.set((x+k+BW)%BW,top-16+j+2,k<0?T[2]:T[1]);}}
  else{const rr=5+r()*3;for(let dy=-rr;dy<=rr;dy++)for(let dx=-rr;dx<=rr;dx++)if(dx*dx+dy*dy<=rr*rr)p.set((x+dx+BW)%BW,Math.round(top-rr+dy+2),dx+dy<-2?T[3]:dx+dy>3?T[1]:T[2]);}}
 if(cfg.trees==='none'){// keep: arches and windows in the wall
  for(let x=0;x<BW;x+=64)for(let y=30;y<H;y++)for(let k=0;k<20;k++){const dx=k-10;if(y>50-Math.sqrt(Math.max(0,100-dx*dx))*1.2)p.set(x+22+k,y,C[0]);}}
 return p;}
function layerNear(cfg,seed){const H=90,p=new Pix(BW,H),C=ramp(cfg.near),r=rng(seed+9);
 if(cfg.trees==='none'){for(let x=0;x<BW;x+=128){for(let y=0;y<H;y++)for(let k=0;k<14;k++)p.set(x+k,y,k<3?C[3]:k>10?C[1]:C[2]);}return p;}
 for(let i=0;i<14;i++){const x=Math.floor(i*BW/14+r()*20),rr=10+r()*12,cy=H-rr*0.6;
  for(let dy=-rr;dy<=rr;dy++)for(let dx=-rr*1.3;dx<=rr*1.3;dx++){const d=(dx/(rr*1.3))**2+(dy/rr)**2;if(d>1)continue;const y=Math.round(cy+dy);if(y>=H)continue;const t=dx+dy*1.4<-rr*0.6?3:dx+dy>rr*0.5?1:2;p.set((x+Math.round(dx)+BW)%BW,y,C[t]);}}
 for(let x=0;x<BW;x++)for(let y=H-8;y<H;y++)p.set(x,y,C[1]);
 return p;}

export async function build(www){const out={tiles:{},tileNames:TILE_NAMES,bg:{}};
 for(const[id,S]of Object.entries(SETS)){const T=tileSet(S,id);const sheet=new Pix(16*TILE_NAMES.length,16);TILE_NAMES.forEach((n,i)=>{if(T[n])sheet.blit(T[n],i*16,0);});
  writePNG(path.join(www,'assets',`tiles_${id}.png`),sheet);out.tiles[id]=`assets/tiles_${id}.png`;}
 for(const[w,cfg]of Object.entries(WORLD_BG)){const seed=String(w).length*31+(+w||7)*101;
  const L={far:layerFar(cfg,seed),mid:layerMid(cfg,seed+1),near:layerNear(cfg,seed+2)};
  for(const[k,pix]of Object.entries(L))writePNG(path.join(www,'assets',`bg${w}_${k}.png`),pix);
  out.bg[w]={sky:cfg.sky,set:cfg.set,far:`assets/bg${w}_far.png`,mid:`assets/bg${w}_mid.png`,near:`assets/bg${w}_near.png`};}
 return out;}
