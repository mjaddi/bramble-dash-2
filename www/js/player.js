'use strict';
/* ---------- the four heroes: how each one moves ---------- */
// walk/run = top speeds, acc = speed-up, air = steering in the air, jump = jump power,
// gHold/gRel = gravity while holding / after releasing jump, fall = top falling speed
const CHARS={
 pip:{name:'PIP',desc:['THE ALL-ROUNDER','STEADY AND EASY TO CONTROL'],walk:2.1,run:3.1,acc:0.09,runAcc:0.11,air:0.07,jump:4.9,jumpRun:0.35,gHold:0.17,gRel:0.48,fall:5,stats:[3,3,3]},
 poppy:{name:'POPPY',desc:['POWER JUMPER','JUMPS HIGHEST. PRESS DOWN IN THE','AIR TO GROUND POUND AND SMASH BRICKS'],walk:1.85,run:2.7,acc:0.085,runAcc:0.1,air:0.065,jump:5.8,jumpRun:0.3,gHold:0.18,gRel:0.5,fall:5.5,pound:true,stats:[2,5,2]},
 juniper:{name:'JUNIPER',desc:['ACROBAT','FLOATY JUMPS, STEER WHERE YOU LAND.','PRESS JUMP IN THE AIR TO TWIRL'],walk:1.7,run:2.4,acc:0.08,runAcc:0.09,air:0.1,jump:4.5,jumpRun:0.1,gHold:0.145,gRel:0.36,fall:3.4,airCap:true,twirl:true,stats:[2,3,5]},
 bandit:{name:'BANDIT',desc:['CLIMBER','CLINGS TO WALLS, CLIMBS UP THEM','AND WALL-JUMPS. A BIT SLOWER'],walk:1.8,run:2.6,acc:0.1,runAcc:0.12,air:0.08,jump:5.0,jumpRun:0.3,gHold:0.17,gRel:0.48,fall:5,climb:true,stats:[2,3,4]},
};
const CHAR_ORDER=['pip','poppy','juniper','bandit'];
let player=null;
const BIG_H=31,SMALL_H=21;
function makePlayer(x,y){const p={x,y,w:12,h:SAVE.power>0?BIG_H:SMALL_H,vx:0,vy:0,face:1,onGround:false,crouch:false,climb:false,cling:0,pounding:0,twirled:false,twirlT:0,jumping:false,
 jbuf:0,coyote:0,inv:0,star:0,shoot:0,skid:false,anim:0,combo:0,prevB:0,dying:0,kickT:0,goal:null,plat:null,lockX:0,swimT:0,mountT:0,flapT:0,qsT:0};
 Object.defineProperty(p,'big',{get:()=>SAVE.power>0});p.y=y-p.h;return p;}
// the suit you wear changes how you move
const SUIT_MOVE={[P_WING]:c=>({walk:c.walk*0.95,run:Math.min(c.run,2.6),airCap:true,twirl:false}),[P_FROG]:c=>({jump:c.jump+0.55,walk:c.walk*0.9,run:c.run*0.95}),
 [P_BEETLE]:()=>({walk:2.1,run:3.1,acc:0.08,runAcc:0.1,air:0.07,jump:5.1,jumpRun:0.35,gHold:0.17,gRel:0.48,fall:5,airCap:false,climb:false,twirl:false,pound:false})};
const chCache={};
const CH=()=>{const c=CHARS[SAVE.char]||CHARS.pip,f=SUIT_MOVE[SAVE.power];if(!f)return c;const k=c.name+SAVE.power;return chCache[k]||(chCache[k]=Object.assign({},c,f(c)));};
function setH(p,h){p.y+=p.h-h;p.h=h;}
const tileAt=(x,y)=>gT(G.A,Math.floor(x/TS),Math.floor(y/TS));
function isWater(p){return wetAt(p.x+p.w/2,p.y+p.h/2);}

