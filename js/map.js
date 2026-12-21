'use strict';
/* ---------- war map screen ---------- */
const SVGNS='http://www.w3.org/2000/svg';
function sv(tag,attrs,parent){const e=document.createElementNS(SVGNS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e}
function txt(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
/* The map is a schematic of the real orbits: every planet keeps its true angle round the Sun, so you can watch it
   move turn by turn, but the orbit sizes are evened out, each planet's moons sit in a neat ring round it, and
   crowded systems are nudged apart along their orbits so nothing overlaps. Lanes still come from the true orbits. */
/* straight top-down: orbits are true circles round the Sun */
const MW=800,MH=800,MAPC={x:400,y:400},SQ=1;
const DR={mercury:44,venus:74,earth:110,mars:152,vesta:194,ceres:194,pallas:194,jupiter:244,saturn:296,uranus:336,neptune:368};
const SYS_R={earth:30,mars:30,jupiter:44,saturn:38,uranus:22,neptune:22};
const worldR=id=>5+(ARENAS[id]?ARENAS[id].r:120)/36;
const LAYOUT={};
function mapLayout(turn){if(LAYOUT[turn])return LAYOUT[turn];const B=[];
 for(const k in ORB){const o=ORB[k],moons=Object.keys(MOONS).filter(m=>MOONS[m].p===k&&MOONS[m].trojan===undefined).sort((p,q)=>MOONS[p].r-MOONS[q].r);
  B.push({k,th:o.a+o.w*(turn-1),dr:DR[k],r:(moons.length?SYS_R[k]+worldR(moons[0]):max(o.gas?o.s:0,NODES[k]?worldR(k):0))+12,moons})}
 B.push({k:'l5',th:ORB.earth.a+ORB.earth.w*(turn-1)+MOONS.l5.trojan,dr:DR.earth,r:worldR('l5')+12,moons:[]});
 const P=b=>[MAPC.x+b.dr*cos(b.th),MAPC.y+b.dr*sin(b.th)*SQ];
 for(let it=0;it<120;it++){let moved=false;
  for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j],[ax,ay]=P(a),[bx,by]=P(b),d=hypot(ax-bx,ay-by),need=a.r+b.r;if(d>=need)continue;moved=true;
   const push=(x,o,st)=>{const t0=x.th;let best=t0,bd=-1;for(const sg of[-1,1]){x.th=t0+sg*st;const[px,py]=P(x),[qx,qy]=P(o),dd=hypot(px-qx,py-qy);if(dd>bd){bd=dd;best=x.th}}x.th=best};
   const st=(need-d)*.35+.5;push(a,b,st/a.dr);push(b,a,st/b.dr)}
  if(!moved)break}
 const pos={},sys={};
 for(const b of B){const[x,y]=P(b);sys[b.k]={x,y,th:b.th,r:b.r,dr:b.dr,moons:b.moons};if(NODES[b.k])pos[b.k]=[x,y];
  if(b.moons.length){const M0=MOONS[b.moons[0]],rot=M0.a+M0.w*(turn-1);b.moons.forEach((m,i)=>{const a=rot+i*TAU/b.moons.length;pos[m]=[x+SYS_R[b.k]*cos(a),y+SYS_R[b.k]*sin(a)]})}}
 return LAYOUT[turn]={pos,sys}}

function openMap(){const c=CAMP;if(!c)return;S.state='title';if(c.sel&&!NODES[c.sel])c.sel=null;if(c.selF&&!fleetById(c,c.selF))c.selF=null;
 if(!c.selF&&playerFleet(c))c.selF=playerFleet(c).id;if(!c.focus)c.focus='fleet';
 if(!c.sel){const pf=playerFleet(c);c.sel=pf&&(pf.at||pf.tr&&pf.tr.to)||null}
 drawMap();drawSide();show('s-map');$('s-map').scrollTop=0;
 {const sc=$('m-scroll'),p=c.sel&&mapLayout(c.turn).pos[c.sel];if(sc.scrollWidth>sc.clientWidth+4&&p)sc.scrollLeft=p[0]/MW*sc.scrollWidth-sc.clientWidth/2}
 let seenHelp=null;try{seenHelp=localStorage.getItem(HELP_KEY)}catch(e){}if(!seenHelp)mapHelp(true);else mapHelp(false)}
/* portraits load from portraits/<id>.webp (or .png); until a file exists, a silhouette in the faction colour stands in */
const NO_PORT=new Set();
function silhouette(col){const s=document.createElementNS(SVGNS,'svg');s.setAttribute('viewBox','0 0 40 40');s.innerHTML=`<rect width="40" height="40" fill="#0b1220"/><circle cx="20" cy="15" r="7.5" fill="${col}" opacity=".6"/><path d="M5 40c1.5-10 7.5-14.5 15-14.5S33.5 30 35 40z" fill="${col}" opacity=".6"/>`;return s}
function portraitEl(ch,size){const F=FACTIONS[ch.f],w=document.createElement('span');w.className='m-port'+(ch.alive?'':' dead');w.style.width=w.style.height=size+'px';w.style.borderColor=F.css;w.title=charName(ch);
 const pi=portImg(ch);if(NO_PORT.has(pi))w.append(silhouette(F.css));else{const img=new Image();img.alt='';img.decoding='async';let tried=0;img.onerror=()=>{if(!tried++){img.src=`portraits/${pi}.png`;return}NO_PORT.add(pi);img.replaceWith(silhouette(F.css))};img.src=`portraits/${pi}.webp`;w.append(img)}return w}
/* a commander's card at the start of a battle they are in */
function showCmdr(ch,line){const c=$('cmdr-card');if(!c||!ch)return;c.textContent='';c.style.borderColor=FACTIONS[ch.f].css;const t=document.createElement('div');t.append(txt('b',charName(ch)),txt('small',line));c.append(portraitEl(ch,84),t);c.hidden=false;c.classList.remove('out');clearTimeout(c._t);c._t=setTimeout(()=>{c.classList.add('out');setTimeout(()=>c.hidden=true,600)},4800)}
function cmdRow(c,fl){const ch=fl.cmd&&c.chars&&c.chars[fl.cmd],r=document.createElement('div');r.className='m-cmd';
 if(fl.pl&&!ch){r.append(txt('span','You command this fleet\'s flagship.','note'));return r}if(!ch)return null;
 const ga=c.lead[fl.f].ga===ch.id,t=document.createElement('div');t.append(txt('b',charName(ch)),txt('div',(ga?`Grand Admiral of the ${FACTIONS[fl.f].name}`:'Fleet commander')+(ch.player?' (you)':''),'note'));r.append(portraitEl(ch,72),t);return r}
