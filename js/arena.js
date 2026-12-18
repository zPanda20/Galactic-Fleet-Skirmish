'use strict';
/* ---------- battle arenas: every location is its own world ----------
   r: body radius (the skirmish moon is 160), g: gravity relative to the skirmish moon, style: surface painter,
   field: what floats around it, sky: the parent body hanging below the battle plane. */
const ARENAS={
 skirmish:{r:160,g:1,style:'rock',col:['#4a4f59','#12141c'],atmo:0x1e74c8,ak:.14,field:'rocks'},
 deep:{r:46,g:.25,style:'rock',col:['#5a5248','#1c1a18'],atmo:0x30405a,ak:.02,field:'sparse',lumpy:1},
 mercury:{r:120,g:.7,style:'rock',col:['#77716a','#2c2824'],atmo:0xffd38a,ak:.06,field:'sparse',sun:1},
 venus:{r:310,g:1.7,style:'cloud',col:['#c9b37c','#a07a40'],atmo:0xffe2a0,ak:.2,field:'station'},
 earth:{r:300,g:1.8,style:'earth',col:['#1d4f8c','#3f7a3a'],atmo:0x6fb8ff,ak:.3,field:'station',sky:'luna'},
 luna:{r:150,g:.9,style:'rock',col:['#8c8c90','#3a3a40'],atmo:0x9fc8ff,ak:.05,field:'rocks',sky:'earth'},
 l5:{r:80,g:.45,style:'metal',col:['#6e7a86','#2a3038'],atmo:0x8fb0d0,ak:.05,field:'station',ring:1,sky:'earth'},
 mars:{r:230,g:1.3,style:'mars',col:['#b0583a','#5e2c1c'],atmo:0xff8a60,ak:.14,field:'sparse',sky:'phobos'},
 phobos:{r:75,g:.4,style:'rock',col:['#5e544c','#241e1a'],atmo:0xc87050,ak:.03,field:'dense',lumpy:1,sky:'mars'},
 deimos:{r:60,g:.35,style:'rock',col:['#7a6c60','#2c2620'],atmo:0xc87050,ak:.03,field:'sparse',lumpy:1,sky:'mars'},
 ceres:{r:140,g:.8,style:'rock',col:['#6e655c','#26221e'],atmo:0xb6ef4a,ak:.05,field:'dense',spots:1},
 vesta:{r:110,g:.65,style:'rock',col:['#8a7e6c','#2e2820'],atmo:0xc4a070,ak:.04,field:'dense',lumpy:1},
 pallas:{r:95,g:.55,style:'rock',col:['#625e58','#1e1c1a'],atmo:0xc4572a,ak:.04,field:'dense',lumpy:1},
 io:{r:150,g:1,style:'volcanic',col:['#d8c04a','#7a3a10'],atmo:0xffd040,ak:.12,field:'sparse',sky:'jupiter'},
 europa:{r:140,g:.9,style:'ice',col:['#e2dccc','#9a5a3a'],atmo:0xbfe8ff,ak:.1,field:'ice',sky:'jupiter'},
 ganymede:{r:185,g:1.1,style:'rock',col:['#8a8478','#3a362e'],atmo:0x4fd1b4,ak:.08,field:'rocks',grooves:1,sky:'jupiter'},
 callisto:{r:175,g:1.05,style:'rock',col:['#4a4640','#14120e'],atmo:0xff6a40,ak:.1,field:'wreck',sky:'jupiter'},
 titan:{r:195,g:1.1,style:'haze',col:['#d89a48','#9a6024'],atmo:0xffb050,ak:.38,field:'sparse',sky:'saturn'},
 enceladus:{r:100,g:.6,style:'ice',col:['#f2f6fa','#6ab4e8'],atmo:0xd8f0ff,ak:.12,field:'ring',stripes:1,sky:'saturn'},
 rhea:{r:125,g:.75,style:'rock',col:['#9a9ca0','#3c3e44'],atmo:0xc9d3e0,ak:.05,field:'ring',sky:'saturn'},
 miranda:{r:90,g:.5,style:'rock',col:['#7a8a9a','#2a3038'],atmo:0x9fd8e8,ak:.05,field:'rocks',patch:1,sky:'uranus'},
 triton:{r:125,g:.75,style:'ice',col:['#d8b8c0','#5a4a58'],atmo:0x8fa8ff,ak:.08,field:'ice',sky:'neptune'}
};
const SKY={earth:{style:'earth',col:['#1d4f8c','#3f7a3a'],R:1300},luna:{style:'rock',col:['#8c8c90','#3a3a40'],R:500},mars:{style:'mars',col:['#b0583a','#5e2c1c'],R:1200},phobos:{style:'rock',col:['#5e544c','#241e1a'],R:260},
 jupiter:{style:'bands',col:['#d8c4a0','#a86e40','#e8dcc4','#8a5a3a','#c8a882'],R:2000,spot:1},saturn:{style:'bands',col:['#e8d8a8','#c8a868','#f0e4c0','#b89858'],R:1200,rings:1},
 uranus:{style:'bands',col:['#9fe0e8','#8ad0dc','#a8e8ee'],R:1500},neptune:{style:'bands',col:['#3f6ad8','#2f54b8','#5a84e8'],R:1500}};

