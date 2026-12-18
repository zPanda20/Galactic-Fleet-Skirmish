'use strict';
/* ---------- sound: the modern-retro set ----------
   Every sound is stacked from named layers (crack, roar, flutter, sub drop, crackle...) and each faction pushes those
   layers its own way, plus one signature move of its own:
   Terran heavy armour clang, Ares a double crack and an electric zap, Jovian a firework fizz, Kronos a hydraulic thunk
   with a hard gate, Morningstar a reversed swell and a tape-stop dive, Belt bit-crushed scrap.
   Everything is synthesised live with Web Audio: no files. Used by the game and by the sound lab page. */
const SND=(()=>{
const R=Math.random;
const V={
 terran:{p:.85,crack:.85,body:1.3,sub:1.2,crk:.6,flut:14,ring:.6,rb:170,dark:.8,swell:.3,crush:0,drive:.55,verb:.26,chip:.2,shim:0,rattle:0,whoosh:1,tail:1.1},
 ares:{p:1,crack:1.3,body:.75,sub:.95,crk:.8,flut:24,ring:.25,rb:420,dark:1.1,swell:0,crush:0,drive:1,verb:.1,chip:.25,shim:0,rattle:0,whoosh:1,tail:.6,dbl:1,zap:1},
 jovian:{p:1.15,crack:.6,body:.95,sub:.7,crk:.25,flut:32,ring:.1,rb:300,dark:1.25,swell:.25,crush:0,drive:.35,verb:.3,chip:.15,shim:0,rattle:0,whoosh:1.7,tail:1,fizz:1},
 kronos:{p:1.05,crack:.8,body:.7,sub:.85,crk:.2,flut:18,ring:.1,rb:620,dark:1.05,swell:0,crush:0,drive:.25,verb:.12,chip:.5,shim:0,rattle:0,whoosh:1,tail:.55,thunk:1,gate:1},
 morningstar:{p:.95,crack:.3,body:1.15,sub:.75,crk:.35,flut:8,ring:.05,rb:880,dark:.42,swell:1,crush:0,drive:.15,verb:.55,chip:.08,shim:.2,rattle:0,whoosh:1.1,tail:1.2,tape:1},
 belt:{p:.92,crack:1,body:1,sub:1,crk:1.45,flut:26,ring:.75,rb:230,dark:.9,swell:.2,crush:5,drive:1,verb:.08,chip:.55,shim:0,rattle:1,whoosh:1,tail:1}};
const LAYERS={swell:['Pre-swell','A reversed rush that sucks in just before the hit'],crack:['Crack','A few milliseconds of bright noise and a click: the edge you feel'],
 dbl:['Double crack','Ares: a second crack right behind the first, a hard "ka-crack"'],zap:['Zap','Ares: an electric snap as the railgun fires'],
 roar:['Roar','Filtered noise that slams open and closes down, like a fireball'],flutter:['Flutter','The roar chopped 8 to 32 times a second: the anime flame sound'],
 sub:['Sub drop','A sine wave falling from about 100 Hz to 30 Hz: the chest thump'],crackle:['Crackle','Tiny sparks thinning out in the tail'],
 fizz:['Fizz','Jovian: a rising hiss like a firework or a sparkler'],thunk:['Thunk','Kronos: a heavy hydraulic clunk under the hit'],
 gate:['Gate','Kronos: the tail is cut off clean, nothing left ringing'],tape:['Tape dive','Morningstar: the sound sags and dives as if the tape stopped'],
 ring:['Metal ring','Clashing partials, like a struck hull plate'],chip:['Chip layer','A square-wave blip under it all: the retro part of modern retro'],
 zip:['Zip','A falling whistle of noise: something supersonic going past'],shimmer:['Shimmer','High glints that hang in the echo'],rattle:['Rattle','Loose scrap clattering after the hit']};
const K={punch:1.25,fire:1,grit:1,space:2};
let AC=null,out=null,comp=null,verbIn=null,noiseBuf=null,busCache={},style='modern',muted=()=>false;const last={};
/* plug the engine into an audio context; everything ends at dest */
function attach(ctx,dest,opt){AC=ctx;busCache={};muted=(opt&&opt.muted)||(()=>false);
 comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.18;out=AC.createGain();out.gain.value=(opt&&opt.gain)||1;comp.connect(out).connect(dest);
 const sr=AC.sampleRate,n=sr*2|0;noiseBuf=AC.createBuffer(1,n,sr);const d=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=R()*2-1;
 const vb=AC.createConvolver(),L=sr*2.2|0,ir=AC.createBuffer(2,L,sr);for(let c=0;c<2;c++){const x=ir.getChannelData(c);for(let i=0;i<L;i++)x[i]=(R()*2-1)*Math.pow(1-i/L,3.2)}vb.buffer=ir;
 verbIn=AC.createGain();const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;verbIn.connect(lp).connect(vb).connect(comp)}
function curveDrive(k){const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(x*(1+k*6))/Math.tanh(1+k*6)}return c}
function curveCrush(bits){const n=2048,c=new Float32Array(n),st=Math.pow(2,bits);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.round(x*st)/st}return c}
/* each faction has its own bus: saturation, optional bit-crush, and a send to the shared echo */
function bus(f){const key=f+style+K.grit+K.space;if(busCache[key])return busCache[key];const v=V[f],inp=AC.createGain(),sh=AC.createWaveShaper(),o=AC.createGain();
 sh.curve=curveDrive(style==='retro'?0:v.drive*K.grit);sh.oversample='2x';inp.connect(sh);let lst=sh;
 if(style==='modern'&&v.crush&&K.grit>.2){const cr=AC.createWaveShaper();cr.curve=curveCrush(Math.max(3,v.crush+2-K.grit*2));lst.connect(cr);lst=cr}
 lst.connect(o);o.connect(comp);const snd=AC.createGain();snd.gain.value=(style==='retro'?.08:v.verb)*K.space;o.connect(snd).connect(verbIn);return busCache[key]=inp}
