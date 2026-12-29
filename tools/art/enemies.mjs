// Enemies and the Meadow boss. Facing LEFT (the way enemies usually walk); the game flips them when needed.
import {Pix,ramp,hex,ell,capsule,poly,px,box,line,limb,lighter,darker} from './lib.mjs';

const D='#1a1424',Wh='#ffffff';
const eyes=(p,x,y,{big=false,look=-1,angry=false}={})=>{const w=big?3:2,h=big?4:3;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(p,x+i,y+j,Wh);px(p,x+(look<0?0:w-1),y+1,D);px(p,x+(look<0?0:w-1),y+2,D);if(big)px(p,x+(look<0?1:w-2),y+2,D);
 if(angry){px(p,x-1,y-1,D);px(p,x,y-1,D);px(p,x+w-1,y,D);}};
const flipH=src=>{const q=new Pix(src.w,src.h);q.blit(src,0,0,true);return q;};

function mudling(f){const p=new Pix(24,24),M=ramp('#a8642e'),G=ramp('#4cc34a');
 const sq=f===2;const cy=sq?20:13,ry=sq?3.6:8,rx=sq?11:9;
 ell(p,12,cy,rx,ry,M);
 if(!sq){for(const[x,l]of(f?[[6,3],[11,2],[16,3]]:[[7,2],[12,3],[17,2]]))capsule(p,x,20,x,20+l,1.3,M,{bias:-0.3});}
 capsule(p,12,cy-ry+0.5,12.5,cy-ry-3,0.9,G);ell(p,14,cy-ry-3,2,1.2,G);
 if(sq){px(p,8,19,D);px(p,9,19,D);px(p,14,19,D);px(p,15,19,D);}
 else{eyes(p,7,9,{big:true});eyes(p,13,9,{big:true});px(p,10,16,M[0]);px(p,11,16,M[0]);px(p,12,16,M[0]);}
 return p.outline();}
function shellback(f,col){const p=new Pix(24,24),S=ramp(col),C=ramp('#f2e2a6'),K=ramp('#e8c040');
 // legs
 const a=f?[[8,-15],[16,15]]:[[8,15],[16,-15]];for(const[x,ang]of a){const e=limb(x,17,ang,4);capsule(p,x,17,e[0],e[1],1.8,K,{bias:-0.2});ell(p,e[0]-0.8,e[1]+0.6,2.3,1.4,K);}
 // head + neck (left)
 capsule(p,6,15,3.5,10,2.3,K);ell(p,4,9,3.8,3.4,K);eyes(p,2,7);
 // shell dome
 ell(p,13,13,8.5,7,S,{clip:(x,y)=>y<17});box(p,4,15,18,3,C,{bev:1});
 for(const[x,y]of[[10,9],[15,8],[13,13],[18,12],[8,13]])px(p,x,y,S[1]);px(p,11,8,S[3]);px(p,9,10,S[3]);
 return p.outline();}
function shell(f,col){const p=new Pix(24,24),S=ramp(col),C=ramp('#f2e2a6');
 ell(p,12,15,8.5,6.5,S,{clip:(x,y)=>y<18});box(p,3,17,18,3,C,{bev:1});
 const off=f?3:-3;for(const[x,y]of[[12+off,12],[12-off,15],[12,10]])px(p,x,y,S[1]);px(p,9+off,11,S[3]);return p.outline();}
function thistle(f){const p=new Pix(24,24),B=ramp('#8a40c8'),P=ramp('#f4ecff'),O=ramp('#3a1a50');
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2+(f?0.3:0);const x=12+Math.cos(a)*9,y=12+Math.sin(a)*8;capsule(p,12+Math.cos(a)*6,12+Math.sin(a)*5.5,x,y,1.3,P,{r2:0.4});}
 ell(p,12,12,7.5,7,B);for(const[x,s]of(f?[[8,-1],[15,1]]:[[9,1],[14,-1]])){ell(p,x+s,20.5,2.6,1.6,O);}
 eyes(p,7,9,{angry:true});eyes(p,13,9,{angry:true});px(p,10,15,D);px(p,11,16,D);px(p,12,16,D);px(p,13,15,D);return p.outline();}