function updPlayer(){const p=player,c=CH();
 if(p.dying){p.dying++;if(p.dying>30){p.vy+=0.25;p.y+=p.vy;}if(p.dying>160)afterDeath();return;}
 if(p.goal){updGoal();return;}
 if(p.mountT>0)p.mountT--;if(p.flapT>0)p.flapT--;if(p.inv>0)p.inv--;if(p.kickT>0)p.kickT--;if(p.lockX>0)p.lockX--;
 if(p.star>0){p.star--;if(p.star===0)playSong(G.A.song);}
 if(p.shoot>0)p.shoot--;
 const water=isWater(p);if(water!==!!p.wasWet){p.wasWet=water;SFX.splash();puff(p.x+6,p.y+p.h/2,4);}
 if(SAVE.power===P_BEETLE&&H('down')&&P('jump')){dismount(-4.4);SFX.jump();}
 // crouch (big only)
 const wantC=H('down')&&p.big&&SAVE.power!==P_BEETLE&&p.onGround&&!p.climb&&!water;
 if(wantC&&!p.crouch){p.crouch=true;setH(p,SMALL_H);}
 else if(!wantC&&p.crouch){if(!boxHits(p.x,p.y+p.h-BIG_H,p.w,BIG_H)){p.crouch=false;setH(p,BIG_H);}}
 // vines: everyone can climb them
 let cxT=Math.floor((p.x+p.w/2)/TS);const vineAt=ty=>gT(G.A,cxT,ty)===T.VN||G.vineSet.has(cxT+','+ty);
 const onVine=vineAt(Math.floor((p.y+p.h/2)/TS))||vineAt(Math.floor((p.y+4)/TS));
 if(p.vineOff>0)p.vineOff--;
 let vineBelow=false;if(p.onGround&&P('down')&&!p.climb){const fy=Math.floor((p.y+p.h+2)/TS),mid=cxT;for(const c of[mid,Math.floor((p.x-8)/TS),Math.floor((p.x+p.w+8)/TS)]){cxT=c;if(vineAt(fy)){vineBelow=true;break;}}if(!vineBelow)cxT=mid;}
 if(!p.climb&&!p.mantle&&!p.vineOff&&((onVine&&(P('up')||(H('up')&&!p.onGround)))||vineBelow)){if(p.crouch){p.crouch=false;setH(p,BIG_H);}if(SAVE.power===P_BEETLE)dismount(0);p.climb=true;p.climbT=0;p.onGround=false;p.vx=0;p.vy=0;p.x=cxT*TS+(TS-p.w)/2;p.pounding=0;p.cling=0;}
 if(p.climb){p.climbT++;p.vx=0;p.vy=H('up')?-1.3:H('down')?1.3:0;
  if(p.vy<0&&!vineAt(Math.floor((p.y+p.vy+2)/TS)))p.vy=0;if(!onVine&&!vineBelow)p.climb=false;
  if(P('jump')){p.climb=false;p.vy=-4.2;p.jumping=true;SFX.jump();}
  else if(H('left')||H('right')){// next to a floor or platform: walk off onto it. Otherwise let go of the vine (but not while still climbing up or down)
   const d=H('right')?1:-1,feet=p.y+p.h,fx=cxT+d;let ly=-1;
   for(let ty=Math.floor((feet-6)/TS);ty<=Math.floor((feet+40)/TS);ty++){const t=gT(G.A,fx,ty);if((SOLID.has(t)||ONEWAY.has(t))&&!SOLID.has(gT(G.A,fx,ty-1))){ly=ty*TS;break;}}
   const moving=H('up')||H('down');
   if(ly>=0&&(!moving||p.climbT>14)&&!boxHits(p.x+d*TS,Math.min(p.y,ly-p.h),p.w,p.h)){p.climb=false;p.vineOff=16;p.face=d;p.y=Math.min(p.y,ly-p.h-0.01);p.vx=d*1.6;p.vy=-0.8;}
   else if(!moving){p.climb=false;p.vineOff=16;p.face=d;p.vx=d*1.4;p.vy=-1.6;}}
  if(p.climb){p.prevB=p.y+p.h;p.y+=p.vy;if(boxHits(p.x,p.y,p.w,p.h)){p.y-=p.vy;if(p.vy>0)p.climb=false;}p.anim+=Math.abs(p.vy)*0.25;checkTiles();return;}}
 if(p.mantle){const m=p.mantle,ty=m.top-p.h;// Bandit pulls himself up over the edge
  p.vx=0;p.vy=0;p.anim+=0.2;if(p.y>ty)p.y=Math.max(ty,p.y-2);else{p.y=ty;p.x=approach(p.x,m.x,1.6);if(p.x===m.x){p.mantle=null;p.cling=0;p.clingDir=0;p.onGround=true;p.coyote=6;p.twirled=false;}}
  p.prevB=p.y+p.h;checkTiles();return;}
 let dir=(H('right')?1:0)-(H('left')?1:0);if(p.lockX>0)dir=Math.sign(p.vx)||dir;
 if(p.crouch&&p.onGround)dir=0;if(p.pounding)dir=0;
 const run=!water&&H('fire');
 const max=water?1.5:run?c.run:c.walk,acc=water?0.05:(p.onGround?(run?c.runAcc:c.acc):c.air);
 if(dir){if(p.vx*dir<0&&p.onGround){p.vx+=dir*0.22;p.skid=true;}else{p.skid=false;
   // airCap: no speeding up past top speed in the air. Juniper steers so strongly there that she used to reach 3x her speed
   if(c.airCap&&p.vx*dir>=max)p.vx=approach(p.vx,dir*max,0.08);else p.vx+=dir*acc;if(Math.abs(p.vx)>max)p.vx=approach(p.vx,dir*max,p.onGround?0.12:0.04);}if(p.onGround||water||c.twirl)p.face=dir;}
 else{p.skid=false;p.vx=approach(p.vx,0,p.onGround?(p.crouch?0.05:0.09):0.02);}
 if(P('jump'))p.jbuf=6;else if(p.jbuf>0)p.jbuf--;
 if(p.onGround){p.coyote=6;p.twirled=false;}else if(p.coyote>0)p.coyote--;
 // Bandit: cling to walls, climb them, and wall-jump
 if(c.climb&&!p.onGround&&!water&&!p.pounding){const side=dir||p.clingDir||0;
  const wall=side&&boxHits(p.x+(side>0?p.w:-1),p.y+4,1,p.h-8);
  if(wall&&dir===side&&(p.vy>-1||p.cling)){if(!p.cling)SFX.cling();p.cling=side;p.clingDir=side;p.face=side;}else if(!wall||dir===-p.cling)p.cling=0;}
 else p.cling=0;
 if(p.cling){p.vx=0;p.vy=H('up')?-1.1:H('down')?2.2:Math.min(p.vy+0.1,0.5);
  // reached the top of the wall: climb onto it if there is room to stand
  const wx=Math.floor((p.cling>0?p.x+p.w+2:p.x-3)/TS);let wr=Math.floor((p.y+1)/TS);
  if(H('up')&&p.jbuf<=0&&!SOLID.has(gT(G.A,wx,wr))){const last=Math.floor((p.y+p.h-1)/TS);while(wr<=last&&!SOLID.has(gT(G.A,wx,wr)))wr++;
   const top=wr*TS,mx=p.cling>0?wx*TS+1:(wx+1)*TS-p.w-1;
   if(wr<=last&&!boxHits(p.x,top-p.h,p.w,p.h)&&!boxHits(mx,top-p.h,p.w,p.h)){p.mantle={top,x:mx};p.vy=0;return;}}
  if(p.vy<0&&!boxHits(p.x+(p.cling>0?p.w:-1),p.y-2,1,4))p.vy=0;
  if(p.jbuf>0){p.jbuf=0;p.vx=-p.cling*2.6;p.vy=-4.6;p.face=-p.cling;p.lockX=12;p.cling=0;p.clingDir=0;p.jumping=true;SFX.walljump();}}
 const cx=p.x+p.w/2,atTop=water&&!wetAt(cx,p.y-2);
 // quicksand: you sink slowly, tap jump to struggle out (the beetle just walks across)
 const qy=Math.floor((p.y+p.h-3)/TS),inQS=SAVE.power!==P_BEETLE&&gT(G.A,Math.floor(cx/TS),qy)===T.QS;
 if(inQS){let top=qy;while(gT(G.A,Math.floor(cx/TS),top-1)===T.QS)top--;const deep=p.y+p.h-top*TS;p.cling=0;p.pounding=0;p.twirlT=0;p.coyote=0;p.vx=clamp(p.vx,-0.8,0.8);
  if(p.jbuf>0){p.jbuf=0;p.vy=deep<14?-4.3:-3.5;p.jumping=deep<14;SFX.swim();}else p.vy=p.vy<0?p.vy+0.25:0.42;
  if(deep>=Math.min(p.h-3,28)){killPlayer();return;}}
 else if(water&&SAVE.power===P_FROG){// frog suit: hold any direction to glide that way
  if(p.jumping&&p.vy<-2.5){p.vy+=0.1;p.jbuf=0;}
  else{p.jumping=false;p.jbuf=0;const v=H('fire')?2.7:2.1,uy=(H('down')?1:0)-(H('up')||H('jump')?1:0);p.vx=approach(p.vx,dir*v,0.16);p.vy=approach(p.vy,uy*v*0.85,0.16);if(dir||uy)p.swimT=8;else if(p.swimT>0)p.swimT--;
  if(atTop&&uy<0){if(H('jump')){p.vy=-5;p.jumping=true;p.hop=true;SFX.jump();}else p.vy=Math.max(p.vy,0);}}}
 else if(water){if(P('jump')){p.jbuf=0;p.swimT=12;SFX.swim();p.vy=-2.1;}if(p.swimT>0)p.swimT--;p.vy=Math.min(p.vy+0.07,1.4);if(p.vy>-2.3)p.jumping=false;if(atTop&&P('jump')){p.vy=-4.7;p.jumping=true;p.hop=true;}}
 else if(!p.cling){
  if(p.jbuf>0&&p.coyote>0){p.vy=-(c.jump+c.jumpRun*Math.min(Math.abs(p.vx),3.1)/3.1);p.jumping=true;p.coyote=0;p.jbuf=0;p.onGround=false;p.plat=null;(c.jump>5?SFX.jumpHi:SFX.jump)();}
  // Juniper: one twirl per jump - she hangs in the air for a moment
  // wing suit: every tap is a flap, as many as you like
  else if(SAVE.power===P_WING&&P('jump')&&!p.pounding){p.vy=-2.9;p.flapT=12;p.jbuf=0;p.jumping=false;SFX.flap();}
  else if(c.twirl&&P('jump')&&!p.onGround&&!p.twirled&&p.coyote===0){p.twirled=true;p.twirlT=14;p.vy=Math.min(p.vy,-0.7);p.jbuf=0;SFX.twirl();}
  // Poppy: ground pound
  if(c.pound&&P('down')&&!p.onGround&&!p.pounding&&!p.climb){p.pounding=1;p.vx=0;p.vy=0;SFX.pound();}
  if(p.pounding){p.pounding++;p.vy=p.pounding<10?0:7;}
  else if(SAVE.power===P_WING){p.vy=Math.min(p.vy+(p.vy<0&&H('jump')&&p.jumping?0.19:0.17),2.5);if(p.vy>=0)p.jumping=false;}
  else if(p.twirlT>0){p.twirlT--;p.vy=Math.min(p.vy+0.05,0.35);}
  else{if(p.vy>=0)p.hop=false;const g=(p.vy<0&&(H('jump')||p.hop)&&p.jumping)?c.gHold:c.gRel;if(p.vy>=0)p.jumping=false;p.vy=Math.min(p.vy+g,c.fall);}}
 // shoot fireballs
 if(P('fire')&&(SAVE.power===2||SAVE.power===P_WATER)&&G.fbs.length<2&&!p.crouch&&!p.cling){G.fbs.push({x:p.face>0?p.x+p.w-4:p.x-FB+4,y:p.y+5,w:FB,h:FB,vx:p.face*4,vy:1,trail:[],kind:SAVE.power===P_WATER?'w':'f'});p.shoot=8;SFX.shoot();}
 movePlayer();if(p.dying)return;
 if(SAVE.power===P_WING&&G.A.kind==='stage'&&p.y<22){p.y=22;p.vy=Math.max(p.vy,0);}// wings can't carry you off the screen
 checkTiles();
 if(p.onGround){if(Math.abs(p.vx)>0.05)p.anim+=Math.abs(p.vx)*0.22;else p.anim=0;}
 if(water)p.anim+=0.15;
 if(p.y>G.A.h*TS+24&&!p.dying)killPlayer();
 // checkpoints and the goal post
 for(const cp of G.A.checks)if(!cp.on&&p.x>cp.x*TS){cp.on=true;G.cp={x:cp.x,y:cp.y};saveCp();SFX.checkpoint();sparkle(cp.x*TS+8,cp.y*TS-30,8);G.toast={txt:'CHECKPOINT!',t:90};}
 if(G.A.goal&&!p.goal){const pole=G.A.goal.x*TS+7;if(p.x+p.w>=pole&&p.x<=pole+2)startGoal();}}