function env(g,t,a,dur,peak){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0005,t+a+dur)}
function noiseL(o,t,dur,q){const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type=q.type||'lowpass';f.Q.value=q.q||.7;
 f.frequency.setValueAtTime(q.f0,t);if(q.f1)f.frequency.exponentialRampToValueAtTime(Math.max(30,q.f1),t+(q.ft||dur));const g=AC.createGain();env(g,t,q.a||.004,dur,q.g);
 if(q.flut){const m=AC.createGain(),lfo=AC.createOscillator(),lg=AC.createGain();lfo.type='square';lfo.frequency.value=q.flut;lg.gain.value=.45;m.gain.value=.55;lfo.connect(lg).connect(m.gain);s.connect(f).connect(m).connect(g);lfo.start(t);lfo.stop(t+dur+.2)}
 else s.connect(f).connect(g);g.connect(o);s.start(t,R()*1.2);s.stop(t+(q.a||.004)+dur+.1)}
function oscL(o,t,dur,q){const s=AC.createOscillator(),g=AC.createGain();s.type=q.type||'sine';s.frequency.setValueAtTime(q.f0,t);if(q.f1)s.frequency.exponentialRampToValueAtTime(Math.max(20,q.f1),t+(q.ft||dur));env(g,t,q.a||.002,dur,q.g);s.connect(g).connect(o);s.start(t);s.stop(t+(q.a||.002)+dur+.1)}
function swellL(o,t,dur,g,f0,f1){const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(f0,t-dur);f.frequency.exponentialRampToValueAtTime(f1,t);
 const gn=AC.createGain();gn.gain.setValueAtTime(.0001,t-dur);gn.gain.exponentialRampToValueAtTime(g,t-.005);gn.gain.linearRampToValueAtTime(0,t+.01);s.connect(f).connect(gn).connect(o);s.start(t-dur,R());s.stop(t+.05)}
