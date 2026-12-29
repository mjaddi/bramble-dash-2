'use strict';
/* =========================================================
   Worlds 4 to 15: what each theme adds to the levels, its enemies, its hazards and its boss
   Loaded after entities.js and before player.js
   ========================================================= */
// power numbers: 0 small, 1 big, 2 fire, then the themed ones
const FORMS=['small','big','fire','wing','frog','big','water'];
const P_WING=3,P_FROG=4,P_BEETLE=5,P_WATER=6;
const SUIT_POWER={wing:P_WING,frog:P_FROG,egg:P_BEETLE,drop:P_WATER};
const SUIT_NAME={wing:'WING SUIT! TAP JUMP TO FLAP',frog:'FROG SUIT! HOLD A DIRECTION TO SWIM',egg:'GIANT BEETLE! DOWN + JUMP GETS OFF',drop:'WATER POWER! PUT OUT THE FLAMES'};
const THEME_SUIT={sky:'wing',water:'frog',desert:'egg',fire:'drop'};
const suitFor=(w,s,R)=>{const t=WORLDS[w].theme;if(t!=='mix')return THEME_SUIT[t];return['wing','frog','egg','drop'][R()<0.55&&s<=4?s-1:Math.floor(R()*4)];};
const suitAllowed=(w,pow)=>{const t=WORLDS[w].theme;return pow<3||t==='mix'||SUIT_POWER[THEME_SUIT[t]]===pow;};
const wetAt=(x,y)=>{const A=G.A,W=A.water;if(!W)return false;const tx=Math.floor(x/TS),ty=Math.floor(y/TS);return tx>=0&&ty>=0&&tx<A.w&&ty<A.h&&!!W[ty*A.w+tx];};
function flood(A,x0,x1,y0,y1){if(!A.water)A.water=new Uint8Array(A.w*A.h);for(let y=Math.max(0,y0);y<Math.min(A.h,y1);y++)for(let x=Math.max(0,x0);x<Math.min(A.w,x1);x++)A.water[y*A.w+x]=1;}

/* ===== stages: extra building blocks per theme ===== */
const isSea=(w,s)=>WORLDS[w].theme==='water'&&s%2===0;
function themePool(w,s){const t=WORLDS[w].theme;
 const P={sky:[['mudling',0.6],['shellG',0.5],['shellR',0.4],['thistle',0.5]],water:isSea(w,s)?[['crab',1],['shellR',0.3]]:[['crab',1],['shellG',0.5],['mudling',0.4]],
  desert:[['scorpion',0.9],['tumble',0.6],['shellR',0.4],['mudling',0.4]],fire:[['cinder',1],['flamelet',0.7],['shellR',0.3]]};
 return P[t]||[['crab',0.4],['scorpion',0.6],['cinder',0.7],['flamelet',0.5],['shellR',0.4],['thistle',0.5]];}
