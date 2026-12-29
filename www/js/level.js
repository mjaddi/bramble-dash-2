'use strict';
/* ---------- tiles, worlds and level building ---------- */
const T={E:0,G:1,BR:2,Q:3,U:4,HD:5,PL:6,LTL:7,LTR:8,LL:9,LR:10,VN:11,SP:12,WA:13,BRG:14,WL:15,DR:16,CR:17,CO:18,HID:19,MC:20,QS:21,LV:22,CD:23};
const SOLID=new Set([T.G,T.BR,T.Q,T.U,T.HD,T.LTL,T.LTR,T.LL,T.LR,T.WL,T.DR,T.CR,T.MC,T.CD]);
const ONEWAY=new Set([T.PL,T.BRG]);
const DECO={tuft:1,flowers:2,rock:3,fence:4,bushL:5,bushM:6,bushR:7,torch:8,chain:9,banner:10};
const DECO_NAME=['',...Object.keys(DECO)];

const WORLDS={
 1:{name:'BRAMBLE MEADOW',set:'meadow',bg:'1',song:'meadow',theme:'normal'},
 2:{name:'WHISPERWOOD',set:'forest',bg:'2',song:'forest',theme:'normal'},
 3:{name:'AMBER HILLS',set:'hills',bg:'3',song:'hills',theme:'normal'},
 4:{name:'CLOUDTOP ISLES',set:'w4',bg:'4',song:'sky',theme:'sky',field:['#cfe8fa','#b8d8f2'],pit:['#e4f0fc','#b0d0ee']},
 5:{name:'THUNDER PEAKS',set:'w5',bg:'5',song:'sky',theme:'sky',field:['#8a94b8','#7a84aa'],pit:['#98a4c8','#4a5680']},
 6:{name:'AURORA HEIGHTS',set:'w6',bg:'6',song:'sky',theme:'sky',field:['#a88ad8','#9678c8'],pit:['#c8a8f0','#4a3a88']},
 7:{name:'CORAL COAST',set:'w7',bg:'7',song:'sea',theme:'water',field:['#e8d090','#58b8d8']},
 8:{name:'KELP DEEP',set:'w8',bg:'8',song:'sea',theme:'water',field:['#3a7a80','#2f6a72']},
 9:{name:'SUNKEN RUINS',set:'w9',bg:'9',song:'sea',theme:'water',field:['#5a708a','#4c617a']},
 10:{name:'SANDSEA',set:'w10',bg:'10',song:'desert',theme:'desert',field:['#ecc878','#dfb866']},
 11:{name:'RED CANYON',set:'w11',bg:'11',song:'desert',theme:'desert',field:['#d08050','#c07242']},
 12:{name:'MIRAGE DUNES',set:'w12',bg:'12',song:'desert',theme:'desert',field:['#c8a0a8','#b88e98']},
 13:{name:'EMBERFIELD',set:'w13',bg:'13',song:'fire',theme:'fire',field:['#5a464c','#4c3a40']},
 14:{name:'MOLTEN CORE',set:'w14',bg:'14',song:'fire',theme:'fire',field:['#42303a','#6a2a20']},
 15:{name:"THE THIEF'S LAIR",set:'w15',bg:'15',song:'shadow',theme:'mix',field:['#3a2c5a','#30244c']},
};
const KEEP_SET={normal:'keep',sky:'keep_sky',water:'keep_water',desert:'keep_desert',fire:'keep_fire',mix:'keep_shadow'};
const MAX_WORLD=15;
const STAGES_PER_WORLD=5; // 4 stages + the dungeon (index 4)

function newLevel(w,h,kind){return{w,h,kind,t:new Uint8Array(w*h),deco:new Uint8Array(w*h),items:{},ents:[],checks:[],water:null,spawn:{x:2,y:h-4},goal:null,door:null,hidden:new Set()};}
function gT(A,x,y){if(x<0||x>=A.w)return T.HD;if(y<0||y>=A.h)return T.E;return A.t[y*A.w+x];}
function sT(A,x,y,v){if(x>=0&&y>=0&&x<A.w&&y<A.h)A.t[y*A.w+x]=v;}
function sD(A,x,y,v){if(x>=0&&y>=0&&x<A.w&&y<A.h&&!A.t[y*A.w+x])A.deco[y*A.w+x]=v;}

