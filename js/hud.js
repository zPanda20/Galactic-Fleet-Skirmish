'use strict';
/* ---------- faction HUD skins: same layout and data, different dress (see the Faction UI page of the ship styles canvas) ---------- */
const HOSTILE='#FF4A4A',AMBER='#FFB020';
const NUMW=['None','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'];
const ORDW=['','First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Last'];
function roman(n){if(n<=0)return '\u2014';let s='';for(const[a,b]of[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=a){s+=b;n-=a}return s}
const fmtN=n=>Math.round(n).toLocaleString('en-GB');
const kk=(k,c)=>`<i data-k="${k}"${c?` class="${c}"`:''}></i>`;
const gg=(k,t,n)=>`<span class="gg ${t}" data-g="${k}" data-n="${n||10}"></span>`;
const RANKS=[[0,'ENSIGN'],[300,'LIEUTENANT'],[900,'LANCE-CAPTAIN'],[1800,'CAPTAIN'],[3000,'COMMODORE'],[5000,'ADMIRAL']];
const plural=(n,w)=>`${n} ${w}${n===1?'':w===w.toUpperCase()?'S':'s'}`;
function warnKind(D){return D.inc?'msl':D.outside?'out':D.hp<.3?'crit':''}
const SKINS={
 kronos:{ret:'kronos',lockFmt:(n,d,h)=>`${n} \u00b7 ${d} m \u00b7 hull ${h}%`,
  obj:`<div class="pn"><div class="hd"><span>Contract milestone</span><span class="pill">${kk('cid')}</span></div><div class="logo"><svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true"><ellipse cx="13" cy="7" rx="11.5" ry="4.2" fill="none" stroke="#3D8BD9" stroke-width="1.8" transform="rotate(-12 13 7)"/><circle cx="13" cy="7" r="3.8" fill="#0F172A"/></svg>KRONOS</div><div class="ttl">${kk('title')}</div><div class="mut">${kk('sub')}</div>${gg('prog','bar')}</div>`,
  score:`<div class="pn"><div class="hd"><span>Earnings this contract</span></div><div class="big">${kk('earn')}</div><div class="r mut"><span>${kk('kills')}</span>${kk('last','ok')}</div><div class="r mut" style="margin-top:5px"><span>Client</span><span class="cl" id="klient">${kk('client')}</span></div></div>`,
  hull:`<div class="pn"><div class="hd"><span>Asset condition</span><span class="pill">${kk('hp')}</span></div><div class="r"><span>Hull</span><span>${kk('hp')}</span></div>${gg('hull','bar')}<div class="r"><span>Flight assist</span>${kk('fa')}</div><div class="note fl">Repair costs billed to client</div></div>`,
  vel:`<div class="pn"><div class="hd"><span>Velocity</span>${kk('flip','pill')}</div><div class="big">${kk('spd')} <span class="mut" style="font-size:14px">m/s</span></div>${gg('spd','bar')}</div><div class="note fl">${kk('vnote')}</div>`,
  ord:`<div class="pn"><div class="hd"><span>Ordnance</span><span class="pill">Rented</span></div><div class="r"><span>${kk('railName')}</span>${kk('rail')}</div>${gg('rail','bar')}<div class="r"><span>${kk('mslName')}</span><span>${kk('ammo')} <span class="mut">\u00b7 \u20a1400 ea</span></span></div><div class="r"><span>PDC</span><span>${kk('pdc')}</span></div><div class="r"><span>Target</span><span class="mut">${kk('lock')}</span></div></div>`,
  warn:`<div class="wp">${kk('warn')}</div>`,
  xtra:`<div class="tk"><b>LIVE</b><div class="tw"><span>${kk('tick')}\u2003\u00b7\u2003${kk('tick')}\u2003\u00b7\u2003</span></div></div>`,
  vals(D){const p=Math.round(D.hp*100)+'%',w=warnKind(D),cl=FACTIONS[S.client]||FACTIONS.terran;return{cid:'K-'+(2290+D.wave),title:D.wname,sub:`${plural(D.left,'hostile')} \u00b7 milestone ${D.wave} of ${D.waves}`,
   earn:'\u20a1'+fmtN(D.earned*120),kills:plural(D.kills,'kill'),last:D.lastBounty?`+\u20a1${fmtN(D.lastBounty*120)} last kill`:'',client:cl.name,hp:p,fa:D.fa?'On':'Off','fa.c':D.fa?'':'amber',flip:D.flip,spd:D.spd,
   vnote:D.fa?'Fuel efficiency: within contract terms':'Flight assist off: fuel at your own cost',railName:D.railName,rail:D.ready?'Ready':Math.round(D.rail*100)+'%','rail.c':D.ready?'ok':'mut',mslName:D.mslName,ammo:`${D.ammo} / ${D.mag}`,pdc:D.pdc,lock:D.lock||'None',
   warn:w==='msl'?`Incoming \u00b7 ${plural(D.inc,'missile')}`:w==='out'?'Leaving the contract zone':w==='crit'?`Asset critical \u00b7 hull ${p}`:'',
   tick:`KRONOS DEFENCE GROUP \u00b7 CONTRACT K-${2290+D.wave} \u00b7 CLIENT: ${cl.name.toUpperCase()} \u00b7 TARGET: ${D.enemy.toUpperCase()} \u00b7 BASE \u20a148,200 \u00b7 +\u20a11,200 PER KILL \u00b7 HAZARD BONUS ACTIVE \u00b7 REPAIRS BILLED TO CLIENT \u00b7 KDG +2.4%`}},
  live(D){const e=$('klient'),c=(FACTIONS[S.client]||FACTIONS.terran).css;if(e&&e._c!==c){e._c=c;e.style.background=c;e.style.color='#0F172A'}}},
 ares:{ret:'ares',lockFmt:(n,d,h)=>`${n} \u00b7 ${d} M \u00b7 HULL ${h}%`.toUpperCase(),
  obj:`<div class="eye">${kk('eye')}</div><div class="ttl">${kk('title')}</div><div class="sub">${kk('sub')}</div>`,
  score:`<div class="eye" style="letter-spacing:7px">MERIT</div><div class="big">${kk('merit')}</div><div class="sm" style="margin:4px 0 6px">${kk('kills')}</div><div class="rk"><span class="chev">${kk('chev')}</span>${kk('rank')}</div>${gg('merit','seg',10)}<div class="sm fl">${kk('next')}</div>`,
  hull:`<div class="pn"><div class="tab"><span>HULL ${kk('hpn')}</span><u></u></div><div class="bd"><div class="r"><span>INTEGRITY</span>${kk('hp')}</div>${gg('hull','seg',12)}<div class="r"><span>ASSIST</span>${kk('fa')}</div></div></div>`,
  vel:`<div class="big" style="font-size:54px">${kk('spd')}<span style="font-size:18px"> M/S</span></div>${gg('spd','seg',10)}<div class="motto">${kk('motto')}</div>`,
  ord:`<div class="pn"><div class="tab"><span>ARMAMENT</span><u></u></div><div class="bd"><div class="r"><span>${kk('railName')}</span>${kk('rail')}</div>${gg('rail','seg',10)}<div class="r"><span>MISSILES</span>${kk('ammo')}</div><div class="r"><span>PDC</span>${kk('pdc')}</div><div class="r"><span>LOCK</span>${kk('lock')}</div></div></div>`,
  warn:`<div class="wp"><u></u><span>${kk('warn')}</span><u></u></div>`,
  xtra:`<div class="grid"></div><div class="mk" style="left:12px;top:12px"></div><div class="mk" style="right:12px;top:12px"></div><div class="mk" style="left:12px;bottom:12px"></div><div class="mk" style="right:12px;bottom:12px"></div>`,
  vals(D){const merit=D.earned*3+D.kills*10;let ri=0;while(ri<RANKS.length-1&&merit>=RANKS[ri+1][0])ri++;const lo=RANKS[ri][0],hi=RANKS[min(ri+1,RANKS.length-1)][0],w=warnKind(D),hp=Math.round(D.hp*100);
   const tally=D.kills?('IIII '.repeat(Math.floor(D.kills/5))+'I'.repeat(D.kills%5)).trim():'\u2014';D.g.merit=hi>lo?(merit-lo)/(hi-lo):1;
   return{eye:`ENGAGEMENT ${D.wave} / ${D.waves}`,title:D.wname.toUpperCase(),sub:D.boss?'ROGUE AI \u00b7 NO QUARTER':`${plural(D.left,'TARGET').toUpperCase()} \u00b7 NO QUARTER`,merit:fmtN(merit),kills:`KILLS ${D.kills} \u00b7 ${tally}`,
    chev:'\u2227'.repeat(ri+1),rank:RANKS[ri][1],next:hi>merit?`${fmtN(hi-merit)} MERIT TO PROMOTION`:'HIGHEST RANK',hpn:hp,hp:hp+'%','hp.c':D.hp<.3?'hostile':D.hp<.6?'amber':'',fa:D.fa?'ON':'OFF','fa.c':D.fa?'':'amber',spd:D.spd,
    motto:D.flip?D.flip.toUpperCase():'STRENGTH IS THE ONLY TREATY',railName:D.railName.toUpperCase(),rail:D.ready?'CHARGED':'CHARGING','rail.c':D.ready?'':'amber',ammo:`${D.ammo} / ${D.mag}`,pdc:D.pdc.toUpperCase(),lock:D.lock?D.lock.toUpperCase():'\u2014',
    warn:w==='msl'?`INCOMING \u00b7 ${plural(D.inc,'MISSILE')}`:w==='out'?'LEAVING THE ENGAGEMENT ZONE':w==='crit'?'HULL CRITICAL':''}}},
 terran:{ret:'terran',lockFmt:(n,d,h)=>`CONTACT ${n} \u00b7 ${d} M \u00b7 HULL ${h}%`.toUpperCase(),
  obj:`<div class="pn"><div class="hd"><b>Engagement order</b><span>FORM TC-12</span></div><div class="fr"><span>ORDER</span><span>${kk('order')}</span></div><div class="ttl">${kk('title')}</div><div class="fr"><span>HOSTILES ON FILE</span>${kk('left')}</div><div class="fr fl"><span>REF</span>${kk('ref')}</div></div>`,
  score:`<div class="pn"><div class="hd"><b>Confirmed kills</b><span>FORM TC-40/K</span></div><div class="big">${kk('kills')}</div><div class="fr"><span>STATUS</span>${kk('status')}</div><div class="fr"><span>TIME ON ORDER</span>${kk('time')}</div><div class="fr"><span>SCRAP REQUISITIONED</span>${kk('scrap')}</div><div class="bc fl"></div></div>`,
  hull:`<div class="pn"><div class="hd"><b>Hull integrity \u00b7 ${kk('hp')}</b><span>FORM TC-88/H</span></div>${gg('hull','box',12)}<div class="fr"><span>FLIGHT ASSIST</span>${kk('fa')}</div></div>`,
  vel:`<div class="pn" style="text-align:left"><div class="hd"><b>Velocity declaration</b><span>TC-3</span></div><div class="big" style="text-align:center">${kk('spd')} <span style="font-size:14px">m/s</span></div>${gg('spd','box',12)}<div class="fr"><span>MANOEUVRE</span>${kk('flip')}</div></div>`,
  ord:`<div class="pn" style="padding-bottom:12px"><div class="hd"><b>Ordnance requisition</b><span>FORM TC-19/W</span></div><div class="fr"><span>${kk('railName')}</span>${kk('rail')}</div><div class="fr"><span>MISSILES ISSUED</span>${kk('ammo')}</div><div class="fr"><span>PDC POSTURE</span>${kk('pdc')}</div><div class="fr"><span>TARGET</span>${kk('lock')}</div><div class="r" style="align-items:center">${gg('rail','box',7)}<div class="stamp fl">APPROVED FOR<br>ENGAGEMENT</div></div></div>`,
  warn:`<div class="wp"><b>${kk('notice')}</b><span>${kk('warn')}</span></div>`,
  xtra:'',
  vals(D){const w=warnKind(D),t=Math.floor(D.t),hp=Math.round(D.hp*100);return{order:`ENG ${D.wave} OF ${D.waves}`,title:D.wname,left:D.left,ref:`TC/ENG/${2290+D.wave}`,kills:D.kills,status:D.kills?'Pending review':'Nil return',
   time:`${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`,scrap:D.scrap,hp:hp+'%',fa:D.fa?'AUTHORISED':'REVOKED','fa.c':D.fa?'':'amber',spd:D.spd,flip:D.flip?D.flip.toUpperCase():'NONE FILED',
   railName:D.railName.toUpperCase(),rail:D.ready?'READY':'PENDING','rail.c':D.ready?'':'amber',ammo:`${D.ammo} / ${D.mag}`,pdc:D.pdc.toUpperCase(),lock:D.lock?D.lock.toUpperCase():'NONE ASSIGNED',
   notice:w==='msl'?'NOTICE 77-A':w==='out'?'NOTICE 12-C':'NOTICE 3-F',warn:w==='msl'?`INCOMING ORDNANCE \u00b7 ${plural(D.inc,'UNIT')}`:w==='out'?'UNAUTHORISED DEPARTURE FROM ZONE':w==='crit'?'HULL BELOW TOLERANCE':''}}},
 jovian:{ret:'jovian',lockFmt:(n,d,h)=>`${n} \u00b7 ${(d/1000).toFixed(1)} KM \u00b7 HULL ${h}%`.toUpperCase(),
  obj:`<div class="eye">${kk('eye')}</div><div class="ttl">${kk('title')}</div><div class="sub">${kk('sub')}</div>`,
  score:`<div class="pn"><div class="hd">KILLS ${kk('kills')}</div><div class="cal fl"><span class="moons">\u25cf\u25cf\u25cf\u25cb</span>FOR CALLISTO</div><div class="hd">TRACKS ${kk('tracks')}</div><div class="trk" id="trk"></div></div>`,
  hull:`<div class="pn"><div class="hd">HULL ${kk('hp')}</div>${gg('hull','bar')}<div class="r" style="margin-top:6px"><span>Flight assist</span>${kk('fa')}</div></div>`,
  vel:`<div class="big">${kk('spd')} <span style="font-size:16px">m/s</span></div>${gg('spd','bar')}<div class="cap">${kk('cap')}</div>`,
  ord:`<div class="pn"><div class="hd">SALVO</div><div class="r"><span>${kk('mslName')}</span>${kk('ammo')}</div>${gg('ammo','cells',16)}<div class="r"><span>${kk('railName')}</span>${kk('rail')}</div>${gg('rail','bar')}<div class="r"><span>PDC</span>${kk('pdc')}</div><div class="r"><span>Lock</span>${kk('lock')}</div></div>`,
  warn:`<div class="wp">${kk('warn')}</div>`,
  xtra:'',
  vals(D){const w=warnKind(D);return{eye:`WAVE ${D.wave} / ${D.waves}`,title:D.wname,sub:D.boss?'rogue AI \u00b7 all cells free':`${plural(D.left,'hostile')} \u00b7 swarm doctrine active`,kills:D.kills,tracks:D.tracks,hp:Math.round(D.hp*100)+'%',
   fa:D.fa?'On':'Off','fa.c':D.fa?'':'amber',spd:D.spd,cap:D.flip?D.flip.toUpperCase():`ASSIST ${D.fa?'ON':'OFF'} \u00b7 ${T.on?'FLIP BURN READY':'SPACE TO FLIP'}`,mslName:D.mslName.replace(/ missiles| rockets/,'').replace('Heavy ','')+' cells',ammo:`${D.ammo} / ${D.mag}`,
   railName:D.railName,rail:D.ready?'Ready':Math.round(D.rail*100)+'%','rail.c':D.ready?'':'amber',pdc:D.pdc,lock:D.lock||'\u2014',
   warn:w==='msl'?`INCOMING \u00b7 ${plural(D.inc,'MISSILE')}`:w==='out'?'LEAVING THE BATTLESPACE':w==='crit'?'HULL CRITICAL':''}},
  live(D,dt){this.tt=(this.tt||0)-dt;if(this.tt>0)return;this.tt=.25;const e=$('trk');if(!e)return;const P=S.player,rows=[],code={corvette:'CRV',frigate:'FRG',destroyer:'DST',cruiser:'CRU',arsenal:'ARS',saw:'SAW',drone:'DRN'};
   for(const s of S.ships)if(!s.dead&&s.team===1&&seen(s))rows.push({n:code[s.kind]+'-'+(s.tid||(s.tid=S.tidN=(S.tidN||0)+1)),d:hypot(s.x-P.x,s.z-P.z),f:max(0,s.hp)/s.maxHp,h:1});
   let mc=0,md=1e9;for(const m of S.missiles)if(m.team===1&&!m.dead){mc++;md=min(md,hypot(m.x-P.x,m.z-P.z))}if(mc)rows.push({n:'MSL \u00d7'+mc,d:md,f:1,h:1});
   rows.sort((a,b)=>a.d-b.d);let h='';rows.slice(0,6).forEach((r,i)=>{h+=`<span>T-${String(i+1).padStart(2,'0')}</span><span class="hostile">${r.n}</span><span>${(r.d/1000).toFixed(1)}</span><em class="hostile" style="width:${Math.round(r.f*100)}%"></em>`});e.innerHTML=h}},
 morningstar:{ret:'morningstar',lockFmt:(n,d,h)=>`${n} \u00b7 ${d} m \u00b7 hull ${h}%`,
  obj:`<div class="eye">${kk('eye')}</div><div class="ttl">${kk('title')}</div><div class="it">${kk('sub')}</div>`,
  score:`<div class="eye" style="letter-spacing:6px">SILENCED</div><div class="rom">${kk('rom')}</div><div class="it fl">and none saw the blade</div>`,
  hull:`<div class="pn"><div class="hd">Vessel \u00b7 ${kk('hp')}</div><div class="r"><span>Hull</span>${kk('hp')}</div>${gg('hull','bar')}<div class="r"><span>Assist</span>${kk('fa')}</div></div>`,
  vel:`<div class="big">${kk('spd')} <span style="font-size:15px;font-family:var(--fb)">m/s</span></div>${gg('spd','bar')}<div class="it">${kk('motto')}</div>`,
  ord:`<div class="pn"><div class="hd">Instruments</div><div class="r"><span>${kk('railName')}</span>${kk('rail')}</div>${gg('rail','bar')}<div class="r"><span>Missiles</span>${gg('ammo','stars',16)}</div><div class="r"><span>PDC</span>${kk('pdc')}</div><div class="r"><span>Marked</span>${kk('lock')}</div></div>`,
  warn:`<div class="wp">${kk('warn')}</div><div class="wsub fl">${kk('wsub')}</div>`,
  xtra:`<div class="pn shroud"><div class="hd">The Shroud</div><div class="r" style="justify-content:flex-start;gap:14px"><div class="ring" id="ring">\u2726</div><div><div style="font-size:20px">${kk('shr')}</div><div class="it" style="font-size:16px">${kk('sig')}</div></div></div><div class="r" style="margin-top:6px"><span>Thermal</span>${kk('therm')}</div></div>`,
  vals(D){const w=warnKind(D),hp=Math.round(D.hp*100),shr=Math.round(clamp(100-(S.eng||0)*42,8,99));D.shr=shr;
   return{eye:D.boss?`THE LAST TRIAL \u00b7 ${D.wave} / ${D.waves}`:`THE ${ORDW[D.wave].toUpperCase()} TRIAL \u00b7 ${D.wave} / ${D.waves}`,title:D.wname,sub:D.left?`${NUMW[D.left]||D.left} still burn${D.left===1?'s':''}. Extinguish ${D.left===1?'it':'them'}.`:'All is quiet.',
    rom:roman(D.kills),hp:hp+'%',fa:D.fa?'Held':'Released','fa.c':D.fa?'':'amber',spd:D.spd,motto:D.flip||'Unseen, we endure.',railName:D.railName,rail:D.ready?'Ready':Math.round(D.rail*100)+'%','rail.c':D.ready?'':'amber',pdc:D.pdc,lock:D.lock||'\u2014',
    shr:shr+'%',sig:shr>80?'Signature: nothing at all':shr>50?'Signature: a whisper':'Signature: a flare',therm:shr>80?'Cold':shr>50?'Warm':'Burning','therm.c':shr>50?'':'amber',
    warn:w==='msl'?`Incoming \u00b7 ${plural(D.inc,'missile')}`:w==='out'?'You stray beyond the veil':w==='crit'?'The vessel falters':'',wsub:w==='msl'?'They have glimpsed us. Let them glimpse nothing more.':w==='crit'?'Endure.':''}},
  live(D){const e=$('ring');if(e&&e._v!==D.shr){e._v=D.shr;e.style.setProperty('--v',D.shr+'%')}}},
 belt:{ret:'belt',lockFmt:(n,d,h)=>`${n} ${d}M HULL ${h}% STRIP IT`.toUpperCase(),
  obj:`<div class="eye">${kk('eye')}</div><div class="ttl">${kk('title')}</div><div class="mrk">${kk('sub')}</div>`,
  score:`<div class="ban"><div class="x">\u2715</div><big>${kk('left')}</big>to strip<div style="font-family:VT323,monospace;font-size:19px;margin-top:6px">scrap ${kk('scrap')}</div></div>`,
  hull:`<div class="crt"><div>&gt; HULL ${kk('hp')}_</div>${gg('hull','hash',14)}<div>&gt; ASSIST ${kk('fa')}</div></div>`,
  vel:`<div class="big">${kk('spd')} M/S</div>${gg('spd','hash',16)}<div class="mrk" style="color:#F2EDE4">${kk('motto')}</div>`,
  ord:`<div class="crt am"><div class="sticky fl">DONT OVERHEAT AGAIN</div><div>&gt; GUNS_</div><div>RAIL ...... ${kk('rail')}</div><div>MSL ....... ${kk('ammo')}</div><div>PDC ....... ${kk('pdc')}</div><div>LOCK ...... ${kk('lock')}</div></div>`,
  warn:`<div class="wp">${kk('warn')}</div>`,
  xtra:'',
  vals(D){const w=warnKind(D),bigs=S.ships.some(s=>s.team===1&&!s.dead&&s.r>=17);return{eye:`WAVE ${D.wave}/${D.waves}`,title:D.wname.toUpperCase(),sub:D.left===0?'all stripped.':D.left===1?'1 left. finish it.':`${D.left} left. ${bigs?'fat ones.':'strip em.'}`,
   left:D.left===1?'1 HULL':`${D.left} HULLS`,scrap:D.scrap,hp:Math.round(D.hp*100)+'%',fa:D.fa?'ON':'OFF',spd:D.spd,motto:D.flip?D.flip.toLowerCase()+'!!':D.spd>380?'dont redline it this time':'steady. steady.',
   rail:D.ready?'READY':'WAIT','rail.c':D.ready?'':'hostile',ammo:`${D.ammo}/${D.mag}`,pdc:D.pdc==='Aggressive'?'AGGRO':'DEF',lock:D.lock?D.lock.toUpperCase().replace(/ SHIP$/,'').split(' ').pop():'--',
   warn:w==='msl'?`INCOMING!! ${plural(D.inc,'missile')}`:w==='out'?'TOO FAR OUT. TURN BACK':w==='crit'?'HULL GOING. FIX IT':''}}}
};
const HUDP=['obj','warn','score','hull','vel','ord','xtra'];
var HUDK='';let hudK={},hudG=[],radarC=null,radarT=0;
function applySkin(fid){if(!SKINS[fid])fid='kronos';HUDK=fid;const sk=SKINS[fid];document.body.className=document.body.className.replace(/\bsk-\w+/g,'').trim()+' sk-'+fid;
 for(const p of HUDP)$('p-'+p).innerHTML=sk[p]||'';hudK={};hudG=[];
 document.querySelectorAll('#hud [data-k]').forEach(e=>{(hudK[e.dataset.k]=hudK[e.dataset.k]||[]).push(e)});
 document.querySelectorAll('#hud [data-g]').forEach(e=>{const t=e.classList[1],n=+e.dataset.n;if(t==='bar')e.appendChild(document.createElement('b'));else if(t!=='hash')for(let i=0;i<n;i++)e.appendChild(document.createElement('b'));hudG.push({e,k:e.dataset.g,t,n,v:-1,st:''})});
 radarC=null;hudScale()}
function hudScale(){const k=T.on?clamp(min(W/1280,H/720)*1.25,.5,.85):clamp(min(W/1280,H/720),.6,1.25);$('hud').style.setProperty('--k',k.toFixed(3));radarC=null}
function radarGeom(){if(T.on){const rr=40;return{rr,cx:W-rr-16,cy:118}}radarT--;if(!radarC||radarT<=0){radarT=30;const r=$('p-hull').getBoundingClientRect(),rr=min(64,W*.09);radarC={rr,cx:r.left+rr,cy:max(rr+12,r.top-rr-20)}}return radarC}
function hudData(){const P=S.player,w=WAVES[S.wave],ef=FACTIONS[S.wfac],rg=RAIL[S.load.rail],m=MSL[S.load.msl],rail=1-clamp(S.railCd/rg.cd,0,1);let left=0,tracks=0;
 for(const s of S.ships)if(s.team===1&&!s.dead){left++;if(seen(s))tracks++}let inc=0;for(const m2 of S.missiles)if(m2.team===1&&!m2.dead){tracks++;if(hypot(m2.x-P.x,m2.z-P.z)<700)inc++}
 const spd=Math.round(hypot(P.vx,P.vz)),tot=max(1,S.waveTotal||1);
 return{wave:S.wave+1,waves:WAVES.length,boss:!!w.boss,wname:w.boss?'BUZZSAW':w.name,enemy:ef?ef.name:'BUZZSAW',left,tracks,kills:S.kills,scrap:S.scrap,earned:S.earned||0,lastBounty:S.lastBounty||0,hp:max(0,P.hp)/P.maxHp,spd,fa:S.fa,
  flip:S.fb?{cut:'Engines cut',flip:'Flipping',burn:'Hard burn'}[S.fb.ph]:'',rail,ready:rail>=1,railName:rg.name,ammo:S.ammo,mag:m.mag,mslName:m.name,lock:S.lock&&!S.lock.dead?S.lock.c.name:'',pdc:S.load.pdc==='aggressive'?'Aggressive':'Defensive',
  inc,outside:S.outside&&!P.dead,t:S.t-(S.waveT0||0),g:{prog:w.boss?(()=>{const z=S.ships.find(s=>s.kind==='saw');return z?1-max(0,z.hp)/z.maxHp:1})():1-left/tot,hull:max(0,P.hp)/P.maxHp,spd:min(1,spd/430),rail,ammo:S.ammo/m.mag}}}
let warnBeep=0;
function updHud(dt){const P=S.player;if(!P||S.state==='title'||!HUDK)return;const sk=SKINS[HUDK],D=hudData(),v=sk.vals(D);
 for(const k in hudK){const s=v[k]===undefined?'':String(v[k]),c=v[k+'.c'];for(const e of hudK[k]){if(e._v!==s){e._v=s;e.textContent=s}if(c!==undefined&&e._c!==c){e._c=c;e.className=c}}}
 const hs=D.hp<.3?'crit':D.hp<.6?'dmg':'';
 for(const g of hudG){const f=clamp(D.g[g.k]||0,0,1),q=Math.round(f*200),st=g.k==='hull'?hs:'';if(q===g.v&&st===g.st)continue;g.v=q;if(st!==g.st){g.e.classList.remove('dmg','crit');if(st)g.e.classList.add(st);g.st=st}
  if(g.t==='bar')g.e.firstChild.style.width=(f*100).toFixed(1)+'%';else if(g.t==='hash'){const n=Math.round(f*g.n);g.e.textContent='['+'#'.repeat(n)+'.'.repeat(g.n-n)+']'}else{const n=g.t==='cells'||g.t==='stars'?Math.ceil(f*g.n-.001):Math.round(f*g.n);for(let i=0;i<g.n;i++)g.e.children[i].classList.toggle('on',i<n)}}
 if(sk.live)sk.live(D,dt);updAdmiralPanel();
 {const me=$('p-mode'),hint=S.player&&S.player.ally?(T.on?'':'Tab: fleet · H: flagship'):S.view==='admiral'?(T.on?'':'Tab: back to helm · wheel: zoom · WASD: pan'):S.view==='gunner'?(T.on?'Gun: back to helm':'G: back to helm · T: swap'):[canGunner()&&!T.on?'G: gunner':'',canAdmiral()&&!T.on?'Tab: admiral':''].filter(Boolean).join(' · ');const ml=modeLabel()+(hint?'  ·  '+hint:'');if(me._v!==ml){me._v=ml;me.textContent=ml}document.body.classList.toggle('gunner',S.view==='gunner')}
 const wk=warnKind(D);$('p-warn').classList.toggle('off',!wk||P.dead);
 if(S.toast){S.toast.t-=dt;if(S.toast.t<=0)S.toast=null}const te=$('p-toast');te.classList.toggle('off',!S.toast);if(S.toast&&te._v!==S.toast.text){te._v=S.toast.text;te.textContent=S.toast.text}
 const saw=S.ships.find(s=>s.kind==='saw'&&!s.dead);document.body.classList.toggle('sawfx',!!saw&&!P.dead&&hypot(saw.x-P.x,saw.z-P.z)<560);
 warnBeep-=dt;if(D.inc&&warnBeep<=0&&S.state==='play'){sfx.warn();warnBeep=1.2}}
/* reticles drawn on the overlay canvas, one per skin; ch = railgun charge 0..1 */
function drawReticle(mx,my,ch){const k=HUDK,acc=getComputedStyle(document.body).getPropertyValue('--acc').trim()||'#49e8ff';const arc=(R,col)=>{g2.lineWidth=3;g2.strokeStyle=ch>=1?'#ffffff':col;g2.beginPath();g2.arc(mx,my,R,-PI/2,-PI/2+TAU*ch);g2.stroke();g2.lineWidth=1.5};
 g2.lineWidth=1.5;g2.beginPath();
 if(k==='ares'){g2.strokeStyle='#EDE6DF';g2.lineWidth=2;g2.moveTo(mx-20,my-22);g2.lineTo(mx,my-12);g2.lineTo(mx+20,my-22);g2.moveTo(mx-20,my+22);g2.lineTo(mx,my+12);g2.lineTo(mx+20,my+22);g2.moveTo(mx-42,my);g2.lineTo(mx-18,my);g2.moveTo(mx+18,my);g2.lineTo(mx+42,my);g2.stroke();g2.fillStyle='#C2412D';g2.fillRect(mx-3,my-3,6,6);arc(30,'rgba(194,65,45,.9)')}
 else if(k==='terran'){g2.strokeStyle='#E4E8EE';g2.arc(mx,my,18,0,TAU);g2.moveTo(mx,my-32);g2.lineTo(mx,my-8);g2.moveTo(mx,my+8);g2.lineTo(mx,my+32);g2.moveTo(mx-32,my);g2.lineTo(mx-8,my);g2.moveTo(mx+8,my);g2.lineTo(mx+32,my);g2.stroke();g2.fillStyle='#E4E8EE';g2.font='500 10px "IBM Plex Mono",monospace';g2.textAlign='left';g2.fillText('REF 0\u00b0',mx+6,my-24);arc(23,'rgba(91,107,130,.95)')}
 else if(k==='jovian'){g2.strokeStyle='#4FB3BF';g2.setLineDash([3,4]);g2.arc(mx,my,24,0,TAU);g2.stroke();g2.setLineDash([]);g2.beginPath();g2.arc(mx,my,15,-.4,1.2);g2.moveTo(mx+15*cos(2.7),my+15*sin(2.7));g2.arc(mx,my,15,2.7,4.3);g2.stroke();g2.fillStyle='#CFEFF3';g2.beginPath();g2.moveTo(mx,my-4);g2.lineTo(mx+4,my);g2.lineTo(mx,my+4);g2.lineTo(mx-4,my);g2.fill();arc(30,'rgba(79,179,191,.9)')}
 else if(k==='morningstar'){g2.fillStyle='#F6EEDC';for(const[a,l]of[[0,34],[PI/2,30],[PI,34],[-PI/2,30]]){const dx=sin(a),dy=-cos(a),px=cos(a),py=sin(a);g2.beginPath();g2.moveTo(mx+dx*l,my+dy*l);g2.lineTo(mx+dx*9+px*3,my+dy*9+py*3);g2.lineTo(mx+dx*9-px*3,my+dy*9-py*3);g2.fill()}
  g2.strokeStyle='rgba(217,180,106,.9)';g2.strokeRect(mx-13,my-13,26,26);g2.beginPath();g2.strokeStyle='#F6EEDC';g2.arc(mx,my,9,0,TAU);g2.stroke();arc(22,'rgba(217,180,106,.95)')}
 else if(k==='belt'){g2.strokeStyle='#F2EDE4';g2.lineWidth=2;for(let i=0;i<=40;i++){const a=i/40*TAU,r=19+sin(a*3+1)*1.7+sin(a*7)*.8;i?g2.lineTo(mx+cos(a)*r,my+sin(a)*r):g2.moveTo(mx+cos(a)*r,my+sin(a)*r)}
  g2.moveTo(mx-1,my-30);g2.lineTo(mx+1,my-14);g2.moveTo(mx-1,my+14);g2.lineTo(mx+2,my+29);g2.moveTo(mx-30,my+1);g2.lineTo(mx-14,my);g2.moveTo(mx+14,my-1);g2.lineTo(mx+30,my+1);g2.stroke();
  g2.strokeStyle='#FF8A3C';g2.lineWidth=2.5;g2.beginPath();g2.moveTo(mx-5,my-5);g2.lineTo(mx+5,my+5);g2.moveTo(mx+5,my-5);g2.lineTo(mx-5,my+5);g2.stroke();arc(25,'rgba(124,255,107,.9)')}
 else{g2.strokeStyle='#ffffff';g2.arc(mx,my,13,0,TAU);g2.stroke();g2.fillStyle='#fff';g2.beginPath();g2.arc(mx,my,2,0,TAU);g2.fill();g2.strokeStyle='#3D8BD9';g2.lineWidth=2;g2.beginPath();g2.ellipse(mx,my,30,10,-.22,0,TAU);g2.stroke();arc(19,'rgba(61,139,217,.95)')}}