function themeChunks(w,s,C,c){const{A,X,fill,ent,coins,deco,enemy,ri,R,d,nEn}=c,t=WORLDS[w].theme;
 const hd=(x,y0,y1)=>{for(let y=y0;y<y1;y++)sT(A,x,y,T.HD);};
 const box=(x0,x1,y0,y1,v)=>{for(let x=x0;x<x1;x++)for(let y=y0;y<y1;y++)sT(A,x,y,v);};
 const K={
  /* sky */
  // pillars with a gap: fly through like a bird, or hop over the low part on foot
  gates:()=>{const n=ri(2,3+Math.round(d*2)),l=n*8+6;fill(X(),X()+l);deco(X(),X()+l);for(let i=0;i<n;i++){const gx=X()+5+i*8,lo=ri(1,3);hd(gx,GY-lo,GY);hd(gx,0,GY-lo-(d>0.5?5:6));coins(gx-1,1,GY-lo-3);coins(gx+1,1,GY-lo-3);}if(R()<0.6)ent('puffbird',X()+l-4,GY-5,{amp:18});return l;},
  isles:()=>{const g=ri(13,16+Math.round(d*8)),x=X();fill(x,x+2);let px=x+4;while(px<x+g-2){const pw=ri(2,4),y=GY-ri(1,4);for(let i=0;i<pw;i++)sT(A,px+i,y,T.PL);if(R()<0.5)coins(px,pw,y-2);if(R()<0.3+d*0.4)ent('puffbird',px+1,y-3,{amp:ri(10,26)});px+=pw+ri(2,3);}fill(px,px+4);return px+4-x;},
  skyway:()=>{const g=ri(16,20),x=X();fill(x,x+3);ent('mover',x+4,GY-2,{range:(g-5)*16,w:3});for(let i=0;i<g-4;i++)if(i%2===0)coins(x+4+i,1,Math.round(GY-6-Math.sin(i/(g-4)*Math.PI*2)*2.5));ent('puffbird',x+Math.floor(g*0.6),GY-7,{amp:20});fill(x+g,x+g+3);return g+3;},
  storm:()=>{const l=ri(14,18);fill(X(),X()+l);deco(X(),X()+l);for(let i=0;i<1+Math.round(d*2);i++)ent('stormcloud',X()+5+i*5,GY-8);for(let i=0;i<nEn(0.6);i++)ent(enemy(),X()+ri(4,l-2),GY-1);return l;},
  gust:()=>{const g=ri(3,4),l=g+14,x=X();fill(x,x+7);fill(x+7+g,x+l);ent('wind',x+2,GY-9,{tw:l-4,th:9,push:-0.55});coins(x+7,g,GY-5);return l;},
  /* water */
  lagoon:()=>{const l=ri(24,30),x=X();fill(x,x+l+10);for(let i=0;i<5;i++){hd(x+i,GY-1-i,GY);hd(x+l+9-i,GY-1-i,GY);}
   flood(A,x+5,x+l+5,GY-4,GY);for(let i=8;i<l;i+=ri(5,7)){if(R()<0.5)hd(x+i,GY-2,GY);else ent(R()<0.5?'urchin':'crab',x+i,GY-1);}for(let i=0;i<2+Math.round(d*2);i++)ent('fish',x+ri(9,l),GY-ri(2,4));coins(x+10,ri(4,7),GY-3);return l+10;},
  fishes:()=>{const l=ri(14,18);fill(X(),X()+l);deco(X(),X()+l);for(let i=0;i<2+Math.round(d*3);i++)ent('fish',X()+ri(3,l-2),GY-ri(2,6));coins(X()+4,ri(4,8),GY-ri(3,5));return l;},
  jellies:()=>{const l=ri(14,18);fill(X(),X()+l);deco(X(),X()+l);for(let i=0;i<2+Math.round(d*2);i++)ent('jelly',X()+4+i*4,GY-4,{amp:ri(18,34)});return l;},
  reef:()=>{const n=ri(2,4),l=n*7+4;fill(X(),X()+l);deco(X(),X()+l);for(let i=0;i<n;i++){const gx=X()+4+i*7,lo=ri(1,4);hd(gx,GY-lo,GY);hd(gx+1,GY-Math.max(1,lo-1),GY);hd(gx,3,GY-lo-4);if(R()<0.5)ent('urchin',gx+3,GY-1);else coins(gx+2,3,GY-4);}return l;},
  urchins:()=>{const l=ri(12,16);fill(X(),X()+l);deco(X(),X()+l);for(let i=3;i<l-1;i+=ri(3,5))ent('urchin',X()+i,R()<0.4?GY-ri(3,5):GY-1);return l;},
  /* desert */
  quick:()=>{const g=ri(5,7+Math.round(d*2)),l=g+7,x=X();fill(x,x+l);box(x+3,x+3+g,GY,ROWS,T.QS);if(R()<0.5+d*0.4)ent('worm',x+3+Math.floor(g/2),GY-1);if(R()<0.6)coins(x+4,g-2,GY-4);deco(x+3+g,x+l);return l;},
  cacti:()=>{const n=ri(2,4),l=n*5+4;fill(X(),X()+l);for(let i=0;i<n;i++)sT(A,X()+4+i*5,GY-1,T.SP);deco(X(),X()+l);if(R()<0.5)ent('tumble',X()+l-2,GY-2);return l;},
  tumbles:()=>{const l=ri(14,18);fill(X(),X()+l);deco(X(),X()+l);for(let i=0;i<1+Math.round(d*2);i++)ent('tumble',X()+6+i*5,GY-2);if(R()<0.5)ent('vulture',X()+l-4,GY-8);return l;},
  ruins:()=>{const x=X(),n=ri(2,3),l=n*6+5;fill(x,x+l);for(let i=0;i<n;i++){const h=ri(2,3);hd(x+3+i*6,GY-h,GY);hd(x+4+i*6,GY-h,GY);if(i<n-1)for(let k=0;k<4;k++)if(R()<0.6)sT(A,x+5+i*6+k,GY-h-3>0?GY-5:GY-5,T.BR);}ent('vulture',x+l-4,GY-9);for(let i=0;i<nEn(0.7);i++)ent(enemy(),x+l-2-i*2,GY-1);return l;},
  crumbs:()=>{const g=ri(7,9),l=g+6,x=X();fill(x,x+l);box(x+3,x+3+g,GY,ROWS,t==='fire'||t==='mix'&&s===4?T.E:T.QS);if(t==='fire'||t==='mix'&&s===4)box(x+3,x+3+g,GY+1,ROWS,T.LV);for(let i=0;i<g;i++)if(i%4!==3)sT(A,x+3+i,GY-2,T.CR);return l;},
  /* fire */
  lava:()=>{const g=ri(3,4+Math.round(d)),l=g+7,x=X();fill(x,x+l);box(x+3,x+3+g,GY,GY+1,T.E);box(x+3,x+3+g,GY+1,ROWS,T.LV);for(let i=0;i<1+(d>0.92?1:0);i++)ent('ember',x+4+i*2,GY+1,{wait:40+i*50});deco(x+3+g,x+l);return l;},
  lavaisles:()=>{const g=ri(12,17),x=X();fill(x,x+3);box(x+3,x+g+8,GY+1,ROWS,T.LV);let px=x+4;while(px<x+g){const pw=ri(2,3),y=GY-ri(1,3);for(let i=0;i<pw;i++)sT(A,px+i,y,T.PL);if(R()<0.4)ent('ember',px+pw,GY+1,{wait:ri(20,100)});px+=pw+ri(1,2);}for(let q=px;q<x+g+8;q++)for(let y=GY;y<ROWS;y++)sT(A,q,y,T.E);fill(px,px+4);return px+4-x;},
  jets:()=>{const n=ri(2,3+Math.round(d)),l=n*5+5;fill(X(),X()+l);deco(X(),X()+l);for(let i=0;i<n;i++)ent('jet',X()+4+i*5,GY-1,{wait:i*55});return l;},
  flames:()=>{const l=ri(12,16);fill(X(),X()+l);deco(X(),X()+l);for(let i=0;i<nEn(0.9);i++)ent('flamelet',X()+ri(4,l-2),GY-1);if(R()<0.5)coins(X()+3,5,GY-4);return l;},
  shades:()=>{const l=ri(14,18);fill(X(),X()+l);deco(X(),X()+l);for(let i=0;i<2;i++)ent('shade',X()+6+i*6,GY-5);return l;},
 };
 Object.assign(C,K);
 const plans={
  sky:{1:['gates','isles','flat','blocks','storm','floats','terrace','pit'],2:['isles','skyway','blocks','gates','gust','logs','floats'],3:['gust','terrace','isles','blocks','storm','stairs','gates','skyway'],4:['skyway','storm','gates','isles','gust','blocks','floats','mover']},
  water:{1:['lagoon','flat','pit','blocks','bridge','floats','terrace'],2:['fishes','reef','terrace','jellies','blocks','urchins','flat'],3:['floats','lagoon','blocks','mover','stairs','bridge','logs','terrace'],4:['reef','jellies','fishes','urchins','blocks','stairs','reef']},
  desert:{1:['quick','cacti','flat','blocks','terrace','quick','ruins'],2:['tumbles','quick','ruins','pit','blocks','crumbs','cacti'],3:['quick','terrace','blocks','cacti','tumbles','crumbs','floats','stairs'],4:['crumbs','quick','ruins','tumbles','mover','blocks','cacti','quick']},
  fire:{1:['lava','flames','blocks','jets','terrace','pit','flat'],2:['lavaisles','blocks','flames','crumbs','lava','logs','jets'],3:['jets','floats','lava','terrace','blocks','lavaisles','flames','bridge'],4:['crumbs','lavaisles','jets','mover','blocks','lava','stairs','flames']},
  mix:{1:['gates','isles','shades','gust','quick','lava','blocks','storm','skyway'],2:['lagoon','floats','jets','blocks','isles','lagoon','tumbles','shades'],3:['quick','crumbs','lava','gates','blocks','ruins','shades','storm'],4:['lavaisles','jets','isles','quick','blocks','shades','flames','gust','lagoon']},
 };
 return plans[t][s];}
