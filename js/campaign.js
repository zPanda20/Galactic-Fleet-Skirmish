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
const LANES=[['mercury','venus'],['venus','earth'],['venus','l5'],['earth','luna'],['earth','l5'],['luna','phobos'],['l5','mars'],['l5','deimos'],['mars','phobos'],['mars','deimos'],
 ['phobos','ceres'],['deimos','vesta'],['ceres','vesta'],['vesta','pallas'],['ceres','io'],['ceres','europa'],['pallas','callisto'],['io','europa'],['europa','ganymede'],['io','ganymede'],
 ['ganymede','callisto'],['ganymede','titan'],['callisto','enceladus'],['titan','enceladus'],['enceladus','rhea'],['titan','rhea'],['titan','miranda'],['rhea','triton'],['miranda','triton'],['europa','miranda']];
const ADJ={};for(const id in NODES)ADJ[id]=[];for(const[a,b]of LANES){ADJ[a].push(b);ADJ[b].push(a)}
const capOf=id=>NODES[id].home?5:3;
let CAMP=null;

function newCampaign(fac){const owners={},gar={};for(const id in NODES){owners[id]=NODES[id].f;gar[id]=NODES[id].home?5:NODES[id].ruin?2:3}
 CAMP={v:1,fac,turn:1,owners,gar,threats:[],hull:CLS.player.hp,scrap:60,load:{...S.load},kills:0,earned:0,battles:0,won:0,rec:{taken:0,held:0,clean:0,big:0},fleet:[],news:[`Turn 1. The Solar Accord is gone. ${FACTIONS[fac].name} goes to war.`],over:'',sel:null};
 saveCampaign();return CAMP}
function saveCampaign(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(CAMP))}catch(e){}}
function loadCampaign(){try{const c=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(c&&c.v===1&&c.owners&&FACTIONS[c.fac])return c}catch(e){}return null}
const held=(c,f)=>Object.keys(c.owners).filter(id=>c.owners[id]===f).length;
function canAttack(c,id){return c.owners[id]!==c.fac&&ADJ[id].some(n=>c.owners[n]===c.fac)}
const threatOn=(c,id)=>c.threats.find(t=>t.node===id);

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
function aiTurn(c){const news=[],order=FAC_IDS.slice().sort(()=>random()-.5);
 // threats you did not answer are settled by your faction's garrison
 for(const t of c.threats.splice(0)){if(c.owners[t.node]!==c.fac)continue;const p=clamp(.5+.12*(t.g-c.gar[t.node]),.15,.8);
  if(random()<p){c.owners[t.node]=t.by;c.gar[t.node]=max(1,t.g-1);news.push(`${FACTIONS[t.by].name} took ${NODES[t.node].name} while you were away.`)}
  else{c.gar[t.node]=max(1,c.gar[t.node]-1);news.push(`${NODES[t.node].name} held against the ${FACTIONS[t.by].adj} attack.`)}}
 for(const f of order){if(!held(c,f)||random()>.8)continue;const opts=[];
  for(const a in c.owners){if(c.owners[a]!==f)continue;for(const b of ADJ[a]){const o=c.owners[b];if(o===f)continue;opts.push({a,b,w:(1/(c.gar[b]+.5))*(o===c.fac?1.4:1)*(c.gar[a]>=c.gar[b]?1.5:1)})}}
  if(!opts.length)continue;let r=random()*opts.reduce((s,o)=>s+o.w,0),pick=opts[0];for(const o of opts){r-=o.w;if(r<=0){pick=o;break}}
  const{a,b}=pick,def=c.owners[b],ga=c.gar[a];
  if(def===c.fac&&f!==c.fac){if(!threatOn(c,b)){c.threats.push({node:b,by:f,from:a,g:ga});news.push(`${FACTIONS[f].name} fleets are massing to strike ${NODES[b].name}.`)}continue}
  const p=clamp(.45+.1*(ga-c.gar[b]),.15,.8);
  if(random()<p){if(f==='belt'&&c.gar[b]>1){c.gar[b]=max(1,c.gar[b]-2);news.push(`Belt raiders stripped ${NODES[b].name} (${FACTIONS[def].adj}).`)}
   else{c.owners[b]=f;c.gar[b]=max(1,ga-1);c.gar[a]=max(1,ga-1);news.push(`${FACTIONS[f].name} took ${NODES[b].name} from the ${FACTIONS[def].name}.`);if(!held(c,def))news.push(`The ${FACTIONS[def].name} has been driven from the system.`)}}
  else{c.gar[a]=max(1,ga-1);news.push(`${FACTIONS[f].adj} attack on ${NODES[b].name} was repulsed.`)}}
 if(c.turn%3===0)for(const id in c.gar)c.gar[id]=min(capOf(id),c.gar[id]+1);
 c.turn++;c.news=news.length?news:['A quiet turn across the system.'];
 if(held(c,c.fac)>=WIN_HOLD)c.over='won';else if(!held(c,c.fac))c.over='lost'}

/* entering and leaving battle */
function setArena(n){moon.material.color.setHex(n?n.moon:0xffffff);atmo.material.color.setHex(n?n.atmo:0x1e74c8)}
function startBattle(id,mode){const c=CAMP,t=threatOn(c,id),f=mode==='defend'?t.by:c.owners[id],g=mode==='defend'?t.g:c.gar[id];
 c.battle={node:id,mode,f,g};saveCampaign();WAVES=battlePlan(id,f,g,mode==='defend');
 {const n=fleetOf(c).filter(r=>!r.dead).length;if(n)WAVES.forEach((w,i)=>{if(i%2===0)w.g.corvette=(w.g.corvette||0)+Math.ceil(n/2);else w.g.frigate=(w.g.frigate||0)+Math.floor(n/2)})}S.mode='campaign';S.load={...c.load};setArena(NODES[id]);
 newGame();S.scrap=c.scrap;S.player.hp=min(S.player.maxHp,c.hull);c.fleet=fleetOf(c).filter(r=>!r.dead);spawnSquadron(c)}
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
 else{const t=threatOn(c,b.node);c.threats=c.threats.filter(x=>x!==t);
  if(outcome==='won'){c.gar[t.from]=max(1,c.gar[t.from]-1);c.won++;head=`${n.name} held`;body=`The ${FACTIONS[b.f].name} strike on ${n.name} was broken.`}
  else{c.owners[b.node]=b.f;c.gar[b.node]=max(1,b.g-1);head=`${n.name} lost`;body=`${n.name} has fallen to the ${FACTIONS[b.f].name}.`}}
 if(S.lostShips){body+=` Lost: ${S.lostShips.join(', ')}.`;S.lostShips=null}
 c.battle=null;aiTurn(c);const r1=rankOf(c);if(r1>r0)body+=` Promoted to ${rankName(c,r1)}: ${RANK_UNLOCK[r1]} unlocked.`;saveCampaign();leaveBattle();showResult(head,body,outcome)}
