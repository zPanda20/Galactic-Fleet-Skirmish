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

function openMap(){const c=CAMP;if(!c)return;S.state='title';if(c.sel&&!NODES[c.sel])c.sel=null;
 if(!c.sel){c.sel=threatList(c)[0]?.node||Object.keys(NODES).find(id=>canAttack(c,id))||null}
 drawMap();drawSide();show('s-map');$('s-map').scrollTop=0;
 {const sc=$('m-scroll'),p=c.sel&&mapLayout(c.turn).pos[c.sel];if(sc.scrollWidth>sc.clientWidth+4&&p)sc.scrollLeft=p[0]/MW*sc.scrollWidth-sc.clientWidth/2}
 let seenHelp=null;try{seenHelp=localStorage.getItem(HELP_KEY)}catch(e){}if(!seenHelp)mapHelp(true);else mapHelp(false)}
/* first-visit explainer; the ? button brings it back */
const HELP_KEY='fleetMapHelp1';
function mapHelp(on){const h=$('m-help');h.hidden=!on;if(on&&CAMP){const F=FACTIONS[CAMP.fac],y=$('mh-you');y.textContent=`ringed in ${F.adj} colours`;y.style.color=F.css}}
$('m-helpbtn').onclick=()=>mapHelp($('m-help').hidden);
$('m-helpok').onclick=()=>{mapHelp(false);try{localStorage.setItem(HELP_KEY,'1')}catch(e){}};
function drawMap(){const c=CAMP,svg=$('m-svg');svg.textContent='';const T0=c.turn,now=lanesAt(T0),next=lanesAt(T0+1),L=mapLayout(T0),at=id=>L.pos[id];
 const defs=sv('defs',{},svg),gr=sv('radialGradient',{id:'sunG'},defs);sv('stop',{offset:'0','stop-color':'#fff4d0'},gr);sv('stop',{offset:'.3','stop-color':'#ffb44a','stop-opacity':'.85'},gr);sv('stop',{offset:'1','stop-color':'#ff7a20','stop-opacity':'0'},gr);
 const grad=(id,c1,c2)=>{const g=sv('radialGradient',{id,cx:'.35',cy:'.35'},defs);sv('stop',{offset:'0','stop-color':c1},g);sv('stop',{offset:'1','stop-color':c2},g);return`url(#${id})`};
 const sel=c.sel&&NODES[c.sel]?c.sel:null,mine=id=>c.owners[id]===c.fac,front=new Set(Object.keys(NODES).filter(id=>canAttack(c,id))),placed=[];
 const L1=sv('g',{},svg),L2=sv('g',{},svg),L3=sv('g',{},svg),L4=sv('g',{},svg);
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
 /* lanes: bright where they touch your territory, faint elsewhere */
 const key=(a,b)=>[a,b].sort().join('|');
 const lane=(a,b,kind,st)=>{const[ax,ay]=at(a),[bx,by]=at(b),yours=mine(a)||mine(b),onSel=sel&&(a===sel||b===sel),usable=(mine(a)&&front.has(b))||(mine(b)&&front.has(a));
  const o=onSel?.95:usable?.7:yours?.4:sel?.08:.15,A={x1:ax,y1:ay,x2:bx,y2:by,'stroke-width':onSel||usable?2.4:1.2,stroke:`rgba(255,255,255,${o})`};
  if(kind==='long')A['stroke-dasharray']='2 5';
  if(st==='closing'){A.stroke=`rgba(255,176,32,${max(o,.3)})`;A['stroke-dasharray']='7 4'}
  if(st==='opening'){A.stroke=`rgba(120,220,255,${max(o*.8,.25)})`;A['stroke-dasharray']='1 5';A['stroke-width']=1.6;A['stroke-linecap']='round'}
  sv('line',A,onSel||usable?L3:L2)};
 for(const l of now.list)lane(l.a,l.b,l.kind,l.kind!=='local'&&!next.keyset.has(key(l.a,l.b))?'closing':'');
 for(const l of next.list)if(l.kind!=='local'&&!now.keyset.has(key(l.a,l.b)))lane(l.a,l.b,l.kind,'opening');
 /* planned strikes: full strength where they touch you, faint between other factions */
 for(const t of c.intents){if(!NODES[t.node]||!NODES[t.from])continue;const[ax,ay]=at(t.from),[bx,by]=at(t.node),dx=bx-ax,dy=by-ay,Ln=hypot(dx,dy)||1,ux=dx/Ln,uy=dy/Ln,Rb=worldR(t.node)+10,Ra=worldR(t.from)+4;
  if(Ln<Ra+Rb+4)continue;const x1=ax+ux*Ra,y1=ay+uy*Ra,x2=bx-ux*Rb,y2=by-uy*Rb,col=FACTIONS[t.by].css,me=t.by===c.fac,hot=mine(t.node)||front.has(t.node)||me||t.node===sel,op=hot?(me?.6:.95):.3;
  sv('line',{x1,y1,x2,y2,stroke:col,'stroke-width':hot?2.6:1.4,'stroke-opacity':op,'stroke-dasharray':me?'4 3':'','stroke-linecap':'round',class:'m-intent'},L3);
  sv('path',{d:`M${x2} ${y2} L${x2-ux*9-uy*5} ${y2-uy*9+ux*5} L${x2-ux*9+uy*5} ${y2-uy*9-ux*5}Z`,fill:col,'fill-opacity':op},L3)}
 /* worlds */
 for(const id in NODES){const n=NODES[id],o=c.owners[id],F=FACTIONS[o],A=ARENAS[id]||{},[x,y]=at(id),R=worldR(id),you=o===c.fac,
   g=sv('g',{class:'m-node'+(sel===id?' sel':'')+(you?' mine':''),tabindex:0,role:'button','aria-label':`${n.name}, held by the ${you?'you':F.name}, garrison ${c.gar[id]}`+(threatOn(c,id)?', under threat':front.has(id)?', can attack':''),transform:`translate(${x.toFixed(1)} ${y.toFixed(1)})`},L4);
  sv('circle',{r:R+16,fill:'transparent'},g);
  sv('circle',{r:R+(you?8:6),fill:F.css,'fill-opacity':you?.28:.16},g);
  if(threatOn(c,id))sv('circle',{r:R+11,class:'m-threat'},g);else if(front.has(id))sv('circle',{r:R+8,class:'m-target'},g);
  if(sel===id)sv('circle',{r:R+5,fill:'none',stroke:'#fff','stroke-width':2},g);
  sv('circle',{r:R,fill:grad('b-'+id,(A.col||['#888'])[0],(A.col||['#888','#222'])[1]||'#222'),stroke:F.css,'stroke-width':you?3.4:2.6},g);
  if(n.home)sv('path',{d:'M0 -5 L1.5 -1.5 L5 -1.3 L2.3 1 L3.2 4.7 L0 2.6 L-3.2 4.7 L-2.3 1 L-5 -1.3 L-1.5 -1.5Z',fill:'#fff',stroke:'#000','stroke-width':.6},g);
  if(n.ruin)sv('path',{d:'M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5',stroke:'#fff','stroke-width':1.6},g);
  for(let i=0;i<c.gar[id];i++)sv('rect',{x:-(c.gar[id]*5-1)/2+i*5,y:R+4,width:3.5,height:3.5,fill:F.css},g);
  placed.push([x-R-2,y-R-2,x+R+2,y+R+9]);
  if(threatOn(c,id)){const w=sv('text',{x:R+5,y:-R+3,class:'m-bang'},g);w.textContent='!'}
  {const ns=new Set(strikersOn(c,id).filter(t=>t.by!==c.fac).map(t=>t.by)).size,k=1+ns+(!you&&front.has(id)?1:0);if(ns&&k>=3){const w=sv('text',{x:R+6,y:R+3,class:'m-3way'},g);w.textContent=k+'-WAY'}}
  const pick=()=>{c.sel=id;saveCampaign();drawMap();drawSide()};g.addEventListener('click',pick);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}})}
 /* names last, placed where they do not cover anything */
 const ids=Object.keys(NODES).sort((a,b)=>(b===sel)-(a===sel)||mine(b)-mine(a));
 for(const id of ids){const n=NODES[id],[x,y]=at(id),R=worldR(id),w=n.name.length*6.2+4,cand=[[0,-R-7],[0,R+21],[R+6+w/2,4],[-R-6-w/2,4],[R+2+w/2,-R-4],[-R-2-w/2,-R-4],[R+2+w/2,R+14],[-R-2-w/2,R+14],[0,-R-19],[0,R+33]];let pk=cand[0],pc=1e9;
  for(const[cx,cy]of cand){const b=[x+cx-w/2,y+cy-10,x+cx+w/2,y+cy+2];if(b[0]<2||b[2]>MW-2||b[1]<2||b[3]>MH-2)continue;let cost=0;for(const q of placed)cost+=max(0,min(b[2],q[2])-max(b[0],q[0]))*max(0,min(b[3],q[3])-max(b[1],q[1]));if(cost<pc-.5){pc=cost;pk=[cx,cy]}if(!cost)break}
  placed.push([x+pk[0]-w/2,y+pk[1]-10,x+pk[0]+w/2,y+pk[1]+2]);const t=sv('text',{x:x+pk[0],y:y+pk[1],'text-anchor':'middle',class:'m-lbl'+(mine(id)?' mine':'')+(sel===id?' sel':'')},L4);t.textContent=n.name}}