/* surface painters (equirectangular canvas textures) */
function paintBody(spec,seed){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),R=seeded(seed||7),rr=(a,b)=>a+R()*(b-a),[a,b]=spec.col;
 const crater=(n,big)=>{for(let i=0;i<n;i++){const r=R()**3*big+1,px=rr(0,1024),py=rr(20,492);x.beginPath();x.arc(px,py,r,0,TAU);x.fillStyle=`rgba(0,0,0,${rr(.05,.2)})`;x.fill();x.strokeStyle=`rgba(255,255,255,${rr(.05,.22)})`;x.stroke()}};
 const blobs=(n,col,rmin,rmax,alpha)=>{for(let i=0;i<n;i++){x.fillStyle=col;x.globalAlpha=rr(alpha*.5,alpha);x.beginPath();x.ellipse(rr(0,1024),rr(40,472),rr(rmin,rmax),rr(rmin*.5,rmax*.7),rr(0,PI),0,TAU);x.fill()}x.globalAlpha=1};
 x.fillStyle=a;x.fillRect(0,0,1024,512);const st=spec.style;
 if(st==='rock'){blobs(40,b,40,160,.25);if(spec.grooves)for(let i=0;i<60;i++){x.strokeStyle=`rgba(255,255,255,${rr(.04,.12)})`;x.lineWidth=rr(2,6);x.beginPath();const y0=rr(0,512);x.moveTo(rr(0,1024),y0);x.bezierCurveTo(rr(0,1024),y0+rr(-60,60),rr(0,1024),y0+rr(-60,60),rr(0,1024),y0+rr(-30,30));x.stroke()}
  if(spec.patch)for(let i=0;i<14;i++){x.fillStyle=R()<.5?'rgba(20,24,30,.35)':'rgba(200,215,230,.18)';x.fillRect(rr(0,1000),rr(30,460),rr(60,180),rr(40,120))}
  crater(1600,30);if(spec.spots)for(let i=0;i<4;i++){x.fillStyle='rgba(240,250,255,.85)';x.beginPath();x.arc(rr(100,920),rr(150,360),rr(3,8),0,TAU);x.fill()}}
 else if(st==='mars'){blobs(50,b,30,180,.45);blobs(20,'#d8784a',30,120,.3);crater(500,14);const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.07,'rgba(255,255,255,0)');g.addColorStop(.93,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,.85)');x.fillStyle=g;x.fillRect(0,0,1024,512)}
 else if(st==='earth'){for(let i=0;i<14;i++){x.fillStyle=R()<.6?b:'#8a7448';x.beginPath();const cx=rr(0,1024),cy=rr(90,420);x.moveTo(cx,cy);for(let k=0;k<12;k++){const an=k/12*TAU,rad=rr(40,130);x.lineTo(cx+cos(an)*rad*1.4,cy+sin(an)*rad)}x.fill()}
  for(let i=0;i<90;i++){x.strokeStyle=`rgba(255,255,255,${rr(.25,.6)})`;x.lineWidth=rr(3,12);x.beginPath();const y0=rr(20,490),x0=rr(0,1024);x.moveTo(x0,y0);x.quadraticCurveTo(x0+rr(40,120),y0+rr(-25,25),x0+rr(80,240),y0+rr(-10,10));x.stroke()}
  x.fillStyle='rgba(255,255,255,.9)';x.fillRect(0,0,1024,26);x.fillRect(0,486,1024,26)}
 else if(st==='cloud'||st==='haze'||st==='bands'){const cols=spec.col;let y=0;while(y<512){const h=rr(10,st==='haze'?60:40);x.fillStyle=cols[Math.floor(R()*cols.length)];x.globalAlpha=st==='haze'?.35:.7;x.fillRect(0,y,1024,h);y+=h}x.globalAlpha=1;
  for(let i=0;i<(st==='cloud'?160:60);i++){x.strokeStyle=st==='cloud'?`rgba(255,248,225,${rr(.1,.35)})`:`rgba(255,255,255,${rr(.04,.12)})`;x.lineWidth=rr(2,10);x.beginPath();const y0=rr(0,512),x0=rr(0,1024);x.moveTo(x0,y0);x.bezierCurveTo(x0+60,y0+rr(-30,30),x0+140,y0+rr(-30,30),x0+rr(180,320),y0+rr(-12,12));x.stroke()}
  if(spec.spot){x.fillStyle='#b8583a';x.globalAlpha=.8;x.beginPath();x.ellipse(620,330,60,30,0,0,TAU);x.fill();x.globalAlpha=1}}
 else if(st==='ice'){blobs(25,'#ffffff',40,140,.25);for(let i=0;i<(spec.stripes?10:140);i++){x.strokeStyle=spec.stripes?'rgba(80,170,240,.8)':`rgba(${b==='#5a4a58'?'60,40,60':'140,70,40'},${rr(.25,.6)})`;x.lineWidth=spec.stripes?rr(4,8):rr(1,3);x.beginPath();let px=rr(0,1024),py=spec.stripes?rr(380,480):rr(0,512);x.moveTo(px,py);for(let k=0;k<6;k++){px+=rr(20,90);py+=rr(-30,30);x.lineTo(px,py)}x.stroke()}crater(120,10)}
 else if(st==='volcanic'){blobs(60,'#e8a838',20,90,.5);blobs(30,'#f4e47a',30,120,.4);for(let i=0;i<70;i++){const px=rr(0,1024),py=rr(30,480),r=rr(4,18);x.fillStyle='rgba(30,14,8,.85)';x.beginPath();x.arc(px,py,r,0,TAU);x.fill();x.strokeStyle='rgba(255,90,30,.8)';x.lineWidth=2;x.stroke()}}
 else if(st==='metal'){x.strokeStyle='rgba(255,255,255,.18)';for(let i=0;i<1024;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.stroke()}for(let j=0;j<512;j+=24){x.beginPath();x.moveTo(0,j);x.lineTo(1024,j);x.stroke()}for(let i=0;i<120;i++){x.fillStyle=R()<.5?'rgba(255,220,150,.8)':'rgba(30,36,44,.6)';x.fillRect(rr(0,1024),rr(0,512),rr(4,14),rr(3,8))}}
 const t=new THREE.CanvasTexture(c);return t}

