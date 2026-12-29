'use strict';
/* ---------- enemies, items, projectiles, particles, boss ---------- */
// G holds the state of the level being played (set up in game.js)
const G={A:null,ents:[],parts:[],fbs:[],shots:[],frame:0,cam:{x:0,y:0},time:0,hasKey:false,cp:null,bossDown:false};
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function boxHits(x,y,w,h){const A=G.A;const x0=Math.floor(x/TS),x1=Math.floor((x+w-0.01)/TS),y0=Math.floor(y/TS),y1=Math.floor((y+h-0.01)/TS);
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)if(SOLID.has(gT(A,tx,ty)))return true;return false;}
function oneWayBelow(x,w,prevB,newB){const A=G.A;const ty=Math.floor(newB/TS);if(Math.floor(prevB/TS)>=ty+1||prevB>ty*TS+0.01)return -1;
 for(let tx=Math.floor(x/TS);tx<=Math.floor((x+w-0.01)/TS);tx++){const t=gT(A,tx,ty);// the vine in a keep's floor opening can be walked across (press down to climb into it)
  if(ONEWAY.has(t)||(t===T.VN&&ONEWAY.has(gT(A,tx-1,ty)))||(t===T.QS&&G.sandWalk&&gT(A,tx,ty-1)!==T.QS))return ty*TS;}return -1;}
// generic walker physics for enemies and items
function walkPhys(e,grav=0.3,turnAtLedge=false){
 e.vy=Math.min(e.vy+grav,5);
 e.x+=e.vx;if(boxHits(e.x,e.y,e.w,e.h)){e.x-=e.vx;e.vx=-e.vx;e.hitWall=true;}else e.hitWall=false;
 const pb=e.y+e.h;e.y+=e.vy;e.onGround=false;
 if(boxHits(e.x,e.y,e.w,e.h)){if(e.vy>0){e.y=Math.floor((e.y+e.h)/TS)*TS-e.h;e.onGround=true;}else e.y=Math.ceil(e.y/TS)*TS;e.vy=0;}
 else if(e.vy>0){const t=oneWayBelow(e.x,e.w,pb,e.y+e.h);if(t>=0){e.y=t-e.h;e.vy=0;e.onGround=true;}}
 if(turnAtLedge&&e.onGround){const fx=e.vx<0?e.x-1:e.x+e.w+1,ty=Math.floor((e.y+e.h+2)/TS),t=gT(G.A,Math.floor(fx/TS),ty);if(!SOLID.has(t)&&!ONEWAY.has(t))e.vx=-e.vx;}
 if(e.y>G.A.h*TS+40)e.remove=true;}
const onScreen=(e,m=48)=>e.x+e.w>G.cam.x-m&&e.x<G.cam.x+VW+m&&e.y+e.h>G.cam.y-m&&e.y<G.cam.y+VH+m;

const SIZES={mudling:[14,14],shellG:[14,14],shellR:[14,14],thistle:[14,14],buzzer:[14,12],snap:[14,22],bat:[12,10],spider:[12,12],key:[12,12],boss1:[44,34],mover:[48,6],checkpoint:[8,48]};
function mkEnt(d){const[w,h]=SIZES[d.kind]||[14,14];const e=Object.assign({x:d.tx*TS+(TS-w)/2,y:(d.ty+1)*TS-h,w,h,vx:0,vy:0,t:0,face:-1,enemy:true,active:false},d);
 switch(d.kind){
  case'mudling':e.vx=-0.45;break;
  case'shellG':case'shellR':e.vx=-0.42;e.state='walk';e.color=d.kind==='shellG'?'G':'R';break;
  case'thistle':e.vx=-0.35;e.spiky=true;break;
  case'buzzer':e.baseY=e.y;e.vx=-0.35;e.noGrav=true;break;
  case'snap':e.x=d.tx*TS+9;e.baseY=(d.ty+1)*TS;e.y=e.baseY;e.hide=1;e.spiky=true;e.noStomp=true;e.state='down';e.t=60;break;
  case'bat':e.y=d.ty*TS+2;e.state='sleep';e.noGrav=true;break;
  case'spider':e.y=d.ty*TS+2;e.top=e.y;e.state='wait';e.noGrav=true;break;
  case'thornbar':e.enemy=false;e.cx=d.tx*TS+8;e.cy=d.ty*TS+8;e.ang=0;e.w=e.h=0;break;
  case'mover':e.enemy=false;e.x0=d.tx*TS;e.x=e.x0;e.y=(d.ty+1)*TS-2;e.w=(d.w||3)*TS;e.h=6;e.dx=0;e.dy=0;e.dir=1;e.platform=true;break;
  case'key':e.enemy=false;e.baseY=e.y;break;
  case'boss1':e.boss=true;e.hp=3+(d.world>1?1:0)+(d.world>2?1:0);e.state='intro';e.t=90;e.face=-1;e.y=(d.ty+1)*TS-e.h;break;}
 if(INIT[d.kind])INIT[d.kind](e,d);
 return e;}