const threatAt=(c,id)=>c.owners[id]===c.fac&&inbound(c,id,c.fac).length>0;
const selFleet=c=>c.selF&&fleetById(c,c.selF);
function refreshMap(){saveCampaign();drawMap();drawSide()}
/* first-visit explainer; the ? button brings it back */
const HELP_KEY='fleetMapHelp3';
function mapHelp(on){const h=$('m-help');h.hidden=!on;if(on&&CAMP){const F=FACTIONS[CAMP.fac],y=$('mh-you');y.textContent=`ringed in ${F.adj} colours`;y.style.color=F.css}}
$('m-helpbtn').onclick=()=>mapHelp($('m-help').hidden);
$('m-helpok').onclick=()=>{mapHelp(false);try{localStorage.setItem(HELP_KEY,'1')}catch(e){}};
/* a point in the orbital plane drawn on the schematic: true angle, orbit radius squeezed the way the map squeezes orbits */
const DRK=[[0,0],[52,44],[85,74],[122,110],[165,152],[210,194],[282,244],[352,296],[418,336],[468,368],[560,396]];
function dispOf([x,y]){const r=hypot(x,y),a=Math.atan2(y,x);let d=DRK[DRK.length-1][1];for(let i=1;i<DRK.length;i++)if(r<=DRK[i][0]){const[r0,d0]=DRK[i-1],[r1,d1]=DRK[i];d=d0+(d1-d0)*(r-r0)/(r1-r0);break}return[MAPC.x+d*cos(a),MAPC.y+d*sin(a)*SQ]}
function drawMap(){const c=CAMP,svg=$('m-svg');svg.textContent='';const T0=c.turn,L=mapLayout(T0),at=id=>L.pos[id];
 const defs=sv('defs',{},svg),gr=sv('radialGradient',{id:'sunG'},defs);sv('stop',{offset:'0','stop-color':'#fff4d0'},gr);sv('stop',{offset:'.3','stop-color':'#ffb44a','stop-opacity':'.85'},gr);sv('stop',{offset:'1','stop-color':'#ff7a20','stop-opacity':'0'},gr);
 {const wg=sv('radialGradient',{id:'wreckG'},defs);sv('stop',{offset:'0','stop-color':'#c8b8a0','stop-opacity':'.28'},wg);sv('stop',{offset:'1','stop-color':'#c8b8a0','stop-opacity':'0'},wg)}
 const grad=(id,c1,c2)=>{const g=sv('radialGradient',{id,cx:'.35',cy:'.35'},defs);sv('stop',{offset:'0','stop-color':c1},g);sv('stop',{offset:'1','stop-color':c2},g);return`url(#${id})`};
 const sel=c.sel&&NODES[c.sel]?c.sel:null,mine=id=>c.owners[id]===c.fac,SF=selFleet(c),cmd=SF&&SF.at&&commands(c,SF)&&!c.pending&&c.focus==='fleet',RT=cmd?routes(c,SF):[],front=new Set(RT.map(r=>r.to)),placed=[];
 const L1=sv('g',{},svg),L2=sv('g',{},svg),L3=sv('g',{},svg),L4=sv('g',{},svg),L5=sv('g',{},svg);
 /* the Sun, orbits and the belt */
 sv('circle',{cx:MAPC.x,cy:MAPC.y,r:36,fill:'url(#sunG)'},L1);sv('circle',{cx:MAPC.x,cy:MAPC.y,r:10,fill:'#fff6d8'},L1);sv('text',{x:MAPC.x,y:MAPC.y+24,'text-anchor':'middle',class:'m-zone'},L1).textContent='SUN';placed.push([MAPC.x-24,MAPC.y-12,MAPC.x+24,MAPC.y+28]);
 const seen=new Set();for(const k in ORB){const r=DR[k];if(seen.has(r))continue;seen.add(r);const belt=k==='vesta'||k==='ceres'||k==='pallas';
  sv('ellipse',{cx:MAPC.x,cy:MAPC.y,rx:r,ry:r*SQ,fill:'none',stroke:belt?'rgba(200,175,130,.08)':'rgba(140,170,210,.12)','stroke-width':belt?12:1},L1)}
 {const bn=['vesta','ceres','pallas'].map(id=>L.sys[id].th);let best=-Math.PI/2,bd=-1;for(let a=-PI;a<PI;a+=PI/12){const d=min(...bn.map(t=>abs(Math.atan2(sin(a-t),cos(a-t)))));if(d>bd){bd=d;best=a}}
  const x=MAPC.x+DR.ceres*cos(best),y=MAPC.y+DR.ceres*sin(best)*SQ+4;sv('text',{x,y,'text-anchor':'middle',class:'m-zone'},L1).textContent='ASTEROID BELT';placed.push([x-55,y-11,x+55,y+3])}
 /* planet systems: a faint ring for the moons, the gas giant itself, its name, and which way it is moving */
 for(const k in L.sys){const s=L.sys[k],o=ORB[k];if(!o)continue;
  {const a=s.th+(s.r-4)/s.dr,ax=MAPC.x+s.dr*cos(a),ay=MAPC.y+s.dr*sin(a)*SQ,tx=-sin(a),ty=cos(a)*SQ,tl=hypot(tx,ty),ux=tx/tl,uy=ty/tl;
   sv('path',{d:`M${ax-ux*4-uy*4} ${ay-uy*4+ux*4} L${ax+ux*3} ${ay+uy*3} L${ax-ux*4+uy*4} ${ay-uy*4-ux*4}`,fill:'none',stroke:'rgba(200,220,255,.45)','stroke-width':1.6,'stroke-linecap':'round','stroke-linejoin':'round'},L1)}
  if(s.moons.length)sv('circle',{cx:s.x,cy:s.y,r:SYS_R[k],fill:'none',stroke:'rgba(150,180,220,.16)','stroke-dasharray':'2 3'},L1);
  if(o.gas){if(o.ring)sv('ellipse',{cx:s.x,cy:s.y,rx:o.s*1.75,ry:o.s*.5,fill:'none',stroke:'rgba(232,216,168,.5)','stroke-width':2.5},L1);sv('circle',{cx:s.x,cy:s.y,r:o.s*.8,fill:grad('g-'+k,o.col[0],o.col[1])},L1);
   for(let i=-1;i<=1;i++)sv('line',{x1:s.x-o.s*.7,y1:s.y+i*o.s*.28,x2:s.x+o.s*.7,y2:s.y+i*o.s*.28,stroke:'rgba(0,0,0,.18)','stroke-width':1.6},L1);
   placed.push([s.x-o.s*.8,s.y-o.s*.8,s.x+o.s*.8,s.y+o.s*.8]);
   const ly=s.y+SYS_R[k]+worldR(s.moons[0])+22,w=k.length*9;sv('text',{x:s.x,y:ly,'text-anchor':'middle',class:'m-zone'},L1).textContent=k.toUpperCase();placed.push([s.x-w/2,ly-11,s.x+w/2,ly+3])}}
 /* wreck fields: shards of hull on the sunward-left of a world, more and brighter the bigger the field.
    Each world's shards are seeded from its id so they hold still between redraws. */
 for(const id in NODES){const n=wreckAt(c,id);if(!n)continue;const[x,y]=at(id),R=worldR(id),k=clamp(Math.ceil(n/2),3,14),op=.4+.6*min(1,n/12),g=sv('g',{class:'m-wreck',opacity:op.toFixed(2)},L2);
  let sd=0;for(const ch of id)sd=(sd*31+ch.charCodeAt(0))>>>0;const R1=()=>(sd=(sd*1103515245+12345)>>>0)/4294967296;
  const sp=10+min(n,20)*.5,hx=x-R-6-sp*.45;sv('ellipse',{cx:hx,cy:y,rx:sp*.75+4,ry:R*.9+6,fill:'url(#wreckG)'},g);
  for(let i=0;i<k;i++){const a=PI*(.7+.6*(i+R1()*.8)/k),d=R+7+R1()*sp,sx=x+d*cos(a),sy=y+d*sin(a),s=2.6+R1()*2.8,r=R1()*360,hot=i%3===0&&n>=4;
   sv('path',{d:`M${-s} ${-s*.4} L${s} ${-s*.8} L${s*.3} ${s*.9} L${-s*.6} ${s*.5}Z`,transform:`translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${r.toFixed(0)})`,fill:hot?'#ff9a50':'#b4bac4',stroke:'#05070c','stroke-width':.6},g)}
  placed.push([x-R-7-sp,y-R*.9-8,x-R*.5,y+R*.9+8])}
 /* battles this turn */
 const fpos=fl=>fl.at?at(fl.at):dispOf(truePos(c,fl,T0));
 if(c.pending)for(const b of c.pending.battles){if(b.done)continue;let x,y,R;if(b.deep){const ps=b.fls.map(i=>fleetById(c,i)).filter(Boolean).map(fpos);if(!ps.length)continue;x=ps.reduce((a,p)=>a+p[0],0)/ps.length;y=ps.reduce((a,p)=>a+p[1],0)/ps.length;R=16}else{[x,y]=at(b.node);R=worldR(b.node)+15}sv('circle',{cx:x,cy:y,r:R,class:'m-battle'},L3)}
 /* contacts: hostile fleets close together in deep space */
 for(const k of c.contacts||[]){const a=fleetById(c,k.a),b=fleetById(c,k.b);if(!a||!b||!seenBy(c,a,c.fac)||!seenBy(c,b,c.fac))continue;const[ax,ay]=fpos(a),[bx,by]=fpos(b);sv('line',{x1:ax,y1:ay,x2:bx,y2:by,class:'m-contact'},L3)}
 /* worlds */
 for(const id in NODES){const n=NODES[id],o=c.owners[id],F=FACTIONS[o],A=ARENAS[id]||{},[x,y]=at(id),R=worldR(id),you=o===c.fac,
   g=sv('g',{class:'m-node'+(sel===id?' sel':'')+(you?' mine':''),tabindex:0,role:'button','aria-label':`${n.name}, held by the ${you?'you':F.name}, garrison ${c.gar[id]}`+(wreckAt(c,id)?', wreck field':'')+(sawAt(c,id,0)?', BUZZSAW here':'')+(threatAt(c,id)?', under threat':front.has(id)?`, ${SF.name} can reach it in ${RT.find(r=>r.to===id).t} turns`:''),transform:`translate(${x.toFixed(1)} ${y.toFixed(1)})`},L4);
  sv('circle',{r:R+16,fill:'transparent'},g);
  sv('circle',{r:R+(you?8:6),fill:F.css,'fill-opacity':you?.28:.16},g);
  if(cmd&&SF.order===id)sv('circle',{r:R+8,class:'m-target on'},g);else if(threatAt(c,id))sv('circle',{r:R+11,class:'m-threat'},g);
  if(sel===id)sv('circle',{r:R+5,fill:'none',stroke:'#fff','stroke-width':2},g);
  sv('circle',{r:R,fill:grad('b-'+id,(A.col||['#888'])[0],(A.col||['#888','#222'])[1]||'#222'),stroke:F.css,'stroke-width':you?3.4:2.6},g);
  if(n.home)sv('path',{d:'M0 -5 L1.5 -1.5 L5 -1.3 L2.3 1 L3.2 4.7 L0 2.6 L-3.2 4.7 L-2.3 1 L-5 -1.3 L-1.5 -1.5Z',fill:'#fff',stroke:'#000','stroke-width':.6},g);
  if(n.ruin)sv('path',{d:'M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5',stroke:'#fff','stroke-width':1.6},g);
  for(let i=0;i<c.gar[id];i++)sv('rect',{x:-(c.gar[id]*5-1)/2+i*5,y:R+4,width:3.5,height:3.5,fill:F.css},g);
  placed.push([x-R-2,y-R-2,x+R+2,y+R+9]);
  if(threatAt(c,id)){const w=sv('text',{x:-R-11,y:-R+3,class:'m-bang'},g);w.textContent='!'}
  if(front.has(id)){const r=RT.find(r=>r.to===id),w=sv('text',{x:0,y:R+17,'text-anchor':'middle',class:'m-eta'},g);w.textContent=r.t?`${r.t}t`+(r.wait+1<r.t?`\u00b7${r.wait+1}w`:''):'now';placed.push([x-18,y+R+6,x+18,y+R+19])}
  const pick=()=>{if(front.has(id)){SF.order=SF.order===id?null:id;if(SF.order)SF.auto=false}c.sel=id;c.focus=front.has(id)?'fleet':'world';refreshMap()};g.addEventListener('click',pick);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}})}
 /* fleets: tags beside the world they are at, or on the line they are travelling */
 const tag=(fl,x,y,label)=>{const F=FACTIONS[fl.f],w=label.length*6+10,g=sv('g',{class:'m-fleet'+(SF===fl?' sel':'')+(fl.pl?' pl':''),transform:`translate(${(x-w/2).toFixed(1)} ${(y-7).toFixed(1)})`,tabindex:0,role:'button','aria-label':`${F.adj} ${fl.name}, ${fl.ships.length} ships`+(fl.hire?`, on contract to the ${FACTIONS[fl.hire.by].name}`:'')},L5);
  sv('rect',{width:w,height:14,rx:3,fill:F.css,stroke:fl.pl||SF===fl?'#fff':fl.hire?FACTIONS[fl.hire.by].css:'#05070c','stroke-width':fl.pl||SF===fl||fl.hire?2:1,'stroke-dasharray':fl.hire&&SF!==fl?'4 2':'none'},g);sv('text',{x:w/2,y:10.5,'text-anchor':'middle',class:'m-ftxt'},g).textContent=label;
  placed.push([x-w/2,y-7,x+w/2,y+7]);const pick=e=>{e.stopPropagation();c.selF=fl.id;c.focus='fleet';refreshMap()};g.addEventListener('click',pick);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(e)}})};
 const here={};for(const fl of c.fleets)if(fl.at)(here[fl.at]=here[fl.at]||[]).push(fl);
 for(const id in here){const[x,y]=at(id),R=worldR(id),list=here[id].sort((a,b)=>(sideOf(b)===c.fac)-(sideOf(a)===c.fac));list.forEach((fl,i)=>{const lab=String(fl.ships.length+(fl.pl?1:0));tag(fl,x+R+13+(i%3)*19,y-R-4+Math.floor(i/3)*16,lab)});
  for(const fl of list)if(fl.order&&sideOf(fl)===c.fac){const[bx,by]=at(fl.order);sv('line',{x1:x,y1:y,x2:bx,y2:by,stroke:FACTIONS[fl.f].css,'stroke-width':2.4,'stroke-dasharray':'6 4',class:'m-route'},L3)}}
 for(const fl of c.fleets)if(fl.tr&&seenBy(c,fl,c.fac)){const[x,y]=fpos(fl),known=targetKnown(c,fl,c.fac),col=FACTIONS[fl.f].css;
  if(known){const[bx,by]=at(fl.tr.to),hot=sideOf(fl)===c.fac||c.owners[fl.tr.to]===c.fac;sv('line',{x1:x,y1:y,x2:bx,y2:by,stroke:col,'stroke-width':hot?2:1.2,'stroke-opacity':hot?.85:.45,'stroke-dasharray':'3 4',class:'m-route'},L3)}
  const left=fl.tr.arr-c.turn,n=fl.ships.length+(fl.pl?1:0);tag(fl,x,y,known?`${n} \u203a ${left<=0?'now':left+'t'}`:`${n} \u203a ?`)}
 /* BUZZSAW: a toothed red disc with its strength, at a world or on its way to one */
 if(sawUp(c)){const z=c.saw;let x,y;if(z.at){const[wx,wy]=at(z.at),R=worldR(z.at);x=wx-R-13;y=wy-R-9}else[x,y]=dispOf(truePos(c,z,T0));
  if(z.tr){const[bx,by]=at(z.tr.to);sv('line',{x1:x,y1:y,x2:bx,y2:by,class:'m-sawroute'},L3)}
  const left=z.tr?max(0,z.tr.arr-c.turn):0,label=`SAW ${z.pow}`+(z.tr?` \u203a ${left?left+'t':'now'}`:''),w=label.length*6+8,
   g=sv('g',{class:'m-saw'+(c.focus==='saw'?' sel':''),transform:`translate(${x.toFixed(1)} ${y.toFixed(1)})`,tabindex:0,role:'button','aria-label':`BUZZSAW, strength ${z.pow}, `+(z.at?`at ${NODES[z.at].name}`:`heading for ${NODES[z.tr.to].name}`)},L5);
  let d='';for(let i=0;i<20;i++){const a=i*PI/10,r=i%2?6.2:9.5;d+=(i?'L':'M')+(r*cos(a)).toFixed(1)+' '+(r*sin(a)).toFixed(1)}sv('path',{d:d+'Z',class:'m-sawdisc'},g);sv('circle',{r:3,fill:'#05070c'},g);
  sv('rect',{x:11,y:-7,width:w,height:14,rx:3,class:'m-sawtag'},g);sv('text',{x:11+w/2,y:3.5,'text-anchor':'middle',class:'m-ftxt'},g).textContent=label;placed.push([x-10,y-10,x+11+w,y+10]);
  const pick=e=>{e.stopPropagation();c.focus='saw';refreshMap()};g.addEventListener('click',pick);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(e)}})}
 /* names last, placed where they do not cover anything */
 const ids=Object.keys(NODES).sort((a,b)=>(b===sel)-(a===sel)||mine(b)-mine(a));
 for(const id of ids){const n=NODES[id],[x,y]=at(id),R=worldR(id),w=n.name.length*6.2+4,cand=[[0,-R-7],[0,R+21],[R+6+w/2,4],[-R-6-w/2,4],[R+2+w/2,-R-4],[-R-2-w/2,-R-4],[R+2+w/2,R+14],[-R-2-w/2,R+14],[0,-R-19],[0,R+33]];let pk=cand[0],pc=1e9;
  for(const[cx,cy]of cand){const b=[x+cx-w/2,y+cy-10,x+cx+w/2,y+cy+2];if(b[0]<2||b[2]>MW-2||b[1]<2||b[3]>MH-2)continue;let cost=0;for(const q of placed)cost+=max(0,min(b[2],q[2])-max(b[0],q[0]))*max(0,min(b[3],q[3])-max(b[1],q[1]));if(cost<pc-.5){pc=cost;pk=[cx,cy]}if(!cost)break}
  placed.push([x+pk[0]-w/2,y+pk[1]-10,x+pk[0]+w/2,y+pk[1]+2]);const t=sv('text',{x:x+pk[0],y:y+pk[1],'text-anchor':'middle',class:'m-lbl'+(mine(id)?' mine':'')+(sel===id?' sel':'')},L4);t.textContent=n.name}}