function movePlayer(){const p=player;
 if(p.plat){p.x+=p.plat.dx;p.y+=p.plat.dy;}
 p.prevB=p.y+p.h;
 p.x+=p.vx;
 if(boxHits(p.x,p.y,p.w,p.h)){if(p.vx>0)p.x=Math.floor((p.x+p.w)/TS)*TS-p.w-0.01;else if(p.vx<0)p.x=Math.ceil(p.x/TS)*TS+0.01;else{p.x=Math.round(p.x);}p.vx=0;}
 if(p.x<0)p.x=0,p.vx=0;
 const wasG=p.onGround;p.onGround=false;p.plat=null;
 // hidden blocks: only appear when hit from below
 if(p.vy<0){const ty=Math.floor((p.y+p.vy)/TS);for(const tx of[Math.floor((p.x+2)/TS),Math.floor((p.x+p.w-2)/TS)]){if(gT(G.A,tx,ty)===T.HID&&p.y>=ty*TS+TS-2){sT(G.A,tx,ty,T.Q);p.y=(ty+1)*TS;p.vy=0;hitBlock(tx,ty);break;}}}
 p.y+=p.vy;
 if(boxHits(p.x,p.y,p.w,p.h)){
  if(p.vy>0){p.y=Math.floor((p.y+p.h)/TS)*TS-p.h;landed(wasG);}
  else if(p.vy<0){p.y=Math.ceil(p.y/TS)*TS;// head bump: hit the block nearest the middle of the head
   const ty=Math.floor((p.y-1)/TS),cx=p.x+p.w/2,tx=Math.floor(cx/TS);let hitX=SOLID.has(gT(G.A,tx,ty))?tx:SOLID.has(gT(G.A,Math.floor((p.x+1)/TS),ty))?Math.floor((p.x+1)/TS):Math.floor((p.x+p.w-1)/TS);
   hitBlock(hitX,ty);p.twirlT=0;}
  p.vy=0;}
 else if(p.vy>=0){// one-way platforms and moving platforms
  G.sandWalk=SAVE.power===P_BEETLE;const t=oneWayBelow(p.x,p.w,p.prevB,p.y+p.h);G.sandWalk=false;if(t>=0&&!(H('down')&&H('jump'))){p.y=t-p.h;p.vy=0;landed(wasG);}
  for(const e of G.ents)if(e.platform&&p.x+p.w>e.x&&p.x<e.x+e.w&&p.prevB<=e.y+1&&p.y+p.h>=e.y){p.y=e.y-p.h;p.vy=0;p.plat=e;landed(wasG);}}
 if(p.onGround&&!wasG)puff(p.x+p.w/2,p.y+p.h-2,2);}