/* ===== overworld stages ===== */
const GY=14,ROWS=17,GOAL_GAP=13;
function stageSeed(w,s){return w*7919+s*104729+13;}
function difficulty(w,s){return clamp(((w-1)+(s-1)/4)/14,0,1);}
function buildStage(w,s){const W=WORLDS[w],rnd=mulberry32(stageSeed(w,s)),R=()=>rnd(),ri=(a,b)=>a+Math.floor(R()*(b-a+1));
 const d=difficulty(w,s),len=150+s*18+w*8;const A=newLevel(len+110,ROWS,'stage');A.set=W.set;A.bg=W.bg;A.song=W.song;A.time=300;A.name=`${w}-${s}`;
 const fill=(x0,x1,top=GY)=>{for(let x=x0;x<x1;x++)for(let y=top;y<ROWS;y++)sT(A,x,y,T.G);};
 const ent=(kind,tx,ty,o={})=>A.ents.push(Object.assign({kind,tx,ty},o));
 const coins=(x0,n,y)=>{for(let i=0;i<n;i++)if(gT(A,x0+i,y)===T.E)sT(A,x0+i,y,T.CO);};
 const deco=(x0,x1,top=GY)=>{for(let x=x0;x<x1;x++){const r=hsh(x*31+w*7+s);if(r<0.16)sD(A,x,top-1,DECO.tuft);else if(r<0.24)sD(A,x,top-1,DECO.flowers);else if(r<0.27)sD(A,x,top-1,DECO.rock);}
  if(x1-x0>5&&R()<0.5){const bx=x0+ri(1,x1-x0-4);sD(A,bx,top-1,DECO.bushL);sD(A,bx+1,top-1,DECO.bushM);sD(A,bx+2,top-1,DECO.bushR);}};
 const themed=W.theme!=='normal',sea=themed&&isSea(w,s);
 const enemy=()=>{if(themed){const tp=themePool(w,s);let q=R()*tp.reduce((a,b)=>a+b[1],0);for(const[k,v]of tp){q-=v;if(q<=0)return k;}return tp[0][0];}
  const r=R();const pool=[['mudling',1]];if(w>=1&&s>=2)pool.push(['shellG',0.5]);if(w>=2||s>=3)pool.push(['shellR',0.25]);if(w>=2)pool.push(['thistle',0.4]);
  let tot=pool.reduce((a,b)=>a+b[1],0),q=r*tot;for(const[k,v]of pool){q-=v;if(q<=0)return k;}return'mudling';};
 const nEn=n=>Math.max(0,Math.round(n*(0.7+d*2.2)));
 let powers=0;const POW=2;const powerAt=[ri(1,3),ri(5,8)];const powKind=i=>themed&&i===1?suitFor(w,s,R):'power';let blockCount=0;
 const qContent=()=>{blockCount++;if(powers<POW&&blockCount>=powerAt[powers]){return powKind(powers++);}return R()<0.12?'coins5':'coin';};
 let x=0;
 // start area
 fill(0,14);if(sea)fill(0,9,GY-8);deco(0,14);A.spawn={x:3,y:sea?GY-10:GY-2};x=14;
 const chunks=[];
 const C={
  flat:()=>{const l=ri(8,14);fill(x,x+l);deco(x,x+l);for(let i=0;i<nEn(1.2);i++)ent(enemy(),x+ri(2,l-2),GY-1);if(R()<0.4)coins(x+2,ri(3,5),GY-4);return l;},
  blocks:()=>{const l=ri(10,14);fill(x,x+l);deco(x,x+l);const bx=x+ri(2,4),n=ri(3,6);
   for(let i=0;i<n;i++){const q=R()<0.4||i===1;sT(A,bx+i,GY-4,q?T.Q:T.BR);if(q)A.items[(bx+i)+','+(GY-4)]=qContent();else if(R()<0.06&&!A.mcDone){A.mcDone=1;sT(A,bx+i,GY-4,T.MC);A.items[(bx+i)+','+(GY-4)]='multi';}}
   if(R()<0.5){const ux=bx+ri(0,n-2);sT(A,ux,GY-8,T.Q);A.items[ux+','+(GY-8)]=qContent();for(let i=1;i<3;i++)sT(A,ux+i,GY-8,T.BR);}
   for(let i=0;i<nEn(1);i++)ent(enemy(),x+ri(3,l-2),GY-1);return l;},
  pit:()=>{const g=clamp(2+Math.round(R()*1.5+d*3),2,5),l=g+6;fill(x,x+3);fill(x+3+g,x+l);if(R()<0.5)coins(x+3,g,GY-5);deco(x+3+g,x+l);return l;},
  stairs:()=>{const h=ri(3,4+Math.round(d*3)),gap=R()<0.4+d?ri(2,3):0,l=h*2+gap+4;fill(x,x+l);
   for(let i=0;i<h;i++)for(let y=GY-1-i;y<GY;y++)sT(A,x+2+i,y,T.HD);
   if(gap)for(let gx=x+2+h;gx<x+2+h+gap;gx++)for(let y=GY;y<ROWS;y++)sT(A,gx,y,T.E);
   for(let i=0;i<h;i++)for(let y=GY-h+i;y<GY;y++)sT(A,x+2+h+gap+i,y,T.HD);return l;},
  logs:()=>{const n=ri(1,3);let cx=x+2;fill(x,x+4+n*6);for(let i=0;i<n;i++){const h=ri(2,4);for(let y=GY-h;y<GY;y++){sT(A,cx,y,y===GY-h?T.LTL:T.LL);sT(A,cx+1,y,y===GY-h?T.LTR:T.LR);}
    if(R()<0.3+d*1.5)ent('snap',cx,GY-h-1);else if(R()<0.4)ent(enemy(),cx+4,GY-1);cx+=ri(5,6);}deco(x,cx);return cx-x+2;},
  terrace:()=>{const l=ri(10,16),h=ri(2,4);fill(x,x+l);fill(x+2,x+l-2,GY-h);for(let i=0;i<nEn(1);i++)ent(enemy(),x+ri(3,l-3),GY-h-1);deco(x+2,x+l-2,GY-h);if(R()<0.5)coins(x+4,ri(3,5),GY-h-4);return l;},
  floats:()=>{const g=ri(6,9+Math.round(d*4)),l=g+4;fill(x,x+2);fill(x+2+g,x+l);let px=x+3;while(px<x+g){const y=GY-ri(2,5),pw=ri(2,3);for(let i=0;i<pw;i++)sT(A,px+i,y,T.PL);if(R()<0.5)sT(A,px+1,y-2,T.CO);px+=pw+ri(1,2);}return l;},
  shells:()=>{const l=ri(12,16);fill(x,x+l);deco(x,x+l);const bx=x+4;for(let i=0;i<3;i++)sT(A,bx+i,GY-4,T.BR);ent('shellG',x+ri(6,l-2),GY-1);if(d>0.05)ent('shellR',x+l-3,GY-1);return l;},
  buzz:()=>{const l=ri(12,16);fill(x,x+l);deco(x,x+l);const n=1+Math.round(d*6);for(let i=0;i<n;i++)ent('buzzer',x+ri(3,l-2),GY-ri(3,6),{amp:ri(10,24)});return l;},
  vine:()=>{const l=16;fill(x,x+l);deco(x,x+l);sT(A,x+3,GY-4,T.Q);A.items[(x+3)+','+(GY-4)]='vine';for(let i=-1;i<10;i++){sT(A,x+5+i,3,T.PL);sT(A,x+5+i,2,T.CO);}return l;},
  bridge:()=>{const g=ri(7,10),l=g+4;fill(x,x+2);fill(x+2+g,x+l);for(let i=0;i<g;i++)sT(A,x+2+i,GY,T.BRG);if(R()<0.6)ent('buzzer',x+2+ri(2,g-2),GY-4,{amp:14});return l;},
  mover:()=>{const g=ri(7,9),l=g+4;fill(x,x+2);fill(x+2+g,x+l);ent('mover',x+3,GY-1,{range:(g-3)*16,w:3});return l;},
 };
 // which chunks each stage favours
 const normalPlan={1:['flat','blocks','pit','flat','blocks','logs','stairs','terrace','vine'],2:['blocks','floats','pit','shells','logs','terrace','stairs','blocks','bridge'],
  3:['floats','buzz','terrace','pit','blocks','mover','logs','floats','bridge'],4:['blocks','shells','buzz','stairs','floats','mover','logs','terrace','pit']}[s];
 const plan=themed?themeChunks(w,s,C,{A,X:()=>x,fill,ent,coins,deco,enemy,ri,R,d,nEn}):normalPlan;
 if(themed){// the themed suit comes right at the start
  fill(x,x+9);deco(x,x+9);sT(A,x+4,GY-4,T.Q);const su=suitFor(w,s,R);A.items[(x+4)+','+(GY-4)]=su;sT(A,x+7,GY-4,T.Q);A.items[(x+7)+','+(GY-4)]='then:'+su;x+=9;}
 let lastK='',half=false,starDone=false;
 while(x<len-30){let k=plan[Math.floor(R()*plan.length)];if(k===lastK)k=themed?plan[Math.floor(R()*plan.length)]:'blocks';if((k==='mover'||k==='buzz')&&w===1&&s<3)k='flat';lastK=k;
  if(!half&&x>len*0.48){half=true;fill(x,x+8);deco(x,x+8);A.checks.push({x:x+4,y:GY-1});x+=8;continue;}
  const x0=x;x+=C[k]();
  if(!starDone&&x>len*0.3&&(k==='flat'||k==='blocks'||k==='terrace')){// hidden star block, somewhere above solid ground
   for(let tx=x0+2;tx<x-2;tx++){if(gT(A,tx,GY)===T.G&&gT(A,tx,GY-1)===T.E&&gT(A,tx,GY-4)===T.E&&gT(A,tx,GY-5)===T.E&&gT(A,tx,GY-3)===T.E){sT(A,tx,GY-4,T.HID);A.items[tx+','+(GY-4)]='star';starDone=true;break;}}}}
 while(powers<POW){// make sure each stage has its 2 power blocks
  for(let tx=x-30;tx>20;tx--){if(gT(A,tx,GY-4)===T.BR){sT(A,tx,GY-4,T.Q);A.items[tx+','+(GY-4)]=powKind(powers++);break;}}if(powers<POW){fill(x,x+6);sT(A,x+3,GY-4,T.Q);A.items[(x+3)+','+(GY-4)]=powKind(powers++);x+=6;}}
 if(!starDone){fill(x,x+6);sT(A,x+3,GY-4,T.HID);A.items[(x+3)+','+(GY-4)]='star';x+=6;}
 if(themed)themeFinish(w,s,A,x);
 // finale: staircase, a pit, then the lantern post
 fill(x,x+46);const sx=x+3;for(let i=1;i<=8;i++)for(let y=GY-i;y<GY;y++)sT(A,sx+i-1,y,T.HD);for(let y=GY-8;y<GY;y++)sT(A,sx+8,y,T.HD);
 // the pit is 7 wide and the post stands GOAL_GAP tiles past the stairs, so only a full-speed jump grabs it high up
 for(let px=sx+9;px<sx+16;px++)for(let y=GY;y<ROWS;y++)sT(A,px,y,T.E);
 const fx=sx+9+GOAL_GAP;sT(A,fx,GY-1,T.HD);A.goal={x:fx,hut:fx+6};deco(fx+2,fx+20);
 if(s===FLUTE_STAGE)hideFlute(A);
 return cropLevel(A,fx+24);}