// after the middle of the stage is laid out (before the goal): water in the pools, lava in the pits
function themeFinish(w,s,A,end){const t=WORLDS[w].theme;
 if(isSea(w,s)){for(let x=9;x<end;x++)if(gT(A,x,ROWS-1)===T.E)sT(A,x,ROWS-1,T.G);flood(A,9,end+11,GY-7,ROWS);return;}
 const pool=t==='water'||(t==='mix'&&s===2),lava=t==='fire'||(t==='mix'&&s===4);if(!pool&&!lava)return;let run=0;
 for(let x=14;x<end;x++){const open=gT(A,x,ROWS-1)===T.E;run=open?run+1:0;if(!open)continue;
  if(pool){sT(A,x,ROWS-1,T.G);flood(A,x,x+1,GY,ROWS-1);if(run%7===4)A.ents.push({kind:'leaper',tx:x,ty:GY+1,wait:(x*37)%120});}
  else{for(let y=GY+1;y<ROWS;y++)if(gT(A,x,y)===T.E)sT(A,x,y,T.LV);if(run%8===4)A.ents.push({kind:'ember',tx:x,ty:GY+1,wait:(x*37)%120});}}}

/* ===== keeps: trap rooms that match the theme ===== */
function themeRoom(A,{ox,oy},R,ri,w,theme,kind){const fy=oy+RH-3,ent=(k,tx,ty,o={})=>A.ents.push(Object.assign({kind:k,tx,ty},o)),plat=(x,y,n,t=T.PL)=>{for(let i=0;i<n;i++)sT(A,ox+x+i,oy+y,t);};
 const pits=(t,deep)=>{for(let x=4;x<26;x++)if(x<11||x>18){sT(A,ox+x,oy+RH-2,t);if(deep)sT(A,ox+x,oy+RH-1,t);}};const steps=()=>{plat(4,RH-6,3,T.HD);plat(21,RH-6,3,T.HD);plat(8,RH-5,2);plat(20,RH-5,2);};
 if(theme==='sky'){if(kind===0){ent('wind',ox+2,oy+2,{tw:26,th:13,push:R()<0.5?0.5:-0.5});ent('stormcloud',ox+20,oy+3);plat(5,RH-6,4);plat(20,RH-6,4);}
  else if(kind===1){ent('stormcloud',ox+8,oy+3);ent('stormcloud',ox+22,oy+3);plat(5,RH-6,5);plat(19,RH-6,5);}else{pits(T.SP);steps();ent('puffbird',ox+15,oy+6,{amp:26});ent('puffbird',ox+23,oy+7,{amp:18});}}
 else if(theme==='water'){if(kind<2){flood(A,ox+1,ox+RW-1,oy+4,oy+RH-2);for(let i=0;i<3;i++)ent('fish',ox+6+i*7,oy+6+i*2);if(kind){for(const x of[8,21]){for(let y=RH-6;y<RH-2;y++)sT(A,ox+x,oy+y,T.HD);ent('urchin',ox+x,oy+RH-7);}}else{ent('jelly',ox+9,oy+8,{amp:36});ent('jelly',ox+21,oy+8,{amp:36});}}
  else{for(const x of[6,11,20,24])ent('crab',ox+x,fy);plat(5,RH-6,5);plat(20,RH-6,5);}}
 else if(theme==='desert'){if(kind===0){pits(T.QS,true);steps();ent('vulture',ox+22,oy+4);}else if(kind===1){for(const x of[7,20,24])ent('scorpion',ox+x,fy);ent('tumble',ox+10,fy);plat(5,RH-6,5);plat(20,RH-6,5);}
  else{pits(T.QS,true);for(let x=4;x<26;x++)if(x<11||x>18)sT(A,ox+x,oy+RH-6,T.CR);plat(11,RH-6,1,T.HD);plat(18,RH-6,1,T.HD);}}
 else{if(kind===0){pits(T.LV);steps();ent('ember',ox+7,oy+RH-2,{wait:30});ent('ember',ox+22,oy+RH-2,{wait:80});}else if(kind===1){for(const[i,x]of[5,9,19,24].entries())ent('jet',ox+x,fy,{wait:i*50});plat(6,RH-6,4);plat(20,RH-6,4);}
  else{ent('flamelet',ox+7,fy);ent('flamelet',ox+22,fy);ent('cinder',ox+19,fy);plat(5,RH-6,5);plat(20,RH-6,5);}}}

