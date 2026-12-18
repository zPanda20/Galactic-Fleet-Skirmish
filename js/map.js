'use strict';
/* ---------- war map screen ---------- */
const SVGNS='http://www.w3.org/2000/svg';
function sv(tag,attrs,parent){const e=document.createElementNS(SVGNS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e}
function txt(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
const MAPC={x:500,y:300},SQ=.55;
const toMap=([x,y])=>[MAPC.x+x,MAPC.y+y*SQ];
function openMap(){const c=CAMP;if(!c)return;S.state='title';if(c.sel&&!NODES[c.sel])c.sel=null;
 if(!c.sel){c.sel=threatList(c)[0]?.node||Object.keys(NODES).find(id=>canAttack(c,id))||null}
 drawMap();drawSide();show('s-map');$('s-map').scrollTop=0}
const worldR=id=>4+(ARENAS[id]?ARENAS[id].r:120)/28;
function drawMap(){const c=CAMP,svg=$('m-svg');svg.textContent='';const T0=c.turn,now=lanesAt(T0),next=lanesAt(T0+1);
 const defs=sv('defs',{},svg),gr=sv('radialGradient',{id:'sunG'},defs);sv('stop',{offset:'0','stop-color':'#fff4d0'},gr);sv('stop',{offset:'.3','stop-color':'#ffb44a','stop-opacity':'.85'},gr);sv('stop',{offset:'1','stop-color':'#ff7a20','stop-opacity':'0'},gr);
 const grad=(id,c1,c2)=>{const g=sv('radialGradient',{id,cx:'.35',cy:'.35'},defs);sv('stop',{offset:'0','stop-color':c1},g);sv('stop',{offset:'1','stop-color':c2},g);return`url(#${id})`};
 sv('circle',{cx:MAPC.x,cy:MAPC.y,r:70,fill:'url(#sunG)'},svg);sv('circle',{cx:MAPC.x,cy:MAPC.y,r:9,fill:'#fff6d8'},svg);
 for(const k in ORB){const o=ORB[k];sv('ellipse',{cx:MAPC.x,cy:MAPC.y,rx:o.r,ry:o.r*SQ,fill:'none',stroke:k==='ceres'||k==='vesta'||k==='pallas'?'rgba(180,160,120,.12)':'rgba(140,170,210,.13)','stroke-width':1,'stroke-dasharray':k==='ceres'||k==='vesta'||k==='pallas'?'2 4':''},svg)}
 for(const k of['jupiter','saturn','uranus','neptune','earth','mars']){const[px,py]=toMap(bodyPos(k,T0));for(const m in MOONS){const M=MOONS[m];if(M.p!==k||M.trojan!==undefined)continue;sv('ellipse',{cx:px,cy:py,rx:M.r,ry:M.r*SQ,fill:'none',stroke:'rgba(140,170,210,.1)'},svg)}
  const o=ORB[k];if(o.gas){if(o.ring)sv('ellipse',{cx:px,cy:py,rx:o.s*1.9,ry:o.s*.6,fill:'none',stroke:'rgba(232,216,168,.55)','stroke-width':3},svg);sv('circle',{cx:px,cy:py,r:o.s,fill:grad('g-'+k,o.col[0],o.col[1])},svg);
   for(let i=-1;i<=1;i++)sv('line',{x1:px-o.s*.9,y1:py+i*o.s*.35,x2:px+o.s*.9,y2:py+i*o.s*.35,stroke:'rgba(0,0,0,.18)','stroke-width':2},svg);sv('text',{x:px,y:py+o.s+13,'text-anchor':'middle',class:'m-zone'},svg).textContent=k.toUpperCase()}}
 const front=new Set(Object.keys(NODES).filter(id=>canAttack(c,id)));
 const draw=(a,b,kind,st)=>{const[ax,ay]=toMap(bodyPos(a,T0)),[bx,by]=toMap(bodyPos(b,T0)),mine=c.owners[a]===c.fac||c.owners[b]===c.fac,hot=(c.owners[a]===c.fac&&front.has(b))||(c.owners[b]===c.fac&&front.has(a));
  const at={x1:ax,y1:ay,x2:bx,y2:by,'stroke-width':hot?2.2:1.3,stroke:hot?'rgba(255,255,255,.55)':mine?'rgba(255,255,255,.28)':'rgba(255,255,255,.14)'};
  if(kind==='long'){at['stroke-dasharray']='2 5'}if(st==='closing'){at.stroke=hot?'rgba(255,176,32,.9)':'rgba(255,176,32,.5)';at['stroke-dasharray']='7 4'}if(st==='opening'){at.stroke='rgba(120,220,255,.35)';at['stroke-dasharray']='1 5';at['stroke-width']=1.4}sv('line',at,svg)};
 for(const l of now.list)draw(l.a,l.b,l.kind,l.kind!=='local'&&!next.keyset.has([l.a,l.b].sort().join('|'))?'closing':'');
 for(const l of next.list)if(l.kind!=='local'&&!now.keyset.has([l.a,l.b].sort().join('|')))draw(l.a,l.b,l.kind,'opening');
 for(const t of c.intents){if(!NODES[t.node]||!NODES[t.from])continue;const[ax,ay]=toMap(bodyPos(t.from,T0)),[bx,by]=toMap(bodyPos(t.node,T0)),dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,Rb=worldR(t.node)+9,Ra=worldR(t.from)+4;
  if(L<Ra+Rb+4)continue;const x1=ax+ux*Ra,y1=ay+uy*Ra,x2=bx-ux*Rb,y2=by-uy*Rb,col=FACTIONS[t.by].css,mine=t.by===c.fac;
  sv('line',{x1,y1,x2,y2,stroke:col,'stroke-width':mine?1.6:2.4,'stroke-opacity':mine?.55:.9,'stroke-dasharray':mine?'3 3':'','stroke-linecap':'round',class:'m-intent'},svg);
  sv('path',{d:`M${x2} ${y2} L${x2-ux*9-uy*5} ${y2-uy*9+ux*5} L${x2-ux*9+uy*5} ${y2-uy*9-ux*5}Z`,fill:col,'fill-opacity':mine?.55:.95},svg)}
 const placed=[];for(const k in ORB)if(ORB[k].gas){const[px,py]=toMap(bodyPos(k,T0));placed.push([px-30,py+ORB[k].s+3,px+30,py+ORB[k].s+15],[px-ORB[k].s*.7,py-ORB[k].s*.7,px+ORB[k].s*.7,py+ORB[k].s*.7])}
 for(const id in NODES){const n=NODES[id],o=c.owners[id],F=FACTIONS[o],A=ARENAS[id]||{},[x,y]=toMap(bodyPos(id,T0)),R=worldR(id),
   g=sv('g',{class:'m-node'+(c.sel===id?' sel':''),tabindex:0,role:'button','aria-label':`${n.name}, held by the ${F.name}, garrison ${c.gar[id]}`,transform:`translate(${x.toFixed(1)} ${y.toFixed(1)})`},svg);
  sv('circle',{r:R+16,fill:'transparent'},g);
  if(threatOn(c,id))sv('circle',{r:R+10,class:'m-threat'},g);else if(front.has(id))sv('circle',{r:R+7,class:'m-target'},g);
  if(c.sel===id)sv('circle',{r:R+4.5,fill:'none',stroke:'#fff','stroke-width':2},g);
  sv('circle',{r:R,fill:grad('b-'+id,(A.col||['#888'])[0],(A.col||['#888','#222'])[1]||'#222'),stroke:F.css,'stroke-width':o===c.fac?3.2:2.4},g);
  if(n.home)sv('path',{d:'M0 -5 L1.5 -1.5 L5 -1.3 L2.3 1 L3.2 4.7 L0 2.6 L-3.2 4.7 L-2.3 1 L-5 -1.3 L-1.5 -1.5Z',fill:'#fff',stroke:'#000','stroke-width':.6},g);
  if(n.ruin)sv('path',{d:'M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5',stroke:'#fff','stroke-width':1.6},g);
  for(let i=0;i<c.gar[id];i++)sv('rect',{x:-(c.gar[id]*5-1)/2+i*5,y:R+4,width:3.5,height:3.5,fill:F.css},g);
  {const w=n.name.length*5.8+4,cand=[-R-6,R+19,-R-17,R+30];let ly=cand[0];for(const cy of cand){const box=[x-w/2,y+cy-10,x+w/2,y+cy+2];if(!placed.some(b=>b[0]<box[2]&&box[0]<b[2]&&b[1]<box[3]&&box[1]<b[3])){ly=cy;break}}placed.push([x-w/2,y+ly-10,x+w/2,y+ly+2]);const t=sv('text',{y:ly,'text-anchor':'middle',class:'m-lbl'},g);t.textContent=n.name}
  if(threatOn(c,id)){const w=sv('text',{x:R+5,y:-R+3,class:'m-bang'},g);w.textContent='!'}
  {const ns=new Set(strikersOn(c,id).filter(t=>t.by!==c.fac).map(t=>t.by)).size,k=1+ns+(c.owners[id]!==c.fac&&front.has(id)?1:0);if(ns&&k>=3){const w=sv('text',{x:R+6,y:R+3,class:'m-3way'},g);w.textContent=k+'-WAY'}}
  const pick=()=>{c.sel=id;saveCampaign();drawMap();drawSide()};g.addEventListener('click',pick);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}})}}
