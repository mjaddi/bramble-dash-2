'use strict';
/* =========================================================
   BRAMBLE DASH 2 - core: screen, images, text, input, saving
   ========================================================= */
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const VH=270,TS=16;let VW=480;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const approach=(v,t,s)=>v<t?Math.min(v+s,t):Math.max(v-s,t);
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hsh(i){let x=Math.imul((i|0)^0x9e3779b9,0x85ebca6b);x^=x>>>13;x=Math.imul(x,0xc2b2ae35);x^=x>>>16;return(x>>>0)/4294967296;}
const IS_TOUCH=('ontouchstart' in window)||navigator.maxTouchPoints>0;

/* ---------- controller layout (phones) ---------- */
const PADKEY='brambleDash2.pad',PADDEF={dp:100,ab:100,op:35};
const CFG=Object.assign({},PADDEF);try{Object.assign(CFG,JSON.parse(localStorage.getItem(PADKEY)||'{}'));}catch(e){}
function saveCfg(){try{localStorage.setItem(PADKEY,JSON.stringify(CFG));}catch(e){}}
function fit(){const W=innerWidth,H=innerHeight,rs=document.documentElement.style,land=W>=H;
 const nvw=land?Math.max(480,Math.min(600,Math.round(VH*W/H/2)*2)):480;
 if(cv.width!==nvw||cv.height!==VH){cv.width=nvw;cv.height=VH;VW=nvw;ctx.imageSmoothingEnabled=false;}
 const pad=document.getElementById('pad');pad.style.display=IS_TOUCH?'block':'none';
 const dp_=document.getElementById('dpad'),ab_=document.getElementById('ab'),mid_=document.getElementById('mid');
 let k,left,top,dp,bs,dl,dt,ar,at,mt;
 if(land||!IS_TOUCH){k=Math.min(H/VH,W/VW);if(!IS_TOUCH&&k>=1)k=Math.floor(k*4)/4;left=(W-VW*k)/2;top=(H-VH*k)/2;
  dp=H*0.34*CFG.dp/100;dl=W*0.02;dt=H-dp-H*0.03;bs=H*0.18*CFG.ab/100;ar=W*0.03;at=H-bs*1.6-H*0.1;mt=H-34;rs.setProperty('--op',CFG.op/100);}
 else{k=W/VW;left=0;top=Math.max(0,Math.min(40,(H-VH*k)*0.15));const by=top+VH*k,hb=H-by;
  dp=Math.min(W*0.42,hb*0.62,220)*CFG.dp/100;dl=W*0.05;dt=by+(hb-dp)*0.62;bs=Math.min(W*0.18,hb*0.24,90)*CFG.ab/100;ar=W*0.05;at=by+(hb-bs*1.6)*0.62;mt=by+hb*0.1;rs.setProperty('--op',1);}
 rs.setProperty('--dp',dp+'px');rs.setProperty('--bs',bs+'px');rs.setProperty('--abw',(bs*2.25)+'px');rs.setProperty('--abh',(bs*1.6)+'px');
 dp_.style.left=dl+'px';dp_.style.top=dt+'px';ab_.style.right=ar+'px';ab_.style.top=at+'px';mid_.style.top=mt+'px';
 cv.style.width=(VW*k)+'px';cv.style.height=(VH*k)+'px';cv.style.left=left+'px';cv.style.top=top+'px';}
addEventListener('resize',fit);

/* ---------- images ---------- */
const IMG={tiles:{},bg:{}};
function loadImg(src){return new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>{console.warn('missing image',src);res(null);};i.src=src;});}
async function loadAssets(){IMG.sprites=await loadImg('assets/sprites.png');
 const jobs=[];for(const[k,v]of Object.entries(ATLAS.tiles))jobs.push(loadImg(v).then(i=>{IMG.tiles[k]=i;}));
 for(const[k,v]of Object.entries(ATLAS.bg)){IMG.bg[k]={sky:v.sky,set:v.set};for(const l of['far','mid','near'])jobs.push(loadImg(v[l]).then(i=>{IMG.bg[k][l]=i;}));}
 await Promise.all(jobs);}
const TILE_IX={};ATLAS.tileNames.forEach((n,i)=>TILE_IX[n]=i);
// draw a sprite frame; (x,y) = top-left; flip mirrors it
const flipCache={};
function spr(name,x,y,flip=false,alpha=1){const f=ATLAS.sprites[name];if(!f)return;const[sx,sy,w,h]=f;x=Math.round(x);y=Math.round(y);
 if(alpha!==1)ctx.globalAlpha=alpha;
 if(flip){let c=flipCache[name];if(!c){c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.translate(w,0);g.scale(-1,1);g.drawImage(IMG.sprites,sx,sy,w,h,0,0,w,h);flipCache[name]=c;}ctx.drawImage(c,x,y);}
 else ctx.drawImage(IMG.sprites,sx,sy,w,h,x,y,w,h);
 if(alpha!==1)ctx.globalAlpha=1;}