/* the field of things floating around the world */
const FIELDS={rocks:{n:46,r0:1.7,r1:3.6,s0:5,s1:20,col:0x3f5679,box:.3},sparse:{n:18,r0:1.8,r1:4.2,s0:5,s1:16,col:0x3f5679,box:.2},
 dense:{n:95,r0:1.5,r1:4.8,s0:6,s1:26,col:0x5a5048,box:.15},ice:{n:55,r0:1.6,r1:4,s0:5,s1:18,col:0x8fc8e8,box:.1},
 wreck:{n:50,r0:1.5,r1:3.8,s0:8,s1:26,col:0x8a6a52,box:1,fire:1},station:{n:34,r0:1.4,r1:2.8,s0:8,s1:22,col:0x6f86a0,box:1},
 ring:{n:90,r0:2.1,r1:2.9,s0:3,s1:11,col:0xb8d4e8,box:.1}};
const fieldMeshes=[];
function buildDebris(kind){for(const d of debris)scene.remove(d.m);debris.length=0;const F=FIELDS[kind]||FIELDS.rocks,ed=new THREE.LineBasicMaterial({color:F.col});
 for(let i=0;i<F.n;i++){const rad=max(MR+60,rnd(MR*F.r0,MR*F.r1+120)),a=rnd(0,TAU),s=rnd(F.s0,F.s1)*(random()<.12?1.6:1);let geo;
  if(random()<F.box)geo=kind==='wreck'||kind==='station'?(random()<.5?new THREE.BoxGeometry(s*2.6,s*.5,s*.8):new THREE.BoxGeometry(s*1.2,s*1.2,s*1.2)):new THREE.BoxGeometry(s*1.8,s*.7,s*1.1);
  else{geo=new THREE.IcosahedronGeometry(s,kind==='ice'||kind==='ring'?0:0);if(kind==='ring')geo.scale(1,.5,1)}
  const m=new THREE.Group();m.add(new THREE.Mesh(geo,FILL),new THREE.LineSegments(new THREE.EdgesGeometry(geo),ed));
  if(F.fire&&random()<.3){const gl=new THREE.Mesh(GLOW_GEO,new THREE.MeshBasicMaterial({color:0xff6a20,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));gl.scale.setScalar(s*.35);m.add(gl)}
  m.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));scene.add(m);debris.push({a,rad,w:sqrt(GM/rad**3)*.85,r:s*.95,x:0,z:0,m,sp:[rnd(-.6,.6),rnd(-.6,.6)]})}
 updDebris(0)}