function drawSide(){const c=CAMP,me=FACTIONS[c.fac],role=roleOf(c),pf=playerFleet(c);{const k=document.querySelector('.k-you');if(k)k.style.borderColor=me.css}
 $('m-title').textContent=c.over==='won'?'The war is won':c.over==='lost'?'The war is lost':`War map: turn ${c.turn}`;
 $('m-sub').textContent=`${me.name} holds ${held(c,c.fac)} of 20 worlds. Hold ${WIN_HOLD} to win the war.`;
 {const ri=rankOf(c),m=meritOf(c),nx=RANK_AT[ri+1];const meCh=c.lead&&c.chars[c.lead[c.fac].ga];$('m-rank').textContent=(meCh&&meCh.player?`You are ${charName(meCh)}, Grand Admiral`:`${rankName(c,ri)} (${ROLE_NAME[role]})`)+` \u00b7 merit ${m}`+(nx?` / ${nx}: next, ${rankName(c,ri+1)}: ${RANK_UNLOCK[ri+1]}`:'');$('m-rank').title=MERIT_WHY[c.fac]}
 $('m-hull').textContent=`Hull ${Math.ceil(c.hull)} / ${CLS.player.hp} \u00b7 Scrap ${c.scrap}`+(role==='grand'?` \u00b7 Treasury ${c.cred[c.fac]}`:'');
 $('m-wait').disabled=!!c.pending||!!c.over;$('m-skip').hidden=!!c.pending||!!c.over;$('m-wait').textContent=c.pending?'Battles to fight':'End turn';
 const mv=$('m-moves');mv.textContent='';const btn=(label,fn,cls,dis)=>{const b=txt('button',label);if(cls)b.className=cls;b.disabled=!!dis;b.onclick=fn;return b};
 const chip=(label,col,on,fn)=>{const b=document.createElement('button'),d=document.createElement('i');d.style.background=col;b.append(d,label);if(on)b.className='on';b.onclick=fn;return b};
 const row=(cls,list)=>{const d=document.createElement('div');d.className='m-chips '+cls;for(const b of list)d.append(b);return d};
 if(c.over){mv.append(txt('h3',c.over==='won'?'Victory':'Defeat'),txt('p',c.over==='won'?`The ${me.name} controls the system after ${c.turn-1} turns, ${c.won} battles won and ${c.kills} kills.`:`The ${me.name} has been driven from the system.`,'note'),btn('Start a new campaign',()=>{newCampaign(S.pfac,S.prole);openMap()}))}
 else{
  mv.append(txt('p',role==='captain'?`You fly with ${pf?pf.name:'your fleet'}. Command decides where it goes; you fight the battles it ends up in.`:role==='admiral'?`You command ${pf?pf.name:'your fleet'}: its moves, ships and upgrades. The rest of the war is run by command.`:'You run the whole war: every fleet, the treasury, defences and battle cards.','note m-role'));
  if(c.pending){mv.append(txt('h3','Battles this turn'));const bl=document.createElement('div');bl.className='m-blist';
   c.pending.battles.forEach((b,i)=>{const r=document.createElement('div');r.className='m-brow'+(b.done?' done':'');const names=b.sides.map(s=>s.f==='saw'?'BUZZSAW':s.f===c.fac?'you':FACTIONS[s.f].adj);
    r.append(txt('b',b.deep?'Deep space':NODES[b.node].name),txt('span',` ${b.sides.length>2?b.sides.length+'-way: ':''}${names.join(' vs ')}`,'note'));
    if(b.done)r.append(txt('div',b.result||'Resolved','note'));
    else{const acts=document.createElement('div');acts.className='m-bact';let sel=null;
     if(b.play){const hand=role==='grand'&&!b.saw?c.cards[c.fac]:[];if(hand.length){sel=document.createElement('select');sel.append(new Option('No card',''));for(const k of new Set(hand))sel.append(new Option(`Play ${CARDS[k].name}`,k));acts.append(sel)}
      acts.append(btn('Fight it',()=>{audioInit();startFleetBattle(i,sel&&sel.value||null)}))}
     if(!b.must)acts.append(btn('Auto-resolve',()=>{autoBattle(c,b);if(!c.pending.battles.some(x=>!x.done&&x.play))resolvePending(c);refreshMap()},'ghost'));else acts.append(txt('span','Your fleet is in this one','note'));r.append(acts)}
    bl.append(r)});mv.append(bl);
   const mustLeft=c.pending.battles.some(b=>!b.done&&b.must);mv.append(btn(mustLeft?'Fight your battle first':'Auto-resolve the rest and finish the turn',()=>{resolvePending(c);refreshMap()},'ghost',mustLeft))}
  {const ks=(c.contacts||[]).map(k=>({k,a:fleetById(c,k.a),b:fleetById(c,k.b)})).filter(x=>x.a&&x.b&&(sideOf(x.a)===c.fac||sideOf(x.b)===c.fac));
   if(ks.length&&!c.pending){mv.append(txt('h3','Contacts in deep space'));for(const{k,a,b}of ks){const me=sideOf(a)===c.fac?a:b,o=me===a?b:a,r=document.createElement('div');r.className='m-brow';
    r.append(txt('b',me.name),txt('span',seenBy(c,o,c.fac)?` near the ${FACTIONS[o.f].adj} ${o.name} (strength ${Math.round(fleetPow(c,o))} vs ${Math.round(fleetPow(c,me))})`:' senses a hidden fleet nearby','note'));
    const acts=document.createElement('div');acts.className='m-bact';
    if(commands(c,me)&&!me.auto&&seenBy(c,o,c.fac)){const pick=k.pick[me.id]||'avoid';acts.append(btn('Engage',()=>{k.pick[me.id]='engage';refreshMap()},pick==='engage'?'':'ghost'),btn('Slip past',()=>{k.pick[me.id]='avoid';refreshMap()},pick==='avoid'?'':'ghost'),txt('span','If only one side engages, the other loses 1 or 2 turns getting away.','note'))}
    else acts.append(txt('span',seenBy(c,o,c.fac)?'Command decides whether to engage.':'You cannot target what you cannot see.','note'));r.append(acts);mv.append(r)}}}
  const thr=[];for(const id in NODES)if(c.owners[id]===c.fac)for(const fl of inbound(c,id,c.fac))thr.push({id,fl});
  const zt=sawUp(c)&&c.saw.tr&&sawYours(c,c.saw.tr.to)?c.saw.tr:null;
  if(thr.length||zt){mv.append(txt('h3','Incoming'));const chips=thr.sort((a,b)=>a.fl.tr.arr-b.fl.tr.arr).map(({id,fl})=>{const t=fl.tr.arr-c.turn;return chip(`${NODES[id].name} \u2190 ${FACTIONS[fl.f].adj} ${fl.ships.length} \u00b7 ${t<=0?'now':t+'t'}`,FACTIONS[fl.f].css,c.selF===fl.id,()=>{c.selF=fl.id;c.focus='fleet';c.sel=id;refreshMap()})});
   if(zt){const t=zt.arr-c.turn;chips.unshift(chip(`${NODES[zt.to].name} \u2190 BUZZSAW ${c.saw.pow} \u00b7 ${t<=0?'now':t+'t'}`,'#ff2850',c.focus==='saw',()=>{c.focus='saw';c.sel=zt.to;refreshMap()}))}
   mv.append(row('thr',chips))}
  const mineF=c.fleets.filter(x=>sideOf(x)===c.fac).sort((a,b)=>(b.pl|0)-(a.pl|0));
  mv.append(txt('h3',role==='grand'?'Your fleets':'Fleets of your navy'));
  mv.append(row('',mineF.map(fl=>{const where=fl.at?NODES[fl.at].name:`\u2192 ${NODES[fl.tr.to].name} ${max(0,fl.tr.arr-c.turn)}t`;return chip(`${fl.hire?'Kronos ':''}${fl.name}${fl.pl?' (you)':''} \u00b7 ${fl.ships.length+(fl.pl?1:0)} \u00b7 ${where}${fl.order?' \u2192 '+NODES[fl.order].name:''}`,FACTIONS[fl.f].css,c.selF===fl.id,()=>{c.selF=fl.id;c.focus='fleet';c.sel=fl.at||fl.tr.to;refreshMap()})})));
  if(role==='grand'){mv.append(txt('h3',`Treasury ${c.cred[c.fac]} \u00b7 +${Object.keys(c.owners).filter(i=>c.owners[i]===c.fac).reduce((a,i)=>a+incomeOf(i),0)} a turn`));
   const hand=c.cards[c.fac];mv.append(txt('p',hand.length?'Cards in hand: '+hand.map(k=>CARDS[k].name).join(', ')+'. Play one when you fight; auto-resolved battles use them for you.':'No battle cards in hand.','note'));
   mv.append(row('',Object.keys(CARDS).map(k=>{const b=btn(`${CARDS[k].name}: ${CARDS[k].cost}`,()=>{c.cred[c.fac]-=CARDS[k].cost;hand.push(k);refreshMap()},'',c.cred[c.fac]<CARDS[k].cost||hand.length>=3);b.title=CARDS[k].tip;return b})));
   if(c.fac!==HIRE_FAC)hirePanel(c,mv,btn)}}
 const info=$('m-info');info.textContent='';const F=selFleet(c);
 if(F&&c.focus==='fleet')fleetPanel(c,F,info,btn);else if(c.focus==='saw'&&sawUp(c))sawPanel(c,info);else if(c.sel)worldPanel(c,c.sel,info,btn,chip,row);
 const st=$('m-standing');st.textContent='';const tot=Object.keys(NODES).length;
 if(c.saw){const z=c.saw,r=document.createElement('div');r.className='m-row m-sawrow';const nm=txt('span','BUZZSAW');
  r.append(nm,txt('span',sawUp(c)?`strength ${z.pow} \u00b7 ${z.at?NODES[z.at].name:'\u2192 '+NODES[z.tr.to].name}`:z.risen?`broken; back in about ${max(1,z.down-c.turn)} turn${z.down-c.turn>1?'s':''}`:'not yet seen','note'));st.append(r)}
 for(const f of FAC_IDS.slice().sort((a,b)=>held(c,b)-held(c,a))){const n=held(c,f),r=document.createElement('div');r.className='m-row';const nm=txt('span',FACTIONS[f].name+(f===c.fac?' (you)':''));nm.style.color=FACTIONS[f].css;
  const bar=document.createElement('i');bar.style.width=(n/tot*100)+'%';bar.style.background=FACTIONS[f].css;const bw=document.createElement('span');bw.className='m-bar';bw.append(bar);r.append(nm,bw,txt('span',`${n} \u00b7 ${c.fleets.filter(x=>x.f===f).length} fl`));st.append(r)}
 if(c.lead){const box=document.createElement('div');box.className='m-leaders';for(const f of FAC_IDS){const ch=c.chars[c.lead[f].ga],d=document.createElement('div');d.className='m-leader'+(alive(c,f)?'':' out');const nm=txt('span',ch.player?'You':ch.name.split(' ').pop());nm.style.color=FACTIONS[f].css;d.append(portraitEl(ch,52),nm);d.title=`${charName(ch)}, ${FACTIONS[f].name}`;box.append(d)}st.prepend(txt('div','Grand Admirals','m-subh'),box)}
 const ul=$('m-news');ul.textContent='';for(const line of c.news)ul.append(txt('li',line))}
