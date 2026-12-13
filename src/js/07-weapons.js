// ===== Weapons
const WEAPONS={
  sword:{n:'Schwert',style:'slash',dmg:10,range:2.1,arc:1.9,wind:.3,strike:.12,rec:.25,cd:.4,one:true},
  dagger:{n:'Dolch',style:'slash',dmg:6,range:1.6,arc:1.6,wind:.2,strike:.08,rec:.15,cd:.3,one:true,spd:1.25},
  club:{n:'Keule',style:'slash',dmg:9,range:1.9,arc:1.8,wind:.38,strike:.12,rec:.3,cd:.5,one:true},
  axe:{n:'Axt',style:'slash',dmg:14,range:2.0,arc:1.8,wind:.45,strike:.12,rec:.35,cd:.6,one:true},
  mace:{n:'Streitkolben',style:'slash',dmg:16,range:2.0,arc:1.8,wind:.5,strike:.12,rec:.4,cd:.6,one:true},
  spear:{n:'Speer',style:'thrust',dmg:11,range:3.1,arc:.7,wind:.42,strike:.12,rec:.3,cd:.6},
  trident:{n:'Dreizack',style:'thrust',dmg:14,range:3.2,arc:.9,wind:.46,strike:.14,rec:.35,cd:.6},
  hammer:{n:'Kriegshammer',style:'slash',dmg:26,range:2.5,arc:2.3,wind:.8,strike:.15,rec:.6,cd:.9,heavy:true,spd:.8},
  bow:{n:'Bogen',style:'bow',dmg:9,range:14,arc:0,wind:.95,strike:.1,rec:.4,cd:1.2},
  ram:{n:'Rammbock',style:'thrust',dmg:13,range:2.4,arc:1.0,wind:.85,strike:.15,rec:.55,cd:1.3,heavy:true},
  staff:{n:'Zauberstab',style:'cast',dmg:10,range:12,arc:0,wind:.75,strike:.1,rec:.4,cd:2.4},
  torch:{n:'Fackel',style:'slash',dmg:4,range:1.6,arc:1.6,wind:.3,strike:.1,rec:.3,cd:.8,one:true}
};
const SWORDC=[0xd8dee6,0xeef3f8,0x8fd3ff,0xffcc44,0xff6a3c];
function buildWeapon(k,o={}){
  const g=new THREE.Group(),wood=mat(0x6b4426,{roughness:0.9}),iron=mat(0xb8c0c8,{metalness:0.8,roughness:0.3});
  if(k==='sword'||k==='dagger'){const len=k==='dagger'?0.35:(o.len||0.95);const col=o.color||0xd8dee6;
    const bm=mat(col,{metalness:0.85,roughness:0.2,emissive:o.glow?col:0,emissiveIntensity:o.glow?0.55:0});
    g.add(M(G.cyl,mat(0x3a2412),0.03,0.22,0.03));g.add(M(G.sph,o.glow?tierMat(3):iron,0.045,0.045,0.045,0,-0.13,0));
    g.add(M(G.box,o.glow?tierMat(3):iron,0.05,0.045,k==='dagger'?0.16:0.3,0,0.13,0));
    g.add(M(G.box,bm,0.018,len,0.075,0,0.15+len/2,0));g.add(M(G.cone4,bm,0.012,0.14,0.0375,0,0.22+len,0));}
  else if(k==='club'){g.add(M(G.club,wood,1,1,1,0,0.3,0));}
  else if(k==='axe'){g.add(M(G.cyl,wood,0.03,1.0,0.03,0,0.3,0));g.add(M(G.box,iron,0.025,0.24,0.26,0,0.68,0.13));const sp=M(G.cone4,iron,0.03,0.14,0.03,0,0.68,-0.06);sp.rotation.x=-Math.PI/2;g.add(sp);}
  else if(k==='mace'){g.add(M(G.cyl,wood,0.03,0.7,0.03,0,0.2,0));g.add(M(G.sph,iron,0.11,0.11,0.11,0,0.6,0));
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const s=M(G.cone,iron,0.035,0.12,0.035,Math.sin(a)*0.13,0.6,Math.cos(a)*0.13);s.rotation.set(Math.cos(a)*Math.PI/2,0,-Math.sin(a)*Math.PI/2);g.add(s);}
    g.add(M(G.cone,iron,0.035,0.12,0.035,0,0.74,0));}
  else if(k==='hammer'){g.add(M(G.cyl,wood,0.035,1.3,0.035,0,0.4,0));g.add(M(G.box,mat(0x55595e,{metalness:.7,roughness:.4}),0.24,0.24,0.5,0,1.0,0));}
  else if(k==='spear'){g.add(M(G.cyl,wood,0.026,2.2,0.026,0,0.25,0));g.add(M(G.cone4,iron,0.06,0.32,0.06,0,1.5,0));g.add(M(G.box,mat(0xc0392b),0.06,0.1,0.06,0,1.3,0));}
  else if(k==='trident'){const tm=mat(0xc9a24a,{metalness:.85,roughness:.25});g.add(M(G.cyl,mat(0x2f3a40),0.028,2.0,0.028,0,0.2,0));
    g.add(M(G.box,tm,0.38,0.045,0.045,0,1.2,0));for(const x of[-0.17,0,0.17]){g.add(M(G.cyl,tm,0.018,0.3,0.018,x,1.36,0));g.add(M(G.cone4,tm,0.035,0.12,0.035,x,1.56,0));}}
  else if(k==='ram'){g.add(M(G.cyl6,mat(0x5a3d24,{roughness:1}),0.14,2.2,0.14,0,0.45,0));g.add(M(G.cyl,iron,0.17,0.28,0.17,0,1.5,0));g.add(M(G.cone8,mat(0x55595e,{metalness:.7,roughness:.4}),0.17,0.25,0.17,0,1.76,0));}
  else if(k==='staff'){g.add(M(G.cyl,mat(0x4a3220,{roughness:.9}),0.028,1.7,0.028,0,0.35,0));g.add(M(G.sph,mat(0xb070ff,{emissive:0x8030ff,emissiveIntensity:1.1}),0.11,0.11,0.11,0,1.26,0));}
  else if(k==='torch'){g.add(M(G.cyl,wood,0.03,0.6,0.03,0,0.2,0));g.add(M(G.cyl,mat(0x2a1a10),0.055,0.14,0.055,0,0.52,0));const fl=M(G.cone,FM.o,0.08,0.3,0.08,0,0.73,0);fl.castShadow=false;g.add(fl);g.add(M(G.cone,FM.i,0.04,0.18,0.04,0,0.68,0));}
  else if(k==='bow'){const in1=new THREE.Group();const b=M(G.bow,wood,1,1,1,0,0,0);b.rotation.z=Math.PI/2;in1.add(b);in1.rotation.y=Math.PI/2;in1.position.z=-0.45;g.add(in1);
    g.add(M(G.cyl,mat(0xeeeeee),0.006,1.0,0.006,0,0,-0.45));}
  return g;
}
function setWeapon(f,k,o){f.rArm.holder.clear();f.rArm.holder.add(buildWeapon(k,o));}