function buzzer(f){const p=new Pix(24,24),Y=ramp('#f8c828'),Dk=ramp('#3a2414'),W=ramp('#dff4ff');
 const wy=f?4:7;ell(p,13,wy,4,3,W,{bias:0.2});ell(p,17,wy+1,3.5,2.6,W,{bias:0.1});
 ell(p,13,13,8,6,Y);for(const x of[12,16])for(let y=8;y<20;y++)if(((x-13)/8)**2+((y-13)/6)**2<1){px(p,x,y,Dk[1]);px(p,x+1,y,Dk[2]);}
 poly(p,[[20,12],[24,13],[20,15]],Dk);ell(p,5.5,12,4,4,Dk);eyes(p,3,10);capsule(p,4,8,2,4,0.6,Dk);capsule(p,6,8,6,4,0.6,Dk);
 for(const x of[9,13])capsule(p,x,18,x-1,21,0.8,Dk);return p.outline();}
// snapdragon: a purple flower bud with leafy petals that snaps open (an original design)
function snapdragon(f){const p=new Pix(24,32),R=ramp('#9a48d8'),Y=ramp('#f2c230'),G=ramp('#3aa04a'),L=ramp('#6ad05a');
 capsule(p,12,31,12,16,2.2,G);ell(p,6,24,5,2.4,L);ell(p,18,22,5,2.4,L);
 for(const a of[-0.9,0.9]){ell(p,12+a*8,13,3.2,4,L,{bias:-0.1});}
 const o=f?5:1.5;ell(p,12,9-o*0.4,7.5,6,R,{clip:(x,y)=>y<9-o*0.2});ell(p,12,10+o*0.5,7.5,5.5,R,{clip:(x,y)=>y>10+o*0.2});
 for(let x=7;x<18;x+=3){px(p,x,Math.round(4-o*0.4),R[3]);px(p,x+1,Math.round(14+o*0.5),R[1]);}
 if(f){box(p,5,8,14,3,ramp('#3a0a3a'),{bev:1});for(let x=6;x<19;x+=4){px(p,x,8,Y[3]);px(p,x+2,10,Y[3]);}}
 else capsule(p,6,10,18,10,0.6,Y);
 return p.outline();}
function bat(f){const p=new Pix(24,16),B=ramp('#5a3a7a'),M=ramp('#7a5a9a');
 const wy=f?-3:3;poly(p,[[11,7],[1,4+wy],[4,9],[8,8]],M);poly(p,[[13,7],[23,4+wy],[20,9],[16,8]],M);
 ell(p,12,8,4,4,B);poly(p,[[9,5],[10,1],[11,5]],B);poly(p,[[13,5],[14,1],[15,5]],B);px(p,10,7,'#ff4060');px(p,13,7,'#ff4060');px(p,11,10,Wh);px(p,13,10,Wh);return p.outline();}
function spider(f){const p=new Pix(16,16),B=ramp('#3a3044');
 for(const s of[-1,1])for(let i=0;i<3;i++){const y=7+i*2;capsule(p,8,y,8+s*5,y-2+(f?i:2-i),0.6,B);capsule(p,8+s*5,y-2+(f?i:2-i),8+s*7,y+2,0.6,B);}
 ell(p,8,8,4,4,B);px(p,6,7,'#ff4060');px(p,9,7,'#ff4060');px(p,7,10,Wh);px(p,9,10,Wh);return p.outline();}
function thornball(){const p=new Pix(12,12),T=ramp('#7a5a2a'),S=ramp('#e8e0c0');
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2;capsule(p,6,6,6+Math.cos(a)*5.5,6+Math.sin(a)*5.5,1,S,{r2:0.3});}ell(p,6,6,3.5,3.5,T);return p.outline();}

