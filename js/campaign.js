'use strict';
/* ---------- campaign: the fleet war for the solar system ----------
   20 real places, six factions, each with fleets that move between worlds. Orders are given, then every faction moves
   at once. Hold 14 worlds to win the war. Saved in this browser. */
const SAVE_KEY='fleetCampaign2',WIN_HOLD=14;
const NODES={
 mercury:{name:'Mercury Glare',x:92,y:262,f:'morningstar',moon:0x8a8580,atmo:0xffd38a},
 venus:{name:'Cloudreach',x:168,y:330,f:'morningstar',home:1,moon:0xd8c48a,atmo:0xffe2a0,note:'Morningstar capital, in the Venus cloud cities'},
 earth:{name:'Earth',x:262,y:246,f:'terran',home:1,moon:0x4f78a8,atmo:0x6fb8ff,note:'Terran Commonwealth capital'},
 luna:{name:'Luna Yards',yard:1,x:300,y:178,f:'terran',moon:0x9a9a9e,atmo:0x9fc8ff},
 l5:{name:'L5 Habitats',x:300,y:318,f:'terran',moon:0x7e8a96,atmo:0x8fb0d0},
 mars:{name:'Mars',x:384,y:334,f:'ares',home:1,moon:0xb0583a,atmo:0xff8a60,note:'Ares Hegemony capital'},
 phobos:{name:'Phobos',x:410,y:272,f:'ares',moon:0x6e6258,atmo:0xc87050},
 deimos:{name:'Deimos',x:356,y:404,f:'ares',moon:0x7a6c60,atmo:0xc87050},
 ceres:{name:'Ceres',x:494,y:236,f:'belt',home:1,moon:0x857a6e,atmo:0xb6ef4a,note:'Belt Free Clans hold, home of the Ceres Reavers'},
 vesta:{name:'Vesta',x:480,y:356,f:'belt',moon:0x958a7a,atmo:0xc4a070},
 pallas:{name:'Pallas Drift',x:540,y:432,f:'belt',moon:0x6f6a64,atmo:0xc4572a},
 io:{name:'Io',x:618,y:226,f:'jovian',moon:0xc8a83a,atmo:0xffd040},
 europa:{name:'Europa',x:680,y:196,f:'jovian',moon:0xd8d4c8,atmo:0xbfe8ff},
 ganymede:{name:'Ganymede',x:700,y:290,f:'jovian',home:1,moon:0x8a8478,atmo:0x4fd1b4,note:'Jovian 4 Federation capital'},
 callisto:{name:'Callisto Ruins',x:636,y:372,f:'jovian',moon:0x4a4640,atmo:0xff6a40,note:'The ruined habitat whose fall started the war',ruin:1},
 titan:{name:'Titan',x:826,y:262,f:'kronos',home:1,moon:0xc8903a,atmo:0xffb050,note:'Kronos Defence Group headquarters, over the Saturn yards'},
 enceladus:{name:'Enceladus',x:792,y:352,f:'kronos',moon:0xe4ecf0,atmo:0xd8f0ff},
 rhea:{name:'Rhea',x:862,y:348,f:'kronos',moon:0x9a9ca0,atmo:0xc9d3e0},
 miranda:{name:'Miranda Dark',yard:1,x:930,y:196,f:'morningstar',moon:0x7a8a9a,atmo:0x9fd8e8,note:'A hidden Morningstar yard in the Uranus dark'},
 triton:{name:'Triton Deep',yard:1,x:960,y:404,f:'morningstar',moon:0xb89aa0,atmo:0x8fa8ff,note:'A hidden Morningstar yard past Neptune'}
};
/* orbits: planets circle the Sun and moons circle their planets, one step each turn (inner worlds move faster).
   Lanes are recomputed every turn: local lanes inside a planet's system, lanes between neighbouring orbits when their
   closest worlds are within range, and long-haul lanes so no orbit is ever cut off. Coordinates are the orbital plane. */
const ORB={mercury:{r:52,w:.5,a:2.4,s:5},venus:{r:85,w:.33,a:3.9,s:8},earth:{r:122,w:.24,a:.5,s:9},mars:{r:165,w:.16,a:5.6,s:7},
 vesta:{r:196,w:.125,a:2.8,s:4},ceres:{r:208,w:.12,a:1.1,s:5},pallas:{r:226,w:.11,a:4.5,s:4},
 jupiter:{r:282,w:.07,a:.9,s:19,col:['#d8c4a0','#a86e40'],gas:1},saturn:{r:352,w:.05,a:3.2,s:15,col:['#e8d8a8','#b89858'],gas:1,ring:1},
 uranus:{r:418,w:.036,a:5.2,s:10,col:['#9fe0e8','#7ab8c8'],gas:1},neptune:{r:468,w:.028,a:2.0,s:10,col:['#4f74d8','#2f54b8'],gas:1}};
const MOONS={luna:{p:'earth',r:32,w:1.1,a:.3},l5:{p:'earth',trojan:-PI/3},phobos:{p:'mars',r:22,w:1.7,a:1},deimos:{p:'mars',r:38,w:1.05,a:3.5},
 io:{p:'jupiter',r:32,w:.95,a:0},europa:{p:'jupiter',r:43,w:.7,a:2},ganymede:{p:'jupiter',r:55,w:.5,a:4},callisto:{p:'jupiter',r:68,w:.33,a:5.5},
 enceladus:{p:'saturn',r:27,w:.85,a:1},rhea:{p:'saturn',r:38,w:.6,a:3},titan:{p:'saturn',r:52,w:.4,a:5},miranda:{p:'uranus',r:24,w:.7,a:2},triton:{p:'neptune',r:26,w:-.55,a:1}};
const RING={mercury:0,venus:1,earth:2,mars:3,vesta:4,ceres:4,pallas:4,jupiter:5,saturn:6,uranus:7,neptune:8},LANE_RANGE=200;
const LOCAL=[['earth','luna'],['earth','l5'],['luna','l5'],['mars','phobos'],['mars','deimos'],['phobos','deimos'],['io','europa'],['europa','ganymede'],['ganymede','callisto'],['io','ganymede'],['enceladus','rhea'],['rhea','titan'],['titan','enceladus']];
const sysOf=id=>MOONS[id]?MOONS[id].p:id;
function bodyPos(id,turn){const o=ORB[id];if(o){const a=o.a+o.w*(turn-1);return[o.r*cos(a),o.r*sin(a)]}const M=MOONS[id],P=ORB[M.p],pa=P.a+P.w*(turn-1);
 if(M.trojan!==undefined)return[P.r*cos(pa+M.trojan),P.r*sin(pa+M.trojan)];const[px,py]=bodyPos(M.p,turn),a=M.a+M.w*(turn-1);return[px+M.r*cos(a),py+M.r*sin(a)]}
const LANE_CACHE={};
function lanesAt(turn){if(LANE_CACHE[turn])return LANE_CACHE[turn];const S={};for(const id in NODES)(S[sysOf(id)]=S[sysOf(id)]||[]).push(id);const keys=Object.keys(S),list=LOCAL.map(([a,b])=>({a,b,kind:'local'}));
 const par={};keys.forEach(k=>par[k]=k);const f=k=>par[k]===k?k:(par[k]=f(par[k])),pairs=[];
 for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++){const A=keys[i],B=keys[j];if(abs(RING[A]-RING[B])>1)continue;let bd=1e9,bp;
  for(const a of S[A])for(const b of S[B]){const[ax,ay]=bodyPos(a,turn),[bx,by]=bodyPos(b,turn),d=hypot(ax-bx,ay-by);if(d<bd){bd=d;bp=[a,b]}}pairs.push({d:bd,p:bp,A,B})}
 pairs.sort((x,y)=>x.d-y.d);for(const q of pairs)if(q.d<LANE_RANGE){list.push({a:q.p[0],b:q.p[1],kind:'near'});par[f(q.A)]=f(q.B)}
 for(const q of pairs)if(f(q.A)!==f(q.B)){list.push({a:q.p[0],b:q.p[1],kind:'long'});par[f(q.A)]=f(q.B)}
 const adj={};for(const id in NODES)adj[id]=[];for(const l of list){adj[l.a].push(l.b);adj[l.b].push(l.a)}
 const keyset=new Set(list.map(l=>[l.a,l.b].sort().join('|')));return LANE_CACHE[turn]={list,adj,keyset}}
const adjOf=(c,id)=>lanesAt(c.turn).adj[id];
const capOf=id=>NODES[id].home?5:3;
let CAMP=null;

/* ---------- the fleet war ----------
   Every faction, yours included, has fleets of ships. A move inside one planet's system (Earth to Luna, Io to
   Ganymede) arrives the same turn; between planets it takes as many turns as the distance needs on the day the
   fleet leaves, so waiting for the orbits to line up can get you there sooner. Fleets that end a turn at the same
   world fight; several factions there make a several-way battle. Worlds earn credits that buy ships, upgrades,
   garrisons, stations and one-shot battle cards. */
