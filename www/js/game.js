'use strict';
/* ---------- game flow: title, hero select, world map, stages, drawing ---------- */
let state='boot',stT=0,paused=false,menuI=0;
const STATE={};
function setState(s){state=s;stT=0;menuI=0;}

/* ===== starting and ending levels ===== */
// Progress inside a stage (checkpoint flag, keep key, boss door) is saved per stage in SAVE.cps
const cpKey=()=>G.world+'-'+G.stage;
function saveCp(){SAVE.cps[cpKey()]=Object.assign({},G.cp,{key:G.hasKey,star:!!G.gotStar});writeSave();}
function startLevel(w,s){G.world=w;G.stage=s;const A=buildLevel(w,s);if(A.flute&&SAVE.flutes[w]){sT(A,A.flute.x,A.flute.y,T.E);A.flute=null;}loadArea(A);G.time=A.time;
 const cp=SAVE.cps[cpKey()]||null;G.cp=cp;G.hasKey=!!(cp&&cp.key);G.gotStar=!!(cp&&cp.star);if(G.hasKey)G.ents=G.ents.filter(e=>e.kind!=='key');
 if(!suitAllowed(w,SAVE.power))SAVE.power=1;G.eggTip=0;
 if(G.cp&&G.cp.boss){enterBoss(true);return;}
 const sp=G.cp?{x:G.cp.x,y:G.cp.y+1}:A.spawn;
 if(G.cp)for(const c of A.checks)if(c.x<=G.cp.x)c.on=true;
 player=makePlayer(sp.x*TS+2,sp.y*TS);if(G.cp)player.inv=120;snapCam();playSong(A.song);setState('card');}
function loadArea(A){G.A=A;G.ents=A.ents.map(mkEnt);G.parts=[];G.fbs=[];G.shots=[];G.vines=[];G.vineSet=new Set();G.bumps=[];G.crumble={};G.toast=null;G.shake=0;G.sandWalk=false;G.bossDown=false;G.toBoss=false;}
function enterBoss(fromCp){const w=G.world;const A=buildBossRoom(w);loadArea(A);if(!fromCp)SFX.door();G.cp={boss:true};G.hasKey=true;saveCp();G.time=Math.max(G.time,250);
 player=makePlayer(A.spawn.x*TS,A.spawn.y*TS);snapCam();playSong('boss');G.toast={txt:BOSS[A.ents[0].kind].name+' APPEARS!',t:120};if(fromCp)setState('card');}
function afterDeath(){SAVE.lives--;SAVE.power=0;writeSave();if(SAVE.lives<=0){stopSong();SFX.gameover();setState('gameover');return;}
 // back to the map: you can change hero there, then carry on from the last checkpoint
 const cp=SAVE.cps[cpKey()];goMap(G.world,G.stage);STATE.toast={txt:(cp?(cp.boss?'BOSS DOOR SAVED':cp.key?'KEY SAVED':'CHECKPOINT SAVED')+'. ':'')+'TRY AGAIN OR CHANGE HERO!',t:200};}
function stageClear(){const k=G.world+'-'+G.stage;SAVE.cleared[k]=true;delete SAVE.cps[k];if(G.gotStar)SAVE.stars[k]=true;SAVE.node=Math.min(4,G.stage+1);writeSave();goMap(G.world,SAVE.node,G.stage);}
function worldClear(){const w=G.world;SAVE.cleared[w+'-4']=true;delete SAVE.cps[w+'-4'];SAVE.lanterns[w]=true;stopSong();SFX.lantern();writeSave();setState('worldclear');}
function snapCam(){const p=player;G.cam.x=clamp(p.x-VW*0.4,0,Math.max(0,G.A.w*TS-VW));G.cam.y=clamp(p.y-VH*0.55,0,Math.max(0,G.A.h*TS-VH));}

/* ===== play update ===== */
function updPlay(){G.frame++;
 if(P('start')){paused=true;SFX.pause();setState('pause');return;}
 if(player.grow>0)player.grow--;
 updPlayer();if(state!=='play')return;
 // enter the boss room only after the player's update is finished: doing it halfway left the old
 // position (deep in the maze) to be checked against the small boss room, which counted as falling out
 if(G.toBoss){enterBoss();return;}
 updEnts();updFire();updVines();
 // now and then a music note drifts up from the hidden flute, as a hint
 if(G.A.flute&&G.frame%130===0)G.parts.push({type:'note',x:G.A.flute.x*TS+4,y:G.A.flute.y*TS+4,t:0});
 for(const b of G.bumps)b.t++;G.bumps=G.bumps.filter(b=>b.t<10);
 for(const q of G.parts){q.t++;if(q.type==='debris'||q.type==='coinpop'||q.type==='fallblock'){q.vy=(q.vy||0)+(q.type==='coinpop'?0.25:0.3);q.y+=q.vy;q.x+=q.vx||0;}else if(q.type==='dust'||q.type==='spark'||q.type==='ember'||q.type==='drop'){if(q.type==='drop')q.vy+=0.12;q.x+=q.vx;q.y+=q.vy;}else if(q.type==='pts')q.y-=0.5;else if(q.type==='note'){q.y-=0.4;q.x+=Math.sin(q.t*0.12)*0.4;}else if(q.type==='flute')q.y-=q.t<30?0.5:0;}
 G.parts=G.parts.filter(q=>q.t<(q.type==='pts'?50:q.type==='coinpop'?28:q.type==='dust'?18:q.type==='spark'||q.type==='ember'||q.type==='drop'?22:q.type==='boom'?16:q.type==='note'?70:90));
 if(G.toast&&--G.toast.t<=0)G.toast=null;if(G.shake>0)G.shake--;
 // timer
 if(!player.goal&&!player.dying&&G.frame%40===0&&G.time>0){G.time--;if(G.time===100){SFX.hurry();}if(G.time===0)killPlayer();}
 updCam();}
function updVines(){for(const v of G.vines){if(v.done)continue;if(++v.grow%5===0){const ty=v.top-1;if(ty<0||SOLID.has(gT(G.A,v.tx,ty))){v.done=true;continue;}v.top=ty;G.vineSet.add(v.tx+','+ty);}if(!G.vineSet.has(v.tx+','+v.ty))G.vineSet.add(v.tx+','+v.ty);}}
function updCam(){const p=player,c=G.cam,A=G.A;const dzR=Math.max(200,VW*0.46),dzL=Math.max(150,VW*0.34);
 const sx=p.x-c.x;if(sx>dzR)c.x+=Math.min(sx-dzR,6);else if(sx<dzL)c.x-=Math.min(dzL-sx,6);c.x=clamp(c.x,0,Math.max(0,A.w*TS-VW));
 if(A.h*TS>VH){const sy=p.y-c.y;if(sy<VH*0.32)c.y-=Math.min(VH*0.32-sy,5);else if(sy>VH*0.6)c.y+=Math.min(sy-VH*0.6,6);}
 c.y=clamp(c.y,0,Math.max(0,A.h*TS-VH));}

