'use strict';
/* ---------- state ---------- */
const S={state:'title',ships:[],missiles:[],slugs:[],launchQ:[],player:null,wave:0,scrap:0,kills:0,load:{rail:'spinal',msl:'hornet',pdc:'defensive'},ammo:0,railCd:0,salvoCd:0,lock:null,fa:false,flipping:false,camMode:'chase',zoom:440,camAng:0,shake:0,cine:null,lastCine:-99,ts:1,paused:false,t:0,rt:0,mx:0,mz:0,bannerT:0,best:0,outside:false,deadT:0,winT:0,clearT:0};
try{S.best=+localStorage.getItem('fleetAlphaBest')||0}catch(e){}
const keys={},mouse={l:false,x:0,y:0};

/* ---------- ships ---------- */
function factionClass(kind,fid){const b=CLS[kind],f=FACTIONS[fid];if(!f)return b;const c={...b,w:{}};for(const k in b.w||{})c.w[k]={...b.w[k]};const st=f.st;
 Object.assign(c,{name:`${f.adj} ${b.name.toLowerCase()}`,hp:Math.round(b.hp*f.hp),acc:b.acc*f.acc,max:b.max*f.max,rot:b.rot*f.rot,range:b.range*f.range,r:b.r*(HULL_R[fid]||1),fac:fid,col:f.col,ram:f.ram||0});const w=c.w;
 if(f.addAc){if(w.ac)w.ac.n+=f.acN;else w.ac={...f.addAc}}
 if(w.broad&&f.broadEvery)w.broad.every*=f.broadEvery;
 if(w.ms&&f.msN&&kind!=='arsenal'){w.ms.n+=f.msN;if(w.ms.n<1)delete w.ms}
 if(f.addRail&&f.addRail[kind])w.rail={...f.addRail[kind]};
 if(w.rail&&f.railDmg){w.rail.dmg=Math.round(w.rail.dmg*f.railDmg);w.rail.every*=f.railEvery}
 if(f.dropMs&&w.rail&&w.ms&&kind!=='arsenal')delete w.ms;
 if(f.msMul){if(w.ms){w.ms.n=Math.ceil(w.ms.n*f.msMul);w.ms.every*=f.msEvery}else w.ms={...f.addMs}}
 if(f.acDmg&&w.ac)w.ac.dmg*=f.acDmg;
 if(f.allPdc)c.pdc=1;if(f.scrapMul)c.scrap=Math.round(b.scrap*f.scrapMul);if(f.md&&kind!=='corvette'&&kind!=='arsenal')w.md={...f.md};
 c.stealth=f.stealth||0;c.thief=f.thief||0;c.breaks=f.breaks||0;
 return c}
function spawnShip(kind,x,z,ang,team,fid){const f=team?FACTIONS[fid]:null,c=f?factionClass(kind,fid):CLS[kind];
 const pd=kind==='player'&&FACTIONS[S.pfac]?shipDesign('player',S.pfac):null;
 const m=kind==='saw'?buildSaw():f&&DESIGNS[fid]&&HULL_LEN[kind]?buildModel(shipDesign(kind,fid,{livery:S.livery}).parts,f.col,f.cold?0x8a6a34:HOSTILE_ENG,PAL[fid],fid==='kronos'?S.livery:0):pd?buildModel(pd.parts,C.player,undefined,PAL[S.pfac]):buildModel(MODELS[kind],team?(c.col||C.enemy):C.player);m.g.position.set(x,0,z);scene.add(m.g);
 const s={kind,c,team,fac:f?fid:null,x,z,vx:0,vz:0,ang,av:0,hp:c.hp,maxHp:c.hp,r:c.r,m,cd:{},flash:0,dead:false,orbit:random()<.5?1:-1,ot:rnd(4,9),charge:0,burst:0,bt:0,pdcT:0,pdcI:0,hitT:0,aimx:0,aimz:0,top:pd?pd.top:5};
 if(c.w)for(const k in c.w)s.cd[k]=rnd(1.2,c.w[k].every+1);S.ships.push(s);return s}
function addTurret(s){const t=buildModel([['c',2.6,3,1.4,0,0,0,10],['b',3.4,1.6,5,0,.9,1.2],['B',.6,.6,14,-.7,1,9],['B',.6,.6,14,.7,1,9],['b',2.6,1.2,1.6,0,1,16.2],['l',.4,.3,1.2,0,1.9,1,WIN]],0x9ff4ff);t.g.position.set(0,(s.top||4.8)+.7,2);s.m.g.add(t.g);s.turret=t.g;for(const p of t.list)s.m.list.push(p)}
function buildSaw(){const g=new THREE.Group(),em=new THREE.LineBasicMaterial({color:C.saw}),list=[];
 const core=new THREE.Group(),cg=new THREE.IcosahedronGeometry(36,1);core.add(new THREE.Mesh(cg,CORE_FILL),new THREE.LineSegments(new THREE.EdgesGeometry(cg),em));g.add(core);list.push(core);
 const inner=new THREE.Group(),ig=new THREE.OctahedronGeometry(18,0);inner.add(new THREE.Mesh(ig,FILL),new THREE.LineSegments(new THREE.EdgesGeometry(ig),new THREE.LineBasicMaterial({color:0xffd6e0})));g.add(inner);list.push(inner);
 return{g,list,em,col:new THREE.Color(C.saw),core,inner,glows:[],flames:[]}}
function makeTeeth(s,n,R){if(s.teeth)for(const t of s.teeth)if(!t.dead)breakTooth(s,t);s.teeth=[];s.ringR=R;
 for(let i=0;i<n;i++){const geo=new THREE.CylinderGeometry(0,8,20,3,1);geo.rotateX(PI/2);const o=new THREE.Group();o.add(new THREE.Mesh(geo,FILL),new THREE.LineSegments(new THREE.EdgesGeometry(geo),s.m.em));s.m.g.add(o);s.teeth.push({a:i/n*TAU,hp:30,o,x:s.x,z:s.z,dead:false})}}
function breakTooth(s,t){t.dead=true;s.m.g.updateMatrixWorld(true);detach(t.o,s.x,s.z,s.vx,s.vz,90);for(let i=0;i<8;i++)emit(t.x,0,t.z,rnd(-90,90),rnd(-20,20),rnd(-90,90),rnd(.3,.6),rnd(3,6),PC.red,.92)}
function toothDmg(s,t,d){t.hp-=d;impact(t.x,t.z,PC.red,.8);if(t.hp<=0)breakTooth(s,t)}

function damage(s,d,x,z){if(s.dead)return;if(s===S.player&&S.god)return;s.hp-=d;s.flash=.1;impact(x===undefined?s.x:x,z===undefined?s.z:z,s.team?PC.fire:PC.cy,clamp(d/20,.3,1.5));
 if(s===S.player){S.shake=min(9,S.shake+d*.06);sfx.hit()}if(s.hp<=0)kill(s)}
function kill(s){if(s.dead)return;s.dead=true;const big=s.r>=17;explode(s.x,s.z,s.r,s.team?PC.fire:PC.cy);if(s.kind==='saw')for(const t of s.teeth)if(!t.dead)breakTooth(s,t);breakApart(s);sfx.boom(big);
 if(s.team>0&&s.lastT>0&&s.lastT!==s.team){if(S.lock===s)S.lock=null;toast(`${s.c.name} destroyed by a rival fleet`,1.6)}
 else if(s.team>0){if(s.r>=17)S.bigKills=(S.bigKills||0)+1;const bounty=s.c.scrap+(s.loot||0);S.scrap+=bounty;S.earned=(S.earned||0)+bounty;S.lastBounty=bounty;S.kills++;if(S.lock===s)S.lock=null;if(s.kind==='saw'){cine(s.x,s.z,3,.22,true,320);S.state='won';S.winT=3.4;for(let i=0;i<5;i++)ring(s.x+rnd(-60,60),s.z+rnd(-60,60),rnd(200,420),0xff6080,rnd(.6,1.4))}else if(s.c.big||s.kind==='destroyer'||s.kind==='arsenal')cine(s.x,s.z,1.15,.3,false,s.r*6+60)}
 else if(s.ally)allyLost(s);
 else{cine(s.x,s.z,2.3,.28,true,180);S.state='dying';S.deadT=2.6;if(S.player!==s)S.player=s}}
function retire(s){s.dead=true;scene.remove(s.m.g);const b=Math.round(s.c.scrap*.5);S.scrap+=b;S.earned=(S.earned||0)+b;if(S.lock===s)S.lock=null;toast(`${s.c.name} left the field: +${b} scrap`,2.2)}
function toast(t,d){S.toast={text:t,t:d||2}}
const seen=s=>!(s.vis<.5);
function cine(x,z,dur,slow,force,d){if(!force&&S.t-S.lastCine<6)return;S.cine={x,z,t:dur,slow,a:rnd(0,TAU),d:d||150};S.lastCine=S.t}

