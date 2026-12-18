'use strict';
/* ---------- campaign: the turn-based war for the solar system ----------
   20 real places, six factions. Each turn you fight one battle (attack a neighbour or defend a threatened world),
   then every faction makes its move. Hold 14 worlds to win the war. Saved in this browser. */
const SAVE_KEY='fleetCampaign1',WIN_HOLD=14;
const NODES={
 mercury:{name:'Mercury Glare',x:92,y:262,f:'morningstar',moon:0x8a8580,atmo:0xffd38a},
 venus:{name:'Cloudreach',x:168,y:330,f:'morningstar',home:1,moon:0xd8c48a,atmo:0xffe2a0,note:'Morningstar capital, in the Venus cloud cities'},
 earth:{name:'Earth',x:262,y:246,f:'terran',home:1,moon:0x4f78a8,atmo:0x6fb8ff,note:'Terran Commonwealth capital'},
 luna:{name:'Luna Yards',x:300,y:178,f:'terran',moon:0x9a9a9e,atmo:0x9fc8ff},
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
 miranda:{name:'Miranda Dark',x:930,y:196,f:'morningstar',moon:0x7a8a9a,atmo:0x9fd8e8,note:'A hidden Morningstar yard in the Uranus dark'},
 triton:{name:'Triton Deep',x:960,y:404,f:'morningstar',moon:0xb89aa0,atmo:0x8fa8ff,note:'A hidden Morningstar yard past Neptune'}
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

function newCampaign(fac){const owners={},gar={};for(const id in NODES){owners[id]=NODES[id].f;gar[id]=NODES[id].home?5:NODES[id].ruin?2:3}
 CAMP={v:1,fac,turn:1,owners,gar,intents:[],hull:CLS.player.hp,scrap:60,load:{...S.load},kills:0,earned:0,battles:0,won:0,rec:{taken:0,held:0,clean:0,big:0},fleet:[],news:[`Turn 1. The Solar Accord is gone. ${FACTIONS[fac].name} goes to war.`],over:'',sel:null};
 saveCampaign();return CAMP}
function saveCampaign(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(CAMP))}catch(e){}}
function loadCampaign(){try{const c=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(c&&c.v===1&&c.owners&&FACTIONS[c.fac]){if(!c.intents){c.intents=c.threats||[];delete c.threats}return c}}catch(e){}return null}
const held=(c,f)=>Object.keys(c.owners).filter(id=>c.owners[id]===f).length;
function canAttack(c,id){return c.owners[id]!==c.fac&&adjOf(c,id).some(n=>c.owners[n]===c.fac)}
/* every faction declares its next strike a turn ahead (c.intents); a strike on one of your worlds is a threat */
const intentsOn=(c,id)=>c.intents.filter(t=>t.node===id);
const strikersOn=(c,id)=>c.intents.filter(t=>t.node===id&&c.owners[t.from]===t.by&&c.owners[id]!==t.by);
const threatOn=(c,id)=>c.owners[id]===c.fac?strikersOn(c,id).filter(t=>t.by!==c.fac).sort((a,b)=>b.g-a.g)[0]||null:null;
const threatList=c=>Object.keys(NODES).map(id=>threatOn(c,id)).filter(Boolean);

/* battle plan for a world: waves scale with its garrison, flavoured by the defender's doctrine */
const COMPS=[[1.6,{corvette:3}],[2.2,{frigate:1,corvette:3}],[2.8,{frigate:2,corvette:2}],[3.4,{destroyer:1,frigate:2}],[4,{destroyer:2,corvette:3}],[4.8,{cruiser:1,corvette:2}],[99,{cruiser:1,destroyer:1,frigate:1}]];
const FLAV={jovian:{frigate:'arsenal'},belt:{destroyer:'frigate'},kronos:{corvette:'frigate'},terran:{frigate:'corvette'}};
function battlePlan(id,f,g,defend){const n=NODES[id],waves=[],count=clamp(1+Math.ceil(g/2),2,4)+(n.home&&!defend?1:0);
 for(let i=0;i<count;i++){const d=1+g*.55+i*.55;let comp={...COMPS.find(c=>d<c[0])[1]};const fl=FLAV[f];
  if(fl&&i%2===1)for(const k in fl)if(comp[k]&&fl[k]!==k){if(f==='terran'){comp.corvette=(comp.corvette||0)+comp[k]*2}else comp[fl[k]]=(comp[fl[k]]||0)+comp[k];delete comp[k]}
  waves.push({name:defend?`${n.name}: holding action ${i+1}`:`${n.name}: assault ${i+1}`,f,g:comp})}
 return waves}