const FLEET_MAX=8,SPEED=90,START_CRED=300;
const POW={corvette:1,frigate:2,destroyer:4,arsenal:4,cruiser:8,player:6,garrison:2,station:4};
const isYard=id=>!!(NODES[id].home||NODES[id].yard);
const incomeOf=id=>NODES[id].home?60:NODES[id].ruin?15:30;
const UPG={armour:{name:'Armour',tip:'+20% hull per level',max:2},guns:{name:'Weapons',tip:'+20% damage per level',max:2},engines:{name:'Engines',tip:'+25% travel speed per level',max:2},stealth:{name:'Stealth drive',tip:'unseen by other factions while travelling',max:1}};
const UPG_COST=[150,300],STEALTH_COST=350,upgCost=(k,lv)=>k==='stealth'?STEALTH_COST:UPG_COST[lv];
const upg=(fl,k)=>(fl.up&&fl.up[k])||0;
const CARDS={reinf:{name:'Reinforcements',cost:160,tip:'Two extra frigates fight on your side for one battle'},sabot:{name:'Sabotage',cost:140,tip:'Enemy ships start one battle at 70% hull'},bulwark:{name:'Bulwark',cost:120,tip:'A defending garrison fights two levels stronger for one battle'}};
const FORT_COST=90,STATION_COST=220,STATION_MAX=2,NEW_FLEET=['frigate','corvette'];
const FLEET_NAMES=['First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth','Eleventh','Twelfth','Thirteenth','Fourteenth'];
const ROLE_NAME={captain:'Captain',admiral:'Admiral',grand:'Grand Admiral'};
function roleOf(c){const r=rankOf(c);return r>=4?'grand':r>=2?'admiral':'captain'}
const playerFleet=c=>c.fleets.find(x=>x.pl);
const fleetById=(c,id)=>c.fleets.find(x=>x.id===id);
const shipMax=(k,f)=>factionClass(k,f).hp;
/* who gives a fleet its orders: the faction AI, or you */
function commands(c,fl){if(sideOf(fl)!==c.fac)return false;const r=roleOf(c);return r==='grand'||(r==='admiral'&&fl.pl)}
const aiRuns=(c,fl)=>!commands(c,fl)||fl.auto;
function genName(c,f){const p=PREFIX[f]||'',n=SHIP_NAMES[Math.floor(random()*SHIP_NAMES.length)];return `${p} ${n}`}
function newShip(c,f,k){return{kind:k,name:genName(c,f),hp:shipMax(k,f)}}
function addFleet(c,f,at,kinds){const n=c.fleets.filter(x=>x.f===f).length+(c.fnum[f]||0);c.fnum[f]=(c.fnum[f]||0)+1;
 const fl={cmd:null,id:'F'+(c.nid++),f,name:`${FLEET_NAMES[(c.fnum[f]-1)%FLEET_NAMES.length]} Fleet`,ships:kinds.map(k=>newShip(c,f,k)),up:{armour:0,guns:0,engines:0,stealth:f==='morningstar'?1:0},at,tr:null,order:null,auto:false};
 c.fleets.push(fl);if(c.chars&&!fl.pl)assignCmd(c,fl);markFlag(fl);return fl}
function fleetPow(c,fl){let p=0;for(const s of fl.ships)p+=POW[s.kind]*clamp(s.hp/shipMax(s.kind,fl.f),.1,1);if(fl.pl)p+=POW.player*clamp(c.hull/CLS.player.hp,.2,1);return p*(1+.2*fl.up.armour)*(1+.2*fl.up.guns)}
const fleetHp=(c,fl)=>{let a=0,b=0;for(const s of fl.ships){a+=s.hp;b+=shipMax(s.kind,fl.f)}if(fl.pl){a+=c.hull;b+=CLS.player.hp}return b?a/b:1};
function defPow(c,id){const o=c.owners[id];let p=c.gar[id]*POW.garrison+c.def[id]*POW.station*1.5;for(const fl of c.fleets)if(fl.at===id&&sideOf(fl)===o)p+=fleetPow(c,fl);return p}
const inbound=(c,id,notF)=>c.fleets.filter(x=>x.tr&&x.tr.to===id&&sideOf(x)!==notF&&targetKnown(c,x,notF));
const docked=(c,id)=>c.fleets.filter(x=>x.at===id);
/* about one turn per 90 units of orbit for the hops between neighbours, and the long hauls stretch out to six */
const distTurns=(d,fl)=>{d/=1+.25*(fl?upg(fl,'engines'):0);return clamp(d<=270?Math.ceil(d/SPEED):3+Math.ceil((d-270)/180),1,8)};
function travelTurns(c,fl,from,to,turn){if(sysOf(from)===sysOf(to))return 0;const[a,b]=bodyPos(from,turn),[x,y]=bodyPos(to,turn);return distTurns(hypot(a-x,b-y),fl)}
/* where a fleet really is: at its world, or partway along its path between where it left from and where it is going */
function truePos(c,fl,turn){if(fl.at)return bodyPos(fl.at,turn);const T=fl.tr,sp=max(1,T.arr-T.dep),p=clamp((turn-T.dep)/sp,0,1),[a,b]=T.fx!==undefined?[T.fx,T.fy]:bodyPos(T.from,T.dep),[x,y]=bodyPos(T.to,T.arr);return[a+(x-a)*p,b+(y-b)*p]}
/* other factions see a travelling fleet (unless it has a stealth drive), but learn where it is going only once it has
   been underway 3 turns or is within 2 turns of arriving */
const seenBy=(c,fl,f)=>fl.f===f||sideOf(fl)===f||!fl.tr||!upg(fl,'stealth');
const targetKnown=(c,fl,f)=>fl.f===f||sideOf(fl)===f||!fl.tr||seenBy(c,fl,f)&&(c.turn-fl.tr.dep>=3||fl.tr.arr-c.turn<=2);
/* where a docked fleet can go this turn, how long it takes, and how long it would take if it waited a turn */
function routes(c,fl){if(!fl.at)return[];return Object.keys(NODES).filter(id=>id!==fl.at&&!(fl.hire&&c.owners[id]===HIRE_FAC)).map(to=>({to,t:travelTurns(c,fl,fl.at,to,c.turn),wait:travelTurns(c,fl,fl.at,to,c.turn+1)}))}
/* ---------- wreck fields: ships lost in a battle at a world leave wreckage there, which drifts apart over a few turns.
   Size is the strength of the hulls lost (a corvette 1, a cruiser 8). Deep-space battles leave none. ---------- */
const WRECK_FADE=.7,WRECK_MAX=40;
function addWrecks(c,id,fls){if(!id||!NODES[id])return;let w=0;for(const fl of fls)if(fl)for(const s of fl.ships)if((s.dead||s.hp<=0)&&!s.temp)w+=POW[s.kind]||1;
 if(w>0){c.wrecks=c.wrecks||{};c.wrecks[id]=min(WRECK_MAX,(c.wrecks[id]||0)+w)}}
function fadeWrecks(c){const W=c.wrecks||{};for(const id in W){const n=Math.floor(W[id]*WRECK_FADE);if(n>0)W[id]=n;else delete W[id]}}
const wreckAt=(c,id)=>(c.wrecks&&c.wrecks[id])||0;
const wreckTurns=n=>{let t=0;while(n>0){n=Math.floor(n*WRECK_FADE);t++}return t};

/* ---------- BUZZSAW on the war map: the rogue Ares AI drifts between wreck fields and eats them to grow. It attacks
   every fleet it finds at a world, whoever they fly for, but never takes a world. Beaten, it goes dark for a few turns
   and rises again out of the biggest wreck field. A hazard, not a faction: it holds nothing and never wins. ---------- */
const SAW_START=16,SAW_MIN=8,SAW_MAX=60,SAW_DOWN=5,SAW_EAT=.6,SAW_LAIR='callisto',SAW_WAKE=4;
const newSaw=turn=>({at:null,tr:null,pow:0,down:turn});
const sawUp=c=>!!(c.saw&&(c.saw.at||c.saw.tr));
/* will the Saw be at this world within t turns? */
const sawAt=(c,id,t)=>sawUp(c)&&(c.saw.at===id||!!c.saw.tr&&c.saw.tr.to===id&&c.saw.tr.arr<=c.turn+(t||0));
const sawYours=(c,id)=>c.owners[id]===c.fac||c.fleets.some(x=>sideOf(x)===c.fac&&(x.at===id||x.tr&&x.tr.to===id));
/* it first wakes in the Callisto debris; after that it rises from the biggest wreck field. Either way it gives the
   fleets there a turn to get clear before it attacks */
function sawRise(c,news){const z=c.saw;let best=SAW_LAIR,bw=0;if(z.risen)for(const id in c.wrecks||{})if(c.wrecks[id]>bw){bw=c.wrecks[id];best=id}
 z.at=best;z.tr=null;z.pow=min(SAW_MAX,SAW_START+Math.round(bw*SAW_EAT));if(c.wrecks)delete c.wrecks[best];z.down=0;z.rose=c.turn;
 news.push(z.risen?`BUZZSAW has risen again out of the wrecks at ${NODES[best].name} (strength ${z.pow}).`:`BUZZSAW, the rogue Ares warship AI, has woken in the debris at ${NODES[best].name} (strength ${z.pow}). It hunts wrecks and attacks any fleet it finds.`);z.risen=1}
function sawEat(c,news){const z=c.saw;if(!z||!z.at)return;const w=wreckAt(c,z.at);if(!w)return;z.pow=min(SAW_MAX,z.pow+max(1,Math.round(w*SAW_EAT)));delete c.wrecks[z.at];
 news.push(`BUZZSAW fed on the wrecks at ${NODES[z.at].name} and grew stronger (strength ${z.pow}).`)}
/* it goes for the richest wreck field it can reach soonest; with none about, it sometimes drifts to a nearby world */
function sawOrders(c,news){const z=c.saw;if(!z||!z.at)return;const from=z.at,T=to=>travelTurns(c,null,from,to,c.turn)+1;let best=null,bs=0;
 for(const id in c.wrecks||{}){if(id===from)continue;const s=c.wrecks[id]/T(id);if(s>bs){bs=s;best=id}}
 if(!best&&random()<.45){const near=Object.keys(NODES).filter(id=>id!==from&&!NODES[id].home&&T(id)<=3);if(near.length)best=near[Math.floor(random()*near.length)]}
 if(!best)return;const t=T(best);z.tr={from,to:best,dep:c.turn,arr:c.turn+t};z.at=null;
 if(sawYours(c,best))news.push(`BUZZSAW is moving on ${NODES[best].name}: ${t} turn${t>1?'s':''} out.`)}
function sawDown(c){const z=c.saw;z.at=null;z.tr=null;z.pow=0;z.down=c.turn+SAW_DOWN}
/* every fleet at the Saw's world when the turn ends has to face it */
function sawBattles(c){const z=c.saw;if(!z||!z.at||z.rose===c.turn)return[];const by={};for(const x of c.fleets)if(x.at===z.at&&(x.ships.length||x.pl))(by[x.f]=by[x.f]||[]).push(x.id);
 const fs=Object.keys(by);return fs.length?[{saw:true,node:z.at,sides:[{f:'saw',fl:[]}].concat(fs.map(f=>({f,fl:by[f]}))),done:false}]:[]}