/* Kronos contracts: what you have hired and what is in port for hire */
function hirePanel(c,mv,btn){const mine=hiredBy(c,c.fac),avail=forHire(c),cr=c.cred[c.fac];if(!mine.length&&!avail.length&&!alive(c,HIRE_FAC))return;
 const h=txt('h3','Kronos contracts');h.style.color=FACTIONS[HIRE_FAC].css;mv.append(h);
 mv.append(txt('p',`Kronos rents out fleets for ${HIRE_TURNS} turns at a time. A hired fleet takes your orders and fights beside you, but will not attack Kronos, and worlds it takes alone go to Kronos. If your own fleets clash with Kronos, every contract you hold is torn up.`,'note'));
 if(kronosFoe(c,c.fac))mv.append(txt('p','Your fleets are fighting Kronos right now. A new contract would be torn up as soon as they meet.','m-sawnote'));
 const bx=document.createElement('div');bx.className='m-orders';
 for(const fl of mine){const p=hirePrice(c,fl),left=fl.hire.until-c.turn;bx.append(btn(`${fl.name} \u00b7 ${fl.ships.length} ships \u00b7 ${left} turn${left===1?'':'s'} left \u00b7 extend ${HIRE_TURNS} for ${p}`,()=>{extendHire(c,fl);refreshMap()},'ghost',cr<p||!!c.pending))}
 for(const fl of avail){const p=hirePrice(c,fl);bx.append(btn(`Hire the ${fl.name} at ${NODES[fl.at].name} \u00b7 ${fl.ships.length} ships, strength ${Math.round(fleetPow(c,fl))} \u00b7 ${p}`,()=>{if(hireFleet(c,c.fac,fl)){c.selF=fl.id;c.focus='fleet';c.sel=fl.at}refreshMap()},'ghost',cr<p||!!c.pending))}
 if(!avail.length)bx.append(txt('p',mine.length?'Kronos has no more fleets to rent out right now.':'No Kronos fleets are in port for hire right now.','note'));
 mv.append(bx)}