/* ----- particles and score popups ----- */
function addScore(n,x,y){SAVE.score+=n;G.parts.push({type:'pts',txt:String(n),x,y,t:0});}
function puff(x,y,n=4,col='#f4efe4'){for(let i=0;i<n;i++)G.parts.push({type:'dust',x:x+(i-(n-1)/2)*4,y,vx:(i-(n-1)/2)*0.4,vy:-0.2,t:0,col});}
function sparkle(x,y,n=6){for(let i=0;i<n;i++){const a=i/n*Math.PI*2;G.parts.push({type:'spark',x,y,vx:Math.cos(a)*1.4,vy:Math.sin(a)*1.4,t:0});}}
function breakBlock(tx,ty){sT(G.A,tx,ty,T.E);SFX.brk();addScore(50,tx*TS,ty*TS);for(const[a,b]of[[-1,-1],[1,-1],[-1,-0.5],[1,-0.5]])G.parts.push({type:'debris',x:tx*TS+4+a*3,y:ty*TS+4,vx:a*1.3,vy:b*4-1,t:0});}
function coinPop(tx,ty){G.parts.push({type:'coinpop',x:tx*TS+4,y:ty*TS-8,vy:-4,t:0});getCoin(false);}
function getCoin(sound=true){SAVE.coins++;addScore(100,player.x,player.y-8);if(sound)SFX.coin();else SFX.coin();if(SAVE.coins>=100){SAVE.coins-=100;oneUp();}}
function oneUp(){SAVE.lives=Math.min(99,SAVE.lives+1);SFX.oneup();G.parts.push({type:'pts',txt:'1UP',x:player.x,y:player.y-12,t:0});}

/* ----- block bumping (from below, or Poppy's ground pound) ----- */
function hitBlock(tx,ty,strong){const A=G.A,t=gT(A,tx,ty),k=tx+','+ty,c0=A.items[k];
 // small heroes always get a berry first: you have to be big to use fire or wear a suit. 'then:' marks the second block at the start of a stage
 const spare=c0&&c0.startsWith('then:'),suit=spare?c0.slice(5):c0;
 const c=!player.big&&(suit==='power'||suit==='bloom'||SUIT_POWER[suit])?'berry':spare&&SAVE.power===SUIT_POWER[suit]?'coin':suit;
 // knock enemies standing on the block
 for(const e of G.ents)if(e.enemy&&!e.dead&&!e.boss&&e.x+e.w>tx*TS&&e.x<tx*TS+TS&&Math.abs(e.y+e.h-ty*TS)<3){killFlip(e,e.x+e.w/2<tx*TS+8?-1:1);addScore(100,e.x,e.y);}
 if(t===T.Q||t===T.HID||(t===T.MC)){
  if(t===T.MC){A.mc=A.mc||{};A.mc[k]=(A.mc[k]||0)+1;coinPop(tx,ty);bumpAnim(tx,ty);if(A.mc[k]>=8)sT(A,tx,ty,T.U);return;}
  sT(A,tx,ty,T.U);bumpAnim(tx,ty);delete A.items[k];
  if(!c||c==='coin')coinPop(tx,ty);
  else if(c==='flute')getFlute(tx,ty);
  else if(c==='coins5'){coinPop(tx,ty);A.items[k]=undefined;sT(A,tx,ty,T.MC);A.mc=A.mc||{};A.mc[k]=4;}
  else spawnItem(c==='power'?'bloom':c,tx,ty);
  if(c&&c!=='coin'&&c!=='coins5'&&c!=='flute')SFX.sprout();return;}
 if(t===T.BR){if(player.big||strong)breakBlock(tx,ty);else{bumpAnim(tx,ty);SFX.bump();}return;}
 SFX.bump();}