function sawAuto(c,b){b.done=true;const z=c.saw,id=b.node,N=NODES[id].name;if(!z||z.at!==id){b.result=`BUZZSAW had already left ${N}.`;return}
 const fls=c.fleets.filter(x=>x.at===id&&(x.ships.length||x.pl));if(!fls.length){b.result=`BUZZSAW found nothing to fight at ${N}.`;return}
 const u=[];for(const fl of fls){const am=1+.2*upg(fl,'armour'),gm=1+.2*upg(fl,'guns');for(const s of fl.ships){const mx=shipMax(s.kind,fl.f);u.push({s,mx,pow:POW[s.kind]*gm,hp:POW[s.kind]*am*s.hp/mx,max:POW[s.kind]*am})}
  if(fl.pl)u.push({pl:1,pow:POW.player*gm,hp:POW.player*am*clamp(c.hull/CLS.player.hp,.2,1),max:POW.player*am})}
 const h0=z.pow*1.5,live=()=>u.filter(x=>x.hp>0);let h=h0;
 for(let r=0;r<10&&h>0&&live().length;r++){const dz=live().reduce((a,x)=>a+x.pow,0)*.3*rnd(.8,1.2);let d=z.pow*max(.35,h/h0)*.3*rnd(.8,1.2),g=60;h-=dz;
  while(d>.01&&g--){const al=live();if(!al.length)break;const t=al[Math.floor(random()*al.length)],k=min(d,t.hp);t.hp-=k;d-=k}}
 for(const x of u){if(x.s){if(x.hp<=x.max*.04)x.s.dead=true;else x.s.hp=x.mx*x.hp/x.max}if(x.pl)c.hull=x.hp>0?max(1,Math.round(CLS.player.hp*x.hp/x.max)):Math.round(CLS.player.hp*.35)}
 const lost=fls.reduce((a,fl)=>a+fl.ships.filter(s=>s.dead).length,0),dn=[],names=[...new Set(fls.map(fl=>sideOf(fl)===c.fac?'your':FACTIONS[fl.f].adj))];
 commanderDeaths(c,fls,`at ${N} fighting BUZZSAW`,dn);addWrecks(c,id,fls);prune(c);let line;
 if(h<=0){sawDown(c);line='the Saw was broken, for now'}
 else{z.pow=max(SAW_MIN,Math.round(z.pow*h/h0));const left=fls.filter(fl=>c.fleets.includes(fl));for(const fl of left)if(fl.at===id)retreat(c,fl,id);line=`${left.length?'the fleets were driven off':'every ship there was destroyed'} (Saw strength now ${z.pow})`}
 b.result=`BUZZSAW attacked ${names.join(' and ')} fleets at ${N}: ${line}.`+(lost?` Ships lost: ${lost}.`:'');b.deaths=dn;(c.news=c.news||[]).push(b.result,...dn)}
/* ---------- Kronos contracts: any faction can pay to put a Kronos fleet on its side for a few turns. The fleet moves and
   fights for its employer and never attacks it, and Kronos leaves its clients alone. A clash between a client and
   Kronos tears up that client's contracts. A world a hired fleet takes on its own goes to Kronos. ---------- */
const HIRE_FAC='kronos',HIRE_TURNS=5,HIRE_RATE=25;
/* the side a fleet fights for: its employer while on contract, else its own faction */
const sideOf=fl=>fl.hire?fl.hire.by:fl.f;
const hiredBy=(c,f)=>c.fleets.filter(x=>x.hire&&x.hire.by===f);
const clientOf=(c,f)=>f!==HIRE_FAC&&c.fleets.some(x=>x.hire&&x.hire.by===f);
const truce=(c,a,b)=>a===HIRE_FAC&&clientOf(c,b)||b===HIRE_FAC&&clientOf(c,a);
const hirePrice=(c,fl)=>max(60,Math.round(fleetPow(c,fl)*HIRE_RATE/10)*10);
/* Kronos rents out at most half its fleets, only ones in port at its own worlds, and never the Grand Admiral's.
   A player who flies for Kronos keeps their navy to themselves. */
function forHire(c){if(c.fac===HIRE_FAC)return[];const own=c.fleets.filter(x=>x.f===HIRE_FAC&&x.ships.length);if(own.filter(x=>x.hire).length>=Math.floor(own.length/2))return[];
 const ga=c.lead&&c.lead[HIRE_FAC]&&c.lead[HIRE_FAC].ga;return own.filter(x=>!x.hire&&x.at&&c.owners[x.at]===HIRE_FAC&&x.cmd!==ga)}
function hireFleet(c,f,fl,news){const p=hirePrice(c,fl);if(f===HIRE_FAC||!FACTIONS[f]||c.cred[f]<p||!forHire(c).includes(fl))return false;
 c.cred[f]-=p;c.cred[HIRE_FAC]+=p;fl.hire={by:f,until:c.turn+HIRE_TURNS,paid:p};fl.order=null;fl.auto=false;
 (news||(c.news=c.news||[])).push(f===c.fac?`${roleOf(c)==='grand'?'You':'Command'} hired the Kronos ${fl.name} (${fl.ships.length} ship${fl.ships.length===1?'':'s'}) for ${p} credits, until turn ${fl.hire.until}.`:`The ${FACTIONS[f].name} has hired the Kronos ${fl.name} (${fl.ships.length} ship${fl.ships.length===1?'':'s'}).`);return true}
function extendHire(c,fl){const p=hirePrice(c,fl),f=fl.hire.by;if(c.cred[f]<p)return false;c.cred[f]-=p;c.cred[HIRE_FAC]+=p;fl.hire.until+=HIRE_TURNS;fl.hire.paid+=p;return true}
/* a contract ends: the fleet turns for the nearest Kronos world unless it is at one already */
function endHire(c,fl){delete fl.hire;fl.order=null;fl.auto=false;if(fl.at){if(c.owners[fl.at]!==HIRE_FAC)retreat(c,fl,fl.at)}else if(fl.tr)retreatFromSpace(c,fl)}
function expireHires(c,news){for(const fl of c.fleets.slice()){if(!fl.hire)continue;const f=fl.hire.by;if(!alive(c,f)){endHire(c,fl);continue}if(c.turn<fl.hire.until)continue;
  if(f!==c.fac&&c.cred[f]>=hirePrice(c,fl)+250&&random()<.5&&extendHire(c,fl))continue;
  if(f===c.fac)news.push(`Your contract with the Kronos ${fl.name} has run out. It is heading home.`);endHire(c,fl)}}
/* a client's own fleets and Kronos meet at a world: Kronos tears up every contract that client holds */
function contractClashes(c,news){for(const f of FAC_IDS){if(!clientOf(c,f))continue;let at=null;
  for(const x of c.fleets){if(!x.at||x.hire||!x.ships.length&&!x.pl)continue;const o=c.owners[x.at],meets=g=>c.fleets.some(y=>y.at===x.at&&y.f===g&&!y.hire&&(y.ships.length||y.pl));
   if(x.f===f&&(o===HIRE_FAC||meets(HIRE_FAC))||x.f===HIRE_FAC&&(o===f||meets(f))){at=x.at;break}}
  if(!at)continue;for(const fl of hiredBy(c,f))endHire(c,fl);
  news.push(f===c.fac?`Your fleets clashed with Kronos at ${NODES[at].name}. Kronos has torn up your contracts and recalled its ships.`:`The ${FACTIONS[f].name} clashed with Kronos at ${NODES[at].name}, and Kronos tore up its contracts.`)}}
/* is this faction already fighting Kronos somewhere: its fleets at or bound for a Kronos world, or Kronos bound for one of its own? */
const kronosFoe=(c,f)=>c.fleets.some(x=>!x.hire&&(x.f===f&&(c.owners[x.at||x.tr&&x.tr.to]===HIRE_FAC||x.at&&c.fleets.some(y=>y.at===x.at&&y.f===HIRE_FAC&&!y.hire))||x.f===HIRE_FAC&&x.tr&&c.owners[x.tr.to]===f));
/* two fleets that would fight if they met */
const hostile=(c,a,b)=>{const p=sideOf(a),q=sideOf(b);return p!==q&&!truce(c,p,q)};
const held=(c,f)=>Object.keys(c.owners).filter(id=>c.owners[id]===f).length;
const alive=(c,f)=>held(c,f)>0||c.fleets.some(x=>x.f===f);

/* ---------- commanders: every faction is led by the same named Grand Admiral at the start of every campaign ---------- */
const LEADERS={
 terran:[['ga_terran','Admiral of the Line','Margaret Okonkwo-Hale'],['adm_terran_1','Vice Admiral','Thomas Achterberg'],['adm_terran_2','Rear Admiral','Priya Raman-Cole']],
 ares:[['ga_ares','Fleet Admiral','Darius Kade'],['adm_ares_1','Admiral','Lysa Varro'],['adm_ares_2','Admiral','Marek Doul']],
 jovian:[['ga_jovian','Admiral','Ingrid Halvorsen-Mbeki'],['adm_jovian_1','Admiral','Kofi Lindqvist-Asante'],['adm_jovian_2','Admiral','Aiko Rennard']],
 kronos:[['ga_kronos','Executive Admiral','Cassius Vell'],['adm_kronos_1','Executive Admiral','Mireille Dufort'],['adm_kronos_2','Executive Admiral','Bastian Krell']],
 morningstar:[['ga_morningstar','The Morning Admiral','Seren Varnaud'],['adm_morningstar_1','Lantern Six','Ilan Voss'],['adm_morningstar_2','The Second Veil','Corin Ashe']],
 belt:[['ga_belt','Warlord','Mags "Rustmother" Kettering'],['adm_belt_1','Warlord','Rook Halloran'],['adm_belt_2','Warlord','"Saint" Dimitra Kos']]};