const sprW=n=>ATLAS.sprites[n]?ATLAS.sprites[n][2]:0,sprH=n=>ATLAS.sprites[n]?ATLAS.sprites[n][3]:0;
// tinted copy of a sprite (used for the star flash)
const tintCache={};
function sprTint(name,x,y,flip,col,amt=0.55){const key=name+flip+col;let c=tintCache[key];const f=ATLAS.sprites[name];if(!f)return;
 if(!c){const[sx,sy,w,h]=f;c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(flip){g.translate(w,0);g.scale(-1,1);}g.drawImage(IMG.sprites,sx,sy,w,h,0,0,w,h);
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=amt;g.fillStyle=col;g.fillRect(0,0,w,h);tintCache[key]=c;}
 ctx.drawImage(c,Math.round(x),Math.round(y));}
function tile(set,name,x,y){const i=TILE_IX[name],img=IMG.tiles[set];if(i===undefined||!img)return;ctx.drawImage(img,i*16,0,16,16,Math.round(x),Math.round(y),16,16);}

/* ---------- text ---------- */
function glyph(ch,col){const k=ch+col;if(glyphC[k])return glyphC[k];const g=FONT[ch];if(!g)return null;const c=document.createElement('canvas');c.width=5;c.height=7;const x=c.getContext('2d');x.fillStyle=col;
 for(let r=0;r<7;r++)for(let i=0;i<5;i++)if(g[r]&(16>>i))x.fillRect(i,r,1,1);return glyphC[k]=c;}
function txt(s,X,Y,col='#fff',sc=1,sh=true){s=String(s);let x=Math.round(X);Y=Math.round(Y);for(let ch of s){if(ch!=='x')ch=ch.toUpperCase();
 if(ch!==' '){if(sh){const b=glyph(ch,'#14101c');if(b)ctx.drawImage(b,x+sc,Y+sc,5*sc,7*sc);}const g=glyph(ch,col);if(g)ctx.drawImage(g,x,Y,5*sc,7*sc);}x+=6*sc;}}
const txtW=(s,sc=1)=>String(s).length*6*sc-sc;
function txtC(s,Y,col,sc=1,sh=true,cx=VW/2){txt(s,cx-txtW(s,sc)/2,Y,col,sc,sh);}
function panel(x,y,w,h,a=0.82){ctx.fillStyle=`rgba(16,12,28,${a})`;ctx.fillRect(x,y,w,h);ctx.strokeStyle='#f2c230';ctx.lineWidth=1;ctx.strokeRect(x+0.5,y+0.5,w-1,h-1);ctx.strokeStyle='#5a4a20';ctx.strokeRect(x+2.5,y+2.5,w-5,h-5);}

/* ---------- input: keyboard, game controller, touch ---------- */
const keys={},pressed={};
const BIND={left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],down:['KeyS','ArrowDown'],up:['KeyW','ArrowUp'],
 jump:['KeyK','Space','KeyZ'],fire:['KeyJ','KeyX','ShiftLeft'],start:['Enter','Escape'],select:['KeyC','Tab','Backspace'],mute:['KeyM']};
const NOSCROLL=['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'];
addEventListener('keydown',e=>{if(!keys[e.code])pressed[e.code]=true;keys[e.code]=true;if(NOSCROLL.includes(e.code))e.preventDefault();initAudio();});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
let inp={},prevInp={},bot=null;const padHeld={};
function pollPads(){const out={};const gps=navigator.getGamepads?navigator.getGamepads():[];
 for(const g of gps){if(!g)continue;const b=i=>g.buttons[i]&&g.buttons[i].pressed;const ax=g.axes[0]||0,ay=g.axes[1]||0;
  if(b(14)||ax<-0.45)out.left=1;if(b(15)||ax>0.45)out.right=1;if(b(12)||ay<-0.5)out.up=1;if(b(13)||ay>0.5)out.down=1;
  if(b(0)||b(1))out.jump=1;if(b(2)||b(3)||b(6)||b(7))out.fire=1;if(b(9))out.start=1;if(b(8))out.select=1;}
 return out;}
function pollInput(){prevInp=inp;inp={};const gp=pollPads();
 for(const a in BIND){inp[a]=bot?!!bot[a]:(BIND[a].some(k=>keys[k]||pressed[k])||!!gp[a]||!!padHeld[a]);}
 for(const k in pressed)delete pressed[k];}