/* ===== drawing a level ===== */
function drawSky(A){const bg=IMG.bg[A.bg];const g=ctx.createLinearGradient(0,0,0,VH);g.addColorStop(0,bg.sky[0]);g.addColorStop(1,bg.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH);
 const base=A.kind==='stage'?GY*TS-G.cam.y:VH-20;
 for(const[l,f,off]of[['far',0.12,40],['mid',0.3,20],['near',0.55,6]]){const im=bg[l];if(!im)continue;const y=Math.round(base-im.height+off-(A.kind==='stage'?0:G.cam.y*f*0.3));
  let x=-((G.cam.x*f)%im.width);x=Math.round(x);for(;x<VW;x+=im.width)ctx.drawImage(im,x,y);}
 if(A.kind==='stage'){const gy=Math.round(base+2);const g2=ctx.createLinearGradient(0,gy,0,gy+40);const pit=WORLDS[G.world]&&WORLDS[G.world].pit||['#2a2230','#120e18'];g2.addColorStop(0,pit[0]);g2.addColorStop(1,pit[1]);ctx.fillStyle=g2;ctx.fillRect(0,gy,VW,VH-gy);}
 if(A.kind==='stage'&&A.bg==='1'){// drifting clouds
  for(let i=0;i<6;i++){const cx=((i*173-G.cam.x*0.2-G.frame*0.05)%(VW+120)+VW+120)%(VW+120)-60,cy=24+(i*37)%70;cloud(cx,cy,1+(i%3)*0.3);}}}
function cloud(x,y,s){ctx.fillStyle='#d8eefc';for(const[a,b,r]of[[-12,4,7],[12,4,7],[0,2,10]]){ctx.beginPath();ctx.arc(x+a*s,y+b*s,r*s,0,7);ctx.fill();}ctx.fillStyle='#ffffff';for(const[a,b,r]of[[-12,2,6],[12,2,6],[0,0,9]]){ctx.beginPath();ctx.arc(x+a*s,y+b*s,r*s,0,7);ctx.fill();}}
const isG=t=>t===T.G;
function groundName(A,x,y){const up=!isG(gT(A,x,y-1)),l=!isG(gT(A,x-1,y))&&x>0,r=!isG(gT(A,x+1,y))&&x<A.w-1;
 if(up)return l&&r?'groundTLR':l?'groundTL':r?'groundTR':'groundT';return l&&r?'groundLR':l?'groundL':r?'groundR':'ground';}
function drawTiles(A){const set=A.set,x0=Math.floor(G.cam.x/TS),x1=Math.ceil((G.cam.x+VW)/TS),y0=Math.floor(G.cam.y/TS),y1=Math.ceil((G.cam.y+VH)/TS);const ox=-Math.round(G.cam.x),oy=-Math.round(G.cam.y);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const d=A.deco[y*A.w+x];if(d&&x>=0&&x<A.w&&y<A.h){const n=DECO_NAME[d];tile(set,n==='torch'?'torch'+((G.frame>>3)&1):n,x*TS+ox,y*TS+oy);}}
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(x<0||x>=A.w||y<0||y>=A.h)continue;const t=A.t[y*A.w+x];
  let dy=0;for(const b of G.bumps)if(b.tx===x&&b.ty===y)dy=-Math.round(Math.sin(b.t/10*Math.PI)*5);
  const X=x*TS+ox,Y=y*TS+oy+dy;
  switch(t){case T.G:tile(set,groundName(A,x,y),X,Y);break;case T.BR:case T.MC:tile(set,'brick',X,Y);break;
   case T.Q:tile(set,'qblock'+[0,0,1,2,1,0][(G.frame>>3)%6],X,Y);break;case T.U:tile(set,'used',X,Y);break;case T.HD:tile(set,'hard',X,Y);break;
   case T.PL:tile(set,gT(A,x-1,y)!==T.PL?'platL':gT(A,x+1,y)!==T.PL?'platR':'plat',X,Y);break;
   case T.LTL:tile(set,'logTL',X,Y);break;case T.LTR:tile(set,'logTR',X,Y);break;case T.LL:tile(set,'logL',X,Y);break;case T.LR:tile(set,'logR',X,Y);break;
   case T.VN:tile(set,gT(A,x,y-1)===T.VN?'vine':'vineTop',X,Y);break;case T.SP:tile(set,'spikes',X,Y);break;
   case T.WA:tile(set,gT(A,x,y-1)!==T.WA?'waterT'+((G.frame>>4)&1):'water',X,Y);break;case T.BRG:tile(set,'bridge',X,Y);break;
   case T.QS:tile(set,gT(A,x,y-1)!==T.QS?'quickT'+((G.frame>>5)&1):'quick',X,Y);break;case T.LV:tile(set,gT(A,x,y-1)!==T.LV&&gT(A,x,y-1)!==T.CD?'lavaT'+((G.frame>>4)&1):'lava',X,Y);break;case T.CD:tile(set,'cooled',X,Y);break;
   case T.WL:tile(set,gT(A,x,y-1)!==T.WL?'wallT':'wall',X,Y);break;case T.DR:tile(set,gT(A,x,y-1)===T.DR?'door1':'door0',X,Y);break;
   case T.CR:{const sh=G.crumble[x+','+y]?((G.frame>>1)&1):0;tile(set,'crumble',X+sh,Y);break;}
   case T.CO:spr('coin_'+((G.frame>>3)&3),X,Y);break;}}
 for(const k of G.vineSet){const[x,y]=k.split(',').map(Number);tile(set,G.vineSet.has(x+','+(y-1))?'vine':'vineTop',x*TS+ox,y*TS+oy);}}
