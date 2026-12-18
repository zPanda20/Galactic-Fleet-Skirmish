'use strict';
const $=i=>document.getElementById(i);
const {sin,cos,atan2,hypot,sqrt,abs,min,max,random,PI}=Math,TAU=PI*2;
const rnd=(a,b)=>a+random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
let GM=1.2e6,MR=160;const ARENA=1750;
const C={player:0x49e8ff,enemy:0xff6b2c,saw:0xff2850,debris:0x3f5679};
const PC={cy:[.3,.9,1],white:[1,1,1],fire:[1,.5,.13],ember:[1,.3,.1],red:[1,.13,.3],yel:[1,.9,.55],dust:[.35,.42,.55]};

if(typeof THREE==='undefined'){$('nogl').classList.add('on');$('s-title').classList.remove('on');throw new Error('three missing')}

/* ---------- renderer ---------- */
const cv=$('c'),ov=$('ov'),g2=ov.getContext('2d');
let R;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){$('nogl').classList.add('on');$('s-title').classList.remove('on');throw e}
const COARSE=!!(window.matchMedia&&matchMedia('(pointer: coarse)').matches);const PR=min(devicePixelRatio||1,COARSE?1.3:1.75);R.setPixelRatio(PR);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x02040a);
const cam=new THREE.PerspectiveCamera(50,1,1,40000);
scene.add(new THREE.AmbientLight(0x7080a0,.3));
const sun=new THREE.DirectionalLight(0xfff4e8,1.35);sun.position.set(-1,.55,.35);scene.add(sun);
let comp=null,bloom=null;
try{comp=new THREE.EffectComposer(R);comp.addPass(new THREE.RenderPass(scene,cam));bloom=new THREE.UnrealBloomPass(new THREE.Vector2(256,256),1.1,.55,.3);comp.addPass(bloom)}catch(e){comp=null;bloom=null}
let W=1,H=1;
function resize(){W=innerWidth;H=innerHeight;R.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix();if(comp)comp.setSize(W,H);if(typeof HUDK!=='undefined'&&HUDK)hudScale();ov.width=W*PR;ov.height=H*PR;ov.style.width=W+'px';ov.style.height=H+'px';g2.setTransform(PR,0,0,PR,0,0)}
addEventListener('resize',resize);resize();

/* ---------- backdrop: stars, nebula, moon, guides ---------- */
{const n=4200,p=new Float32Array(n*3),c=new Float32Array(n*3);
for(let i=0;i<n;i++){p[i*3]=rnd(-12000,12000);p[i*3+1]=rnd(-3500,-600);p[i*3+2]=rnd(-12000,12000);const b=rnd(.2,1)**1.6,t=random();c[i*3]=b*(t<.15?.75:1);c[i*3+1]=b*(t<.15?.85:t>.9?.85:1);c[i*3+2]=b*(t>.9?.7:1)}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));
scene.add(new THREE.Points(g,new THREE.PointsMaterial({size:1.7,sizeAttenuation:false,vertexColors:true,depthWrite:false})))}
function glowTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),gr=x.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'rgba(255,255,255,.5)');gr.addColorStop(.45,'rgba(255,255,255,.15)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)}
{const tex=glowTex();[[-3000,-2600,0x0c5d7a,9000],[3600,3000,0x5a1548,8000],[600,-5600,0x12305a,7000]].forEach(([x,z,col,s])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:tex,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(x,-3800,z);scene.add(m)})}
function moonTex(){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#4a4f59';x.fillRect(0,0,1024,512);
for(let i=0;i<40;i++){x.fillStyle=`rgba(18,20,28,${rnd(.08,.22)})`;x.beginPath();x.ellipse(rnd(0,1024),rnd(60,450),rnd(40,160),rnd(25,90),0,0,TAU);x.fill()}
for(let i=0;i<1800;i++){const r=random()**3*30+1;x.beginPath();x.arc(rnd(0,1024),rnd(0,512),r,0,TAU);x.fillStyle=`rgba(10,12,18,${rnd(.05,.2)})`;x.fill();x.strokeStyle=`rgba(190,200,215,${rnd(.06,.28)})`;x.stroke()}
return new THREE.CanvasTexture(c)}
const moon=new THREE.Mesh(new THREE.SphereGeometry(MR,64,40),new THREE.MeshLambertMaterial({map:moonTex()}));scene.add(moon);
const atmo=new THREE.Mesh(new THREE.SphereGeometry(MR*1.07,48,32),new THREE.MeshBasicMaterial({color:0x1e74c8,transparent:true,opacity:.14,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(atmo);
function circle(r,col,y=-3){const pts=[];for(let k=0;k<=160;k++){const a=k/160*TAU;pts.push(new THREE.Vector3(cos(a)*r,y,sin(a)*r))}return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:col}))}
const GUIDES=[260,420,640,900].map((r,i)=>{const c=circle(r,i?0x0e1a2c:0x152843);scene.add(c);return c});
scene.add(circle(ARENA,0x3a1020));

