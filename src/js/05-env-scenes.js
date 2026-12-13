// --- Die Schauplätze
function buildColosseum(B){
  makeGround(cv(512,PAINT.sand),26,cv(512,PAINT.arena),5);
  const pod=new THREE.Mesh(new THREE.CylinderGeometry(R+1.5,R+1.5,2.2,80,1,true),em(0xffffff,{map:tex(cv(512,(x,s)=>PAINT.bricks(x,s,'#cbb894','#9a8a6c')),44,0.6),side:THREE.DoubleSide}));
  pod.position.y=1.1;pod.receiveShadow=true;bx.group.add(pod);
  const marble=em(0xffffff,{map:tex(cv(512,PAINT.marble),10,1),roughness:.5});
  const led=new THREE.Mesh(new THREE.RingGeometry(R+1.4,R+2.5,80),marble);led.rotation.x=-Math.PI/2;led.position.y=2.2;led.receiveShadow=true;bx.group.add(led);
  const pts=[new THREE.Vector2(R+2.5,2.2)];for(let i=1;i<=10;i++){const r0=R+2.5+(i-1)*1.1,y=2.2+i*0.75;pts.push(new THREE.Vector2(r0,y),new THREE.Vector2(r0+1.1,y));}pts.push(new THREE.Vector2(R+14.5,9.7));
  const st=new THREE.Mesh(new THREE.LatheGeometry(pts,96),em(0xffffff,{map:tex(cv(512,(x,s)=>PAINT.stone(x,s,'#bfae90')),60,8),side:THREE.DoubleSide}));st.receiveShadow=true;bx.group.add(st);
  const fac=new THREE.Mesh(new THREE.CylinderGeometry(R+14.5,R+14.5,13,96,1,true),em(0xffffff,{map:tex(cv(512,PAINT.arches),36,1),side:THREE.BackSide}));fac.position.y=6.5;bx.group.add(fac);
  const C=new Batch(),body=em(0xffffff),skin=em(0xffffff,{roughness:.8});
  const TUN=[0xc0392b,0xe8e0d0,0x2e86de,0x8e44ad,0xd4a017,0x27ae60,0x7f5539,0xecf0f1,0xb03a2e,0x5d6d7e],SK=[0xe0b48a,0xc68e5f,0x8d5a3b,0xf1c8a0];
  for(let i=1;i<=10;i++){const r=R+2.5+(i-1)*1.1+0.55,y=2.2+i*0.75,n=Math.floor(Math.PI*2*r/0.7);for(let k=0;k<n;k++){if(Math.random()<0.45)continue;
    const a=k/n*Math.PI*2+rand(-.02,.02),x=Math.sin(a)*r,z=Math.cos(a)*r;C.put(G.box,body,[0.38,0.55,0.3],[x,y+0.28,z],[0,a,0],pick(TUN));C.put(G.box,skin,[0.22,0.22,0.22],[x,y+0.68,z],[0,a,0],pick(SK));}}
  C.build(bx.group,false);
  for(let k=0;k<20;k++){if(k%5===2)continue;const a=k/20*Math.PI*2,x=Math.sin(a)*(R+2.05),z=Math.cos(a)*(R+2.05);
    B.put(G.cyl,marble,[0.28,3,0.28],[x,3.7,z]);B.put(G.box,marble,[0.75,0.25,0.75],[x,5.3,z],[0,a,0]);B.put(G.box,marble,[0.7,0.2,0.7],[x,2.3,z],[0,a,0]);}
  const dark=em(0x1c1612),iron=em(0x2a2a2c,{metalness:.7,roughness:.5}),ban=[em(0x8e1a1a,{side:THREE.DoubleSide}),em(0x5b2a7a,{side:THREE.DoubleSide})],gold=em(0xd4a537,{metalness:.8,roughness:.3});
  for(const a of[Math.PI,Math.PI/2,-Math.PI/2]){B.base(Math.sin(a)*(R+1.5),0,Math.cos(a)*(R+1.5),a);B.rel(G.box,dark,[3.2,2.1,0.4],[0,1.05,0]);
    for(let b=-1.4;b<=1.41;b+=0.35)B.rel(G.box,iron,[0.06,2.05,0.06],[b,1.02,-0.25]);}
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2+0.26;B.base(Math.sin(a)*(R+1.47),0,Math.cos(a)*(R+1.47),a+Math.PI);B.rel(G.plane,ban[k%2],[1.1,1.7,1],[0,1.25,0]);B.rel(G.box,gold,[1.2,0.08,0.08],[0,2.1,0]);}
  for(let k=0;k<4;k++){const a=Math.PI/4+k*Math.PI/2,x=Math.sin(a)*(R+1.95),z=Math.cos(a)*(R+1.95);B.put(G.cone8,iron,[0.3,1.1,0.3],[x,2.75,z]);B.put(G.cone8,iron,[0.55,0.4,0.55],[x,3.45,z],[Math.PI,0,0]);addFire(x,3.55,z,0.9,true,2.2);}
  const mast=em(0x6b4a2e);for(let k=0;k<32;k++){const a=k/32*Math.PI*2;B.put(G.cyl6,mast,[0.08,4,0.08],[Math.sin(a)*(R+14.2),15,Math.cos(a)*(R+14.2)]);}
}
function buildDesert(B){
  const sand=cv(512,PAINT.sand);makeGround(sand,24,cv(512,PAINT.packed),5);
  const rockA=em(0xb98d5f,{flatShading:true}),rockB=em(0xa47a50,{flatShading:true}),dune=em(0xffffff,{map:tex(sand,5),roughness:1});
  const pm={trunk:em(0xffffff,{map:tex(cv(256,(x,s)=>PAINT.planks(x,s)),1,3)}),leaf:em(0x4c7a2a,{side:THREE.DoubleSide,roughness:.8}),nut:em(0x5a3d22)};
  const cac=em(0xffffff,{map:tex(cv(256,(x,s)=>PAINT.stripes(x,s,'#4f7f3a')),1,1),roughness:.8}),bone=em(0xe8e0cc),tent=em(0xe6d8b8,{flatShading:true}),stripe=em(0x9e3b2a,{flatShading:true}),wood=em(0x6b4a2e);
  for(let a=0;a<Math.PI*2;a+=rand(0.16,0.34)){const r=R+rand(1,2.2);rock(B,Math.sin(a)*r,Math.cos(a)*r,rand(0.5,1.4),Math.random()<.5?rockA:rockB);}
  for(let i=0;i<12;i++){const[x,z]=ringPos(38,72);B.put(G.sphLow,dune,[rand(8,15),rand(1.5,3.5),rand(6,11)],[x,-0.4,z],[0,rand(0,3),0]);}
  const oa=rand(0,Math.PI*2),ox=Math.sin(oa)*(R+9),oz=Math.cos(oa)*(R+9);
  flatDisc(4.8,em(0x9c7c50,{polygonOffset:true,polygonOffsetFactor:-1}),ox,oz,0.02);flatDisc(3.6,em(0x2f7f86,{roughness:.05,metalness:.3,transparent:true,opacity:.9}),ox,oz,0.04);
  for(let i=0;i<5;i++){const a=rand(0,6),x=ox+Math.sin(a)*rand(4,5.5),z=oz+Math.cos(a)*rand(4,5.5),h=rand(5,7.5);if(tallOK(x,z,h+1.5))palm(B,x,z,h,pm);}
  for(let i=0;i<14;i++)B.put(G.cone,pm.leaf,[0.05,rand(0.8,1.4),0.05],[ox+rand(-4,4),0.5,oz+rand(-4,4)],[rand(-.2,.2),0,rand(-.2,.2)]);
  const far=(x,z)=>Math.hypot(x-ox,z-oz)>7;
  for(let i=0;i<10;i++){const h=rand(4.5,8);const[x,z]=ringPos(R+3,R+20,(x,z)=>far(x,z)&&tallOK(x,z,h+1.5));palm(B,x,z,h,pm);}
  for(let i=0;i<16;i++){const[x,z]=ringPos(R+2.5,R+22,(x,z)=>far(x,z)&&tallOK(x,z,3.6));cactus(B,x,z,rand(1.8,3.6),cac);}
  for(let i=0;i<24;i++){const[x,z]=ringPos(R+3,R+28,far);rock(B,x,z,rand(0.3,1.6),Math.random()<.5?rockA:rockB);}
  for(let t=0;t<2;t++){const[x,z,a]=ringPos(R+5,R+10,far);B.base(x,0,z,a);B.rel(G.cone4,tent,[2.4,2.5,2.4],[0,1.25,0],[0,Math.PI/4,0]);B.rel(G.cone4,stripe,[2.45,0.4,2.45],[0,0.6,0],[0,Math.PI/4,0]);
    B.rel(G.cyl6,wood,[0.05,3,0.05],[0,1.5,0]);B.rel(G.box,wood,[0.7,0.6,0.7],[2.2,0.3,0.8]);B.rel(G.box,wood,[0.6,0.5,0.6],[2.3,0.85,0.7],[0,0.4,0]);}
  for(let i=0;i<8;i++){const[x,z]=ringPos(R+1.5,R+4);B.put(G.cyl,bone,[0.05,rand(0.5,0.9),0.05],[x,0.06,z],[Math.PI/2,rand(0,6),0]);}
}
function buildVillage(B){
  makeGround(cv(512,(x,s)=>PAINT.grass(x,s)),26,cv(512,(x,s)=>PAINT.dirt(x,s)),5);
  const m={wall:em(0xffffff,{map:tex(cv(256,PAINT.planks),1,1)}),thatch:em(0xffffff,{map:tex(cv(256,PAINT.thatch),2,2),roughness:1}),char:em(0x1d1a18,{roughness:1}),
    charW:em(0x3a2e26,{roughness:1}),dark:em(0x141210),wood:em(0x6b4a2e),stone:em(0x8a8478,{flatShading:true}),hay:em(0xc9a556,{roughness:1}),leaf:em(0x3e5a2a,{flatShading:true}),bark:em(0x2a221c)};
  const n=11;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+rand(-.12,.12),r=R+rand(3.5,7.5);hut(B,Math.sin(a)*r,Math.cos(a)*r,a+Math.PI+rand(-.3,.3),i%3===0?'burn':i%3===1?'ruin':'ok',m);}
  for(let a=0;a<Math.PI*2;a+=0.2){if(Math.random()<0.3)continue;const r=R+1.1,x=Math.sin(a)*r,z=Math.cos(a)*r,tilt=Math.random()<.25?rand(-.5,.5):0;
    B.base(x,0,z,a+Math.PI/2,1,0,tilt);B.rel(G.cyl6,m.wood,[0.07,1.1,0.07],[0,0.55,0]);if(Math.random()<.8)B.rel(G.box,m.wood,[0.06,0.08,2.2],[0,0.5,1.1]);if(Math.random()<.7)B.rel(G.box,m.wood,[0.06,0.08,2.2],[0,0.9,1.1]);}
  for(let i=0;i<14;i++){const[x,z]=ringPos(R+1.8,R+4);const t=randi(0,2);if(t===0){B.put(G.cyl6,m.wood,[0.35,0.9,0.35],[x,0.45,z]);}else if(t===1)B.put(G.box,m.wood,[0.8,0.8,0.8],[x,0.4,z],[0,rand(0,3),0]);else B.put(G.sphLow,m.hay,[1,0.7,1],[x,0.35,z]);}
  {const[x,z,a]=ringPos(R+3,R+5);B.base(x,0,z,a);B.rel(G.cyl6,m.stone,[1,0.9,1],[0,0.45,0]);B.rel(G.box,m.wood,[0.12,2.2,0.12],[-0.8,1.1,0]);B.rel(G.box,m.wood,[0.12,2.2,0.12],[0.8,1.1,0]);B.rel(G.cone4,m.thatch,[1.3,0.8,1.0],[0,2.5,0],[0,Math.PI/4,0]);}
  for(let i=0;i<10;i++){const h=rand(3,5.5);const[x,z]=ringPos(R+4,R+26,(x,z)=>tallOK(x,z,h+1.5));branchTree(B,x,z,h,m.bark,Math.random()<.4?m.leaf:null);}
  for(let i=0;i<3;i++){const[x,z]=ringPos(R+1.5,R+3);bx.emit.push({x,y:0.3,z,rate:1.2,t:rand(0,1),s:1.2,c:0x444444,k:0.6});}
}
function buildCastle(B){
  const cob=cv(512,PAINT.cobble);makeGround(cob,60,cob,12);const brick=cv(512,(x,s)=>PAINT.bricks(x,s,'#8d877c','#5d584f'));
  const wallM=em(0xffffff,{map:tex(brick,3,2)}),towM=em(0xffffff,{map:tex(brick,5,3)}),keepM=em(0xffffff,{map:tex(brick,4,6)});
  const roof=em(0x3b4656,{roughness:.7,flatShading:true}),wood=em(0x5a3d26),dark=em(0x0f0d0c),iron=em(0x2a2a2c,{metalness:.7,roughness:.5}),hay=em(0xc9a556,{roughness:1});
  const ban=[em(0x9e1b1b,{side:THREE.DoubleSide}),em(0x1e3f8a,{side:THREE.DoubleSide})],gold=em(0xd4a537,{metalness:.8,roughness:.3});
  const N=18,Rw=R+2.4,L=2*Rw*Math.sin(Math.PI/N)+0.4;
  for(let k=0;k<N;k++){const a=(k+0.5)/N*Math.PI*2,gate=k===9,low=Math.cos(a)>0.2;B.base(Math.sin(a)*Rw,0,Math.cos(a)*Rw,a);const h=low?1.6:6,hh=gate?h+2:h;
    if(gate){B.rel(G.box,wallM,[L,hh,2.2],[0,hh/2,0]);B.rel(G.box,dark,[3.2,3.8,0.1],[0,1.9,-1.12]);for(let b=-1.4;b<=1.41;b+=0.35)B.rel(G.box,iron,[0.06,3.6,0.06],[b,1.9,-1.18]);
      for(let b=0.5;b<3.6;b+=0.6)B.rel(G.box,iron,[3.2,0.06,0.06],[0,b,-1.18]);}
    else B.rel(G.box,wallM,[L,h,1.6],[0,h/2,0]);
    for(let mx=-L/2+0.4;mx<L/2;mx+=1.1)B.rel(G.box,wallM,[0.6,0.7,0.5],[mx,hh+0.35,-0.55]);
    if(!gate&&!low&&k%3===1){B.rel(G.plane,ban[k%2],[1.3,2.8,1],[0,h-1.8,-0.82],[0,Math.PI,0]);B.rel(G.box,gold,[0.5,0.5,0.03],[0,h-1.4,-0.85]);}
    if(k%3===2&&k!==8&&!low){B.rel(G.box,iron,[0.12,0.12,0.5],[0,3.1,-1.0]);const r=Rw-1.25;addFire(Math.sin(a)*r,3.2,Math.cos(a)*r,0.55,bx.lights.length<plights.length,2.4);}}
  for(let k=0;k<N;k+=3){const a=k/N*Math.PI*2,r=Rw+0.6,x=Math.sin(a)*r,z=Math.cos(a)*r;if(Math.cos(a)>0.15)continue;B.put(G.cyl,towM,[2.3,10,2.3],[x,5,z]);B.put(G.cone8,roof,[2.9,4,2.9],[x,12,z]);
    B.put(G.cyl6,wood,[0.05,2.2,0.05],[x,15,z]);B.put(G.plane,ban[k%2],[1.2,0.7,1],[x+0.6,15.6,z]);}
  const kz=-(R+19);B.put(G.box,keepM,[12,20,12],[0,10,kz]);for(let i=-5;i<=5;i+=1.25){B.put(G.box,keepM,[0.7,1,0.7],[i,20.5,kz+5.7]);B.put(G.box,keepM,[0.7,1,0.7],[i,20.5,kz-5.7]);B.put(G.box,keepM,[0.7,1,0.7],[5.7,20.5,kz+i]);B.put(G.box,keepM,[0.7,1,0.7],[-5.7,20.5,kz+i]);}
  for(const wy of[7,12,16])for(const wx of[-3,0,3])B.put(G.box,dark,[0.8,1.5,0.1],[wx,wy,kz+6.02]);
  for(let i=0;i<12;i++){const a=rand(0,Math.PI*2),r=R+rand(0.75,1.2),x=Math.sin(a)*r,z=Math.cos(a)*r;const t=randi(0,3);
    if(t===0)B.put(G.cyl6,wood,[0.33,0.85,0.33],[x,0.43,z]);else if(t===1)B.put(G.box,wood,[0.75,0.75,0.75],[x,0.38,z],[0,a,0]);else if(t===2)B.put(G.box,hay,[1.2,0.6,0.7],[x,0.3,z],[0,a,0]);
    else{B.base(x,0,z,a);B.rel(G.box,wood,[1.6,0.1,0.1],[0,1.2,0]);for(let s=-0.6;s<=0.6;s+=0.3){B.rel(G.cyl,wood,[0.025,2.1,0.025],[s,1.05,0.08],[-0.15,0,0]);B.rel(G.cone4,iron,[0.05,0.2,0.05],[s,2.15,0.24]);}}}
}
function buildWinter(B){
  makeGround(cv(512,(x,s)=>PAINT.snow(x,s,false)),22,cv(512,(x,s)=>PAINT.snow(x,s,true)),5);
  const m={trunk:em(0x4a3324,{roughness:1}),pine:em(0x24432e,{flatShading:true}),pine2:em(0x2e5238,{flatShading:true}),snow:em(0xf4f8fb,{roughness:.8,flatShading:true})};
  const rockM=em(0x7d848c,{flatShading:true}),log=em(0x5a3f2c,{roughness:1});
  const pa=rand(0,Math.PI*2),px=Math.sin(pa)*(R+10),pz=Math.cos(pa)*(R+10),far=(x,z)=>Math.hypot(x-px,z-pz)>6;
  flatDisc(4.5,em(0xbfe3f2,{roughness:.05,metalness:.35,transparent:true,opacity:.88}),px,pz,0.04);
  for(let i=0;i<85;i++){const h=rand(4,9.5);const[x,z]=ringPos(R+2.5,R+36,(x,z)=>far(x,z)&&tallOK(x,z,h));pine(B,x,z,h,m);}
  for(let a=0;a<Math.PI*2;a+=rand(0.2,0.45)){const r=R+rand(1,2);const x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(Math.random()<.35){B.put(G.cyl6,log,[0.3,rand(1.8,3),0.3],[x,0.3,z],[Math.PI/2,a+Math.PI/2+rand(-.3,.3),0]);}else{const s=rand(0.5,1.2);rock(B,x,z,s,rockM);B.put(G.sphLow,m.snow,[s*1.1,s*0.35,s*1.1],[x,s*0.65,z]);}}
  const[cx,cz]=ringPos(R+3.5,R+5,far);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;B.put(G.rock,rockM,[0.25,0.2,0.25],[cx+Math.sin(a)*0.7,0.1,cz+Math.cos(a)*0.7]);}
  B.put(G.cyl6,log,[0.1,1.2,0.1],[cx,0.15,cz],[Math.PI/2,0.5,0]);B.put(G.cyl6,log,[0.1,1.2,0.1],[cx,0.15,cz],[Math.PI/2,-0.6,0]);
  addFire(cx,0.15,cz,0.9,true,2.6);bx.emit.push({x:cx,y:1.3,z:cz,rate:0.5,t:0,s:1.2,c:0x777777,k:0.8});
}
function buildVolcano(B){
  const cr=[];for(let i=0;i<16;i++){let px=rand(0,512),py=rand(0,512);const c=[[px,py]];for(let k=0;k<9;k++){px+=rand(-30,30);py+=rand(-30,30);c.push([px,py]);}cr.push(c);}
  const bas=cv(512,(x,s)=>PAINT.basalt(x,s,cr)),gl=cv(512,(x,s)=>PAINT.glow(x,s,cr));const g=makeGround(bas,24,bas,5);
  for(const[mm,rp]of[[g.gm,24],[g.fm,5]]){mm.emissiveMap=tex(gl,rp);mm.emissive=new THREE.Color(0xffffff);mm.needsUpdate=true;}
  bx.upd.push((dt,t)=>{const k=0.65+Math.sin(t*1.7)*0.25;g.gm.emissiveIntensity=k;g.fm.emissiveIntensity=k;});
  const lt=tex(cv(512,PAINT.lava),6,6);const lava=em(0xffffff,{map:lt,emissiveMap:lt,emissive:new THREE.Color(0xffffff),emissiveIntensity:1.2,roughness:.6});
  bx.upd.push(dt=>{lt.offset.x+=dt*0.012;lt.offset.y+=dt*0.006;});
  const moat=new THREE.Mesh(new THREE.RingGeometry(R+2.6,R+5.2,96),lava);moat.rotation.x=-Math.PI/2;moat.position.y=0.04;bx.group.add(moat);
  for(let i=0;i<6;i++){const[x,z]=ringPos(R+9,R+32);flatDisc(rand(2.5,5),lava,x,z,0.05);}
  for(let k=0;k<4;k++){const a=k/4*Math.PI*2+0.4;claimLight(Math.sin(a)*(R+3.9),1.6,Math.cos(a)*(R+3.9),0xff5a1a,2.8,true);}
  const rk=em(0x2b2624,{flatShading:true}),rk2=em(0x3a302b,{flatShading:true});
  for(let a=0;a<Math.PI*2;a+=rand(0.14,0.3)){const r=R+rand(0.9,2.2),s=rand(0.5,1.3);B.put(G.cone8,Math.random()<.5?rk:rk2,[s,s*rand(1.5,3),s],[Math.sin(a)*r,s*0.7,Math.cos(a)*r],[rand(-.2,.2),rand(0,3),rand(-.2,.2)]);}
  for(let i=0;i<26;i++){const s=rand(0.8,2.2),hs=s*rand(2.5,5);const[x,z]=ringPos(R+6,R+34,(x,z)=>tallOK(x,z,s*1.5+hs/2));B.put(G.cone8,Math.random()<.5?rk:rk2,[s,hs,s],[x,s*1.5,z],[rand(-.25,.25),rand(0,3),rand(-.25,.25)]);}
  for(let i=0;i<20;i++){const[x,z]=ringPos(R+5.5,R+30);rock(B,x,z,rand(0.4,1.4),rk);}
  const vol=new THREE.Mesh(new THREE.CylinderGeometry(7,38,32,28,1,true),em(0x2a2220,{flatShading:true}));vol.position.set(-10,15,-88);bx.group.add(vol);
  const cr2=flatDisc(7,lava,-10,-88,30.9);cr2.material=lava;
  bx.emit.push({x:-10,y:33,z:-88,rate:0.22,t:0,s:10,c:0x2a2220,k:3});
}
function buildJungle(B){
  makeGround(cv(512,PAINT.moss),24,cv(512,PAINT.ruins),4);
  const stone=em(0x8e8a78,{flatShading:true}),mossy=em(0x6f7a4e,{flatShading:true}),bark=em(0x5a4632),leaf=em(0x2f5a26,{flatShading:true}),leaf2=em(0x3d6e2c,{flatShading:true}),fern=em(0x3f7a30,{side:THREE.DoubleSide,roughness:.8});
  const zc=-(R+22),notTemple=(x,z)=>!(Math.abs(x)<12&&z<-(R+9));
  for(let k=0;k<24;k++){const a=k/24*Math.PI*2+rand(-.05,.05),r=R+rand(1.1,1.8),x=Math.sin(a)*r,z=Math.cos(a)*r,t=Math.random(),sm=Math.random()<.5?stone:mossy;
    if(t<0.5){const h=z>R*0.4?rand(1,2.2):rand(2,5.5);B.put(G.box,sm,[1.1,0.35,1.1],[x,0.17,z],[0,a,0]);B.put(G.cyl,sm,[0.42,h,0.42],[x,h/2+0.3,z]);if(h>4)B.put(G.box,sm,[1.1,0.4,1.1],[x,h+0.5,z],[0,a,0]);}
    else if(t<0.75){const l=rand(2.5,4.5);B.put(G.cyl,sm,[0.42,l,0.42],[x,0.42,z],[Math.PI/2,a+Math.PI/2+rand(-.4,.4),0]);}
    else rock(B,x,z,rand(0.6,1.1),sm,0.4);}
  for(let lv=0;lv<6;lv++){const s=18-lv*2.6;B.put(G.box,lv%2?stone:mossy,[s,2.2,s],[0,1.1+lv*2.2,zc]);}
  for(let k=0;k<26;k++)B.put(G.box,stone,[3.6,0.51,0.7],[0,(k+0.5)*0.508,zc+9.05-k*0.25]);
  B.put(G.box,mossy,[4,3,4],[0,14.7,zc]);B.put(G.box,stone,[4.8,0.5,4.8],[0,16.45,zc]);B.put(G.box,em(0x0e0d0a),[1.4,2,0.1],[0,14.2,zc+2.02]);
  for(let i=0;i<42;i++){const h=rand(5,9.5);const[x,z]=ringPos(R+4,R+34,(x,z)=>notTemple(x,z)&&tallOK(x,z,h+1.6));B.base(x,0,z,rand(0,6),1,rand(-.08,.08));B.rel(G.cyl6,bark,[0.3,h,0.3],[0,h/2,0]);
    for(let c=0;c<3;c++)B.rel(G.sphLow,c%2?leaf:leaf2,[rand(2,3.3),rand(1,1.6),rand(2,3.3)],[rand(-1.2,1.2),h+rand(-.4,.6),rand(-1.2,1.2)]);}
  for(let i=0;i<55;i++){const[x,z]=ringPos(R+2,R+26,notTemple);B.base(x,0,z,rand(0,6),rand(0.7,1.3));for(let f=0;f<7;f++)B.rel(G.frond,fern,[0.6,rand(1,1.7),1],[0,0,0],[rand(0.7,1.25),f/7*Math.PI*2,0]);}
  for(let i=0;i<30;i++){const[x,z]=ringPos(R+2,R+30,notTemple);B.put(G.sphLow,Math.random()<.5?leaf:leaf2,[rand(0.8,1.6),rand(0.6,1),rand(0.8,1.6)],[x,0.4,z]);}
}
function buildGraveyard(B){
  makeGround(cv(512,(x,s)=>PAINT.grass(x,s,true)),24,cv(512,(x,s)=>PAINT.dirt(x,s,true)),5);
  const st=em(0x6e6f73,{flatShading:true}),st2=em(0x55565c,{flatShading:true}),iron=em(0x18181a,{metalness:.6,roughness:.5}),bark=em(0x2a221c),mound=em(0x2b241c,{flatShading:true});
  const brick=em(0xffffff,{map:tex(cv(512,(x,s)=>PAINT.bricks(x,s,'#6d6a66','#3f3c39')),2,2)}),dark=em(0x07070a),lampM=em(0xffd98a,{emissive:new THREE.Color(0xffb84a),emissiveIntensity:1.4});
  const rf=R+0.9,n=Math.floor(Math.PI*2*rf/0.45);for(let k=0;k<n;k++){if(k%40<2)continue;const a=k/n*Math.PI*2,x=Math.sin(a)*rf,z=Math.cos(a)*rf;
    B.put(G.box,iron,[0.05,1.3,0.05],[x,0.65,z]);B.put(G.cone4,iron,[0.06,0.2,0.06],[x,1.4,z]);}
  const rg=new THREE.TorusGeometry(rf,0.03,4,180);for(const y of[0.35,1.15]){const t=new THREE.Mesh(rg,iron);t.rotation.x=Math.PI/2;t.position.y=y;bx.group.add(t);}
  const notCrypt=(x,z)=>!(Math.abs(x)<6&&z<-(R+3));
  for(let i=0;i<95;i++){const[x,z,a]=ringPos(R+2,R+20,notCrypt);const sm=Math.random()<.5?st:st2,t=Math.random();B.base(x,0,z,a+Math.PI+rand(-.3,.3),rand(0.85,1.15),rand(-.15,.15),rand(-.12,.12));
    if(t<0.55){B.rel(G.box,sm,[0.7,0.85,0.16],[0,0.42,0]);B.rel(G.cyl,sm,[0.35,0.16,0.35],[0,0.85,0],[Math.PI/2,0,0]);}
    else if(t<0.85){B.rel(G.box,sm,[0.12,1.25,0.12],[0,0.62,0]);B.rel(G.box,sm,[0.62,0.12,0.12],[0,0.9,0]);}
    else{B.rel(G.box,sm,[0.42,1.7,0.42],[0,0.85,0]);B.rel(G.cone4,sm,[0.3,0.4,0.3],[0,1.9,0],[0,Math.PI/4,0]);}
    B.rel(G.sphLow,mound,[0.55,0.14,1.05],[0,0,1.0]);}
  for(let i=0;i<14;i++){const h=rand(3.5,6);const[x,z]=ringPos(R+3,R+26,(x,z)=>notCrypt(x,z)&&tallOK(x,z,h+1));branchTree(B,x,z,h,bark,null);}
  const cz=-(R+8);B.put(G.box,brick,[7,4.2,5.5],[0,2.1,cz]);B.put(G.box,st,[7.6,0.25,3.3],[0,4.95,cz+1.35],[0.5,0,0]);B.put(G.box,st,[7.6,0.25,3.3],[0,4.95,cz-1.35],[-0.5,0,0]);
  for(const x of[-2.6,-0.9,0.9,2.6])B.put(G.cyl,st,[0.25,3.9,0.25],[x,1.95,cz+3.1]);B.put(G.box,st,[7.2,0.35,1.2],[0,4.05,cz+3.05]);B.put(G.box,dark,[1.6,2.6,0.1],[0,1.3,cz+2.77]);
  const lamps=[[-3.5,cz+4.5],[3.5,cz+4.5],...[0,1,2].map(()=>{const[x,z]=ringPos(R+2,R+5,notCrypt);return[x,z];})];
  for(const[x,z]of lamps){B.put(G.box,iron,[0.1,2.2,0.1],[x,1.1,z]);B.put(G.box,lampM,[0.3,0.4,0.3],[x,2.35,z]);claimLight(x,2.4,z,0xffb860,2.2,true);}
  for(let i=0;i<4;i++){const[x,z]=ringPos(R+2,R+12,notCrypt);bx.emit.push({x,y:0.3,z,rate:1.0,t:rand(0,1),s:2.5,c:0x8a96aa,k:0.45});}
}
const ENVS=[
  {n:'Römische Arena',sky:['#4f8fd6','#e9e2cf'],fog:[0xe3dccb,45,120],hemi:[0xfff4e0,0xb59a70,0.75],sun:[0xfff0d6,1.15],so:[10,22,8],amb:null,build:buildColosseum},
  {n:'Wüste',sky:['#5e9fe0','#f3dcb0'],fog:[0xeed8b0,40,115],hemi:[0xfff1d6,0xc9a46a,0.8],sun:[0xffe7c0,1.25],so:[12,20,6],amb:'dust',build:buildDesert},
  {n:'Verwüstetes Dorf',sky:['#2e2440','#e0784a'],fog:[0x7a5a50,22,80],hemi:[0xffb08a,0x3a3028,0.62],sun:[0xff9a5a,0.8],so:[-16,11,-8],amb:'embers',build:buildVillage},
  {n:'Burghof',sky:['#7d93aa','#d3dae0'],fog:[0xbcc5ce,35,100],hemi:[0xe8eef5,0x6d665c,0.78],sun:[0xfff6ea,0.9],so:[8,22,10],amb:null,build:buildCastle},
  {n:'Winterwald',sky:['#9db5cc','#eef3f7'],fog:[0xe2e9ef,22,75],hemi:[0xeaf2ff,0xa8b4c0,0.8],sun:[0xe8f0ff,0.85],so:[10,16,6],amb:'snow',build:buildWinter},
  {n:'Vulkanfeld',sky:['#1c0c0a','#b04a1c'],fog:[0x5a2a1e,25,105],hemi:[0xff9a6a,0x2a1a14,0.62],sun:[0xff7a4a,0.7],so:[8,18,-10],amb:'embers',build:buildVolcano},
  {n:'Dschungeltempel',sky:['#7fb0a4','#dbe9d2'],fog:[0xaac4a2,20,72],hemi:[0xf0ffe0,0x4a5a30,0.78],sun:[0xfff2c8,0.95],so:[6,20,8],amb:'pollen',build:buildJungle},
  {n:'Friedhof bei Nacht',sky:['#04060d','#1e2a42'],fog:[0x182132,16,62],hemi:[0x6a80b8,0x101418,0.62],sun:[0xa8c0ff,0.5],so:[-10,18,-12],amb:'wisps',build:buildGraveyard,moon:true}
];
function disposeEnv(){if(!env.group)return;scene.remove(env.group);
  env.group.traverse(o=>{if(o.geometry&&!SHARED.has(o.geometry.uuid))o.geometry.dispose();if(o.isInstancedMesh&&o.dispose)o.dispose();});
  env.mats.forEach(m=>m.dispose());env.tex.forEach(t=>t.dispose());Object.assign(env,{mats:[],tex:[],flames:[],emit:[],upd:[]});
  for(const s of smokes){s.life=0;s.sp.visible=false;}for(const l of plights){l.userData={};l.intensity=0;}}