function drawGoal(A){if(!A.goal)return;const ox=-Math.round(G.cam.x),oy=-Math.round(G.cam.y);const px=A.goal.x*TS+7+ox,top=(GY-10)*TS+oy;
 ctx.fillStyle='#5a4a3a';ctx.fillRect(px-1,top,4,(GY-1)*TS+oy-top);ctx.fillStyle='#c8b890';ctx.fillRect(px,top,2,(GY-1)*TS+oy-top);
 const lit=player.goal?player.goal.lit:0;if(lit>0){ctx.globalAlpha=0.35*lit;ctx.fillStyle='#fff0a0';ctx.beginPath();ctx.arc(px+1,top-8,26,0,7);ctx.fill();ctx.globalAlpha=1;}
 spr(lit>0.5?'lantern_1':'lantern_0',px-7,top-22);
 // the hut you walk into
 const hx=A.goal.hut*TS+ox,hy=(GY)*TS+oy;ctx.fillStyle='#8a5a3a';ctx.fillRect(hx-8,hy-44,56,44);ctx.fillStyle='#a8703a';for(let i=0;i<5;i++)ctx.fillRect(hx-8,hy-44+i*9,56,2);
 ctx.fillStyle='#c8382e';ctx.beginPath();ctx.moveTo(hx-16,hy-42);ctx.lineTo(hx+20,hy-70);ctx.lineTo(hx+56,hy-42);ctx.fill();ctx.fillStyle='#e8584e';ctx.beginPath();ctx.moveTo(hx-12,hy-44);ctx.lineTo(hx+20,hy-68);ctx.lineTo(hx+20,hy-44);ctx.fill();
 ctx.fillStyle='#2a1a14';ctx.fillRect(hx+12,hy-26,16,26);ctx.fillStyle='#f2c230';ctx.fillRect(hx+32,hy-34,10,9);ctx.fillStyle='#5a3a2a';ctx.fillRect(hx+36,hy-34,2,9);}
function entSprite(e){if(SPR[e.kind])return SPR[e.kind](e);
 const f=(G.frame>>3)&1,an=(Math.floor((e.t||G.frame)/8))&1;
 switch(e.kind){case'mudling':return e.squash?'mudling_flat':'mudling_'+((G.frame>>3)&1);
  case'shellG':case'shellR':{const c=e.color;return e.state==='walk'?`shell${c}_${f}`:`shell${c}s_${e.state==='spin'?(G.frame>>2)&1:0}`;}
  case'thistle':return'thistle_'+f;case'buzzer':return'buzzer_'+((G.frame>>2)&1);case'snap':return'snap_'+(e.state==='open'&&((G.frame>>4)&1)?1:0);
  case'bat':return'bat_'+(e.state==='sleep'?0:(G.frame>>2)&1);case'spider':return'spider_'+((G.frame>>4)&1);case'key':return'key';case'lantern':return'lantern_'+((G.frame>>4)&1);
  case'item':return e.type==='bloom'?'bloom_'+((G.frame>>3)&1):e.type==='star'?'star_'+((G.frame>>2)&1):e.type;/* suits are named after their item */
  case'boss1':return e.state==='dazed'||e.state==='hurt'||e.state==='down'?'boss1_hurt':e.state==='leap'?'boss1_leap':Math.abs(e.vx)>0.2?'boss1_run'+((G.frame>>2)&1):'boss1_idle';}
 return null;}
function drawEnts(){const ox=-Math.round(G.cam.x),oy=-Math.round(G.cam.y);
 for(const cp of G.A.checks)spr(cp.on?'cp_on':'cp_off',cp.x*TS+ox,(cp.y+1)*TS-48+oy);
 for(const e of G.ents){if(!onScreen(e,40))continue;
  if(e.kind==='thornbar'){for(let i=1;i<=e.len;i++)spr('thornball',e.cx+Math.cos(e.ang)*i*9-6+ox,e.cy+Math.sin(e.ang)*i*9-6+oy);continue;}
  if(e.kind==='jet'){drawJet(e,ox,oy);continue;}if(e.kind==='wind'){drawWind(e,ox,oy);continue;}if((e.kind==='ember'||e.kind==='leaper')&&!e.enemy&&!e.flipping)continue;
  if(e.kind==='mover'){for(let i=0;i<e.w/TS;i++)tile(G.A.set,i===0?'platL':i===e.w/TS-1?'platR':'plat',e.x+i*TS+ox,e.y+oy);continue;}
  if(e.kind==='spider'){ctx.fillStyle='#c8c8d8';ctx.fillRect(e.x+6+ox,e.top-2+oy,1,e.y-e.top+2);}
  const n=entSprite(e);if(!n)continue;const w=sprW(n),h=sprH(n);
  let x=e.x+e.w/2-w/2+ox,y=e.y+e.h-h+oy+(e.kind==='item'||e.kind==='key'?Math.min(0,0):0);
  if(e.kind==='snap'||(e.clip&&!e.flipping)){ctx.save();ctx.beginPath();ctx.rect(x-4,0,w+8,e.baseY+oy);ctx.clip();spr(n,x,e.y+oy-2);ctx.restore();continue;}
  if(e.kind==='item'&&e.emerge>0){ctx.save();ctx.beginPath();ctx.rect(x-4,0,w+8,e.y+e.h+e.emerge*0.75+oy-16+16);ctx.clip();spr(n,x,y);ctx.restore();continue;}
  if(e.boss){if(e.shake)x+=e.shake;if(e.inv>0&&(G.frame>>2)&1)continue;if(e.flipping||e.state==='down'){ctx.save();ctx.translate(Math.round(x+w/2),Math.round(y+h/2));ctx.scale(e.face>0?-1:1,-1);spr(n,-w/2,-h/2);ctx.restore();continue;}}
  if(e.flipping){ctx.save();ctx.translate(Math.round(x+w/2),Math.round(y+h/2));ctx.scale(1,-1);spr(n,-w/2,-h/2,e.vx>0);ctx.restore();continue;}
  const flip=e.boss?e.face>0:(e.vx>0&&e.kind!=='key');spr(n,x,y,flip);}
 for(const f of G.fbs)drawFireball(f,ox,oy);
 for(const s of G.shots){if(!s.spr)spr('thorn',s.x+ox-1,s.y+oy-1,s.vx>0);else{const n=s.spr==='feather'?'feather':s.spr+'_'+((G.frame>>2)&1);spr(n,s.x+3-sprW(n)/2+ox,s.y+3-sprH(n)/2+oy,s.vx<0);}}}
const disc=(x,y,r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(Math.round(x),Math.round(y),r,0,7);ctx.fill();};
function drawFireball(f,ox,oy){if(f.kind==='w'){const cx=f.x+FB/2+ox,cy=f.y+FB/2+oy;for(let i=f.trail.length-1;i>0;i--){const q=f.trail[i];disc(q.x+ox,q.y+oy,8-i,i>3?'#1a5ac0':'#3a9af0');}disc(cx,cy,10,'#1a6ad8');disc(cx,cy,8,'#40a8f8');disc(cx-2,cy-3,3.5,'#c8f0ff');disc(cx-3,cy-4,1.5,'#ffffff');return;}
 const cx=f.x+FB/2+ox,cy=f.y+FB/2+oy,fl=(G.frame>>1)&1;
 ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(cx,cy,3,cx,cy,28);g.addColorStop(0,'rgba(255,170,60,0.6)');g.addColorStop(1,'rgba(255,80,20,0)');ctx.fillStyle=g;ctx.fillRect(cx-28,cy-28,56,56);ctx.restore();
 for(let i=f.trail.length-1;i>0;i--){const q=f.trail[i],r=10-i*1.3;disc(q.x+ox,q.y+oy+((i+fl)&1?1:-1),r,i>4?'#b8281a':i>2?'#e84a1a':'#ff7a1a');}
 disc(cx,cy,11+fl,'#c8281a');disc(cx,cy,9+fl,'#ff7a1a');disc(cx+Math.sign(f.vx)*2,cy,6+fl,'#ffd23a');disc(cx+Math.sign(f.vx)*3,cy,3,'#fff8dc');
 for(let i=0;i<4;i++){const a=G.frame*0.35*Math.sign(f.vx)+i*Math.PI/2;disc(cx+Math.cos(a)*11,cy+Math.sin(a)*11,2,'#ffb03a');}}