function crackleL(o,t,dur,n,g,hp){for(let i=0;i<n;i++){const at=t+dur*Math.pow(R(),1.8),d=.003+R()*.012;noiseL(o,at,d,{type:'highpass',f0:hp*(.7+R()*.8),g:g*(1-(at-t)/dur*.7)*(.4+R()*.6),a:.001})}}
function ringL(o,t,base,g,dur){[1,2.76,5.4,8.93].forEach((r,i)=>oscL(o,t,dur*(1-i*.18),{f0:base*r*(1+R()*.01),g:g/(1+i*.8),a:.001}))}
function shimL(o,t,n,g){for(let i=0;i<n;i++)oscL(o,t+R()*.5,.25+R()*.4,{f0:1800+R()*4200,g:g*(.4+R()*.6),a:.01})}
function rattleL(o,t,n,g){for(let i=0;i<n;i++)noiseL(o,t+.05+R()*.7,.03+R()*.05,{type:'bandpass',f0:700+R()*2200,q:4,g:g*(.5+R()*.5),a:.001})}
/* sounds with a lead-in (a charge-up or a reversed swell) start that much earlier, so the hit itself lands on time */
function leadOf(name,v){if(style==='retro')return 0;if(name==='rail')return .14+(v.swell>.5?.06:0);if(name.startsWith('boom')){const sz=+name[4];return sz>1&&v.swell>.05?.16+.1*sz*v.swell:0}if(name==='msl'||name==='burn')return v.swell>.5?.3:0;return 0}
/* play a sound in a faction's voice. opt.gain scales it (distance), opt.pan places it left/right (-1..1) */
function play(name,f,opt){if(!AC||muted())return[];f=V[f]?f:'kronos';opt=opt||{};const v=V[f],tn=AC.currentTime;
 if(opt.gap){const k=name+f;if(last[k]&&tn-last[k]<opt.gap)return[];last[k]=tn}
 let o=bus(f);if(opt.pan||opt.gain!==undefined){const g=AC.createGain();g.gain.value=opt.gain===undefined?1:opt.gain;let n=g;if(opt.pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,opt.pan));g.connect(p);n=p}n.connect(o);o=g}
 const t=tn+.03+leadOf(name,v)+(opt.delay||0),used=new Set();
 if(style==='retro'){const lift=AC.createGain();lift.gain.value=2.5;lift.connect(o);retro(name,lift,t);return[]}
 if(v.gate&&(name.startsWith('boom')||name==='hit'||name==='rail')){const sz=name.startsWith('boom')?+name[4]:1,gt=AC.createGain(),cut=t+.22+.14*sz;gt.gain.setValueAtTime(1,t);gt.gain.setValueAtTime(1,cut);gt.gain.linearRampToValueAtTime(0,cut+.03);gt.connect(o);o=gt;used.add('gate')}
 const P=K.punch,F=K.fire,G=K.grit,p=v.p,T=v.tail||1;
 const crack=g=>{used.add('crack');noiseL(o,t,.035,{type:'highpass',f0:2400,g:g*v.crack*P});oscL(o,t,.006,{type:'square',f0:90*p,g:.5*v.crack*P});
  if(v.dbl){used.add('dbl');noiseL(o,t+.028,.03,{type:'highpass',f0:1700,g:g*.8*P});oscL(o,t+.028,.006,{type:'square',f0:70*p,g:.4*P})}};
 const sub=(f0,dur,g)=>{used.add('sub');oscL(o,t,dur,{f0:f0*p,f1:30,g:g*v.sub*P,ft:dur*.8})};
 const chip=(f0,f1,dur,g)=>{if(v.chip*G<.02)return;used.add('chip');oscL(o,t,dur,{type:'square',f0:f0*p,f1:f1*p,g:g*v.chip*G})};
 const thunk=g=>{if(!v.thunk)return;used.add('thunk');oscL(o,t,.1,{f0:210*p,f1:70,g:g*P});noiseL(o,t,.07,{type:'lowpass',f0:600,g:g*.6})};
 const fizz=(dur,g)=>{if(!v.fizz)return;used.add('fizz');noiseL(o,t+.04,dur,{type:'highpass',f0:1800,f1:9000,g,a:.06,ft:dur})};
 const tape=(dur,g)=>{if(!v.tape)return;used.add('tape');oscL(o,t+.04,dur,{type:'triangle',f0:340*p,f1:22,g,a:.02,ft:dur});noiseL(o,t+.04,dur,{type:'lowpass',f0:700,f1:60,g:g*.8,a:.02})};
 if(name.startsWith('boom')){const sz=+name[4];
  if(v.swell>.05&&sz>1){used.add('swell');swellL(o,t,.16+.1*sz*v.swell,.35*v.swell,600,4200*v.dark)}
  crack(.7+.15*sz);thunk(.7+.1*sz);
  used.add('roar');noiseL(o,t,(.35+.3*sz)*v.body*T,{type:'lowpass',f0:3800*v.dark,f1:160,g:.55+.15*sz,a:.006,ft:(.3+.25*sz)*v.body*T});
  if(F>.05){used.add('flutter');noiseL(o,t+.02,(.45+.35*sz)*v.body*F*T,{type:'bandpass',f0:900*v.dark,f1:300,q:.8,g:.45*F,flut:v.flut,a:.02})}
  sub(85+15*sz,.35+.25*sz,.75+.15*sz);
  if(F>.05&&v.crk>.05){used.add('crackle');crackleL(o,t+.04,(.6+.4*sz)*F*T,Math.round((14+16*sz)*v.crk*F),.35,3800)}
  fizz((.4+.25*sz)*F,.16+.04*sz);tape(.5+.3*sz,.3);
  if(sz>1&&v.ring>.05){used.add('ring');ringL(o,t+.01,v.rb*p,.18*v.ring,.9+.4*sz)}
  chip(260,45,.18+.1*sz,.12);
  if(v.shim){used.add('shimmer');shimL(o,t+.05,2+sz,.05*v.shim)}
  if(v.rattle){used.add('rattle');rattleL(o,t,4+sz*3,.25*v.rattle)}}
 else if(name==='rail'){
  oscL(o,t-.13,.12,{f0:700*p,f1:2600*p,g:.08,a:.1,ft:.12});
  crack(1.1);thunk(.6);used.add('zip');noiseL(o,t,.2*T,{type:'bandpass',f0:7000*v.dark,f1:900,q:2,g:.55});
  oscL(o,t,.42*T,{type:'sawtooth',f0:1500*p,f1:50,g:.3,ft:.3});sub(95,.32,.7);
  if(v.zap){used.add('zap');oscL(o,t,.09,{type:'square',f0:3200,f1:180,g:.22,ft:.09});oscL(o,t+.01,.06,{type:'sawtooth',f0:5200,f1:900,g:.1})}
  if(F>.05){used.add('flutter');noiseL(o,t+.03,.3*F*T,{type:'bandpass',f0:1100*v.dark,q:.8,g:.25*F,flut:v.flut})}
  if(v.ring>.05){used.add('ring');ringL(o,t,v.rb*p*1.5,.12*v.ring,.6)}chip(880,110,.12,.1);fizz(.3,.1);tape(.45,.22);
  if(v.rattle){used.add('rattle');rattleL(o,t,4,.3)}if(v.shim){used.add('shimmer');shimL(o,t,2,.04*v.shim)}
  if(v.swell>.5){used.add('swell');swellL(o,t,.2,.25*v.swell,800,5000)}}
 else if(name==='msl'){const n=v.fizz?6:4,gap=v.fizz?.06:.1;for(let i=0;i<n;i++){const tt=i*gap;
   noiseL(o,t+tt,.12,{type:'lowpass',f0:1100*v.dark,f1:300,g:.45,a:.003});
   noiseL(o,t+tt+.02,.55*v.whoosh,{type:'bandpass',f0:700,f1:3200*v.dark,q:1.1,g:.32*v.whoosh,a:.05,ft:.35,flut:F>.05?v.flut*1.3:0})}
  used.add('roar');if(F>.05)used.add('flutter');sub(70,.25,.35);chip(330,660,.1,.08);thunk(.4);fizz(.7,.18);tape(.5,.15);
  if(F>.05&&v.crk>.05){used.add('crackle');crackleL(o,t,.4*F,Math.round(10*v.crk*F),.2,4500)}
  if(v.swell>.5){used.add('swell');swellL(o,t,.25,.3*v.swell,500,3000)}if(v.rattle){used.add('rattle');rattleL(o,t,3,.2)}}
 else if(name==='pdc'){const n=opt.n||12,gp=v.gate?.03:v.rattle?.045:v.dbl?.032:.036;for(let i=0;i<n;i++){const tt=t+i*gp*(1+(v.rattle?R()*.3:0));
   noiseL(o,tt,.018,{type:'highpass',f0:1800*v.dark,g:.38*v.crack,a:.001});oscL(o,tt,.014,{type:'square',f0:(160+R()*40)*p,g:.12+.12*v.chip*G,a:.001})}
  used.add('crack');used.add('chip');if(v.rattle){used.add('rattle');rattleL(o,t,5,.18)}}
 else if(name==='hit'){crack(1);thunk(.8);if(v.ring>.05){used.add('ring');ringL(o,t,v.rb*p*.9,.22*v.ring,.45)}
  used.add('sub');oscL(o,t,.16,{f0:150*p,f1:55,g:.6*v.sub*P});if(F>.05&&v.crk>.05){used.add('crackle');crackleL(o,t,.3,Math.round(8*v.crk*F),.3,3200)}
  chip(240,70,.1,.12);fizz(.25,.08);tape(.3,.2);if(v.rattle){used.add('rattle');rattleL(o,t,4,.3)}}
 else if(name==='burn'){const d=opt.dur||1.5;used.add('roar');noiseL(o,t,d,{type:'lowpass',f0:350,f1:900*v.dark,g:.5,a:.18,ft:d*.6});
  if(F>.05){used.add('flutter');noiseL(o,t,d,{type:'bandpass',f0:600*v.dark,f1:1200*v.dark,q:.9,g:.35*F,flut:v.flut*.8,a:.15})}
  used.add('sub');oscL(o,t,d,{f0:48*p,f1:40,g:.5*v.sub*P,a:.2});if(F>.05&&v.crk>.05){used.add('crackle');crackleL(o,t,d,Math.round(18*v.crk*F),.15,5000)}fizz(d,.08);
  if(v.swell>.5){used.add('swell');swellL(o,t,.3,.3*v.swell,300,2000)}if(v.rattle){used.add('rattle');rattleL(o,t,6,.15)}}
 else if(name==='lock'){used.add('chip');const L={terran:[['square',880],['square',1320]],ares:[['sawtooth',660],['sawtooth',990]],jovian:[['triangle',1320],['triangle',1760]],
   kronos:[['square',1046],['square',1046]],morningstar:[['triangle',880],['triangle',660]],belt:[['square',523],['square',392]]}[f];
  L.forEach(([ty,fr],i)=>oscL(o,t+i*.07,.07,{type:ty,f0:fr,f1:v.tape?fr*.8:0,g:.1}))}
 else if(name==='warn'){used.add('chip');const ty={terran:'square',ares:'sawtooth',jovian:'triangle',kronos:'square',morningstar:'triangle',belt:'square'}[f];
  for(let i=0;i<3;i++){oscL(o,t+i*.22,.12,{type:ty,f0:760*p,g:.1});oscL(o,t+i*.22+.11,.1,{type:ty,f0:560*p,g:.08})}}
 return[...used]}