function sawPanel(c,info){const z=c.saw,h=txt('h3','BUZZSAW');h.style.color='#ff2850';
 info.append(h,txt('p','The rogue Ares warship AI. It roams the debris fields eating wrecks, and attacks every fleet it finds at a world, whoever they fly for. It never takes a world.','note'));
 info.append(txt('p',`Strength ${z.pow}. `+(z.at?`At ${NODES[z.at].name}.`:`Heading for ${NODES[z.tr.to].name}: ${z.tr.arr-c.turn<=0?'arrives this turn':`arrives in ${z.tr.arr-c.turn} turn${z.tr.arr-c.turn>1?'s':''}`}.`)));
 info.append(txt('p','It goes for the richest wreck field it can reach, and grows by eating it. Fleets that end a turn where it is must fight it. Break it and it goes dark for a few turns, then rises again from the wrecks.','note'))}
const shipsText=fl=>{const g=countKinds(fl.ships);return Object.entries(g).sort((a,b)=>POW[b[0]]-POW[a[0]]).map(([k,n])=>`${n} ${CLS[k].name.toLowerCase()}${n>1?'s':''}`).join(', ')||'no escorts'};
function fleetPanel(c,fl,info,btn){const F=FACTIONS[fl.f],own=sideOf(fl)===c.fac,side=sideOf(fl),cmd=commands(c,fl)&&!c.pending,role=roleOf(c);
 const h=txt('h3',fl.name);h.style.color=F.css;info.append(h,txt('p',`${F.name}${fl.pl?' \u00b7 your ship flies with this fleet':''}`,'note'));
 if(fl.hire){const E=FACTIONS[fl.hire.by],p=txt('p',`On contract to ${fl.hire.by===c.fac?"you":"the "+E.name} until turn ${fl.hire.until}.`);p.style.color=E.css;info.append(p)}
 info.append(txt('p',`${shipsText(fl)}${fl.pl?' and your ship':''}. Strength ${Math.round(fleetPow(c,fl))}, hull ${Math.round(fleetHp(c,fl)*100)}%.`));
 info.append(txt('p',`Upgrades: armour ${upg(fl,'armour')}, weapons ${upg(fl,'guns')}, engines ${upg(fl,'engines')}${upg(fl,'stealth')?', stealth drive':''}`,'note'));
 if(fl.tr){const t=fl.tr.arr-c.turn;info.append(txt('p',targetKnown(c,fl,c.fac)?`On its way from ${NODES[fl.tr.from].name} to ${NODES[fl.tr.to].name}: ${t<=0?'arrives this turn':`arrives on turn ${fl.tr.arr}, ${t} turn${t>1?'s':''} from now`}.`:`Travelling from ${NODES[fl.tr.from].name}. Its target is not known yet: it shows once the fleet has been underway 3 turns or is within 2 turns of arriving.`))}
 else info.append(txt('p',`At ${NODES[fl.at].name}${c.owners[fl.at]===side||c.owners[fl.at]===fl.f?'':' (hostile world)'}.`));
 {const r=cmdRow(c,fl);if(r)info.insertBefore(r,info.children[2]||null)}
 if(!own)return;
 if(fl.at&&!cmd){info.append(txt('p',role==='captain'||(role==='admiral'&&!fl.pl)?'Command decides where this fleet goes. Its orders take effect when you end the turn.':'Orders are locked while battles are fought.','note'));return}
 if(fl.at){info.append(txt('h3','Orders'));const all=routes(c,fl).sort((a,b)=>a.t-b.t),foe=all.filter(r=>c.owners[r.to]!==side),own=all.filter(r=>c.owners[r.to]===side),more=c.moreRoutes===fl.id,rs=more?foe.concat(own):foe.slice(0,6).concat(own.slice(0,3));if(fl.order&&!rs.some(r=>r.to===fl.order))rs.unshift(all.find(r=>r.to===fl.order));
  const box=document.createElement('div');box.className='m-orders';
  for(const r of rs){const o=c.owners[r.to],lab=`${NODES[r.to].name} \u00b7 ${r.t?r.t+' turn'+(r.t>1?'s':''):'this turn'}`+(r.wait+1<r.t?` (wait a turn: ${r.wait+1})`:'')+(o!==side?` \u00b7 ${FACTIONS[o].adj}, defence ${Math.round(defPow(c,r.to))}`:'')+(!fl.hire&&o===HIRE_FAC&&clientOf(c,side)?' \u00b7 ends your Kronos contracts':'');
   const b=btn(lab,()=>{fl.order=fl.order===r.to?null:r.to;fl.auto=false;c.sel=r.to;refreshMap()},fl.order===r.to?'on':'ghost');box.append(b)}
  box.append(btn(more?'Show fewer destinations':`Show all ${all.length} destinations`,()=>{c.moreRoutes=more?null:fl.id;drawSide()},'ghost'));
  box.append(btn('Hold here',()=>{fl.order=null;fl.auto=false;refreshMap()},!fl.order&&!fl.auto?'on':'ghost'));
  if(role==='grand')box.append(btn(fl.auto?'AI admirals run this fleet (tap to take over)':'Hand this fleet to the AI admirals',()=>{fl.auto=!fl.auto;fl.order=null;refreshMap()},fl.auto?'on':'ghost'));
  box.append(btn('Done: deselect this fleet',()=>{c.selF=null;c.focus='world';refreshMap()},'ghost'));
  info.append(box,txt('p','Or tap any world on the map: the labels show turns to get there (w = if you wait a turn). Moves happen when you end the turn.','note'));
  if(fl.hire){info.append(txt('p','Kronos refits its own ships. Hired fleets cannot be bought new ships or upgrades, and cannot sail to Kronos worlds while on contract.','note'));return}
  const yard=isYard(fl.at)&&c.owners[fl.at]===fl.f,grand=role==='grand',purse=grand?'treasury':'scrap',money=()=>grand?c.cred[c.fac]:c.scrap,pay=n=>{if(grand)c.cred[c.fac]-=n;else c.scrap-=n};
  if(yard){info.append(txt('h3',`Shipyard at ${NODES[fl.at].name} (pays from ${purse}: ${money()})`));const bx=document.createElement('div');bx.className='m-orders';
   for(const k of['corvette','frigate','destroyer','arsenal','cruiser']){if(k==='cruiser'&&rankOf(c)<3)continue;bx.append(btn(`Add a ${CLS[k].name.toLowerCase()}: ${SHIP_COST[k]}`,()=>{pay(SHIP_COST[k]);fl.ships.push(newShip(c,fl.f,k));refreshMap()},'ghost',fl.ships.length>=FLEET_MAX||money()<SHIP_COST[k]))}
   for(const k in UPG){const lv=upg(fl,k),mx=UPG[k].max,cost=upgCost(k,lv);bx.append(btn(lv>=mx?`${UPG[k].name}: ${mx>1?'max':'fitted'}`:`${UPG[k].name}${mx>1?' '+(lv+1):''}: ${cost} (${UPG[k].tip})`,()=>{pay(cost);fl.up[k]=lv+1;refreshMap()},'ghost',lv>=mx||money()<cost))}
   info.append(bx,txt('p',`Fleets hold up to ${FLEET_MAX} ships. Docked at your own worlds they repair each turn, faster at a shipyard.`,'note'))}
  else info.append(txt('p','New ships and upgrades are bought at your shipyard worlds (capitals, Luna Yards, Miranda Dark, Triton Deep).','note'))}}