function heroPose(p){const c=SAVE.char;const small=SAVE.power===0;const has=n=>!!ATLAS.sprites[`${c}_${small?'small':'big'}_${n}`];
 if(p.dying)return'die';if(p.goal)return p.goal.ph===0?'climb0':p.goal.ph===1?'victory':'walk'+(Math.floor(p.anim)%6);
 if(p.mantle)return'climb'+(Math.floor(p.anim)&1);if(p.climb)return'climb'+(Math.floor(p.anim)&1);if(p.cling&&has('cling0'))return'cling'+((G.frame>>4)&1);
 if(p.pounding&&has('pound'))return'pound';if(p.twirlT>0&&has('twirl0'))return'twirl'+((G.frame>>2)&1);
 if(isWater(p))return'swim'+(Math.floor(p.anim)%3);
 if(!p.onGround)return SAVE.power===P_WING?(p.flapT>4?'jump':'fall'):p.vy<0?'jump':'fall';if(p.crouch&&has('crouch'))return'crouch';if(p.skid)return'skid';if(p.shoot>0)return'shoot';
 if(Math.abs(p.vx)>2.4)return'run'+(Math.floor(p.anim)%6);if(Math.abs(p.vx)>0.05)return'walk'+(Math.floor(p.anim)%6);return'idle'+((G.frame>>5)&1);}
const STARC=['#ff4a4a','#f8d030','#40c0f0','#ffffff'];
function drawPlayer(){const p=player;if(p.hidden)return;if(p.inv>0&&(G.frame>>2)&1&&!p.dying)return;
 const form=FORMS[SAVE.power];let pose=heroPose(p);
 if(p.grow>0&&(p.grow>>2)&1)pose=pose;const name=`${SAVE.char}_${form}_${pose}`;
 let flip=p.face<0;if(p.twirlT>0&&(G.frame>>3)&1)flip=!flip;
 if(p.y+p.h<20+G.cam.y){const ax=Math.round(p.x+p.w/2-G.cam.x);ctx.fillStyle='#f2c230';for(let i=0;i<5;i++)ctx.fillRect(ax-i,24+i,i*2+1,1);}// above the screen: show where you are
 const x=p.x+p.w/2-16-Math.round(G.cam.x),y=p.y+p.h-47-Math.round(G.cam.y);
 if(SAVE.power===P_BEETLE&&!p.dying&&!p.goal){const by=p.y+p.h-24-Math.round(G.cam.y),bx=p.x+p.w/2-20-Math.round(G.cam.x),bn='beetle_'+(Math.floor(p.anim*0.6)&1),hn=SAVE.char+'_ride';
  if(p.star>0){sprTint(hn,x-(flip?-2:2),y-11,flip,STARC[(G.frame>>2)&3],0.5);sprTint(bn,bx,by,flip,STARC[(G.frame>>2)&3],0.5);}else{spr(hn,x-(flip?-2:2),y-11,flip);spr(bn,bx,by,flip);}return;}
 if(p.star>0)sprTint(name,x,y,flip,STARC[(G.frame>>2)&3],0.5);else spr(name,x,y,flip);}
function drawParts(){const ox=-Math.round(G.cam.x),oy=-Math.round(G.cam.y);
 for(const q of G.parts){if(q.type==='pts')txt(q.txt,q.x+ox,q.y+oy,'#ffffff');
  else if(q.type==='debris')spr('debris',q.x+ox,q.y+oy);
  else if(q.type==='coinpop')spr('coin_'+((q.t>>2)&3),q.x+ox-4,q.y+oy);
  else if(q.type==='fallblock')tile(G.A.set,'crumble',q.x+ox,q.y+oy);
  else if(q.type==='dust'){const r=q.t<8?1+(q.t>>2):3-((q.t-8)>>2);if(r>0){ctx.fillStyle=q.t<10?'#f4efe4':'#c8c0b0';ctx.beginPath();ctx.arc(q.x+ox,q.y+oy,r,0,7);ctx.fill();}}
  else if(q.type==='flute')spr('flute',q.x+ox,q.y+oy);
  else if(q.type==='note'){const X=Math.round(q.x+ox),Y=Math.round(q.y+oy);ctx.globalAlpha=Math.min(1,(70-q.t)/30);for(const[o,c]of[[1,'#1a1424'],[0,'#fff4a0']]){ctx.fillStyle=c;ctx.fillRect(X+o,Y+5+o,3,3);ctx.fillRect(X+2+o,Y+o,1,6);ctx.fillRect(X+3+o,Y+o,2,2);}ctx.globalAlpha=1;}
  else if(q.type==='ember'){const r=q.r*(1-q.t/22);if(r>0.4)disc(q.x+ox,q.y+oy,r,q.t<6?'#ffe27a':q.t<13?'#ff8a2a':'#c8381a');}
  else if(q.type==='drop'){const r=q.r*(1-q.t/26);disc(q.x+ox,q.y+oy,r,q.t<8?'#b8ecff':'#3a9af0');}
  else if(q.type==='boom'){const k=q.t/16,r=6+k*20;ctx.globalAlpha=1-k;if(q.t<6)disc(q.x+ox,q.y+oy,r,'#fff0b0');ctx.strokeStyle=q.t<8?'#ffb03a':'#e84a1a';ctx.lineWidth=4*(1-k)+1;ctx.beginPath();ctx.arc(q.x+ox,q.y+oy,r,0,7);ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=1;}
  else if(q.type==='spark'){ctx.fillStyle=q.t&2?'#fff4a0':'#ffffff';ctx.fillRect(Math.round(q.x+ox),Math.round(q.y+oy),2,2);}}}