// the secret flute: it is yours (and saved) the moment the block is hit
function getFlute(tx,ty){G.A.flute=null;
 if(SAVE.warp){SAVE.flutes[G.world]=3;G.parts.push({type:'flute',x:tx*TS,y:ty*TS-16,t:0});oneUp();writeSave();G.toast={txt:'A SPARE FLUTE! IT BECOMES A 1-UP',t:200};return;}
 SAVE.flutes[G.world]=1;writeSave();SFX.flute();G.parts.push({type:'flute',x:tx*TS,y:ty*TS-16,t:0});sparkle(tx*TS+8,ty*TS-10,12);addScore(5000,tx*TS-4,ty*TS-26);G.toast={txt:'A SECRET FLUTE! CHECK THE WORLD MAP',t:220};}
function bumpAnim(tx,ty){G.bumps.push({tx,ty,t:0});}
function spawnItem(type,tx,ty){if(type==='vine'){G.vines.push({tx,ty:ty-1,top:ty-1,grow:0});SFX.vine();return;}
 const e={kind:'item',type,x:tx*TS+2,y:ty*TS,w:12,h:12,vx:0,vy:0,emerge:16,enemy:false,t:0};G.ents.push(e);}

/* ----- defeating enemies ----- */
function killFlip(e,dir=1){e.dead=true;e.flipping=true;e.enemy=false;e.vy=-3;e.vx=dir*0.9;}
function stompEnemy(e){e.stomps=(e.stomps||0)+1;SFX.stomp();addScore(200*(1+Math.min(player.combo,4)),e.x,e.y-6);player.combo++;
 if(e.kind==='mudling'){e.dead=true;e.enemy=false;e.squash=30;}
 else if(e.kind==='shellG'||e.kind==='shellR'){if(e.state==='spin'){e.state='shell';e.vx=0;e.t=0;}else{e.state='shell';e.vx=0;e.t=0;e.y+=0;}}
 else if(e.kind==='buzzer'||e.kind==='bat'||e.kind==='spider'){killFlip(e,player.face);}
 else killFlip(e,player.face);}

/* ----- per-kind updates ----- */
const U={};
U.mudling=e=>{if(e.squash){if(--e.squash<=0)e.remove=true;return;}walkPhys(e);};
U.shellG=U.shellR=e=>{if(e.state==='walk')walkPhys(e,0.3,e.color==='R');
 else if(e.state==='shell'){walkPhys(e);e.vx=0;if(++e.t>420){e.state='walk';e.vx=player.x<e.x?-0.42:0.42;}}
 else{walkPhys(e);if(!onScreen(e,60)){e.remove=true;return;}if(e.hitWall)SFX.bump();// a spinning shell knocks out other enemies
  for(const o of G.ents)if(o!==e&&o.enemy&&!o.dead&&!o.boss&&overlap(e,o)){killFlip(o,Math.sign(e.vx));addScore(200,o.x,o.y);SFX.kick();}}};
U.thistle=e=>walkPhys(e);
U.buzzer=e=>{e.t++;e.x+=e.vx;e.y=e.baseY+Math.sin(e.t*0.05)*(e.amp||16);if(boxHits(e.x,e.y,e.w,e.h))e.vx=-e.vx;};
U.snap=e=>{const near=Math.abs(player.x+player.w/2-(e.x+e.w/2))<28;e.t--;
 if(e.state==='down'){e.hide=1;if(e.t<=0&&!near){e.state='up';e.t=40;}}
 else if(e.state==='up'){e.hide=Math.max(0,e.hide-0.06);if(e.hide===0){e.state='open';e.t=70;}}
 else if(e.state==='open'){if(e.t<=0){e.state='sink';}}else{e.hide=Math.min(1,e.hide+0.06);if(e.hide>=1){e.state='down';e.t=70;}}
 e.y=e.baseY-e.h*(1-e.hide)-1;e.enemy=e.hide<0.7;};
U.bat=e=>{e.t++;if(e.state==='sleep'){if(Math.abs(player.x-e.x)<110&&player.y>e.y)e.state='swoop';return;}
 const dx=player.x-e.x;e.vx=approach(e.vx,Math.sign(dx)*1.3,0.04);e.x+=e.vx;e.y+=Math.sin(e.t*0.08)*1.1+(player.y-e.y)*0.008;};
