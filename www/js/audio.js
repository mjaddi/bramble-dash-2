'use strict';
/* ---------- sound effects and music (all synthesized, no files) ---------- */
let AC=null,master,sfxGain,musGain,muted=false;
function initAudio(){if(AC){if(AC.state==='suspended')AC.resume();return;}
 try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=0.5;master.connect(AC.destination);
  sfxGain=AC.createGain();sfxGain.gain.value=0.6;sfxGain.connect(master);musGain=AC.createGain();musGain.gain.value=0.32;musGain.connect(master);music.next=AC.currentTime+0.05;}catch(e){AC=null;}}
const mf=n=>440*Math.pow(2,(n-69)/12);
function tone(f,d,type='square',vol=0.2,f2=null,delay=0){if(!AC||muted)return;const t=AC.currentTime+delay;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);o.connect(g);g.connect(sfxGain);o.start(t);o.stop(t+d+0.03);}
function noiseB(d,vol=0.3,delay=0){if(!AC||muted)return;const t=AC.currentTime+delay;const n=Math.floor(AC.sampleRate*d);const b=AC.createBuffer(1,n,AC.sampleRate);const dt=b.getChannelData(0);for(let i=0;i<n;i++)dt[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource();s.buffer=b;const g=AC.createGain();g.gain.value=vol;s.connect(g);g.connect(sfxGain);s.start(t);}
const seqS=(notes,step,type='square',vol=0.15)=>notes.forEach((n,i)=>{if(n)tone(mf(n),step*1.15,type,vol,null,i*step);});
const SFX={
 jump:()=>tone(280,0.16,'square',0.13,620),jumpHi:()=>tone(240,0.2,'square',0.13,700),
 twirl:()=>{tone(700,0.12,'triangle',0.2,1200);tone(900,0.12,'triangle',0.15,1500,0.06);},
 pound:()=>{tone(500,0.1,'square',0.12,200);},thud:()=>{noiseB(0.18,0.35);tone(110,0.18,'triangle',0.45,45);},
 cling:()=>tone(330,0.05,'triangle',0.2,280),walljump:()=>tone(320,0.14,'square',0.12,760),
 coin:()=>{tone(988,0.07,'square',0.12);tone(1319,0.26,'square',0.12,null,0.07);},
 stomp:()=>tone(600,0.12,'triangle',0.45,150),kick:()=>tone(1000,0.07,'square',0.17,400),bump:()=>tone(160,0.09,'triangle',0.5,90),
 brk:()=>{noiseB(0.2,0.3);tone(220,0.12,'triangle',0.3,70);},sprout:()=>tone(300,0.35,'triangle',0.35,900),
 power:()=>seqS([60,64,67,72,76,79,84],0.05),fire:()=>seqS([67,72,79,84,88],0.045),shrink:()=>seqS([79,74,70,67,62,58],0.06),
 shoot:()=>tone(1400,0.08,'square',0.1,300),oneup:()=>seqS([76,79,88,84,86,91],0.08),
 die:()=>seqS([72,0,71,69,0,67,64,0,60],0.11,'square',0.16),post:()=>tone(1200,1.0,'square',0.1,200),
 clear:()=>seqS([60,64,67,72,0,67,72,76,79,0,79,79,84],0.09),tick:()=>tone(1600,0.03,'square',0.06),
 boom:()=>{noiseB(0.25,0.35);tone(120,0.2,'triangle',0.4,40);},swim:()=>tone(500,0.08,'triangle',0.2,800),
 bosshit:()=>{tone(300,0.15,'sawtooth',0.18,150);noiseB(0.1,0.2);},key:()=>seqS([72,76,79,84,79,84,88],0.06,'triangle',0.25),
 door:()=>{tone(150,0.3,'sawtooth',0.15,90);noiseB(0.3,0.15);},lantern:()=>{tone(1568,1.2,'triangle',0.3);tone(2093,1.0,'sine',0.2,null,0.02);seqS([84,88,91,96],0.12,'triangle',0.2);},
 flap:()=>{noiseB(0.07,0.16);tone(420,0.09,'triangle',0.2,640);},splash:()=>{noiseB(0.16,0.2);tone(700,0.12,'sine',0.16,240);},zap:()=>{noiseB(0.08,0.25);tone(1500,0.14,'sawtooth',0.09,200);},
 burn:()=>{noiseB(0.3,0.2);tone(180,0.2,'sawtooth',0.12,90);},deflate:()=>tone(620,0.6,'sawtooth',0.1,90),mount:()=>seqS([55,62,67,74],0.06,'square',0.13),
 flute:()=>{seqS([74,78,81,86,85,81,83,90],0.13,'triangle',0.3);seqS([0,0,62,0,66,0,69,74],0.13,'sine',0.12);},
 checkpoint:()=>seqS([72,79,84],0.08,'triangle',0.3),pause:()=>seqS([84,79,84,79],0.07,'square',0.1),
 select:()=>tone(880,0.06,'square',0.1),ok:()=>seqS([76,84],0.06,'square',0.12),hurry:()=>seqS([84,0,84,0,84],0.07),
 gameover:()=>seqS([67,0,64,0,60,0,55,0,0,48],0.14,'triangle',0.3),step:()=>tone(220,0.03,'triangle',0.12),
 fall:()=>tone(400,1.0,'sawtooth',0.14,60),vine:()=>seqS([60,67,64,72,67,76],0.05,'triangle',0.22),crumble:()=>noiseB(0.25,0.18),
};
function noteNum(s){const m=/^([A-G])([#b]?)(\d)$/.exec(s);if(!m)return 0;const b={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);return 12*(+m[3]+1)+b;}
function parseTrack(str){const tk=str.trim().split(/\s+/).filter(t=>t!=='|');const notes=[],durs=[];let li=-1;for(const t of tk){if(t==='.'){notes.push(0);durs.push(0);}else if(t==='-'){notes.push(0);durs.push(0);if(li>=0)durs[li]++;}else{notes.push(noteNum(t));durs.push(1);li=notes.length-1;}}return{notes,durs};}
function song(bpm,tracks){const tr=tracks.map(([wave,vol,s])=>Object.assign({wave,vol},parseTrack(s)));return{bpm,tracks:tr,len:Math.max(...tr.map(t=>t.notes.length))};}
// All melodies are original compositions for Bramble Dash 2.
const SONGS={
 title:song(112,[['triangle',0.22,'C5 . E5 . G5 - A5 G5 | F5 . A5 . C6 - - . | Bb5 . A5 . G5 . F5 . | G5 - - - . . . . | C5 . E5 . G5 - A5 G5 | F5 . A5 . D6 - C6 . | Bb5 . G5 . E5 . G5 . | F5 - - - . . . .'],
  ['square',0.04,'F2 . C3 . F3 . C3 . | F2 . C3 . F3 . C3 . | Bb2 . F3 . Bb3 . F3 . | C3 . G3 . C4 . G3 . | F2 . C3 . F3 . C3 . | D3 . A3 . D4 . A3 . | C3 . G3 . C4 . G3 . | F2 . C3 . F3 . . .']]),
 map:song(126,[['square',0.07,'G4 . B4 D5 . B4 G4 . | A4 . C5 E5 . C5 A4 . | B4 . D5 G5 . D5 B4 . | A4 . F#4 . D4 . . . | G4 . B4 D5 . B4 G4 . | C5 . E5 G5 . E5 C5 . | B4 . A4 . F#4 . A4 . | G4 . . . . . . .'],
  ['triangle',0.22,'G2 . . D3 G2 . D3 . | A2 . . E3 A2 . E3 . | G2 . . D3 G2 . D3 . | D2 . . A2 D2 . F#2 . | G2 . . D3 G2 . D3 . | C3 . . G3 C3 . G3 . | D3 . . A3 D2 . A2 . | G2 . D3 . G2 . . .']]),
 meadow:song(144,[['square',0.09,'E5 . C5 . G4 . C5 E5 | F5 . E5 . D5 . . . | D5 . B4 . G4 . B4 D5 | E5 . D5 . C5 . . . | E5 . C5 . G4 . C5 E5 | A5 . G5 . F5 . E5 . | D5 . E5 . F5 . D5 . | C5 . . . G4 . . .'],
  ['triangle',0.24,'C3 . G3 . C3 . G3 . | F2 . C3 . F2 . C3 . | G2 . D3 . G2 . D3 . | C3 . G3 . C3 . E3 . | C3 . G3 . C3 . G3 . | F2 . C3 . F2 . A2 . | G2 . D3 . G2 . B2 . | C3 . G2 . C3 . . .'],
  ['square',0.03,'. . E4 . . . E4 . | . . F4 . . . F4 . | . . D4 . . . D4 . | . . E4 . . . E4 . | . . E4 . . . E4 . | . . F4 . . . F4 . | . . F4 . . . D4 . | . . E4 . . . . .']]),
 forest:song(120,[['triangle',0.24,'A4 . . C5 E5 . D5 . | C5 . B4 . A4 . . . | G4 . . B4 D5 . C5 . | B4 . A4 . G4 . . . | F4 . . A4 C5 . E5 . | D5 . C5 . B4 . A4 . | G#4 . B4 . E5 . D5 . | C5 . B4 . A4 . . .'],
  ['square',0.05,'A2 . E3 . A3 . E3 . | A2 . E3 . A3 . E3 . | G2 . D3 . G3 . D3 . | G2 . D3 . G3 . D3 . | F2 . C3 . F3 . C3 . | D2 . A2 . D3 . A2 . | E2 . B2 . E3 . B2 . | A2 . E3 . A2 . . .']]),
 hills:song(150,[['square',0.08,'D5 . F#5 . A5 . F#5 D5 | E5 . G5 . B5 . A5 . | F#5 . D5 . A4 . D5 . | E5 - - - . . . . | D5 . F#5 . A5 . F#5 D5 | G5 . B5 . D6 . B5 . | A5 . G5 . F#5 . E5 . | D5 - - - . . . .'],
  ['triangle',0.24,'D3 . A3 . D3 . A3 . | E3 . B3 . E3 . B3 . | D3 . A3 . D3 . A3 . | A2 . E3 . A2 . C#3 . | D3 . A3 . D3 . A3 . | G2 . D3 . G2 . D3 . | A2 . E3 . A2 . E3 . | D3 . A2 . D3 . . .']]),
 keep:song(108,[['square',0.07,'D4 . F4 . A4 . G#4 . | A4 . F4 . D4 . . . | D4 . F4 . A4 . Bb4 . | A4 . G4 . F4 . E4 . | D4 . F4 . A4 . G#4 . | A4 . D5 . C5 . A4 . | Bb4 . A4 . G4 . E4 . | D4 . . . . . . .'],
  ['triangle',0.28,'D2 . D2 . D2 . D2 . | D2 . D2 . D2 . D2 . | Bb1 . Bb1 . Bb1 . Bb1 . | A1 . A1 . A1 . A1 . | D2 . D2 . D2 . D2 . | F2 . F2 . F2 . F2 . | G2 . G2 . A1 . A1 . | D2 . . . D2 . . .']]),
 sky:song(138,[['triangle',0.24,'E5 . G5 . B5 - G5 . | A5 . F#5 . D5 - - . | E5 . G5 . B5 . D6 . | C6 - B5 . A5 - - . | G5 . A5 . B5 - G5 . | A5 . F#5 . D5 . F#5 . | G5 . E5 . C5 . D5 . | E5 - - - . . . .'],
  ['square',0.045,'E3 . B3 . G3 . B3 . | D3 . A3 . F#3 . A3 . | E3 . B3 . G3 . B3 . | A2 . E3 . C4 . E3 . | C3 . G3 . E3 . G3 . | D3 . A3 . F#3 . A3 . | C3 . G3 . D3 . A3 . | E3 . B3 . E3 . . .']]),
 sea:song(104,[['sine',0.24,'D5 - . F5 A5 - . G5 | F5 - E5 . D5 - - . | C5 - . E5 G5 - . F5 | E5 - D5 . C5 - - . | Bb4 - . D5 F5 - . E5 | D5 - C5 . A4 - - . | Bb4 . C5 . D5 . F5 . | A5 - - - . . . .'],
  ['triangle',0.2,'D3 . A3 . F3 . A3 . | D3 . A3 . F3 . A3 . | C3 . G3 . E3 . G3 . | C3 . G3 . E3 . G3 . | Bb2 . F3 . D3 . F3 . | F2 . C3 . A2 . C3 . | Bb2 . F3 . D3 . F3 . | A2 . E3 . A2 . . .']]),
 desert:song(116,[['square',0.075,'E5 . F5 E5 G#5 . F5 . | E5 . D5 . C5 . B4 . | C5 . D5 C5 F5 . E5 . | D5 . C5 . B4 - - . | E5 . F5 E5 G#5 . A5 . | B5 . A5 . G#5 . F5 . | E5 . D5 C5 B4 . D5 . | E5 - - - . . . .'],
  ['triangle',0.26,'E2 . . E2 B2 . E2 . | E2 . . E2 B2 . E2 . | F2 . . F2 C3 . F2 . | E2 . . E2 B2 . E2 . | E2 . . E2 B2 . E2 . | D3 . . D3 A2 . D3 . | A2 . . A2 G#2 . G#2 . | E2 . . E2 E2 . . .']]),
 fire:song(152,[['square',0.075,'C5 . C5 Eb5 . C5 G5 . | F5 . Eb5 . C5 . Bb4 . | C5 . C5 Eb5 . G5 Bb5 . | Ab5 . G5 . F5 . Eb5 . | F5 . F5 Ab5 . F5 C6 . | Bb5 . Ab5 . G5 . F5 . | Eb5 . D5 . C5 . B4 . | C5 - - - . . G4 .'],
  ['triangle',0.28,'C2 . C3 . C2 . C3 . | C2 . C3 . Bb1 . Bb2 . | C2 . C3 . C2 . C3 . | Ab2 . Ab3 . F2 . F3 . | F2 . F3 . F2 . F3 . | Bb1 . Bb2 . Bb1 . Bb2 . | Ab2 . Ab2 . G2 . G2 . | C2 . C3 . C2 . . .']]),
 shadow:song(126,[['square',0.07,'A4 . E5 . D#5 . E5 . | C5 . B4 . A4 . G#4 . | A4 . E5 . F5 . D#5 . | E5 - - . B4 . . . | F5 . E5 . D5 . C5 . | D5 . C5 . B4 . A4 . | G#4 . B4 . D5 . F5 . | E5 - - - . . . .'],
  ['triangle',0.27,'A2 . A2 E3 A2 . E3 . | F2 . F2 C3 E2 . B2 . | A2 . A2 E3 F2 . C3 . | E2 . E2 B2 E2 . G#2 . | D3 . D3 A2 D3 . A2 . | F2 . F2 C3 F2 . C3 . | E2 . E2 B2 E2 . B2 . | A2 . E2 . A2 . . .']]),
 boss:song(160,[['square',0.08,'E4 E4 G4 E4 A4 E4 G4 E4 | E4 E4 G4 E4 B4 A4 G4 E4 | F4 F4 A4 F4 C5 F4 A4 F4 | E4 . B4 . E5 . D5 B4'],
  ['triangle',0.3,'E2 . E2 . E2 . E2 . | E2 . E2 . E2 . E2 . | F2 . F2 . F2 . F2 . | E2 . E2 . B1 . B1 .']]),
 star:song(180,[['square',0.08,'C5 E5 G5 E5 C5 E5 G5 E5 | D5 F5 A5 F5 D5 F5 A5 F5 | E5 G5 B5 G5 E5 G5 B5 G5 | F5 A5 C6 A5 G5 B5 D6 B5'],
  ['triangle',0.25,'C3 . C3 . C3 . C3 . | D3 . D3 . D3 . D3 . | E3 . E3 . E3 . E3 . | F3 . F3 . G3 . G3 .']]),
 select:song(132,[['triangle',0.2,'G5 . E5 . C5 . E5 . | F5 . D5 . B4 . D5 . | E5 . C5 . A4 . C5 . | D5 . . . G4 . . .'],
  ['square',0.04,'C3 . . . G2 . . . | G2 . . . D3 . . . | A2 . . . E3 . . . | G2 . . . G2 . . .']]),
};
const music={song:null,name:'',step:0,next:0,rate:1};
function playSong(n){if(music.name===n&&music.song)return;music.song=SONGS[n];music.name=n;music.step=0;music.rate=1;if(AC)music.next=AC.currentTime+0.06;}
function stopSong(){music.song=null;music.name='';}
function musicTick(){if(!AC||!music.song)return;const s=music.song,dt=60/(s.bpm*music.rate)/2;
 if(music.next<AC.currentTime-0.3)music.next=AC.currentTime+0.02;
 while(music.next<AC.currentTime+0.15){const i=music.step%s.len;
  if(!muted)for(const tr of s.tracks){const n=tr.notes[i%tr.notes.length];if(n){const d=tr.durs[i%tr.notes.length]*dt*0.92;const o=AC.createOscillator(),g=AC.createGain();o.type=tr.wave;o.frequency.value=mf(n);const t=music.next;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(tr.vol,t+0.01);g.gain.setValueAtTime(tr.vol,t+Math.max(0.02,d-0.04));g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(musGain);o.start(t);o.stop(t+d+0.02);}}
  music.step++;music.next+=dt;}}