/* ---------- effects ---------- */
function near(x,z){const P=S.player;return P?clamp(1-hypot(x-P.x,z-P.z)/1300,0,1):1}
function impact(x,z,col,k){k=k||1;emit(x,2,z,0,0,0,.12,14*k,PC.white);for(let i=0;i<6*k;i++){const a=rnd(0,TAU),v=rnd(60,240);emit(x,1,z,sin(a)*v,rnd(-30,30),cos(a)*v,rnd(.15,.35),rnd(2,4),col,.88)}}
function explode(x,z,r,col){const k=clamp(r/14,.6,4),sk=sqrt(k);emit(x,2,z,0,0,0,.25,r*4.5,PC.white);
 for(let i=0;i<20*k;i++){const a=rnd(0,TAU),v=rnd(20,110)*sk;emit(x,rnd(-3,3),z,sin(a)*v,rnd(-20,20),cos(a)*v,rnd(.5,1.3),rnd(11,21)*sk,random()<.55?PC.fire:col,.94)}
 for(let i=0;i<26*k;i++){const a=rnd(0,TAU),v=rnd(150,420);emit(x,0,z,sin(a)*v,rnd(-40,40),cos(a)*v,rnd(.25,.6),rnd(2.5,4),PC.yel,.9)}
 ring(x,z,r*5,k>2?0xffa060:0xff8040,.55+k*.1);S.shake=min(10,S.shake+k*2.5*near(x,z))}
function popMissile(m){if(m.dead)return;m.dead=true;const k=m.size>1?1.4:.7;emit(m.x,1,m.z,0,0,0,.15,16*k,PC.white);for(let i=0;i<8*k;i++){const a=rnd(0,TAU),v=rnd(40,160);emit(m.x,1,m.z,sin(a)*v,0,cos(a)*v,rnd(.2,.45),rnd(3,5),m.col,.9)}}
function dust(x,z){for(let i=0;i<14;i++){const a=rnd(0,TAU),v=rnd(20,90);emit(x,0,z,sin(a)*v,rnd(-10,30),cos(a)*v,rnd(.5,1.1),rnd(5,10),PC.dust,.95)}}

/* ---------- physics helpers ---------- */
function grav(o,dt,k){const r2=o.x*o.x+o.z*o.z,r=sqrt(r2);if(r<1)return;const a=GM/max(r2,MR*MR)*k;o.vx-=o.x/r*a*dt;o.vz-=o.z/r*a*dt}
function segHit(x0,z0,x1,z1,cx,cz,r){const dx=x1-x0,dz=z1-z0,L=dx*dx+dz*dz;const t=L?clamp(((cx-x0)*dx+(cz-z0)*dz)/L,0,1):0;const px=x0+dx*t-cx,pz=z0+dz*t-cz;return px*px+pz*pz<r*r}
function rayC(ox,oz,dx,dz,cx,cz,r){const fx=ox-cx,fz=oz-cz,b=fx*dx+fz*dz,c=fx*fx+fz*fz-r*r;if(c<0)return 0;const disc=b*b-c;if(disc<0)return -1;const t=-b-sqrt(disc);return t>=0?t:-1}
function nearestEnemy(x,z,maxd,vis){let b=null,bd=maxd;for(const s of S.ships){if(s.dead||s.team<1||vis&&!seen(s))continue;const d=hypot(s.x-x,s.z-z)-s.r;if(d<bd){bd=d;b=s}}return b}
function collide(s){let r=hypot(s.x,s.z);const mr=MR+s.r*.8;
 if(r<mr&&r>0){const nx=s.x/r,nz=s.z/r;s.x=nx*mr;s.z=nz*mr;const vn=s.vx*nx+s.vz*nz;if(vn<0){s.vx-=nx*vn*1.5;s.vz-=nz*vn*1.5;if(-vn>35){damage(s,(-vn-35)*.4,s.x-nx*s.r,s.z-nz*s.r);dust(s.x-nx*s.r*.8,s.z-nz*s.r*.8)}}}
 for(const d of debris){const dx=s.x-d.x,dz=s.z-d.z,dd=hypot(dx,dz),m=s.r*.8+d.r;if(dd<m&&dd>0){const nx=dx/dd,nz=dz/dd;s.x=d.x+nx*m;s.z=d.z+nz*m;const ux=-sin(d.a)*d.rad*d.w,uz=cos(d.a)*d.rad*d.w;const vn=(s.vx-ux)*nx+(s.vz-uz)*nz;if(vn<0){s.vx-=nx*vn*1.3;s.vz-=nz*vn*1.3;if(-vn>40){damage(s,(-vn-40)*.3,d.x+nx*d.r,d.z+nz*d.r);dust(d.x+nx*d.r,d.z+nz*d.r)}}}}}
/* rocks ahead: debris the ship's present course would clip in the next few seconds, and which way to sidestep */
function rockAvoid(s,look){let ax=0,az=0,risk=0;const cl0=s.r+30;
 for(const d of debris){const ux=-sin(d.a)*d.rad*d.w,uz=cos(d.a)*d.rad*d.w,rx=d.x-s.x,rz=d.z-s.z,vx=s.vx-ux,vz=s.vz-uz,v2=vx*vx+vz*vz,dist=hypot(rx,rz),cl=cl0+d.r;
  if(dist>sqrt(v2)*look+cl+60)continue;
  const t=v2>1?clamp((rx*vx+rz*vz)/v2,0,look):0,mx=rx-vx*t,mz=rz-vz*t,m=hypot(mx,mz);
  if(m<cl){const w=(cl-m)/cl*(1-t/look*.6);let nx,nz;if(m>2){nx=mx/m;nz=mz/m}else{const vl=sqrt(v2)||1;nx=vz/vl;nz=-vx/vl}ax-=nx*w*2.4;az-=nz*w*2.4;risk=max(risk,w)}
  if(dist<cl+25&&dist>0){ax-=rx/dist*.9;az-=rz/dist*.9;risk=max(risk,.5)}}
 return[ax,az,risk]}
function shipShip(){const L=S.ships;for(let i=0;i<L.length;i++){const a=L[i];if(a.dead)continue;for(let j=i+1;j<L.length;j++){const b=L[j];if(b.dead)continue;const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz),m=(a.r+b.r)*.85;if(d<m&&d>0){const nx=dx/d,nz=dz/d,ma=a.r*a.r,mb=b.r*b.r,o=m-d,t=ma+mb;a.x-=nx*o*mb/t;a.z-=nz*o*mb/t;b.x+=nx*o*ma/t;b.z+=nz*o*ma/t;
 const rv=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;if(rv<0){const J=-1.4*rv/(1/ma+1/mb);a.vx-=nx*J/ma;a.vz-=nz*J/ma;b.vx+=nx*J/mb;b.vz+=nz*J/mb;if(-rv>50&&a.team!==b.team){const dm=(-rv-50)*.5;damage(a,dm*mb/t*(b.c.ram||1),a.x+nx*a.r,a.z+nz*a.r);damage(b,dm*ma/t*(a.c.ram||1),b.x-nx*b.r,b.z-nz*b.r)}}}}}}

/* ---------- weapons ---------- */
function leadPt(s,T,spd){const d=hypot(T.x-s.x,T.z-s.z),t=d/spd;return[T.x+(T.vx-s.vx*.5)*t*.85+rnd(-8,8),T.z+(T.vz-s.vz*.5)*t*.85+rnd(-8,8)]}
function slug(x,z,a,spd,s,dmg,col,len,life,big){S.slugs.push({x,z,vx:sin(a)*spd+s.vx*.5,vz:cos(a)*spd+s.vz*.5,dmg,team:s.team,life:life||2,col,len:len||8,big,src:s})}
function shoot(s,T,spd,dmg,spread,col){const p=leadPt(s,T,spd);const a=atan2(p[0]-s.x,p[1]-s.z)+rnd(-spread,spread);slug(s.x+sin(a)*(s.r+2),s.z+cos(a)*(s.r+2),a,spd,s,dmg,col,9,1.6);emit(s.x+sin(a)*(s.r+3),1,s.z+cos(a)*(s.r+3),0,0,0,.08,7,PC.fire)}
function launchMissile(s,tgt,sp,side){side=side||(random()<.5?1:-1);const lx=cos(s.ang),lz=-sin(s.ang),a=s.ang+side*rnd(.9,1.6),v=rnd(70,130);
 S.missiles.push({x:s.x+lx*side*s.r*.6,z:s.z+lz*side*s.r*.6,vx:s.vx+sin(a)*v,vz:s.vz+cos(a)*v,ang:a,tgt,life:8,boost:.35,dead:false,...sp,team:s.team,mul:s.dmgMul||1});if(s===S.player)sfx.msl()}
function pdcUpdate(s,dt,rate,range,spread,col,aggr,mounts){s.pdcT-=dt;if(s.pdcT>0)return;let best=null,bd=range;
 for(const m of S.missiles){if(m.team===s.team||m.dead)continue;const d=hypot(m.x-s.x,m.z-s.z);if(d<bd){bd=d;best=m}}
 if(!best&&aggr){bd=range*.75;for(const o of S.ships){if(o.team===s.team||o.dead||o.r>20)continue;const d=hypot(o.x-s.x,o.z-s.z)-o.r;if(d<bd){bd=d;best=o}}}
 if(!best)return;s.pdcT=rate;s.pdcI++;const mt=mounts[s.pdcI%mounts.length],lx=cos(s.ang),lz=-sin(s.ang),fx=sin(s.ang),fz=cos(s.ang);const ox=s.x+lx*mt[0]+fx*mt[1],oz=s.z+lz*mt[0]+fz*mt[1],spd=1500;
 const t=hypot(best.x-ox,best.z-oz)/spd,tx=best.x+(best.vx-s.vx*.5)*t,tz=best.z+(best.vz-s.vz*.5)*t;const a=atan2(tx-ox,tz-oz)+rnd(-spread,spread);
 S.slugs.push({x:ox,z:oz,vx:sin(a)*spd+s.vx*.5,vz:cos(a)*spd+s.vz*.5,dmg:.9,team:s.team,life:.38,col,len:14,pdc:true});if(s===S.player)sfx.pdc()}