function laneNotes(c,id){const now=lanesAt(c.turn),next=lanesAt(c.turn+1),out=[];for(const l of now.list){if(l.a!==id&&l.b!==id)continue;const o=l.a===id?l.b:l.a,k=[l.a,l.b].sort().join('|');out.push(NODES[o].name+(l.kind!=='local'&&!next.keyset.has(k)?' (closes next turn)':l.kind==='long'?' (long haul)':''))}
 const op=[];for(const l of next.list){if(l.a!==id&&l.b!==id)continue;const k=[l.a,l.b].sort().join('|');if(!now.keyset.has(k))op.push(NODES[l.a===id?l.b:l.a].name)}
 return'Lanes: '+(out.join(', ')||'none')+(op.length?'. Opening next turn: '+op.join(', '):'')}
function drawSide(){const c=CAMP,me=FACTIONS[c.fac];{const k=document.querySelector('.k-you');if(k)k.style.borderColor=me.css}
 $('m-title').textContent=c.over==='won'?'The war is won':c.over==='lost'?'The war is lost':`War map: turn ${c.turn}`;
 $('m-sub').textContent=`${me.name} holds ${held(c,c.fac)} of 20 worlds. Hold ${WIN_HOLD} to win the war.`;
 {const ri=rankOf(c),m=meritOf(c),nx=RANK_AT[ri+1];$('m-rank').textContent=`${rankName(c,ri)} \u00b7 merit ${m}`+(nx?` / ${nx}: next, ${rankName(c,ri+1)} unlocks ${RANK_UNLOCK[ri+1].toLowerCase()}`:' \u00b7 highest rank');$('m-rank').title=MERIT_WHY[c.fac]}
 $('m-hull').textContent=`Hull ${Math.ceil(c.hull)} / ${CLS.player.hp} \u00b7 Scrap ${c.scrap}`+(squadCap(c)?` \u00b7 Squadron ${fleetOf(c).length} / ${squadCap(c)}`:'');
 {const mv=$('m-moves');mv.textContent='';if(!c.over){const thr=threatList(c),att=Object.keys(NODES).filter(i=>canAttack(c,i)&&!threatOn(c,i)).sort((a,b)=>c.gar[a]-c.gar[b]);
  const chip=(i,col,label)=>{const b=document.createElement('button'),d=document.createElement('i');d.style.background=col;b.append(d,label);if(c.sel===i)b.className='on';b.onclick=()=>{c.sel=i;saveCampaign();drawMap();drawSide()};return b};
  const row=(cls,list)=>{const d=document.createElement('div');d.className='m-chips '+cls;for(const b of list)d.append(b);return d};
  if(thr.length)mv.append(txt('h3','Defend this turn'),row('thr',thr.map(t=>chip(t.node,FACTIONS[t.by].css,`${NODES[t.node].name} \u00b7 ${FACTIONS[t.by].adj} strike`))));
  if(att.length)mv.append(txt('h3','You can attack'),row('',att.map(i=>chip(i,FACTIONS[c.owners[i]].css,`${NODES[i].name} \u00b7 garrison ${c.gar[i]}`))));
  if(!thr.length&&!att.length)mv.append(txt('p','Nothing in reach this turn. Stand down and the orbits will open new lanes.','note'))}}
 const info=$('m-info');info.textContent='';const id=c.sel;
 if(c.over){info.append(txt('h3',c.over==='won'?'Victory':'Defeat'),txt('p',c.over==='won'?`The ${me.name} controls the system after ${c.turn-1} turns, ${c.won} battles won and ${c.kills} kills.`:`The ${me.name} has been driven from the system.`,'note'));
  const b=txt('button','Start a new campaign');b.onclick=()=>{newCampaign(S.pfac);openMap()};info.append(b)}
 else if(id){const n=NODES[id],o=c.owners[id],F=FACTIONS[o],t=threatOn(c,id),h=txt('h3',n.name);info.append(h);
  const own=txt('p','');const ob=txt('b',F.name);ob.style.color=F.css;own.append(o===c.fac?'Held by your navy, ':'Held by the ',ob,` \u00b7 garrison ${c.gar[id]} of ${capOf(id)}`);info.append(own);
  if(n.note)info.append(txt('p',n.note,'note'));
  info.append(txt('p',laneNotes(c,id),'note'));
  {const st=strikersOn(c,id),hs=[...new Map(st.filter(x=>x.by!==c.fac).map(x=>[x.by,x])).values()],fr=st.some(x=>x.by===c.fac);if(st.length){const p=txt('p','','m-warn');
   if(o===c.fac){if(hs.length>1)p.append(`${hs.map(x=>FACTIONS[x.by].name).join(' and ')} fleets are all striking ${n.name} this turn. Defend it and you fight every one of them at once.`)}
   else{if(hs.length){p.append(`${hs.map(x=>FACTIONS[x.by].name).join(' and ')} ${hs.length>1?'are':'is'} also striking ${n.name} this turn.`);if(canAttack(c,id))p.append(` Attack now and it becomes a ${2+hs.length}-way battle: every side fires on everyone else.`)}
    if(fr)p.append(` Ships of your own navy are moving on it too and will fight beside you.`)}
   if(p.textContent)info.append(p)}}
  if(t){const p=txt('p','','m-warn');const tb=txt('b',FACTIONS[t.by].name);p.append(tb,` fleets are massing to strike from ${NODES[t.from].name}. Defend it this turn, or its garrison fights alone.`);info.append(p,txt('p','Expected: '+planIntel(battlePlan(id,t.by,t.g,true)),'note'));
   const b=txt('button',`Defend ${n.name}`);b.onclick=()=>startBattle(id,'defend');info.append(b)}
  else if(canAttack(c,id)){info.append(txt('p','Expected: '+planIntel(battlePlan(id,o,c.gar[id],false)),'note'));const b=txt('button',`Attack ${n.name}`);b.onclick=()=>startBattle(id,'attack');info.append(b)}
  else info.append(txt('p',o===c.fac?'One of your worlds. Pick a world with a dashed circle to attack it, or one marked ! to defend it.':'Out of reach: no lane joins it to one of your worlds this turn. Watch the blue dotted lanes for when one opens.','note'))}
 const st=$('m-standing');st.textContent='';const tot=Object.keys(NODES).length;
 for(const f of FAC_IDS.slice().sort((a,b)=>held(c,b)-held(c,a))){const n=held(c,f),r=document.createElement('div');r.className='m-row';const nm=txt('span',FACTIONS[f].name+(f===c.fac?' (you)':''));nm.style.color=FACTIONS[f].css;
  const bar=document.createElement('i');bar.style.width=(n/tot*100)+'%';bar.style.background=FACTIONS[f].css;const bw=document.createElement('span');bw.className='m-bar';bw.append(bar);r.append(nm,bw,txt('span',String(n)));st.append(r)}
 const ul=$('m-news');ul.textContent='';for(const line of c.news)ul.append(txt('li',line))}