const GEN_F=['Amara','Leila','Yuki','Nadia','Sofia','Ines','Hana','Freya','Lucia','Zara','Mira','Anouk','Signe','Wen','Esi','Rosa'],GEN_M=['Jonas','Tomasz','Rafael','Oren','Kwame','Arjun','Mateo','Idris','Dmitri','Emeka','Callum','Tariq','Paulo','Viktor'],GEN_FIRST=GEN_F.concat(GEN_M);
// generic portrait bank: one letter per portrait file (gen_<kind>_<faction>_NN), F/M picks a matching first name, x = either
const PORT_BANK={adm:{terran:'MMFFMFFMFFMFMM',ares:'FFFF',jovian:'FM',kronos:'MF',morningstar:'xF',belt:'FF'},cap:{ares:'xMF',belt:'FMFM',jovian:'FMMF',kronos:'MMM',morningstar:'xMMF',terran:'MMMFMFF'}};
const portNo=n=>String(n).padStart(2,'0');
function pickPort(c,f,kind){const b=(PORT_BANK[kind]||{})[f]||'';if(!b)return{img:`gen_${kind}_${f}_${portNo(1+Math.floor(random()*(kind==='cap'?10:6)))}`,sex:'x'};
 const used=new Array(b.length).fill(0),pre=`gen_${kind}_${f}_`;for(const k in c.chars){const ch=c.chars[k];if(ch.alive&&ch.img&&ch.img.startsWith(pre)){const i=+ch.img.slice(pre.length)-1;if(i>=0&&i<b.length)used[i]++}}
 const lo=Math.min(...used),opts=used.map((u,i)=>u===lo?i:-1).filter(i=>i>=0),i=opts[Math.floor(random()*opts.length)];return{img:pre+portNo(i+1),sex:b[i]}}
// older saves may point at a number past the bank: wrap it onto a portrait that exists
function portImg(ch){const m=/^gen_(adm|cap)_([a-z]+)_(\d+)$/.exec(ch.img||'');if(!m)return ch.img;const n=((PORT_BANK[m[1]]||{})[m[2]]||'').length;return n?`gen_${m[1]}_${m[2]}_${portNo((+m[3]-1)%n+1)}`:ch.img}
const GEN_LAST=['Okafor','Lindgren','Haddad','Novak','Tanaka','Moreau','Castillo','Mensah','Ivanova','Brennan','Sato','Abara','Kowalski','Reyes','Ahmadi','Nkemelu','Delacroix','Petrov','Silva','Osei','Kaur','Varga','Holm','Mbatha','Quinn','Ferreira','Iqbal','Aalto','Duarte','Yoon'];
const BELT_NICK=['Patch','Grin','Old Iron','Six','Ghost','Spanner','Lucky','Ash','Bones','Red'];
const charName=ch=>`${ch.title} ${ch.name}`;
// small fleets (3 ships or fewer) are led by a captain, once that faction has captain portraits
const cmdKind=fl=>fl.ships.length<=3&&(PORT_BANK.cap[fl.f]||'').length?'cap':'adm';
function genChar(c,f,kind){const id='g'+(c.nid++),R=()=>random(),P=pickPort(c,f,kind),FN=P.sex==='F'?GEN_F:P.sex==='M'?GEN_M:GEN_FIRST,fn=FN[Math.floor(R()*FN.length)],ln=GEN_LAST[Math.floor(R()*GEN_LAST.length)],
  nm=f==='belt'&&R()<.5?`"${BELT_NICK[Math.floor(R()*BELT_NICK.length)]}" ${ln}`:`${fn} ${ln}`,title=kind==='cap'?'Captain':(RANK_NAMES[f]||RANK_NAMES.jovian)[3];
 c.chars[id]={id,f,title,name:nm,img:P.img,alive:true};return id}
function initLeaders(c){if(c.chars)return;c.chars={};c.lead={};c.reserve={};
 for(const f in LEADERS){const L=LEADERS[f].map(([img,title,name])=>{c.chars[img]={id:img,f,title,name,img,alive:true,named:true};return img});c.lead[f]={ga:L[0],line:L.slice(1)};c.reserve[f]=[]}
 if(c.floor>=4){const g=c.chars[c.lead[c.fac].ga];g.player=true}
 for(const f of FAC_IDS){const fls=c.fleets.filter(x=>x.f===f&&!x.pl),ld=c.lead[f],pool=(c.chars[ld.ga].player?[]:[ld.ga]).concat(ld.line);
  fls.forEach((fl,i)=>{fl.cmd=pool[i]||genChar(c,f,cmdKind(fl))})}
 const pf=playerFleet(c);if(pf)pf.cmd=c.floor>=4?c.lead[c.fac].ga:null;
 for(const fl of c.fleets)markFlag(fl)}
/* the commander rides in the fleet's biggest ship */
function markFlag(fl){for(const s of fl.ships)delete s.flag;if(!fl.ships.length)return;let b=fl.ships[0];for(const s of fl.ships)if(POW[s.kind]>POW[b.kind])b=s;b.flag=true}
function assignCmd(c,fl){if(fl.pl||fl.cmd&&c.chars[fl.cmd]&&c.chars[fl.cmd].alive)return;const r=c.reserve[fl.f]||[];let id=null;while(r.length&&!id){const x=r.shift();if(c.chars[x]&&c.chars[x].alive)id=x}fl.cmd=id||genChar(c,fl.f,cmdKind(fl));markFlag(fl)}
/* a commander falls: their fleet gets a new one, and a fallen Grand Admiral is succeeded by the next in line */
function killChar(c,id,where,news){const ch=c.chars&&c.chars[id];if(!ch||!ch.alive||ch.player)return;ch.alive=false;ch.died=c.turn;const f=ch.f,ld=c.lead[f],F=FACTIONS[f];
 for(const fl of c.fleets)if(fl.cmd===id)fl.cmd=null;
 if(ld.ga!==id){news.push(`${F.adj} ${charName(ch)} was killed ${where}.`);for(const fl of c.fleets)if(fl.f===f)assignCmd(c,fl);return}
 let next=null;while(ld.line.length&&!next){const x=ld.line.shift();if(c.chars[x].alive)next=x}if(!next)next=genChar(c,f,'adm');const nc=c.chars[next];nc.title=(RANK_NAMES[f]||RANK_NAMES.jovian)[4];ld.ga=next;
 const gf=c.fleets.find(fl=>fl.f===f&&!fl.pl&&!fl.cmd)||c.fleets.filter(fl=>fl.f===f&&!fl.pl).sort((a,b)=>fleetPow(c,b)-fleetPow(c,a))[0];
 if(gf){const old=c.fleets.find(fl=>fl.cmd===next);if(old&&old!==gf)old.cmd=null;gf.cmd=next;markFlag(gf)}for(const fl of c.fleets)if(fl.f===f)assignCmd(c,fl);
 news.push(`${F.name}: ${charName(ch)} fell ${where}. ${charName(nc)} now leads the ${F.name}.`);
 if(f===c.fac&&roleOf(c)!=='grand'){const r=rankOf(c),m=meritOf(c),a=RANK_AT[r],b=RANK_AT[r+1]||a+1,prog=(m-a)/(b-a),p=prog>=.5?.75:.25;
  if(r<4&&random()<p){c.floor=r+1;news.push(`In the shake-up after ${ch.name}'s death you are promoted to ${rankName(c,r+1)}: ${RANK_UNLOCK[r+1]}.`);checkRoles(c,news)}}}
/* you reach Grand Admiral: the sitting one retires and hands you the war */
function checkRoles(c,news){if(!c.lead)return;const ld=c.lead[c.fac],ga=c.chars[ld.ga];if(roleOf(c)!=='grand'||ga.player||ld.youGA)return;ld.youGA=true;
 ga.alive=true;ga.retired=c.turn;for(const fl of c.fleets)if(fl.cmd===ga.id)fl.cmd=null;for(const fl of c.fleets)if(fl.f===c.fac)assignCmd(c,fl);
 news.push(`${charName(ga)} retires and hands you command of the whole ${FACTIONS[c.fac].name} war effort.`)}
/* losing the flagship usually kills its commander; a Grand Admiral's escort gets them off more often than not */
function commanderDeaths(c,fls,where,news){for(const fl of fls){if(!fl.cmd)continue;const flag=fl.ships.find(s=>s.flag);if(fl.ships.length&&flag&&!flag.dead&&flag.hp>0)continue;const ch=c.chars[fl.cmd],ga=c.lead[fl.f].ga===fl.cmd,live=ga?.65:ch&&ch.named?.4:.15;
 if(random()<live){if(ch&&(ga||ch.named))news.push(`${FACTIONS[fl.f].adj} ${charName(ch)} escaped the loss of the flagship ${where}.`);continue}killChar(c,fl.cmd,where,news)}}
function newCampaign(fac,role){const owners={},gar={},def={},cred={},cards={};
 for(const id in NODES){owners[id]=NODES[id].f;gar[id]=NODES[id].home?4:NODES[id].ruin?1:2;def[id]=NODES[id].home?1:0}
 for(const f of FAC_IDS){cred[f]=START_CRED;cards[f]=[]}
 CAMP={v:2,fac,turn:1,owners,gar,def,cred,cards,fleets:[],nid:1,fnum:{},floor:role==='grand'?4:role==='admiral'?2:0,hull:CLS.player.hp,scrap:60,load:{...S.load},kills:0,earned:0,battles:0,won:0,
  rec:{taken:0,held:0,clean:0,big:0},wrecks:{},saw:newSaw(SAW_WAKE),news:[`Turn 1. The Solar Accord is gone. ${FACTIONS[fac].name} goes to war.`],over:'',sel:null,selF:null,pending:null};
 const c=CAMP;
 for(const f of FAC_IDS){const home=Object.keys(NODES).find(id=>NODES[id].home&&NODES[id].f===f);if(!home)continue;
  addFleet(c,f,home,['destroyer','frigate','corvette','corvette']);
  const two=Object.keys(NODES).find(id=>NODES[id].f===f&&!NODES[id].home&&!NODES[id].ruin);if(two)addFleet(c,f,two,['frigate','corvette','corvette'])}
 {const home=Object.keys(NODES).find(id=>NODES[id].home&&NODES[id].f===fac),pf=addFleet(c,fac,home,['frigate','corvette','corvette']);pf.pl=true}
 initLeaders(c);c.selF=playerFleet(c).id;saveCampaign();return c}
