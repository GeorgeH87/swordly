// --- Instanzen-Stapel: viele gleiche Objekte in wenigen Draw-Calls
const _p=new THREE.Object3D(),_c=new THREE.Object3D(),_m=new THREE.Matrix4();_p.rotation.order=_c.rotation.order='YXZ';
class Batch{
  constructor(){this.m=new Map();}
  putM(geo,mt,m,col){const k=geo.uuid+mt.uuid;let b=this.m.get(k);if(!b){b={geo,mt,list:[]};this.m.set(k,b);}b.list.push({m:m.clone(),col});}
  put(geo,mt,s,p,r,col){_c.position.set(p[0],p[1],p[2]);_c.rotation.set(r?r[0]:0,r?r[1]:0,r?r[2]:0);_c.scale.set(s[0],s[1],s[2]);_c.updateMatrix();this.putM(geo,mt,_c.matrix,col);}
  base(x,y,z,yaw=0,sc=1,tilt=0,roll=0){_p.position.set(x,y,z);_p.rotation.set(tilt,yaw,roll);_p.scale.setScalar(sc);_p.updateMatrix();}
  rel(geo,mt,s,p,r,col){_c.position.set(p[0],p[1],p[2]);_c.rotation.set(r?r[0]:0,r?r[1]:0,r?r[2]:0);_c.scale.set(s[0],s[1],s[2]);_c.updateMatrix();
    this.putM(geo,mt,_m.multiplyMatrices(_p.matrix,_c.matrix),col);}
  build(group,shadow=true){const c=new THREE.Color();for(const b of this.m.values()){const im=new THREE.InstancedMesh(b.geo,b.mt,b.list.length);
    const hasCol=b.list.some(i=>i.col!=null);b.list.forEach((it,i)=>{im.setMatrixAt(i,it.m);if(hasCol){c.setHex(it.col??0xffffff);im.setColorAt(i,c);}});
    im.castShadow=shadow;im.receiveShadow=true;im.frustumCulled=false;group.add(im);}}
}
const tallOK=(x,z,h)=>z<R*0.4||h<(z-18)*1.14+0.5;
const ringPos=(r0,r1,ok)=>{for(let i=0;i<30;i++){const a=rand(0,Math.PI*2),r=rand(r0,r1),x=Math.sin(a)*r,z=Math.cos(a)*r;if(!ok||ok(x,z))return[x,z,a];}return[0,r1,0];};

// --- Licht, Feuer, Rauch, Partikel, Himmel
const plights=[];for(let i=0;i<4;i++){const l=new THREE.PointLight(0xff8a3a,0,18,2);scene.add(l);plights.push(l);}
function claimLight(x,y,z,col,int,flick=true){if(bx.lights.length<plights.length)bx.lights.push({x,y,z,col,int,fl:flick});}
const FM={o:new THREE.MeshBasicMaterial({color:0xff5a14,transparent:true,opacity:0.85,toneMapped:false,depthWrite:false}),i:new THREE.MeshBasicMaterial({color:0xffd04a,toneMapped:false}),
  glow:new THREE.SpriteMaterial({map:dotTex,color:0xff7a2a,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0.5,toneMapped:false})};
function addFire(x,y,z,s=1,light=false,lint=2.4){const g=new THREE.Group();g.position.set(x,y,z);const o=new THREE.Mesh(G.cone,FM.o),i=new THREE.Mesh(G.cone,FM.i),gl=new THREE.Sprite(FM.glow);
  gl.scale.setScalar(s*2.8);gl.position.y=s*0.45;g.add(o,i,gl);bx.group.add(g);bx.flames.push({o,i,s,ph:rand(0,9)});if(light)claimLight(x,y+s*0.8,z,0xff7a2a,lint);return g;}
const smokes=[];for(let i=0;i<56;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,color:0x555555,transparent:true,depthWrite:false,opacity:0}));sp.visible=false;scene.add(sp);smokes.push({sp,life:0,max:1});}
function emitSmoke(e){const p=smokes.find(s=>s.life<=0);if(!p)return;p.life=p.max=rand(3,5)*e.k;p.sp.position.set(e.x+rand(-.4,.4),e.y,e.z+rand(-.4,.4));
  p.v=rand(0.9,1.5)*e.k;p.s0=e.s;p.dx=rand(0.2,0.7);p.sp.material.color.setHex(e.c);p.sp.visible=true;}