function planIntel(w){const tally={};for(const x of w)for(const k in x.g)tally[k]=(tally[k]||0)+x.g[k];
 return `${w.length} waves: `+Object.entries(tally).sort((a,b)=>CLS[b[0]].hp-CLS[a[0]].hp).map(([k,n])=>`${n} ${CLS[k].name.toLowerCase()}${n>1?'s':''}`).join(', ')}

/* the other factions' moves, after each battle */
/* a strike lands: one attacker, or a three-way (or bigger) battle when several fleets hit the same world */
function resolveStrike(c,node,list,news){const def=c.owners[node],N=NODES[node].name,mine=def===c.fac;
 if(list.length===1){const t=list[0],ga=t.g,p=clamp((mine?.5:.45)+(mine?.12:.1)*(ga-c.gar[node]),.15,.8);
  if(random()<p){if(t.by==='belt'&&c.gar[node]>1){c.gar[node]=max(1,c.gar[node]-2);news.push(`Belt raiders stripped ${N} (${FACTIONS[def].adj}).`);return}
   c.owners[node]=t.by;c.gar[node]=max(1,ga-1);if(c.owners[t.from]===t.by)c.gar[t.from]=max(1,c.gar[t.from]-1);news.push(mine?`${FACTIONS[t.by].name} took ${N} while you were away.`:`${FACTIONS[t.by].name} took ${N} from the ${FACTIONS[def].name}.`);if(!held(c,def))news.push(`The ${FACTIONS[def].name} has been driven from the system.`)}
  else{if(c.owners[t.from]===t.by)c.gar[t.from]=max(1,c.gar[t.from]-1);news.push(mine?`${N} held against the ${FACTIONS[t.by].adj} attack.`:`${FACTIONS[t.by].adj} attack on ${N} was repulsed.`)}return}
 if(list.length>1&&new Set(list.map(t=>t.by)).size===1){const m=mergeBy(list)[0];for(const t of list)if(t!==list[0]&&c.owners[t.from]===t.by)c.gar[t.from]=max(1,c.gar[t.from]-1);return resolveStrike(c,node,[m],news)}
 const sides=[{f:def,w:c.gar[node]*1.3}].concat(list.map(t=>({f:t.by,w:t.g,t})));let r=random()*sides.reduce((a,x)=>a+x.w,0),win=sides[0];for(const x of sides){r-=x.w;if(r<=0){win=x;break}}
 for(const x of sides)if(x!==win&&x.t&&c.owners[x.t.from]===x.t.by)c.gar[x.t.from]=max(1,c.gar[x.t.from]-1);
 const names=sides.map(x=>FACTIONS[x.f].adj);if(win.t){c.owners[node]=win.f;c.gar[node]=max(1,win.w-2)}else c.gar[node]=max(1,c.gar[node]-1);
 news.push(`${sides.length}-way battle at ${N} between ${names.slice(0,-1).join(', ')} and ${names[names.length-1]} fleets: ${win.t?`the ${FACTIONS[win.f].name} took it`:`the ${FACTIONS[def].name} held`}.`);
 if(win.t&&!held(c,def))news.push(`The ${FACTIONS[def].name} has been driven from the system.`)}