// Meadow boss: Thornback, a huge bramble boar.  64x48
function thornback(pose){const p=new Pix(64,48),B=ramp('#6a4a3a'),T=ramp('#5aa04a'),H=ramp('#f2e2c0'),Ns=ramp('#d88a7a');
 const bob=pose==='run1'?1:0,hurt=pose==='hurt';
 // legs
 const L=pose==='run0'?[[20,-20],[44,25]]:pose==='run1'?[[20,25],[44,-20]]:pose==='leap'?[[18,-50],[46,50]]:[[20,0],[44,0]];
 for(const[x,a]of L){const e=limb(x,34,a,8);capsule(p,x,32,e[0],e[1],3.6,B,{bias:-0.25});ell(p,e[0],e[1]+1,4,2.5,ramp('#3a2a22'));}
 // body
 ell(p,33,26+bob,22,13,B);
 // bramble back: thorny vines
 for(let i=0;i<9;i++){const x=16+i*4.2,y=15+bob-Math.sin(i/8*Math.PI)*4;ell(p,x,y,3.4,3,T);capsule(p,x,y-2,x+1.5,y-6.5,0.9,H,{r2:0.3});}
 // head (left)
 ell(p,13,28+bob,10,9,B,{bias:0.05});ell(p,6,32+bob,5,4,Ns);px(p,4,31+bob,'#5a2a2a');px(p,7,31+bob,'#5a2a2a');
 // tusks
 capsule(p,8,36+bob,3,30+bob,1.4,H,{r2:0.8});capsule(p,14,37+bob,10,31+bob,1.3,H,{r2:0.7});
 // ear and eye
 poly(p,[[16,18+bob],[20,12+bob],[22,20+bob]],B);
 if(hurt){px(p,9,24+bob,D);px(p,11,26+bob,D);px(p,11,24+bob,D);px(p,9,26+bob,D);px(p,10,25+bob,D);}
 else{for(let j=0;j<3;j++)for(let i=0;i<4;i++)px(p,8+i,23+bob+j,i===0||j===0?Wh:'#ffd040');px(p,8,25+bob,D);px(p,9,25+bob,D);capsule(p,7,21+bob,12,22.5+bob,0.6,ramp('#2a1a14'));}
 return p.outline();}

// ---------- themed enemies ----------
const mir=(p,f)=>f?flipH(p):p;
function puffbird(f){const p=new Pix(24,24),B=ramp('#f0907a'),W=ramp('#fff0e0'),Y=ramp('#f2b830');ell(p,12,13,8,7.5,B);ell(p,10,16,5,4,W);poly(p,[[4,12],[0,14],[4,16]],Y);
 capsule(p,15,12,19,f?6:18,2.6,B,{bias:-0.25,r2:1.2});capsule(p,19,13,23,10,1.4,B,{r2:0.6});eyes(p,6,9,{big:true});capsule(p,11,6,13,2,1,B,{r2:0.5});for(const x of[10,14])capsule(p,x,20,x-1,22,0.6,Y);return p.outline();}
function stormcloud(f){const p=new Pix(32,24),C=ramp(f?'#8a90b8':'#6a7098');for(const[x,y,r]of[[8,13,6],[16,9,8],[24,13,6],[16,14,7]])ell(p,x,y,r,r*0.8,C);eyes(p,10,9,{angry:true});eyes(p,18,9,{angry:true});line(p,12,16,19,16,D);
 const Y='#ffe040';if(f)for(const x of[9,21]){line(p,x,19,x-2,21,Y);line(p,x-2,21,x+1,21,Y);line(p,x+1,21,x-1,23,Y);}return p.outline();}
