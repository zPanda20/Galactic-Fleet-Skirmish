'use strict';
/* ---------- faction ship designs ----------
   Built from the geometry doc: every hull is three sections that tear apart at their seams
   (stern: reactor, drive bell and radiators / mid hull: missile cells, PDC blisters / bow: armour and the spinal railgun),
   dressed in each faction's hull language from the spectrum board, leanest to chunkiest:
   Ares spear, Morningstar faceted wedge, Kronos Accord modules, Jovian launch-cell flanks, Terran ram brick, Belt asteroid hulk.
   Parts: [type,a,b,c,x,y,z,extra,rotY]. Lower case = main edges, UPPER = detail edges. See buildModel in core.js. */
const HULL_LEN={corvette:22,frigate:30,destroyer:42,arsenal:38,cruiser:62,player:50};
const HULL_R={ares:.95,morningstar:1,kronos:1.08,jovian:1.12,terran:1.12,belt:1.12};
const KINDS=['corvette','frigate','destroyer','arsenal','cruiser','player'];
function seeded(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const mirrorX=pts=>pts.map(([x,z])=>[-x,z]).reverse();
const sym=half=>half.concat(mirrorX(half));
const symN=half=>half.concat(mirrorX(half.slice(1)));
function bell(P,x,z,r,len,sides){P.push(['f',r*.55,r,len,x,0,z-len/2,sides||12],['g',r*.78,1,x,0,z-len-.2])}
const A=(p,a)=>{while(p.length<9)p.push(0);p.push(a);return p};
function pdc(P,x,y,z,r){r=r||1.1;P.push(['C',r,r*1.15,.8,x,y,z,8],['B',.28,.28,r*2,x,y+.35,z+r])}

const DESIGNS={
/* Ares Hegemony: the leanest. A needle hull around the spinal railgun, which runs far past the bow, with big swept-back
   wings at the stern and small canards forward: from above, an arrow. Red oxide with brass trim and red bands */
ares(k){const L=HULL_LEN[k],P=[],w={corvette:2,frigate:2.4,destroyer:2.9,arsenal:3,cruiser:4.2,player:3.2}[k],h=w*1.05,t=-L/2,n=L/2,ws={corvette:.17,frigate:.18,destroyer:.19,arsenal:.2,cruiser:.2,player:.19}[k]*L;
 P.push(['x',sym([[w*.7,t+1.5],[w,t+L*.22],[w,n-L*.3],[w*.55,n-L*.08],[w*.25,n]]),h,.3,0,0,0]);
 P.push(['b',w*1.5,h*1.2,L*.16,0,0,t+L*.1]);bell(P,0,t+L*.02,w*.8,L*.07);if(L>=38)for(const sd of[-1,1])bell(P,sd*w*.9,t+L*.04,w*.45,L*.05);
 for(const sd of[-1,1]){P.push(A(['x',sd<0?mirrorX([[w*.8,t+L*.36],[w+ws,t+L*.08],[w+ws*.9,t+L*.03],[w*.8,t+L*.12]]):[[w*.8,t+L*.36],[w+ws,t+L*.08],[w+ws*.9,t+L*.03],[w*.8,t+L*.12]],.45,.08,0,-h*.05,0],'a'));
  P.push(['l',ws*.45,.2,.5,sd*(w+ws*.6),.25,t+L*.12,0xff3a1e,sd*.8]);
  P.push(A(['x',sd<0?mirrorX([[w*.7,n-L*.3],[w+L*.04,n-L*.35],[w+L*.04,n-L*.38],[w*.7,n-L*.37]]):[[w*.7,n-L*.3],[w+L*.04,n-L*.35],[w+L*.04,n-L*.38],[w*.7,n-L*.37]],.3,.05,0,0,0],'a'))}
 P.push(A(['b',.32,h*.85,L*.13,0,h*.7,t+L*.17],'b'));
 P.push(A(['B',.9,.9,L*.34,0,h*.2,n+L*.05],'a'),['l',.6,.6,.5,0,h*.2,n+L*.22+.3,0xffd2b0]);
 for(const z of[.52,.56])P.push(['l',w*2+.15,.3,.6,0,h/2+.05,t+L*z,0xff3a1e]);
 P.push(['b',w*1.05,h*.45,L*.12,0,h*.65,t+L*.66],['l',w*.7,.25,.35,0,h*.9,t+L*.72,0xffd2b0]);
 pdc(P,-w*.7,h*.55,t+L*.38);pdc(P,w*.7,h*.55,t+L*.38);if(L>=38){pdc(P,-w*.6,h*.55,n-L*.24);pdc(P,w*.6,h*.55,n-L*.24)}
 if(k==='cruiser')for(const sd of[-1,1])P.push(A(['B',.55,.55,L*.3,sd*(w+ws*.4),.4,t+L*.3],'a'),['c',w*.35,w*.4,.8,sd*(w+ws*.4),.5,t+L*.18,8]);
 if(k==='arsenal')for(const sd of[-1,1])for(let i=0;i<3;i++)P.push(A(['b',w*.6,h*.5,L*.07,sd*(w+ws*(.2+i*.25)),-h*.35,t+L*(.28-i*.05)],'b'));
 return{parts:P,top:h*.9}},
/* Morningstar Network: lean and flat. A low faceted wedge with hidden radiators, a small cold drive and gold electronic-warfare seams */
morningstar(k){const L=HULL_LEN[k],P=[],w={corvette:4.6,frigate:5.8,destroyer:7,arsenal:8,cruiser:12,player:7.2}[k],h=L*.065+.8,t=-L/2,n=L/2,wing=k==='cruiser'||k==='arsenal';
 const sh=n-L*.38,wd=t+L*.3;
 P.push(['x',symN([[0,n],[w*.55,sh],[w,wd],[w*.62,t+1.2],[w*.25,t]]),h,.25,0,0,0]);
 P.push(A(['x',symN([[0,n-L*.12],[w*.36,sh-L*.04],[w*.5,wd+L*.02],[w*.28,t+L*.12]]),h*.45,.12,0,h*.58,0],'a'));
 const seam=(x1,z1,x2,z2,y)=>{const len=hypot(x2-x1,z2-z1);P.push(['l',.22,.2,len,(x1+x2)/2,y,(z1+z2)/2,0xffd98a,atan2(x2-x1,z2-z1)])};
 for(const sd of[-1,1]){seam(0,n-.6,sd*w*.55,sh,h/2+.02);seam(sd*w*.55,sh,sd*w,wd,h/2+.02)}seam(0,n-L*.14,0,t+L*.2,h*.82);
 bell(P,0,t+.6,w*.12+.5,1.4,8);if(L>=38){bell(P,-w*.3,t+1.2,w*.08+.4,1.1,8);bell(P,w*.3,t+1.2,w*.08+.4,1.1,8)}
 for(const sd of[-1,1])P.push(['B',w*.35,.12,L*.16,sd*w*.68,-h*.3,t+L*.24]);
 P.push(['B',.14,2.4,.14,0,h+1,t+L*.48],['B',2.2,.12,.12,0,h+2,t+L*.48],['l',.3,.3,.3,0,h+2.25,t+L*.48,0xffd98a]);
 if(k==='frigate'||k==='player')for(const sd of[-1,1])P.push(['X',[[sd*w*.7,t+L*.5],[sd*w*1.15,t+L*.2],[sd*w*1.15,t+L*.08],[sd*w*.75,t+L*.28]],.3,.08,0,-h*.1,0]);
 if(wing){for(const sd of[-1,1])for(let i=0;i<(k==='arsenal'?4:2);i++)seam(sd*w*.25,t+L*(.32+i*.07),sd*w*.7,t+L*(.27+i*.07),h/2+.02);P.push(['b',w*.35,h*.5,L*.3,0,-h*.55,t+L*.45])}
 pdc(P,-w*.3,h*.55,t+L*.55,.8);pdc(P,w*.3,h*.55,t+L*.55,.8);
 return{parts:P,top:h*.9}},
/* Kronos Defence Group: the old Accord standard, built twice over. Two parallel strings of identical modules joined by
   trusses, a bridge block slung between them and a drive on each hull: from above, a ladder. Steel white, client livery, yellow caps */
kronos(k,o){const L=HULL_LEN[k],P=[],w={corvette:1.4,frigate:1.6,destroyer:1.9,arsenal:2,cruiser:2.7,player:2}[k],h=w*1.5,t=-L/2,n=L/2,gap=w*1.9,
 nm={corvette:2,frigate:3,destroyer:4,arsenal:4,cruiser:5,player:4}[k],s0=t+L*.12,b0=n-L*.1,mL=(b0-s0-(nm-1)*.5)/nm;
 for(const sd of[-1,1]){const x=sd*gap;
  for(let i=0;i<nm;i++){const z=s0+mL/2+i*(mL+.5);P.push(['b',w*2,h,mL,x,0,z],A(['B',w*1.6,.25,mL*.8,x,h/2+.13,z],'a'))}
  P.push(['b',w*2.2,h*1.1,L*.1,x,0,t+L*.07]);bell(P,x,t+L*.02,w*.75,L*.06);
  P.push(A(['f',w*.5,w,L*.1,x,0,b0+L*.05,4],'b'),['l',.4,.4,.4,x,0,n+.3,0xd8e8ff])}
 for(let i=0;i<=nm;i++){const z=s0+i*(mL+.5)-.25;P.push(['B',gap*2-w*2,.4,.4,0,h*.15,z],['B',gap*2-w*2,.4,.4,0,-h*.15,z])}
 P.push(['b',gap*1.1,h*.8,L*.16,0,h*.15,n-L*.28],A(['B',gap*.9,.25,L*.1,0,h*.15+h*.4+.13,n-L*.28],'a'),['l',gap*.7,.25,.4,0,h*.15,n-L*.2+.2,0xd8e8ff]);
 P.push(['b',gap*1.4,h*.7,L*.08,0,0,t+L*.13]);
 pdc(P,-gap,h*.55,s0+mL*.5,.85);pdc(P,gap,h*.55,s0+mL*.5,.85);if(nm>2){pdc(P,-gap,h*.55,b0-mL*.5,.85);pdc(P,gap,h*.55,b0-mL*.5,.85)}
 if(k==='arsenal')for(let i=0;i<nm-1;i++)P.push(['b',gap*.9,h*.5,mL*.6,0,-h*.1,s0+mL+i*(mL+.5)],['l',gap*.6,.22,mL*.3,0,h*.17,s0+mL+i*(mL+.5),0xb8d4ff]);
 if(k==='cruiser')for(const sd of[-1,1])for(const z of[.35,.6])P.push(['c',w*.55,w*.65,.8,sd*gap,h*.55+.3,t+L*z,8],['B',w*1.6,.35,.35,sd*(gap+w*.9),h*.7,t+L*z]);
 return{parts:P,top:h*.85}},
/* Jovian 4 Federation: broad. Tall flanks packed with launch cells, so every hull reads as a launcher before a warship; cruisers are carriers.
   Sea green, with sulphur-yellow cell hatches on the flank tops and a pale cyan prow */
jovian(k){const L=HULL_LEN[k],P=[],w={corvette:2.2,frigate:2.6,destroyer:3,arsenal:3.2,cruiser:4.2,player:3.2}[k],h=w*1.4,t=-L/2,n=L/2,carrier=k==='cruiser';
 const s0=t+2,rl=L*.16,c0=s0+rl+.4,c1=n-L*.2,cl=c1-c0,fw=w*({arsenal:1.25,cruiser:1.1}[k]||.95),fx=w*.6+fw/2;
 P.push(['b',w*1.2,h*.9,n-s0-L*.05,0,0,(s0+n-L*.05)/2]);P.push(['b',w*2.4,h*1.05,rl,0,0,s0+rl/2]);bell(P,0,s0,w*.85,L*.07);if(L>=38){bell(P,-w*.8,s0,w*.5,L*.05);bell(P,w*.8,s0,w*.5,L*.05)}
 for(const sd of[-1,1])P.push(['B',w*.9,h*.5,rl*.7,sd*(w*1.2+w*.45),0,s0+rl/2]);
 const rows=k==='corvette'?2:3,cols=clamp(Math.round(cl/4),2,7);
 for(const sd of[-1,1]){P.push(['b',fw,h*1.25,cl,sd*fx,0,(c0+c1)/2],A(['B',fw*.92,.25,cl*.94,sd*fx,h*.63+.13,(c0+c1)/2],'a'),A(['B',.25,h*.9,cl*.9,sd*(fx+fw/2+.05),0,(c0+c1)/2],'b'));for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)P.push(['l',fw/rows*.55,.22,cl/cols*.5,sd*fx+(r-(rows-1)/2)*fw/rows,h*.63+.3,c0+cl*(c+.5)/cols,0xffd040])}
 if(k==='arsenal')for(const sd of[-1,1]){P.push(['b',fw*.8,h,cl*.7,sd*(fx+fw*.9),0,(c0+c1)/2]);for(let c=0;c<cols-1;c++)P.push(['l',fw*.45,.22,cl*.7/(cols-1)*.5,sd*(fx+fw*.9),h*.5+.02,c0+cl*.15+cl*.7*(c+.5)/(cols-1),0xffd040])}
 if(carrier){P.push(['b',fx*2+fw,.5,cl*.55,0,h*.75,(c0+c1)/2+cl*.1],['l',fx*1.4,.2,.5,0,h*.8+.25,c1-cl*.05,0x9ff7ff],['l',.3,.2,cl*.4,0,h*.8+.25,(c0+c1)/2+cl*.1,0x9ff7ff])}
 P.push(A(['x',sym([[w*.6,n-L*.2],[w*1.1,n-L*.17],[w*.35,n]]),h*.85,.2,0,0,0],'b'));P.push(['B',.5,.5,L*.1,0,0,n+L*.02]);
 P.push(['b',w*.8,h*.4,L*.1,0,h*.65,s0+rl+L*.05]);pdc(P,0,h*.55,n-L*.24,.95);
 return{parts:P,top:h*.85}},
/* Terran Commonwealth: chunky. A long armoured, ribbed brick behind a wide hammerhead ram, with gun sponsons out on the
   flanks and a triple drive: from above, a T. Navy blue with white plates and red ID bands. Built in bulk */
terran(k){const L=HULL_LEN[k],P=[],w={corvette:2.2,frigate:2.6,destroyer:3.1,arsenal:3.2,cruiser:4.6,player:3.2}[k],h=w*1.5,t=-L/2,n=L/2;
 const s0=t+2,rl=L*.15,b0=n-L*.14,m0=s0+rl,mL=b0-m0;
 P.push(['b',w*2.8,h*1.05,rl,0,0,s0+rl/2]);bell(P,0,s0,w*.8,L*.07);for(const sd of[-1,1])bell(P,sd*w*1.05,s0+.3,w*.55,L*.06);
 P.push(['b',w*2.6,h*.9,mL,0,0,m0+mL/2]);const ribs=clamp(Math.round(mL/4.5),2,9);for(let i=0;i<=ribs;i++)P.push(['B',w*2.72,h*.98,.45,0,0,m0+mL*i/ribs]);
 P.push(['b',w*1.6,h*.3,mL*.55,0,h*.6,m0+mL*.4]);
 P.push(A(['b',w*4.8,h*1.1,L*.1,0,0,b0+L*.05],'a'),A(['x',sym([[w*2.4,b0+L*.1],[w*1.7,n],[w*.9,n+L*.02]]),h*.8,.25,0,0,0],'a'));
 for(const sd of[-1,1])P.push(['l',.6,h*.7,L*.06,sd*w*2.38,0,b0+L*.05,0xe04848]);
 P.push(['l',w*4.6,.3,.5,0,h*.56,b0+L*.02,0xe04848]);
 const tur=k==='corvette'?1:k==='cruiser'?3:2;for(let i=0;i<tur;i++){const z=m0+mL*(i+.6)/(tur+.2);for(const sd of[-1,1])P.push(['b',w*.8,h*.6,L*.08,sd*(w*1.3+w*.35),0,z],['c',w*.4,w*.45,.8,sd*(w*1.3+w*.45),h*.3+.4,z,8],['B',w*1.2,.35,.35,sd*(w*1.3+w*1.2),h*.3+.6,z])}
 P.push(A(['B',w*.9,.25,mL*.3,0,h*.45+.13,m0+mL*.78],'a'));
 if(k==='arsenal')for(let i=0;i<4;i++)P.push(['l',w*1.2,.22,mL*.1,0,h*.45+.1,m0+mL*(.1+i*.15),0xffc890]);
 P.push(['b',w*.9,h*.45,L*.1,0,h*.8,m0+mL*.12],['l',w*.7,.25,.35,0,h*1.04,m0+mL*.17,0xffc890]);
 return{parts:P,top:h*.85}},
/* Belt Free Clans: chunkiest and irregular. A hollowed asteroid with welded salvage plates, mismatched drives, a mass driver and a rust banner. No two classes alike */
belt(k){const L=HULL_LEN[k],P=[],R=seeded(KINDS.indexOf(k)*977+31),w={corvette:4,frigate:5,destroyer:6.2,arsenal:6.6,cruiser:9,player:6.2}[k],t=-L/2,n=L/2,rng=(a,b)=>a+R()*(b-a);
 const lumps=clamp(Math.round(L/8),3,7);for(let i=0;i<lumps;i++){const z=t+L*(.24+.52*i/max(1,lumps-1)),s=w*rng(.75,1.05);P.push(['r',s*rng(.9,1.2),s*rng(.65,.85),s*rng(.9,1.25),rng(-w*.2,w*.2),rng(-.4,.4),z])}
 for(let i=0;i<lumps+1;i++){const z=t+L*rng(.2,.8),sd=R()<.5?-1:1;P.push(['B',w*rng(.6,1),.35,w*rng(.7,1.2),sd*w*rng(.3,.6),w*rng(.45,.6),z,0,rng(-.5,.5)])}
 bell(P,-w*.35,t+L*.12,w*.45,L*.07,7);bell(P,w*.4,t+L*.16,w*.3,L*.05,5);
 const md=L*({corvette:.4,cruiser:.55}[k]||.5);P.push(['B',.9,.9,md,w*.35,w*.55,n-md/2+L*.12],['C',.9,.9,1.2,w*.35,w*.55,n+L*.12,6]);
 P.push(['B',.25,w*1.1,.25,-w*.35,w*.95,t+L*.3],['l',.15,w*.5,L*.12,-w*.35,w*1.25,t+L*.3-L*.06,0xc4572a]);
 if(k==='arsenal'||k==='cruiser')for(let i=0;i<(k==='cruiser'?3:2);i++)P.push(['b',w*.7,w*.5,L*.12,(i%2?-1:1)*w*.9,0,t+L*(.35+i*.18),0,rng(-.3,.3)],['l',w*.5,.22,.4,(i%2?-1:1)*w*.9,w*.27,t+L*(.35+i*.18),0xffb347]);
 if(k==='cruiser')P.push(['r',w*.7,w*.5,w*.8,-w*.9,0,t+L*.7]);
 pdc(P,-w*.25,w*.5,t+L*.55,.9);
 return{parts:P,top:w*.55}}
};
const DESIGN_CACHE={};
function shipDesign(kind,fid,opt){const key=fid+':'+kind+(fid==='kronos'?':'+((opt&&opt.livery)||0):'');if(!DESIGN_CACHE[key])DESIGN_CACHE[key]=DESIGNS[fid](kind,opt);return DESIGN_CACHE[key]}