function saveCampaign(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(CAMP))}catch(e){}}
function loadCampaign(){try{const c=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(c&&c.v===2&&c.owners&&FACTIONS[c.fac]){initLeaders(c);if(!c.wrecks||typeof c.wrecks!=='object')c.wrecks={};for(const fl of c.fleets||[])if(fl.hire&&(fl.f!==HIRE_FAC||!FACTIONS[fl.hire.by]||fl.hire.by===HIRE_FAC||typeof fl.hire.until!=='number'))delete fl.hire;
  if(!c.saw||typeof c.saw!=='object'||c.saw.at&&!NODES[c.saw.at]||c.saw.tr&&!NODES[c.saw.tr.to])c.saw=newSaw(c.turn+2);return c}}catch(e){}return null}

/* ---------- faction AI: spending and orders ---------- */
const DOCTRINE={ares:['destroyer','frigate','corvette'],terran:['corvette','destroyer','frigate'],jovian:['arsenal','frigate','corvette'],kronos:['frigate','destroyer','corvette'],morningstar:['frigate','corvette','destroyer'],belt:['corvette','frigate','destroyer']};
function pickKind(f,budget){const opts=(budget>=SHIP_COST.cruiser+200?['cruiser']:[]).concat(DOCTRINE[f]||['frigate','corvette']);for(const k of opts)if(SHIP_COST[k]<=budget&&random()<.7)return k;return opts.reverse().find(k=>SHIP_COST[k]<=budget)||null}
function aiSpend(c,f,news){if(f===c.fac&&roleOf(c)==='grand')return;let cr=c.cred[f];const mine=Object.keys(c.owners).filter(id=>c.owners[id]===f),fls=c.fleets.filter(x=>x.f===f&&!x.hire);
 for(const id of mine){const inc=inbound(c,id,f).reduce((a,x)=>a+fleetPow(c,x),0);if(inc>defPow(c,id)&&c.gar[id]<capOf(id)&&cr>=FORT_COST+60){c.gar[id]++;cr-=FORT_COST}}
 const yards=mine.filter(isYard);
 if(fls.length<1+Math.floor(mine.length/2)&&yards.length&&cr>=260){const y=yards[Math.floor(random()*yards.length)];addFleet(c,f,y,NEW_FLEET);cr-=SHIP_COST.frigate+SHIP_COST.corvette}
 for(const fl of fls){if(!fl.at||!isYard(fl.at)||c.owners[fl.at]!==f||(commands(c,fl)&&!fl.auto))continue;
  while(fl.ships.length<FLEET_MAX){const k=pickKind(f,cr-120);if(!k)break;fl.ships.push(newShip(c,f,k));cr-=SHIP_COST[k]}}
 for(let n=0;n<3&&cr>500&&fls.length;n++){const fl=fls[Math.floor(random()*fls.length)],k=['armour','guns','engines','stealth'][Math.floor(random()*4)],lv=upg(fl,k);if(lv<UPG[k].max&&cr-upgCost(k,lv)>250&&!(commands(c,fl)&&!fl.auto)){cr-=upgCost(k,lv);fl.up[k]=lv+1}}
 if(cr>800){const w=mine.filter(id=>c.gar[id]<capOf(id));if(w.length){c.gar[w[Math.floor(random()*w.length)]]++;cr-=FORT_COST}}
 if(cr>750){const h=mine.find(id=>isYard(id)&&c.def[id]<STATION_MAX);if(h){c.def[h]++;cr-=STATION_COST}}
 if(cr>550&&c.cards[f].length<2){const k=Object.keys(CARDS)[Math.floor(random()*3)];c.cards[f].push(k);cr-=CARDS[k].cost}
 /* now and then a faction with money to spare hires the strongest Kronos fleet it can afford, one at a time */
 if(f!==HIRE_FAC&&cr>=400&&random()<.35&&!hiredBy(c,f).length&&!kronosFoe(c,f)){const k=forHire(c).filter(x=>hirePrice(c,x)<=cr-250).sort((a,b)=>fleetPow(c,b)-fleetPow(c,a))[0];if(k){c.cred[f]=cr;hireFleet(c,f,k,news);cr=c.cred[f]}}
 c.cred[f]=cr}
function nearestOwn(c,f,from,yard){let best=null,bt=1e9;for(const id in NODES){if(c.owners[id]!==f||id===from||(yard&&!isYard(id)))continue;const t=travelTurns(c,null,from,id,c.turn);if(t<bt){bt=t;best=id}}return best}
/* two fleets of one faction at the same world can sail as one */
function mergeFleets(c,a,b){a.ships.push(...b.ships);a.up={armour:min(upg(a,'armour'),upg(b,'armour')),guns:min(upg(a,'guns'),upg(b,'guns')),engines:min(upg(a,'engines'),upg(b,'engines')),stealth:min(upg(a,'stealth'),upg(b,'stealth'))};if(c.lead&&b.cmd===c.lead[a.f].ga){if(a.cmd)c.reserve[a.f].push(a.cmd);a.cmd=b.cmd}else if(!a.cmd)a.cmd=b.cmd;else if(b.cmd)c.reserve[a.f].push(b.cmd);markFlag(a);if(b.pl)a.pl=true;if(c.selF===b.id)c.selF=a.id;c.fleets=c.fleets.filter(x=>x!==b)}
function aiOrders(c,f){
 for(const a of c.fleets){if(a.f!==f||a.hire||!a.at||!aiRuns(c,a))continue;for(const b of c.fleets){if(b===a||b.f!==f||b.hire||b.at!==a.at||!aiRuns(c,b)||b.pl||a.ships.length+b.ships.length>FLEET_MAX)continue;mergeFleets(c,a,b);break}}
 for(const fl of c.fleets){if(sideOf(fl)!==f||!fl.at||!aiRuns(c,fl))continue;fl.order=null;if(random()<.15)continue;
  const at=fl.at,P=fleetPow(c,fl),rs=routes(c,fl);
  const spear=fl.pl;/* command sends the fleet you fly with where the fighting is */
  /* the Saw: get out of its way unless strong enough to face it, and never sail into it */
  const sawP=sawUp(c)?c.saw.pow*1.3:0,shun=r=>sawP>P&&sawAt(c,r.to,r.t+1);
  if(sawP>P&&sawAt(c,at,1)){const r=rs.filter(r=>c.owners[r.to]===f&&!shun(r)).sort((a,b)=>a.t-b.t)[0];if(r){fl.order=r.to;continue}}
  if(fl.ships.length<(spear?3:5)&&c.cred[f]>=240&&!(isYard(at)&&c.owners[at]===f)){const r=rs.filter(r=>isYard(r.to)&&c.owners[r.to]===f&&r.t<=3).sort((a,b)=>a.t-b.t)[0];if(r){fl.order=r.to;continue}}
  if(fleetHp(c,fl)<.55||P<4){if(!(isYard(at)&&c.owners[at]===f)){const y=nearestOwn(c,f,at,true);if(y&&rs.some(r=>r.to===y))fl.order=y;else{const r=rs.filter(r=>c.owners[r.to]===f).sort((a,b)=>a.t-b.t)[0];if(r)fl.order=r.to}}continue}
  if(c.owners[at]===f&&(!spear||NODES[at].home)){const thr=inbound(c,at,f).filter(x=>x.tr.arr<=c.turn+1).reduce((a,x)=>a+fleetPow(c,x),0);if(thr>(defPow(c,at)-P)*.8&&thr>P*.5)continue}
  let best=null,bs=.0;
  for(const r of rs){const o=c.owners[r.to];if(shun(r)||o!==f&&truce(c,f,o))continue;
   if(o!==f){const mates=c.fleets.filter(x=>x!==fl&&sideOf(x)===f&&(x.order===r.to||x.tr&&x.tr.to===r.to)).reduce((a,x)=>a+fleetPow(c,x),0),d=defPow(c,r.to)+inbound(c,r.to,f).reduce((a,x)=>a+fleetPow(c,x)*.5,0),ratio=(P+mates)/(d+1);
    if(ratio<(NODES[r.to].home?1.3:spear?.85:1.05))continue;const sc=min(ratio,3)*(NODES[r.to].home?1.5:1)*(o===c.fac&&f!==c.fac?1.15:1)/(1+r.t*(spear?.3:.6))*rnd(.8,1.2);if(sc>bs){bs=sc;best=r.to}}
   else{const inc=inbound(c,r.to,f).filter(x=>x.tr.arr>=c.turn+r.t-1),thr=inc.reduce((a,x)=>a+fleetPow(c,x),0),d=defPow(c,r.to);if(thr>d&&r.t<=3){const sc=1.6*min(thr/(d+1),3)/(1+r.t*.5);if(sc>bs){bs=sc;best=r.to}}}}
  if(!best&&(fl.ships.length>=5||spear)&&fleetHp(c,fl)>.7){const frontier=id=>Object.keys(NODES).some(n=>c.owners[n]!==f&&travelTurns(c,null,id,n,c.turn)<=2);if(!frontier(at)||spear){let bt=spear?5:3;for(const r of rs)if(c.owners[r.to]===f&&frontier(r.to)&&r.t<bt&&!(spear&&frontier(at)&&r.t>1)){bt=r.t;best=r.to}}}
  if(best)fl.order=best}}