function fish(f){const p=new Pix(24,24),O=ramp('#f08030'),Y=ramp('#ffd860');poly(p,[[16,12],[23,f?6:8],[21,12],[23,f?18:16]],Y);ell(p,11,12,8.5,5.8,O);for(const x of[9,14])for(let y=7;y<18;y++)if(((x-11)/8.5)**2+((y-12)/5.8)**2<0.9){px(p,x,y,Wh);px(p,x+1,y,Wh);}poly(p,[[9,7],[14,2],[16,8]],Y);ell(p,12,16,2.4,1.4,Y);eyes(p,4,9);line(p,3,14,5,14,O[0]);return p.outline();}
function jelly(f){const p=new Pix(24,24),J=ramp('#d880f0'),L=ramp('#f4c8ff');ell(p,12,9,9,f?6:7.5,J,{clip:(x,y)=>y<12});box(p,3,11,18,2,L,{bev:1});for(let i=0;i<4;i++){const x=5+i*4.5;for(let j=0;j<(f?7:9);j++)px(p,x+Math.sin(j/1.6+i+f)*1.4,13+j,j%2?J[2]:L[2]);}px(p,9,8,D);px(p,9,9,D);px(p,14,8,D);px(p,14,9,D);px(p,8,5,Wh);return p.outline();}
function urchin(){const p=new Pix(24,24),S=ramp('#5a2a7a'),T=ramp('#b080e0');for(let i=0;i<14;i++){const a=i/14*Math.PI*2;capsule(p,12,12,12+Math.cos(a)*10.5,12+Math.sin(a)*10.5,1.1,T,{r2:0.3});}ell(p,12,12,6.5,6.5,S);eyes(p,8,10,{angry:true});eyes(p,13,10,{angry:true});return p.outline();}
function crab(f){const p=new Pix(24,24),R=ramp('#e8483a');for(const s of[-1,1])for(let i=0;i<3;i++)capsule(p,12+s*5,17,12+s*(8+i*1.4),21-((i+f)%2),0.8,R,{bias:-0.2});ell(p,12,15,8,5,R);for(const s of[-1,1]){capsule(p,12+s*7,13,12+s*9,9,1.2,R);ell(p,12+s*9,7-(f&&s>0?1:0),2.8,2.6,R);px(p,12+s*9,5,D);capsule(p,12+s*3,11,12+s*3,7,0.7,R);px(p,12+s*3,6,Wh);px(p,12+s*3-1,6,Wh);px(p,12+s*3-1,7,D);px(p,12+s*3,7,Wh);}line(p,10,17,14,17,R[0]);return p.outline();}
function scorpion(f){const p=new Pix(24,24),S=ramp('#c8683a'),K=ramp('#5a2a1a');for(let i=0;i<3;i++)capsule(p,9+i*3,17,8+i*3.4,21-((i+f)%2),0.8,K);ell(p,12,16,7,3.6,S);capsule(p,17,15,21,11,1.8,S);capsule(p,21,11,19,5,1.6,S);capsule(p,19,5,14,4,1.3,S);capsule(p,14,4,11,6,1.3,ramp('#fff0c0'),{r2:0.3});capsule(p,6,15,3,12,1.1,S);ell(p,2.5,10.5,2.4,2.2,S);px(p,1,9,D);eyes(p,6,13,{angry:true});return p.outline();}
function tumble(f){const p=new Pix(24,24),T=ramp('#b8883a'),d=f*0.4;for(let i=0;i<7;i++){const a=i*0.9+d;for(let t=0;t<40;t++){const u=t/40*Math.PI*2,x=12+Math.cos(u)*9*Math.cos(a)-Math.sin(u)*5*Math.sin(a),y=12+Math.cos(u)*9*Math.sin(a)+Math.sin(u)*5*Math.cos(a);px(p,x,y,T[(i+t)%3+1]);}}ell(p,12,12,4.5,4.5,[T[0],T[0],T[1],T[1]]);px(p,10,11,'#ffe060');px(p,14,11,'#ffe060');px(p,10,12,'#ffe060');px(p,14,12,'#ffe060');return p.outline();}
function vulture(f){const p=new Pix(32,24),B=ramp('#4a3a48'),N=ramp('#e8a090'),Y=ramp('#f2c230'),W=ramp('#f0e8e0');poly(p,f?[[14,11],[8,1],[24,3],[21,12]]:[[14,11],[9,21],[25,20],[21,11]],B,{n:[-0.3,-0.3,0.8]});ell(p,17,12,7,4.6,B);poly(p,[[23,11],[30,9],[30,14]],B);ell(p,10,11,2.6,2.4,W);capsule(p,9,10,6,7,1.4,N);ell(p,5,7,2.8,2.6,N);poly(p,[[3,7],[0,9],[4,10]],Y);px(p,4,6,D);return p.outline();}
function worm(f){const p=new Pix(24,32),W=ramp('#e0a070'),M=ramp('#7a2a3a');capsule(p,12,31,12,10,6,W);for(let y=14;y<32;y+=5)for(let x=7;x<18;x++)px(p,x,y+Math.round(Math.abs(x-12)*0.2),W[1]);ell(p,12,8,7,f?7:5.5,W);ell(p,12,7,f?5:4,f?5:2.4,M);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;px(p,12+Math.cos(a)*(f?4:3.4),7+Math.sin(a)*(f?4:1.9),Wh);}return p.outline();}
function flamelet(f){const p=new Pix(24,24),R=ramp('#f0501a'),Y=ramp('#ffc030');ell(p,12,15,7.5,7,R);for(const[x,h]of f?[[7,6],[12,1],[17,5]]:[[8,4],[13,2],[17,7]])poly(p,[[x-3.5,13],[x,h],[x+3.5,13]],R);ell(p,12,17,5,4.6,Y);eyes(p,8,13);eyes(p,13,13);line(p,10,19,13,19,D);return p.outline();}
function cinder(f){const p=new Pix(24,24),K=ramp('#5a4448'),G='#ff8a2a';for(const[x,s]of f?[[8,-1],[15,1]]:[[9,1],[14,-1]])ell(p,x+s,20.5,2.8,1.8,K);poly(p,[[4,18],[3,11],[8,5],[15,4],[20,9],[21,16],[17,20],[7,20]],K,{n:[-0.2,-0.2,0.8]});ell(p,9,8,3,2.4,K,{bias:0.3});line(p,14,6,16,11,G);line(p,16,11,14,14,G);line(p,6,15,9,18,G);eyes(p,6,10,{angry:true});eyes(p,12,10,{angry:true});return p.outline();}
function shade(f){const p=new Pix(24,24),S=ramp('#4a3078');ell(p,12,10,8,8,S);for(let i=0;i<4;i++)capsule(p,6+i*4,13,6+i*4+(f?1:-1),20+(i+f)%2*2,2.2,S,{r2:0.8});for(const x of[7,13]){for(let j=0;j<3;j++)for(let i=0;i<3;i++)px(p,x+i,8+j,j===0&&i===2?S[2]:'#ffe060');px(p,x,9,D);}return p.outline();}
function beetle(f){const p=new Pix(40,24),B=ramp('#7a3ac8'),K=ramp('#3a2050'),Y=ramp('#f2c230');for(let i=0;i<3;i++){const x=11+i*8,o=(i+f)%2?2:-2;capsule(p,x,16,x+o,22,1.5,K);ell(p,x+o+0.6,22.2,2.2,1.2,K);}
 ell(p,20,13,14.5,8,B,{clip:(x,y)=>y<18});capsule(p,8,17.5,32,17.5,1.2,K);line(p,20,6,18,17,B[0]);for(const[x,y]of[[12,11],[27,9],[25,14]])ell(p,x,y,1.8,1.4,Y);ell(p,33,14,5,4.5,K);capsule(p,35,11,38,5,1.6,Y,{r2:0.7});eyes(p,34,12,{look:1});return p.outline();}

