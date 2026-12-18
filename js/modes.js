'use strict';
/* ---------- control modes: captain (fly), gunner (man a turret while the AI flies), admiral (command the fleet) ----------
   In the campaign, modes unlock by rank. Promotion runs on one service record, weighted by each faction's culture. */
const RANK_NAMES={
 kronos:['Contractor','Senior Contractor','Squadron Lead','Fleet Director','Executive Admiral'],
 ares:['Lance-Commander','Captain','Commodore','Rear Admiral','Fleet Admiral'],
 terran:['Commander','Captain','Commodore','Rear Admiral','Admiral of the Line'],
 jovian:['Commander','Captain','Commodore','Rear Admiral','Admiral'],
 morningstar:['Initiate','Lantern','Veiled Commodore','Shroud Admiral','Morning Admiral'],
 belt:['Hand','Gunboss','Raid Boss','Clan Chief','Warlord']};
const RANK_AT=[0,120,400,900,1700];
const RANK_UNLOCK=['Captain: you fly, command picks the fights','Gunner mode','Admiral: you command your own fleet','Cruisers for your fleet','Grand Admiral: you run the whole war effort'];
const MERIT_WHY={kronos:'Kronos pays for results: scrap earned counts double.',ares:'Ares promotes on kills and combat merit.',terran:'The Commonwealth promotes on seniority: every turn served counts.',
 jovian:'The Federation promotes those who win fronts: worlds taken count double.',morningstar:'Morningstar trusts captains who come home: clean victories count extra.',belt:'The clans respect reputation: big kills count triple.'};
function meritOf(c){const r=c.rec||{},f=c.fac;let m=(c.kills||0)*5+(c.won||0)*40+(r.taken||0)*60+(r.held||0)*50;
 if(f==='ares')m+=(c.kills||0)*5;if(f==='terran')m+=(c.turn-1)*15;if(f==='jovian')m+=(r.taken||0)*60;if(f==='morningstar')m+=(r.clean||0)*40;if(f==='kronos')m+=Math.round((c.earned||0)*.5);if(f==='belt')m+=(r.big||0)*20;
 return Math.round(m)}
function rankOf(c){const m=meritOf(c);let i=0;while(i<RANK_AT.length-1&&m>=RANK_AT[i+1])i++;return max(i,c.floor||0)}
const rankName=(c,i)=>(RANK_NAMES[c.fac]||RANK_NAMES.jovian)[i===undefined?rankOf(c):i];
const canGunner=()=>S.mode!=='campaign'||!CAMP||rankOf(CAMP)>=1;

/* gunner mode */
function setView(v,gun){const P=S.player;if(!P||P.dead||S.state!=='play'&&S.state!=='clear')return;
 if(v==='gunner'&&!canGunner()){toast(`Gunner mode unlocks at ${rankName(CAMP,1)} rank`,2.4);return}
 S.view=v;if(gun)S.gun=gun;S.fb=null;S.prompt=null;
 if(v==='gunner'){toast(S.gun==='pdc'?'Manning the PDCs. The helm is on autopilot':'Manning the railgun. The helm is on autopilot',2);tone(520,780,.12,'square',.05)}
 else{toast('Back at the helm',1.4);tone(780,520,.12,'square',.05)}}
function toggleGunner(){if(S.view==='gunner')setView('captain');else setView('gunner',S.prompt?S.prompt.gun:S.gun)}
function swapTurret(){if(S.view!=='gunner')return;S.gun=S.gun==='rail'?'pdc':'rail';toast(S.gun==='pdc'?'PDC turret':'Railgun turret',1.2)}
/* the flight computer: keep a fighting range around the target, stay clear of the moon and the zone edge */
function autopilot(s,dt){const T0=s.apT&&!s.apT.dead&&s.apT.team>0?s.apT:(S.lock&&!S.lock.dead?S.lock:nearestEnemy(s.x,s.z,4000,1));s.apT=T0;
 s.apSw=(s.apSw||0)-dt;if(s.apSw<=0){s.apSw=rnd(6,11);s.apOrb=random()<.5?1:-1}const orb=s.apOrb||1;let dvx,dvz;
 if(T0){const dx=T0.x-s.x,dz=T0.z-s.z,d=hypot(dx,dz)||1,ux=dx/d,uz=dz/d,rad=clamp((d-470)/300,-1,1);dvx=ux*rad*1.2+(-uz*orb)*(1-abs(rad)*.5);dvz=uz*rad*1.2+(ux*orb)*(1-abs(rad)*.5)}
 else{dvx=-s.vx*.01;dvz=-s.vz*.01}
 {const px=s.x+s.vx*1.6,pz=s.z+s.vz*1.6,md=min(hypot(s.x,s.z),hypot(px,pz)),ex=hypot(px,pz)<hypot(s.x,s.z)?px:s.x,ez=hypot(px,pz)<hypot(s.x,s.z)?pz:s.z,el=hypot(ex,ez)||1;if(md<MR+300){const k=(MR+300-md)/80;dvx+=ex/el*k*2.5;dvz+=ez/el*k*2.5}const md2=hypot(s.x,s.z);if(md2>ARENA-250){dvx-=s.x/md2;dvz-=s.z/md2}}
 {const[rx,rz]=rockAvoid(s,3);dvx+=rx;dvz+=rz}
 const o=s.apOrder;if(o&&(o.type==='engage'||o.type==='escort'))s.apOrder=null;
 if(o&&o.type==='move'){const ex=o.x-s.x,ez=o.z-s.z,ed=hypot(ex,ez);if(ed<70)s.apOrder={type:'hold'};else{dvx=ex/ed;dvz=ez/ed}}
 if(o&&o.type==='hold'){const fwd=s.vx*sin(s.ang)+s.vz*cos(s.ang),ta=T0?atan2(T0.x-s.x,T0.z-s.z):s.ang;return{turn:clamp(angDiff(s.ang,ta)*2,-1,1),thr:fwd>20?-1:0}}
 const dl=hypot(dvx,dvz);if(dl<.05)return{turn:0,thr:0};const hd=atan2(dvx,dvz),err=angDiff(s.ang,hd),along=s.vx*sin(hd)+s.vz*cos(hd);
 const inb=-(s.x*s.vx+s.z*s.vz)/(hypot(s.x,s.z)||1);
 return{turn:clamp(err*2.2,-1,1),thr:abs(err)<.55&&along<230?1:(along>320||inb>140&&hypot(s.x,s.z)<MR+380)&&abs(err)<1.2?-1:0}}