/* ---------- a turn: everyone has given orders, now everything moves at once ---------- */
function endTurn(c){if(c.over||c.pending)return;const news=[];
 if(c.saw){sawEat(c,news);fadeWrecks(c);if(!sawUp(c)&&c.turn>=c.saw.down)sawRise(c,news);else sawOrders(c,news)}else fadeWrecks(c);
 for(const f of FAC_IDS)if(alive(c,f)){aiSpend(c,f,news);aiOrders(c,f)}
 {const p=playerFleet(c);if(p&&!commands(c,p)&&p.order){const r=routes(c,p).find(r=>r.to===p.order);news.push(`Command has ordered ${p.name}, with you aboard, to ${NODES[p.order].name}${r&&r.t?`: ${r.t} turn${r.t>1?'s':''} out`:' this turn'}.`)}}
 const deep=resolveContacts(c,news);
 for(const fl of c.fleets)if(fl.at&&fl.order){const T=travelTurns(c,fl,fl.at,fl.order,c.turn);fl.tr={from:fl.at,to:fl.order,dep:c.turn,arr:c.turn+T};fl.at=null;fl.order=null}
 for(const fl of c.fleets)if(fl.tr&&fl.tr.arr<=c.turn){fl.at=fl.tr.to;fl.tr=null}
 if(c.saw&&c.saw.tr&&c.saw.tr.arr<=c.turn){c.saw.at=c.saw.tr.to;c.saw.tr=null}
 contractClashes(c,news);
 c.news=news;c.pending={battles:deep.concat(sawBattles(c),findBattles(c))};for(const b of c.pending.battles){b.play=playable(c,b);b.must=b.must}
 if(!c.pending.battles.some(b=>b.play))resolvePending(c);else saveCampaign()}
/* ---------- contacts in deep space: two hostile fleets close to each other while travelling ---------- */
const CONTACT_RANGE=80;
function findContacts(c){const out=[],tr=c.fleets.filter(x=>x.tr&&x.tr.arr>c.turn);
 for(let i=0;i<tr.length;i++)for(let j=i+1;j<tr.length;j++){const a=tr[i],b=tr[j];if(!hostile(c,a,b)||!seenBy(c,a,sideOf(b))&&!seenBy(c,b,sideOf(a)))continue;const[ax,ay]=truePos(c,a,c.turn),[bx,by]=truePos(c,b,c.turn);if(hypot(ax-bx,ay-by)<=CONTACT_RANGE)out.push({a:a.id,b:b.id,pick:{}})}return out}
function aiStance(c,me,them){if(!seenBy(c,them,sideOf(me)))return'avoid';const r=fleetPow(c,me)/max(1,fleetPow(c,them));return r>=(me.pl?1:1.25)?'engage':'avoid'}
function stanceOf(c,k,fl,other){return commands(c,fl)&&!fl.auto?(k.pick[fl.id]||'avoid'):aiStance(c,fl,other)}
function resolveContacts(c,news){const out=[];for(const k of c.contacts||[]){const a=fleetById(c,k.a),b=fleetById(c,k.b);if(!a||!b||!a.tr||!b.tr)continue;
  let sa=stanceOf(c,k,a,b),sb=stanceOf(c,k,b,a);if(!seenBy(c,a,b.f))sb=sa;if(!seenBy(c,b,a.f))sa=sb;
  if(sa==='engage'&&sb==='engage'){out.push({deep:true,node:null,fls:[a.id,b.id],sides:[{f:sideOf(a),fl:[a.id]},{f:sideOf(b),fl:[b.id]}],done:false});continue}
  if(sa==='engage'||sb==='engage'){const run=sa==='engage'?b:a,chase=run===a?b:a,d=random()<.5-.15*upg(run,'engines')?2:1;run.tr.arr+=d;
   if(run.f===c.fac||chase.f===c.fac)news.push(`${FACTIONS[run.f].adj} ${run.name} turned away from the ${FACTIONS[chase.f].adj} ${chase.name} and lost ${d} turn${d>1?'s':''} on its way.`)}}
 c.contacts=[];return out}
const deepSides=(c,b)=>b.sides.map(s=>({f:s.f,fl:s.fl.filter(id=>{const f=fleetById(c,id);return f&&f.tr})})).filter(s=>s.fl.length);
const battleName=b=>b.deep?'deep space':NODES[b.node].name;
/* a hired fleet never fights Kronos: where Kronos holds the world or has its own ships, it stands aside */
function sidesAt(c,id){const kp=c.owners[id]===HIRE_FAC||c.fleets.some(x=>x.at===id&&x.f===HIRE_FAC&&!x.hire&&x.ships.length),by={};
 for(const fl of c.fleets)if(fl.at===id&&(fl.ships.length||fl.pl)&&!(fl.hire&&kp))(by[sideOf(fl)]=by[sideOf(fl)]||[]).push(fl.id);
 const own=c.owners[id],fs=Object.keys(by);if(!fs.some(f=>f!==own))return null;const sides=fs.map(f=>({f,fl:by[f]}));if(!by[own])sides.push({f:own,fl:[]});return sides}
function findBattles(c){const out=[];for(const id in NODES){const s=sidesAt(c,id);if(s&&s.length>1)out.push({node:id,sides:s,done:false})}return out}
function playable(c,b){const pf=playerFleet(c),mine=b.sides.some(s=>s.f===c.fac);if(!mine)return false;if(pf&&b.sides.some(s=>s.fl.includes(pf.id))){b.must=roleOf(c)==='captain';return true}return roleOf(c)==='grand'}
function resolvePending(c){if(!c.pending)return;for(const b of c.pending.battles)if(!b.done)autoBattle(c,b);finishTurn(c)}
function finishTurn(c){const news=c.news||[];
 for(const f of FAC_IDS){let inc=0;for(const id in c.owners)if(c.owners[id]===f)inc+=incomeOf(id);c.cred[f]+=inc}
 for(const fl of c.fleets)if(fl.at&&(c.owners[fl.at]===fl.f||c.owners[fl.at]===sideOf(fl))){const k=isYard(fl.at)?.4:.15;for(const s of fl.ships)s.hp=min(shipMax(s.kind,fl.f),s.hp+shipMax(s.kind,fl.f)*k)}
 if(c.turn%3===0)for(const id in c.gar)c.gar[id]=min(capOf(id),c.gar[id]+1);
 if(roleOf(c)==='admiral')c.scrap+=30;
 if(c.lead){for(const fl of c.fleets)assignCmd(c,fl);checkRoles(c,news)}
 c.pending=null;c.turn++;expireHires(c,news);
 for(const fl of c.fleets)if(fl.tr&&sideOf(fl)!==c.fac&&c.owners[fl.tr.to]===c.fac&&targetKnown(c,fl,c.fac)){const t=fl.tr.arr-c.turn;news.push(`${FACTIONS[fl.f].adj} ${fl.name} (${fl.ships.length} ship${fl.ships.length===1?'':'s'}) is heading for ${NODES[fl.tr.to].name}: ${t<=0?'arrives this turn':`${t} turn${t>1?'s':''} out`}.`)}
 c.contacts=findContacts(c);for(const k of c.contacts){const a=fleetById(c,k.a),b=fleetById(c,k.b),me=sideOf(a)===c.fac?a:sideOf(b)===c.fac?b:null;if(me){const o=me===a?b:a;news.push(seenBy(c,o,c.fac)?`${me.name} is close to the ${FACTIONS[o.f].adj} ${o.name} in deep space: engage or slip past.`:`${me.name} has a hidden fleet close by in deep space.`)}}
 c.knownDead=c.knownDead||{};for(const f of FAC_IDS)if(f!==c.fac&&!c.knownDead[f]&&!alive(c,f)){c.knownDead[f]=1;news.push(`The ${FACTIONS[f].name} has been driven from the system.`)}
 c.news=news.length?news:['A quiet turn across the system.'];
 if(held(c,c.fac)>=WIN_HOLD)c.over='won';else if(!held(c,c.fac))c.over='lost';saveCampaign()}

/* ---------- a battle no one is flying in: strength, upgrades, garrisons and cards decide it ---------- */
function useCard(c,f,k){const h=c.cards[f]||[],i=h.indexOf(k);if(i<0)return false;h.splice(i,1);return true}
function prune(c){for(const fl of c.fleets)fl.ships=fl.ships.filter(s=>!s.dead&&s.hp>0&&!s.temp);c.fleets=c.fleets.filter(fl=>fl.ships.length||fl.pl)}
function retreat(c,fl,from){const best=nearestOwn(c,fl.f,from,false);if(!best){if(!fl.pl)fl.ships=[];return}const T=max(1,travelTurns(c,fl,from,best,c.turn));fl.at=null;fl.order=null;fl.tr={from,to:best,dep:c.turn,arr:c.turn+T}}
/* a fleet beaten in deep space turns for the nearest friendly world from where it is */
function retreatFromSpace(c,fl){const[x,y]=truePos(c,fl,c.turn);let best=null,bt=1e9;for(const id in NODES){if(c.owners[id]!==fl.f)continue;const[a,b]=bodyPos(id,c.turn),t=distTurns(hypot(a-x,b-y),fl);if(t<bt){bt=t;best=id}}
 if(!best){if(!fl.pl)fl.ships=[];return}fl.tr={from:fl.tr?fl.tr.from:best,fx:x,fy:y,to:best,dep:c.turn,arr:c.turn+bt}}
