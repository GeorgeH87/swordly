// ===== Beute: Münzen und Schatztruhen
const coinGeo=new THREE.CylinderGeometry(0.17,0.17,0.05,14),coinMat=mat(0xf0b93a,{metalness:.85,roughness:.25,emissive:0x6a4500,emissiveIntensity:.5});
let loot=[];
function dropCoins(p,val){const g=new THREE.Group();for(let i=0;i<3;i++){const c=new THREE.Mesh(coinGeo,coinMat);c.position.set(rand(-.12,.12),0.03+i*0.055,rand(-.12,.12));c.castShadow=true;g.add(c);}
  g.position.set(p.x+rand(-.4,.4),0,p.z+rand(-.4,.4));scene.add(g);loot.push({g,val,t:rand(0,3),coin:true});}
function spawnChest(){let x=0,z=0;for(let k=0;k<30;k++){const a=rand(0,Math.PI*2),r=rand(R*0.35,R*0.82);x=Math.sin(a)*r;z=Math.cos(a)*r;
    if(Math.hypot(x-P.e.pos.x,z-P.e.pos.z)>7&&(!fort.on||Math.hypot(x-fort.x,z-fort.z)>FT.rOut+1.5))break;}
  const wood=mat(0x7a4a22,{roughness:.8}),gold=mat(0xe0b040,{metalness:.85,roughness:.3}),g=new THREE.Group();
  g.add(M(G.box,wood,0.9,0.5,0.6,0,0.25,0));g.add(M(G.box,gold,0.94,0.07,0.64,0,0.5,0));g.add(M(G.box,gold,0.12,0.5,0.62,0,0.25,0));
  const lid=new THREE.Group();lid.position.set(0,0.5,-0.3);lid.add(M(G.box,wood,0.9,0.22,0.6,0,0.11,0.3));lid.add(M(G.box,gold,0.12,0.24,0.62,0,0.11,0.3));g.add(lid);
  const gm=new THREE.SpriteMaterial({map:dotTex,color:0xffd060,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.5}),gl=new THREE.Sprite(gm);gl.scale.setScalar(2.6);gl.position.y=0.7;g.add(gl);
  g.position.set(x,0,z);g.rotation.y=rand(0,6);scene.add(g);loot.push({g,lid,gl,chest:true,val:Math.round(30+level*9),t:0,open:0,mats:[wood,gold,gm]});}
function lootVal(l){return Math.round(l.val*(hasRelic('gier')?1.5:1));}
function collect(l){const v=lootVal(l);P.gold+=v;play('coin');floatText(new V3(l.g.position.x,1.6,l.g.position.z),'+'+v+' Gold','#f0b93a',l.chest?24:16);
  if(l.chest){sparks(new V3(l.g.position.x,0.8,l.g.position.z),0xffd060,22);toast('Schatztruhe! +'+v+' Gold');featChest();play('buy');}else l.done=true;}
function updateLoot(dt){const p=P.e.pos;for(const l of loot){if(l.done)continue;l.t+=dt;const d=Math.hypot(l.g.position.x-p.x,l.g.position.z-p.z);
    if(l.coin){l.g.rotation.y+=dt*3;l.g.position.y=0.05+Math.abs(Math.sin(l.t*4))*0.08;
      if(!P.e.dead&&d<(hasRelic('gier')?9:3.4)){const k=Math.min(1,dt*7);l.g.position.x+=(p.x-l.g.position.x)*k;l.g.position.z+=(p.z-l.g.position.z)*k;}
      if(!P.e.dead&&d<0.8)collect(l);}
    else if(l.open>0){l.open+=dt;l.lid.rotation.x=-Math.min(1,l.open*3)*1.9;l.gl.material.opacity=Math.max(0,0.5-l.open*0.3);if(l.open>3)l.done=true;}
    else{l.gl.material.opacity=0.3+Math.sin(l.t*3)*0.2;if(!P.e.dead&&d<1.5){l.open=0.001;collect(l);}}}
  loot=loot.filter(l=>{if(l.done){scene.remove(l.g);(l.mats||[]).forEach(m=>m.dispose());}return !l.done;});}
function collectAllCoins(){let sum=0;for(const l of loot)if(l.coin&&!l.done){sum+=lootVal(l);l.done=true;}if(sum){P.gold+=sum;toast('Liegengebliebene Münzen eingesammelt: +'+sum+' Gold');}}
function clearLoot(){for(const l of loot){scene.remove(l.g);(l.mats||[]).forEach(m=>m.dispose());}loot=[];}

