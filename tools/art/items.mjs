// Power-ups, coins, keys, lanterns, checkpoints, projectiles and particles.
import {Pix,ramp,hex,ell,capsule,poly,px,box,line,lighter} from './lib.mjs';
const D='#1a1424',Wh='#ffffff';

function berry(){const p=new Pix(16,16),O=ramp('#f08a20'),G=ramp('#3aa04a');ell(p,8,9.5,6,5.8,O);capsule(p,8,4,9.5,1.5,0.8,G);ell(p,10.5,2.5,2.2,1.2,G);
 px(p,6,8,D);px(p,6,9,D);px(p,10,8,D);px(p,10,9,D);px(p,7,12,O[0]);px(p,8,12,O[0]);px(p,9,12,O[0]);return p.outline();}
function bloom(f){const p=new Pix(16,16),R=ramp(f?'#f8a020':'#e83010'),Y=ramp(f?'#fff4a0':'#f8a020'),G=ramp('#3aa04a');
 capsule(p,8,15,8,8,1,G);ell(p,4.5,12,3,1.4,G);ell(p,11.5,11,3,1.4,G);
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2;ell(p,8+Math.cos(a)*3.6,5+Math.sin(a)*3.2,2.4,2.2,R);}ell(p,8,5,2.4,2.2,Y);px(p,7,4,D);px(p,9,4,D);return p.outline();}
function star(f){const p=new Pix(16,16),Y=ramp(f?'#fff070':'#f8c830');const pts=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?3.2:7.4;pts.push([8+Math.cos(a)*r,8.5+Math.sin(a)*r]);}
 poly(p,pts,Y[2]);poly(p,pts.map(([x,y])=>[8+(x-8)*0.6-0.6,8.5+(y-8.5)*0.6-0.6]),Y[3]);px(p,6,7,D);px(p,6,8,D);px(p,9,7,D);px(p,9,8,D);return p.outline();}
function coin(f){const p=new Pix(16,16),Y=ramp('#f8c830');const w=[5.5,3.8,1.4,3.8][f];ell(p,8,8,w,6.5,Y);if(w>2){ell(p,8,8,w*0.55,4.2,Y,{bias:-0.6});capsule(p,8,5.5,8,10.5,0.5,Y[3]);}return p.outline();}
function oneup(){const p=new Pix(16,16),A=ramp('#f2b830'),C=ramp('#8a5a2a');ell(p,8,10,5.5,5.5,A);ell(p,8,5,6.5,3,C,{clip:(x,y)=>y<6.5});capsule(p,8,2.5,9,0.5,0.7,C);
 px(p,6,9,D);px(p,6,10,D);px(p,10,9,D);px(p,10,10,D);px(p,8,13,A[0]);return p.outline();}
function key(){const p=new Pix(16,16),Y=ramp('#f2c230');ell(p,5,6,3.6,3.6,Y);ell(p,5,6,1.4,1.4,Y,{bias:-0.9});box(p,7,5,7,2.5,Y,{bev:1});box(p,11,7,1.5,3,Y,{bev:0.5});box(p,13,7,1.5,2,Y,{bev:0.5});return p.outline();}
function lantern(f){const p=new Pix(16,24),F=ramp('#3a3044'),G=ramp(f?'#fff0a0':'#ffd060');capsule(p,8,1,8,4,0.8,F);box(p,3,4,10,2,F,{bev:1});ell(p,8,12,4.6,6.5,G);
 for(const x of[4,8,12])line(p,x,6,x,18,F[1]);box(p,3,18,10,2,F,{bev:1});px(p,7,10,Wh);return p.outline();}
function cpFlag(on){const p=new Pix(16,48),Pl=ramp('#c8b890'),Fl=ramp(on?'#4cc34a':'#9a9aa8');box(p,7,2,2,46,Pl,{bev:1});ell(p,8,2,2,2,ramp('#f2c230'));
 if(on)poly(p,[[9,4],[16,8],[9,13]],Fl);else poly(p,[[9,30],[14,34],[9,38]],Fl);return p.outline();}
function fireball(f){const p=new Pix(8,8),O=ramp('#f07010'),Y=ramp('#fff4a0');ell(p,4,4,3.5,3.5,O);ell(p,4+(f?0.5:-0.5),4,2,2,Y);return p;}
function thorn(){const p=new Pix(8,8),T=ramp('#8a6a3a');poly(p,[[1,4],[7,1.5],[5.5,4],[7,6.5]],T);return p.outline();}
function debris(){const p=new Pix(8,8),B=ramp('#c0603a');box(p,1,1,6,6,B,{bev:2});return p.outline();}

function flute(){const p=new Pix(16,16),W=ramp('#c88a4a'),B=ramp('#3aa0b0');capsule(p,3,13,13,3,1.9,W);capsule(p,4.6,11.4,5.4,10.6,2.1,B);capsule(p,11.6,4.4,12.4,3.6,2.1,B);
 px(p,7,9,D);px(p,9,7,D);px(p,10,6,D);return p.outline();}

export function build(){const out=[],add=(n,pix)=>out.push({name:n,pix});
 add('berry',berry());add('bloom_0',bloom(0));add('bloom_1',bloom(1));add('star_0',star(0));add('star_1',star(1));
 for(let f=0;f<4;f++)add('coin_'+f,coin(f));add('oneup',oneup());add('key',key());add('lantern_0',lantern(0));add('lantern_1',lantern(1));
 add('cp_off',cpFlag(false));add('cp_on',cpFlag(true));add('fire_0',fireball(0));add('fire_1',fireball(1));add('thorn',thorn());add('debris',debris());add('flute',flute());
 return out;}