function showResult(head,body,outcome){$('r-head').textContent=head;$('r-body').textContent=body;const c=CAMP;
 $('r-stats').textContent=`Hull ${Math.ceil(c.hull)} / ${CLS.player.hp} \u00b7 Scrap ${c.scrap} \u00b7 Turn ${c.turn}`;
 const ul=$('r-news');ul.textContent='';for(const l of c.news)ul.append(txt('li',l));show('s-result');$('btn-tomap').focus()}
/* refit at the war map: the dock screen without a next wave */
function openRefit(){const c=CAMP;S.refit=true;S.scrap=c.scrap;S.player={hp:c.hull,maxHp:CLS.player.hp};S.load={...c.load};
 $('d-title').textContent='Refit';$('d-intel').textContent='Repairs and loadout between battles';$('d-facname').textContent='';$('d-factip').textContent='';
 $('r-'+S.load.rail).checked=true;$('m-'+S.load.msl).checked=true;$('p-'+S.load.pdc).checked=true;refreshDock();drawSquadron();$('btn-launch').textContent='Back to the war map';show('s-dock');$('btn-launch').focus()}
function closeRefit(){const c=CAMP;c.hull=S.player.hp;c.scrap=S.scrap;c.load={...S.load};S.player=null;S.refit=false;$('d-fleet').hidden=true;$('btn-launch').textContent='Launch next wave';saveCampaign();openMap()}
function standDown(){const c=CAMP;c.hull=min(CLS.player.hp,c.hull+120);c.news=[];aiTurn(c);c.news.unshift('You stood down for a turn and patched the hull.');saveCampaign();openMap()}
function titleButtons(){const sv0=loadCampaign(),b=$('btn-camp'),n=$('btn-newcamp');
 if(sv0&&!sv0.over){b.textContent=`Continue campaign: ${FACTIONS[sv0.fac].adj}, turn ${sv0.turn}`;n.hidden=false}else{b.textContent='Start campaign';n.hidden=true}n.textContent='New campaign';n.dataset.arm=''}