function manualPdc(s,dt){S.mpT=(S.mpT||0)-dt;if(S.mpT>0)return;S.mpT=.026;const a0=atan2(S.mx-s.x,S.mz-s.z),lx=cos(s.ang),lz=-sin(s.ang),fx=sin(s.ang),fz=cos(s.ang),mt=[[-6.2,6],[6.2,6],[0,-12]][(S.mpI=(S.mpI||0)+1)%3];
 const ox=s.x+lx*mt[0]+fx*mt[1],oz=s.z+lz*mt[0]+fz*mt[1],a=atan2(S.mx-ox,S.mz-oz)+rnd(-.022,.022),spd=1500;
 S.slugs.push({x:ox,z:oz,vx:sin(a)*spd+s.vx*.5,vz:cos(a)*spd+s.vz*.5,dmg:1.5,team:0,life:.45,col:PC.yel,len:16,pdc:true,src:s});sfx.pdc();if(s.turret)s.turret.rotation.y=angDiff(s.ang,a0)}
/* systems the gunner isn't manning keep working on their own */
function autoWeapons(s,dt){const T0=s.apT;if(!T0)return;
 if(S.view==='gunner'&&S.gun==='pdc'||S.view==='admiral'){if(S.railCd<=0){const p=leadPt(s,T0,2400),d=hypot(T0.x-s.x,T0.z-s.z);if(d<1500){S.railCd=RAIL[S.load.rail].cd*1.25;fireRail(p[0]+rnd(-14,14),p[1]+rnd(-14,14),1)}}}
 S.autoMsl=(S.autoMsl||0)-dt;if(S.autoMsl<=0&&S.ammo>0&&hypot(T0.x-s.x,T0.z-s.z)<1200){S.autoMsl=8;const keep=S.lock;S.lock=T0;fireSalvo();if(keep&&!keep.dead)S.lock=keep}}
/* the game offers the guns at big moments */
function gunPrompts(dt){const P=S.player;S.promptCd=(S.promptCd||0)-dt;if(S.prompt){S.prompt.t-=dt;if(S.prompt.t<=0)S.prompt=null}
 if(S.view!=='captain'||S.promptCd>0||S.state!=='play'||!canGunner()||!P||P.dead)return;let inc=0;for(const m of S.missiles)if(m.team>0&&!m.dead&&hypot(m.x-P.x,m.z-P.z)<900)inc++;
 const key=T.on?'tap Gun':'press G';
 if(inc>=6){S.prompt={gun:'pdc',t:5};S.promptCd=25;toast(`Missile swarm inbound: ${key} to man the PDCs`,5);return}
 if(S.railCd<=0)for(const e of S.ships)if(!e.dead&&e.team>0&&e.r>=19&&seen(e)&&hypot(e.x-P.x,e.z-P.z)<900){S.prompt={gun:'rail',t:5};S.promptCd=25;toast(`${e.c.name} in range: ${key} to take the railgun`,5);return}}
function modeLabel(){if(S.player&&S.player.ally)return 'COMMANDING · '+S.player.c.name.toUpperCase();if(S.view==='gunner')return S.gun==='pdc'?'GUNNER \u00b7 PDC':'GUNNER \u00b7 RAILGUN';if(S.view==='admiral')return 'ADMIRAL';return 'CAPTAIN'}
