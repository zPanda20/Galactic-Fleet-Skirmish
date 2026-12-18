'use strict';
/* ---------- particles (one draw call) ---------- */
const PN=7000,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),ps=new Float32Array(PN),pv=new Float32Array(PN*3),pl=new Float32Array(PN),pm=new Float32Array(PN),pd=new Float32Array(PN),pb=new Float32Array(PN),p0=new Float32Array(PN*3);let ph=0;
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('pcol',new THREE.BufferAttribute(pc,3));pg.setAttribute('psz',new THREE.BufferAttribute(ps,1));
const pmat=new THREE.ShaderMaterial({uniforms:{k:{value:700}},
 vertexShader:'attribute vec3 pcol;attribute float psz;varying vec3 vc;uniform float k;void main(){vc=pcol;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(psz*k/-mv.z,0.,220.);gl_Position=projectionMatrix*mv;}',
 fragmentShader:'varying vec3 vc;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;float a=pow(1.-r*2.,1.5);gl_FragColor=vec4(vc*a,1.);}',
 transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
{const o=new THREE.Points(pg,pmat);o.frustumCulled=false;scene.add(o)}
function emit(x,y,z,vx,vy,vz,life,size,col,drag=1){const i=ph;ph=(ph+1)%PN;const j=i*3;pp[j]=x;pp[j+1]=y;pp[j+2]=z;pv[j]=vx;pv[j+1]=vy;pv[j+2]=vz;pl[i]=pm[i]=life;pb[i]=size;pd[i]=drag;p0[j]=col[0];p0[j+1]=col[1];p0[j+2]=col[2]}
function updParts(dt){for(let i=0;i<PN;i++){if(pl[i]<=0){ps[i]=0;continue}pl[i]-=dt;if(pl[i]<=0){ps[i]=0;continue}const j=i*3,f=pl[i]/pm[i],dr=pd[i]===1?1:Math.pow(pd[i],dt*60);pv[j]*=dr;pv[j+1]*=dr;pv[j+2]*=dr;pp[j]+=pv[j]*dt;pp[j+1]+=pv[j+1]*dt;pp[j+2]+=pv[j+2]*dt;const a=f*f*(3-2*f);pc[j]=p0[j]*a;pc[j+1]=p0[j+1]*a;pc[j+2]=p0[j+2]*a;ps[i]=pb[i]*(.45+.55*f)}
pg.attributes.position.needsUpdate=true;pg.attributes.pcol.needsUpdate=true;pg.attributes.psz.needsUpdate=true}

/* ---------- glowing line segments (one draw call) ---------- */
const LN=6000,lp=new Float32Array(LN*6),lc=new Float32Array(LN*6);let ln=0;
const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(lp,3));lg.setAttribute('color',new THREE.BufferAttribute(lc,3));
{const o=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));o.frustumCulled=false;scene.add(o)}
function seg(x1,y1,z1,x2,y2,z2,c1,c2,k1,k2){if(ln>=LN)return;const j=ln*6;lp[j]=x1;lp[j+1]=y1;lp[j+2]=z1;lp[j+3]=x2;lp[j+4]=y2;lp[j+5]=z2;lc[j]=c1[0]*k1;lc[j+1]=c1[1]*k1;lc[j+2]=c1[2]*k1;lc[j+3]=c2[0]*k2;lc[j+4]=c2[1]*k2;lc[j+5]=c2[2]*k2;ln++}
function flushLines(){lg.setDrawRange(0,ln*2);lg.attributes.position.needsUpdate=true;lg.attributes.color.needsUpdate=true}