function worldPanel(c,id,info,btn,chip,row){const n=NODES[id],o=c.owners[id],F=FACTIONS[o],role=roleOf(c);info.append(txt('h3',n.name));
 const own=txt('p','');const ob=txt('b',F.name);ob.style.color=F.css;own.append(o===c.fac?'Held by your navy, ':'Held by the ',ob,` \u00b7 garrison ${c.gar[id]} of ${capOf(id)}`+(c.def[id]?` \u00b7 ${c.def[id]} station${c.def[id]>1?'s':''}`:'')+` \u00b7 ${incomeOf(id)} credits a turn`+(isYard(id)?' \u00b7 shipyard':''));info.append(own);
 if(n.note)info.append(txt('p',n.note,'note'));
 if(sawUp(c)){const z=c.saw;if(z.at===id)info.append(txt('p','BUZZSAW is here. Any fleet that ends its turn here must fight it.','m-sawnote'));else if(z.tr&&z.tr.to===id){const t=z.tr.arr-c.turn;info.append(txt('p',`BUZZSAW is heading here: ${t<=0?'arrives this turn':`arrives in ${t} turn${t>1?'s':''}`}.`,'m-sawnote'))}}
 {const w=wreckAt(c,id);if(w){const t=wreckTurns(w);info.append(txt('p',`Wreck field: ${w>=12?'a heavy':w>=5?'a':'a thin'} drift of hulls from recent fighting (size ${w}). It clears in about ${t} turn${t>1?'s':''}.`,'note'))}}
 {const pf=selFleet(c);if(pf&&sideOf(pf)===c.fac&&pf.at&&pf.at!==id){const t=travelTurns(c,pf,pf.at,id,c.turn),w=travelTurns(c,pf,pf.at,id,c.turn+1);info.append(txt('p',`${pf.name} could reach it in ${t?t+' turn'+(t>1?'s':''):'this turn'}`+(w+1<t?`, or ${w+1} if it waits a turn for the orbits`:'')+'.','note'))}}
 const here=docked(c,id);if(here.length){info.append(txt('h3','Fleets here'));info.append(row('',here.map(fl=>chip(`${fl.name} \u00b7 ${FACTIONS[fl.f].adj}${fl.hire?` (for ${fl.hire.by===c.fac?'you':FACTIONS[fl.hire.by].adj})`:''} \u00b7 ${fl.ships.length+(fl.pl?1:0)}`,FACTIONS[fl.f].css,c.selF===fl.id,()=>{c.selF=fl.id;c.focus='fleet';refreshMap()})))) }
 const inc=c.fleets.filter(x=>x.tr&&x.tr.to===id&&targetKnown(c,x,c.fac));if(inc.length){info.append(txt('h3','On the way here'));info.append(row('',inc.map(fl=>chip(`${FACTIONS[fl.f].adj} ${fl.name} \u00b7 ${fl.ships.length} \u00b7 ${max(0,fl.tr.arr-c.turn)}t`,FACTIONS[fl.f].css,c.selF===fl.id,()=>{c.selF=fl.id;c.focus='fleet';refreshMap()}))))}
 info.append(txt('p',`Defence strength ${Math.round(defPow(c,id))}.`,'note'));
 if(role==='grand'&&o===c.fac&&!c.pending){const cr=c.cred[c.fac],bx=document.createElement('div');bx.className='m-orders';info.append(txt('h3',`Defences (treasury ${cr})`));
  bx.append(btn(`Fortify: garrison +1 for ${FORT_COST}`,()=>{c.cred[c.fac]-=FORT_COST;c.gar[id]++;refreshMap()},'ghost',c.gar[id]>=capOf(id)||cr<FORT_COST));
  bx.append(btn(`Build a defence station: ${STATION_COST}`,()=>{c.cred[c.fac]-=STATION_COST;c.def[id]++;refreshMap()},'ghost',c.def[id]>=STATION_MAX||cr<STATION_COST));
  if(isYard(id)){const cost=SHIP_COST.frigate+SHIP_COST.corvette;bx.append(btn(`Found a new fleet here: ${cost}`,()=>{c.cred[c.fac]-=cost;const fl=addFleet(c,c.fac,id,NEW_FLEET);c.selF=fl.id;c.focus='fleet';refreshMap()},'ghost',cr<cost))}
  info.append(bx)}}