// ---------- bosses ----------
// Galewing, the storm owl. 64x48
function owl(pose){const p=new Pix(64,48),B=ramp('#6a7ac0'),W=ramp('#e8ecff'),Y=ramp('#f2c230'),K=ramp('#3a4070'),hurt=pose==='hurt',up=pose==='fly0';
 for(const s of[-1,1])for(let i=0;i<4;i++){const y=up?6+i*6:hurt?36+i*2:34-i*3;capsule(p,32+s*9,22,32+s*(29-i*3),y,4.2,i%2?K:B,{r2:1.6,bias:-0.08*i});}
 ell(p,32,28,13,15,B);ell(p,32,32,8.5,10,W);for(let j=0;j<4;j++)for(let i=-2;i<=2;i++)px(p,32+i*3+(j%2),26+j*4,B[1]);
 for(const s of[-1,1]){poly(p,[[32+s*5,8],[32+s*13,1],[32+s*12,13]],B);ell(p,32+s*6,16,6,6,W);ell(p,32+s*6,16,4,4,Y);if(hurt){line(p,32+s*6-2,14,32+s*6+2,18,D);line(p,32+s*6+2,14,32+s*6-2,18,D);}else{ell(p,32+s*5,16.5,1.9,2.2,D);capsule(p,32+s*2,10,32+s*11,8,1,K);}capsule(p,32+s*5,42,32+s*5,45,1.8,Y);}
 poly(p,[[29,19],[35,19],[32,25]],Y);return p.outline();}
