// ===== Equipment
const TIER=[{n:'Leder',c:0x8a5a33,m:0.05,r:0.85,b:'#c98d58'},{n:'Eisen',c:0xa3acb6,m:0.75,r:0.35,b:'#c9d1da'},{n:'Stahl',c:0x4f5d6e,m:0.85,r:0.3,b:'#8fa3bb'},{n:'Gold',c:0xe0b040,m:0.9,r:0.25,b:'#f0c24a'}];
const tierMat=(t,tint)=>mat(tint??TIER[t].c,{metalness:TIER[t].m,roughness:TIER[t].r});
const SLOTS={helmet:{n:'Helm',a:[2,4,6,8]},chest:{n:'Brustpanzer',a:[3,6,9,12]},shoulders:{n:'Schulterplatten',a:[1,2,3,4]},
  gloves:{n:'Armschienen',a:[1,2,3,4]},knees:{n:'Knieschoner',a:[1,2,3,4]},boots:{n:'Stiefel',a:[1,2,3,4]},shield:{n:'Schild',a:[2,3,4,5]}};
const HELMS=['cap','iron','knight','horned','pointy'];
const COLORS=[0xc0392b,0x2e86de,0x27ae60,0x8e44ad,0xf39c12,0x16a085,0xd35400,0xecf0f1,0x2c3e50];
const DYES=[0x8a5a33,0x6b2a2a,0x2f4f2f,0x3b3b6b,0x5a4a3a];
const STICKS=[0x262626,0x5a1d1d,0x1d3a5a,0x3a1d5a,0x1d4a2a,0x4a3a1a];

function limb(len,r,m){const pivot=new THREE.Group();const mesh=M(G.cyl,m,r,len,r,0,-len/2,0);pivot.add(mesh);
  const end=new THREE.Group();end.position.y=-len;pivot.add(end);end.add(M(G.sph,m,r*1.15));return{pivot,end};}
