'use strict';
/* ---------- ship deaths, built to land with the sound ----------
   Each sound layer has a visual twin: pre-swell -> implosion and death throes, crack -> hit-stop, flash and a
   black-and-white impact frame, roar and flutter -> a pulsing fireball, sub drop -> camera kick and a shockwave that
   shoves ships, crackle -> embers and secondary pops. Size sets the scale, faction sets the flavour. */
const FXQ=[],DYING=[],BALLS=[],SMOKE=[],STREAMS=[];
function later(t,fn){FXQ.push({t,fn})}
function texFrom(stops){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);for(const[o,a]of stops)g.addColorStop(o,`rgba(255,255,255,${a})`);x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
const FIRE_TEX=texFrom([[0,1],[.25,.75],[.6,.2],[1,0]]),SMOKE_TEX=texFrom([[0,.75],[.5,.35],[1,0]]);
/* faction flavour: fireball size, its pulse (the flutter you hear), how long it burns, sparks, smoke, colours, extras */
const DFX={
 terran:{ball:1.3,pulse:7,life:1.15,sparks:1,embers:1.2,smoke:1.6,col:0xff8a3a,core:0xfff0d0,fire:2,ring:0xffb070},
 ares:{ball:.95,pulse:12,life:.55,sparks:1.3,embers:.9,smoke:.6,col:0xff5a26,core:0xffe0c0,fire:1,ring:0xff7040,double:1},
 jovian:{ball:1,pulse:14,life:.8,sparks:.8,embers:.6,smoke:.6,col:0x7cff9a,core:0xf4ffe0,fire:1,ring:0x9fffc0,streams:1},
 kronos:{ball:.9,pulse:9,life:.5,sparks:.4,embers:.5,smoke:.2,col:0xbfd8ff,core:0xffffff,fire:.8,ring:0xd8e8ff,cut:1,rays:1},
 morningstar:{ball:1.1,pulse:4,life:1.4,sparks:.5,embers:.7,smoke:.5,col:0xd9b46a,core:0xfff2c8,fire:1.2,ring:0xffe6a0,implode:1,dim:.65},
 belt:{ball:1,pulse:13,life:.9,sparks:1.6,embers:1.3,smoke:2.6,col:0xff7a30,core:0xfff0c0,fire:1.4,ring:0xffa050,scrap:1}};
const tierOf=s=>s.kind==='cruiser'||s.kind==='saw'||s===S.player||s.c&&s.c.big?3:s.kind==='destroyer'||s.kind==='arsenal'?2:1;
/* how much a blast at (x,z) matters to the viewer: close to you, and on screen */
function seenWeight(x,z){let on=1;try{const v=new THREE.Vector3(x,0,z).project(cam);on=abs(v.x)<1.1&&abs(v.y)<1.1&&v.z<1?1:.15}catch(e){}return on*(S.player?clamp(1.25-hypot(x-S.player.x,z-S.player.z)/1400,.15,1):1)}
function shipDeath(s){const tier=tierOf(s),f=voiceOf(s),F=DFX[f]||DFX.kronos,saw=s.kind==='saw';
 const throes=saw?0:tier===3?.75:tier===2?.35:F.implode?.22:0,sndLead=SND.lead('boom'+tier,f),lead=max(throes,saw?0:sndLead);
 sfx.boom(tier>1,s,max(0,lead-sndLead));
 if(saw)for(const t of s.teeth)if(!t.dead)breakTooth(s,t);
 if(lead<=0){blast(s,tier,f);return}
 const d={s,t:0,lead,f,tier,pops:[]};const n=tier===3?6:tier===2?3:0;for(let i=0;i<n;i++)d.pops.push(lead*(.15+.8*i/max(1,n)));DYING.push(d);
 if(tier>=2&&s.team>0&&S.state!=='yard')cine(s.x,s.z,lead/.35+1.2,.35,false,s.r*6+60);later(lead,()=>blast(s,tier,f))}
