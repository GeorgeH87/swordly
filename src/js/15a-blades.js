// ===== Schwertkräfte
function bladeAny(){return Object.values(P.blade||{}).some(v=>v>0);}
function setBladeLook(){if(!P.e)return;const s=P.bladeSel;setWeapon(P.e.fig,'sword',{len:0.95+P.sword*0.13,color:s?BLADES[s].c:SWORDC[P.sword],glow:!!s||P.sword>=2});}
function cycleBlade(){if(state!=='play'||P.e.dead)return;const ks=Object.keys(BLADES).filter(k=>P.blade[k]>0);
  if(!ks.length){toast('Keine Schwertkraft geladen – beim Händler unter „Schmiede“');return;}
  const opts=[...ks,null];const i=opts.indexOf(P.bladeSel);P.bladeSel=opts[(i+1)%opts.length];setBladeLook();play('click');
  toast(P.bladeSel?BLADES[P.bladeSel].n+' aktiv · '+P.blade[P.bladeSel]+' Hiebe':'Normale Klinge – Ladungen werden gespart');
  if(P.bladeSel)sparks(new V3(P.e.pos.x,1.4,P.e.pos.z),BLADES[P.bladeSel].c,12);}
function useCharge(){const k=P.bladeSel;P.blade[k]--;if(P.blade[k]<=0){P.blade[k]=0;toast(BLADES[k].n+' ist erloschen');P.bladeSel=Object.keys(BLADES).find(x=>P.blade[x]>0)||null;setBladeLook();}}
const bladeOrbMat=new THREE.MeshBasicMaterial({color:0xd08aff,toneMapped:false});
function bladeOrb(){const e=P.e,fv=fwd(e),w=new THREE.Group();const m=new THREE.Mesh(G.orb,bladeOrbMat);m.scale.setScalar(0.9);w.add(m);
  w.position.set(e.pos.x+fv.x*0.8,1.2*e.scale,e.pos.z+fv.z*0.8);scene.add(w);play('magic');
  arrows.push({m:w,v:new V3(fv.x*14,0,fv.z*14),dmg:playerAtk().dmg*0.75,life:1.0,team:'ally',magic:true,by:P.e});}
let bolts=[];const boltMat=new THREE.LineBasicMaterial({color:0xfff27a,transparent:true,toneMapped:false});
function boltLine(a,b){const pts=[],n=7;for(let i=0;i<=n;i++){const k=i/n,j=i>0&&i<n;pts.push(new V3(a.x+(b.x-a.x)*k+(j?rand(-.3,.3):0),1.2+(j?rand(-.35,.35):0),a.z+(b.z-a.z)*k+(j?rand(-.3,.3):0)));}
  const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),boltMat.clone());scene.add(l);bolts.push({l,t:0.22});}
function bladeEffect(hits){const k=P.bladeSel;if(!k)return;let used=false;
  if(k==='magic'){bladeOrb();used=true;}
  else if(hits.length){used=true;
    for(const t of hits){const hp=new V3(t.pos.x,1.2*t.scale,t.pos.z);if(t.dead)continue;
      if(k==='fire'){t.burn=3;t.burnDps=Math.max(t.burnDps||0,9+level*1.6);sparks(hp,0xff7a1a,8);}
      else if(k==='ice'){t.slow=Math.max(t.slow||0,2.6);if(!t.boss&&!t.heavy){if(t.state==='wind'){t.state='idle';t.cd=0.6;}t.stagger=Math.max(t.stagger,0.5);}sparks(hp,0xbff0ff,8);}}
    if(k==='fire')play('ignite');else if(k==='ice')play('chill');
    else{play('zap');const seen=new Set(hits),dmg=playerAtk().dmg*0.6;let from=hits[0];boltLine(P.e.pos,from.pos);
      for(let j=0;j<3;j++){let nb=null,bd=6;for(const t of enemies){if(t.dead||t.spawnT<1||seen.has(t))continue;const d=Math.hypot(t.pos.x-from.pos.x,t.pos.z-from.pos.z);if(d<bd){bd=d;nb=t;}}
        if(!nb)break;boltLine(from.pos,nb.pos);seen.add(nb);applyDamage(nb,dmg,from.pos,3,P.e);sparks(new V3(nb.pos.x,1.2,nb.pos.z),0xfff27a,8);from=nb;}}}
  if(used)useCharge();}
function updateBladeHud(){const b=document.querySelector('.ab[data-k=blade]'),any=bladeAny();b.classList.toggle('on',any);if(!any)return;const s=P.bladeSel;
  b.style.background=s?BLADES[s].bg:'linear-gradient(#9aa3ad,#4a525c)';$('bladeN').textContent=s?P.blade[s]+'×':'aus';$('bladeL').textContent=s?BLADES[s].s:'Klinge';}

