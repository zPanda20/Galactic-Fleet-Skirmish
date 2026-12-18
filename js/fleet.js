'use strict';
/* ---------- your squadron and Admiral mode ----------
   Ships you commission at refit fight beside your flagship, keep their damage between battles and can be lost.
   Admiral view (Tab): slowed time, a top-down tactical camera and orders. Jump into any ship to fly it yourself. */
const ALLY_COL=0x9fd8ff,ALLY_CSS='#9fd8ff';
const SHIP_COST={corvette:60,frigate:120,destroyer:220,cruiser:420};
const SQUAD_CAP=[0,0,2,4,6];
const PREFIX={kronos:'KDG',ares:'AHS',terran:'TCS',jovian:'JFS',morningstar:'MNV',belt:'Clan'};
const SHIP_NAMES=['Resolute','Vigil','Harrow','Lodestar','Brightwater','Anvil','Corsair','Wayfarer','Halberd','Ember','Tempest','Sable','Meridian','Kestrel','Bastion','Nightjar','Talon','Covenant','Drift','Quarrel','Ironside','Solace','Gambit','Hearth'];
const fleetOf=c=>c.fleet||(c.fleet=[]);
const squadCap=c=>SQUAD_CAP[rankOf(c)];
const canAdmiral=()=>S.mode==='campaign'&&CAMP&&rankOf(CAMP)>=2;
function newShipName(c){const used=new Set(fleetOf(c).map(s=>s.name));const pool=SHIP_NAMES.filter(n=>!used.has(`${PREFIX[c.fac]} ${n}`));return `${PREFIX[c.fac]} ${pool[Math.floor(random()*pool.length)]||'Spare '+(fleetOf(c).length+1)}`}

/* allies in battle */
function spawnAlly(rec,fid,x,z,ang){const f=FACTIONS[fid],base=factionClass(rec.kind,fid),c={...base,name:rec.name,col:ALLY_COL,scrap:0,thrust:base.acc*1.4,rev:base.acc*.7,strafe:base.acc*.5,rot:base.rot};
 const m=buildModel(shipDesign(rec.kind,fid).parts,ALLY_COL,0x49e8ff);m.g.position.set(x,0,z);scene.add(m.g);
 const s={kind:rec.kind,c,team:0,fac:fid,ally:true,rec,x,z,vx:0,vz:0,ang,av:0,hp:min(c.hp,rec.hp),maxHp:c.hp,r:c.r,m,cd:{},flash:0,dead:false,orbit:random()<.5?1:-1,ot:rnd(4,9),charge:0,burst:0,bt:0,pdcT:0,pdcI:0,hitT:0,aimx:0,aimz:0,order:{type:'engage'}};
 for(const k in c.w)s.cd[k]=rnd(.5,2);S.ships.push(s);return s}
function spawnSquadron(c){const P=S.flag,docked=fleetOf(c).filter(r=>r.hp<factionClass(r.kind,c.fac).hp*.3),list=fleetOf(c).filter(r=>!docked.includes(r));if(docked.length)setTimeout(()=>toast(`${docked.map(r=>r.name).join(', ')} too damaged to sail: repair at refit`,3),2800);list.forEach((rec,i)=>{const a=P.ang+PI+(i-(list.length-1)/2)*.5,x=P.x+sin(a)*110,z=P.z+cos(a)*110;const s=spawnAlly(rec,c.fac,x,z,P.ang);s.vx=P.vx;s.vz=P.vz})}
const allies=()=>S.ships.filter(s=>s.ally&&!s.dead);
/* who each ship shoots at */
function aiTarget(s,dt){s.tT=(s.tT||0)-dt;
 if(s.team>0){if(s.tT<=0||!s.tgt||s.tgt.dead){s.tT=1.2;let b=null,bd=1e9;for(const o of S.ships){if(o.dead||o.team===s.team||o.kind==='saw'&&s.team>0)continue;const d=hypot(o.x-s.x,o.z-s.z)*(o===S.flag?.9:o.team===0?1:s.lastT===o.team?.7:1);if(d<bd){bd=d;b=o}}s.tgt=b}return s.tgt}
 const o=s.order||{};if(o.type==='attack'&&o.tgt&&!o.tgt.dead)return s.tgt=o.tgt;if(o.type==='attack')s.order={type:'engage'};
 if(s.tT<=0||!s.tgt||s.tgt.dead){s.tT=1;const reach=s.order&&(s.order.type==='hold'||s.order.type==='move')?s.c.range*1.6:1800;s.tgt=nearestEnemy(s.x,s.z,reach,1)}return s.tgt}