function fireRail(ax,az,auto){if(ax===undefined){ax=S.mx;az=S.mz}const P=S.player,rg=RAIL[S.load.rail];S.railCd=rg.cd*(auto?1.25:S.view==='gunner'?.8:1);const tx=P.x+sin(P.ang)*3,tz=P.z+cos(P.ang)*3;let dx=ax-tx,dz=az-tz;const dl=hypot(dx,dz)||1;dx/=dl;dz/=dl;const ox=tx+dx*17,oz=tz+dz*17,RANGE=2400;
 const hits=[];
 for(const s of S.ships){if(s.team===0||s.dead)continue;if(s.teeth)for(const t of s.teeth){if(t.dead)continue;const h=rayC(ox,oz,dx,dz,t.x,t.z,11);if(h>=0)hits.push({t:h,tooth:t,s})}const h=rayC(ox,oz,dx,dz,s.x,s.z,s.r);if(h>=0)hits.push({t:h,s})}
 for(const d of debris){const h=rayC(ox,oz,dx,dz,d.x,d.z,d.r);if(h>=0)hits.push({t:h,block:1})}
 {const h=rayC(ox,oz,dx,dz,0,0,MR);if(h>=0)hits.push({t:h,block:1})}
 for(const m of S.missiles){if(m.team===0||m.dead)continue;const h=rayC(ox,oz,dx,dz,m.x,m.z,8);if(h>=0)hits.push({t:h,m})}
 hits.sort((a,b)=>a.t-b.t);let end=RANGE,pierce=rg.pierce;
 for(const h of hits){if(h.t>RANGE)break;const hx=ox+dx*h.t,hz=oz+dz*h.t;if(h.m){popMissile(h.m);continue}if(h.tooth){if(h.tooth.dead)continue;toothDmg(h.s,h.tooth,rg.dmg);end=h.t;break}if(h.block){end=h.t;impact(hx,hz,PC.cy,1.4);dust(hx,hz);break}if(h.s.dead)continue;h.s.lastT=0,damage(h.s,rg.dmg,hx,hz);impact(hx,hz,PC.white,1.6);if(--pierce<=0){end=h.t;break}}
 const ex=ox+dx*end,ez=oz+dz*end;beam(ox,oz,ex,ez,0x5fc8ff,rg.w,.38);beam(ox,oz,ex,ez,0xffffff,rg.w*.42,.22);
 for(let i=0;i<10;i++)emit(ox,2,oz,dx*rnd(40,200)+rnd(-30,30)+P.vx,rnd(-10,10),dz*rnd(40,200)+rnd(-30,30)+P.vz,rnd(.15,.35),rnd(3,7),PC.cy,.9);emit(ox,2,oz,P.vx,0,P.vz,.15,30,PC.white);
 P.vx-=dx*rg.recoil;P.vz-=dz*rg.recoil;S.shake=min(9,S.shake+rg.shake);sfx.rail()}
function fireSalvo(){if(S.state==='play'&&S.player&&S.player.ally){commandedSalvo();return}if(S.state!=='play'||S.salvoCd>0||S.ammo<=0)return;const P=S.player;let t=S.lock&&!S.lock.dead?S.lock:(nearestEnemy(S.mx,S.mz,300,1)||nearestEnemy(P.x,P.z,1800,1));if(!t)return;S.lock=t;
 const m=MSL[S.load.msl],n=min(m.salvo,S.ammo);S.ammo-=n;S.salvoCd=.8;for(let i=0;i<n;i++)S.launchQ.push({t:i*.07,s:P,tgt:t,side:i%2?1:-1,spec:{dmg:m.dmg,spd:m.spd,acc:m.acc,turn:m.turn,hp:m.hp,col:m.col,size:m.size}})}
function tryLock(){if(S.state!=='play')return;const t=nearestEnemy(S.mx,S.mz,320,1);if(t){S.lock=t;sfx.lock()}}

/* ---------- player ---------- */
function rcs(s,zOff,dir){const fx=sin(s.ang),fz=cos(s.ang),lx=cos(s.ang),lz=-sin(s.ang),px=s.x+fx*zOff+lx*dir*6,pz=s.z+fz*zOff+lz*dir*6;
 for(let i=0;i<3;i++){const v=rnd(130,240);emit(px,2,pz,s.vx+lx*dir*v+fx*rnd(-20,20),rnd(-8,8),s.vz+lz*dir*v+fz*rnd(-20,20),rnd(.12,.26),rnd(4,7),PC.white,.86)}emit(px,2,pz,s.vx,0,s.vz,.06,9,PC.white)}
function startFlip(){const P=S.player;if(!P||P.dead||S.fb||S.view&&S.view!=='captain'||S.state!=='play'&&S.state!=='clear')return;S.fb={ph:'cut',t:0};tone(110,45,.25,'sine',.3)}
/* orbit assist: when you let go of the engines it eases the ship into a circular orbit inside the safe band, and it
   always pushes you clear of a course that would hit the moon or leave the arena. It never brakes you to a stop */
const ORBIT_IN=()=>MR+220,ORBIT_OUT=()=>min(ARENA-260,MR+900);
function orbitAssist(s,dt,thr,str,turn){const r=hypot(s.x,s.z)||1,nx=s.x/r,nz=s.z/r,vr=s.vx*nx+s.vz*nz;let ax=0,az=0;S.assistMsg='';
 {const t=vr<0?(r-MR-s.r)/-vr:99,tang=abs(s.vx*-nz+s.vz*nx),perig=r*tang/max(1,hypot(s.vx,s.vz));if(vr<0&&t<4&&perig<MR+s.r+60){ax+=nx*140;az+=nz*140;S.assistMsg='Collision course: pulling up'}}
 if(!thr&&!str){const L=s.x*s.vz-s.z*s.vx,dir=L>=0?1:-1,rt=clamp(r,ORBIT_IN(),ORBIT_OUT()),vc=sqrt(GM/rt),tx=-nz*dir,tz=nx*dir,
   wantR=clamp((rt-r)*.25,-60,60),vx=tx*vc+nx*wantR,vz=tz*vc+nz*wantR,dx=vx-s.vx,dz=vz-s.vz,dl=hypot(dx,dz),k=min(70,dl*1.2);
  if(dl>2){ax+=dx/dl*k;az+=dz/dl*k}if(!S.assistMsg)S.assistMsg=dl<12?'Holding orbit':'Settling into orbit'}
 s.vx+=ax*dt;s.vz+=az*dt}