// Spinebelly, the pufferfish king. 64x56
function puffer(pose){const p=new Pix(64,56),O=ramp('#f0b030'),W=ramp('#fff4d8'),S=ramp('#c85a2a'),big=pose==='big0'||pose==='big1',rx=big?25:17,ry=big?22:12,cy=big?30:40;
 if(big)for(let i=0;i<18;i++){const a=i/18*Math.PI*2;capsule(p,32+Math.cos(a)*(rx-2),cy+Math.sin(a)*(ry-2),32+Math.cos(a)*(rx+5),cy+Math.sin(a)*(ry+4),2,S,{r2:0.4});}
 poly(p,[[32+rx-3,cy],[32+rx+6,cy-8],[32+rx+4,cy],[32+rx+6,cy+8]],S);ell(p,32,cy,rx,ry,O);ell(p,30,cy+ry*0.5,rx*0.75,ry*0.45,W);for(const[a,b]of[[8,-10],[14,-3],[3,-14]])ell(p,32+a*rx/25,cy+b*ry/22,2.2,1.8,S);
 capsule(p,36,cy+1,43,cy+(pose==='big1'?6:-3),2.6,S,{r2:1.2});const ex=big?14:18;
 for(const x of[ex,ex+11]){ell(p,x+2,cy-ry*0.3,3.6,3.8,Wh);if(pose==='hurt'){line(p,x,cy-ry*0.3-2,x+4,cy-ry*0.3+2,D);line(p,x+4,cy-ry*0.3-2,x,cy-ry*0.3+2,D);}else ell(p,x+1,cy-ry*0.3,1.5,1.9,D);}
 ell(p,ex+6,cy+ry*0.25,3.4,2.2,S);ell(p,ex+6,cy+ry*0.25,1.8,1,D);
 for(const[x,h]of[[24,5],[29,7],[34,5]])poly(p,[[x-2.5,cy-ry+3],[x,cy-ry-h],[x+2.5,cy-ry+3]],ramp('#f8e060'));return p.outline();}
// Scorchtail, the great scorpion. 72x56
function scorp(pose){const p=new Pix(72,56),S=ramp('#b04a28'),K=ramp('#5a2018'),Y=ramp('#ffd860'),st=pose==='stuck',hurt=pose==='hurt',f=pose==='walk1';
 for(let i=0;i<4;i++)capsule(p,28+i*7,42,24+i*8.5+((i+f)%2?2:-2),53,1.8,K,{r2:1.1});
 const tail=st?[[56,38],[62,24],[50,10],[30,8],[14,24],[8,44]]:hurt?[[56,40],[66,40],[68,30],[62,24],[56,28]]:pose==='wind'?[[56,38],[66,28],[68,14],[62,4],[52,5]]:[[56,38],[66,26],[62,12],[48,6],[36,12]];
 for(let i=0;i+1<tail.length;i++)capsule(p,...tail[i],...tail[i+1],4.6-i*0.5,S,{r2:4.2-i*0.5});const e=tail[tail.length-1];ell(p,e[0],e[1],3.6,3.6,Y);capsule(p,e[0],e[1],e[0]-(st?0:4),e[1]+7,1.8,Y,{r2:0.3});
 ell(p,40,40,19,8.5,S);for(let i=0;i<4;i++)line(p,32+i*6,33,30+i*6,46,S[1]);ell(p,22,40,9,7.5,S);
 for(const s of[0,1]){capsule(p,20,43-s*3,10,46-s*12,2.2,S);ell(p,8,44-s*12,5.4,4.4,S);poly(p,[[1,40-s*12],[8,43-s*12],[1,45-s*12]],K);}
 if(hurt||st){line(p,15,36,19,40,D);line(p,19,36,15,40,D);line(p,22,36,26,40,D);line(p,26,36,22,40,D);}else{for(const x of[15,22]){box(p,x,36,4,4,Wh);box(p,x,37,2,3,D);line(p,x-1,35,x+4,36,D);}}return p.outline();}