const AMB_N=420,ambPos=new Float32Array(AMB_N*3),ambVel=new Float32Array(AMB_N*3),ambGeo=new THREE.BufferGeometry();ambGeo.setAttribute('position',new THREE.BufferAttribute(ambPos,3));
const ambMat=new THREE.PointsMaterial({size:0.16,map:dotTex,transparent:true,depthWrite:false,toneMapped:false});const amb=new THREE.Points(ambGeo,ambMat);amb.frustumCulled=false;scene.add(amb);
const AMB={snow:{c:0xffffff,s:0.17,o:0.95,v:()=>[rand(-.3,.3),rand(-1.7,-0.8),rand(-.3,.3)]},embers:{c:0xff8a30,s:0.13,add:1,o:1,v:()=>[rand(-.5,.5),rand(0.6,1.8),rand(-.5,.5)]},
  dust:{c:0xe8d2a6,s:0.11,o:0.55,v:()=>[rand(1.2,2.6),rand(-.1,.15),rand(-.4,.4)]},pollen:{c:0xf6f0b0,s:0.09,add:1,o:0.8,v:()=>[rand(-.3,.3),rand(-.12,.2),rand(-.3,.3)]},
  wisps:{c:0x7dffb0,s:0.2,add:1,o:0.75,v:()=>[rand(-.4,.4),rand(-.1,.3),rand(-.4,.4)]}};
function setAmbient(t){amb.visible=!!t;if(!t)return;const c=AMB[t];ambMat.color.setHex(c.c);ambMat.size=c.s;ambMat.opacity=c.o;ambMat.blending=c.add?THREE.AdditiveBlending:THREE.NormalBlending;ambMat.needsUpdate=true;
  const p=P.e?P.e.pos:new V3();for(let i=0;i<AMB_N;i++){ambPos[i*3]=p.x+rand(-26,26);ambPos[i*3+1]=rand(0,14);ambPos[i*3+2]=p.z+rand(-26,26);const v=c.v();ambVel.set(v,i*3);}ambGeo.attributes.position.needsUpdate=true;}
const skyMat=new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false});
const sky=new THREE.Mesh(new THREE.SphereGeometry(170,32,16),skyMat);sky.renderOrder=-1;scene.add(sky);
const moon=new THREE.Group();moon.add(new THREE.Mesh(new THREE.SphereGeometry(7,24,16),new THREE.MeshBasicMaterial({color:0xe8eeff,fog:false,toneMapped:false})));
const moonGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:0x8fa8ff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false,opacity:0.6}));moonGlow.scale.setScalar(55);moon.add(moonGlow);
moon.position.set(55,75,-110);sky.add(moon);
function setSky(top,hor){if(skyMat.map)skyMat.map.dispose();const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,256);
  g.addColorStop(0,top);g.addColorStop(0.47,hor);g.addColorStop(0.53,hor);g.addColorStop(1,hor);x.fillStyle=g;x.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;skyMat.map=t;skyMat.needsUpdate=true;}

function makeGround(gc,grep,fc,frep){const gm=em(0xffffff,{map:tex(gc,grep),roughness:1});const g=new THREE.Mesh(new THREE.CircleGeometry(110,48),gm);g.rotation.x=-Math.PI/2;g.receiveShadow=true;bx.group.add(g);
  const fm=em(0xffffff,{map:tex(fc,frep),roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});const f=new THREE.Mesh(new THREE.CircleGeometry(R+0.6,72),fm);
  f.rotation.x=-Math.PI/2;f.position.y=0.01;f.receiveShadow=true;bx.group.add(f);return{gm,fm};}
function flatDisc(r,m,x,z,y=0.03){const d=new THREE.Mesh(new THREE.CircleGeometry(r,32),m);d.rotation.x=-Math.PI/2;d.position.set(x,y,z);d.receiveShadow=true;bx.group.add(d);return d;}

// --- Bausteine
function palm(B,x,z,h,m){const lean=rand(0.05,0.22);B.base(x,0,z,rand(0,Math.PI*2));const n=6,seg=h/n;
  for(let k=0;k<n;k++){const t=(k+0.5)/n;B.rel(G.cyl6,m.trunk,[0.2-0.06*t,seg*1.06,0.2-0.06*t],[0,(k+0.5)*seg,lean*t*t*h],[Math.atan(2*lean*t),0,0]);}
  const top=[0,h,lean*h];for(let i=0;i<9;i++)B.rel(G.frond,m.leaf,[0.9,rand(2.3,3.1),1],top,[rand(1.75,2.2),i/9*Math.PI*2+rand(-.2,.2),0]);
  for(let i=0;i<3;i++)B.rel(G.sph,m.nut,[0.13,0.13,0.13],[rand(-.2,.2),h-0.15,lean*h+rand(-.2,.2)]);}