function updatePlayer(s,dt){const c=s.c,k=keys;let turn=(k.KeyA?1:0)-(k.KeyD?1:0),thr=(k.KeyW?1:0)-(k.KeyS?1:0),str=(k.KeyQ?1:0)-(k.KeyE?1:0),burnK=1;const fb=S.fb;
 if(T.on&&T.L){turn=clamp(turn-T.lx*1.3,-1,1);const y=-T.ly;if(y>.3)thr=min(1,(y-.15)/.55);else if(y<-.5)thr=-1}
 const auto=S.view&&S.view!=='captain'||s!==S.player;if(auto){const ap=autopilot(s,dt);turn=ap.turn;thr=ap.thr;str=0}
 if(fb){turn=0;thr=0;str=0;fb.t+=dt;
  if(fb.ph==='cut'){S.engT=0;s.av*=.85;s.ang+=s.av*dt;if(fb.t>=.24){const sp=hypot(s.vx,s.vz),ta=sp>20?atan2(-s.vx,-s.vz):s.ang+PI,d=angDiff(s.ang,ta);Object.assign(fb,{ph:'flip',t:0,a0:s.ang,d,dur:clamp(abs(d)/PI*.9,.3,.9),vx:s.vx,vz:s.vz})}}
  else if(fb.ph==='flip'){S.engT=0;const u=clamp(fb.t/fb.dur,0,1),e=u*u*(3-2*u),na=fb.a0+fb.d*e;s.av=(na-s.ang)/dt;s.ang=na;
   const sg=Math.sign(fb.d)*(u<.5?1:-1);if(abs(fb.d)>.2&&random()<.8){rcs(s,19,-sg);rcs(s,-21,sg)}
   S.rcsT=(S.rcsT||0)-dt;if(S.rcsT<=0){S.rcsT=.09;noise(.08,3600,.07,2)}
   if(u>=1){fb.ph='burn';fb.t=0;s.av=0;noise(.9,140,.5,.6,'lowpass')}}
  else{S.engT=2;thr=1;burnK=2.3;const vd=hypot(fb.vx,fb.vz)||1,along=(s.vx*fb.vx+s.vz*fb.vz)/vd;
   if(along>15){const ta=atan2(-s.vx,-s.vz);s.av=clamp(angDiff(s.ang,ta)*3,-1,1);s.ang+=s.av*dt}else s.av*=.8;
   S.shake=min(3,S.shake+.12);S.rumT=(S.rumT||0)-dt;if(S.rumT<=0){S.rumT=.22;noise(.35,110,.28,.5,'lowpass')}
   if((!k.Space&&along<=4&&fb.t>.35)||fb.t>8)S.fb=null}}
 else{S.engT=thr>0?max(.45,thr):.12;const tav=turn*c.rot;s.av+=clamp(tav-s.av,-9*dt,9*dt);s.ang+=s.av*dt}
 S.flipping=!!S.fb;
 const fx=sin(s.ang),fz=cos(s.ang),lx=cos(s.ang),lz=-sin(s.ang),a=thr>0?c.thrust*burnK:c.rev;
 s.vx+=(fx*thr*a+lx*str*c.strafe)*dt;s.vz+=(fz*thr*a+lz*str*c.strafe)*dt;
 if(auto){const lat=s.vx*lx+s.vz*lz;if(!str){const d=clamp(lat,-60*dt,60*dt);s.vx-=lx*d;s.vz-=lz*d}const ns=hypot(s.vx,s.vz);if(ns>430){const f=max(430/ns,1-dt*1.2);s.vx*=f;s.vz*=f}}
 else{if(S.fa)orbitAssist(s,dt,thr,str,turn);const ns=hypot(s.vx,s.vz);if(ns>720){s.vx*=720/ns;s.vz*=720/ns}}
 grav(s,dt,1);
 const r=hypot(s.x,s.z);S.outside=r>ARENA;if(S.outside){const f=(r-ARENA)*.8;s.vx-=s.x/r*f*dt;s.vz-=s.z/r*f*dt}
 if(thr>0){const hard=burnK>1,n=hard?4:1;for(const sd of[-3.7,3.7])for(let i=0;i<n;i++){const ex=s.x-fx*32+lx*sd,ez=s.z-fz*32+lz*sd,v=rnd(110,190)*(hard?1.8:1);emit(ex,0,ez,s.vx-fx*v+rnd(-12,12)*(hard?2:1),rnd(-5,5),s.vz-fz*v+rnd(-12,12)*(hard?2:1),rnd(.18,.34)*(hard?1.4:1),rnd(5,8)*(hard?1.7:1),hard&&random()<.5?PC.white:PC.cy,.9)}}
 if(str&&random()<.7)rcs(s,0,-str);
 if(thr<0&&random()<.6){rcs(s,18,1);rcs(s,18,-1)}
 const aa=atan2(S.mx-s.x,S.mz-s.z);if(s.turret)s.turret.rotation.y=angDiff(s.ang,aa);
 S.railCd-=dt;S.salvoCd-=dt;s.hitT-=dt;const man=(mouse.l||T.fire)&&s===S.player,mpdc=S.view==='gunner'&&S.gun==='pdc';
 if(mpdc){if(man&&S.state==='play')manualPdc(s,dt)}else if(S.view!=='admiral'&&man&&S.railCd<=0&&S.state==='play')fireRail();
 if(auto&&S.state==='play')autoWeapons(s,dt);
 const ag=S.load.pdc==='aggressive';if(!mpdc)pdcUpdate(s,dt,ag?.055:.045,ag?380:430,ag?.045:.035,PC.yel,ag,[[-6.2,6],[6.2,6],[0,-12]])}

/* ---------- enemy AI ---------- */
function aiUpdate(s,dt){const P=aiTarget(s,dt),c=s.c;if((!P||P.dead)&&s.team>0){s.vx*=.995;s.vz*=.995;return}
 const dx=P?P.x-s.x:0,dz=P?P.z-s.z:0,d=hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
 s.ot-=dt;if(s.ot<=0){s.ot=rnd(5,10);if(random()<.4)s.orbit*=-1}
 const rad=clamp((d-c.range)/(c.range*.6),-1,1),tx=-uz*s.orbit,tz=ux*s.orbit,tk=1-abs(rad)*.5;
 let dvx=ux*rad*1.2+tx*tk,dvz=uz*rad*1.2+tz*tk,wk=1;
 if(s.team===0){const st=allySteer(s)||(P?null:[0,0,0]);if(st){dvx=st[0];dvz=st[1];wk=st[2]}}
 if(s.kind==='saw'&&s.dash>0){dvx=ux;dvz=uz}
 if(c.breaks&&!s.flee&&s.hp<s.maxHp*.35&&s.kind!=='cruiser'){s.flee=random()<.5?1:-1;if(s.flee===1)toast(`${c.name} is breaking contract`,2.2)}
 if(s.flee===1){const ox=s.x/(hypot(s.x,s.z)||1),oz=s.z/(hypot(s.x,s.z)||1);dvx=-ux*.8+ox*1.2;dvz=-uz*.8+oz*1.2}
 const md=hypot(s.x,s.z);if(md<MR+170&&s.kind!=='saw'){const k=(MR+170-md)/120;dvx+=s.x/md*k*2;dvz+=s.z/md*k*2}
 if(md>ARENA-150&&s.flee!==1){dvx-=s.x/md*.8;dvz-=s.z/md*.8}
 if(s.kind!=='saw'){const[rx,rz,rk]=rockAvoid(s,3);dvx+=rx;dvz+=rz;if(rk>.25)wk*=1-min(.6,rk*.6)}
 for(const o of S.ships){if(o===s||o.dead||o.team!==s.team)continue;const ox=s.x-o.x,oz=s.z-o.z,od=hypot(ox,oz),m=s.r+o.r+40;if(od<m&&od>0){dvx+=ox/od*(m-od)/m*1.5;dvz+=oz/od*(m-od)/m*1.5}}
 const dl=hypot(dvx,dvz)||1,want=c.max*wk*(s.kind==='saw'&&s.dash>0?4.5:s.flee===1?1.3:1);
 let ax=dvx/dl*want-s.vx,az=dvz/dl*want-s.vz;const al=hypot(ax,az),am=c.acc*(s.dash>0?3:1);if(al>am){ax=ax/al*am;az=az/al*am}
 s.vx+=ax*dt;s.vz+=az*dt;
 if(s.kind!=='saw'){let face=atan2(s.vx,s.vz);if(s.kind==='cruiser'&&P)face=atan2(tx,tz);if(P&&(s.charge>0||hypot(s.vx,s.vz)<25))face=atan2(dx,dz);s.ang+=clamp(angDiff(s.ang,face),-c.rot*dt,c.rot*dt);
  if(random()<.35){const fx=sin(s.ang),fz=cos(s.ang);emit(s.x-fx*s.r*1.1,0,s.z-fz*s.r*1.1,s.vx-fx*60,0,s.vz-fz*60,rnd(.15,.3),s.r*.35+2,PC.ember,.9)}}
 if(P&&!(s.order&&s.order.type==='withdraw'))weapons(s,dt,d,dx,dz);else for(const k in s.cd)s.cd[k]-=dt}
function weapons(s,dt,d,dx,dz){const c=s.c,P=s.tgt,w=c.w||{},fr=s.team===0,GC=fr?PC.cy:PC.fire,MC=fr?[.5,.9,1]:PC.ember,RC=fr?[.6,.9,1]:PC.red;for(const k in s.cd)s.cd[k]-=dt;if(s.flee===1)return;
 if(w.md&&s.cd.md<=0&&d<820){s.cd.md=w.md.every;s.revealT=1.2;const p=leadPt(s,P,950),a=atan2(p[0]-s.x,p[1]-s.z)+rnd(-.03,.03);slug(s.x+sin(a)*(s.r+4),s.z+cos(a)*(s.r+4),a,950,s,w.md.dmg,PC.yel,24,1.6,true);emit(s.x+sin(a)*(s.r+6),1,s.z+cos(a)*(s.r+6),0,0,0,.15,26,PC.yel);s.vx-=sin(a)*12;s.vz-=cos(a)*12;if(near(s.x,s.z)>.2)tone(120,50,.3,'square',.08*near(s.x,s.z))}
 if(w.ac){if(s.burst>0){s.bt-=dt;if(s.bt<=0){s.bt=.09;s.burst--;shoot(s,P,650,w.ac.dmg,.05,GC)}}else if(s.cd.ac<=0&&d<700){s.cd.ac=w.ac.every;s.burst=w.ac.n;s.revealT=1.2}}
 if(w.ms&&s.cd.ms<=0&&d<1300){s.cd.ms=w.ms.every;s.revealT=1.5;for(let i=0;i<w.ms.n;i++)S.launchQ.push({t:i*(c.swarm?.08:.15),s,tgt:P,side:i%2?1:-1,spec:{dmg:w.ms.dmg,spd:c.swarm?360:400,acc:620,turn:c.swarm?3.2:2.6,hp:1,col:MC,size:1}})}
 if(w.rail){if(s.charge>0){s.charge-=dt;const p=leadPt(s,P,1800);s.aimx=lerp(s.aimx,p[0],.2);s.aimz=lerp(s.aimz,p[1],.2);if(s.charge<=0){const a=atan2(s.aimx-s.x,s.aimz-s.z);slug(s.x+sin(a)*(s.r+6),s.z+cos(a)*(s.r+6),a,1800,s,w.rail.dmg,RC,46,1.4,true);emit(s.x+sin(a)*(s.r+8),1,s.z+cos(a)*(s.r+8),0,0,0,.18,40,PC.white);s.vx-=sin(a)*18;s.vz-=cos(a)*18;if(near(s.x,s.z)>.2)tone(160,40,.4,'sawtooth',.12*near(s.x,s.z))}}
  else if(s.cd.rail<=0&&d<1100){s.revealT=2;s.charge=1;s.cd.rail=w.rail.every;s.aimx=P.x;s.aimz=P.z}}
 if(w.broad&&s.cd.broad<=0&&d<760){const fx=sin(s.ang),fz=cos(s.ang),cr=(fz*dx-fx*dz)/d;if(abs(cr)>.75){s.cd.broad=w.broad.every;const side=cr>0?1:-1,lx=cos(s.ang)*side,lz=-sin(s.ang)*side;
  for(let i=0;i<w.broad.n;i++){const off=(i/(w.broad.n-1)-.5)*30,ox=s.x+fx*off+lx*10,oz=s.z+fz*off+lz*10;const p=leadPt(s,P,900);const a=atan2(p[0]-ox,p[1]-oz)+rnd(-.035,.035);S.slugs.push({x:ox,z:oz,vx:sin(a)*900+s.vx*.5,vz:cos(a)*900+s.vz*.5,dmg:w.broad.dmg,team:s.team,life:1.6,col:GC,len:16,big:true,src:s});emit(ox,1,oz,lx*60,0,lz*60,.2,16,PC.yel,.85)}
  if(near(s.x,s.z)>.2)noise(.5,400,.4*near(s.x,s.z),.8,'lowpass')}}}

