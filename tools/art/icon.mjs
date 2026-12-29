// Makes the app icons: www/assets/icon-*.png and (if the Android project exists) its launcher icons.
// Run with:  node tools/art/icon.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Pix,hex,mix,ell} from './lib.mjs';
import {writePNG} from './png.mjs';
import {buildCharacters} from './characters.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.join(here,'..','..');
const frames=Object.fromEntries(buildCharacters().map(f=>[f.name,f.pix]));
const items=Object.fromEntries((await import('./items.mjs')).build().map(f=>[f.name,f.pix]));

// 64x64 pixel-art scene, scaled up with hard edges
function scene({bg=true}={}){const p=new Pix(64,64);
 if(bg){const top=hex('#3a7bd5'),bot=hex('#9fd8ff');for(let y=0;y<64;y++)for(let x=0;x<64;x++)p.set(x,y,mix(top,bot,y/63));
  // sun glow behind the lantern
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){const d=Math.hypot(x-44,y-16);if(d<15)p.set(x,y,mix(p.get(x,y),hex('#fff2b0'),Math.max(0,1-d/15)*0.85));}
  // hills and grass
  for(let x=0;x<64;x++){const h=Math.round(46+Math.sin(x*0.15)*3);for(let y=h;y<64;y++)p.set(x,y,y<h+2?hex('#7ad04e'):hex('#4fa63c'));}
  for(let x=0;x<64;x++)for(let y=54;y<64;y++)p.set(x,y,y===54?hex('#8ae05a'):((x+y)%5===0?hex('#a0683a'):hex('#8a5a32')));}
 const lan=items['lantern_1'];if(lan)p.blit(lan,44-Math.floor(lan.w/2),6);
 const hero=frames['pip_big_victory']||frames['pip_big_jump'];
 // the hero, trimmed to its visible pixels
 let x0=99,y0=99,x1=0,y1=0;for(let y=0;y<hero.h;y++)for(let x=0;x<hero.w;x++)if(hero.get(x,y)>=0){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
 const t=new Pix(x1-x0+1,y1-y0+1);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)t.set(x-x0,y-y0,hero.get(x,y));
 p.blit(t,20-Math.floor(t.w/2),56-t.h);return p;}
function scale(src,size,pad=0){const out=new Pix(size,size);const inner=size-pad*2;
 for(let y=0;y<inner;y++)for(let x=0;x<inner;x++){const v=src.get(Math.floor(x*src.w/inner),Math.floor(y*src.h/inner));if(v>=0)out.set(x+pad,y+pad,v);}return out;}
function rounded(p,r){for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){const cx=x<r?r:x>=p.w-r?p.w-r-1:x,cy=y<r?r:y>=p.h-r?p.h-r-1:y;if(Math.hypot(x-cx,y-cy)>r)p.c[y*p.w+x]=-1;}return p;}
function circle(p){const r=p.w/2;for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++)if(Math.hypot(x+0.5-r,y+0.5-r)>r)p.c[y*p.w+x]=-1;return p;}

const full=scene();
const assets=path.join(root,'www','assets');
writePNG(path.join(assets,'icon-192.png'),scale(full,192));
writePNG(path.join(assets,'icon-512.png'),scale(full,512));
console.log('web icons written');

const res=path.join(root,'android','app','src','main','res');
if(fs.existsSync(res)){
 const dens={mdpi:1,hdpi:1.5,xhdpi:2,xxhdpi:3,xxxhdpi:4};
 for(const[d,k]of Object.entries(dens)){const dir=path.join(res,'mipmap-'+d);fs.mkdirSync(dir,{recursive:true});
  writePNG(path.join(dir,'ic_launcher.png'),rounded(scale(full,48*k),Math.round(8*k)));
  writePNG(path.join(dir,'ic_launcher_round.png'),circle(scale(full,48*k)));
  // adaptive icon: the whole scene as foreground, inset to the 72dp safe zone of the 108dp canvas
  writePNG(path.join(dir,'ic_launcher_foreground.png'),scale(full,108*k,Math.round(18*k)));}
 const bgXml=path.join(res,'values','ic_launcher_background.xml');
 fs.writeFileSync(bgXml,'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#4fa63c</color>\n</resources>\n');
 console.log('android launcher icons written');}