/* orders steer allies; returns [dvx,dvz,speed factor] or null to keep the fighting movement */
function allySteer(s){if(s.hp<s.maxHp*.25&&s!==S.player&&s.order.type!=='withdraw'){s.order={type:'withdraw'};toast(`${s.c.name} is badly damaged and withdrawing`,2.2)}
 const o=s.order||{};if(o.type==='withdraw'){const r=hypot(s.x,s.z)||1;if(r>ARENA+120){s.dead=true;(S.gone=S.gone||[]).push(s);scene.remove(s.m.g);toast(`${s.c.name} has left the battle`,1.8);if(S.lock===s)S.lock=null;S.sel=(S.sel||[]).filter(x=>x!==s);return[0,0,0]}let dx=s.x/r,dz=s.z/r;const e=s.tgt;if(e&&!e.dead){const ex=s.x-e.x,ez=s.z-e.z,el=hypot(ex,ez)||1;dx+=ex/el*.6;dz+=ez/el*.6}return[dx,dz,1.2]}
 if(o.type==='engage'||o.type==='attack')return null;
 if(o.type==='hold')return[0,0,0];let px,pz;if(o.type==='escort'){const F=S.flag;if(!F||F.dead)return null;px=F.x+o.ox;pz=F.z+o.oz}else{px=o.x;pz=o.z}
 const ex=px-s.x,ez=pz-s.z,ed=hypot(ex,ez);if(ed<50)return[0,0,0];return[ex/ed,ez/ed,min(1,ed/260)]}
/* your own navy's strike on the same world: AI ships that fight beside you (not part of your squadron) */
function spawnFriends(c){const t=c.intents.find(x=>x.node===c.battle.node&&x.by===c.fac),P=S.flag;if(!t||!P)return;const kinds=t.g>=3?['destroyer','frigate']:t.g>=2?['frigate','corvette']:['corvette'];
 kinds.forEach((k,i)=>{const a=P.ang+PI/2*(i?1:-1),x=P.x+sin(a)*160,z=P.z+cos(a)*160,s=spawnAlly({name:`${FACTIONS[c.fac].adj} ${CLS[k].name.toLowerCase()}`,kind:k,hp:1e4,temp:true},c.fac,x,z,P.ang);s.vx=P.vx;s.vz=P.vz});
 setTimeout(()=>toast(`${kinds.length} ${FACTIONS[c.fac].adj} ship${kinds.length>1?'s':''} from ${NODES[t.from].name} joining the attack`,2.6),2200)}
function allyLost(s){if(s.rec)s.rec.dead=true;toast(`${s.c.name} lost`,2.4);if(S.lock===s)S.lock=null;S.sel=(S.sel||[]).filter(x=>x!==s);
 if(s===S.player){S.player=S.flag;S.view='captain';toast(`${s.c.name} lost. Back aboard the flagship`,2.6)}}