U.spider=e=>{e.t++;if(e.state==='wait'){if(Math.abs(player.x+6-(e.x+6))<40&&player.y>e.y)e.state='drop';}
 else if(e.state==='drop'){e.y+=2.2;if(boxHits(e.x,e.y+e.h,e.w,1)||e.y>e.top+150){e.state='rise';}}
 else{e.y-=0.8;if(e.y<=e.top){e.y=e.top;e.state='wait';}}};
U.thornbar=e=>{e.ang+=e.speed;const p=player;if(p.inv>0||p.star>0||p.dying)return;
 for(let i=1;i<=e.len;i++){const bx=e.cx+Math.cos(e.ang)*i*9,by=e.cy+Math.sin(e.ang)*i*9;if(bx>p.x-3&&bx<p.x+p.w+3&&by>p.y-3&&by<p.y+p.h+3){hurtPlayer();break;}}};
U.mover=e=>{const ox=e.x;e.x+=e.dir*0.8;if(e.x>e.x0+e.range||e.x<e.x0)e.dir=-e.dir;e.dx=e.x-ox;e.dy=0;};
U.key=e=>{e.t++;e.y=e.baseY+Math.sin(e.t*0.08)*2;if(overlap(e,player)){e.remove=true;G.hasKey=true;SFX.key();sparkle(e.x+6,e.y+6,8);G.cp={x:e.tx,y:e.ty+1};saveCp();G.toast={txt:'YOU FOUND THE KEY! PROGRESS SAVED',t:150};}};
U.item=e=>{if(e.emerge>0){e.y-=0.75;if(--e.emerge===0){if(e.type==='berry'||e.type==='oneup')e.vx=1;if(e.type==='star'){e.vx=1.3;e.vy=-3;}}return;}
 if(e.type==='bloom'||SUIT_POWER[e.type])return;walkPhys(e,e.type==='star'?0.2:0.3);if(e.type==='star'&&e.onGround)e.vy=-4.2;};
U.boss1=e=>bossThornback(e);

function updEnts(){for(const e of G.ents){if(e.remove)continue;
  if(!e.active){if(onScreen(e,32)||e.kind==='thornbar'||e.kind==='mover'||e.boss)e.active=true;else continue;}
  if(e.flipping){e.vy+=0.3;e.y+=e.vy;e.x+=e.vx;if(e.y>G.A.h*TS+40)e.remove=true;continue;}
  e.t=(e.t||0);if(U[e.kind])U[e.kind](e);if(e.enemy&&!e.dead&&!e.boss&&!onScreen(e,260)&&G.A.kind==='stage'&&e.x<G.cam.x-260)e.remove=true;
  touchPlayer(e);}
 G.ents=G.ents.filter(e=>!e.remove);}

function touchPlayer(e){const p=player;if(p.dying||e.dead||!overlap(e,p))return;
 if(e.kind==='item'){if(e.emerge>0)return;e.remove=true;collectPower(e.type);return;}
 if(!e.enemy||e.kind==='thornbar')return;
 if(e.boss){bossTouch(e);return;}
 if(p.star>0&&e.kind!=='jet'){killFlip(e,p.x<e.x?1:-1);addScore(200,e.x,e.y);SFX.kick();return;}
 if(p.pounding&&!e.spiky){killFlip(e,p.face);addScore(200,e.x,e.y);SFX.kick();return;}
 const falling=p.vy>0.5&&p.prevB<=e.y+Math.max(6,p.vy+2);
 if((e.kind==='shellG'||e.kind==='shellR')&&e.state==='shell'){// kick the shell
  const d=p.x+p.w/2<e.x+e.w/2||(p.x+p.w/2===e.x+e.w/2&&p.face>0)?1:-1;
  e.state='spin';e.vx=d*3.8;if(!boxHits(e.x+e.vx*2,e.y,e.w,e.h))e.x+=e.vx*2;SFX.kick();addScore(400,e.x,e.y);p.kickT=24;
  // landing on it a second time: the shell shoots one way and you hop off the other way
  if(falling){p.y=Math.min(p.y,e.y-p.h);p.vy=-2.6;p.jumping=false;p.vx=-d*1.8;p.lockX=14;p.twirled=false;}return;}
 if(falling&&((!e.spiky&&!e.noStomp)||SAVE.power===P_BEETLE)){if(e.state==='spin'&&e.stomps>=2)killFlip(e,p.face);// never more than two bounces on one shell
  else stompEnemy(e);p.y=Math.min(p.y,e.y-p.h);p.vy=SAVE.power===P_BEETLE&&!H('jump')?-2.6:H('jump')?-5.2:-3.4;p.jumping=H('jump');p.twirled=false;return;}
 if((e.kind==='shellG'||e.kind==='shellR')&&p.kickT>0)return;
 hurtPlayer();}