/* ===== enemies ===== */
Object.assign(SIZES,{puffbird:[16,14],stormcloud:[26,16],fish:[18,12],leaper:[14,12],jelly:[16,14],urchin:[16,16],crab:[16,12],scorpion:[16,12],tumble:[16,16],vulture:[20,14],worm:[14,26],flamelet:[14,16],cinder:[16,15],ember:[12,12],shade:[16,18],beetle:[28,16],
 boss2:[34,38],boss3:[46,42],boss4:[48,26],boss5:[44,32],boss6:[22,40]});
const INIT={
 puffbird:e=>{e.baseY=e.y;e.vx=-0.6;e.noGrav=true;},stormcloud:e=>{e.baseY=e.y;e.t=60;},
 fish:e=>{e.vx=-0.8;e.baseY=e.y;},leaper:e=>{e.baseY=e.y+20;e.y=e.baseY;e.t=e.wait||60;e.spiky=true;},ember:e=>{e.baseY=e.y+10;e.y=e.baseY;e.t=e.wait||60;e.spiky=true;e.fireproof=true;},
 jelly:e=>{e.baseY=e.y;e.spiky=true;e.t=e.tx*9%100;},urchin:e=>{e.spiky=true;},crab:e=>{e.vx=-0.6;},scorpion:e=>{e.vx=-0.5;e.spiky=true;},tumble:e=>{e.vx=-1.1;},
 vulture:e=>{e.baseY=e.y;e.state='glide';e.vx=-0.9;e.t=60;},worm:e=>{e.x=e.tx*TS+1;e.baseY=(e.ty+1)*TS;e.y=e.baseY;e.hide=1;e.spiky=true;e.noStomp=true;e.state='down';e.t=50;e.clip=true;},
 flamelet:e=>{e.vx=-0.3;e.spiky=true;e.fireproof=true;e.t=e.tx%50;},cinder:e=>{e.vx=-0.5;e.fireproof=true;},shade:e=>{e.spiky=true;},
 jet:e=>{e.enemy=false;e.w=12;e.h=50;e.x=e.tx*TS+2;e.y=(e.ty+1)*TS-50;e.t=e.wait||0;},wind:e=>{e.enemy=false;e.x=e.tx*TS;e.y=e.ty*TS;e.w=e.tw*TS;e.h=e.th*TS;},
 beetle:e=>{e.enemy=false;},
};
for(const k of[2,3,4,5,6])INIT['boss'+k]=(e,d)=>{const i=(d.world-1)%3;e.boss=true;e.lv=d.world===15?3:i;e.hp=d.world===15?14:6+i*2;e.state='intro';e.t=90;e.face=-1;e.y=(d.ty+1)*TS-e.h;e.count=0;};