$('btn-camp').onclick=()=>{audioInit();CAMP=loadCampaign();if(!CAMP||CAMP.over)CAMP=newCampaign(S.pfac);else if(CAMP.battle){CAMP.battle=null;saveCampaign()}openMap()};
$('btn-newcamp').onclick=()=>{const n=$('btn-newcamp');if(!n.dataset.arm){n.dataset.arm='1';n.textContent=`Start over as ${FACTIONS[S.pfac].adj}? Click again`;return}audioInit();CAMP=newCampaign(S.pfac);openMap()};
$('btn-skirm').onclick=()=>{audioInit();startSkirmish()};
$('btn-tomap').onclick=openMap;$('m-refit').onclick=openRefit;$('m-wait').onclick=standDown;$('m-menu').onclick=()=>{titleButtons();show('s-title')};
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
function closeYard(){clearWorld();S.yardList=null;S.state='title';document.body.classList.remove('yard');titleButtons();show('s-title')}
function yardCamera(){const sw=sin(S.rt*.2)*55;cam.position.set(sw,130,YARD_Z-150);cam.lookAt(sw*.25,-6,YARD_Z+6)}
function drawYard(){g2.clearRect(0,0,W,H);if(!S.yardList)return;g2.textAlign='center';g2.font='600 13px "Chakra Petch",system-ui';
 const lbl={corvette:'Corvette',frigate:'Frigate',destroyer:'Destroyer',arsenal:'Arsenal ship',cruiser:'Cruiser',player:'Your flagship'};
 for(const[s,k]of S.yardList){const[x,y,f]=proj(s.x,s.z-(k==='cruiser'?24:16));if(!f)continue;g2.fillStyle=k==='player'?'#49e8ff':FACTIONS[S.yardFac].css;g2.fillText(lbl[k],x,y)}}
(()=>{const bar=$('y-facs');for(const id of['ares','morningstar','kronos','jovian','terran','belt']){const b=document.createElement('button');b.className='ghost';b.dataset.f=id;b.textContent=FACTIONS[id].adj;b.style.color=FACTIONS[id].css;b.onclick=()=>openYard(id);bar.append(b)}
 $('y-back').onclick=closeYard;$('btn-yard').onclick=()=>{audioInit();openYard()};
 addEventListener('keydown',e=>{if(S.state!=='yard')return;const ids=['ares','morningstar','kronos','jovian','terran','belt'],i=ids.indexOf(S.yardFac);if(e.code==='ArrowRight')openYard(ids[(i+1)%6]);if(e.code==='ArrowLeft')openYard(ids[(i+5)%6]);if(e.code==='Escape')closeYard()})})();