/* ---------- BUZZSAW ---------- */
function updSaw(s,dt){const P=S.player;s.spin+=dt*(1.5+s.phase*.6);s.m.core.rotation.y+=dt*.5;s.m.core.rotation.x+=dt*.3;s.m.inner.rotation.y-=dt*2;s.m.inner.rotation.z+=dt*1.3;
 for(const t of s.teeth){if(t.dead)continue;const a=t.a+s.spin;t.x=s.x+sin(a)*s.ringR;t.z=s.z+cos(a)*s.ringR;t.o.position.set(sin(a)*s.ringR,0,cos(a)*s.ringR);t.o.rotation.y=a;
  if(P&&!P.dead&&P.hitT<=0){const dx=P.x-t.x,dz=P.z-t.z,d=hypot(dx,dz)||1;if(d<P.r+10){damage(P,22,t.x,t.z);P.hitT=.25;P.vx+=dx/d*140;P.vz+=dz/d*140}}}
 const f=s.hp/s.maxHp,ph=f<.34?3:f<.67?2:1;
 if(ph!==s.phase){s.phase=ph;makeTeeth(s,ph===2?18:24,ph===2?120:145);cine(s.x,s.z,1.6,.3,true,330);ring(s.x,s.z,300,C.saw,.9);banner(ph===2?'The Saw is growing':'BUZZSAW enraged',2.2)}
 if(s.cd.saw<=0){s.cd.saw=5.5-s.phase*.8;const n=10+s.phase*4,off=random()*TAU;for(let i=0;i<n;i++){const a=off+i/n*TAU;S.missiles.push({kind:'saw',x:s.x+sin(a)*(s.ringR+12),z:s.z+cos(a)*(s.ringR+12),vx:sin(a)*230+s.vx,vz:cos(a)*230+s.vz,ang:0,team:1,hp:2,dmg:12,life:7,col:PC.red,boost:0,size:1,dead:false})}}
 if(s.cd.drone<=0){s.cd.drone=16;const alive=S.ships.filter(o=>o.kind==='drone'&&!o.dead).length;for(let i=0;i<min(2,3-alive);i++){const a=rnd(0,TAU),o=spawnShip('drone',s.x+sin(a)*(s.ringR+30),s.z+cos(a)*(s.ringR+30),a,1);o.vx=sin(a)*150;o.vz=cos(a)*150}}
 if(s.phase>=2&&s.cd.sms<=0){s.cd.sms=7;for(let i=0;i<6;i++)S.launchQ.push({t:i*.1,s,tgt:P,side:i%2?1:-1,spec:{dmg:11,spd:380,acc:620,turn:2.8,hp:1,col:PC.red,size:1}})}
 if(s.phase===3&&s.cd.dash<=0){s.cd.dash=9;s.dash=1.3;ring(s.x,s.z,180,C.saw,.5)}
 if(s.dash>0)s.dash-=dt;
 if(random()<.5){const a=rnd(0,TAU);emit(s.x+sin(a)*30,rnd(-10,10),s.z+cos(a)*30,sin(a)*30,0,cos(a)*30,rnd(.3,.6),rnd(6,12),PC.red,.95)}}
function toothSeg(s,x0,z0,x1,z1,dmg){for(const t of s.teeth){if(t.dead)continue;if(segHit(x0,z0,x1,z1,t.x,t.z,11)){toothDmg(s,t,dmg);return true}}return false}

/* ---------- projectiles ---------- */
function processLaunchQ(dt){for(let i=S.launchQ.length-1;i>=0;i--){const q=S.launchQ[i];q.t-=dt;if(q.t>0)continue;S.launchQ.splice(i,1);if(q.s.dead)continue;launchMissile(q.s,q.tgt,q.spec,q.side)}}
function updMissiles(dt){for(const m of S.missiles){if(m.dead)continue;m.life-=dt;m.boost-=dt;
 if(m.kind!=='saw'){let T=m.tgt;if(T&&T.dead)T=m.tgt=m.team===0?nearestEnemy(m.x,m.z,900):null;
  if(T&&m.boost<=0){const d=hypot(T.x-m.x,T.z-m.z),sp=max(150,hypot(m.vx,m.vz)),t=min(d/sp,2),ta=atan2(T.x+T.vx*t*.9-m.x,T.z+T.vz*t*.9-m.z);m.ang+=clamp(angDiff(m.ang,ta),-m.turn*dt,m.turn*dt)}
  const hx=sin(m.ang),hz=cos(m.ang),th=m.boost>0?m.acc*.25:m.acc;m.vx+=hx*th*dt;m.vz+=hz*th*dt;let sp=hypot(m.vx,m.vz);if(sp>m.spd){m.vx*=m.spd/sp;m.vz*=m.spd/sp;sp=m.spd}
  const k=min(1,(m.boost>0?.5:2.5)*dt);m.vx=lerp(m.vx,hx*sp,k);m.vz=lerp(m.vz,hz*sp,k);grav(m,dt,.35);
  if(random()<.8)emit(m.x-hx*4,1,m.z-hz*4,-hx*40+rnd(-8,8),rnd(-4,4),-hz*40+rnd(-8,8),rnd(.3,.6)*(m.size>1?1.5:1),m.size>1?9:6,m.col,.93)}
 else m.ang+=dt*9;
 m.x+=m.vx*dt;m.z+=m.vz*dt;
 if(m.life<=0||m.x*m.x+m.z*m.z<MR*MR){popMissile(m);continue}
 let done=false;for(const d of debris)if((m.x-d.x)**2+(m.z-d.z)**2<(d.r+2)**2){popMissile(m);done=true;break}if(done)continue;
 for(const s of S.ships){if(s.dead||s.team===m.team)continue;if(s.teeth&&m.kind==='saw'&&toothSeg(s,m.x,m.z,m.x,m.z,m.dmg)){popMissile(m);break}if((m.x-s.x)**2+(m.z-s.z)**2<(s.r+4)**2){s.lastT=m.team,damage(s,m.dmg*(m.mul||1),m.x,m.z);popMissile(m);if(m.size>1)explode(m.x,m.z,10,m.col);break}}}
 S.missiles=S.missiles.filter(m=>!m.dead)}
function updSlugs(dt){for(let i=S.slugs.length-1;i>=0;i--){const b=S.slugs[i],x0=b.x,z0=b.z;b.x+=b.vx*dt;b.z+=b.vz*dt;b.life-=dt;let hit=false;
 if(b.pdc)for(const m of S.missiles){if(m.team===b.team||m.dead)continue;if(segHit(x0,z0,b.x,b.z,m.x,m.z,m.size>1?9:6)){if(--m.hp<=0)popMissile(m);hit=true;break}}
 if(!hit)for(const s of S.ships){if(s.team===b.team||s.dead)continue;if(s.teeth&&toothSeg(s,x0,z0,b.x,b.z,b.dmg)){hit=true;break}if(segHit(x0,z0,b.x,b.z,s.x,s.z,s.r)){s.lastT=b.team,damage(s,b.dmg*(b.src&&b.src.dmgMul||1),b.x,b.z);if(s===S.player&&b.src&&b.src.c.thief){const n=min(S.scrap,b.big?3:1);if(n>0){S.scrap-=n;b.src.loot=(b.src.loot||0)+n;toast(`Raiders stripped ${n} scrap`,1.6)}}hit=true;break}}
 if(!hit)for(const d of debris)if(segHit(x0,z0,b.x,b.z,d.x,d.z,d.r)){hit=true;if(!b.pdc)impact(b.x,b.z,b.col,.5);break}
 if(!hit&&b.x*b.x+b.z*b.z<MR*MR){hit=true;impact(b.x,b.z,b.col,.5)}
 if(hit&&b.pdc)emit(b.x,1,b.z,0,0,0,.08,6,PC.yel);
 if(hit||b.life<=0)S.slugs.splice(i,1)}}

