'use strict';
/* ---------- war map screen ---------- */
const SVGNS='http://www.w3.org/2000/svg';
function sv(tag,attrs,parent){const e=document.createElementNS(SVGNS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e}
function txt(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
const SUN={x:24,y:300};
function openMap(){const c=CAMP;if(!c)return;S.state='title';if(c.sel&&!NODES[c.sel])c.sel=null;
 if(!c.sel){c.sel=c.threats[0]?.node||Object.keys(NODES).find(id=>canAttack(c,id))||null}
 drawMap();drawSide();show('s-map');$('s-map').scrollTop=0}
function drawMap(){const c=CAMP,svg=$('m-svg');svg.textContent='';
 const defs=sv('defs',{},svg),gr=sv('radialGradient',{id:'sunG'},defs);sv('stop',{offset:'0','stop-color':'#fff4d0'},gr);sv('stop',{offset:'.25','stop-color':'#ffb44a','stop-opacity':'.9'},gr);sv('stop',{offset:'1','stop-color':'#ff7a20','stop-opacity':'0'},gr);
 sv('circle',{cx:SUN.x,cy:SUN.y,r:90,fill:'url(#sunG)'},svg);
 for(const r of[72,150,250,370,470,600,690,800,950])sv('circle',{cx:SUN.x,cy:SUN.y,r,fill:'none',stroke:'rgba(140,170,210,.09)','stroke-width':1},svg);
 for(const[lbl,x]of[['INNER WORLDS',190],['THE BELT',500],['JUPITER',660],['SATURN',830],['THE DARK',945]])sv('text',{x,y:548,'text-anchor':'middle',class:'m-zone'},svg).textContent=lbl;
 const front=new Set(Object.keys(NODES).filter(id=>canAttack(c,id)));
 for(const[a,b]of LANES){const A=NODES[a],B=NODES[b],mine=c.owners[a]===c.fac||c.owners[b]===c.fac,hot=(c.owners[a]===c.fac&&front.has(b))||(c.owners[b]===c.fac&&front.has(a));
  sv('line',{x1:A.x,y1:A.y,x2:B.x,y2:B.y,stroke:hot?'rgba(255,255,255,.42)':mine?'rgba(255,255,255,.2)':'rgba(255,255,255,.1)','stroke-width':hot?2:1.2,'stroke-dasharray':hot?'5 5':''},svg)}
 for(const id in NODES){const n=NODES[id],o=c.owners[id],F=FACTIONS[o],g=sv('g',{class:'m-node'+(c.sel===id?' sel':''),tabindex:0,role:'button','aria-label':`${n.name}, held by the ${F.name}, garrison ${c.gar[id]}`,transform:`translate(${n.x} ${n.y})`},svg);
  const R=n.home?14:10;
  sv('circle',{r:R+18,fill:'transparent'},g);
  if(threatOn(c,id))sv('circle',{r:R+11,class:'m-threat'},g);
  else if(front.has(id))sv('circle',{r:R+8,class:'m-target'},g);
  if(c.sel===id)sv('circle',{r:R+5,fill:'none',stroke:'#fff','stroke-width':2},g);
  sv('circle',{r:R,fill:'#060a12',stroke:F.css,'stroke-width':o===c.fac?3.5:2.5},g);sv('circle',{r:R-4,fill:F.css,opacity:o===c.fac?.7:.35},g);
  if(n.home)sv('path',{d:'M0 -6 L1.8 -1.8 L6 -1.6 L2.7 1.2 L3.8 5.6 L0 3.1 L-3.8 5.6 L-2.7 1.2 L-6 -1.6 L-1.8 -1.8Z',fill:'#fff'},g);
  if(n.ruin)sv('path',{d:'M-4 -4 L4 4 M4 -4 L-4 4',stroke:'#fff','stroke-width':1.6},g);
  for(let i=0;i<c.gar[id];i++)sv('rect',{x:-(c.gar[id]*6-2)/2+i*6,y:R+5,width:4,height:4,fill:F.css},g);
  const t=sv('text',{y:-R-7,'text-anchor':'middle',class:'m-lbl'},g);t.textContent=n.name;
  if(threatOn(c,id)){const w=sv('text',{x:R+6,y:-R+2,class:'m-bang'},g);w.textContent='!'}
  const pick=()=>{c.sel=id;saveCampaign();drawMap();drawSide()};g.addEventListener('click',pick);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}})}}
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
