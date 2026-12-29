// 16x16 tiles for each tile set, plus parallax background layers for each world.
import path from 'node:path';
import {Pix,ramp,hex,ell,capsule,poly,px,box,line,rng,noise2,mix,lighter,darker,shift} from './lib.mjs';
import {writePNG} from './png.mjs';

// ---------- tile sets ----------
export const SETS={
 meadow:{grass:'#5cc84a',dirt:'#b8743e',stone:'#a8a0b0',brick:'#c8643a',wood:'#a8703a',leaf:'#3aa04a',flower:['#f8e060','#f06a8a','#ffffff']},
 forest:{grass:'#3fa04e',dirt:'#7a5038',stone:'#8a8a9a',brick:'#a8583a',wood:'#8a5a30',leaf:'#2a7a3a',flower:['#a0e0ff','#f8e060','#d0a0ff']},
 hills: {grass:'#d0b040',dirt:'#a8603a',stone:'#b0a090',brick:'#c8703a',wood:'#9a6030',leaf:'#d8702a',flower:['#f8e060','#e84a3a','#ffffff']},
 // sky worlds: cloud ground
 w4:{style:'cloud',grass:'#ffffff',dirt:'#cfe4f8',stone:'#9ab4d8',brick:'#7a9ad0',wood:'#c8a878',leaf:'#7ad0b0',flower:['#ffe070','#ff9ac0','#ffffff']},
 w5:{style:'cloud',grass:'#c8d0e8',dirt:'#8a94b8',stone:'#6a7098',brick:'#5a6aa8',wood:'#a08870',leaf:'#5aa0a0',flower:['#ffe070','#a0c0ff','#ffffff']},
 w6:{style:'cloud',grass:'#f0d8ff',dirt:'#a88ad8',stone:'#7a6ab8',brick:'#8a5ac0',wood:'#c898a8',leaf:'#6ae0c0',flower:['#80ffd0','#ff9ae0','#ffffff']},
 // water worlds: wet sand, coral and kelp
 w7:{style:'sea',grass:'#f0dc98',dirt:'#d8b070',stone:'#88a0a8',brick:'#e07a6a',wood:'#b08050',leaf:'#3ab08a',flower:['#ff8a70','#ffc04a','#f070b0']},
 w8:{style:'sea',grass:'#6ab89a',dirt:'#4a7a80',stone:'#5a8090',brick:'#4a90a0',wood:'#7a6a50',leaf:'#2a9a5a',flower:['#ff70a0','#a080ff','#60e0d0']},
 w9:{style:'sea',grass:'#a8b8a0',dirt:'#66748a',stone:'#98a4a8',brick:'#7a86a0',wood:'#6a6a58',leaf:'#4a9a80',flower:['#d080ff','#ff9060','#70d0ff']},
 // desert worlds
 w10:{style:'sand',grass:'#f8dc88',dirt:'#e0b060',stone:'#c8a478',brick:'#d08848',wood:'#a87840',leaf:'#5aa84a',flower:['#ff6a7a','#f8f0d0','#ffffff']},
 w11:{style:'sand',grass:'#f0a868',dirt:'#c06a3a',stone:'#a87058',brick:'#b0583a',wood:'#8a5a38',leaf:'#6a9a48',flower:['#ffe070','#f8f0d0','#ffffff']},
 w12:{style:'sand',grass:'#f0d0b0',dirt:'#c098a0',stone:'#a088a0',brick:'#b07890',wood:'#907060',leaf:'#4a9a80',flower:['#ff90c0','#f8f0d0','#ffffff']},
 // fire worlds
 w13:{style:'ash',grass:'#7a6a70',dirt:'#4a3a40',stone:'#6a5a60',brick:'#8a3a2a',wood:'#6a4030',leaf:'#a85a2a',flower:['#ff8a2a','#ffd040','#ff5030']},
 w14:{style:'ash',grass:'#5a4450',dirt:'#34242c',stone:'#54404a',brick:'#a03020',wood:'#5a3028',leaf:'#c04a1a',flower:['#ff6a1a','#ffc030','#ff4020']},
 // the thief's lair
 w15:{style:'ash',grass:'#7a5ab0',dirt:'#2e2444',stone:'#5a4a80',brick:'#6a3a8a',wood:'#5a4060',leaf:'#6a50b0',flower:['#c080ff','#60e0ff','#ff70c0'],glow:'#b060ff'},
 keep_sky:   {grass:'#8a9ac0',dirt:'#5a6a98',stone:'#8a9ac0',wall:'#6a7aa8',brick:'#6a7ab8',wood:'#a88a68',leaf:'#6ab0a0',flower:['#ffffff','#ffffff','#ffffff'],moss:'#e8f0ff',flag:'#3a7ad0'},
 keep_water: {grass:'#5a8a90',dirt:'#3a5a68',stone:'#6a9a98',wall:'#4a7078',brick:'#4a7a80',wood:'#6a5a48',leaf:'#3a9a6a',flower:['#ff8a70','#ff8a70','#ff8a70'],moss:'#3ab07a',flag:'#1a8a8a'},
 keep_desert:{grass:'#d0a868',dirt:'#8a6440',stone:'#d0a870',wall:'#b08850',brick:'#a87848',wood:'#8a5a38',leaf:'#6a9a48',flower:['#f8e0a0','#f8e0a0','#f8e0a0'],moss:'#f0d088',flag:'#c05a2a'},
 keep_fire:  {grass:'#6a4a4a',dirt:'#3a2628',stone:'#7a5450',wall:'#583a3c',brick:'#8a3a2a',wood:'#5a3428',leaf:'#a85a2a',flower:['#ff8a2a','#ff8a2a','#ff8a2a'],moss:'#d8501a',flag:'#e06a1a'},
 keep_shadow:{grass:'#5a4a80',dirt:'#2a2040',stone:'#6a5890',wall:'#463a68',brick:'#5a3a7a',wood:'#4a3450',leaf:'#6a50b0',flower:['#c080ff','#c080ff','#c080ff'],moss:'#8a50d0',flag:'#3a1a5a'},
 keep:  {grass:'#6a6a80',dirt:'#4a4658',stone:'#7a7890',brick:'#5a5468',wood:'#6a4a30',leaf:'#4a6a4a',flower:['#a0a0c0','#a0a0c0','#a0a0c0']},
};
export const TILE_NAMES=['ground','groundT','groundTL','groundTR','groundL','groundR','groundTLR','groundLR','brick','qblock0','qblock1','qblock2','used','hard','plat','platL','platR','logTL','logTR','logL','logR','vine','vineTop','spikes','water','waterT0','waterT1','bridge','wall','wallT','door0','door1','crumble','tuft','flowers','rock','fence','bushL','bushM','bushR','torch0','torch1','chain','banner','quickT0','quickT1','quick','lavaT0','lavaT1','lava','cooled'];