/* ---------- waves and flow ---------- */
function banner(t,d,sub,col){const e=$('banner');e.textContent=t;if(sub){const b=document.createElement('div');b.className='lbl';b.style.cssText=`font-size:clamp(15px,2.2vw,21px);margin-top:6px;color:${col}`;b.textContent=sub;e.appendChild(b)}e.style.opacity=1;S.bannerT=d||2.4}
const wfac=w=>w.f===S.pfac?w.alt:w.f;
function intel(w){return Object.entries(w.g).map(([k,n])=>n>1?`${n} ${CLS[k].name.toLowerCase()}s`:`1 ${CLS[k].name}`).join(', ')}
function startWave(i){S.wave=i;const w=WAVES[i],P=S.player,ef=wfac(w);S.wfac=ef;S.waveT0=S.t;
 const others=FAC_IDS.filter(f=>f!==ef&&f!=='kronos'&&f!==S.pfac);S.client=others[Math.floor(random()*others.length)]||'terran';S.livery=FACTIONS[FAC_IDS.filter(f=>f!=='kronos')[Math.floor(random()*5)]].col;
 S.waveTotal=Object.values(w.g).reduce((a,b)=>a+b,0);const amb=FACTIONS[ef]&&FACTIONS[ef].stealth;S.ammo=MSL[S.load.msl].mag;S.lock=null;S.railCd=0;S.salvoCd=0;
 const base=atan2(P.x,P.z)+PI;let n=0;
 const ents=w.list||[].concat(...Object.entries(w.g).map(([k,c])=>Array.from({length:c},()=>({kind:k}))));
 for(const e of ents){const k=e.kind;let a=amb?atan2(P.x,P.z)+(n++)*TAU/S.waveTotal+rnd(-.4,.4):base+rnd(-.55,.55)+(n++%2?.15:-.15),rr=amb?rnd(900,1000):k==='arsenal'?1450:k==='saw'?1150:1300,x=amb?P.x+sin(a)*rr:sin(a)*rr,z=amb?P.z+cos(a)*rr:cos(a)*rr;{const r=hypot(x,z),r2=clamp(r,MR+120,ARENA-120);if(r>0&&r2!==r){x*=r2/r;z*=r2/r}}const s=spawnShip(k,x,z,atan2(-x,-z),1,ef);s.vx=-sin(a)*60;s.vz=-cos(a)*60;warShip(s,e);
  if(k==='saw'){s.phase=1;s.spin=0;s.dash=0;s.cd={saw:3,drone:6,sms:6,dash:9};makeTeeth(s,14,95)}}
 /* rival fleets striking the same world arrive from their own bearings */
 (w.extra||[]).forEach((x,gi)=>{const ents=x.list||[].concat(...Object.entries(x.g).map(([k,c])=>Array.from({length:c},()=>({kind:k})))),bx=base+(gi%2?-1:1)*(TAU/3);let k2=0;S.waveTotal+=ents.length;
  for(const e of ents){const k=e.kind,a=bx+rnd(-.4,.4)+(k2++%2?.12:-.12),rr=k==='arsenal'?1450:1300,sx=sin(a)*rr,sz=cos(a)*rr,s=spawnShip(k,sx,sz,atan2(-sx,-sz),x.team,x.f);s.vx=-sin(a)*60;s.vz=-cos(a)*60;warShip(s,e)}});
 S.state='play';const fw=FACTIONS[ef],xs=(w.extra||[]).map(x=>FACTIONS[x.f]).filter(Boolean);banner(w.boss?'BUZZSAW detected':S.mode==='campaign'?w.name:`Wave ${i+1}: ${w.name}`,2.6,fw?fw.name+(xs.length?' \u00b7 '+xs.map(f=>f.name).join(' \u00b7 '):''):'',fw?fw.css:'');if(xs.length)setTimeout(()=>toast(`${xs.length+2}-way battle: ${[fw,...xs].map(f=>f.adj).join(' and ')} fleets will fire on each other too`,3.2),900);if(w.boss)cine(sin(base)*1150,cos(base)*1150,1.8,.5,true,360)}
/* a ship that comes from a campaign fleet keeps its damage, upgrades and identity */
function warShip(s,e){if(!e||e.kind===undefined)return;if(e.up||e.arm)applyUp(s,e.up,e.arm);if(e.hpf!==undefined)s.hp=s.maxHp*e.hpf;if(S.sabot)s.hp*=.7;e.spawned=s}
function waveLogic(dt){
 if(S.state==='play'&&!WAVES[S.wave].boss&&!S.launchQ.some(q=>q.s.team>0)&&!S.ships.some(s=>s.team>0&&!s.dead)){S.state='clear';S.clearT=2.4;banner('Wave cleared',2.2)}
 else if(S.state==='clear'){S.clearT-=dt;if(S.clearT<=0){if(S.mode==='campaign'&&S.wave>=WAVES.length-1)battleOver('won');else openDock()}}
 else if(S.state==='dying'){S.deadT-=dt;if(S.deadT<=0)endGame(false)}
 else if(S.state==='won'){S.winT-=dt;if(S.winT<=0)endGame(true)}}
function show(id){document.querySelectorAll('.scr').forEach(e=>e.classList.toggle('on',e.id===id))}
function openDock(){if(S.flag&&!S.flag.dead){S.player=S.flag;if(S.view==='admiral')S.view='captain'}S.state='dock';S.fb=null;S.engT=0;S.missiles=[];S.slugs=[];S.launchQ=[];$('d-title').textContent=`Wave ${S.wave+1} cleared`;const nw=WAVES[S.wave+1],nf=FACTIONS[wfac(nw)];$('d-intel').textContent=intel(nw);$('d-facname').textContent=nf?nf.name+'.':'BUZZSAW.';$('d-facname').style.color=nf?nf.css:'#ff2850';$('d-factip').textContent=nf?nf.tip:'The rogue AI. Break the saw teeth to reach the core, and keep moving.';
 $('r-'+S.load.rail).checked=true;$('m-'+S.load.msl).checked=true;$('p-'+S.load.pdc).checked=true;refreshDock();show('s-dock');$('btn-launch').focus()}
function fullCost(){const P=S.player;return Math.ceil((P.maxHp-P.hp)/120*35)}
function refreshDock(){const P=S.player,miss=P.maxHp-P.hp,fc=fullCost();$('d-hull').textContent=`${Math.ceil(P.hp)} / ${P.maxHp}`;$('d-scrap').textContent=S.scrap;$('btn-patch').disabled=miss<1||S.scrap<35;$('btn-full').textContent=miss<1?'Hull at full strength':`Full repair: ${fc} scrap`;$('btn-full').disabled=miss<1||S.scrap<fc}
function endGame(won){const P=S.player;if(S.mode==='campaign'){battleOver(won?'won':'lost');return}S.state=won?'win':'over';const reached=won?10:S.wave+1;if(reached>S.best){S.best=reached;try{localStorage.setItem('fleetAlphaBest',reached)}catch(e){}}
 const html=`<div><div class="lbl">Reached</div><div class="big">Wave ${reached}</div></div><div><div class="lbl">Kills</div><div class="big">${S.kills}</div></div><div><div class="lbl">Scrap earned</div><div class="big">${S.scrap}</div></div>`;
 $(won?'w-stats':'o-stats').innerHTML=html;show(won?'s-win':'s-over')}
function clearWorld(){for(const s of S.ships)if(!s.dead)scene.remove(s.m.g);S.ships=[];S.missiles=[];S.slugs=[];S.launchQ=[];for(const c of chunks){scene.remove(c.o)}chunks.length=0}
function newGame(){audioInit();clearWorld();try{const n=+localStorage.getItem('fleetAssistTips')||0;S.assistTip=n<3;localStorage.setItem('fleetAssistTips',n+1)}catch(e){S.assistTip=true}Object.assign(S,{gone:[],sel:[],azoom:1500,pan:false,view:'captain',gun:'rail',prompt:null,promptCd:8,autoMsl:4,bigKills:0,scrap:0,kills:0,earned:0,lastBounty:0,toast:null,lock:null,cine:null,ts:1,paused:false,deadT:0,winT:0,shake:0,camAng:0,fb:null,eng:0,engT:0});
 const P=spawnShip('player',0,-700,0,0);addTurret(P);P.vz=40;S.player=P;S.flag=P;document.body.classList.add('ingame');show(null);startWave(0)}
function togglePause(){if(S.state!=='play'&&S.state!=='clear')return;S.paused=!S.paused;resetSticks();$('btn-quit').textContent=S.mode==='campaign'?'Retreat to the war map':'Restart from wave 1';keys.Space=false;pauseLabels();show(S.paused?'s-pause':null);if(S.paused){mouse.l=false;$('btn-resume').focus()}}

/* ---------- input ---------- */
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Tab'||e.code.startsWith('Arrow'))e.preventDefault();if(e.target&&e.target.tagName==='INPUT'&&e.code==='Space')return;const was=keys[e.code];keys[e.code]=true;if(was)return;
 const k=e.code,live=S.state==='play'||S.state==='clear';
 if(live&&!S.paused){if(k==='Space')startFlip();if(k==='KeyF')fireSalvo();if(k==='KeyV')S.fa=!S.fa;if(k==='KeyC')S.camMode=S.camMode==='chase'?'tac':'chase';if(k==='KeyR')tryLock();if(k==='KeyG'&&!(S.player&&S.player.ally))toggleGunner();if(k==='Tab')toggleAdmiral();if(k==='KeyH')backToFlag();if(k==='KeyT')swapTurret()}
 if(k==='KeyP'||k==='Escape')togglePause();if(k==='KeyB'&&bloom)bloom.enabled=!bloom.enabled;if(k==='KeyM')muted=!muted});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouse.l=false});