/* flying a squadron ship yourself */
function updateCommanded(s,dt){const c=s.c,k=keys;let turn=(k.KeyA?1:0)-(k.KeyD?1:0),thr=(k.KeyW?1:0)-(k.KeyS?1:0),str=(k.KeyQ?1:0)-(k.KeyE?1:0);
 if(T.on&&T.L){turn=clamp(turn-T.lx*1.3,-1,1);const y=-T.ly;if(y>.3)thr=min(1,(y-.15)/.55);else if(y<-.5)thr=-1}
 s.av+=clamp(turn*c.rot-s.av,-8*dt,8*dt);s.ang+=s.av*dt;const fx=sin(s.ang),fz=cos(s.ang),lx=cos(s.ang),lz=-sin(s.ang);
 s.vx+=(fx*thr*(thr>0?c.thrust:c.rev)+lx*str*c.strafe)*dt;s.vz+=(fz*thr*(thr>0?c.thrust:c.rev)+lz*str*c.strafe)*dt;
 const lat=s.vx*lx+s.vz*lz;if(!str){const d=clamp(lat,-50*dt,50*dt);s.vx-=lx*d;s.vz-=lz*d}const ns=hypot(s.vx,s.vz),cap=c.max*1.7;if(ns>cap){s.vx*=cap/ns;s.vz*=cap/ns}
 grav(s,dt,1);const r=hypot(s.x,s.z);S.outside=r>ARENA;if(S.outside){const f=(r-ARENA)*.8;s.vx-=s.x/r*f*dt;s.vz-=s.z/r*f*dt}
 S.engT=thr>0?max(.45,thr):.12;if(thr>0&&random()<.8)emit(s.x-fx*s.r*1.1,0,s.z-fz*s.r*1.1,s.vx-fx*150,0,s.vz-fz*150,rnd(.15,.3),s.r*.4+3,PC.cy,.9);
 for(const key in s.cd)s.cd[key]-=dt;const w=c.w||{},man=(mouse.l||T.fire)&&S.state==='play',aim=atan2(S.mx-s.x,S.mz-s.z);
 if(w.rail&&man&&s.cd.rail<=0){s.cd.rail=w.rail.every*.7;slug(s.x+sin(aim)*(s.r+6),s.z+cos(aim)*(s.r+6),aim,1800,s,w.rail.dmg,[.6,.9,1],46,1.4,true);emit(s.x+sin(aim)*(s.r+8),1,s.z+cos(aim)*(s.r+8),0,0,0,.18,40,PC.white);s.vx-=sin(aim)*14;s.vz-=cos(aim)*14;sfx.rail()}
 if(w.md&&man&&s.cd.md<=0){s.cd.md=w.md.every*.7;slug(s.x+sin(aim)*(s.r+4),s.z+cos(aim)*(s.r+4),aim,950,s,w.md.dmg,PC.yel,24,1.6,true);tone(120,50,.3,'square',.08)}
 if(w.ac){if(s.burst>0){s.bt-=dt;if(s.bt<=0){s.bt=.08;s.burst--;const a=aim+rnd(-.03,.03);slug(s.x+sin(a)*(s.r+2),s.z+cos(a)*(s.r+2),a,700,s,w.ac.dmg,PC.cy,9,1.6)}}else if(man&&s.cd.ac<=0){s.cd.ac=w.ac.every*.6;s.burst=w.ac.n}}
 if(w.broad&&man&&s.cd.broad<=0){const cr=(fz*(S.mx-s.x)-fx*(S.mz-s.z))/(hypot(S.mx-s.x,S.mz-s.z)||1);if(abs(cr)>.5){s.cd.broad=w.broad.every;const side=cr>0?1:-1,bx=cos(s.ang)*side,bz=-sin(s.ang)*side;
  for(let i=0;i<w.broad.n;i++){const off=(i/(w.broad.n-1)-.5)*30,ox=s.x+fx*off+bx*10,oz=s.z+fz*off+bz*10,a=atan2(S.mx-ox,S.mz-oz)+rnd(-.035,.035);S.slugs.push({x:ox,z:oz,vx:sin(a)*900+s.vx*.5,vz:cos(a)*900+s.vz*.5,dmg:w.broad.dmg,team:0,life:1.6,col:PC.cy,len:16,big:true,src:s})}noise(.5,400,.4,.8,'lowpass')}}}
function commandedSalvo(){const s=S.player,w=s.c.w||{};if(!w.ms||s.cd.ms>0)return;const t=S.lock&&!S.lock.dead?S.lock:nearestEnemy(S.mx,S.mz,400,1);if(!t)return;S.lock=t;s.cd.ms=w.ms.every*.7;
 for(let i=0;i<w.ms.n;i++)S.launchQ.push({t:i*.12,s,tgt:t,side:i%2?1:-1,spec:{dmg:w.ms.dmg,spd:420,acc:640,turn:3,hp:1,col:[.5,.9,1],size:1}});sfx.msl()}
function takeCommand(s){if(!s||s.dead||!s.ally)return;S.player=s;S.view='captain';S.sel=[];S.fb=null;S.camAng=s.ang;toast(`Commanding ${s.c.name}. Tab: fleet view \u00b7 H: back to the flagship`,3)}
function backToFlag(){if(S.flag&&!S.flag.dead&&S.player!==S.flag){S.player=S.flag;S.view='captain';S.camAng=S.flag.ang;toast('Back aboard the flagship',1.6)}}

/* Admiral view */
function toggleAdmiral(){if(S.view==='admiral'){S.view='captain';S.sel=[];toast('Back at the helm',1.2);return}
 if(S.state!=='play'&&S.state!=='clear'||!S.flag||S.flag.dead)return;
 if(!canAdmiral()){toast(S.mode==='campaign'&&CAMP?`Admiral mode unlocks at ${rankName(CAMP,2)} rank`:'Admiral mode is part of the campaign',2.4);return}
 if(!allies().length){toast('No squadron in this battle. Commission ships at refit',2.6);return}
 backToFlag();S.view='admiral';S.fb=null;S.sel=allies();S.acx=S.flag.x;S.acz=S.flag.z;S.pan=false;toast('Admiral view: time slowed',1.4);tone(400,600,.15,'triangle',.06)}