function landed(wasG){const p=player;p.onGround=true;p.combo=0;p.twirlT=0;
 if(p.pounding){// Poppy's ground pound smashes bricks below and bumps blocks
  const ty=Math.floor((p.y+p.h+1)/TS);for(const tx of new Set([Math.floor((p.x+1)/TS),Math.floor((p.x+p.w-1)/TS)])){const t=gT(G.A,tx,ty);if(t===T.BR)breakBlock(tx,ty);else if(t===T.Q||t===T.MC)hitBlock(tx,ty,true);}
  SFX.thud();G.shake=6;puff(p.x+p.w/2,p.y+p.h-2,6);p.pounding=0;
  for(const e of G.ents)if(e.enemy&&!e.dead&&!e.boss&&e.onGround!==undefined&&Math.abs(e.x-p.x)<56&&Math.abs(e.y+e.h-(p.y+p.h))<8){killFlip(e,e.x<p.x?-1:1);addScore(200,e.x,e.y);}
  // keep falling if the bricks broke away
  if(!boxHits(p.x,p.y+1,p.w,p.h)){p.onGround=false;p.pounding=1;}}}

function checkTiles(){const p=player,A=G.A;
 for(let ty=Math.floor(p.y/TS);ty<=Math.floor((p.y+p.h-1)/TS);ty++)for(let tx=Math.floor(p.x/TS);tx<=Math.floor((p.x+p.w-1)/TS);tx++){const t=gT(A,tx,ty);
  if(t===T.CO){sT(A,tx,ty,T.E);getCoin();}
  else if(t===T.SP&&p.y+p.h>ty*TS+6){if(SAVE.power===P_BEETLE&&A.kind==='stage'){breakBlock(tx,ty);}else hurtPlayer();}
  else if(t===T.LV&&p.y+p.h>ty*TS+7&&!p.dying){hurtPlayer();if(p.dying)return;p.vy=-6.3;p.jumping=true;p.onGround=false;p.pounding=0;SFX.burn();for(let i=-1;i<2;i++)G.parts.push({type:'ember',x:p.x+6,y:ty*TS+4,vx:i,vy:-1.5,t:0,r:3});return;}}
 // crumbling blocks
 if(p.onGround){const ty=Math.floor((p.y+p.h+1)/TS);for(const tx of[Math.floor((p.x+1)/TS),Math.floor((p.x+p.w-1)/TS)])if(gT(A,tx,ty)===T.CR){const k=tx+','+ty;G.crumble[k]=(G.crumble[k]||0)+1;}}
 for(const k in G.crumble){if(++G.crumble[k]>26){const[tx,ty]=k.split(',').map(Number);sT(A,tx,ty,T.E);delete G.crumble[k];SFX.crumble();G.parts.push({type:'fallblock',x:tx*TS,y:ty*TS,vy:0,t:0});}}
 // the locked dungeon door
 if(A.door){const d=A.door;if(p.x+p.w>d.x*TS-2&&p.x<d.x*TS+TS+2&&p.y+p.h>d.y*TS&&p.y<d.y*TS+32){if(G.hasKey){G.toBoss=true;}else if(!G.toast)G.toast={txt:'LOCKED! FIND THE KEY',t:100};}}}