// the middle stage of each world hides a flute in an invisible block, in the second half of the stage.
// It uses no random numbers, so adding it leaves the rest of the level as it was.
const FLUTE_STAGE=3;
function hideFlute(A){const y=GY-4,ok=x=>{for(let i=-1;i<2;i++){if(gT(A,x+i,GY)!==T.G)return false;for(let k=y-3;k<GY;k++)if(gT(A,x+i,k)!==T.E)return false;}return true;};
 const end=A.goal.x-22;for(const from of[Math.floor(end*0.6),16])for(let x=from;x<end;x++)if(ok(x)){sT(A,x,y,T.HID);A.items[x+','+y]='flute';A.flute={x,y};return;}}
// cut the unused columns off the right end (the grid is stored row by row, so it has to be copied)
function cropLevel(A,w){const t=new Uint8Array(w*A.h),d=new Uint8Array(w*A.h);for(let y=0;y<A.h;y++)for(let x=0;x<Math.min(w,A.w);x++){t[y*w+x]=A.t[y*A.w+x];d[y*w+x]=A.deco[y*A.w+x];}if(A.water){const q=new Uint8Array(w*A.h);for(let y=0;y<A.h;y++)for(let x=0;x<Math.min(w,A.w);x++)q[y*w+x]=A.water[y*A.w+x];A.water=q;}A.t=t;A.deco=d;A.w=w;return A;}