function autoBattle(c,b){if(b.saw)return sawAuto(c,b);const id=b.node,own=b.deep?null:c.owners[id],N=b.deep?'deep space':NODES[id].name,sides=[];b.done=true;
 const live=b.deep?deepSides(c,b):sidesAt(c,id);if(!live||live.length<2)return;
 for(const sd of live){const fls=sd.fl.map(i=>fleetById(c,i)).filter(Boolean),u=[];
  for(const fl of fls){const am=1+.2*fl.up.armour,gm=1+.2*fl.up.guns;for(const s of fl.ships){const mx=shipMax(s.kind,fl.f);u.push({s,mx,pow:POW[s.kind]*gm,hp:POW[s.kind]*am*s.hp/mx,max:POW[s.kind]*am})}
   if(fl.pl)u.push({pl:1,pow:POW.player*gm,hp:POW.player*am*clamp(c.hull/CLS.player.hp,.2,1),max:POW.player*am})}
  if(sd.f===own){const bw=useCard(c,own,'bulwark')?2:0;for(let i=0;i<c.gar[id]+bw;i++)u.push({gar:i<c.gar[id],pow:POW.garrison,hp:POW.garrison,max:POW.garrison});for(let i=0;i<c.def[id];i++)u.push({st:1,pow:POW.station,hp:POW.station*1.5,max:POW.station*1.5})}
  else if(useCard(c,sd.f,'reinf'))for(let i=0;i<2;i++)u.push({pow:POW.frigate,hp:POW.frigate,max:POW.frigate});
  sides.push({f:sd.f,fls,u,sab:useCard(c,sd.f,'sabot'),p0:u.reduce((a,x)=>a+x.pow,0)})}
 for(const s of sides)if(s.sab)for(const o of sides)if(o!==s)for(const x of o.u)x.hp*=.7;
 const powOf=s=>s.u.reduce((a,x)=>a+(x.hp>0?x.pow:0),0);
 for(let r=0;r<12;r++){const lv=sides.filter(s=>powOf(s)>0);if(lv.length<2)break;const hits=lv.map(s=>({s,d:powOf(s)*.3*rnd(.8,1.2)}));
  for(const h of hits){const foes=lv.filter(o=>o!==h.s),tot=foes.reduce((a,o)=>a+powOf(o),0)||1;
   for(const o of foes){let d=h.d*powOf(o)/tot,g=60;while(d>.01&&g--){const al=o.u.filter(x=>x.hp>0);if(!al.length)break;const t=al[Math.floor(random()*al.length)],k=min(d,t.hp);t.hp-=k;d-=k}}}}
 const lv=sides.filter(s=>powOf(s)>0);let win=lv.length===1?lv[0]:lv.find(s=>s.f===own)||lv.sort((a,b)=>powOf(b)-powOf(a))[0]||null;
 for(const sd of sides)for(const x of sd.u){if(x.s){if(x.hp<=x.max*.04)x.s.dead=true;else x.s.hp=x.mx*x.hp/x.max}if(x.pl)c.hull=x.hp>0?max(1,Math.round(CLS.player.hp*x.hp/x.max)):Math.round(CLS.player.hp*.35)}
 const ownSide=sides.find(s=>s.f===own);if(ownSide){c.gar[id]=max(1,ownSide.u.filter(x=>x.gar&&x.hp>0).length);c.def[id]=ownSide.u.filter(x=>x.st&&x.hp>0).length}
 {const dn=[];commanderDeaths(c,[].concat(...sides.map(s=>s.fls)),b.deep?'in deep space':'at '+N,dn);b.deaths=dn}
 if(!b.deep)addWrecks(c,id,[].concat(...sides.map(s=>s.fls)));
 prune(c);
 const names=sides.map(s=>FACTIONS[s.f].adj),lost=sides.map(s=>s.u.filter(x=>x.s&&x.s.dead).length);
 let line;
 if(b.deep)line=win?`the ${FACTIONS[win.f].name} won`:'both sides broke off';
 else if(win&&win.f!==own){/* hired fleets that take a world with none of their employer's own ships there take it for Kronos */
  const tk=win.fls.length&&win.fls.every(fl=>fl.hire)?HIRE_FAC:win.f;c.owners[id]=tk;c.gar[id]=1;c.def[id]=0;line=`${FACTIONS[tk].name} took ${N} from the ${FACTIONS[own].name}`+(tk!==win.f?` with ships on contract to the ${FACTIONS[win.f].name}`:'')}
 else line=win?`${N} held for the ${FACTIONS[own].name}`:`${N} was left in ruins`;
 for(const sd of sides)if(!win||sd.f!==win.f)for(const fl of sd.fls)if(c.fleets.includes(fl)){if(b.deep&&fl.tr)retreatFromSpace(c,fl);else if(fl.at===id)retreat(c,fl,id)}
 const who=sides.length>2?`${sides.length}-way battle`:'Battle';
 b.result=`${who} at ${N} (${names.join(' vs ')}): ${line}.`+(lost.some(n=>n)?` Ships lost: ${sides.map((s,i)=>lost[i]?`${FACTIONS[s.f].adj} ${lost[i]}`:'').filter(Boolean).join(', ')}.`:'');
 (c.news=c.news||[]).push(b.result,...b.deaths)}

/* old single-battle helpers the HUD still uses for the briefing text */
const COMPS=[[1.6,{corvette:3}],[2.2,{frigate:1,corvette:3}],[2.8,{frigate:2,corvette:2}],[3.4,{destroyer:1,frigate:2}],[4,{destroyer:2,corvette:3}],[4.8,{cruiser:1,corvette:2}],[99,{cruiser:1,destroyer:1,frigate:1}]];
function garrisonShips(g){const out=[];for(let i=0;i<g;i++)out.push(i%3===2?'destroyer':i%2?'frigate':'corvette','corvette');return out}
function planIntel(w){const tally={};for(const x of w)for(const k in x.g)tally[k]=(tally[k]||0)+x.g[k];
 return `${w.length} waves: `+Object.entries(tally).sort((a,b)=>CLS[b[0]].hp-CLS[a[0]].hp).map(([k,n])=>`${n} ${CLS[k].name.toLowerCase()}${n>1?'s':''}`).join(', ')}

/* ---------- flying a battle yourself ---------- */
let WARB=null;
const countKinds=l=>{const g={};for(const e of l)g[e.kind]=(g[e.kind]||0)+1;return g};
const powList=l=>l.reduce((a,e)=>a+POW[e.kind]*e.hpf,0);
function applyUp(s,up,arm){const am=(1+.2*((up&&up.armour)||0))*(arm||1);s.maxHp*=am;s.hp*=am;s.armMul=am;s.dmgMul=1+.2*((up&&up.guns)||0)}
/* the ships one side brings: its fleets, plus the world's garrison and stations if it holds the world */
function sideShips(c,sd,id,own,bonus){const out=[];
 for(const fid of sd.fl){const fl=fleetById(c,fid);if(!fl)continue;for(const s of fl.ships)out.push({kind:s.kind,hpf:clamp(s.hp/shipMax(s.kind,fl.f),.05,1),ship:s,up:fl.up})}
 if(sd.f===own){for(const k of garrisonShips(c.gar[id]+(bonus||0)))out.push({kind:k,hpf:1,gar:1});for(let i=0;i<c.def[id];i++)out.push({kind:'destroyer',hpf:1,st:1,arm:1.5})}
 return out}
function spawnAllies(list,fid,label){const P=S.flag;if(!P||!list.length)return;list.forEach((e,i)=>{const a=P.ang+PI/2*(i%2?1:-1)+(i>>1)*.35,x=P.x+sin(a)*(150+i*14),z=P.z+cos(a)*(150+i*14),
  rec=e.rec||{kind:e.kind,name:e.name||`${FACTIONS[fid].adj} ${CLS[e.kind].name.toLowerCase()}`,hp:shipMax(e.kind,fid),temp:true},s=spawnAlly(rec,fid,x,z,P.ang);applyUp(s,e.up,e.arm);s.vx=P.vx;s.vz=P.vz});
 if(label)setTimeout(()=>toast(label,2.6),2000)}
function startFleetBattle(bi,card){const c=CAMP,b=c.pending&&c.pending.battles[bi];if(!b)return;if(b.saw)return startSawBattle(bi);const id=b.node,own=b.deep?null:c.owners[id],live=b.deep?deepSides(c,b):sidesAt(c,id);if(!live||live.length<2){b.done=true;openMap();return}
 if(card&&!useCard(c,c.fac,card))card=null;
 const mine=live.find(s=>s.f===c.fac)||{f:c.fac,fl:[]},foes=live.filter(s=>s.f!==c.fac).map(sd=>({sd,list:sideShips(c,sd,id,own,sd.f===own&&useCard(c,sd.f,'bulwark')?2:0)})).sort((a,b)=>powList(b.list)-powList(a.list));
 const N=clamp(Math.ceil(powList(foes[0].list)/7),1,4),split=l=>{const w=Array.from({length:N},()=>[]),s=l.slice().sort((a,b)=>POW[a.kind]-POW[b.kind]);s.forEach((e,i)=>w[Math.floor(i*N/s.length)].push(e));return w};
 WAVES=split(foes[0].list).map((list,i)=>({name:b.deep?`Deep space: engagement ${i+1}`:`${NODES[id].name}: ${own===c.fac?'holding action':'assault'} ${i+1}`,f:foes[0].sd.f,list,g:countKinds(list)}));
 foes.slice(1).forEach((fo,k)=>split(fo.list).forEach((l,i)=>{if(l.length)(WAVES[i].extra=WAVES[i].extra||[]).push({f:fo.sd.f,list:l,g:countKinds(l),team:2+k})}));
 WARB={bi,node:id,deep:!!b.deep,foes,card,mine:mine.fl.slice()};c.battle={node:id,bi,deep:!!b.deep,mode:own===c.fac?'defend':'attack',f:foes[0].sd.f};saveCampaign();
 S.mode='campaign';S.load={...c.load};setArena(b.deep?{deep:1}:NODES[id]);newGame();S.sabot=card==='sabot';S.scrap=c.scrap;S.player.hp=min(S.player.maxHp,c.hull);
 const pf=playerFleet(c);if(pf&&(b.deep?mine.fl.includes(pf.id):pf.at===id)){spawnSquadron(c);for(const s of S.ships)if(s.ally&&s.rec&&pf.ships.includes(s.rec))applyUp(s,pf.up)}
 for(const fid of mine.fl){const fl=fleetById(c,fid);if(fl&&!fl.pl)spawnAllies(fl.ships.map(r=>({kind:r.kind,rec:r,up:fl.up})),fl.f,`${fl.hire?'The Kronos ':''}${fl.name} is fighting beside you`)}
 if(own===c.fac)spawnAllies(garrisonShips(c.gar[id]+(card==='bulwark'?2:0)).map(k=>({kind:k})).concat(Array.from({length:c.def[id]},()=>({kind:'destroyer',arm:1.5,name:`${NODES[id].name} station`}))),c.fac,`${NODES[id].name} garrison joins the defence`);
 if(card==='reinf')spawnAllies([{kind:'frigate'},{kind:'frigate'}],c.fac,'Reinforcements have arrived');
 {const cmds=foes.flatMap(fo=>fo.sd.fl.map(i=>fleetById(c,i))).filter(fl=>fl&&fl.cmd&&c.chars[fl.cmd]).map(fl=>c.chars[fl.cmd]),ga=cmds.find(ch=>c.lead[ch.f].ga===ch.id),nm=ga||cmds.find(ch=>ch.named);
  if(nm)setTimeout(()=>showCmdr(nm,ga?`Grand Admiral of the ${FACTIONS[nm.f].name} commands this fleet. Destroy the flagship and they may fall.`:`Commands the ${FACTIONS[nm.f].adj} fleet here.`),1200)}}