function tileSet(S,id){const T={},R=k=>ramp(S[k]),rnd=rng(id.length*977+3),hs=(x,y)=>{const n=Math.sin(x*12.9898+y*78.233+id.length)*43758.5453;return n-Math.floor(n);};
 const keep=id.startsWith('keep'),sty=S.style||'';
 const dirt=(p,seed)=>{const Dt=R('dirt');p.rect(0,0,16,16,Dt[2]);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){const n=hs(x+seed*16,y);if(n<0.07)px(p,x,y,Dt[1]);else if(n>0.95)px(p,x,y,Dt[3]);}
  if(sty==='cloud'){p.rect(0,0,16,16,Dt[2]);for(const[a,b,rr]of[[3+seed%3,5,4],[12,11,5],[5,14,3]])ell(p,a,b,rr,rr*0.7,[Dt[1],Dt[2],mix(Dt[2],Dt[3],0.5),Dt[3]]);}
  else if(sty==='sand'){for(let y=2;y<16;y+=5)for(let x=0;x<16;x++)px(p,x,y+Math.round(Math.sin((x+seed*3)/2.6)),Dt[y%2?1:3]);}
  else if(sty==='ash'){const gl=hex(S.glow||'#ff7a1a');for(const[a,b,c,d]of[[2,3,6,7],[6,7,5,12],[11,9,14,13]])line(p,a,b,c,d,Dt[0]);if(seed%2===0){line(p,6,7,9,9,gl);px(p,7,8,lighter(gl));px(p,10,9,mix(gl,Dt[2],0.5));}}
  else if(sty==='sea'){for(const[a,b]of[[3,5],[11,3],[7,11],[13,13]]){ell(p,a,b,1.8,1.2,[Dt[1],Dt[1],Dt[3],Dt[3]]);}}
  else for(const[a,b,w]of[[2,4,3],[9,9,4],[4,13,2]]){line(p,a,b,a+w,b,Dt[1]);line(p,a,b-1,a+w-1,b-1,Dt[3]);}
  if(keep){p.rect(0,0,16,16,R('stone')[1]);for(const[y,o]of[[0,0],[8,8]]){for(let x=0;x<16;x++){px(p,x,y,R('stone')[0]);}px(p,(o+7)%16,y+1,R('stone')[0]);for(let j=1;j<8;j++){px(p,o%16,y+j,R('stone')[0]);px(p,(o+1)%16,y+j,R('stone')[3]);}}}};
 const grassTop=(p,l,r)=>{if(sty)return themeTop(p,l,r);const G=R('grass');const bl=[4,5,3,6,4,5,3,4,6,4,5,3,5,4,6,4];
  for(let x=0;x<16;x++){const h=bl[x];for(let y=0;y<h;y++)px(p,x,y,y===0?G[3]:y<h-1?G[2]:G[1]);px(p,x,h,G[0]);if(x%5===2)px(p,x,h+1,G[0]);}
  if(!keep){px(p,3,1,G[3]);px(p,11,2,G[3]);}
  if(l)for(let y=0;y<16;y++){px(p,0,y,y<5?G[1]:R('dirt')[0]);}if(r)for(let y=0;y<16;y++){px(p,15,y,y<5?G[0]:R('dirt')[0]);}};
 // other worlds have cloud, sand or cinder tops instead of grass
 const themeTop=(p,l,r)=>{const G=R('grass'),Dt=R('dirt');
  if(sty==='cloud'){for(let x=0;x<16;x++){const h=5+Math.round(Math.abs(Math.sin((x+1)*0.4))*4);for(let y=0;y<h;y++)px(p,x,y,y<2?G[3]:y<h-2?G[2]:mix(G[1],Dt[2],0.5));}}
  else if(sty==='ash'){for(let x=0;x<16;x++){const h=3+(x*7%4);for(let y=0;y<h;y++)px(p,x,y,y===0?G[3]:y<h-1?G[2]:G[1]);px(p,x,h,G[0]);}}
  else{for(let x=0;x<16;x++){const h=4+Math.round(Math.sin(x/16*Math.PI*2)*1.3);for(let y=0;y<h;y++)px(p,x,y,y===0?G[3]:y<h-1?G[2]:G[1]);if(hs(x,3)<0.2)px(p,x,2,G[1]);}}
  if(l)for(let y=0;y<16;y++)px(p,0,y,y<4?G[1]:Dt[0]);if(r)for(let y=0;y<16;y++)px(p,15,y,y<4?G[0]:Dt[0]);};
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
 T.wall=mk(p=>{const St=ramp(S.wall||(keep?'#5a5668':S.stone));p.rect(0,0,16,16,St[0]);for(const[y,o]of[[0,0],[8,6]])for(let x=-o;x<16;x+=12){box(p,x+1,y+1,11,7,St,{bev:1.5});}});
 T.wallT=mk(p=>{p.blit(T.wall,0,0);const M=ramp(S.moss||'#4a7a4a');for(let x=0;x<16;x++)if(hs(x,1)<0.5)px(p,x,0,M[1]);});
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
 T.banner=mk(p=>{const B=ramp(S.flag||'#8a2a4a'),Y=ramp('#f2c230');poly(p,[[3,0],[13,0],[13,16],[8,12],[3,16]],B);ell(p,8,6,2.4,2.4,Y);});
 // quicksand and lava
 const Q=ramp(mix(hex(sty==='sand'?S.dirt:'#c89a58'),hex('#8a5a30'),0.25)),sw=(p,f,y0)=>{p.rect(0,y0,16,16-y0,Q[1]);for(let y=y0;y<16;y++)for(let x=0;x<16;x++){const v=Math.sin((x+f*8)/16*Math.PI*2+y*0.9);if(v>0.72)px(p,x,y,Q[2]);else if(v<-0.85)px(p,x,y,Q[0]);}};
 T.quick=mk(p=>sw(p,0,0));for(let f=0;f<2;f++)T['quickT'+f]=mk(p=>{sw(p,f,2);for(let x=0;x<16;x++){const y=2+Math.round(Math.sin((x+f*8)/16*Math.PI*2));for(let j=0;j<2;j++)px(p,x,y+j,Q[3-j]);}});
 const La=[hex('#a81a10'),hex('#e84a10'),hex('#ff9a20'),hex('#fff0a0')];const lv=(p,f,y0)=>{p.rect(0,y0,16,16-y0,La[1]);for(let y=y0;y<16;y++)for(let x=0;x<16;x++){const v=Math.sin((x+f*5)*0.8+Math.sin(y*0.7+f)*2);if(v>0.8)px(p,x,y,La[2]);else if(v<-0.8)px(p,x,y,La[0]);}};
 T.lava=mk(p=>lv(p,0,0));for(let f=0;f<2;f++)T['lavaT'+f]=mk(p=>{lv(p,f,4);for(let x=0;x<16;x++){const y=4+Math.round(Math.sin((x+f*8)/16*Math.PI*4)*1.4);px(p,x,y,La[3]);px(p,x,y+1,La[2]);px(p,x,y+2,La[2]);}});
 T.cooled=mk(p=>{const C=ramp('#5a5a6a');box(p,0,0,16,16,C,{bev:3});line(p,3,5,8,8,C[0]);line(p,8,8,12,6,C[0]);px(p,8,9,hex('#ff8a2a'));});
 // themed plants and props
 if(sty==='cloud'){T.tuft=mk(p=>{const W=ramp(S.grass);ell(p,5,14,4,3,W);ell(p,10,14.5,4,2.4,W);});
  T.rock=mk(p=>{const C=ramp(S.leaf);poly(p,[[8,3],[11,15],[5,15]],C,{n:[-0.5,-0.3,0.8]});poly(p,[[12,8],[14,15],[10,15]],C);});}
 if(sty==='sea'){T.tuft=mk(p=>{const K=R('leaf');for(const[x0,h]of[[5,15],[9,11]])for(let i=0;i<h;i++){const x=x0+Math.round(Math.sin(i/2.4+x0)*1.3);px(p,x,15-i,K[2]);px(p,x+1,15-i,K[1]);}});
  T.flowers=mk(p=>{const C=ramp(S.flower[0]);capsule(p,8,15,8,8,1.6,C);capsule(p,8,11,4,6,1.3,C);capsule(p,8,10,12,5,1.3,C);ell(p,4,5,1.7,1.7,C);ell(p,12,4,1.7,1.7,C);ell(p,8,7,1.7,1.7,C);});
  T.spikes=mk(p=>{const C=ramp('#5a2a6a');for(let i=0;i<9;i++){const a=Math.PI+i/8*Math.PI;capsule(p,8,14,8+Math.cos(a)*7.5,14+Math.sin(a)*9,0.9,C,{r2:0.3});}ell(p,8,14,5,4.5,C,{clip:(x,y)=>y<16});});}
 if(sty==='sand'){T.tuft=mk(p=>{for(const[x,h]of[[5,4],[8,6],[11,3]])line(p,x,15,x+(x%2?1:-1),15-h,hex('#b89a50'));});
  T.rock=mk(p=>{const B=ramp('#f4ecd8');ell(p,7,11,4.5,3.8,B);box(p,5,13,5,3,B,{bev:1});px(p,5,11,hex('#2a2024'));px(p,6,11,hex('#2a2024'));px(p,9,11,hex('#2a2024'));px(p,7,14,hex('#2a2024'));});
  T.spikes=mk(p=>{const C=ramp('#4a9a4a');capsule(p,8,16,8,3,2.8,C);capsule(p,3,10,3,7,1.7,C);capsule(p,3,10,8,11,1.5,C);capsule(p,13,9,13,5,1.7,C);capsule(p,13,9,8,10,1.5,C);for(const[a,b]of[[8,4],[7,8],[9,12],[3,7],[13,6]])px(p,a,b,hex('#f8f0d0'));ell(p,8,1.5,1.8,1.5,ramp('#ff6a8a'));});}
 if(sty==='ash'){T.tuft=mk(p=>{const E=hex(S.flower[1]);for(const[x,h]of[[4,4],[8,7],[11,5]]){line(p,x,15,x,15-h,R('dirt')[0]);px(p,x,15-h,E);}});}
 return T;}