function laneNotes(c,id){const now=lanesAt(c.turn),next=lanesAt(c.turn+1),out=[];for(const l of now.list){if(l.a!==id&&l.b!==id)continue;const o=l.a===id?l.b:l.a,k=[l.a,l.b].sort().join('|');out.push(NODES[o].name+(l.kind!=='local'&&!next.keyset.has(k)?' (closes next turn)':l.kind==='long'?' (long haul)':''))}
 const op=[];for(const l of next.list){if(l.a!==id&&l.b!==id)continue;const k=[l.a,l.b].sort().join('|');if(!now.keyset.has(k))op.push(NODES[l.a===id?l.b:l.a].name)}
 return'Lanes: '+(out.join(', ')||'none')+(op.length?'. Opening next turn: '+op.join(', '):'')}
function drawSide(){const c=CAMP,me=FACTIONS[c.fac];
 $('m-title').textContent=c.over==='won'?'The war is won':c.over==='lost'?'The war is lost':`War map: turn ${c.turn}`;
 $('m-sub').textContent=`${me.name} holds ${held(c,c.fac)} of 20 worlds. Hold ${WIN_HOLD} to win the war.`;
 {const ri=rankOf(c),m=meritOf(c),nx=RANK_AT[ri+1];$('m-rank').textContent=`${rankName(c,ri)} \u00b7 merit ${m}`+(nx?` / ${nx}: next, ${rankName(c,ri+1)} unlocks ${RANK_UNLOCK[ri+1].toLowerCase()}`:' \u00b7 highest rank');$('m-rank').title=MERIT_WHY[c.fac]}
 $('m-hull').textContent=`Hull ${Math.ceil(c.hull)} / ${CLS.player.hp} \u00b7 Scrap ${c.scrap}`+(squadCap(c)?` \u00b7 Squadron ${fleetOf(c).length} / ${squadCap(c)}`:'');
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
  else info.append(txt('p',o===c.fac?'Pick a world next to your territory to attack, or a world marked ! to defend.':'Not next to your territory yet.','note'))}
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