function buildEnvCtx(){let e;do{e=pick(ENVS);}while(e===env.cur&&ENVS.length>1);
  for(const cand of[e,ENVS[0]]){try{bx=newCtx();bx.cur=cand;const B=new Batch();cand.build(B);B.build(bx.group);const r=bx;bx=null;return r;}
    catch(err){console.error('Umgebung fehlgeschlagen:',cand.n,err);}}
  bx=null;const r=newCtx();r.cur=ENVS[0];return r;}
function precompile(ctx){scene.add(ctx.group);try{renderer.compile(scene,camera);}catch(err){}scene.remove(ctx.group);ctx.compiled=true;}
function prepareNextEnv(){if(nextEnv)return;setTimeout(()=>{if(nextEnv||state!=='upgrade')return;nextEnv=buildEnvCtx();
  setTimeout(()=>{if(nextEnv&&!nextEnv.compiled&&state==='upgrade')precompile(nextEnv);},80);},250);}
function applyTheme(){
  const ctx=nextEnv||buildEnvCtx();nextEnv=null;disposeEnv();
  Object.assign(env,{group:ctx.group,flames:ctx.flames,emit:ctx.emit,tex:ctx.tex,mats:ctx.mats,upd:ctx.upd,cur:ctx.cur});scene.add(env.group);
  ctx.lights.forEach((L,i)=>{const l=plights[i];l.userData={used:true,base:L.int,fl:L.fl};l.position.set(L.x,L.y,L.z);l.color.setHex(L.col);l.intensity=L.int;});
  const e=ctx.cur;setSky(e.sky[0],e.sky[1]);scene.background.setHex(e.fog[0]);scene.fog.color.setHex(e.fog[0]);scene.fog.near=e.fog[1];scene.fog.far=e.fog[2];
  hemi.color.setHex(e.hemi[0]);hemi.groundColor.setHex(e.hemi[1]);hemi.intensity=e.hemi[2];sun.color.setHex(e.sun[0]);sun.intensity=e.sun[1];env.sunOff=e.so;
  moon.visible=!!e.moon;setAmbient(e.amb);if(!ctx.compiled){try{renderer.compile(scene,camera);}catch(err){}}return e;
}
function updateEnv(dt){
  const t=performance.now()/1000;
  for(const f of env.flames){const k=0.85+Math.sin(t*13+f.ph)*0.08+Math.random()*0.14;f.o.scale.set(f.s*0.38,f.s*1.2*k,f.s*0.38);f.o.position.y=f.s*0.6*k;f.i.scale.set(f.s*0.2,f.s*0.7*k,f.s*0.2);f.i.position.y=f.s*0.35*k;}
  for(const l of plights)if(l.userData.fl)l.intensity=l.userData.base*(0.82+Math.random()*0.28);
  for(const e of env.emit){e.t-=dt;if(e.t<=0){e.t=e.rate;emitSmoke(e);}}
  for(const s of smokes){if(s.life<=0)continue;s.life-=dt;const k=1-s.life/s.max;s.sp.position.y+=s.v*dt;s.sp.position.x+=s.dx*dt;s.sp.scale.setScalar(s.s0*(1+k*2.6));
    s.sp.material.opacity=0.42*Math.sin(Math.PI*Math.min(1,k));if(s.life<=0)s.sp.visible=false;}
  if(amb.visible){const c=P.e.pos;for(let i=0;i<AMB_N;i++){const j=i*3;ambPos[j]+=ambVel[j]*dt;ambPos[j+1]+=ambVel[j+1]*dt;ambPos[j+2]+=ambVel[j+2]*dt;
      if(ambPos[j+1]<0)ambPos[j+1]+=14;else if(ambPos[j+1]>14)ambPos[j+1]-=14;
      if(ambPos[j]-c.x>26)ambPos[j]-=52;else if(ambPos[j]-c.x<-26)ambPos[j]+=52;if(ambPos[j+2]-c.z>26)ambPos[j+2]-=52;else if(ambPos[j+2]-c.z<-26)ambPos[j+2]+=52;}
    ambGeo.attributes.position.needsUpdate=true;}
  for(const u of env.upd)u(dt,t);
  sky.position.copy(camera.position);
}