const H=a=>!!inp[a],P=a=>!!inp[a]&&!prevInp[a];

function setupTouch(){const el={dpad:document.getElementById('dpad'),a:document.getElementById('bA'),b:document.getElementById('bB'),sel:document.getElementById('bSel'),start:document.getElementById('bSta')};
 const MAP={a:'jump',b:'fire',sel:'select',start:'start'};let held=new Set(),wentFull=false;
 function evalTouches(list){const now=new Set();const dr=el.dpad.getBoundingClientRect(),cx=dr.left+dr.width/2,cy=dr.top+dr.height/2;
  for(const t of list){const x=t.clientX,y=t.clientY;const dx=x-cx,dy=y-cy,dist=Math.hypot(dx,dy);
   if(dist<dr.width*0.85){if(dist>dr.width*0.07){if(Math.abs(dx)>dist*0.4)now.add(dx>0?'right':'left');if(Math.abs(dy)>dist*0.4)now.add(dy>0?'down':'up');}continue;}
   let hit=false;for(const n of['a','b']){const r=el[n].getBoundingClientRect();if(Math.hypot(x-(r.left+r.width/2),y-(r.top+r.height/2))<r.width*0.78){now.add(n);hit=true;}}
   if(hit)continue;for(const n of['sel','start']){const r=el[n].getBoundingClientRect();if(x>r.left-16&&x<r.right+16&&y>r.top-16&&y<r.bottom+22)now.add(n);}}
  for(const n of now)if(!held.has(n)&&navigator.vibrate)try{navigator.vibrate(8);}catch(e){}
  for(const k in padHeld)delete padHeld[k];for(const n of now)padHeld[MAP[n]||n]=true;held=now;
  el.a.classList.toggle('on',now.has('a'));el.b.classList.toggle('on',now.has('b'));el.sel.classList.toggle('on',now.has('sel'));el.start.classList.toggle('on',now.has('start'));
  for(const a of el.dpad.querySelectorAll('.arm'))a.classList.toggle('lit',now.has('up')||now.has('down')||now.has('left')||now.has('right'));}
 function goFull(){if(wentFull)return;wentFull=true;const d=document.documentElement;try{const p=d.requestFullscreen&&d.requestFullscreen({navigationUI:'hide'});if(p&&p.then)p.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{});}catch(e){}}).catch(()=>{});}catch(e){}}
 const cfg=document.getElementById('cfg');const isUI=t=>!!(t&&t.closest&&t.closest('#cfg'));
 const onT=e=>{if(cfg.classList.contains('open')){evalTouches([]);return;}if(isUI(e.target))return;e.preventDefault();initAudio();evalTouches(Array.from(e.touches).filter(t=>!isUI(t.target)));if(e.type==='touchend')goFull();};
 for(const ev of['touchstart','touchmove','touchend','touchcancel'])document.addEventListener(ev,onT,{passive:false});
 const sl={dp:document.getElementById('sDp'),ab:document.getElementById('sAb'),op:document.getElementById('sOp')},vv={dp:document.getElementById('vDp'),ab:document.getElementById('vAb'),op:document.getElementById('vOp')};
 const show=()=>{for(const k in sl){sl[k].value=CFG[k];vv[k].textContent=CFG[k]+'%';}};
 for(const k in sl)sl[k].addEventListener('input',()=>{CFG[k]=+sl[k].value;vv[k].textContent=CFG[k]+'%';fit();saveCfg();});
 window.openCfg=()=>{show();cfg.classList.add('open');evalTouches([]);};
 document.getElementById('cDone').addEventListener('click',()=>{cfg.classList.remove('open');saveCfg();fit();});
 document.getElementById('cReset').addEventListener('click',()=>{Object.assign(CFG,PADDEF);show();fit();saveCfg();});}

/* ---------- saving ---------- */
const SAVEKEY='brambleDash2.save.v1';
function newSave(){return{world:1,node:0,cleared:{},stars:{},lanterns:{},hut:{},cps:{},flutes:{},warp:null,lives:5,coins:0,score:0,char:'pip',power:0,suit:null,seenIntro:false,muted:false};}
let SAVE=newSave();
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SAVEKEY)||'null');if(s&&s.world)SAVE=Object.assign(newSave(),s);return!!s;}catch(e){return false;}}
function writeSave(){try{localStorage.setItem(SAVEKEY,JSON.stringify(SAVE));}catch(e){}}
function hasSave(){try{return!!localStorage.getItem(SAVEKEY);}catch(e){return false;}}