/* swap the world under the battle */
let skyBody=null,ringMesh=null,sunGlow=null,curArena='';
const texCache={},SKIRMISH_TEX=moon.material.map;
function setArena(n){const id=n&&n.deep?'deep':n?Object.keys(NODES).find(k=>NODES[k]===n)||'skirmish':'skirmish',A=ARENAS[id]||ARENAS.skirmish;if(id===curArena)return;curArena=id;
 MR=A.r;GM=1.2e6*A.g*(A.r/160)**.5;
 if(!texCache[id])texCache[id]=id==='skirmish'?SKIRMISH_TEX:paintBody(A,id.length*131+7);moon.material.map=texCache[id];moon.material.color.setHex({cloud:0x8a8a8a,ice:0xa8a8a8,haze:0xb4b4b4,earth:0xc8c8c8}[A.style]||0xffffff);moon.material.needsUpdate=true;
 moon.scale.set(MR/160*(A.lumpy?1.18:1),MR/160*(A.lumpy?.82:1),MR/160);atmo.scale.setScalar(MR/160*(1+A.ak*.3));atmo.material.color.setHex(A.atmo);atmo.material.opacity=min(.4,A.ak+.04);
 for(const g of GUIDES)scene.remove(g);GUIDES.length=0;[1.65,2.65,4,5.6].forEach((k,i)=>{const c=circle(MR*k,i?0x0e1a2c:0x152843);GUIDES.push(c);scene.add(c)});
 if(ringMesh){scene.remove(ringMesh);ringMesh=null}if(A.ring){const g=new THREE.TorusGeometry(MR*2,MR*.18,10,64),m=new THREE.Group();m.add(new THREE.Mesh(g,FILL),new THREE.LineSegments(new THREE.EdgesGeometry(g,25),new THREE.LineBasicMaterial({color:0x6f86a0})));m.rotation.x=PI/2;m.position.y=-70;ringMesh=m;scene.add(m)}
 if(skyBody){scene.remove(skyBody);skyBody=null}if(A.sky){const S2=SKY[A.sky],key='sky:'+A.sky;if(!texCache[key])texCache[key]=paintBody(S2,A.sky.length*97+3);
  const g=new THREE.Group(),sph=new THREE.Mesh(new THREE.SphereGeometry(S2.R,48,32),new THREE.MeshLambertMaterial({map:texCache[key],color:0x5c5c5c}));sph.rotation.z=.3;g.add(sph);
  if(S2.rings){const rg=new THREE.RingGeometry(S2.R*1.3,S2.R*2.2,96);const rm=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({color:0xd8c8a0,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}));rm.rotation.x=-PI/2+.5;g.add(rm)}
  g.position.set(2900,-3800-S2.R*.6,-2600);skyBody=g;scene.add(g)}
 if(sunGlow){scene.remove(sunGlow);sunGlow=null}if(A.sun){const m=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000),new THREE.MeshBasicMaterial({map:glowTex(),color:0xffd890,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(-2600,-3000,-1600);sunGlow=m;scene.add(m)}
 buildDebris(A.field)}