U.puffbird=e=>U.buzzer(e);
function shoot(x,y,vx,vy,spr,o={}){G.shots.push(Object.assign({x:x-4,y:y-4,vx,vy,spr,g:0.12},o));}
U.stormcloud=e=>{e.y=e.baseY+Math.sin(G.frame*0.04)*4;e.t--;const dx=player.x-(e.x+7);if(e.t>30&&Math.abs(dx)<200)e.x+=clamp(dx*0.02,-0.8,0.8);if(e.t<=0){e.t=130;shoot(e.x+13,e.y+18,0,1.5,'spark',{g:0.08});SFX.zap();}};
U.fish=e=>{e.t++;e.x+=e.vx;const ahead=e.vx<0?e.x-2:e.x+e.w+2;if(!wetAt(ahead,e.y+6)||boxHits(e.x,e.y,e.w,e.h)){e.vx=-e.vx;e.x+=e.vx*2;}const y=e.baseY+Math.sin(e.t*0.05)*6;if(wetAt(e.x+8,y-3))e.y=y;};
// jumps out of a pool (fish) or a lava pit (ember)
U.leaper=U.ember=e=>{if(e.t>0){e.t--;e.y=e.baseY;e.enemy=false;if(e.t===0){e.vy=e.kind==='ember'?-6.4:-5.6;e.enemy=true;}return;}e.vy+=0.16;e.y+=e.vy;if(e.vy>0&&e.y>=e.baseY)e.t=80;else if(e.kind==='ember'&&G.frame%4===0)G.parts.push({type:'ember',x:e.x+6,y:e.y+8,vx:0,vy:0.3,t:4,r:2});};
U.jelly=e=>{e.t++;e.y=e.baseY+Math.sin(e.t*0.03)*(e.amp||24);if(A_dry(e))e.y=Math.max(e.y,surfaceBelow(e));};
const A_dry=e=>G.A.water&&!wetAt(e.x+8,e.y);function surfaceBelow(e){let y=e.y;for(let i=0;i<40&&!wetAt(e.x+8,y);i++)y+=4;return y;}
U.urchin=()=>{};
U.crab=e=>{e.t++;const v=e.vx;if(e.t%150>110){e.vx=0;walkPhys(e);e.vx=v;return;}walkPhys(e,0.3,true);};
U.scorpion=e=>walkPhys(e,0.3,true);U.cinder=e=>walkPhys(e);
U.tumble=e=>{walkPhys(e,0.2);if(e.onGround)e.vy=-3;};
U.vulture=e=>{e.t--;if(e.state==='glide'){e.x+=e.vx;e.y=approach(e.y,e.baseY,1);if(boxHits(e.x,e.y,e.w,e.h)||Math.abs(e.x-e.tx*TS)>140){e.vx=-e.vx;e.x+=e.vx*2;}if(e.t<=0&&Math.abs(player.x-e.x)<80&&player.y>e.y+20){e.state='dive';e.vx=Math.sign(player.x-e.x||1)*1.3;}}
 else{e.x+=e.vx;e.y+=2.1;if(e.y+e.h>player.y+player.h-8||boxHits(e.x,e.y+4,e.w,e.h)){e.state='glide';e.t=110;}}};
U.worm=e=>U.snap(e);
U.flamelet=e=>{e.t++;walkPhys(e,0.2);if(e.onGround&&e.t%70===0){e.vy=-3.4;e.vx=Math.sign(player.x-e.x||1)*0.7;}else if(e.onGround&&e.t%70===20)e.vx*=0.4;if(G.frame%9===0)G.parts.push({type:'ember',x:e.x+7,y:e.y,vx:0,vy:-0.5,t:6,r:2});};
// shades creep up on you while your back is turned and freeze when you look at them
U.shade=e=>{e.t++;const dx=player.x+6-(e.x+8),dy=player.y+player.h/2-(e.y+9),seen=Math.sign(dx)===-player.face;e.frozen=seen;if(!seen){const m=Math.hypot(dx,dy)||1;e.x+=dx/m*0.8;e.y+=dy/m*0.8;}else e.y+=Math.sin(e.t*0.08)*0.2;e.vx=dx>0?0.01:-0.01;};
U.jet=e=>{const c=e.t++%170;e.on=c>=110;e.warn=c>=80&&!e.on;if(c===110&&onScreen(e,0))SFX.burn();if(e.on&&!player.dying&&overlap(e,player))hurtPlayer();};
U.wind=e=>{const p=player;if(p.dying||p.goal||p.climb||!overlap(e,p))return;const nx=p.x+e.push*(p.onGround?0.6:1);if(!boxHits(nx,p.y,p.w,p.h))p.x=clamp(nx,0,G.A.w*TS-p.w);};
// a beetle waiting for a rider
U.beetle=e=>{G.sandWalk=true;e.vx=0;walkPhys(e);G.sandWalk=false;const p=player;if(p.big&&p.mountT<=0&&!p.dying&&!p.climb&&p.vy>=0&&overlap(e,p)){e.remove=true;collectPower('egg');}};
function dismount(vy){const p=player;SAVE.power=1;p.mountT=35;p.vy=vy;p.onGround=false;p.jumping=true;const e=mkEnt({kind:'beetle',tx:0,ty:0});e.x=p.x+p.w/2-e.w/2;e.y=p.y+p.h-e.h-0.5;if(boxHits(e.x,e.y,e.w,e.h))e.x=p.x+(boxHits(p.x+13,e.y,16,e.h)?p.w-e.w:0);if(boxHits(e.x,e.y,e.w,e.h))return;e.active=true;G.ents.push(e);}