function drawHUD(){ctx.fillStyle='rgba(16,12,28,0.55)';ctx.fillRect(0,0,VW,20);const c=CH();
 txt(c.name,8,3,'#f2c230');txt(String(SAVE.score).padStart(7,'0'),8,11,'#fff');
 spr('coin_0',VW*0.25-4,2);txt('x'+String(SAVE.coins).padStart(2,'0'),VW*0.25+12,7);
 txt('LIVES',VW*0.42,3,'#f2c230');txt('x'+SAVE.lives,VW*0.42+6,11);
 txt('WORLD',VW*0.6,3,'#f2c230');txt(G.stage===4?G.world+'-'+(G.A.kind==='boss'?'BOSS':'KEEP'):G.world+'-'+(G.stage+1),VW*0.6,11);
 txt('TIME',VW-40,3,'#f2c230');txt(String(G.time).padStart(3,' '),VW-40,11,G.time<=100?'#ff7a5a':'#fff');
 if(G.A.kind==='dungeon'||G.A.kind==='boss'){spr('key',VW*0.78,3,false,G.hasKey?1:0.25);}
 const boss=G.ents.find(e=>e.boss);if(boss&&boss.state!=='intro'){const nm=BOSS[boss.kind].name,bw=txtW(nm);boss.max=boss.max||boss.hp;const step=Math.max(4,Math.min(11,Math.floor(84/boss.max))),w=bw+8+step*boss.max,x=Math.round(VW/2-w/2);panel(x-5,VH-20,w+10,14,0.7);txt(nm,x,VH-17,'#f2c230');for(let i=0;i<Math.max(0,boss.hp);i++){ctx.fillStyle='#e84a4a';ctx.fillRect(x+bw+8+i*step,VH-16,step-2,6);}}
 if(G.toast){const t=G.toast.txt;panel(VW/2-txtW(t)/2-10,40,txtW(t)+20,18);txtC(t,46,'#fff');}}
function drawPlay(){const A=G.A;ctx.save();if(G.shake)ctx.translate((G.frame&2?1:-1)*Math.min(3,G.shake/3),0);
 drawSky(A);drawTiles(A);drawGoal(A);drawEnts();drawPlayer();drawWater(A);drawParts();ctx.restore();drawHUD();}

/* ===== title, intro, hero select ===== */
function drawBackdrop(){const bg=IMG.bg['1'];G.frame++;const g=ctx.createLinearGradient(0,0,0,VH);g.addColorStop(0,bg.sky[0]);g.addColorStop(1,bg.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH);
 for(const[l,f,off]of[['far',0.2,40],['mid',0.45,20],['near',0.9,6]]){const im=bg[l];const y=VH-30-im.height+off;let x=-((G.frame*f)%im.width);for(;x<VW;x+=im.width)ctx.drawImage(im,Math.round(x),y);}
 for(let i=0;i<5;i++){const cx=((i*173-G.frame*0.15)%(VW+120)+VW+120)%(VW+120)-60;cloud(cx,30+(i*37)%60,1+(i%3)*0.3);}
 for(let x=-((G.frame*0.9)%16);x<VW;x+=16){tile('meadow','groundT',x,VH-30);tile('meadow','ground',x,VH-14);}}
function title3D(s,y){for(let d=4;d>0;d--)txtC(s,y+d,d>2?'#3a1a14':'#8a3a1a',3,false);txtC(s,y,'#f2c230',3,false);}
function drawTitle(){drawBackdrop();title3D('BRAMBLE DASH',38);txtC('2',70,'#ffffff',4,true);txtC('THE SKY LANTERNS',110,'#ffe8a0',1);
 const opts=titleOpts();panel(VW/2-90,128,180,opts.length*14+12);opts.forEach((o,i)=>{txtC((i===menuI?'> ':'  ')+o.label+(i===menuI?' <':'  '),136+i*14,i===menuI?'#f2c230':'#ffffff');});
 for(let i=0;i<4;i++){const id=CHAR_ORDER[i];spr(`${id}_big_${['walk','run','walk','run'][i]}${Math.floor(G.frame/6+i)%6}`,40+i*36-(VW>500?0:0),VH-30-47+1);}
 txtC(IS_TOUCH?'A = SELECT':'ARROWS MOVE   K = JUMP / OK   J = RUN',VH-10,'#ffffff');}
function titleOpts(){const o=[];if(hasSave())o.push({label:'CONTINUE',fn:()=>{loadSave();muted=SAVE.muted;goMap(SAVE.world,SAVE.node);}});
 o.push({label:'NEW GAME',fn:()=>{SAVE=newSave();writeSave();setState('intro');}});
 o.push({label:'SOUND: '+(muted?'OFF':'ON'),fn:()=>{muted=!muted;SAVE.muted=muted;}});if(IS_TOUCH)o.push({label:'CONTROLLER',fn:()=>window.openCfg&&window.openCfg()});return o;}
function menuNav(n){if(P('down')){menuI=(menuI+1)%n;SFX.select();}if(P('up')){menuI=(menuI+n-1)%n;SFX.select();}}
function updTitle(){playSong('title');const o=titleOpts();menuNav(o.length);if(P('jump')||P('start')){SFX.ok();o[menuI].fn();}}
const INTRO=[['LONG AGO, FIFTEEN SKY LANTERNS','LIT THE BRAMBLE LANDS.'],['ONE NIGHT A SHADOWY THIEF','STOLE THEM ALL AWAY...','AND THE LANDS BEGAN TO GROW DARK.'],['THE THIEF GAVE EACH LANTERN','TO A FEARSOME GUARDIAN.','FIND THEM. BRING BACK THE LIGHT!']];
function updIntro(){if(P('jump')||P('start')){SFX.ok();menuI++;stT=0;if(menuI>=INTRO.length){SAVE.seenIntro=true;writeSave();setState('select');STATE.selFrom='new';}}}
function drawIntro(){ctx.fillStyle='#0e0c1a';ctx.fillRect(0,0,VW,VH);const pg=INTRO[menuI]||[];const dark=menuI;
 for(let i=0;i<15;i++){const x=VW/2-140+i*20,y=60+Math.sin(i*0.8+G.frame*0.03)*8;if(dark===0||(dark>=1&&i%5===0&&dark===2))spr('lantern_'+((G.frame>>4)&1),x,y);else spr('lantern_0',x,y,false,0.18);}
 if(dark>=1){ctx.fillStyle='#3a2a4a';const tx=VW/2+Math.sin(G.frame*0.05)*80;ctx.beginPath();ctx.arc(tx,110,10,0,7);ctx.fill();ctx.fillRect(tx-12,112,24,22);ctx.fillStyle='#f2c230';ctx.fillRect(tx-5,107,3,2);ctx.fillRect(tx+3,107,3,2);}
 pg.forEach((l,i)=>txtC(l,150+i*14,'#ffffff',1));txtC('PRESS A',VH-20,(G.frame>>4)&1?'#f2c230':'#806a20');}
function updSelect(){const n=CHAR_ORDER.length;let i=CHAR_ORDER.indexOf(SAVE.char);if(i<0)i=0;
 if(P('right')){i=(i+1)%n;SFX.select();}if(P('left')){i=(i+n-1)%n;SFX.select();}SAVE.char=CHAR_ORDER[i];playSong('select');
 if(P('jump')||P('start')){SFX.ok();writeSave();goMap(SAVE.world,SAVE.node);}}