function collectPower(type){const p=player;
 // too small for a power: it only makes you big
 if(SAVE.power===0&&(type==='bloom'||SUIT_POWER[type])){type='berry';G.toast={txt:'YOU GREW BIG! NOW YOU CAN USE POWERS',t:150};}
 if(type==='berry'){if(SAVE.power===0){SAVE.power=1;setH(p,BIG_H);p.grow=30;SFX.power();}else SFX.power();addScore(1000,p.x,p.y);}
 else if(type==='bloom'){if(SAVE.power===P_BEETLE)dismount(p.vy);SAVE.power=2;p.grow=30;SFX.fire();addScore(1000,p.x,p.y);}
 else if(type==='star'){p.star=600;playSong('star');addScore(1000,p.x,p.y);SFX.power();}
 else if(SUIT_POWER[type]){const was=SAVE.power;if(was===P_BEETLE&&type!=='egg')dismount(p.vy);SAVE.power=SUIT_POWER[type];p.grow=30;(type==='egg'?SFX.mount:SFX.fire)();addScore(1000,p.x,p.y);if(type!=='egg'||!G.eggTip)G.toast={txt:SUIT_NAME[type],t:170};if(type==='egg'){G.eggTip=1;p.vy=-2;}}
 else if(type==='oneup')oneUp();}