/* ===== bosses ===== */
const BOSS={boss1:{name:'THORNBACK'},boss2:{name:'GALEWING'},boss3:{name:'SPINEBELLY'},boss4:{name:'SCORCHTAIL'},boss5:{name:'CINDERMAW'},boss6:{name:'LANTERN THIEF'}};
const BFLOOR=(17-2)*16;
const aim=(e,x,y,v)=>{const dx=player.x+6-x,dy=player.y+player.h/2-y,m=Math.hypot(dx,dy)||1;return[dx/m*v,dy/m*v];};
const inRoom=e=>{e.x=clamp(e.x,18,G.A.w*TS-18-e.w);};
function bossStep(e){e.t--;if(e.inv>0)e.inv--;e.anim=(e.anim||0)+1;if(e.state==='down'){e.vy+=0.2;e.y+=e.vy;if(e.y>G.A.h*TS+40)e.remove=true;return true;}return false;}
// Galewing glides about dropping feathers, hovers above you, then dives and gets stuck in the floor
U.boss2=e=>{if(bossStep(e))return;const p=player,cx=e.x+e.w/2;
 if(e.state==='intro'){e.y=approach(e.y,40,2);if(e.t<=0){e.state='fly';e.t=150;}}
 else if(e.state==='fly'){e.x+=Math.sin(e.anim*0.025)*(2.2+e.lv*0.4);e.y=approach(e.y,40+Math.sin(e.anim*0.07)*12,1.6);inRoom(e);
  if(e.anim%(66-e.lv*10)===0){const[a,b]=aim(e,cx,e.y+30,1.9+e.lv*0.25);shoot(cx,e.y+30,a,b,'feather',{g:0});}if(e.t<=0){e.state='aim';e.t=55-e.lv*6;}}
 else if(e.state==='aim'){e.x+=clamp(p.x+6-cx,-3,3);inRoom(e);e.shake=e.t<20?(e.t%4<2?1:-1):0;if(e.t<=0){e.state='dive';e.shake=0;SFX.pound();}}
 else if(e.state==='dive'){e.y+=5.5;if(e.y+e.h>=BFLOOR){e.y=BFLOOR-e.h;e.state='dazed';e.t=140-e.lv*12;SFX.boom();G.shake=12;puff(cx,BFLOOR-4,8);}}
 else if(e.state==='dazed'||e.state==='hurt'){if(e.t<=0){e.state='fly';e.t=170-e.lv*15;e.anim=0;}}};
// Spinebelly chases you puffed up and spiky, then runs out of air and sinks
U.boss3=e=>{if(bossStep(e))return;const p=player,cx=e.x+e.w/2,cy=e.y+e.h/2;
 const size=(w,h)=>{if(e.w!==w){e.x+=(e.w-w)/2;e.y+=e.h-h;e.w=w;e.h=h;e.x=clamp(e.x,17,G.A.w*TS-17-w);e.y=clamp(e.y,TS*2,BFLOOR-h);}};
 if(e.state==='intro'){if(e.t<=0){e.state='chase';e.t=250;}}
 else if(e.state==='chase'){size(46,42);const v=0.75+e.lv*0.15;e.vx=approach(e.vx,Math.sign(p.x+6-cx)*v,0.03);e.vy=approach(e.vy,Math.sign(p.y+15-cy)*v*0.8,0.03);e.x+=e.vx;e.y=clamp(e.y+e.vy,TS*3,BFLOOR-e.h);inRoom(e);e.face=p.x<cx?-1:1;
  if(e.anim%(120-e.lv*18)===0){const[a,b]=aim(e,cx,cy,1.5);for(const r of[-0.4,0,0.4])shoot(cx,cy,a*Math.cos(r)-b*Math.sin(r),a*Math.sin(r)+b*Math.cos(r),'spark',{g:0,life:220});SFX.shoot();}
  if(e.t<=0){e.state='dazed';e.t=190-e.lv*15;SFX.deflate();}}
 else if(e.state==='dazed'){size(32,24);e.y=Math.min(e.y+1.6,BFLOOR-e.h);e.x+=Math.sin(e.anim*0.2)*0.5;inRoom(e);if(e.t<=0){e.state='chase';e.t=260;SFX.sprout();}}
 else if(e.state==='hurt'){if(e.t<=0){e.state='chase';e.t=230;SFX.sprout();}}};
// Scorchtail stalks you, slams its tail and gets the stinger stuck in the ground
U.boss4=e=>{if(bossStep(e))return;const p=player,cx=e.x+e.w/2,dx=p.x+6-cx;
 if(e.state==='intro'){walkPhys(e);if(e.t<=0){e.state='walk';e.t=100;}}
 else if(e.state==='walk'){e.face=dx<0?-1:1;e.vx=e.face*(0.7+e.lv*0.2);walkPhys(e);if(e.anim%(105-e.lv*14)===0){for(let i=0;i<=e.lv;i++)shoot(cx,e.y-14,e.face*(1.5+i*0.8),-3.6-i*0.4,'sand');SFX.shoot();}
  if(Math.abs(dx)<72||e.t<=0){if(Math.abs(dx)>150){e.state='leap';e.vy=-6;e.vx=e.face*2.6;}else{e.state='wind';e.t=40-e.lv*4;}}}
 else if(e.state==='leap'){const v=e.vx;walkPhys(e);if(e.onGround){e.vx=0;e.state='wind';e.t=26;G.shake=8;SFX.thud();}else e.vx=v;}
 else if(e.state==='wind'){e.vx=0;walkPhys(e);e.shake=e.t%4<2?1:-1;if(e.t<=0){e.shake=0;e.state='dazed';e.t=140-e.lv*12;SFX.boom();G.shake=12;const tip=e.face<0?e.x-14:e.x+e.w+14;puff(tip,BFLOOR-4,7);if(!p.dying&&Math.abs(p.x+6-tip)<22&&p.y+p.h>BFLOOR-34)hurtPlayer();}}
 else if(e.state==='dazed'||e.state==='hurt'){if(e.state==='dazed')e.vx=0;walkPhys(e);if(e.t<=0){e.state='walk';e.t=120;}}};