/* ===== dungeon: a maze of rooms, a key, a locked door, then the boss ===== */
const RW=30,RH=17;
function buildDungeon(w){const rnd=mulberry32(stageSeed(w,9)),R=()=>rnd(),ri=(a,b)=>a+Math.floor(R()*(b-a+1));
 const theme=WORLDS[w].theme,cols=w===1?3:w<10?4:5,rows=w>=3?3:2;const A=newLevel(cols*RW,rows*RH,'dungeon');A.set=A.bg=KEEP_SET[theme];A.song='keep';A.time=400;A.name=`${w}-D`;
 // maze over the room grid (spanning tree + a couple of loops)
 const id=(c,r)=>r*cols+c,links=new Set(),seen=new Set([0]),stack=[[0,rows-1]];seen.clear();seen.add(id(0,rows-1));
 const key=(a,b)=>a<b?a+'-'+b:b+'-'+a;
 while(stack.length){const[c,r]=stack[stack.length-1];const nb=[[c+1,r],[c-1,r],[c,r+1],[c,r-1]].filter(([a,b])=>a>=0&&b>=0&&a<cols&&b<rows&&!seen.has(id(a,b)));
  if(!nb.length){stack.pop();continue;}const[a,b]=nb[Math.floor(R()*nb.length)];links.add(key(id(c,r),id(a,b)));seen.add(id(a,b));stack.push([a,b]);}
 for(let i=0;i<1+(w>1?1:0);i++){const c=ri(0,cols-2),r=ri(0,rows-1);links.add(key(id(c,r),id(c+1,r)));}
 const linked=(c,r,a,b)=>a>=0&&b>=0&&a<cols&&b<rows&&links.has(key(id(c,r),id(a,b)));
 // distances from the start room (bottom-left)
 const dist={};const q=[[0,rows-1]];dist[id(0,rows-1)]=0;while(q.length){const[c,r]=q.shift();for(const[a,b]of[[c+1,r],[c-1,r],[c,r+1],[c,r-1]])if(linked(c,r,a,b)&&dist[id(a,b)]===undefined){dist[id(a,b)]=dist[id(c,r)]+1;q.push([a,b]);}}
 const rooms=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)rooms.push({c,r,d:dist[id(c,r)]});
 const far=[...rooms].sort((a,b)=>b.d-a.d);const keyRoom=far[0];
 // boss door: furthest room on the outer right/top edge that is not the key room
 const doorRoom=far.find(o=>o!==keyRoom&&(o.c===cols-1||o.r===0))||far[1];
 // carve every room first, then cut the doorways, then fill the rooms
 for(const o of rooms){const ox=o.c*RW,oy=o.r*RH;
  for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const edge=x===0||x===RW-1||y===0||y>=RH-2;sT(A,ox+x,oy+y,edge?T.WL:T.E);}
  for(let x=2;x<RW-2;x+=7)sD(A,ox+x+3,oy+3,DECO.banner);for(let x=5;x<RW-2;x+=10)sD(A,ox+x,oy+9,DECO.torch);}
 for(const o of rooms){const ox=o.c*RW,oy=o.r*RH;
  if(linked(o.c,o.r,o.c+1,o.r))for(let y=RH-6;y<RH-2;y++){sT(A,ox+RW-1,oy+y,T.E);sT(A,ox+RW,oy+y,T.E);}
  if(linked(o.c,o.r,o.c,o.r-1)){for(let x=13;x<17;x++)sT(A,ox+x,oy,T.E);for(let x=13;x<17;x++){sT(A,ox+x,oy-1,T.E);sT(A,ox+x,oy-2,T.E);}
   for(let y=oy-6;y<oy+RH-2;y++)sT(A,ox+14,y,T.VN);// reaches 4 tiles above the upper floor so you can step off
   for(const x of[13,15,16])sT(A,ox+x,oy-2,T.PL);}}
 for(const o of rooms){const ox=o.c*RW,oy=o.r*RH;
  const room={ox,oy,o};const hasUp=linked(o.c,o.r,o.c,o.r-1),hasDown=linked(o.c,o.r,o.c,o.r+1);
  if(o===keyRoom){fillRoomKey(A,room,R,ri);}else if(!(o.c===0&&o.r===rows-1))fillRoom(A,room,R,ri,w,hasUp||hasDown,theme);
  else{A.spawn={x:ox+3,y:oy+RH-3};}
  if(o===doorRoom){// locked door on the room's far wall
   const dx=ox+RW-4,dy=oy+RH-4;sT(A,dx,dy,T.DR);sT(A,dx,dy+1,T.DR);A.door={x:dx,y:dy};for(let x=dx-3;x<dx;x++)for(let y=dy-1;y<dy+2;y++)if(gT(A,x,y)!==T.VN)sT(A,x,y,T.E);for(let x=dx-5;x<=dx;x++)for(let y=dy+2;y<dy+4;y++)sT(A,x,y,T.WL);sD(A,dx-2,dy-1,DECO.torch);sD(A,dx+2,dy-1,DECO.torch);}}
 // every keep has two power blocks: one in the first room, one in the room with the boss door
 powerBlock(A,0,(rows-1)*RH,6);powerBlock(A,doorRoom.c*RW,doorRoom.r*RH,16,theme==='normal'||theme==='desert'||theme==='mix'?'power':THEME_SUIT[theme]);
 A.checks=[];return A;}