/* ----- fireballs (player) ----- */
const FB=14; // fireball size
function fireBurst(x,y){G.parts.push({type:'boom',x,y,t:0});for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.random()*0.5,v=1+Math.random()*1.6;G.parts.push({type:'ember',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-0.4,t:0,r:3});}G.shake=Math.max(G.shake,4);}
function burst(f){const x=f.x+FB/2,y=f.y+FB/2;if(f.kind!=='w'){fireBurst(x,y);return;}for(let i=0;i<12;i++){const a=i/12*Math.PI*2,v=1+Math.random()*1.5;G.parts.push({type:'drop',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-0.6,t:0,r:2.6});}SFX.splash();}
function updFire(){for(const f of G.fbs){f.t=(f.t||0)+1;f.trail.unshift({x:f.x+FB/2,y:f.y+FB/2});if(f.trail.length>7)f.trail.pop();
  if(f.t%2===0)G.parts.push({type:f.kind==='w'?'drop':'ember',x:f.x+FB/2,y:f.y+FB/2,vx:-f.vx*0.12+(Math.random()-0.5)*0.8,vy:-0.3-Math.random()*0.7,t:0,r:2});
  f.x+=f.vx;if(boxHits(f.x,f.y,FB,FB)){f.dead=true;burst(f);continue;}
  f.vy=Math.min(f.vy+0.35,4);f.y+=f.vy;if(boxHits(f.x,f.y,FB,FB)){if(f.vy>0){f.y=Math.floor((f.y+FB)/TS)*TS-FB;f.vy=-2.8;}else{f.dead=true;burst(f);continue;}}
  if(f.x<G.cam.x-20||f.x>G.cam.x+VW+20||f.y>G.A.h*TS)f.dead=true;
  if(f.kind==='w'){// water balls turn lava to stone
   const ty=Math.floor((f.y+FB+2)/TS),tx=Math.floor((f.x+FB/2)/TS);if(gT(G.A,tx,ty)===T.LV||gT(G.A,tx,ty-1)===T.LV){let y=gT(G.A,tx,ty-1)===T.LV?ty-1:ty;while(gT(G.A,tx,y-1)===T.LV)y--;for(let x=tx-1;x<=tx+1;x++)if(gT(G.A,x,y)===T.LV)sT(G.A,x,y,T.CD);f.dead=true;burst(f);SFX.burn();continue;}}
  for(const e of G.ents)if(e.enemy&&!e.dead&&overlap(f,e)){f.dead=true;burst(f);if(e.boss){bossShot(e,f);}else if(e.fireproof&&f.kind!=='w'){SFX.bump();}else{killFlip(e,Math.sign(f.vx));addScore(200,e.x,e.y);SFX.kick();}break;}}
 G.fbs=G.fbs.filter(f=>!f.dead);
 for(const s of G.shots){s.x+=s.vx;s.vy+=s.g===undefined?0.12:s.g;s.y+=s.vy;s.t=(s.t||0)+1;if((s.life&&s.t>s.life)||s.y>G.A.h*TS||(s.floor?boxHits(s.x,s.y-6,6,6):boxHits(s.x,s.y,6,6)))s.dead=true;else if(overlap({x:s.x,y:s.y,w:6,h:6},player)&&!player.dying)hurtPlayer();}
 G.shots=G.shots.filter(s=>!s.dead);}

/* ===== Meadow boss: Thornback =====
   It charges back and forth. When it slams into a wall it is dazed and its thorns droop:
   that is the moment to stomp it. Fireballs also hurt it. */