/* the other factions' turn: strikes declared last turn land, then everyone declares the next one */
function aiTurn(c){const news=[],order=FAC_IDS.slice().sort(()=>random()-.5),by={};
 for(const t of c.intents.splice(0))(by[t.node]=by[t.node]||[]).push(t);
 for(const node in by){const list=by[node].filter(t=>c.owners[t.from]===t.by&&c.owners[node]!==t.by);if(list.length)resolveStrike(c,node,list,news)}
 if(c.turn%3===0)for(const id in c.gar)c.gar[id]=min(capOf(id),c.gar[id]+1);
 c.turn++;
 for(const f of order){if(!held(c,f)||random()>.8)continue;const opts=[];
  for(const a in c.owners){if(c.owners[a]!==f)continue;for(const b of adjOf(c,a)){const o=c.owners[b];if(o===f)continue;opts.push({a,b,w:(1/(c.gar[b]+.5))*(o===c.fac?1.4:1)*(c.gar[a]>=c.gar[b]?1.5:1)*(c.intents.some(t=>t.node===b)?1.3:1)})}}
  if(!opts.length)continue;let r=random()*opts.reduce((s,o)=>s+o.w,0),pick=opts[0];for(const o of opts){r-=o.w;if(r<=0){pick=o;break}}
  c.intents.push({node:pick.b,by:f,from:pick.a,g:c.gar[pick.a]})}
 for(const t of c.intents){const N=NODES[t.node].name;if(c.owners[t.node]===c.fac&&t.by!==c.fac)news.push(`${FACTIONS[t.by].name} fleets are massing to strike ${N}.`)}
 const multi={};for(const t of c.intents)(multi[t.node]=multi[t.node]||[]).push(t.by);
 for(const node in multi)if(multi[node].length>1)news.push(`${multi[node].map(f=>FACTIONS[f].adj).join(' and ')} fleets are both converging on ${NODES[node].name}.`);
 c.news=news.length?news:['A quiet turn across the system.'];
 if(held(c,c.fac)>=WIN_HOLD)c.over='won';else if(!held(c,c.fac))c.over='lost'}

/* entering and leaving battle */
/* several strikes by one faction on the same world fight as one fleet */
const mergeBy=list=>{const m={};for(const t of list){if(!m[t.by])m[t.by]={...t};else m[t.by].g=min(5,m[t.by].g+1)}return Object.values(m)};
function battleSides(c,id,mode){const hostile=intentsOn(c,id).filter(t=>t.by!==c.fac&&c.owners[t.from]===t.by),own=c.owners[id];
 if(mode==='attack')return{main:{f:own,g:c.gar[id]},extras:mergeBy(hostile.filter(t=>t.by!==own)),friends:intentsOn(c,id).some(t=>t.by===c.fac)};
 const hs=mergeBy(hostile).sort((a,b)=>b.g-a.g);return{main:{f:hs[0].by,g:hs[0].g,t:hs[0]},extras:hs.slice(1),friends:false}}
function startBattle(id,mode){const c=CAMP,sd=battleSides(c,id,mode),f=sd.main.f,g=sd.main.g;
 c.battle={node:id,mode,f,g,extras:sd.extras.map(t=>({by:t.by,from:t.from,g:t.g})),friends:sd.friends};saveCampaign();WAVES=battlePlan(id,f,g,mode==='defend');
 sd.extras.forEach((t,k)=>{const pl=battlePlan(id,t.by,t.g,true);WAVES.forEach((w,i)=>{if(pl[i])(w.extra=w.extra||[]).push({f:t.by,g:pl[i].g,team:2+k})})});
 {const n=fleetOf(c).filter(r=>!r.dead).length;if(n)WAVES.forEach((w,i)=>{if(i%2===0)w.g.corvette=(w.g.corvette||0)+Math.ceil(n/2);else w.g.frigate=(w.g.frigate||0)+Math.floor(n/2)})}S.mode='campaign';S.load={...c.load};setArena(NODES[id]);
 newGame();S.scrap=c.scrap;S.player.hp=min(S.player.maxHp,c.hull);c.fleet=fleetOf(c).filter(r=>!r.dead);spawnSquadron(c);if(sd.friends)spawnFriends(c)}