// put a power block 4 tiles above a clear bit of floor, as close as possible to column 'want'
function powerBlock(A,ox,oy,want,kind='power'){const free=x=>{for(let y=RH-9;y<RH-2;y++)if(gT(A,ox+x,oy+y)!==T.E)return false;return SOLID.has(gT(A,ox+x,oy+RH-2));};
 const cols=[];for(let x=4;x<25;x++)if(x!==13&&x!==14&&x!==15)cols.push(x);cols.sort((a,b)=>Math.abs(a-want)-Math.abs(b-want));
 let x=cols.find(c=>free(c)&&free(c-1)&&free(c+1));if(x===undefined)x=cols.find(free);
 if(x===undefined){x=12;for(let y=RH-9;y<RH-2;y++)sT(A,ox+x,oy+y,T.E);sT(A,ox+x,oy+RH-2,T.WL);}
 sT(A,ox+x,oy+RH-6,T.Q);A.items[(ox+x)+','+(oy+RH-6)]=kind;}
function clearForVine(A,ox,oy){for(const x of[9,10,11,18,19,20])for(const y of[RH-2,RH-1]){const t=gT(A,ox+x,oy+y);if(t===T.SP||t===T.QS||t===T.LV)sT(A,ox+x,oy+y,T.WL);}// no spikes right where you step off the vine
 for(let y=0;y<RH;y++)for(let x=12;x<18;x++){const v=gT(A,ox+x,oy+y);if(v===T.SP||v===T.CR||v===T.HD)sT(A,ox+x,oy+y,T.E);}}