/* the final moment: everything that happens on the crack */
function blast(s,tier,f){const F=DFX[f]||DFX.kronos,x=s.x,z=s.z,r=s.r,w=seenWeight(x,z),k=[1,1.8,3.2][tier-1];
 const i=DYING.findIndex(d=>d.s===s);if(i>=0)DYING.splice(i,1);
 if(w>.3){S.hitstop=max(S.hitstop||0,[.035,.08,.14][tier-1]*min(1,w));S.flashA=max(S.flashA||0,[.16,.32,.62][tier-1]*w*(F.dim||1));
  if(tier>=2&&S.rt-(S.impactT||-9)>.8){S.impactT=S.rt;S.impF=tier===3?['impact2','impact2','impact','impact','impact']:['impact2','impact']}
  const P=S.player;if(P){const dx=P.x-x,dz=P.z-z,dl=hypot(dx,dz)||1;S.kv=[dx/dl,dz/dl];S.km=max(S.km||0,[5,12,24][tier-1]*w)}}
 S.shake=min(10,S.shake+k*2.2*near(x,z));
 const n0=chunks.length;breakApart(s);for(let j=n0;j<chunks.length;j++){const c=chunks[j];c.pops=tier+(F.scrap?2:0);c.fire*=F.fire;c.vx*=tier===3?.8:1.1;c.vz*=tier===3?.8:1.1}
 core(x,z,r,tier,F);if(F.double)later(.07,()=>core(x,z,r*.8,tier,F));
 if(tier===3)ball(x,z,r*10*F.ball,0xffffff,.4,{grow:.12});
 sparks(x,z,r,tier,F);
 later(.12,()=>{for(let j=0;j<Math.round((3+tier*4)*F.smoke);j++)smoke(x+rnd(-r,r),z+rnd(-r,r),r*rnd(1.2,2.2)*(1+tier*.3),rnd(2.2,4.2)*(F.fire>1.5?1.4:1),s.vx*.3,s.vz*.3)});
 shock(x,z,r*4.5*k*.7,F.ring,.45+k*.1,.85);later(.06,()=>shock(x,z,r*7*k*.7,0xffffff,.7+k*.1,.55));if(tier===3)shock(x,z,1500,0xfff0d8,1.7,.6);
 const R0=r*10*k;for(const o of S.ships){if(o.dead||o===s)continue;const dx=o.x-x,dz=o.z-z,d=hypot(dx,dz);if(d<R0&&d>1){const p=(1-d/R0)*55*k/max(1,o.r/12);o.vx+=dx/d*p;o.vz+=dz/d*p;o.av=(o.av||0)+rnd(-1,1)*p*.01}}
 for(const c of chunks){const dx=c.o.position.x-x,dz=c.o.position.z-z,d=hypot(dx,dz);if(d<R0&&d>1){const p=(1-d/R0)*80*k;c.vx+=dx/d*p;c.vz+=dz/d*p}}
 if(F.streams)for(let j=0;j<6+5*tier;j++){const a=rnd(0,TAU),v=rnd(120,260)*(1+tier*.2);STREAMS.push({x,z,vx:sin(a)*v+s.vx*.4,vz:cos(a)*v+s.vz*.4,t:rnd(.7,1.3),col:[PC.yel,[.45,1,.6],PC.white][j%3]})}}
function core(x,z,r,tier,F){emit(x,3,z,0,0,0,.2,r*3.2*(1+tier*.2),PC.white);ball(x,z,r*2.4*F.ball*(1+tier*.25),F.core,.22+.08*tier,{grow:.05,cut:F.cut});
 ball(x,z,r*5.5*F.ball*(1+tier*.3),F.col,F.life*(.8+tier*.3),{grow:.14,pulse:F.pulse,cut:F.cut,dim:F.dim});ball(x,z,r*3.2*F.ball*(1+tier*.25),0xffd890,F.life*.6,{grow:.08,pulse:F.pulse*.5,cut:F.cut,dim:F.dim})}
function sparks(x,z,r,tier,F){const k=[1,1.8,3.2][tier-1];
 if(F.rays){for(let j=0;j<12;j++){const a=j/12*TAU;for(let q=0;q<5+tier*3;q++){const v=120+q*45;emit(x,1,z,sin(a)*v,0,cos(a)*v,.35+q*.03,3,PC.white,.93)}}}
 else for(let j=0;j<26*k*F.sparks;j++){const a=rnd(0,TAU),v=rnd(150,460);emit(x,0,z,sin(a)*v,rnd(-40,40),cos(a)*v,rnd(.25,.6),rnd(2.5,4),PC.yel,.9)}
 for(let j=0;j<18*k*F.sparks;j++){const a=rnd(0,TAU),v=rnd(20,110)*sqrt(k);emit(x,rnd(-3,3),z,sin(a)*v,rnd(-20,20),cos(a)*v,rnd(.5,1.2),rnd(9,18)*sqrt(k),PC.fire,.94)}
 for(let j=0;j<22*k*F.embers;j++){const a=rnd(0,TAU),v=rnd(30,140);emit(x,rnd(-2,2),z,sin(a)*v,rnd(-15,25),cos(a)*v,rnd(1.4,3.2),rnd(2,3.5),random()<.5?PC.ember:PC.yel,.985)}}
