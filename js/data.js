'use strict';
/* ---------- materials and models ---------- */
const FILL=new THREE.MeshLambertMaterial({color:0x0c1424,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
const CORE_FILL=new THREE.MeshBasicMaterial({color:0x14040a,transparent:true,opacity:.6,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
const GLOW_GEO=new THREE.SphereGeometry(1,12,8),FLAME_GEO=new THREE.CylinderGeometry(1,0,1,12,1,true);FLAME_GEO.rotateX(PI/2);FLAME_GEO.translate(0,0,-.5);
function extr(pts,h,bev){const sh=new THREE.Shape();pts.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:bev>0,bevelThickness:bev||0,bevelSize:bev||0,bevelSegments:1,steps:1});g.rotateX(-PI/2);g.translate(0,-h/2,0);return g}
function partGeo(p){const t=p[0].toLowerCase();let g;
 if(t==='b')g=new THREE.BoxGeometry(p[1],p[2],p[3]);
 else if(t==='x')g=extr(p[1],p[2],p[3]);
 else if(t==='c')g=new THREE.CylinderGeometry(p[1],p[2],p[3],p[7]||8,1);
 else if(t==='r'){g=new THREE.IcosahedronGeometry(1,0);g.scale(p[1],p[2],p[3])}
 else{const n=p[7]||4;g=new THREE.CylinderGeometry(p[1],p[2],p[3],n,1);if(n===4)g.rotateY(PI/4);g.rotateX(PI/2)}return g}
/* parts: [type,a,b,c,x,y,z,extra]. b box(w,h,len) | f tapered prism(rFront,rBack,len,sides) | c upright cylinder(rTop,rBot,h,sides) | x extruded hull(points[[x,z]],height,bevel)
   UPPER CASE = detail, drawn with dimmer edges | l light box(w,h,len,colour) | g engine glow(radius, flame, x, y, z) */
/* faction paint: a tinted hull, and two accent colours for painted plates and trim (part index 9: 'a' or 'b') */
const PAL={
 ares:{fill:0x3a1a12,acc:0xe8b04a,accFill:0x5a3410,acc2:0xff3a1e,acc2Fill:0x5c1208},
 morningstar:{fill:0x22172e,acc:0xb48cff,accFill:0x2e1f52,acc2:0xffe6a0,acc2Fill:0x4a3a18},
 kronos:{fill:0x1e2838,acc:0x3d8bd9,accFill:0x1c3a62,acc2:0xffcf3a,acc2Fill:0x4a3c0c},
 jovian:{fill:0x0e2e26,acc:0xffd040,accFill:0x4a3c08,acc2:0x9ff7ff,acc2Fill:0x123c44},
 terran:{fill:0x1a2440,acc:0xeef2fa,accFill:0x48546c,acc2:0xe04848,acc2Fill:0x4c1418},
 belt:{fill:0x30261a,acc:0xff7a30,accFill:0x5a2a10,acc2:0xd8d0b8,acc2Fill:0x3c3830}};
const MAT_CACHE={};
const fillMat=c=>MAT_CACHE['f'+c]||(MAT_CACHE['f'+c]=new THREE.MeshLambertMaterial({color:c,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));
const lineMat=c=>MAT_CACHE['l'+c]||(MAT_CACHE['l'+c]=new THREE.LineBasicMaterial({color:c}));
function buildModel(parts,col,engCol,pal,lv){if(engCol===undefined)engCol=col;const g=new THREE.Group(),em=new THREE.LineBasicMaterial({color:col}),ed=new THREE.LineBasicMaterial({color:new THREE.Color(col).multiplyScalar(.45)}),list=[],glows=[],flames=[];
 const hullFill=pal?fillMat(pal.fill):FILL;
 for(const p of parts){const t=p[0],pg=new THREE.Group();pg.position.set(p[4],p[5],p[6]);if(p[8])pg.rotation.y=p[8];g.add(pg);
  if(t==='l'){pg.add(new THREE.Mesh(new THREE.BoxGeometry(p[1],p[2],p[3]),new THREE.MeshBasicMaterial({color:p[7]||0xffffff})));continue}
  if(t==='g'){pg.position.set(p[3],p[4],p[5]);const m=new THREE.Mesh(GLOW_GEO,new THREE.MeshBasicMaterial({color:engCol,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.setScalar(p[1]);pg.add(m);glows.push({m,r:p[1]});
   if(p[2]){const f=new THREE.Mesh(FLAME_GEO,new THREE.MeshBasicMaterial({color:engCol,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));f.scale.set(p[1]*.85,p[1]*.85,4);pg.add(f);flames.push({m:f,r:p[1]})}continue}
  const geo=partGeo(p),ac=pal&&p[9],A=ac==='a'?[lv||pal.acc,pal.accFill]:ac==='b'?[pal.acc2,pal.acc2Fill]:null;
  pg.add(new THREE.Mesh(geo,A?fillMat(A[1]):hullFill),new THREE.LineSegments(new THREE.EdgesGeometry(geo,20),A?lineMat(A[0]):t===t.toLowerCase()?em:ed));list.push(pg)}
 return{g,list,em,ed,col:new THREE.Color(col),glows,flames}}
const mir=pts=>pts.map(([x,z])=>[-x,z]).reverse();
const WIN=0xbffcff,WARM=0xffc890;
const MODELS={
 player:[
  ['x',[[0,25],[3,21],[5.5,13],[7,4],[7.5,-8],[6.5,-17],[-6.5,-17],[-7.5,-8],[-7,4],[-5.5,13],[-3,21]],5.5,.7,0,0,0],
  ['x',[[0,15],[2.2,10],[3,-2],[2.6,-13],[-2.6,-13],[-3,-2],[-2.2,10]],2.2,.4,0,3.6,0],
  ['x',[[6.5,-16],[7.5,-19],[7.5,-27],[-7.5,-27],[-7.5,-19],[-6.5,-16]],6.5,.6,0,0,0],
  ['b',3.2,1.6,4,0,5.3,8],['l',2.6,.35,.5,0,5.4,10.1,WIN],
  ['f',2,3.1,4.5,-3.7,0,-29.3,12],['f',2,3.1,4.5,3.7,0,-29.3,12],
  ['B',5,.8,1.2,-10,0,-4],['B',5,.8,1.2,10,0,-4],['B',7,.3,9,-15.5,0,-4],['B',7,.3,9,15.5,0,-4],
  ['c',1.3,1.5,1.4,-6.2,3.2,6,8],['c',1.3,1.5,1.4,6.2,3.2,6,8],['B',.4,.4,2.6,-6.2,3.7,7.6],['B',.4,.4,2.6,6.2,3.7,7.6],['c',1.3,1.5,1.4,0,4.9,-12,8],['B',.4,.4,2.6,0,5.4,-10.4],
  ['B',2.6,.6,9,-4.6,3,-3],['B',2.6,.6,9,4.6,3,-3],['B',1.8,.5,6,-3.6,2.9,13],['B',1.8,.5,6,3.6,2.9,13],['B',.3,4,.3,2.4,6.4,-7],
  ['l',.35,.35,4,-7.6,.8,-2,WIN],['l',.35,.35,4,7.6,.8,-2,WIN],['l',.8,.5,.8,0,.9,24.6,0xffffff],
  ['g',2.3,1,-3.7,0,-31.6],['g',2.3,1,3.7,0,-31.6]],
 corvette:[
  ['x',[[0,11],[2,6],[3,-3],[2.4,-8],[-2.4,-8],[-3,-3],[-2,6]],2.8,.4,0,0,0],
  ['X',[[3,0],[8.5,-5],[8.5,-7],[2.6,-6]],.7,.2,0,0,0],['X',mir([[3,0],[8.5,-5],[8.5,-7],[2.6,-6]]),.7,.2,0,0,0],
  ['b',1.6,1,3,0,1.8,3],['l',1.2,.3,.5,0,2.4,4.6,WARM],['B',.5,.5,4,-1.7,1.5,5],['B',.5,.5,4,1.7,1.5,5],
  ['f',1,1.7,2.4,0,0,-9.4,10],['g',1.5,1,0,0,-10.8]],
 frigate:[
  ['x',[[0,16],[3,10],[4.2,0],[4,-11],[-4,-11],[-4.2,0],[-3,10]],4,.5,0,0,0],
  ['x',[[5.5,6],[8,4],[8.5,-9],[6.5,-12],[5,-10],[5,4]],3,.4,0,0,0],['x',mir([[5.5,6],[8,4],[8.5,-9],[6.5,-12],[5,-10],[5,4]]),3,.4,0,0,0],
  ['B',2,1,3,-5,0,-2],['B',2,1,3,5,0,-2],['b',3,1.6,4,0,3,4],['l',2.4,.3,.4,0,3.6,6.1,WARM],
  ['B',1.6,.4,5,-6.8,1.9,-2],['B',1.6,.4,5,6.8,1.9,-2],
  ['f',1.2,2,3,-2,0,-12.4,10],['f',1.2,2,3,2,0,-12.4,10],['F',.9,1.4,2,-7,0,-13,8],['F',.9,1.4,2,7,0,-13,8],
  ['g',1.7,1,-2,0,-14.2],['g',1.7,1,2,0,-14.2]],
 destroyer:[
  ['x',[[0,20],[2.6,15],[3.8,4],[4.4,-10],[6,-15],[6,-21],[-6,-21],[-6,-15],[-4.4,-10],[-3.8,4],[-2.6,15]],5,.6,0,0,0],
  ['b',2,2,20,0,3.6,10],['b',3.2,2.6,2.2,0,3.6,21],['B',3,2.8,.8,0,3.6,4],['B',3,2.8,.8,0,3.6,9],['B',3,2.8,.8,0,3.6,14],
  ['x',[[0,2],[2,0],[2,-5],[-2,-5],[-2,0]],3,.3,0,4,-6],['l',2,.3,.4,0,5.7,-3.8,WARM],
  ['X',[[4.4,-9],[11,-15],[11,-18],[5.5,-17]],.8,.2,0,0,0],['X',mir([[4.4,-9],[11,-15],[11,-18],[5.5,-17]]),.8,.2,0,0,0],
  ['f',1.3,2.2,3.4,-3.4,0,-22.7,10],['f',1.3,2.2,3.4,0,0,-22.7,10],['f',1.3,2.2,3.4,3.4,0,-22.7,10],
  ['g',1.8,1,-3.4,0,-24.6],['g',1.8,1,0,0,-24.6],['g',1.8,1,3.4,0,-24.6]],
 cruiser:[
  ['x',[[0,31],[5,25],[8.5,13],[9.5,-6],[9,-22],[-9,-22],[-9.5,-6],[-8.5,13],[-5,25]],8,.8,0,0,0],
  ['x',[[9.5,12],[13,10],[13.5,-12],[9.5,-15]],5,.5,0,0,0],['x',mir([[9.5,12],[13,10],[13.5,-12],[9.5,-15]]),5,.5,0,0,0],
  ['x',[[0,8],[3.5,4],[3.5,-10],[-3.5,-10],[-3.5,4]],4,.4,0,6,0],['b',5,2,4,0,9,0],['l',4,.35,.5,0,9.6,2.1,WARM],
  ['c',1.8,2,1.4,-11.5,3,7,8],['c',1.8,2,1.4,-11.5,3,-1,8],['c',1.8,2,1.4,-11.5,3,-9,8],['c',1.8,2,1.4,11.5,3,7,8],['c',1.8,2,1.4,11.5,3,-1,8],['c',1.8,2,1.4,11.5,3,-9,8],
  ['B',4,.5,.5,-13.6,3.5,7],['B',4,.5,.5,-13.6,3.5,-1],['B',4,.5,.5,-13.6,3.5,-9],['B',4,.5,.5,13.6,3.5,7],['B',4,.5,.5,13.6,3.5,-1],['B',4,.5,.5,13.6,3.5,-9],
  ['b',17,7,6,0,0,-25],['B',5,.6,1,-14.5,0,-14],['B',5,.6,1,14.5,0,-14],['B',6,.3,10,-18,0,-14],['B',6,.3,10,18,0,-14],
  ['f',1.6,2.6,4,-6,0,-30,10],['f',1.6,2.6,4,-2,0,-30,10],['f',1.6,2.6,4,2,0,-30,10],['f',1.6,2.6,4,6,0,-30,10],
  ['l',.35,.35,10,-10,1.5,4,WARM],['l',.35,.35,10,10,1.5,4,WARM],
  ['g',2.2,1,-6,0,-32.4],['g',2.2,1,-2,0,-32.4],['g',2.2,1,2,0,-32.4],['g',2.2,1,6,0,-32.4]],
 arsenal:[
  ['x',[[0,18],[3,12],[4,-12],[-4,-12],[-3,12]],5,.5,0,0,0],
  ['b',4.4,3.4,20,-7,.6,-1],['b',4.4,3.4,20,7,.6,-1],['B',2,1,3,-4.6,0,4],['B',2,1,3,4.6,0,4],
  ['l',3.6,.25,.4,-7,2.4,8.6,0xff8a40],['l',3.6,.25,.4,-7,2.4,4.6,0xff8a40],['l',3.6,.25,.4,-7,2.4,.6,0xff8a40],['l',3.6,.25,.4,7,2.4,8.6,0xff8a40],['l',3.6,.25,.4,7,2.4,4.6,0xff8a40],['l',3.6,.25,.4,7,2.4,.6,0xff8a40],
  ['b',2.6,1.4,3.6,0,3,6],['l',2,.3,.4,0,3.6,7.9,WARM],
  ['f',1.3,2.1,3,-1.8,0,-13.4,10],['f',1.3,2.1,3,1.8,0,-13.4,10],['g',1.6,1,-1.8,0,-15],['g',1.6,1,1.8,0,-15]],
 drone:[['f',.5,5,10,0,0,1,3],['B',10,.5,2,0,0,-2],['g',1.2,1,0,0,-4.5]]
};
const CLS={
 player:{name:'Your cruiser',hp:420,r:17,thrust:150,rev:85,strafe:72,rot:2.5},
 corvette:{name:'Corvette',hp:40,r:9,acc:180,max:275,rot:3.4,range:210,scrap:10,w:{ac:{every:1.9,n:5,dmg:5}}},
 frigate:{name:'Frigate',hp:100,r:14,acc:115,max:205,rot:2.3,range:440,scrap:25,w:{ac:{every:2.6,n:4,dmg:6},ms:{every:6,n:3,dmg:13}}},
 destroyer:{name:'Destroyer',hp:210,r:19,acc:85,max:170,rot:1.5,range:640,scrap:50,w:{rail:{every:5.5,dmg:42}},pdc:1},
 cruiser:{name:'Cruiser',hp:480,r:28,acc:58,max:130,rot:.95,range:400,scrap:120,w:{broad:{every:4.6,n:6,dmg:15},ms:{every:8.5,n:4,dmg:13}},pdc:1,big:1},
 arsenal:{name:'Arsenal ship',hp:140,r:17,acc:75,max:160,rot:1.4,range:820,scrap:40,w:{ms:{every:7,n:8,dmg:8}},swarm:1},
 drone:{name:'Saw drone',hp:20,r:7,acc:220,max:300,rot:4,range:120,scrap:6,w:{ac:{every:2,n:3,dmg:3}},col:C.saw},
 saw:{name:'BUZZSAW Saw Core',hp:1400,r:44,acc:45,max:95,rot:1,range:430,scrap:500,col:C.saw,pdc:1}
};
/* ---------- factions: colours from the ship styles canvas, hull style, doctrine ---------- */
const HOSTILE_ENG=0xff8a3a;
const FACTIONS={
 terran:{name:'Terran Commonwealth',adj:'Terran',col:0x7f9cd0,css:'#8fa8d6',st:{sx:1.2,sy:1.5,sz:.9},
  tip:'Armoured brawlers that close fast and fight point-blank, and they ram. Keep your distance and use the moon.',
  hp:1.15,acc:1.2,max:1.1,rot:1,range:.55,ram:1.5,addAc:{every:2.4,n:4,dmg:3.5},acN:1,broadEvery:1.05,msN:-1},
 ares:{name:'Ares Hegemony',adj:'Ares',col:0xe8582e,css:'#e8582e',st:{sx:.82,sy:1.15,sz:1.12},
  tip:'Lean railgun spears that hit hard from long range. Watch for the red aim lines and dodge the shot.',
  hp:1.05,acc:.85,max:.9,rot:.9,range:1.2,railDmg:1,railEvery:1.05,broadEvery:1.5,addRail:{frigate:{every:7.5,dmg:20},cruiser:{every:8,dmg:40}},dropMs:1},
 jovian:{name:'Jovian 4 Federation',adj:'Jovian',col:0x3ccf7e,css:'#46d688',st:{sx:1.35,sy:1.25,sz:.95},
  tip:'Broad launch-cell hulls that flood the sky with missiles. Let your PDCs work and kill the launchers first.',
  hp:.9,acc:1,max:1,rot:1,range:1.15,msMul:1.5,msEvery:.85,addMs:{every:8,n:2,dmg:10},acDmg:.8},
 morningstar:{name:'Morningstar Network',adj:'Morningstar',col:0xd9b46a,css:'#d9b46a',st:{sx:.95,sy:.7,sz:1.05},cold:1,
  tip:'Cold-running ambushers. They fade off your sensors at range and strike from every side. Fight them close.',
  hp:.85,acc:1.1,max:1.05,rot:1.1,range:1,acDmg:1.0,stealth:1},
 kronos:{name:'Kronos Defence Group',adj:'Kronos',col:0xc9d3e0,css:'#c9d3e0',st:{sx:1,sy:1.05,sz:1},
  tip:'Mercenaries with point defence on every hull. Badly hurt ships may break contract and run: let them go or finish them.',
  hp:1,acc:1,max:1,rot:1,range:1,allPdc:1,scrapMul:1.5,breaks:1},
 belt:{name:'Belt Free Clans',adj:'Belt',col:0xb6ef4a,css:'#b6ef4a',st:{sx:1.35,sy:1.55,sz:.85},
  tip:'Fast salvage raiders with mass drivers. Every hit strips scrap from you, so kill them to take it back.',
  hp:.85,acc:1.3,max:1.25,rot:1.2,range:.8,md:{every:4.2,dmg:16},thief:1}
};
const FAC_IDS=Object.keys(FACTIONS);
function styleParts(parts,st){if(!st)return parts;const{sx,sy,sz}=st,rxy=(sx+sy)/2,rxz=(sx+sz)/2;
 return parts.map(p=>{const t=p[0],q=p.slice();
  if(t==='g'){q[1]=p[1]*rxy;q[3]=p[3]*sx;q[4]=p[4]*sy;q[5]=p[5]*sz;return q}
  q[4]=p[4]*sx;q[5]=p[5]*sy;q[6]=p[6]*sz;const l=t.toLowerCase();
  if(l==='x'){q[1]=p[1].map(([x,z])=>[x*sx,z*sz]);q[2]=p[2]*sy}
  else if(l==='b'||l==='l'){q[1]=p[1]*sx;q[2]=p[2]*sy;q[3]=p[3]*sz}
  else if(l==='f'){q[1]=p[1]*rxy;q[2]=p[2]*rxy;q[3]=p[3]*sz}
  else if(l==='c'){q[1]=p[1]*rxz;q[2]=p[2]*rxz;q[3]=p[3]*sy}
  return q})}
/* signature parts, placed from the main hull's bounds */
function factionExtras(fid,parts){const hull=parts[0],pts=hull[1],h=hull[2],top=h/2;let nose=-1e9,tail=1e9,hw=0;for(const[x,z]of pts){nose=max(nose,z);tail=min(tail,z);hw=max(hw,abs(x))}const L=nose-tail,e=[];
 if(fid==='ares'){const bl=L*.82,bw=max(.9,hw*.16);e.push(['B',bw,bw,bl,0,top+bw*.6,nose-bl/2+L*.06],['b',bw*2.4,bw*1.6,L*.16,0,top+bw*.8,nose-bl+L*.1],['l',bw*.7,bw*.7,.6,0,top+bw*.6,nose+L*.06+.3,0xffd2b0]);
  for(const s of[-1,1])e.push(['l',.3,.3,L*.42,s*hw*.62,top+.15,tail+L*.45,0xff6a3c])}
 else if(fid==='terran'){e.push(['X',[[0,nose+L*.12],[hw*.85,nose-L*.12],[hw*.6,nose-L*.2],[-hw*.6,nose-L*.2],[-hw*.85,nose-L*.12]],h*.75,.3,0,0,0]);
  for(const s of[-1,1])e.push(['B',.7,h*.75,L*.5,s*(hw*.86+.35),0,tail+L*.48]);
  const tz=tail+L*.62,tr=max(1.2,hw*.22);e.push(['c',tr,tr*1.15,1.2,0,top+.6,tz,8],['B',.4,.4,tr*2.2,-tr*.3,top+1,tz+tr*1.3],['B',.4,.4,tr*2.2,tr*.3,top+1,tz+tr*1.3],['l',L*.06+.6,.3,.4,0,top+.2,nose-L*.3,0xffc890])}
 else if(fid==='jovian'){const cw=max(1.2,hw*.42),cl=L*.5,cz=tail+L*.42;
  for(const s of[-1,1]){const cx=s*(hw*.78+cw*.5);e.push(['b',cw,h*.95,cl,cx,0,cz]);for(let i=0;i<3;i++)e.push(['l',cw*.8,.25,.35,cx,h*.48+.1,cz+cl*(.32-i*.3),0xb8fff0])}}
 else if(fid==='morningstar'){for(const s of[-1,1])e.push(['l',.25,.25,L*.7,s*hw*.9,top+.1,tail+L*.5,0xffe2a0],['B',hw*.5,.15,L*.2,s*hw*1.2,0,tail+L*.22]);
  e.push(['X',[[0,nose-L*.12],[hw*.55,tail+L*.48],[0,tail+L*.14],[-hw*.55,tail+L*.48]],.6,.1,0,top+.3,0],['l',.5,.3,.5,0,top+.7,nose-L*.2,0xffe2a0])}
 else if(fid==='kronos'){const liv=S.livery||0x3d8bd9;for(const s of[-1,1])for(const zz of[.3,.62])e.push(['B',hw*.32,h*.5,L*.13,s*(hw+hw*.12),0,tail+L*zz]);
  e.push(['l',hw*1.6,.3,L*.07,0,top+.1,tail+L*.72,liv],['l',hw*1.6,.3,L*.04,0,top+.1,tail+L*.6,liv],['c',hw*.22,hw*.28,.9,0,top+.45,tail+L*.4,8])}
 else if(fid==='belt'){for(const s of[-1,1])e.push(['c',hw*.45*rnd(.8,1.2),hw*.6*rnd(.8,1.2),h*rnd(.7,1),s*hw*.75,0,tail+L*rnd(.45,.7),5]);
  e.push(['C',hw*.4,hw*.55,h*.6,hw*.25,top*.6,nose-L*.28,6],['B',.9,.9,L*.95,hw*.45,top+.6,tail+L*.62],['B',.25,h*1.5,.25,-hw*.5,top+h*.75,tail+L*.25],['l',.15,h*.8,L*.16,-hw*.5,top+h*1.05,tail+L*.17,0xc4572a])}
 return e}
const RAIL={spinal:{name:'Spinal railgun',dmg:72,cd:1.35,pierce:2,recoil:14,w:4.4,shake:3},rapid:{name:'Rapid rail',dmg:30,cd:.5,pierce:1,recoil:5,w:2.5,shake:1.2}};
const MSL={hornet:{name:'Hornet missiles',salvo:4,mag:24,dmg:24,spd:520,acc:900,turn:4.2,hp:1,size:1,col:[.55,.95,1]},
 swarm:{name:'Swarm rockets',salvo:8,mag:48,dmg:11,spd:560,acc:1000,turn:5,hp:1,size:1,col:[.7,1,.95]},
 torpedo:{name:'Heavy torpedoes',salvo:2,mag:8,dmg:90,spd:330,acc:520,turn:2.2,hp:3,size:2,col:[.85,.9,1]}};
let WAVES=[
 {name:'Picket line',f:'belt',alt:'terran',g:{corvette:3}},
 {name:'Hunting pack',f:'terran',alt:'belt',g:{corvette:5}},
 {name:'Frigate screen',f:'kronos',alt:'jovian',g:{frigate:2,corvette:2}},
 {name:'Missile swarm',f:'jovian',alt:'kronos',g:{arsenal:2,corvette:2}},
 {name:'Destroyer escort',f:'morningstar',alt:'ares',g:{destroyer:1,frigate:2}},
 {name:'Twin lances',f:'ares',alt:'morningstar',g:{destroyer:2,corvette:3}},
 {name:'Missile storm',f:'jovian',alt:'kronos',g:{arsenal:3,frigate:1}},
 {name:'Capital ship',f:'terran',alt:'belt',g:{cruiser:1,corvette:2}},
 {name:'Spear group',f:'ares',alt:'terran',g:{cruiser:1,destroyer:1,frigate:1}},
 {name:'BUZZSAW',g:{saw:1},boss:1}
];
const SKIRMISH_WAVES=WAVES;