function makeFigure(o){
  const f={slots:{}};const root=new THREE.Group(),body=new THREE.Group();root.add(body);
  const stick=mat(o.stick??0x1a1a1a,{roughness:0.7});f.stick=stick;
  const hips=new THREE.Group();hips.position.y=1.0;body.add(hips);hips.add(M(G.sph,stick,0.07));
  const torso=new THREE.Group();hips.add(torso);torso.add(M(G.cyl,stick,0.055,0.8,0.055,0,0.4,0));
  const head=new THREE.Group();head.position.y=1.05;torso.add(head);head.add(M(G.sph,stick,0.22));
  const eye=new THREE.MeshBasicMaterial({color:0xffffff});head.add(M(G.sph,eye,0.036,0.036,0.036,0.075,0.04,0.19));head.add(M(G.sph,eye,0.036,0.036,0.036,-0.075,0.04,0.19));
  const arm=s=>{const up=limb(0.42,0.045,stick);up.pivot.position.set(s*0.07,0.74,0);up.pivot.rotation.z=s*0.15;torso.add(up.pivot);
    const lo=limb(0.4,0.04,stick);up.end.add(lo.pivot);lo.end.add(M(G.sph,stick,0.065));const holder=new THREE.Group();lo.end.add(holder);return{up,lo,holder};};
  const leg=s=>{const up=limb(0.5,0.05,stick);up.pivot.position.set(s*0.1,0,0);hips.add(up.pivot);const lo=limb(0.5,0.045,stick);up.end.add(lo.pivot);
    lo.end.add(M(G.box,stick,0.08,0.05,0.17,0,0,0.05));return{up,lo};};
  Object.assign(f,{root,body,hips,torso,head,rArm:arm(-1),lArm:arm(1),rLeg:leg(-1),lLeg:leg(1)});
  const ringM=new THREE.MeshBasicMaterial({color:o.ring??0x000000,transparent:true,opacity:0.35,depthWrite:false});
  f.ring=new THREE.Mesh(G.ring,ringM);f.ring.rotation.x=-Math.PI/2;f.ring.position.y=0.03;root.add(f.ring);
  const blob=new THREE.Mesh(new THREE.CircleGeometry(0.5,20),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.28,depthWrite:false}));
  blob.rotation.x=-Math.PI/2;blob.position.y=0.02;root.add(blob);f.blob=blob;
  root.scale.setScalar(o.scale??1);return f;
}
function lightShadows(f){f.root.traverse(o=>{if(o.isMesh)o.castShadow=false;});
}
function equip(f,slot,spec){
  (f.slots[slot]||[]).forEach(o=>o.parent&&o.parent.remove(o));f.slots[slot]=[];if(!spec)return;
  const add=(p,m)=>{p.add(m);f.slots[slot].push(m);return m;};const t=spec.tier??0;
  const m=(t===0&&spec.dye!=null)?tierMat(0,spec.dye):tierMat(t);const h=f.head,T=f.torso;
  switch(slot){
  case 'helmet':{const st=spec.style||'iron';
    if(st==='cap')add(h,M(G.hemi,m,0.245,0.25,0.245,0,0.01,0));
    else if(st==='iron'){add(h,M(G.hemi,m,0.25,0.26,0.25));add(h,M(G.cyl,m,0.33,0.025,0.33));}
    else if(st==='knight'){add(h,M(G.cyl,m,0.25,0.4,0.25));add(h,M(G.hemi,m,0.25,0.12,0.25,0,0.2,0));add(h,M(G.box,mat(0x111111),0.32,0.035,0.05,0,0.03,0.235));
      add(h,M(G.box,mat(spec.plume??0xc0392b),0.05,0.18,0.34,0,0.36,-0.02));}
    else if(st==='horned'){add(h,M(G.hemi,m,0.25,0.25,0.25));const bone=mat(0xeee6cc);
      const c1=M(G.cone,bone,0.05,0.32,0.05,0.27,0.12,0);c1.rotation.z=-0.9;add(h,c1);const c2=M(G.cone,bone,0.05,0.32,0.05,-0.27,0.12,0);c2.rotation.z=0.9;add(h,c2);}
    else if(st==='pointy'){add(h,M(G.cone,m,0.27,0.45,0.27,0,0.2,0));add(h,M(G.box,m,0.04,0.2,0.03,0,-0.03,0.23));}
    else if(st==='crown'){const g=tierMat(3);g.side=THREE.DoubleSide;add(h,M(G.crown,g,0.23,0.12,0.23,0,0.22,0));
      for(let i=0;i<8;i++){const a=i/8*Math.PI*2;add(h,M(G.cone4,g,0.04,0.12,0.04,Math.sin(a)*0.23,0.34,Math.cos(a)*0.23));}
      add(h,M(G.sph,mat(0xc0392b,{emissive:0x600000}),0.04,0.04,0.04,0,0.22,0.24));}
    break;}
  case 'chest':add(T,M(G.box,m,0.4,0.42,0.26,0,0.55,0));if(t>=1)add(T,M(G.box,m,0.34,0.2,0.22,0,0.25,0));
    if(t>=2)add(T,M(G.box,mat(spec.accent??0xc0392b),0.12,0.12,0.02,0,0.6,0.135));break;
  case 'shoulders':for(const s of[-1,1]){const p=M(G.hemi,m,0.15,0.11,0.15,s*0.14,0.74,0);p.rotation.z=-s*0.5;add(T,p);
      if(t>=2){const q=M(G.hemi,m,0.17,0.08,0.17,s*0.17,0.67,0);q.rotation.z=-s*0.7;add(T,q);}}break;
  case 'gloves':for(const a of[f.rArm,f.lArm]){add(a.lo.pivot,M(G.cyl,m,0.065,0.2,0.065,0,-0.3,0));if(t>=1)add(a.lo.pivot,M(G.torus,m,0.07,0.07,0.07,0,-0.19,0)).rotation.x=Math.PI/2;}break;
  case 'knees':for(const l of[f.rLeg,f.lLeg]){add(l.up.end,M(G.sph,m,0.095,0.1,0.075,0,0,0.045));if(t>=1)add(l.lo.pivot,M(G.box,m,0.1,0.3,0.07,0,-0.22,0.04));
      if(t>=2)add(l.up.pivot,M(G.box,m,0.12,0.25,0.08,0,-0.22,0.04));}break;
  case 'boots':for(const l of[f.rLeg,f.lLeg]){add(l.lo.end,M(G.box,m,0.13,0.14,0.27,0,0,0.05));if(t>=1)add(l.lo.pivot,M(G.cyl,m,0.07,0.15,0.07,0,-0.4,0));}break;
  case 'shield':{const e=f.lArm.lo.end;add(e,M(G.cyl,m,0.3,0.045,0.3,0,-0.06,0));add(e,M(G.sph,tierMat(Math.min(3,t+1)),0.07,0.06,0.07,0,-0.1,0));
    if(spec.dye!=null)add(e,M(G.cyl,mat(spec.dye),0.22,0.05,0.04,0,-0.07,0));break;}
  case 'cape':{const p=new THREE.Group();p.position.set(0,0.76,-0.1);const c=M(G.cape,mat(spec.color,{side:THREE.DoubleSide,roughness:0.9}),1,1,1);p.add(c);add(T,p);f.capePivot=p;break;}
  case 'belt':add(f.hips,M(G.torus,mat(spec.color??0x4a3020),0.11,0.11,0.11,0,0.03,0)).rotation.x=Math.PI/2;break;
  case 'band':add(h,M(G.torus,mat(spec.color),0.225,0.225,0.225,0,0.07,0)).rotation.x=Math.PI/2;break;
  }
}