/* ---------- beams, shock rings, chunks ---------- */
const beamGeo=new THREE.BoxGeometry(1,1,1);beamGeo.translate(0,0,.5);
const beams=[];
function beam(x1,z1,x2,z2,col,w,life){const m=new THREE.Mesh(beamGeo,new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.set(x1,2,z1);m.rotation.y=atan2(x2-x1,z2-z1);m.scale.set(w,w,max(1,hypot(x2-x1,z2-z1)));scene.add(m);beams.push({m,t:life,life,w})}
function updBeams(dt){for(let i=beams.length-1;i>=0;i--){const b=beams[i];b.t-=dt;const f=max(0,b.t/b.life);b.m.material.opacity=f;b.m.scale.x=b.m.scale.y=b.w*(.3+.7*f);if(b.t<=0){scene.remove(b.m);b.m.material.dispose();beams.splice(i,1)}}}
const ringGeo=new THREE.RingGeometry(.86,1,64);ringGeo.rotateX(-PI/2);
const rings=[];
function ring(x,z,r,col,life){const m=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.set(x,1,z);scene.add(m);rings.push({m,t:life,life,r})}
function updRings(dt){for(let i=rings.length-1;i>=0;i--){const g=rings[i];g.t-=dt;const f=1-max(0,g.t)/g.life;g.m.scale.setScalar(g.r*(.15+f*.85));g.m.material.opacity=(1-f)*(g.op||.9);if(g.t<=0){scene.remove(g.m);g.m.material.dispose();rings.splice(i,1)}}}
const chunks=[];
function detach(p,cx,cz,vx,vz,sp){scene.attach(p);const w=p.position;let dx=w.x-cx,dz=w.z-cz;const d=hypot(dx,dz)||1;if(d<.5){const a=rnd(0,TAU);dx=sin(a);dz=cos(a)}const s=rnd(.4,1)*sp;const em=p.children[1].material.clone();p.children[1].material=em;
 chunks.push({o:p,vx:vx*.85+dx/d*s+rnd(-20,20),vy:rnd(-22,22),vz:vz*.85+dz/d*s+rnd(-20,20),ax:rnd(-2.5,2.5),ay:rnd(-2.5,2.5),az:rnd(-2.5,2.5),t:rnd(7,11),life:0,em,fire:rnd(.8,1.8)})}
function breakApart(s){s.m.g.updateMatrixWorld(true);const sp=s.r<12?150:s.r>30?70:110;for(const p of s.m.list)detach(p,s.x,s.z,s.vx,s.vz,sp);scene.remove(s.m.g)}
function updChunks(dt){for(let i=chunks.length-1;i>=0;i--){const c=chunks[i],o=c.o;c.life+=dt;o.position.x+=c.vx*dt;o.position.y+=c.vy*dt;o.position.z+=c.vz*dt;o.rotation.x+=c.ax*dt;o.rotation.y+=c.ay*dt;o.rotation.z+=c.az*dt;const L=c.life;
 if(L<.2)c.em.color.setRGB(1,.95,.85);else if(L<c.fire){const f=(L-.2)/(c.fire-.2);c.em.color.setRGB(1,lerp(.8,.32,f),lerp(.6,.07,f))}else{const f=clamp((L-c.fire)/3,0,1);c.em.color.setRGB(lerp(1,.18,f),lerp(.32,.22,f),lerp(.07,.3,f))}
 if(c.pops&&L>.25&&L<c.fire&&random()<dt*2.2){c.pops--;chunkPop(c)}
 if(L<c.fire&&random()<.45)emit(o.position.x,o.position.y,o.position.z,rnd(-12,12),rnd(-12,12),rnd(-12,12),rnd(.3,.7),rnd(4,8),PC.fire,.96);
 if(L>c.t-1.5){c.em.transparent=true;c.em.opacity=max(0,(c.t-L)/1.5)}
 if(L>=c.t){scene.remove(o);c.em.dispose();o.traverse(k=>{if(k.geometry)k.geometry.dispose()});chunks.splice(i,1)}}}

/* ---------- debris belt ---------- */
const debris=[];
for(let i=0;i<46;i++){const rad=rnd(270,580),a=rnd(0,TAU),s=rnd(5,20)*(random()<.15?1.6:1);const geo=random()<.7?new THREE.IcosahedronGeometry(s,0):new THREE.BoxGeometry(s*1.8,s*.7,s*1.1);const m=new THREE.Group();m.add(new THREE.Mesh(geo,FILL),new THREE.LineSegments(new THREE.EdgesGeometry(geo),new THREE.LineBasicMaterial({color:C.debris})));m.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));scene.add(m);
 debris.push({a,rad,w:sqrt(GM/rad**3)*.85,r:s*.95,x:0,z:0,m,sp:[rnd(-.6,.6),rnd(-.6,.6)]})}