function startSkirmish(){S.mode='skirmish';WAVES=SKIRMISH_WAVES;setArena(null);newGame()}
function leaveBattle(){clearWorld();S.player=null;S.flag=null;S.view='captain';S.sel=[];S.state='title';S.paused=false;S.cine=null;S.fb=null;document.body.classList.remove('ingame','sawfx');$('banner').style.opacity=0}
/* outcome: 'won' | 'lost' (ship disabled) | 'retreat' */
function battleOver(outcome){const c=CAMP,b=c.battle,P=S.flag||S.player,n=NODES[b.node];if(!b)return;const r0=rankOf(c);c.rec=c.rec||{taken:0,held:0,clean:0,big:0};
 c.rec.big+=S.bigKills||0;if(outcome==='won'&&P.hp>P.maxHp*.5)c.rec.clean++;if(outcome==='won')c.rec[b.mode==='attack'?'taken':'held']++;
 {const lost=[];for(const s of [...S.ships,...(S.gone||[])])if(s.ally&&s.rec&&!s.rec.dead)s.rec.hp=max(1,Math.round(s.hp));for(const r of fleetOf(c))if(r.dead)lost.push(r.name);c.fleet=fleetOf(c).filter(r=>!r.dead);if(lost.length)S.lostShips=lost}
 c.kills+=S.kills;c.earned+=S.earned||0;c.battles++;c.load={...S.load};
 c.hull=outcome==='lost'?Math.round(CLS.player.hp*.35):Math.max(1,Math.round(P.hp));c.scrap=outcome==='lost'?Math.floor(S.scrap*.7):S.scrap;
 let head,body;
 if(b.mode==='attack'){if(outcome==='won'){const prize=30+c.gar[b.node]*20;c.owners[b.node]=c.fac;c.gar[b.node]=2;c.scrap+=prize;c.won++;head=`${n.name} taken`;body=`The ${FACTIONS[b.f].name} garrison is broken and ${n.name} flies your colours. Prize money: ${prize} scrap.`}
  else{c.gar[b.node]=max(1,c.gar[b.node]-1);head=outcome==='retreat'?`Withdrew from ${n.name}`:`Assault on ${n.name} failed`;body=outcome==='retreat'?'You pulled out before the garrison could finish you. Their losses stand.':'Your ship was disabled and towed home. You lost some scrap, but the garrison took losses too.'}}
 else{const main=intentsOn(c,b.node).find(t=>t.by===b.f)||{from:b.node};
  if(outcome==='won'){if(c.owners[main.from]===b.f)c.gar[main.from]=max(1,c.gar[main.from]-1);c.won++;head=`${n.name} held`;body=`The ${FACTIONS[b.f].name} strike on ${n.name} was broken.`}
  else{c.owners[b.node]=b.f;c.gar[b.node]=max(1,b.g-1);head=`${n.name} lost`;body=`${n.name} has fallen to the ${FACTIONS[b.f].name}.`}}
 {const ex=b.extras||[];c.intents=c.intents.filter(t=>t.node!==b.node);
  if(ex.length){if(outcome==='won'){for(const t of ex)if(c.owners[t.from]===t.by)c.gar[t.from]=max(1,c.gar[t.from]-1);body+=` The ${ex.map(t=>FACTIONS[t.by].name).join(' and ')} strike${ex.length>1?'s were':' was'} broken in the same battle.`}
   else{const nw=[];resolveStrike(c,b.node,ex.filter(t=>c.owners[t.from]===t.by&&c.owners[b.node]!==t.by),nw);if(nw.length)body+=' '+nw.join(' ')}}}
 if(S.lostShips){body+=` Lost: ${S.lostShips.join(', ')}.`;S.lostShips=null}
 c.battle=null;aiTurn(c);const r1=rankOf(c);if(r1>r0)body+=` Promoted to ${rankName(c,r1)}: ${RANK_UNLOCK[r1]} unlocked.`;saveCampaign();leaveBattle();showResult(head,body,outcome)}