function bossThornback(e){const p=player,w=e.world||1;e.t--;if(e.inv>0)e.inv--;e.anim=(e.anim||0)+1;
 const speed=1.6+w*0.35;
 if(e.state==='intro'){if(e.t<=0){e.state='walk';e.t=60;}return;}
 if(e.state==='walk'){e.vx=approach(e.vx,(p.x<e.x?-0.6:0.6),0.05);e.face=e.vx<0?-1:1;walkPhys(e);
  if(e.t<=0){e.state=Math.random()<0.35+w*0.1?'leap':'charge';e.t=e.state==='charge'?40:0;if(e.state==='leap'){e.vy=-6.2;e.vx=(p.x<e.x?-1:1)*1.8;}}
  if(w>=2&&e.anim%Math.max(70,140-w*20)===0)throwThorns(e,w);}
 else if(e.state==='charge'){if(e.t>0){e.vx=0;e.shake=e.t%4<2?1:-1;walkPhys(e);return;}e.shake=0;e.vx=e.face*speed*1.6;walkPhys(e);
  if(e.hitWall){e.state='dazed';e.t=150-w*15;e.vx=0;SFX.boom();G.shake=14;puff(e.x+(e.face>0?e.w:0),e.y+e.h-4,6);}}
 else if(e.state==='leap'){walkPhys(e);if(e.onGround){e.state='walk';e.t=80;SFX.thud();G.shake=10;puff(e.x+e.w/2,e.y+e.h,8);
   if(p.onGround&&Math.abs(p.x-e.x)<200&&!p.dying&&!(p.inv>0))p.vy=-3;}}
 else if(e.state==='dazed'){walkPhys(e);if(e.t<=0){e.state='walk';e.t=70;e.face=p.x<e.x?-1:1;}}
 else if(e.state==='hurt'){walkPhys(e);if(e.t<=0){e.state='walk';e.t=50;}}
 else if(e.state==='down'){e.vy+=0.2;e.y+=e.vy;if(e.y>G.A.h*TS+40)e.remove=true;}}
function throwThorns(e,w){for(let i=0;i<w-1;i++){G.shots.push({x:e.x+e.w/2,y:e.y+4,vx:(player.x<e.x?-1:1)*(1.6+i*0.9),vy:-4.2-i*0.4});}SFX.shoot();}
function bossTouch(e){const p=player;if(e.state==='down'||p.dying)return;
 const falling=p.vy>0.5&&p.prevB<=e.y+10;
 if(falling&&(e.state==='dazed'||p.pounding)){bossHurt(e,e.kind==='boss1'?1:2);p.vy=-5;p.twirled=false;return;}
 if(falling&&e.state!=='dazed'){p.vy=-4.5;hurtPlayer();return;}// thorny back
 if(p.star>0){bossHurt(e,1);return;}
 hurtPlayer();}
// what a fireball or water ball does to a boss: the puffed-up fish shrugs it off, the magma toad only fears water
function bossShot(e,f){if(e.kind==='boss3'&&e.state==='chase'){SFX.bump();return;}if(e.kind==='boss5'){if(f.kind==='w')bossHurt(e,2);else SFX.bump();return;}bossHurt(e,1);}
function bossHurt(e,n){if(e.inv>0)return;e.hp-=n;e.inv=e.kind==='boss1'?40:60;SFX.bosshit();G.shake=8;
 if(e.hp<=0){e.state='down';e.t=60;e.vy=-4;e.enemy=false;stopSong();SFX.boom();addScore(5000,e.x,e.y);G.bossDown=true;G.shots=[];for(const o of G.ents)if(o.enemy&&!o.dead&&o!==e)killFlip(o,1);dropLantern(e);G.toast={txt:'THE LANTERN IS FREE!',t:120};}
 else{e.state='hurt';e.t=40;e.vx=-e.face*1.2;}}
function dropLantern(e){G.ents.push({kind:'lantern',x:G.A.w*TS/2-8,y:40,w:16,h:24,vx:0,vy:0,enemy:false,t:0,active:true});}
U.lantern=e=>{e.vy=Math.min(e.vy+0.1,1.5);e.y+=e.vy;if(boxHits(e.x,e.y,e.w,e.h)){e.y=Math.floor((e.y+e.h)/TS)*TS-e.h;e.vy=0;}e.t++;
 if(overlap(e,player)&&!player.dying){e.remove=true;worldClear();}};