// ---------- backgrounds ----------
export const WORLD_BG={
 1:{set:'meadow',sky:['#7ec8f8','#c8ecff'],far:'#9cc8d8',mid:'#6cc860',near:'#3aa04a',snow:true,trees:'round'},
 2:{set:'forest',sky:['#5aa0d0','#b0e0e8'],far:'#5a8a8a',mid:'#3a8a50',near:'#22603a',snow:false,trees:'pine'},
 3:{set:'hills', sky:['#f0a060','#ffe0a0'],far:'#c08a80',mid:'#c87a3a',near:'#a8502a',snow:false,trees:'round'},
 4:{set:'w4',style:'clouds',sky:['#58a8f0','#d8f0ff'],far:'#d0e4f4',mid:'#e4f0fc',near:'#ffffff'},
 5:{set:'w5',style:'clouds',sky:['#2a3458','#7a8ab8'],far:'#5a6690',mid:'#7480a8',near:'#98a4c8',bolt:true},
 6:{set:'w6',style:'clouds',sky:['#1a1440','#6a4aa8'],far:'#5a48a0',mid:'#8a6ac8',near:'#c8a8f0',aurora:true},
 7:{set:'w7',style:'sea',sky:['#58c0f0','#d0f4f0'],far:'#58b0d0',mid:'#3a98b8',near:'#e88a7a'},
 8:{set:'w8',style:'sea',sky:['#2a7aa8','#7ac8c8'],far:'#2a6a90',mid:'#1f5a70',near:'#2a8a5a'},
 9:{set:'w9',style:'sea',sky:['#24406a','#6a9ab0'],far:'#345a80',mid:'#2a4a68',near:'#4a6a80',ruins:true},
 10:{set:'w10',style:'dunes',sky:['#68b8f0','#fff0c0'],far:'#f0cc88',mid:'#e8b868',near:'#d8a050',pyramids:true},
 11:{set:'w11',style:'mesa',sky:['#f08a50','#ffd8a0'],far:'#c87850',mid:'#a85a3a',near:'#8a442c'},
 12:{set:'w12',style:'dunes',sky:['#2a2458','#e08a90'],far:'#a87898',mid:'#885a80',near:'#684468',pyramids:true},
 13:{set:'w13',style:'volcano',sky:['#4a1a20','#e8703a'],far:'#6a3a3a',mid:'#4a2a30',near:'#2e1c24'},
 14:{set:'w14',style:'volcano',sky:['#200a14','#a82a1a'],far:'#4a1c20',mid:'#341418',near:'#1e0c12'},
 15:{set:'w15',style:'spires',sky:['#0c0820','#4a2a70'],far:'#3a2860',mid:'#2a1c48',near:'#1a1230'},
 keep_sky:{set:'keep_sky',sky:['#24345a','#4a6494'],far:'#3a5080',mid:'#4a6090',near:'#5a70a0',trees:'none'},
 keep_water:{set:'keep_water',sky:['#0e2834','#1e4a54'],far:'#1c4450',mid:'#28545c',near:'#346068',trees:'none'},
 keep_desert:{set:'keep_desert',sky:['#3a2818','#6a4a2a'],far:'#5a4028',mid:'#6a4e30',near:'#7a5c3a',trees:'none'},
 keep_fire:{set:'keep_fire',sky:['#200c10','#4a1a16'],far:'#3a1a1c',mid:'#4a2424',near:'#5a2e2c',trees:'none'},
 keep_shadow:{set:'keep_shadow',sky:['#0e0a1c','#241a3c'],far:'#241a3e',mid:'#30244e',near:'#3c2e5e',trees:'none'},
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

// ---------- backgrounds for the other themes ----------
const putW=(p,x,y,c)=>p.set(((Math.round(x)%BW)+BW)%BW,Math.round(y),c);
function blob(p,cx,cy,rx,ry,C,floorY){for(let dy=-Math.ceil(ry);dy<=ry;dy++)for(let dx=-Math.ceil(rx);dx<=rx;dx++){const d=(dx/rx)**2+(dy/ry)**2;if(d>1||cy+dy>=floorY)continue;const t=dy<-ry*0.45?3:dy>ry*0.35?1:2;putW(p,cx+dx,cy+dy,C[t]);}}
function cloudBank(cfg,col,H,seed,size,n){const p=new Pix(BW,H),C=ramp(col),r=rng(seed);
 for(let x=0;x<BW;x++)for(let y=H-Math.round(size*0.9);y<H;y++)p.set(x,y,C[2]);
 for(let i=0;i<n;i++){const x=i*BW/n+r()*20,rr=size*(0.55+r()*0.6);blob(p,x,H-size*0.75-r()*size*0.5,rr*1.35,rr,C,H);}
 return p;}
function themeLayer(cfg,k,seed){const H={far:150,mid:130,near:90}[k],col=cfg[k],C=ramp(col),r=rng(seed*13+k.length*7+k.charCodeAt(0));const st=cfg.style;
 if(st==='clouds'){const p=cloudBank(cfg,col,H,seed+k.length,{far:30,mid:26,near:22}[k],{far:11,mid:13,near:16}[k]);
  if(k==='far')for(let i=0;i<5;i++){const x=i*105+r()*50,y=40+r()*40,L=ramp(cfg.set==='w4'?'#8ac880':cfg.mid);// floating islands
   for(let j=0;j<16;j++){const w=Math.round((1-j/16)**0.7*20);for(let q=-w;q<=w;q++)putW(p,x+q,y+j,j<3?L[3-(j>1?1:0)]:C[q<0?1:0]);}}
  if(cfg.aurora&&k==='far')for(let x=0;x<BW;x++){const y=20+Math.sin(x/BW*Math.PI*4)*10+Math.sin(x/BW*Math.PI*10)*4;for(let j=0;j<22;j++)if((x+j)%2===0)putW(p,x,y+j,mix(hex('#60ffc0'),hex('#a060ff'),j/22));}
  if(cfg.bolt&&k==='mid')for(const x0 of[90,330]){let x=x0;for(let y=66;y<112;y++){if(y%7===0)x+=y%2?6:-5;putW(p,x,y,hex('#fff4a0'));putW(p,x+1,y,hex('#ffe060'));}}
  return p;}
 const p=new Pix(BW,H),hgt=wave(seed+k.length*3,k==='far'?[14,8,4]:k==='mid'?[14,7,4]:[7,4,2]),base={far:70,mid:66,near:50}[k];
 const fillH=f=>{for(let x=0;x<BW;x++){const t=Math.round(f(x)),sl=f((x+2)%BW)-f((x-2+BW)%BW);for(let y=Math.max(0,t);y<H;y++)p.set(x,y,y<t+2?C[3]:y<t+5+Math.abs(sl)*5&&Math.abs(sl)>0.5?(sl<0?C[3]:C[1]):C[2]);}};
 if(st==='sea'){fillH(x=>base-hgt(x)*0.7);
  if(k==='mid'&&cfg.ruins)for(let i=0;i<9;i++){const x=i*57+8,h=26+r()*30;const S2=ramp('#6a88a0');for(let y=base-h;y<H;y++)for(let q=0;q<9;q++)putW(p,x+q,y,q%3===0?S2[1]:q<4?S2[3]:S2[2]);if(i%2)for(let y=0;y<5;y++)for(let q=-3;q<60;q++)putW(p,x+q,base-h-5+y,S2[y<1?3:2]);}
  if(k!=='far')for(let i=0;i<(k==='near'?22:14);i++){const x=i*BW/(k==='near'?22:14)+r()*14,h=20+r()*34;if(i%3===0&&k==='near'){const F=ramp(['#ff8a90','#ffb060','#c080f0'][i%9/3|0]);for(const[a,s,l]of[[0,0,1],[-1,0.25,0.75],[1,0.4,0.9],[-0.5,0.55,0.95]])for(let j=h*s;j<h*l;j++){const dx=a*Math.min(7,(j-h*s)*0.9);for(let q=-1;q<=1;q++)putW(p,x+dx+q,H-20-j,F[q<0?3:q?1:2]);}for(let j=0;j<12;j++)for(let q=-1;q<=1;q++)putW(p,x+q,H-20+j,F[q<0?3:q?1:2]);}
   else for(let j=0;j<h+18;j++){const w=Math.sin(j/5+i)*3;putW(p,x+w,H-j,C[k==='near'?1:3]);putW(p,x+w+1,H-j,C[k==='near'?0:2]);if(j%6===0)for(let q=1;q<5;q++)putW(p,x+w+(j%12?q:-q),H-j-q*0.5,C[k==='near'?1:3]);}}
  return p;}
 if(st==='dunes'){fillH(x=>base-hgt(x));
  if(k==='far'&&cfg.pyramids)for(const[x,h]of[[90,58],[150,36],[360,48]]){for(let j=0;j<h;j++)for(let q=-j;q<=j;q++)putW(p,x+q,base+8-h+j,q<j*0.2?C[3]:C[1]);}
  if(k==='near')for(let i=0;i<7;i++){const x=i*73+r()*30,y=base-hgt(x)+4,G=ramp('#6a9a58');for(let j=0;j<24;j++)for(let q=-2;q<=2;q++)putW(p,x+q,y-j,G[q<0?2:1]);for(let j=0;j<9;j++)for(let q=0;q<3;q++){putW(p,x-7+q,y-10-j,G[2]);putW(p,x+6+q,y-13-j,G[1]);}for(let q=-7;q<8;q++)for(let j=0;j<3;j++)putW(p,x+q,y-(q<0?10:13)+j,G[1]);}
  return p;}
 if(st==='mesa'){fillH(x=>base+14-hgt(x)*0.3);for(let i=0;i<(k==='near'?6:5);i++){const x=i*BW/(k==='near'?6:5)+r()*40,w=22+r()*26,h=(k==='near'?30:52)+r()*22;for(let j=0;j<h+20;j++){const ww=w+(j<h*0.6?0:(j-h*0.6)*0.5)+Math.sin(j*1.3)*1.2;for(let q=-ww;q<=ww;q++)putW(p,x+q,base+14-h+j,j<2?C[3]:(j%11<2)?C[1]:q<-ww*0.4?C[3]:q>ww*0.5?C[1]:C[2]);}}return p;}
 if(st==='volcano'){fillH(x=>base-hgt(x)*0.6);const gl=['#ff7a1a','#ffd050'].map(hex);
  if(k!=='near')for(const[x,h]of k==='far'?[[110,70],[340,56]]:[[230,48],[470,40]]){for(let j=0;j<h;j++){const w=8+j*0.95;for(let q=-w;q<=w;q++)putW(p,x+q,base+10-h+j,q<-w*0.3?C[3]:q>w*0.4?C[1]:C[2]);}
   for(let q=-7;q<8;q++)for(let j=0;j<3;j++)putW(p,x+q,base+9-h+j,gl[j<1?1:0]);for(const[s,l]of[[-1,0.5],[0.3,0.75],[1.2,0.4]])for(let j=0;j<h*l;j++){putW(p,x+s*j*0.6+Math.sin(j/4)*2,base+12-h+j,gl[0]);putW(p,x+s*j*0.6+Math.sin(j/4)*2+1,base+12-h+j,gl[j%5?0:1]);}
   if(k==='far')for(let i=0;i<9;i++)blob(p,x+i*4+r()*8,base-h-4-i*5,5+i*1.1,4+i*0.7,ramp(mix(hex(cfg.sky[0]),hex('#8a6a70'),0.35)),H);}
  else for(let i=0;i<12;i++){const x=i*43+r()*20,h=14+r()*28;for(let j=0;j<h;j++){const w=(j/h)*8;for(let q=-w;q<=w;q++)putW(p,x+q,H-24-h+j+10,q<0?C[2]:C[1]);}}
  return p;}
 // spires: the thief's lair
 fillH(x=>base+6-hgt(x)*0.5);for(let i=0;i<{far:9,mid:11,near:14}[k];i++){const x=i*BW/{far:9,mid:11,near:14}[k]+r()*24,h=(k==='near'?26:50)+r()*40,b=5+r()*7;
  for(let j=0;j<h+16;j++){const w=b*Math.min(1,j/h)**0.8+(j%14<3&&k!=='near'?1.5:0);for(let q=-w;q<=w;q++)putW(p,x+q,base+6-h+j,q<-w*0.3?C[3]:q>w*0.3?C[1]:C[2]);}
  if(k==='mid'&&i%2)for(let j=0;j<5;j++)for(let q=-1;q<2;q++)putW(p,x+q,base+6-h*0.55+j,hex('#d090ff'));}
 return p;}

export async function build(www){const out={tiles:{},tileNames:TILE_NAMES,bg:{}};
 for(const[id,S]of Object.entries(SETS)){const T=tileSet(S,id);const sheet=new Pix(16*TILE_NAMES.length,16);TILE_NAMES.forEach((n,i)=>{if(T[n])sheet.blit(T[n],i*16,0);});
  writePNG(path.join(www,'assets',`tiles_${id}.png`),sheet);out.tiles[id]=`assets/tiles_${id}.png`;}
 for(const[w,cfg]of Object.entries(WORLD_BG)){const seed=String(w).length*31+(+w||7)*101;
  const L=cfg.style?{far:themeLayer(cfg,'far',seed),mid:themeLayer(cfg,'mid',seed+1),near:themeLayer(cfg,'near',seed+2)}:{far:layerFar(cfg,seed),mid:layerMid(cfg,seed+1),near:layerNear(cfg,seed+2)};
  for(const[k,pix]of Object.entries(L))writePNG(path.join(www,'assets',`bg${w}_${k}.png`),pix);
  out.bg[w]={sky:cfg.sky,set:cfg.set,far:`assets/bg${w}_far.png`,mid:`assets/bg${w}_mid.png`,near:`assets/bg${w}_near.png`};}
 return out;}