// Cindermaw, the magma toad. 64x48
function toad(pose){const tired=pose==='tired'||pose==='hurt',p=new Pix(64,48),B=ramp(tired?'#6a5a60':'#8a2a20'),L=ramp(tired?'#8a7a78':'#ff8a20'),K=ramp('#3a1a1c'),j=pose==='jump';
 for(const s of[-1,1]){if(j){capsule(p,32+s*14,34,32+s*24,42,4.5,B);capsule(p,32+s*24,42,32+s*18,46,2.6,B);}else{ell(p,32+s*19,37,8,7,B);ell(p,32+s*21,44,7,2.6,K);}}
 ell(p,32,j?26:30,22,j?15:14,B);ell(p,32,j?32:37,15,7,L);for(const[x,y]of[[18,22],[46,24],[38,18],[26,17],[50,32]])ell(p,x,y,2.6,2,L);
 for(const s of[-1,1]){ell(p,32+s*11,j?12:16,6.5,6,B);ell(p,32+s*11,j?12:16,4.2,4,'#ffe060');if(pose==='hurt'){line(p,32+s*11-3,13,32+s*11+3,19,D);line(p,32+s*11+3,13,32+s*11-3,19,D);}else if(tired)box(p,32+s*11-4,11,8,5,B,{bev:1});else box(p,31+s*11,j?9:13,2,6,D);}
 for(let x=16;x<49;x++)px(p,x,(j?24:29)+Math.round(Math.sin((x-16)/33*Math.PI)*4),D);if(pose==='spit')ell(p,32,31,8,5,'#ffe060');return p.outline();}
// The Lantern Thief. 48x56
function thief(pose){const p=new Pix(48,56),C=ramp('#3a2860'),K=ramp('#1e1434'),H=ramp('#5a40a0'),Y='#ffe060',hurt=pose==='hurt',kn=pose==='kneel'||hurt,o=kn?10:0;
 poly(p,[[24,14+o],[42,52],[36,49],[30,53],[24,49],[18,53],[12,49],[6,52]],C,{n:[-0.1,-0.2,0.8]});poly(p,[[24,14+o],[34,52],[24,48],[18,52]],K);
 const a=pose==='cast'?[[8,14],[40,14]]:kn?[[10,44],[38,44]]:[[8,32],[40,30]];for(const[i,e]of a.entries()){capsule(p,24+(i?8:-8),24+o,...e,3.4,C,{r2:2.4});ell(p,...e,2.6,2.6,H);}
 ell(p,24,15+o,10,10,C);ell(p,23,17+o,7,7,K);poly(p,[[15,10+o],[24,-1+o],[36,2+o],[33,12+o]],C);
 if(hurt){for(const x of[19,26]){line(p,x-1,14+o,x+2,17+o,Y);line(p,x+2,14+o,x-1,17+o,Y);}}else for(const x of[18,25]){box(p,x,15+o,4,kn?1:3,Y,{bev:1});if(!kn)px(p,x+1,16+o,D);}
 if(!kn){capsule(p,18,24,30,24,1.2,ramp('#c8304a'));capsule(p,30,24,38,30+(pose==='float1'?3:0),1.6,ramp('#c8304a'),{r2:0.8});}
 if(pose==='cast')for(const x of[8,40])ell(p,x,9,4,4,ramp('#b060ff'));return p.outline();}

export function build(){const out=[],add=(name,pix)=>out.push({name,pix});
 for(let f=0;f<2;f++){add('mudling_'+f,mudling(f));add('shellG_'+f,shellback(f,'#2f9e44'));add('shellR_'+f,shellback(f,'#d0342c'));add('shellGs_'+f,shell(f,'#2f9e44'));add('shellRs_'+f,shell(f,'#d0342c'));
  add('thistle_'+f,thistle(f));add('buzzer_'+f,buzzer(f));add('snap_'+f,snapdragon(f));add('bat_'+f,bat(f));add('spider_'+f,spider(f));}
 for(let f=0;f<2;f++)for(const[n,fn]of Object.entries({puffbird,stormcloud,fish,jelly,crab,scorpion,tumble,vulture,worm,flamelet,cinder,shade,beetle}))add(n+'_'+f,fn(f));
 add('urchin',urchin());
 for(const k of['fly0','fly1','hurt'])add('boss2_'+k,owl(k));for(const k of['big0','big1','small','hurt'])add('boss3_'+k,puffer(k));for(const k of['walk0','walk1','wind','stuck','hurt'])add('boss4_'+k,scorp(k));
 for(const k of['idle','jump','spit','tired','hurt'])add('boss5_'+k,toad(k));for(const k of['float0','float1','cast','kneel','hurt'])add('boss6_'+k,thief(k));
 add('mudling_flat',mudling(2));add('thornball',thornball());
 for(const k of['idle','run0','run1','leap','hurt'])add('boss1_'+k,thornback(k));
 return out;}