function pickShip(x,z,team,maxd){let b=null,bd=maxd;for(const s of S.ships){if(s.dead||(team>0?!(s.team>0)||!seen(s):s.team!==team))continue;const[px,py,f]=proj(s.x,s.z);if(!f)continue;const d=hypot(px-x,py-z)-min(30,s.r);if(d<bd){bd=d;b=s}}return b}
function admiralSelect(sx,sy,add){const s=pickShip(sx,sy,0,34);if(!s){if(!add)S.sel=[];return}
 if(add){S.sel=S.sel.includes(s)?S.sel.filter(x=>x!==s):S.sel.concat(s)}else S.sel=[s];
 const now=performance.now();if(s.ally&&S.lastPick===s&&now-S.lastPickT<350)takeCommand(s);S.lastPick=s;S.lastPickT=now}
function admiralOrder(sx,sy){if(!S.sel.length)return;const e=pickShip(sx,sy,1,34);
 if(e){for(const s of S.sel)orderShip(s,{type:'attack',tgt:e});toast(`Attack ${e.c.name}`,1.2)}else{const wx=S.mx,wz=S.mz;S.sel.forEach((s,i)=>orderShip(s,{type:'move',x:wx+(i-(S.sel.length-1)/2)*60,z:wz}));toast('Move',1)}tone(700,900,.06,'square',.04)}
function orderShip(s,o){if(s.order&&s.order.type==='withdraw'&&s.hp<s.maxHp*.25)return;if(s===S.flag){s.apOrder=o;if(o.type==='attack')s.apT=o.tgt;return}if(o.type==='escort'){const n=allies().indexOf(s),a=n/max(1,allies().length)*TAU;o.ox=sin(a)*110;o.oz=cos(a)*110}s.order=o}
function admiralTap(x,y){const own=pickShip(x,y,0,40);if(own){admiralSelect(x,y,true);return}
 ndc.set(x/W*2-1,-(y/H)*2+1);ray.setFromCamera(ndc,cam);if(ray.ray.intersectPlane(plane,hv)){S.mx=hv.x;S.mz=hv.z}admiralOrder(x,y)}
function admiralCmd(k){const sel=S.sel.length?S.sel:allies();
 if(k==='all')S.sel=allies().concat(S.flag&&!S.flag.dead?[S.flag]:[]);
 else if(k==='engage'||k==='hold'||k==='escort')sel.forEach(s=>orderShip(s,{type:k}));
 else if(k==='focus'){const t=S.lock&&!S.lock.dead?S.lock:null;if(!t){toast('Lock a target first',1.4);return}sel.forEach(s=>orderShip(s,{type:'attack',tgt:t}));toast(`Focus fire on ${t.c.name}`,1.4)}
 else if(k==='take'){const s=sel.find(x=>x.ally);if(s)takeCommand(s);else toast('Select a squadron ship first',1.4)}
 else if(k==='helm')toggleAdmiral();
 if(k!=='take'&&k!=='helm'&&k!=='all')toast({engage:'Weapons free: engage at will',hold:'Hold position',escort:'Escort the flagship'}[k]||'',1.3)}
function admiralCamera(dt){const k=keys,sp=S.azoom*.9*dt;let px=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),pz=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0);
 if(px||pz){S.pan=true;S.acx-=px*sp;S.acz+=pz*sp}else if(!S.pan&&S.flag){let cx=S.flag.x,cz=S.flag.z,n=1;for(const s of allies()){cx+=s.x;cz+=s.z;n++}S.acx=lerp(S.acx,cx/n,min(1,dt*2));S.acz=lerp(S.acz,cz/n,min(1,dt*2))}
 const h=S.azoom;cam.position.set(S.acx,h,S.acz-h*.32);cam.lookAt(S.acx,0,S.acz);S.camAng=0}