function cactus(B,x,z,h,m){B.base(x,0,z,rand(0,6));B.rel(G.cyl,m,[0.26,h,0.26],[0,h/2,0]);B.rel(G.sph,m,[0.26,0.26,0.26],[0,h,0]);
  const arms=randi(0,2);for(let i=0;i<arms;i++){const sd=i?-1:1,ay=rand(h*0.35,h*0.6),al=rand(0.6,1.2);B.rel(G.cyl,m,[0.16,0.5,0.16],[sd*0.42,ay,0],[0,0,Math.PI/2]);
    B.rel(G.cyl,m,[0.16,al,0.16],[sd*0.62,ay+al/2,0]);B.rel(G.sph,m,[0.16,0.16,0.16],[sd*0.62,ay+al,0]);}}
function branchTree(B,x,z,h,bark,leaf){B.base(x,0,z,rand(0,6),1,rand(-.06,.06));B.rel(G.cyl6,bark,[0.22,h,0.22],[0,h/2,0]);
  for(let i=0;i<5;i++){const p=rand(0.5,1.1),y=rand(0.2,0.4)*Math.PI*2+i*1.3,len=rand(1,2.2),hy=h*rand(0.55,0.95);
    B.rel(G.cyl6,bark,[0.07,len,0.07],[Math.sin(y)*Math.sin(p)*len/2,hy+Math.cos(p)*len/2,Math.cos(y)*Math.sin(p)*len/2],[p,y,0]);}
  if(leaf)for(let i=0;i<3;i++)B.rel(G.sphLow,leaf,[rand(1.3,2),rand(1,1.4),rand(1.3,2)],[rand(-.8,.8),h+rand(-.3,.6),rand(-.8,.8)]);}
function pine(B,x,z,h,m){B.base(x,0,z,rand(0,6));B.rel(G.cyl6,m.trunk,[0.18,h*0.35,0.18],[0,h*0.17,0]);const pm=Math.random()<.5?m.pine:m.pine2;
  for(let k=0;k<3;k++){const y=h*(0.22+k*0.22),r=h*(0.3-k*0.07),hh=h*(0.42-k*0.05);B.rel(G.cone8,pm,[r,hh,r],[0,y+hh/2,0]);if(m.snow)B.rel(G.cone8,m.snow,[r*0.72,hh*0.42,r*0.72],[0,y+hh*0.8,0]);}}
function rock(B,x,z,s,m,y=0.25){B.put(G.rock,m,[s*rand(0.8,1.5),s*rand(0.5,1.0),s*rand(0.8,1.4)],[x,s*y,z],[rand(0,3),rand(0,3),rand(0,3)]);}
function hut(B,x,z,yaw,kind,m){B.base(x,0,z,yaw,rand(0.9,1.15));
  if(kind==='ruin'){B.rel(G.box,m.charW,[2.6,rand(0.6,1.3),0.2],[0,0.4,1.2],[0,0,rand(-.1,.1)]);B.rel(G.box,m.charW,[0.2,rand(0.9,1.6),2.4],[-1.2,0.6,0]);B.rel(G.box,m.charW,[0.2,0.5,2.4],[1.2,0.25,0]);
    for(let k=0;k<4;k++)B.rel(G.box,m.char,[0.15,0.15,rand(1.8,2.8)],[rand(-1,1),rand(0.3,1.2),rand(-.8,.8)],[rand(-.6,.6),rand(0,3),rand(-.6,.6)]);
    bx.emit.push({x,y:1,z,rate:0.8,t:rand(0,1),s:1.6,c:0x3a3a3a,k:0.8});return;}
  const burn=kind==='burn';B.rel(G.box,burn?m.charW:m.wall,[2.6,1.9,2.4],[0,0.95,0]);B.rel(G.box,m.dark,[0.7,1.3,0.06],[0,0.65,1.21]);B.rel(G.box,m.dark,[0.5,0.45,0.06],[0.8,1.2,1.21]);
  B.rel(G.cone4,burn?m.char:m.thatch,[2.3,1.6,2.1],[0,2.7,0],[0,Math.PI/4,0]);
  for(const sx of[-1.3,1.3])for(const sz of[-1.2,1.2])B.rel(G.box,m.wood,[0.16,1.95,0.16],[sx,0.97,sz]);
  if(burn){addFire(x,2.1,z,1.9,true,3.2);addFire(x+rand(-1,1),0.8,z+rand(-1,1),1.1);bx.emit.push({x,y:3.6,z,rate:0.32,t:rand(0,1),s:2.4,c:0x262626,k:1.25});}}