// Cindermaw hops, every landing sends fire along the floor; after a few hops it cools down
U.boss5=e=>{if(bossStep(e))return;const p=player,cx=e.x+e.w/2;
 if(e.state==='intro'){walkPhys(e);if(e.t<=0){e.state='sit';e.t=30;}}
 else if(e.state==='sit'){e.vx=0;walkPhys(e);if(e.t<=0){if(e.count>=3+e.lv){e.count=0;e.state='dazed';e.t=165-e.lv*15;SFX.deflate();}else if(e.count%3===2&&!e.spat){e.state='spit';e.t=36;e.spat=true;}else{e.spat=false;e.count++;e.state='hop';e.vy=-6.4;e.vx=clamp((p.x+6-cx)/52,-2.4,2.4);SFX.jump();}}}
 else if(e.state==='hop'){const v=e.vx;walkPhys(e,0.24);if(e.onGround){e.state='sit';e.t=34-e.lv*5;e.vx=0;G.shake=9;SFX.thud();for(const s of[-1,1])shoot(cx+s*20,BFLOOR-6,s*(1.9+e.lv*0.2),0,'flame',{g:0,life:75,floor:true});}else if(!e.hitWall)e.vx=v;}
 else if(e.state==='spit'){walkPhys(e);if(e.t===16){for(let i=0;i<3;i++)shoot(cx,e.y+8,Math.sign(p.x-cx||1)*(1+i*0.9),-4.4,'flame');SFX.burn();}if(e.t<=0){e.state='sit';e.t=20;}}
 else if(e.state==='dazed'||e.state==='hurt'){e.vx=0;walkPhys(e);if(e.t<=0){e.state='sit';e.t=20;}}};
// The Lantern Thief blinks around the room throwing shadow orbs, then has to rest
U.boss6=e=>{if(bossStep(e))return;const p=player,cx=e.x+e.w/2,mad=e.hp<=7;
 const blink=(x,y)=>{sparkle(e.x+11,e.y+20,10);e.x=x;e.y=y;sparkle(e.x+11,e.y+20,10);SFX.twirl();};
 if(e.state==='intro'){e.y=approach(e.y,96,1);if(e.t<=0){e.state='float';e.t=60;}}
 else if(e.state==='float'){e.y+=Math.sin(e.anim*0.08)*0.5;e.face=p.x<cx?-1:1;if(e.t<=0){e.state='cast';e.t=36;}}
 else if(e.state==='cast'){if(e.t===12){const n=mad?5:3,[a,b]=aim(e,cx,e.y+10,mad?2.3:1.9);for(let i=0;i<n;i++){const r=(i-(n-1)/2)*0.32;shoot(cx,e.y+10,a*Math.cos(r)-b*Math.sin(r),a*Math.sin(r)+b*Math.cos(r),'orb',{g:0,life:260});}SFX.shoot();}
  if(e.t<=0){if(++e.count>=(mad?4:3)){e.count=0;blink(clamp(p.x+(p.x<240?110:-110),40,G.A.w*TS-70),BFLOOR-e.h);e.state='dazed';e.t=mad?120:150;SFX.deflate();}
   else{const spots=[50,160,290,400].filter(x=>Math.abs(x-p.x)>70);blink(spots[Math.floor(Math.random()*spots.length)],60+Math.random()*70);e.state='float';e.t=mad?34:55;
    if(mad&&e.count===1&&G.ents.filter(o=>o.kind==='shade'&&!o.dead).length<2){const s=mkEnt({kind:'shade',tx:p.x<240?26:3,ty:5});s.active=true;G.ents.push(s);}}}}
 else if(e.state==='dazed'||e.state==='hurt'){if(e.t<=0){blink(p.x<240?380:60,90);e.state='float';e.t=50;}}};

/* ===== which picture each one uses ===== */
const f1=n=>(G.frame>>n)&1;
const SPR={leaper:()=>'fish_'+f1(3),fish:()=>'fish_'+f1(3),ember:()=>'flame_'+f1(2),worm:e=>'worm_'+(e.state==='open'?f1(4):0),beetle:()=>'beetle_0',urchin:()=>'urchin',vulture:e=>'vulture_'+(e.state==='dive'?1:f1(4)),shade:e=>'shade_'+(e.frozen?0:f1(3)),stormcloud:e=>'stormcloud_'+(e.t<30?f1(2):0),
 boss2:e=>e.state==='dazed'||e.state==='hurt'||e.state==='down'?'boss2_hurt':'boss2_fly'+(e.state==='dive'?1:f1(3)),
 boss3:e=>e.state==='chase'||e.state==='intro'?'boss3_big'+f1(3):e.state==='dazed'?'boss3_small':'boss3_hurt',
 boss4:e=>e.state==='dazed'?'boss4_stuck':e.state==='hurt'||e.state==='down'?'boss4_hurt':e.state==='wind'?'boss4_wind':'boss4_walk'+f1(3),
 boss5:e=>e.state==='dazed'?'boss5_tired':e.state==='hurt'||e.state==='down'?'boss5_hurt':e.state==='hop'?'boss5_jump':e.state==='spit'?'boss5_spit':'boss5_idle',
 boss6:e=>e.state==='dazed'?'boss6_kneel':e.state==='hurt'||e.state==='down'?'boss6_hurt':e.state==='cast'?'boss6_cast':'boss6_float'+f1(4)};