function drawSelect(){drawBackdrop();ctx.fillStyle='rgba(16,12,28,0.45)';ctx.fillRect(0,0,VW,VH);txtC('CHOOSE YOUR HERO',14,'#f2c230',2);
 const sel=CHAR_ORDER.indexOf(SAVE.char);
 CHAR_ORDER.forEach((id,i)=>{const cx=VW/2-150+i*100,on=i===sel;if(on){ctx.fillStyle='rgba(242,194,48,0.25)';ctx.fillRect(cx-28,44,56,72);ctx.strokeStyle='#f2c230';ctx.strokeRect(cx-27.5,44.5,55,71);}
  const pose=on?'run'+(Math.floor(G.frame/5)%6):'idle'+((G.frame>>5)&1);spr(`${id}_big_${pose}`,cx-16,64,false,on?1:0.7);txtC(CHARS[id].name,120,on?'#f2c230':'#ffffff',1,true,cx);});
 const c=CHARS[SAVE.char];panel(VW/2-170,136,340,100);c.desc.forEach((l,i)=>txtC(l,144+i*11,i===0?'#f2c230':'#ffffff'));
 ['SPEED','JUMP','CONTROL'].forEach((s,i)=>{txt(s,VW/2-110,184+i*14,'#ffe8a0');for(let k=0;k<5;k++){ctx.fillStyle=k<c.stats[i]?'#4cc34a':'#3a3448';ctx.fillRect(VW/2-40+k*20,184+i*14,16,7);}});
 txtC('< LEFT / RIGHT >   A = START',VH-14,'#ffffff');}

/* ===== world map ===== */
function mapNodes(w){const pts=[];const r=mulberry32(w*99+5);for(let i=0;i<5;i++){pts.push({x:70+i*(VW-140)/4,y:150+Math.sin(i*1.25+w)*44+(r()-0.5)*16});}
 const hut={x:(pts[1].x+pts[2].x)/2,y:Math.min(pts[1].y,pts[2].y)-62,hut:true};return{pts,hut};}
function nodeOpen(w,i){return i===0||!!SAVE.cleared[w+'-'+(i-1)];}
function starsIn(w){let n=0;for(let s=0;s<4;s++)if(SAVE.stars[w+'-'+s])n++;return n;}
/* ----- the secret portal: a world's flute opens the one on its map. Only one flute can ever be played;
   after that the portal stays open between the two worlds it joined, and every other portal is gone ----- */
function furthest(w){let i=0;while(i<4&&nodeOpen(w,i+1))i++;return i;}
function portalOpen(w){return SAVE.warp?(SAVE.warp.from===w||SAVE.warp.to===w):!!SAVE.flutes[w];}
function portalPos(pts){return{x:pts[2].x,y:Math.min(pts[2].y+52,VH-56)};}
function warpTo(w){SFX.flute();STATE.fade=40;goMap(w,furthest(w));}
function goMap(w,node,from){if(SAVE.flutes[w]===1&&!SAVE.warp){SAVE.flutes[w]=2;STATE.toast={txt:'THE FLUTE OPENED A SECRET PORTAL! (BELOW STAGE 3)',t:300};}
 SAVE.world=w;SAVE.node=node;writeSave();STATE.map={w,node,from:from===undefined?node:from,t:0,walk:from!==undefined&&from!==node?1:0,onHut:false};setState('map');}
function updMap(){const M=STATE.map,{pts,hut}=mapNodes(M.w);playSong('map');M.t++;
 if(M.walk>0){M.walk-=0.025;if(M.walk<=0){M.walk=0;M.from=M.node;}return;}
 const hutOpen=starsIn(M.w)>=4&&!SAVE.hut[M.w];
 if(P('select')){let i=CHAR_ORDER.indexOf(SAVE.char);SAVE.char=CHAR_ORDER[(i+1)%4];SFX.select();writeSave();}
 if(P('start')){setState('select');STATE.selFrom='map';return;}
 if(M.onHut){if(P('down')){M.onHut=false;SFX.step();}if(P('jump')){SAVE.hut[M.w]=true;SAVE.lives+=3;SFX.oneup();M.onHut=false;writeSave();STATE.toast={txt:'THE STAR HUT GIVES YOU 3 EXTRA LIVES!',t:160};}return;}
 if(M.onPortal){if(P('up')){M.onPortal=false;SFX.step();}else if(P('jump')){if(SAVE.warp)warpTo(SAVE.warp.from===M.w?SAVE.warp.to:SAVE.warp.from);else{SFX.ok();setState('portal');STATE.pick=M.w%MAX_WORLD+1;}}return;}
 if(P('down')&&M.node===2&&portalOpen(M.w)){M.onPortal=true;SFX.step();return;}
 if(P('up')&&hutOpen&&(M.node===1||M.node===2)){M.onHut=true;SFX.step();return;}
 if(P('right')){if(M.node<4&&nodeOpen(M.w,M.node+1)){M.from=M.node;M.node++;M.walk=1;SFX.step();}
  else if(M.node===4&&SAVE.lanterns[M.w]&&M.w<MAX_WORLD){goMap(M.w+1,0);SFX.ok();}
  else if(M.node===4&&SAVE.lanterns[M.w]&&M.w>=MAX_WORLD){setState('ending');}}
 if(P('left')){if(M.node>0){M.from=M.node;M.node--;M.walk=1;SFX.step();}else if(M.w>1){goMap(M.w-1,furthest(M.w-1));SFX.ok();}}
 if(P('jump')){SFX.ok();SAVE.node=M.node;writeSave();startLevel(M.w,M.node);}}