/* the game's original sounds, kept for comparison in the lab */
function retro(name,o,t){const tone=(f1,f2,d,ty,g)=>oscL(o,t,d,{type:ty,f0:f1,f1:f2,g,a:.001}),nz=(d,f,g,q,ty)=>noiseL(o,t,d,{type:ty||'bandpass',f0:f,g,q:q||1,a:.001});
 if(name==='rail'){tone(220,38,.55,'sawtooth',.3);nz(.4,1400,.5,.7)}else if(name.startsWith('boom')){const b=name!=='boom1';nz(b?1.6:.7,b?90:260,b?1:.6,.6,'lowpass');if(b)tone(70,30,1.2,'sine',.5)}
 else if(name==='msl')nz(.35,3000,.1,1.2);else if(name==='pdc'){for(let i=0;i<6;i++)noiseL(o,t+i*.07,.04,{type:'bandpass',f0:5200,g:.05,q:2,a:.001})}
 else if(name==='hit')tone(260,80,.14,'square',.1);else if(name==='lock')tone(880,1320,.08,'square',.05);else if(name==='warn')tone(700,500,.16,'triangle',.06);
 else if(name==='burn')nz(.9,140,.5,.6,'lowpass')}
return{V,LAYERS,K,attach,play,lead:(n,f)=>leadOf(n,V[f]||V.kronos),setStyle(s){style=s;busCache={}},getStyle:()=>style,set(k,x){K[k]=x;busCache={}},get ctx(){return AC}};
})();