for(const k of['puffbird','jelly','crab','scorpion','tumble','flamelet','cinder'])SPR[k]=()=>k+'_'+f1(3);
function drawJet(e,ox,oy){const x=e.x+6+ox,b=e.y+e.h+oy;ctx.fillStyle='#3a2a30';ctx.fillRect(Math.round(x)-7,Math.round(b)-3,14,3);
 if(e.warn){for(let i=0;i<3;i++)disc(x+(i-1)*4,b-4-((G.frame+i*5)%12),1.5,'#ff9a2a');}
 if(e.on)for(let i=0;i<9;i++){const k=(i+((G.frame*0.35)%1))/9,y=b-k*50,r=7-k*4;disc(x+Math.sin(G.frame*0.4+i)*2,y,r,i<3?'#ffe27a':i<6?'#ff8a2a':'#e0401a');}}
function drawWind(e,ox,oy){ctx.fillStyle='rgba(255,255,255,0.55)';const sp=e.push*5;for(let i=0;i<Math.ceil(e.w/26);i++){const y=e.y+((i*47)%Math.max(1,e.h-8)),x=e.x+((((i*61+G.frame*sp)%e.w)+e.w)%e.w);ctx.fillRect(Math.round(x+ox),Math.round(y+oy),14+(i%3)*6,1);}}
function drawWater(A){if(!A.water)return;const x0=Math.max(0,Math.floor(G.cam.x/TS)),x1=Math.min(A.w-1,Math.ceil((G.cam.x+VW)/TS)),y0=Math.max(0,Math.floor(G.cam.y/TS)),y1=Math.min(A.h-1,Math.ceil((G.cam.y+VH)/TS)),ox=-Math.round(G.cam.x),oy=-Math.round(G.cam.y);
 for(let y=y0;y<=y1;y++){let run=-1;for(let x=x0;x<=x1+1;x++){const wet=x<=x1&&A.water[y*A.w+x];if(wet&&run<0)run=x;if(!wet&&run>=0){ctx.fillStyle='rgba(30,120,220,0.3)';const top=y>0&&!A.water[(y-1)*A.w+run];ctx.fillRect(run*TS+ox,y*TS+oy+(top?3:0),(x-run)*TS,TS-(top?3:0));
   if(top){for(let q=run*TS;q<x*TS;q+=4){const h=Math.round(Math.sin(q*0.05+G.frame*0.06)*1.5);ctx.fillStyle='rgba(200,240,255,0.85)';ctx.fillRect(q+ox,y*TS+3+h+oy,4,1);ctx.fillStyle='rgba(120,200,250,0.5)';ctx.fillRect(q+ox,y*TS+4+h+oy,4,2);}}run=-1;}}}}

/* ===== the ending ===== */
const ENDING=[['THE THIEF WAS ONLY A LITTLE SHADOW,','AFRAID OF THE DARK.','IT HAD GATHERED EVERY LIGHT TO KEEP IT COMPANY.'],['THE HEROES GAVE IT ONE SMALL LANTERN OF ITS OWN,','AND CARRIED THE OTHERS HOME.'],['ALL FIFTEEN SKY LANTERNS SHINE AGAIN','OVER THE BRAMBLE LANDS.'],['THE END','THANK YOU FOR PLAYING!']];
function updEnding(){G.frame++;playSong('title');if(stT>50&&(P('jump')||P('start'))){SFX.ok();stT=0;if(++menuI>=ENDING.length){SAVE.finished=true;writeSave();goMap(15,4);}}}
function drawEnding(){const pg=menuI,k=pg/3;ctx.fillStyle=['#0e0c1a','#1c1838','#2a3a70','#3a6ab0'][pg]||'#3a6ab0';ctx.fillRect(0,0,VW,VH);
 for(let i=0;i<15;i++){const a=i/14,x=VW/2-170+a*340,y=(pg>=2?46:70)-Math.sin(a*Math.PI)*22+Math.sin(G.frame*0.04+i)*3;if(pg>0||i===7){ctx.globalAlpha=0.22;disc(x+8,y+12,15,'#fff0a0');ctx.globalAlpha=1;}spr('lantern_'+(pg>0||i===7?1:0),x,y,false,pg>0||i===7?1:0.25);}
 const gy=226;for(let x=0;x<VW;x+=16){tile('meadow','groundT',x,gy);tile('meadow','ground',x,gy+16);tile('meadow','ground',x,gy+32);}
 CHAR_ORDER.forEach((id,i)=>spr(`${id}_big_${pg===3?'victory':'idle'+f1(5)}`,VW/2-110+i*36,gy-47,false));
 spr(pg===0?'boss6_kneel':'boss6_float'+f1(4),VW/2+60,gy-55,true);if(pg>0)spr('lantern_1',VW/2+46,gy-34);
 pg===3?(txtC(ENDING[3][0],112,'#f2c230',3),txtC(ENDING[3][1],146,'#ffffff')):ENDING[pg]&&ENDING[pg].forEach((l,i)=>txtC(l,112+i*14,'#ffffff'));if(stT>50)txtC(IS_TOUCH?'PRESS A':'PRESS K',VH-12,(G.frame>>4)&1?'#f2c230':'#806a20');}
