// Writes a zoomed contact sheet of chosen frames so the art can be reviewed.
// usage: node tools/art/preview.mjs <out.png> <filter-regex> [scale] [cols]
import {Pix,hex} from './lib.mjs';
import {writePNG} from './png.mjs';
import {collectFrames} from './build.mjs';
const [out,filt='.*',sc='4',cols='12']=process.argv.slice(2);
const re=new RegExp(filt),S=+sc,C=+cols;
const fr=(await collectFrames()).filter(f=>re.test(f.name));
const cw=Math.max(...fr.map(f=>f.pix.w))*S+4,ch=Math.max(...fr.map(f=>f.pix.h))*S+4;
const rows=Math.ceil(fr.length/C),sheet=new Pix(cw*Math.min(C,fr.length),ch*rows);
sheet.rect(0,0,sheet.w,sheet.h,hex('#8ec8f0'));
fr.forEach((f,i)=>{const ox=(i%C)*cw+2,oy=Math.floor(i/C)*ch+2;for(let y=0;y<f.pix.h;y++)for(let x=0;x<f.pix.w;x++){const v=f.pix.c[y*f.pix.w+x];if(v>=0)sheet.rect(ox+x*S,oy+(ch-4-f.pix.h*S)+y*S,S,S,v);}});
writePNG(out,sheet);console.log(fr.length+' frames');
