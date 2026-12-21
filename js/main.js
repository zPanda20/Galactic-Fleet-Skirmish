'use strict';
/* ---------- main loop ---------- */
let last=performance.now(),acc=0;const DT=1/60;
function frame(now){requestAnimationFrame(frame);const rdt=min(.05,(now-last)/1000);last=now;S.rt+=rdt;
 S.ts=lerp(S.ts,S.cine?S.cine.slow:S.view==='admiral'?.4:1,min(1,rdt*8));if(S.cine){S.cine.t-=rdt;if(S.cine.t<=0)S.cine=null}
 const stop=S.hitstop>0;if(stop)S.hitstop-=rdt;
 const run=['play','clear','dying','won'].includes(S.state)&&!S.paused&&!stop;
 if(run){acc+=rdt*S.ts;let n=0;while(acc>=DT&&n<6){step(DT);acc-=DT;n++}if(n===6)acc=0}
 else if(!S.paused)updDebris(rdt*.5);
 const vdt=S.paused||stop?0:rdt*S.ts;updParts(vdt);updChunks(vdt);updRings(vdt);updDeath(vdt);updBeams(S.paused?0:rdt);
 for(const s of S.ships){if(s.dead)continue;s.m.g.position.set(s.x,0,s.z);if(s.kind!=='saw'){s.m.g.rotation.y=s.ang;s.m.g.rotation.z=s===S.player?-s.av*.12:0}s.m.em.color.copy(s.flash>0?WHITE:s.m.col);if(s.vis!==undefined){const v=s.flash>0?1:s.vis;s.m.em.color.multiplyScalar(v);s.m.ed.color.copy(s.m.col).multiplyScalar(.45*v);for(const g of s.m.glows)g.m.material.opacity=.9*v;for(const f of s.m.flames)f.m.material.opacity=.7*v}
  if(s===S.player){S.eng=lerp(S.eng||0,S.engT||0,min(1,rdt*(S.engT>S.eng?6:14)));const e=S.eng;for(const g of s.m.glows){g.m.scale.setScalar(g.r*(.35+.7*min(e,1.8)));g.m.material.opacity=min(1,.25+e*.5)}for(const f of s.m.flames){f.m.scale.z=e<.06?.01:3+e*15+rnd(-1,1)*e*2;f.m.material.opacity=min(.95,e*.55)}}
  else{const sp=hypot(s.vx,s.vz)/s.c.max;for(const g of s.m.glows)g.m.scale.setScalar(g.r*(.7+.3*random()));for(const f of s.m.flames)f.m.scale.z=2+sp*7+random()}}
 ln=0;drawLines();flushLines();
 updCamera(rdt);if(S.km>.2&&S.kv){cam.position.x+=S.kv[0]*S.km;cam.position.z+=S.kv[1]*S.km;cam.position.y+=S.km*.6;S.km*=Math.exp(-rdt*(stop?1:7))}aimWorld();pmat.uniforms.k.value=H*PR/.93;
 if(S.bannerT>0){S.bannerT-=rdt;if(S.bannerT<=0)$('banner').style.opacity=0}
 if(comp&&bloom&&bloom.enabled)comp.render();else R.render(scene,cam);
 drawOverlay();updHud(rdt);assistTip();screenFx(rdt)}
/* in the first three battles a big, obvious switch for orbit assist; after that it lives on V and the pause menu */
function assistTip(){const b=$('assist-tip'),on=S.assistTip&&S.player&&S.state!=='title'&&S.state!=='yard'&&!S.paused&&S.view==='captain'&&!document.querySelector('.scr.on');b.hidden=!on;if(!on)return;
 const t=S.fa?`ORBIT ASSIST ON \u00b7 ${S.assistMsg||'Holding orbit'} \u00b7 ${T.on?'tap':'V'} to switch off`:`ORBIT ASSIST OFF \u00b7 ${T.on?'tap here':'press V'} to switch on: it eases you into a safe orbit whenever you let go of the engines`;if(b.textContent!==t)b.textContent=t;b.classList.toggle('on',!!S.fa)}
$('assist-tip').onclick=e=>{e.stopPropagation();S.fa=!S.fa;pauseLabels()};
const WHITE=new THREE.Color(1,1,1);
const FAC_SKIN={kronos:'Corporate contract dashboard. The alpha default',ares:'Red-oxide grid, merit and rank',terran:'War as paperwork, in triplicate',jovian:'Icy tracking screens for a whole battle',morningstar:'Gold glass, gothic frames and the Shroud',belt:'Taped-up salvage CRTs and spray paint'};
try{S.pfac=localStorage.getItem('fleetAlphaFaction')}catch(e){}if(!FACTIONS[S.pfac])S.pfac='kronos';
S.prole='captain';document.querySelectorAll('#rolepick input').forEach(i=>i.addEventListener('change',()=>{if(i.checked){S.prole=i.value;titleButtons()}}));
{const box=$('facpick');for(const id of['kronos','ares','terran','jovian','morningstar','belt']){const f=FACTIONS[id],l=document.createElement('label'),i=document.createElement('input');i.type='radio';i.name='pfac';i.value=id;i.checked=id===S.pfac;
 const b=document.createElement('b');b.textContent=f.name;b.style.color=f.css;const sm=document.createElement('small');sm.textContent=FAC_SKIN[id];l.append(i,b,sm);box.appendChild(l);
 i.addEventListener('change',()=>{S.pfac=id;try{localStorage.setItem('fleetAlphaFaction',id)}catch(e){}applySkin(id)})}}
applySkin(S.pfac);
window.__fleet={S,setArena,openYard,closeYard,shipDesign,toggleAdmiral,admiralCmd,takeCommand,backToFlag,orderShip,allies,drawSquadron,toggleGunner,setView,swapTurret,rankOf,meritOf,get CAMP(){return CAMP},newCampaign,startFleetBattle,battleOver,openMap,endTurn,endTurnUI,resolvePending,autoBattle,addWrecks,fadeWrecks,hireFleet,extendHire,endHire,forHire,hirePrice,sideOf,expireHires,contractClashes,wreckAt,sawRise,sawEat,sawOrders,sawAuto,sawDown,sawBattles,startSawBattle,routes,travelTurns,fleetPow,playerFleet,roleOf,loadCampaign,openRefit,closeRefit,startSkirmish,NODES,applySkin,SKINS,newGame,startWave,openDock,kill,step,spawnShip,FACTIONS,WAVES};
requestAnimationFrame(frame);