/* flying against the Saw: your fleets at that world against the Saw Core, scaled to the Saw's strength on the map */
function startSawBattle(bi){const c=CAMP,b=c.pending.battles[bi],id=b.node,z=c.saw,mine=c.fleets.filter(x=>x.at===id&&sideOf(x)===c.fac&&(x.ships.length||x.pl));
 if(!z||z.at!==id||!mine.length){sawAuto(c,b);if(!c.pending.battles.some(x=>!x.done&&x.play))resolvePending(c);openMap();return}
 const e={kind:'saw',arm:clamp(z.pow/20,.6,3)};WAVES=[{name:`${NODES[id].name}: BUZZSAW`,boss:1,g:{saw:1},list:[e]}];
 WARB={saw:1,bi,node:id,mine:mine.map(x=>x.id),e,pow0:z.pow};c.battle={node:id,bi,saw:1,mode:'defend',f:null};saveCampaign();
 S.mode='campaign';S.load={...c.load};setArena(NODES[id]);newGame();S.sabot=false;S.scrap=c.scrap;S.player.hp=min(S.player.maxHp,c.hull);
 const pf=playerFleet(c);if(pf&&pf.at===id){spawnSquadron(c);for(const s of S.ships)if(s.ally&&s.rec&&pf.ships.includes(s.rec))applyUp(s,pf.up)}
 for(const fl of mine)if(!fl.pl)spawnAllies(fl.ships.map(r=>({kind:r.kind,rec:r,up:fl.up})),fl.f,`${fl.hire?'The Kronos ':''}${fl.name} is fighting beside you`)}
function sawOver(outcome){const c=CAMP,b=c.battle,W=WARB,z=c.saw,id=b.node,N=NODES[id].name,P=S.flag||S.player,bt=c.pending&&c.pending.battles[b.bi],r0=rankOf(c);
 c.rec=c.rec||{taken:0,held:0,clean:0,big:0};c.rec.big+=S.bigKills||0;if(outcome==='won'&&P.hp>P.maxHp*.5)c.rec.clean++;
 for(const s of [...S.ships,...(S.gone||[])])if(s.ally&&s.rec&&!s.rec.dead&&!s.dead)s.rec.hp=max(1,Math.round(s.hp/(s.armMul||1)));
 const fls=W.mine.map(i=>fleetById(c,i)).filter(Boolean),lost=[],dn=[];for(const fl of fls)for(const r of fl.ships)if(r.dead&&!r.temp)lost.push(r.name);
 commanderDeaths(c,fls,`at ${N} fighting BUZZSAW`,dn);
 c.kills+=S.kills;c.earned+=S.earned||0;c.battles++;c.load={...S.load};
 c.hull=outcome==='lost'?Math.round(CLS.player.hp*.35):clamp(Math.round(P.hp),1,CLS.player.hp);c.scrap=outcome==='lost'?Math.floor(S.scrap*.7):S.scrap;
 addWrecks(c,id,fls);prune(c);let head,body;
 if(outcome==='won'){c.won++;sawDown(c);head=`BUZZSAW broken at ${N}`;body=`The Saw Core is scattered across ${N}. It will rise again from the wrecks in a few turns.`}
 else{const s=W.e.spawned,f=s&&!s.dead?clamp(s.hp/s.maxHp,0,1):1;if(z&&z.at===id)z.pow=max(SAW_MIN,Math.round(W.pow0*f));
  for(const fl of fls)if(c.fleets.includes(fl)&&fl.at===id)retreat(c,fl,id);
  const rest={saw:true,node:id,sides:[]};sawAuto(c,rest);head=outcome==='retreat'?`Withdrew from ${N}`:`Disabled at ${N}`;
  body=(outcome==='retreat'?'You pulled your ships out of the Saw\'s reach. ':'Your ship was disabled and towed clear, and your fleet fell back. ')+(/nothing|already/.test(rest.result||'')?'':rest.result)}
 if(lost.length)body+=` Lost: ${lost.join(', ')}.`;if(dn.length){body+=' '+dn.join(' ');(c.news=c.news||[]).push(...dn)}checkRoles(c,c.news=c.news||[]);
 if(bt){bt.done=true;bt.result=`${head}.`;(c.news=c.news||[]).push(`${head}.`)}
 c.battle=null;WARB=null;if(!(c.pending&&c.pending.battles.some(x=>!x.done&&x.play)))resolvePending(c);
 const r1=rankOf(c);if(r1>r0)body+=` Promoted to ${rankName(c,r1)}: ${RANK_UNLOCK[r1]}.`;saveCampaign();leaveBattle();showResult(head,body,outcome)}
function startSkirmish(){S.mode='skirmish';WAVES=SKIRMISH_WAVES;setArena(null);newGame()}
function leaveBattle(){clearWorld();S.player=null;S.flag=null;S.view='captain';S.sel=[];S.state='title';S.paused=false;S.cine=null;S.fb=null;S.sabot=false;document.body.classList.remove('ingame','sawfx');$('banner').style.opacity=0}
/* outcome: 'won' | 'lost' (ship disabled) | 'retreat' */
function battleOver(outcome){if(CAMP&&CAMP.battle&&CAMP.battle.saw&&WARB&&WARB.saw)return sawOver(outcome);const c=CAMP,b=c.battle,W=WARB;if(!b||!W){leaveBattle();openMap();return}const P=S.flag||S.player,n=b.deep?{name:'deep space',home:0}:NODES[b.node],bt=c.pending&&c.pending.battles[b.bi],r0=rankOf(c),own=b.deep?null:c.owners[b.node];
 c.rec=c.rec||{taken:0,held:0,clean:0,big:0};c.rec.big+=S.bigKills||0;if(outcome==='won'&&P.hp>P.maxHp*.5)c.rec.clean++;if(outcome==='won')c.rec[own===c.fac?'held':'taken']++;
 for(const s of [...S.ships,...(S.gone||[])])if(s.ally&&s.rec&&!s.rec.dead&&!s.dead)s.rec.hp=max(1,Math.round(s.hp/(s.armMul||1)));
 for(const fo of W.foes)for(const e of fo.list){const s=e.spawned;if(outcome==='won'){if(e.ship)e.ship.dead=true;continue}if(!s)continue;if(e.ship){if(s.dead)e.ship.dead=true;else e.ship.hp=shipMax(e.ship.kind,fo.sd.f)*clamp(s.hp/s.maxHp,.05,1)}}
if(!b.deep&&own!==c.fac&&outcome!=='won'){const fo=W.foes.find(x=>x.sd.f===own);if(fo){const ok=e=>!e.spawned||!e.spawned.dead;c.gar[b.node]=max(1,Math.ceil(fo.list.filter(e=>e.gar&&ok(e)).length/2));c.def[b.node]=fo.list.filter(e=>e.st&&ok(e)).length}}
 const lost=[],dn=[];for(const fl of c.fleets)if(sideOf(fl)===c.fac)for(const r of fl.ships)if(r.dead&&!r.temp)lost.push(r.name);
 commanderDeaths(c,W.foes.map(fo=>fo.sd.fl).flat().concat(W.mine).map(i=>fleetById(c,i)).filter(Boolean),b.deep?'in deep space':'at '+n.name,dn);
 c.kills+=S.kills;c.earned+=S.earned||0;c.battles++;c.load={...S.load};
 c.hull=outcome==='lost'?Math.round(CLS.player.hp*.35):clamp(Math.round(P.hp),1,CLS.player.hp);c.scrap=outcome==='lost'?Math.floor(S.scrap*.7):S.scrap;
 if(!b.deep)addWrecks(c,b.node,W.foes.map(fo=>fo.sd.fl).flat().concat(W.mine).map(i=>fleetById(c,i)));
 prune(c);let head,body;
 if(outcome==='won'&&b.deep){c.won++;head='Victory in deep space';body='The enemy fleet was destroyed in open space.'}
 else if(outcome==='won'){c.won++;if(own!==c.fac){const prize=40+20*(NODES[b.node].home?4:2);c.owners[b.node]=c.fac;c.gar[b.node]=1;c.def[b.node]=0;c.scrap+=prize;head=`${n.name} taken`;body=`Every hostile ship at ${n.name} is gone and it flies your colours. Prize money: ${prize} scrap.`}
  else{head=`${n.name} held`;body=`Every hostile fleet at ${n.name} was destroyed.`}}
 else if(b.deep){for(const fid of W.mine){const fl=fleetById(c,fid);if(fl&&fl.tr)retreatFromSpace(c,fl)}head=outcome==='retreat'?'Broke off in deep space':'Disabled in deep space';body='Your fleet turned for the nearest friendly world.'}
 else{for(const fid of W.mine){const fl=fleetById(c,fid);if(fl&&fl.at===b.node)retreat(c,fl,b.node)}
  const rest={node:b.node,sides:[]};autoBattle(c,rest);head=outcome==='retreat'?`Withdrew from ${n.name}`:`Disabled at ${n.name}`;
  body=(outcome==='retreat'?'You pulled your ships out. ':'Your ship was disabled and towed clear, and your fleet fell back. ')+(rest.result?'The others fought on. '+rest.result:'')}
 if(lost.length)body+=` Lost: ${lost.join(', ')}.`;if(dn.length){body+=' '+dn.join(' ');(c.news=c.news||[]).push(...dn)}checkRoles(c,c.news=c.news||[]);
 if(bt){bt.done=true;bt.result=`${head}.`;(c.news=c.news||[]).push(`${head}.`)}
 c.battle=null;WARB=null;if(!(c.pending&&c.pending.battles.some(x=>!x.done&&x.play)))resolvePending(c);
 const r1=rankOf(c);if(r1>r0)body+=` Promoted to ${rankName(c,r1)}: ${RANK_UNLOCK[r1]}.`;saveCampaign();leaveBattle();showResult(head,body,outcome)}