function fillRoom(A,{ox,oy},R,ri,w0,shaft,theme){const fy=oy+RH-3,themed=theme!=='normal',type=Math.floor(R()*(themed?11:6)),w=themed?3:w0;const ent=(kind,tx,ty,o={})=>A.ents.push(Object.assign({kind,tx,ty},o));
 const plat=(x,y,n,t=T.PL)=>{for(let i=0;i<n;i++)sT(A,ox+x+i,oy+y,t);};
 if(type===0){// spike floor with stepping stones
  for(let x=4;x<26;x++)if(x<11||x>18)sT(A,ox+x,fy+1,T.SP);plat(4,RH-6,3,T.HD);plat(21,RH-6,3,T.HD);plat(9,RH-8,3);plat(18,RH-8,3);}
 else if(type===1){// rotating thorn bar
  const cx=ox+ri(7,9),cy=oy+8;sT(A,cx,cy,T.HD);ent('thornbar',cx,cy,{len:3+(w>1?1:0),speed:(R()<0.5?1:-1)*(0.025+w*0.006)});
  if(R()<0.5){const c2=ox+ri(20,22);sT(A,c2,cy+1,T.HD);ent('thornbar',c2,cy+1,{len:3,speed:-0.03});}plat(3,RH-6,4);plat(23,RH-6,4);}
 else if(type===2){// bats
  for(let i=0;i<2+w;i++)ent('bat',ox+ri(4,25),oy+ri(2,4));plat(5,RH-6,5);plat(20,RH-6,5);for(let i=0;i<5;i++)sT(A,ox+7+i,oy+RH-9,T.CO);}
 else if(type===3){// crumbling bridge over spikes
  for(let x=3;x<27;x++)if(x<12||x>17)sT(A,ox+x,fy+1,T.SP);for(let x=3;x<27;x++)if(x<12||x>17)sT(A,ox+x,oy+RH-6,T.CR);}
 else if(type===4){// spiders and pillars
  for(const x of[8,21]){for(let y=RH-5;y<RH-2;y++)sT(A,ox+x,oy+y,T.HD);}for(let i=0;i<1+w;i++)ent('spider',ox+ri(4,25),oy+1);}
 else if(type>5){themeRoom(A,{ox,oy},R,ri,w0,theme==='mix'?['sky','water','desert','fire'][Math.floor(R()*4)]:theme,Math.floor(R()*3));}
 else{// treasure room with a power block
  plat(6,RH-6,4);plat(20,RH-6,4);sT(A,ox+9,oy+RH-11,T.Q);A.items[(ox+9)+','+(oy+RH-11)]=R()<0.5?'power':'coins5';for(let i=0;i<6;i++)sT(A,ox+19+i,oy+RH-10,T.CO);ent(themed?{sky:'puffbird',water:'crab',desert:'scorpion',fire:'cinder',mix:'cinder'}[theme]:'mudling',ox+17,themed&&theme==='sky'?fy-3:fy);}
 if(theme==='fire')for(let x=1;x<RW-1;x++)if(gT(A,ox+x,oy+RH-2)===T.SP)sT(A,ox+x,oy+RH-2,T.LV);
 if(shaft)clearForVine(A,ox,oy);}