function showResult(head,body,outcome){$('r-head').textContent=head;$('r-body').textContent=body;const c=CAMP;
 $('r-stats').textContent=`Hull ${Math.ceil(c.hull)} / ${CLS.player.hp} \u00b7 Scrap ${c.scrap} \u00b7 Turn ${c.turn}`;
 const ul=$('r-news');ul.textContent='';for(const l of c.news)ul.append(txt('li',l));show('s-result');$('btn-tomap').focus()}
/* refit at the war map: the dock screen without a next wave */
function openRefit(){const c=CAMP;S.refit=true;S.scrap=c.scrap;S.player={hp:c.hull,maxHp:CLS.player.hp};S.load={...c.load};
 $('d-title').textContent='Refit';$('d-intel').textContent='Repairs and loadout between battles';$('d-facname').textContent='';$('d-factip').textContent='';
 $('r-'+S.load.rail).checked=true;$('m-'+S.load.msl).checked=true;$('p-'+S.load.pdc).checked=true;refreshDock();drawSquadron();$('btn-launch').textContent='Back to the war map';show('s-dock');$('btn-launch').focus()}
function closeRefit(){const c=CAMP;c.hull=S.player.hp;c.scrap=S.scrap;c.load={...S.load};S.player=null;S.refit=false;$('d-fleet').hidden=true;$('btn-launch').textContent='Launch next wave';saveCampaign();openMap()}
/* end turns until a battle needs you, one of your fleets arrives, or a new threat appears (at most 12) */
function skipAhead(){const c=CAMP;if(!c||c.pending||c.over)return;const mineF=()=>c.fleets.filter(x=>sideOf(x)===c.fac&&(commands(c,x)||x.pl)),thr=()=>new Set(c.fleets.filter(x=>x.tr&&sideOf(x)!==c.fac&&c.owners[x.tr.to]===c.fac).map(x=>x.id));
 let t0=thr();const start=c.turn,log=[];for(let i=0;i<12;i++){const moving=new Set(mineF().filter(x=>x.tr).map(x=>x.id));endTurnUI(true);log.push(...(c.news||[]).filter(l=>/attle at|took|driven/.test(l)));
  if(c.pending||c.over||mineF().some(x=>x.at&&moving.has(x.id))||[...thr()].some(x=>!t0.has(x)))break;t0=thr()}
 if(!c.pending)c.news=[`Skipped from turn ${start} to turn ${c.turn}.`,...log.slice(-8),...(c.news||[]).filter(l=>!log.includes(l))];refreshMap()}