function hurtPlayer(){const p=player;if(p.inv>0||p.star>0||p.dying||p.goal)return;
 if(SAVE.power===P_BEETLE){const e=mkEnt({kind:'beetle',tx:0,ty:0});e.x=p.x-8;e.y=p.y+p.h-18;killFlip(e,-p.face);e.active=true;G.ents.push(e);}
 if(SAVE.power>=2){SAVE.power=1;p.inv=120;SFX.shrink();}
 else if(SAVE.power===1){SAVE.power=0;if(p.crouch)p.crouch=false;setH(p,SMALL_H);p.inv=120;SFX.shrink();}
 else killPlayer();}
function killPlayer(){const p=player;if(p.dying)return;p.dying=1;p.vy=-5;p.vx=0;p.star=0;p.climb=false;p.cling=0;p.mantle=null;p.pounding=0;stopSong();SFX.die();}

/* ----- reaching the lantern post ----- */
function startGoal(){const p=player,pole=G.A.goal.x*TS+7;const top=(GY-10)*TS;const frac=clamp(1-(p.y+p.h-top)/(10*TS),0,1);
 const pts=[100,400,800,2000,5000][Math.min(4,Math.floor(frac*5))];addScore(pts,p.x,p.y);
 p.goal={ph:0,t:0,lit:0};p.x=pole-p.w+2;p.vx=0;p.vy=0;p.face=1;stopSong();SFX.post();if(frac>0.95)oneUp();}
function updGoal(){const p=player,g=p.goal;g.t++;
 if(g.ph===0){p.vy=2;p.y+=p.vy;g.lit=Math.min(1,g.lit+0.03);if(p.y+p.h>=GY*TS-TS){p.y=GY*TS-TS-p.h;g.ph=1;g.t=0;}}
 else if(g.ph===1){if(g.t>20){g.ph=2;g.t=0;SFX.clear();p.x+=14;}}
 else if(g.ph===2){p.face=1;p.vx=1.2;p.x+=p.vx;p.vy=Math.min(p.vy+0.4,5);p.y+=p.vy;if(boxHits(p.x,p.y,p.w,p.h)){p.y=Math.floor((p.y+p.h)/TS)*TS-p.h;p.vy=0;p.onGround=true;}p.anim+=0.3;
  if(p.x>G.A.goal.hut*TS+12){g.ph=3;g.t=0;p.hidden=true;}}
 else if(g.ph===3){// count down the time into points
  if(G.time>0){const n=Math.min(G.time,5);G.time-=n;SAVE.score+=n*50;if(g.t%3===0)SFX.tick();}else if(g.t>200||G.time<=0){if(!g.done){g.done=true;g.t=0;}else if(g.t>90)stageClear();}}}