function fillRoomKey(A,{ox,oy},R,ri){// the key sits on a high ledge
 for(let x=19;x<27;x++)sT(A,ox+x,oy+RH-8,T.HD);A.ents.push({kind:'key',tx:ox+23,ty:oy+RH-10});
 for(let x=3;x<8;x++)sT(A,ox+x,oy+RH-6,T.PL);for(let x=7;x<11;x++)sT(A,ox+x,oy+RH-10,T.PL);for(let x=15;x<18;x++)sT(A,ox+x,oy+RH-6,T.PL);for(let x=20;x<26;x++)sT(A,ox+x,oy+RH-3+1,T.SP);
 A.ents.push({kind:'bat',tx:ox+8,ty:oy+3},{kind:'bat',tx:ox+22,ty:oy+3});}

function buildBossRoom(w){const A=newLevel(RW,RH,'boss');const theme=WORLDS[w].theme,bk={normal:'boss1',sky:'boss2',water:'boss3',desert:'boss4',fire:'boss5',mix:'boss6'}[theme];A.set=A.bg=KEEP_SET[theme];A.song='boss';A.time=300;A.name=`${w}-B`;
 for(let y=0;y<RH;y++)for(let x=0;x<RW;x++)sT(A,x,y,(x===0||x===RW-1||y===0||y>=RH-2)?T.WL:T.E);
 for(let x=3;x<7;x++)sT(A,x,RH-6,T.PL);for(let x=23;x<27;x++)sT(A,x,RH-6,T.PL);
 for(let x=4;x<RW-2;x+=8)sD(A,x,4,DECO.banner);for(let x=2;x<RW;x+=9)sD(A,x,8,DECO.torch);
 sT(A,9,RH-6,T.Q);A.items['9,'+(RH-6)]=theme==='water'?'frog':theme==='fire'?'drop':'power';if(theme==='water')flood(A,1,RW-1,3,RH-2);// a power-up for the fight
 A.spawn={x:3,y:RH-3};A.ents.push({kind:bk,tx:22,ty:RH-5,world:w});return A;}

function buildLevel(w,s){if(s===4)return buildDungeon(w);return buildStage(w,s+1);}