cv.addEventListener('mousedown',e=>{if(T.on)return;audioInit();if(S.view==='admiral'&&(S.state==='play'||S.state==='clear')&&!S.paused){if(e.button===0)admiralSelect(e.clientX,e.clientY,e.shiftKey);if(e.button===2)admiralOrder(e.clientX,e.clientY);return}if(e.button===0)mouse.l=true;if(e.button===2)tryLock()});
addEventListener('mouseup',e=>{if(e.button===0)mouse.l=false});
addEventListener('mousemove',e=>{if(T.on)return;mouse.x=e.clientX;mouse.y=e.clientY});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(S.view==='admiral'){S.azoom=clamp(S.azoom*(1+Math.sign(e.deltaY)*.1),600,2800);return}S.zoom=clamp(S.zoom*(1+Math.sign(e.deltaY)*.1),260,1150)},{passive:true});
$('btn-retry').onclick=()=>startSkirmish();$('btn-again').onclick=()=>startSkirmish();
$('btn-resume').onclick=togglePause;$('btn-quit').onclick=()=>{S.paused=false;if(S.mode==='campaign')battleOver('retreat');else newGame()};
$('btn-launch').onclick=()=>{if(S.refit){closeRefit();return}show(null);startWave(S.wave+1)};
$('btn-patch').onclick=()=>{const P=S.player;if(S.scrap<35)return;S.scrap-=35;P.hp=min(P.maxHp,P.hp+120);refreshDock()};
$('btn-full').onclick=()=>{const P=S.player,fc=fullCost();if(S.scrap<fc)return;S.scrap-=fc;P.hp=P.maxHp;refreshDock()};
document.querySelectorAll('.opt input').forEach(i=>i.addEventListener('change',()=>{S.load[i.name]=i.value;if(i.name==='msl')S.ammo=MSL[i.value].mag}));
$('best').textContent=S.best?`Best: wave ${S.best}`:'';

/* ---------- touch controls ---------- */
const T=S.touch={on:false,L:null,R:null,lx:0,ly:0,rx:0,ry:0,fire:false,ax:undefined,az:0};
function setTouch(on){if(T.on===on)return;T.on=on;document.body.classList.toggle('touch',on);mouse.l=false;if(typeof HUDK!=='undefined'&&HUDK)hudScale();if(on&&S.zoom===440)S.zoom=500}
function resetSticks(){for(const k of['L','R']){if(T[k])T[k].el.style.display='none';T[k]=null}T.lx=T.ly=T.rx=T.ry=0;T.fire=false}
cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;setTouch(true);audioInit();if(!['play','clear'].includes(S.state)||S.paused)return;e.preventDefault();if(S.view==='admiral'){admiralTap(e.clientX,e.clientY);return}
 const left=e.clientX<W*.5,k=left?'L':'R';if(T[k])return;const st={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,t:performance.now(),el:$(left?'stL':'stR')};T[k]=st;
 st.el.style.display='block';st.el.style.left=st.x0+'px';st.el.style.top=st.y0+'px';st.el.firstElementChild.style.transform='';try{cv.setPointerCapture(e.pointerId)}catch(_){}});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){if(T.on&&abs(e.movementX||0)+abs(e.movementY||0)>2)setTouch(false);return}
 for(const k of['L','R']){const st=T[k];if(!st||st.id!==e.pointerId)continue;st.x=e.clientX;st.y=e.clientY;let dx=st.x-st.x0,dy=st.y-st.y0;const d=hypot(dx,dy),R=52;if(d>R){dx*=R/d;dy*=R/d}
  st.el.firstElementChild.style.transform=`translate(${dx}px,${dy}px)`;if(k==='L'){T.lx=dx/R;T.ly=dy/R}else{T.rx=dx/R;T.ry=dy/R}}},{passive:true});
function endPtr(e){for(const k of['L','R']){const st=T[k];if(!st||st.id!==e.pointerId)continue;st.el.style.display='none';
 if(k==='L'){T.lx=T.ly=0}else{const tap=performance.now()-st.t<260&&hypot(st.x-st.x0,st.y-st.y0)<14;T.rx=T.ry=0;T.fire=false;if(tap)tapLock(st.x,st.y)}T[k]=null}}
addEventListener('pointerup',endPtr);addEventListener('pointercancel',endPtr);
function touchAim(){const P=S.player;if(!P)return;const m=hypot(T.rx,T.ry);
 if(T.R&&m>.25){const ca=S.camAng,fx=sin(ca),fz=cos(ca),rx=-cos(ca),rz=sin(ca),wx=rx*T.rx-fx*T.ry,wz=rz*T.rx-fz*T.ry,l=hypot(wx,wz)||1;T.ax=wx/l;T.az=wz/l}
 else if(T.ax===undefined){T.ax=sin(P.ang);T.az=cos(P.ang)}
 S.mx=P.x+T.ax*340;S.mz=P.z+T.az*340;T.fire=!!T.R&&m>.6}
function tapLock(x,y){if(S.state!=='play')return;ndc.set(x/W*2-1,-(y/H)*2+1);ray.setFromCamera(ndc,cam);if(!ray.ray.intersectPlane(plane,hv))return;const t=nearestEnemy(hv.x,hv.z,260,1);if(t){S.lock=t;sfx.lock()}}
function lockCycle(){if(S.state!=='play')return;const L=S.ships.filter(s=>s.team>0&&!s.dead&&seen(s)).sort((a,b)=>hypot(a.x-S.mx,a.z-S.mz)-hypot(b.x-S.mx,b.z-S.mz));if(!L.length)return;const i=L.indexOf(S.lock);S.lock=L[(i+1)%L.length];sfx.lock()}
function tbtn(id,down,up){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();setTouch(true);audioInit();b.classList.add('on');if(down)down()});const u=()=>{if(!b.classList.contains('on'))return;b.classList.remove('on');if(up)up()};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('pointerleave',u)}
tbtn('tb-flip',()=>{keys.Space=true;startFlip()},()=>{keys.Space=false});
tbtn('tb-msl',fireSalvo);tbtn('tb-gun',()=>toggleGunner());tbtn('tb-fleet',()=>toggleAdmiral());tbtn('tb-turret',()=>swapTurret());tbtn('tb-lock',lockCycle);tbtn('tb-pause',togglePause);
function pauseLabels(){$('pb-fa').textContent='Orbit assist: '+(S.fa?'on':'off');$('pb-cam').textContent='Camera: '+(S.camMode==='chase'?'chase':'tactical')}
$('pb-fa').onclick=()=>{S.fa=!S.fa;pauseLabels()};$('pb-cam').onclick=()=>{S.camMode=S.camMode==='chase'?'tac':'chase';pauseLabels()};
setTouch(COARSE);

/* ---------- simulation step ---------- */
function step(dt){S.t+=dt;updDebris(dt);const P=S.player;
 if(P&&!P.dead){if(P.ally)updateCommanded(P,dt);else updatePlayer(P,dt)}if(S.flag&&S.flag!==P&&!S.flag.dead)updatePlayer(S.flag,dt);
 for(const s of S.ships){if(s.dead||s===P||s===S.flag)continue;if(s.kind==='saw')updSaw(s,dt);aiUpdate(s,dt);if(s.kind!=='saw')grav(s,dt,.7)}
 for(const s of S.ships){if(s.dead)continue;s.x+=s.vx*dt;s.z+=s.vz*dt;collide(s);if(s.flash>0)s.flash-=dt;
  if(s.c.stealth&&P){s.revealT=(s.revealT||0)-dt;const d=hypot(s.x-P.x,s.z-P.z);let v=clamp(1-(d-520)/600,.14,1);if(s.revealT>0||s.flash>0)v=max(v,.85);s.vis=v}
  if(s.flee===1&&hypot(s.x,s.z)>ARENA+160)retire(s)}
 shipShip();
 for(const s of S.ships)if(!s.dead&&s.ally&&s.c.pdc)pdcUpdate(s,dt,.09,340,.05,PC.yel,true,[[-s.r*.4,0],[s.r*.4,0]]);
 for(const s of S.ships)if(!s.dead&&s.team>0&&s.c.pdc)pdcUpdate(s,dt,s.kind==='saw'?.07:.1,s.kind==='saw'?300:330,.06,s.kind==='saw'?PC.red:PC.fire,false,[[-s.r*.4,0],[s.r*.4,0]]);
 gunPrompts(dt);processLaunchQ(dt);updMissiles(dt);updSlugs(dt);
 S.ships=S.ships.filter(s=>!s.dead||s===P);
 waveLogic(dt)}