/* glowing fireballs: additive sprites that swell, pulse with the flutter, and collapse */
/* a thin shockwave ring */
const THIN_RING=new THREE.RingGeometry(.955,1,96);THIN_RING.rotateX(-PI/2);
function shock(x,z,r,col,life,op){const m=new THREE.Mesh(THIN_RING,new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.set(x,1,z);scene.add(m);rings.push({m,t:life,life,r,op})}
function ball(x,z,r,col,life,o){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:FIRE_TEX,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.set(x,6,z);m.scale.setScalar(.01);scene.add(m);BALLS.push({m,r,life,t:0,grow:o.grow||.14,pulse:o.pulse||0,cut:o.cut,dim:o.dim||1,c0:new THREE.Color(col)})}
function smoke(x,z,r,life,vx,vz){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:SMOKE_TEX,color:0x2a2c33,transparent:true,opacity:0,depthWrite:false}));m.position.set(x,4,z);m.scale.setScalar(r);scene.add(m);SMOKE.push({m,r,life,t:0,vx:vx+rnd(-12,12),vz:vz+rnd(-12,12),rot:rnd(-.4,.4)})}
function updDeath(dt){
 for(let i=FXQ.length-1;i>=0;i--){const q=FXQ[i];q.t-=dt;if(q.t<=0){FXQ.splice(i,1);q.fn()}}
 for(const d of DYING){const s=d.s;d.t+=dt;s.x+=s.vx*dt;s.z+=s.vz*dt;s.vx*=.995;s.vz*=.995;s.m.g.position.set(s.x,0,s.z);s.ang+=(s.av||0)*dt*.5;s.m.g.rotation.y=s.ang;
  const u=d.t/d.lead,fl=random()<.5+u*.4;s.m.em.color.setRGB(1,fl?.9:.5,fl?.7:.2);
  if(DFX[d.f]&&DFX[d.f].implode||d.tier>=2){for(let j=0;j<2+d.tier;j++){const a=rnd(0,TAU),R=s.r*(4-u*2),v=R/max(.05,d.lead-d.t+.05);emit(s.x+sin(a)*R,1,s.z+cos(a)*R,-sin(a)*v,0,-cos(a)*v,min(.3,d.lead-d.t+.02),2.5,d.f==='morningstar'?[1,.85,.5]:PC.white,.98)}}
  while(d.pops.length&&d.t>=d.pops[0]){d.pops.shift();const along=rnd(-.45,.45)*s.r*2.2,px=s.x+sin(s.ang)*along,pz=s.z+cos(s.ang)*along;impact(px,pz,PC.fire,1.6);ball(px,pz,s.r*1.6,0xffa050,.3,{grow:.05});S.shake=min(10,S.shake+.6*near(px,pz));SND.play('hit',d.f,{...where(px,pz),gain:.5*(where(px,pz).gain||1),gap:.05})}}
 for(let i=BALLS.length-1;i>=0;i--){const b=BALLS[i];b.t+=dt;const f=b.t/b.life,g=min(1,b.t/b.grow);if(f>=1){scene.remove(b.m);b.m.material.dispose();BALLS.splice(i,1);continue}
  const sc=b.r*(.3+.7*(1-Math.pow(1-g,3)))*(1-max(0,f-.6)*.6),pu=b.pulse?(.72+.28*(Math.sin(b.t*b.pulse*TAU)>0?1:-1)):1;b.m.scale.setScalar(sc*(b.pulse?.94+.06*pu:1));
  b.m.material.opacity=(b.cut?(f<.85?1:0):Math.pow(1-f,1.3))*pu*b.dim;b.m.material.color.copy(b.c0).lerp(new THREE.Color(.8,.15,.05),f*.7)}
 for(let i=SMOKE.length-1;i>=0;i--){const p=SMOKE[i];p.t+=dt;const f=p.t/p.life;if(f>=1){scene.remove(p.m);p.m.material.dispose();SMOKE.splice(i,1);continue}
  p.m.position.x+=p.vx*dt;p.m.position.z+=p.vz*dt;p.m.scale.setScalar(p.r*(1+f*1.6));p.m.material.opacity=.55*min(1,p.t*4)*(1-f);p.m.material.rotation+=p.rot*dt}
 for(let i=STREAMS.length-1;i>=0;i--){const q=STREAMS[i];q.t-=dt;q.x+=q.vx*dt;q.z+=q.vz*dt;q.vx*=.985;q.vz*=.985;emit(q.x,2,q.z,0,0,0,.35,3.2,q.col,1);if(q.t<=0){impact(q.x,q.z,q.col,.6);STREAMS.splice(i,1)}}}
/* loose burning pieces keep popping for a while */
function chunkPop(c){const o=c.o.position;emit(o.x,o.y,o.z,0,0,0,.14,16,PC.white);for(let i=0;i<8;i++){const a=rnd(0,TAU),v=rnd(40,150);emit(o.x,o.y,o.z,sin(a)*v,rnd(-20,20),cos(a)*v,rnd(.2,.5),rnd(2,4),PC.yel,.9)}c.vx+=rnd(-30,30);c.vz+=rnd(-30,30)}
function clearDeathFx(){FXQ.length=0;DYING.length=0;for(const b of BALLS)scene.remove(b.m);BALLS.length=0;for(const p of SMOKE)scene.remove(p.m);SMOKE.length=0;STREAMS.length=0;S.hitstop=0;S.km=0;S.flashA=0;S.impF=null}
/* screen-level effects: hit-stop is handled in the main loop; here the flash and the black-and-white impact frames */
function screenFx(rdt){const fl=$('fx-flash');if(S.impF&&S.impF.length)fl.style.opacity='0';else if(S.flashA>.01){fl.style.opacity=S.flashA.toFixed(3);S.flashA*=Math.exp(-rdt*9)}else if(fl.style.opacity!=='0'){fl.style.opacity='0';S.flashA=0}
 const b=document.body;b.classList.remove('impact','impact2');if(S.impF&&S.impF.length){b.classList.add(S.impF.shift())}}