function drawMap(){const M=STATE.map,W=WORLDS[M.w],{pts,hut}=mapNodes(M.w);G.frame++;
 const bg=IMG.bg[W.bg];const g=ctx.createLinearGradient(0,0,0,VH);g.addColorStop(0,bg.sky[0]);g.addColorStop(1,bg.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH);
 ctx.drawImage(bg.far,0,10);ctx.drawImage(bg.far,bg.far.width,10);
 // ground board
 const set=W.set,FIELD={1:['#6cbf4e','#5aa842'],2:['#4f9a48','#428a3e'],3:['#c8a85a','#b8964a']}[M.w]||W.field||['#6cbf4e','#5aa842'];for(let x=0;x<VW;x+=16)tile(set,'groundT',x,88);
 ctx.fillStyle=FIELD[0];ctx.fillRect(0,96,VW,VH-96);ctx.fillStyle=FIELD[1];for(let y=100;y<VH;y+=12)for(let x=((y/12)%2)*16;x<VW;x+=32)ctx.fillRect(x,y,14,2);
 const rr=mulberry32(M.w*31);for(let i=0;i<26;i++){const x=rr()*VW,y=108+rr()*(VH-130);const n=['bushM','tuft','flowers','rock','tuft'][i%5];tile(set,n,x,y);}
 // paths
 const dot=(a,b,done)=>{for(let k=0;k<=12;k++){const t=k/12,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;ctx.fillStyle=done?'#f8e8b0':'#8a7a5a';ctx.fillRect(Math.round(x)-2,Math.round(y)-1,4,3);}};
 for(let i=0;i<4;i++)dot(pts[i],pts[i+1],nodeOpen(M.w,i+1));
 const hutOpen=starsIn(M.w)>=4;if(hutOpen)dot(pts[1],hut,true);
 if(portalOpen(M.w)){const q=portalPos(pts);dot(pts[2],q,true);drawPortal(q.x,q.y-12,1);}
 pts.forEach((p,i)=>{const open=nodeOpen(M.w,i),done=!!SAVE.cleared[M.w+'-'+i];
  if(i===4){// the keep
   ctx.fillStyle=open?'#6a6880':'#4a4858';ctx.fillRect(p.x-14,p.y-34,28,34);for(let k=0;k<4;k++)ctx.fillRect(p.x-14+k*8,p.y-40,5,6);ctx.fillStyle='#2a1a2a';ctx.fillRect(p.x-5,p.y-14,10,14);
   if(SAVE.lanterns[M.w])spr('lantern_'+((G.frame>>4)&1),p.x-8,p.y-66);}
  else{ctx.fillStyle='#3a2a1a';ctx.beginPath();ctx.ellipse(p.x,p.y+2,12,7,0,0,7);ctx.fill();ctx.fillStyle=done?'#f2c230':open?'#e8e0c8':'#8a8478';ctx.beginPath();ctx.ellipse(p.x,p.y,11,6,0,0,7);ctx.fill();
   txt(String(i+1),p.x-2,p.y-3,done?'#5a3a10':'#3a3040',1,false);if(SAVE.stars[M.w+'-'+i])spr('star_0',p.x+6,p.y-20);}});
 if(hutOpen){ctx.fillStyle=SAVE.hut[M.w]?'#7a6a5a':'#f2c230';ctx.fillRect(hut.x-12,hut.y-16,24,16);ctx.fillStyle='#c8382e';ctx.beginPath();ctx.moveTo(hut.x-16,hut.y-14);ctx.lineTo(hut.x,hut.y-28);ctx.lineTo(hut.x+16,hut.y-14);ctx.fill();spr('star_'+((G.frame>>3)&1),hut.x-8,hut.y-46);}
 // hero
 let hp=pts[M.node];if(M.walk>0){const a=pts[M.from],b=pts[M.node],t=1-M.walk;hp={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};}if(M.onHut)hp=hut;if(M.onPortal)hp={x:portalPos(pts).x,y:portalPos(pts).y+4};
 const pose=M.walk>0?'walk'+(Math.floor(G.frame/5)%6):'idle'+((G.frame>>5)&1);spr(`${SAVE.char}_${SAVE.power?'big':'small'}_${pose}`,hp.x-16,hp.y-44,M.walk>0&&pts[M.node].x<pts[M.from].x);
 // header and footer
 ctx.fillStyle='rgba(16,12,28,0.7)';ctx.fillRect(0,0,VW,22);txt('WORLD '+M.w,8,4,'#f2c230');txt(W.name,8,13,'#ffffff');
 txt('LIVES x'+SAVE.lives,VW-90,4,'#ffffff');txt('STARS '+starsIn(M.w)+'/4',VW-90,13,'#f2c230');
 for(let i=1;i<=15;i++)spr('lantern_0',VW/2-60+i*8-4,2,false,SAVE.lanterns[i]?1:0.25);
 const nm=M.onPortal?(SAVE.warp?'PORTAL TO WORLD '+(SAVE.warp.from===M.w?SAVE.warp.to:SAVE.warp.from):'SECRET PORTAL'):M.onHut?'STAR HUT':M.node===4?'THE KEEP':'STAGE '+M.w+'-'+(M.node+1);panel(VW/2-80,VH-38,160,16);txtC(nm,VH-34,'#fff');
 txtC(IS_TOUCH?'A ENTER   SELECT CHANGE HERO   START MENU':'K ENTER   C CHANGE HERO   ENTER HERO MENU',VH-14,'#ffffff');
 if(M.node===4&&SAVE.lanterns[M.w])txtC(M.w<MAX_WORLD?'RIGHT: NEXT WORLD >':'RIGHT: SEE THE ENDING AGAIN >',VH-52,'#f2c230');
 if(SAVE.cps[M.w+'-'+M.node]&&!M.onHut&&!M.onPortal)txtC('CHECKPOINT SAVED',VH-64,'#9af08a');
 if(STATE.toast){const tw=txtW(STATE.toast.txt)+24;panel(VW/2-tw/2,110,tw,20);txtC(STATE.toast.txt,117,'#fff');if(--STATE.toast.t<=0)STATE.toast=null;}
 if(STATE.fade>0){ctx.fillStyle=`rgba(200,240,255,${STATE.fade/40})`;ctx.fillRect(0,0,VW,VH);STATE.fade--;}}
function drawPortal(x,y,s){for(let i=6;i>0;i--){ctx.fillStyle=['#e8ffff','#8af0f0','#3ac0d8','#6a6ae0','#5a3ab0','#2a1a50'][i-1];ctx.beginPath();ctx.ellipse(x+Math.sin(G.frame*0.06+i)*(6-i)*0.4*s,y,i*2.2*s,i*3*s,0,0,7);ctx.fill();}
 for(let i=0;i<5;i++){const a=G.frame*0.05+i*1.257;ctx.fillStyle='#fff4a0';ctx.fillRect(Math.round(x+Math.cos(a)*16*s),Math.round(y+Math.sin(a)*20*s),2,2);}}
// choosing where the flute takes you
function updPortal(){const w=STATE.map.w,go=d=>{do STATE.pick=(STATE.pick-1+d+MAX_WORLD)%MAX_WORLD+1;while(STATE.pick===w);SFX.select();};
 if(P('right'))go(1);if(P('left'))go(-1);
 if(P('fire')||P('start')){setState('map');SFX.step();return;}
 if(P('jump')){SAVE.warp={from:w,to:STATE.pick};
  // the flutes you saved up can't be played any more, so each one becomes a 1-up
  let n=0;for(const k in SAVE.flutes){if(+k!==w&&SAVE.flutes[k]&&SAVE.flutes[k]<3){SAVE.flutes[k]=3;n++;}}SAVE.lives=Math.min(99,SAVE.lives+n);
  warpTo(STATE.pick);if(n)STATE.toast={txt:n+(n>1?' SPARE FLUTES BECAME ':' SPARE FLUTE BECAME ')+n+(n>1?' 1-UPS!':' 1-UP!'),t:240};}}