function updDebris(dt){for(const d of debris){d.a+=d.w*dt;d.x=cos(d.a)*d.rad;d.z=sin(d.a)*d.rad;d.m.position.set(d.x,0,d.z);d.m.rotation.x+=d.sp[0]*dt;d.m.rotation.y+=d.sp[1]*dt}}
updDebris(0);

/* ---------- audio ---------- */
let AC=null,MG=null,NB=null,muted=false,lastPdc=0;
function audioInit(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=.3;MG.connect(AC.destination);const n=AC.sampleRate*1.5|0;NB=AC.createBuffer(1,n,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=random()*2-1;SND.attach(AC,MG,{muted:()=>muted,gain:1.1})}catch(e){AC=null}}
function noise(dur,f,g,q,type){if(!AC||muted)return;const t=AC.currentTime,s=AC.createBufferSource();s.buffer=NB;const fl=AC.createBiquadFilter();fl.type=type||'bandpass';fl.frequency.value=f;fl.Q.value=q||1;const gn=AC.createGain();gn.gain.setValueAtTime(g,t);gn.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl).connect(gn).connect(MG);s.start(t,random()*.4);s.stop(t+dur+.05)}
function tone(f1,f2,dur,type,g){if(!AC||muted)return;const t=AC.currentTime,o=AC.createOscillator(),gn=AC.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(max(20,f2),t+dur);gn.gain.setValueAtTime(g,t);gn.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(gn).connect(MG);o.start(t);o.stop(t+dur+.05)}
/* game sounds in the modern-retro set: your own ship speaks in your faction's voice, others in theirs, quieter and
   panned with distance (see sound.js) */
const myVoice=()=>S.pfac||'kronos';
function voiceOf(s){return s&&s.fac?s.fac:s&&(s.team===0||s===S.player)?myVoice():'kronos'}
function where(x,z){const P=S.player;if(!P||x===undefined)return{};const d=hypot(x-P.x,z-P.z);let pan=0;try{const v=new THREE.Vector3(x,0,z).project(cam);pan=clamp(v.x,-1,1)*.85}catch(e){}return{gain:clamp(1.12-d/1500,.1,1),pan}}
const sfx={rail(){SND.play('rail',myVoice())},boom(b,s,delay){const k=!s?(b?'boom2':'boom1'):s.kind==='cruiser'||s.kind==='saw'||s===S.player?'boom3':s.kind==='destroyer'||s.kind==='arsenal'?'boom2':'boom1';SND.play(k,voiceOf(s),{...(s?where(s.x,s.z):{}),delay:delay||0})},
 msl(s){SND.play('msl',s?voiceOf(s):myVoice(),{...(s&&s!==S.player?where(s.x,s.z):{}),gap:.4})},pdc(){SND.play('pdc',myVoice(),{n:3,gap:.1,gain:.55})},
 hit(){SND.play('hit',myVoice(),{gap:.09,gain:.8})},lock(){SND.play('lock',myVoice())},warn(){SND.play('warn',myVoice(),{gain:.7})},
 shot(s,k){const w=where(s.x,s.z);if(w.gain>.15)SND.play(k,voiceOf(s),{...w,gain:w.gain*.75,gap:.12})},burn(d){SND.play('burn',myVoice(),{dur:d||1.2,gain:.8})}};