function endTurnUI(quiet){const c=CAMP;if(!c||c.pending||c.over)return;endTurn(c);if(!c.pending){const f=playerFleet(c);if(f&&f.at&&c.owners[f.at]===c.fac)c.hull=min(CLS.player.hp,c.hull+60)}if(quiet===true)return;refreshMap();$('s-map').scrollTop=0}
function titleButtons(){const sv0=loadCampaign(),b=$('btn-camp'),n=$('btn-newcamp');
 if(sv0&&!sv0.over){b.textContent=`Continue campaign: ${FACTIONS[sv0.fac].adj}, turn ${sv0.turn}`;n.hidden=false}else{b.textContent='Start campaign';n.hidden=true}n.textContent='New campaign';n.dataset.arm=''}
$('btn-camp').onclick=()=>{audioInit();CAMP=loadCampaign();if(!CAMP||CAMP.over)CAMP=newCampaign(S.pfac,S.prole);else if(CAMP.battle){CAMP.battle=null;saveCampaign()}openMap()};
$('btn-newcamp').onclick=()=>{const n=$('btn-newcamp');if(!n.dataset.arm){n.dataset.arm='1';n.textContent=`Start over as ${FACTIONS[S.pfac].adj} ${ROLE_NAME[S.prole||'captain']}? Click again`;return}audioInit();CAMP=newCampaign(S.pfac,S.prole);openMap()};
$('btn-skirm').onclick=()=>{audioInit();startSkirmish()};
$('btn-tomap').onclick=openMap;$('m-refit').onclick=openRefit;$('m-wait').onclick=endTurnUI;$('m-skip').onclick=skipAhead;$('m-menu').onclick=()=>{titleButtons();show('s-title')};
for(const id of['btn-menu1','btn-menu2'])$(id).onclick=()=>{leaveBattle();titleButtons();show('s-title')};
document.querySelectorAll('#p-adm button').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();admiralCmd(b.dataset.a)}));
titleButtons();
/* ---------- Shipyard: every faction's hulls, side by side ---------- */
const HULL_LANG={ares:'Leanest. A heavy spear around the spinal railgun, red-oxide radiator fins, precise plating with red bands.',
 morningstar:'Lean and flat. A low faceted wedge: radiators hidden, a small cold-running drive, gold electronic-warfare seams.',
 kronos:'Middle: the old Accord pattern. Identical modules, bolt-on hardpoints, and a livery stripe in the client\u2019s colour.',
 jovian:'Broad. Tall flanks packed with launch cells, so every hull reads as a launcher first. The cruiser is a carrier.',
 terran:'Chunky. An armoured, ribbed brick with a blunt ram bow, broadside turrets and a heavy drive. Built in bulk.',
 belt:'Chunkiest and irregular. Hollowed asteroids with welded salvage, mismatched drives, a mass driver and a rust banner.'};
const YARD_KINDS=['corvette','frigate','destroyer','arsenal','cruiser','player'],YARD_Z=-950;
function openYard(fid){fid=fid||S.yardFac||S.pfac||'kronos';S.yardFac=fid;clearWorld();S.player=null;S.flag=null;S.state='yard';show(null);document.body.classList.add('yard');
 const keep=S.pfac;S.pfac=fid;const list=[];
 YARD_KINDS.forEach((k,i)=>{const col=i%2,row=Math.floor(i/2),s=spawnShip(k,col?-50:44,YARD_Z+(1-row)*46,-PI/2,k==='player'?0:1,fid);if(k==='player')addTurret(s);s.vx=s.vz=0;s.ang=-PI/2;list.push([s,k])});
 S.pfac=keep;S.yardList=list;
 const F=FACTIONS[fid];$('y-name').textContent=F.name;$('y-name').style.color=F.css;$('y-lang').textContent=HULL_LANG[fid];
 document.querySelectorAll('#yard-ui [data-f]').forEach(b=>b.classList.toggle('on',b.dataset.f===fid))}
function closeYard(){clearTimeout(S.yardT);S.yardFocus=null;clearWorld();S.yardList=null;S.state='title';document.body.classList.remove('yard');titleButtons();show('s-title')}
function yardCamera(){const sw=sin(S.rt*.2)*55,F=S.yardFocus;let px=sw,py=130,pz=YARD_Z-150,lx=sw*.25,lz=YARD_Z+6;
 if(F){F.k=min(1,(F.k||0)+.06);const k=F.k*F.k*(3-2*F.k);px=lerp(px,F.x,k);py=lerp(py,F.d*.55,k);pz=lerp(pz,F.z-F.d,k);lx=lerp(lx,F.x,k);lz=lerp(lz,F.z+F.d*.25,k)}cam.position.set(px,py,pz);cam.lookAt(lx,-6,lz)}
function drawYard(){g2.clearRect(0,0,W,H);if(!S.yardList)return;g2.textAlign='center';g2.font='600 13px "Chakra Petch",system-ui';
 const lbl={corvette:'Corvette',frigate:'Frigate',destroyer:'Destroyer',arsenal:'Arsenal ship',cruiser:'Cruiser',player:'Your flagship'};
 for(const[s,k]of S.yardList){const[x,y,f]=proj(s.x,s.z-(k==='cruiser'?24:16));if(!f)continue;g2.fillStyle=k==='player'?'#49e8ff':FACTIONS[S.yardFac].css;g2.fillText(lbl[k],x,y)}}
(()=>{const bar=$('y-facs');for(const id of['ares','morningstar','kronos','jovian','terran','belt']){const b=document.createElement('button');b.className='ghost';b.dataset.f=id;b.textContent=FACTIONS[id].adj;b.style.color=FACTIONS[id].css;b.onclick=()=>openYard(id);bar.append(b)}
 $('y-back').onclick=closeYard;
document.querySelectorAll('#y-boom button').forEach(b=>b.onclick=()=>{const e=(S.yardList||[]).find(([s,k])=>k===b.dataset.k&&!s.dead);if(!e)return;audioInit();const s=e[0];S.yardFocus={x:s.x,z:s.z,d:s.r*2.6+70};s.dead=true;s.vx=0;s.vz=0;later(.45,()=>shipDeath(s));const f=S.yardFac;clearTimeout(S.yardT);S.yardT=setTimeout(()=>{S.yardFocus=null;if(S.state==='yard')openYard(f)},4800)});$('btn-yard').onclick=()=>{audioInit();openYard()};
 addEventListener('keydown',e=>{if(S.state!=='yard')return;const ids=['ares','morningstar','kronos','jovian','terran','belt'],i=ids.indexOf(S.yardFac);if(e.code==='ArrowRight')openYard(ids[(i+1)%6]);if(e.code==='ArrowLeft')openYard(ids[(i+5)%6]);if(e.code==='Escape')closeYard()})})();