function drawPortalPick(){G.frame++;ctx.fillStyle='#120e22';ctx.fillRect(0,0,VW,VH);const rr=mulberry32(7);for(let i=0;i<60;i++){ctx.fillStyle=(i+(G.frame>>4))%7?'#4a4878':'#c8d8ff';ctx.fillRect(Math.floor(rr()*VW),Math.floor(rr()*VH),1,1);}
 drawPortal(VW/2,116,3);txtC('PLAY THE FLUTE',16,'#f2c230',2);spr('flute',VW/2-8,36);
 panel(VW/2-85,98,170,42,0.9); txtC('< WORLD '+STATE.pick+' >',106,'#ffffff',2);txtC(WORLDS[STATE.pick].name,126,'#fff4a0');
 panel(VW/2-170,190,340,38);txtC('YOU CAN PLAY ONLY ONE FLUTE. SPARES BECOME 1-UPS!',197,'#ffffff');txtC('THIS PORTAL WILL STAY OPEN BOTH WAYS.',211,'#9af08a');
 txtC(IS_TOUCH?'A = GO   B = NOT YET':'LEFT / RIGHT CHOOSE   K = GO   J = NOT YET',VH-18,'#ffffff');}

/* ===== small screens ===== */
function drawCard(){ctx.fillStyle='#0e0c1a';ctx.fillRect(0,0,VW,VH);const W=WORLDS[G.world];
 txtC('WORLD '+G.world+'-'+(G.stage===4?'KEEP':(G.stage+1)),90,'#f2c230',2);txtC(W.name,116,'#ffffff');
 spr(`${SAVE.char}_${SAVE.power?'big':'small'}_idle0`,VW/2-40,140);txt('x '+SAVE.lives,VW/2-4,166,'#ffffff',2);
 if(G.stage===4&&!(G.cp&&G.cp.boss))txtC('FIND THE KEY. OPEN THE DOOR. FACE THE GUARDIAN!',210,'#ffe8a0');}
function pauseOpts(){const o=[{label:'RESUME',fn:()=>{setState('play');}},{label:'RETURN TO MAP',fn:()=>{stopSong();goMap(G.world,G.stage);}},{label:'SOUND: '+(muted?'OFF':'ON'),fn:()=>{muted=!muted;SAVE.muted=muted;writeSave();}}];
 if(IS_TOUCH)o.push({label:'CONTROLLER',fn:()=>window.openCfg&&window.openCfg()});return o;}
function updPause(){const o=pauseOpts();menuNav(o.length);if(P('start')){setState('play');return;}if(P('jump')){SFX.ok();const i=menuI;o[i].fn();}}
function drawPause(){drawPlay();ctx.fillStyle='rgba(10,8,20,0.55)';ctx.fillRect(0,0,VW,VH);const o=pauseOpts();panel(VW/2-80,80,160,o.length*16+30);txtC('PAUSED',90,'#f2c230',1);
 o.forEach((q,i)=>txtC((i===menuI?'> ':'')+q.label,108+i*16,i===menuI?'#f2c230':'#ffffff'));}
function updGameOver(){if(stT>60&&(P('jump')||P('start'))){SAVE.lives=5;SAVE.power=0;delete SAVE.cps[cpKey()];writeSave();goMap(G.world,G.stage);}}
function drawGameOver(){ctx.fillStyle='#0e0c1a';ctx.fillRect(0,0,VW,VH);txtC('GAME OVER',100,'#e84a4a',3);txtC('YOUR FINISHED STAGES ARE SAVED. TRY THIS ONE AGAIN!',150,'#ffffff');if(stT>60)txtC('PRESS A',190,(G.frame>>4)&1?'#f2c230':'#806a20');G.frame++;}
function updWorldClear(){if(stT>160&&(P('jump')||P('start'))){if(G.world===MAX_WORLD)setState('ending');else goMap(G.world,4);}}
function drawWorldClear(){drawPlay();ctx.fillStyle=`rgba(255,240,180,${Math.min(0.5,stT/200)})`;ctx.fillRect(0,0,VW,VH);
 panel(VW/2-150,70,300,90);spr('lantern_'+((G.frame>>3)&1),VW/2-8,80);txtC('YOU FOUND A SKY LANTERN!',112,'#f2c230');txtC(WORLDS[G.world].name+' SHINES AGAIN.',128,'#ffffff');if(stT>160)txtC('PRESS A',146,'#ffe8a0');G.frame++;}

/* ===== main loop ===== */
function update(){pollInput();stT++;if(P('mute')){muted=!muted;SAVE.muted=muted;}
 switch(state){case'title':updTitle();break;case'intro':updIntro();break;case'select':updSelect();break;case'map':updMap();break;case'portal':updPortal();break;
  case'card':if(stT>110||(stT>20&&(P('jump')||P('start')))){setState('play');playSong(G.A.kind==='boss'?'boss':G.A.song);}break;
  case'play':updPlay();break;case'pause':updPause();break;case'gameover':updGameOver();break;case'worldclear':G.frame++;updEnts();updWorldClear();break;case'ending':updEnding();break;}
 musicTick();}
function render(){ctx.imageSmoothingEnabled=false;switch(state){case'boot':ctx.fillStyle='#0e0c1a';ctx.fillRect(0,0,VW,VH);txtC('LOADING...',VH/2,'#fff');break;
 case'title':drawTitle();break;case'intro':drawIntro();G.frame++;break;case'select':drawSelect();break;case'map':drawMap();break;case'portal':drawPortalPick();break;case'card':drawCard();break;
 case'play':drawPlay();break;case'pause':drawPause();break;case'gameover':drawGameOver();break;case'worldclear':drawWorldClear();break;case'ending':drawEnding();break;}}
let last=0,acc=0;const STEP=1000/60;
function loop(t){if(!window.GAME||!GAME.manual){acc+=Math.min(100,t-last);last=t;while(acc>=STEP){update();acc-=STEP;}}else last=t;render();requestAnimationFrame(loop);}
// collecting the hidden star counts toward the world's Star Hut
const _cp=collectPower;collectPower=function(type){if(type==='star')G.gotStar=true;_cp(type);};
async function boot(){fit();setupTouch();render();await loadAssets();loadSave();muted=!!SAVE.muted;setState('title');requestAnimationFrame(t=>{last=t;loop(t);});}
// test hooks (used to check the game automatically)
window.GAME={manual:false,god:false,play:(w,s)=>{startLevel(w,s);setState('play');},step:(n,inputs={})=>{for(let i=0;i<n;i++){bot=inputs;update();if(GAME.god&&player){player.inv=Math.max(player.inv,2);}}bot=null;render();},get state(){return state;},get p(){return player;}};
boot();
