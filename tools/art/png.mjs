// Minimal PNG writer and sprite-atlas packer (no outside packages).
import zlib from 'node:zlib';
import fs from 'node:fs';
import {Pix} from './lib.mjs';

const CRC=new Uint32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c>>>0;});
const crc=b=>{let c=0xFFFFFFFF;for(const v of b)c=CRC[(c^v)&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0;};
function chunk(type,data){const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const td=Buffer.concat([Buffer.from(type),data]);const c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([len,td,c]);}
export function writePNG(file,pix){
 const raw=Buffer.alloc((pix.w*4+1)*pix.h);
 for(let y=0;y<pix.h;y++){raw[y*(pix.w*4+1)]=0;for(let x=0;x<pix.w;x++){const v=pix.c[y*pix.w+x],o=y*(pix.w*4+1)+1+x*4;
  if(v>=0){raw[o]=(v>>16)&255;raw[o+1]=(v>>8)&255;raw[o+2]=v&255;raw[o+3]=255;}}}
 const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(pix.w,0);ihdr.writeUInt32BE(pix.h,4);ihdr[8]=8;ihdr[9]=6;
 fs.writeFileSync(file,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]));}

// shelf packer: frames = [{name, pix}] -> {sheet, map:{name:[x,y,w,h]}}
export function pack(frames,width=1024){
 const sorted=[...frames].sort((a,b)=>b.pix.h-a.pix.h);let x=0,y=0,row=0;const map={};
 for(const f of sorted){if(x+f.pix.w>width){x=0;y+=row+1;row=0;}map[f.name]=[x,y,f.pix.w,f.pix.h];x+=f.pix.w+1;row=Math.max(row,f.pix.h);}
 let h=y+row;h=Math.pow(2,Math.ceil(Math.log2(Math.max(h,1))));const sheet=new Pix(width,h);
 for(const f of frames){const[fx,fy]=map[f.name];sheet.blit(f.pix,fx,fy);}return{sheet,map};}