function drawAdmiral(){g2.lineWidth=1.5;g2.font='600 12px "Chakra Petch",system-ui';g2.textAlign='center';
 for(const s of S.ships){if(s.dead||s.team!==0)continue;const[x,y,f]=proj(s.x,s.z);if(!f)continue;const sel=S.sel.includes(s),[x2]=proj(s.x+s.r,s.z),R=max(12,abs(x2-x)+8);
  g2.strokeStyle=sel?'#ffffff':'rgba(159,216,255,.55)';g2.setLineDash(s===S.flag?[]:[4,3]);g2.beginPath();g2.arc(x,y,R,0,TAU);g2.stroke();g2.setLineDash([]);
  g2.fillStyle=sel?'#ffffff':ALLY_CSS;g2.fillText(s===S.flag?'Flagship':s.c.name,x,y-R-14);const w=46,hf=max(0,s.hp)/s.maxHp;g2.fillStyle='rgba(159,216,255,.2)';g2.fillRect(x-w/2,y-R-9,w,3);g2.fillStyle=hf<.3?HOSTILE:hf<.6?AMBER:ALLY_CSS;g2.fillRect(x-w/2,y-R-9,w*hf,3);
  const o=s===S.flag?s.apOrder:s.order;if(!o)continue;
  if(o.type==='attack'&&o.tgt&&!o.tgt.dead){const[tx,ty]=proj(o.tgt.x,o.tgt.z);g2.strokeStyle='rgba(255,74,74,.7)';g2.beginPath();g2.moveTo(x,y);g2.lineTo(tx,ty);g2.stroke()}
  else if(o.type==='move'){const[tx,ty]=proj(o.x,o.z);g2.strokeStyle='rgba(255,255,255,.5)';g2.setLineDash([5,5]);g2.beginPath();g2.moveTo(x,y);g2.lineTo(tx,ty);g2.stroke();g2.setLineDash([]);g2.beginPath();g2.moveTo(tx-5,ty-5);g2.lineTo(tx+5,ty+5);g2.moveTo(tx+5,ty-5);g2.lineTo(tx-5,ty+5);g2.stroke()}
  else if(o.type==='hold'){g2.fillStyle='#fff';g2.fillText('HOLD',x,y+R+14)}else if(o.type==='withdraw'){g2.fillStyle=AMBER;g2.fillText('WITHDRAWING',x,y+R+14)}else if(o.type==='escort'){g2.fillStyle='rgba(255,255,255,.7)';g2.fillText('ESCORT',x,y+R+14)}}
 const mx=T.on?null:mouse.x,my=mouse.y;if(mx!==null){g2.strokeStyle='rgba(255,255,255,.8)';g2.beginPath();g2.moveTo(mx-8,my);g2.lineTo(mx+8,my);g2.moveTo(mx,my-8);g2.lineTo(mx,my+8);g2.stroke()}}
function updAdmiralPanel(){const on=S.view==='admiral',el=$('p-adm');document.body.classList.toggle('admiral',on);document.body.classList.toggle('cmd',!!(S.player&&S.player.ally));if(!on)return;
 const sel=S.sel.filter(s=>!s.dead),key=sel.map(s=>s.c.name+Math.ceil(s.hp/s.maxHp*10)).join('|');if(el._k===key)return;el._k=key;
 const list=$('adm-sel');list.textContent='';if(!sel.length)list.append(txt('span',T.on?'Tap your ships to select them':'Click your ships to select them. Shift-click adds','note'));
 for(const s of sel){const r=document.createElement('span');r.className='adm-chip';r.textContent=(s===S.flag?'Flagship':s.c.name)+' '+Math.ceil(max(0,s.hp)/s.maxHp*100)+'%';list.append(r)}}

/* refit: the squadron roster */
function drawSquadron(){const c=CAMP,box=$('d-fleet');box.textContent='';if(!S.refit||!c){box.hidden=true;return}box.hidden=false;
 const cap=squadCap(c),fl=fleetOf(c);box.append(txt('h3',`Squadron ${fl.length} / ${cap}`));
 if(!cap){box.append(txt('p',`Admiral mode and a squadron unlock at ${rankName(c,2)} rank. ${MERIT_WHY[c.fac]}`,'note'));return}
 for(const rec of fl){const mx=factionClass(rec.kind,c.fac).hp,miss=mx-rec.hp,cost=Math.ceil(miss/120*35),row=document.createElement('div');row.className='sq-row';
  row.append(txt('span',`${rec.name} \u00b7 ${CLS[rec.kind].name}`),txt('span',`${Math.ceil(rec.hp)} / ${mx}`,'note'));
  const b=txt('button',miss<1?'Ready':`Repair: ${cost}`);b.className='ghost';b.disabled=miss<1||S.scrap<cost;b.onclick=()=>{S.scrap-=cost;rec.hp=mx;refreshDock();drawSquadron()};row.append(b);box.append(row)}
 const buy=document.createElement('div');buy.className='row';
 for(const k of['corvette','frigate','destroyer','cruiser']){if(k==='cruiser'&&rankOf(c)<4)continue;const b=txt('button',`Commission ${CLS[k].name.toLowerCase()}: ${SHIP_COST[k]}`);b.className='ghost';b.disabled=fl.length>=cap||S.scrap<SHIP_COST[k];
  b.onclick=()=>{S.scrap-=SHIP_COST[k];fl.push({kind:k,name:newShipName(c),hp:factionClass(k,c.fac).hp});refreshDock();drawSquadron()};buy.append(b)}
 box.append(buy)}