/* ---------- camera ---------- */
const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hv=new THREE.Vector3(),ndc=new THREE.Vector2();
function aimWorld(){if(T.on){touchAim();return}ndc.set(mouse.x/W*2-1,-(mouse.y/H)*2+1);ray.setFromCamera(ndc,cam);if(ray.ray.intersectPlane(plane,hv)){S.mx=hv.x;S.mz=hv.z}}
function updCamera(dt){const P=S.player;if(S.state==='yard'){yardCamera();return}if(S.view==='admiral'&&!S.cine&&S.state!=='title'&&P){admiralCamera(dt);return}
 if(S.state==='title'||!P){const a=S.rt*.04;cam.position.set(sin(a)*950,430,cos(a)*950);cam.lookAt(0,-40,0);return}
 if(S.cine){const c=S.cine;c.a+=dt*.45;cam.position.set(c.x+cos(c.a)*c.d,c.d*.5,c.z+sin(c.a)*c.d);cam.lookAt(c.x,0,c.z);return}
 if(S.view==='gunner'){const T0=P.apT,ta=T0&&!T0.dead?atan2(T0.x-P.x,T0.z-P.z):P.ang;S.camAng+=angDiff(S.camAng,ta)*min(1,dt*1.2);const fx=sin(S.camAng),fz=cos(S.camAng),D=min(S.zoom,380),sh=S.shake;cam.position.set(P.x-fx*D*.62+rnd(-sh,sh),D*.46+rnd(-sh,sh),P.z-fz*D*.62+rnd(-sh,sh));cam.lookAt(P.x+fx*D*.18,0,P.z+fz*D*.18);S.shake*=Math.exp(-dt*6);return}
 const chase=S.camMode==='chase',fb=S.fb,hold=fb?(fb.a0!==undefined?fb.a0:S.camAng):P.ang;S.camAng+=angDiff(S.camAng,chase?hold:0)*min(1,dt*(chase?(fb?4:2.2):5));
 const fx=sin(S.camAng),fz=cos(S.camAng),D=S.zoom,back=chase?D*.62:D*.16,up=chase?D*.74:D*1.08,ld=chase?.1:.08,tx=P.x+P.vx*ld,tz=P.z+P.vz*ld,sh=S.shake;
 cam.position.set(tx-fx*back+rnd(-sh,sh),up+rnd(-sh,sh),tz-fz*back+rnd(-sh,sh));cam.lookAt(tx+fx*D*.2,0,tz+fz*D*.2);S.shake*=Math.exp(-dt*6)}

/* ---------- world lines: tracers, missiles, telegraphs, trajectory ---------- */
function drawLines(){const P=S.player;
 for(const b of S.slugs){const sp=hypot(b.vx,b.vz)||1;seg(b.x-b.vx/sp*b.len,1,b.z-b.vz/sp*b.len,b.x,1,b.z,b.col,b.col,.1,b.big?1.8:1.2)}
 for(const m of S.missiles){if(m.kind==='saw'){for(let i=0;i<3;i++){const a1=m.ang+i*TAU/3,a2=a1+TAU/3;seg(m.x+sin(a1)*8,1,m.z+cos(a1)*8,m.x+sin(a2)*8,1,m.z+cos(a2)*8,PC.red,PC.red,1.5,1.5)}continue}
  const hx=sin(m.ang),hz=cos(m.ang),L=m.size>1?12:7;seg(m.x-hx*L,1,m.z-hz*L,m.x,1,m.z,m.col,PC.white,.6,1.5)}
 for(const s of S.ships)if(!s.dead&&s.charge>0){const k=.3+.6*(1-s.charge)+.2*sin(S.t*40);seg(s.x,1,s.z,s.aimx,1,s.aimz,PC.red,PC.red,k,k*.15)}
 if(P&&!P.dead&&S.state!=='title'){let x=P.x,z=P.z,vx=P.vx,vz=P.vz,crash=false;const pts=[];for(let i=0;i<70;i++){const r2=x*x+z*z,r=sqrt(r2),a=GM/max(r2,MR*MR);vx-=x/r*a*.06;vz-=z/r*a*.06;x+=vx*.06;z+=vz*.06;pts.push(x,z);if(r<MR+P.r*.5){crash=true;break}}
  const col=crash?PC.red:PC.cy;let px=P.x,pz=P.z;for(let i=0;i<pts.length;i+=2){const nx=pts[i],nz=pts[i+1];if((i>>1)%2===0){const f=(1-i/pts.length)*.5;seg(px,0,pz,nx,0,nz,col,col,f,f)}px=nx;pz=nz}}}

/* ---------- 2D overlay: reticle, lock, markers, radar ---------- */
const pvec=new THREE.Vector3();
function proj(x,z){pvec.set(x,0,z).project(cam);return[(pvec.x+1)/2*W,(1-pvec.y)/2*H,pvec.z<1]}
function drawOverlay(){if(S.state==='yard'){drawYard();return}g2.clearRect(0,0,W,H);if(S.state==='title'||!S.player)return;const P=S.player;
 g2.lineWidth=1.5;g2.font='600 12px "Chakra Petch",system-ui';
 for(const s of S.ships){if(s.dead||s.team===0||!seen(s))continue;let[x,y,front]=proj(s.x,s.z);const col=s.fac?FACTIONS[s.fac].css:s.kind==='saw'||s.kind==='drone'?'#ff2850':'#ff6b2c';
  if(front&&x>-20&&x<W+20&&y>-20&&y<H+20){if(s.hp<s.maxHp){const w=s.kind==='saw'?140:max(26,s.r*2.4),yy=y-max(18,s.r*1.4)-12;g2.fillStyle='rgba(255,107,44,.22)';g2.fillRect(x-w/2,yy,w,3);g2.fillStyle=col;g2.fillRect(x-w/2,yy,w*max(0,s.hp)/s.maxHp,3)}}
  else{let ax=x-W/2,ay=y-H/2;if(!front){ax=-ax;ay=-ay}const a=atan2(ay,ax),t=min((W/2-26)/max(.001,abs(cos(a))),(H/2-26)/max(.001,abs(sin(a)))),ex=W/2+cos(a)*t,ey=H/2+sin(a)*t,sz=s.r>20?9:6;
   g2.fillStyle=col;g2.beginPath();g2.moveTo(ex+cos(a)*sz,ey+sin(a)*sz);g2.lineTo(ex+cos(a+2.4)*sz,ey+sin(a+2.4)*sz);g2.lineTo(ex+cos(a-2.4)*sz,ey+sin(a-2.4)*sz);g2.fill()}}
 const L=S.lock;if(L&&!L.dead){const[x,y,f]=proj(L.x,L.z);if(f){const[x2]=proj(L.x+L.r,L.z);const b=max(16,abs(x2-x)*1.5+10),k=b*.4;g2.strokeStyle=HOSTILE;g2.lineWidth=2;g2.beginPath();
  for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]]){g2.moveTo(x+sx*b,y+sy*b-sy*k);g2.lineTo(x+sx*b,y+sy*b);g2.lineTo(x+sx*b-sx*k,y+sy*b)}g2.stroke();
  g2.lineWidth=1.5;g2.fillStyle='#FF8A8A';g2.textAlign='left';g2.font=`500 12px ${getComputedStyle(document.body).getPropertyValue('--fm')||'monospace'}`;g2.fillText((SKINS[HUDK]||SKINS.kronos).lockFmt(L.c.name,Math.round(hypot(L.x-P.x,L.z-P.z)/10)*10,Math.ceil(max(0,L.hp)/L.maxHp*100)),x-b,y+b+16);g2.font='600 12px "Chakra Petch",system-ui'}}
 if(S.view==='admiral')drawAdmiral();else if(S.state==='play'&&!P.dead){const tp=T.on?proj(S.mx,S.mz):[mouse.x,mouse.y],mx=tp[0],my=tp[1],rg=RAIL[S.load.rail],ch=1-clamp(S.railCd/rg.cd,0,1);drawReticle(mx,my,ch);}
 const RG=radarGeom(),rr=RG.rr,cx=RG.cx,cy=RG.cy,sc=rr/2300,ca=S.camAng,fx=sin(ca),fz=cos(ca),rx=-cos(ca),rz=sin(ca);
 const rp=(x,z)=>{const dx=x-P.x,dz=z-P.z;return[cx+(dx*rx+dz*rz)*sc,cy-(dx*fx+dz*fz)*sc]};
 g2.fillStyle='rgba(4,9,18,.75)';g2.strokeStyle='rgba(73,232,255,.35)';g2.beginPath();g2.arc(cx,cy,rr,0,TAU);g2.fill();g2.stroke();
 g2.save();g2.beginPath();g2.arc(cx,cy,rr,0,TAU);g2.clip();
 {const[mx,my]=rp(0,0);g2.fillStyle='rgba(120,135,160,.55)';g2.beginPath();g2.arc(mx,my,MR*sc,0,TAU);g2.fill()}
 for(const m of S.missiles){if(m.team<1)continue;const[x,y]=rp(m.x,m.z);g2.fillStyle='#ff2850';g2.fillRect(x-1,y-1,2,2)}
 for(const s of S.ships){if(s.dead||s.team<1||!seen(s))continue;const[x,y]=rp(s.x,s.z);g2.fillStyle=s.fac?FACTIONS[s.fac].css:s.kind==='saw'||s.kind==='drone'?'#ff2850':'#ff6b2c';g2.beginPath();g2.arc(x,y,s.r>20?4:2.6,0,TAU);g2.fill()}
 g2.restore();
 if(!P.dead){const ra=angDiff(ca,P.ang);g2.fillStyle='#49e8ff';g2.beginPath();g2.moveTo(cx-sin(ra)*6,cy-cos(ra)*6);g2.lineTo(cx-sin(ra+2.5)*5,cy-cos(ra+2.5)*5);g2.lineTo(cx-sin(ra-2.5)*5,cy-cos(ra-2.5)*5);g2.fill()}}

