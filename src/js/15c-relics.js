// ===== Relikte: dauerhafte Sondereffekte für einen Durchlauf
const RELICS={
  vampir:{i:'🦷',n:'Vampirzahn',d:'Deine Treffer heilen dich um 8 % des verursachten Schadens'},
  henker:{i:'🪓',n:'Henkersbeil',d:'+75 % Schaden gegen angeschlagene Gegner unter 30 % Lebenskraft'},
  klee:{i:'🍀',n:'Glücksklee',d:'+15 % Chance auf kritische Treffer (1,8-facher Schaden)'},
  dornen:{i:'🌵',n:'Dornenschild',d:'Geblockte Nahkampftreffer schlagen mit 80 % auf den Angreifer zurück'},
  frost:{i:'❄️',n:'Frostherz',d:'Wer dich im Nahkampf trifft, wird 2 s lang stark verlangsamt'},
  phoenix:{i:'🪶',n:'Phönixfeder',d:'Einmal pro Level: Statt zu fallen stehst du mit 40 % Lebenskraft in einer Feuerexplosion wieder auf'},
  funken:{i:'🔥',n:'Funkenflug',d:'Deine Ausweichrolle hinterlässt eine Feuerspur – mit aktiver Feuerklinge doppelt so heiß'},
  sturm:{i:'👢',n:'Sturmstiefel',d:'Ausweichen lädt doppelt so schnell auf, und die Rolle stößt Gegner um'},
  blut:{i:'🩸',n:'Blutrausch',d:'Jeder Sieg verkürzt die Abklingzeit deiner Spezialangriffe um 1,5 s',ok:()=>Object.values(P.ab).some(v=>v>0)},
  trommel:{i:'🥁',n:'Kriegstrommel',d:'Helfer in deiner Nähe machen +25 % Schaden und heilen sich langsam',ok:()=>allies.some(a=>!a.dead)},
  gier:{i:'✋',n:'Gierige Hand',d:'Münzen fliegen dir von weitem zu, Münzen und Truhen bringen +50 % Gold'},
  karte:{i:'🗺️',n:'Schatzkarte',d:'In jeder Arena wartet eine zweite Schatztruhe'}
};
const TROMMEL_R=8;
function hasRelic(k){return !!(P.relics&&P.relics[k]);}
function relicChoices(n){return shuffle(Object.keys(RELICS).filter(k=>!P.relics[k]&&(!RELICS[k].ok||RELICS[k].ok()))).slice(0,n);}
function addRelic(k){P.relics[k]=1;renderRelicHud();if(Object.keys(P.relics).length>=5)unlock('relics');}
function renderRelicHud(){$('relicTxt').innerHTML=Object.keys(P.relics).map(k=>`<i title="${RELICS[k].n}: ${RELICS[k].d}"${k==='phoenix'&&P.phoenixUsed?' class="used"':''}>${RELICS[k].i}</i>`).join('');}
function relicListHtml(){const ks=Object.keys(P.relics);return ks.length?ks.map(k=>`<div><b>${RELICS[k].i} ${RELICS[k].n}</b> ${RELICS[k].d}</div>`).join(''):'';}
function relicLevelStart(){P.phoenixUsed=false;P.vamp=0;renderRelicHud();}
function nearPlayer(a,r){return !P.e.dead&&Math.hypot(a.pos.x-P.e.pos.x,a.pos.z-P.e.pos.z)<r;}
function relicDmgMul(by,t){let m=1;
  if(by===P.e){if(P.relics.henker&&t.hp<t.maxHp*0.3)m*=1.75;}
  else if(by.ally&&P.relics.trommel&&nearPlayer(by,TROMMEL_R))m*=1.25;
  return m;}
function relicCrit(by){return by===P.e&&P.relics.klee?0.15:0;}
function relicAfterHit(t,by,amount,dmg,blocked){
  if(by===P.e&&!t.isPlayer&&P.relics.vampir&&!P.e.dead){
    if(P.e.hp>=P.e.maxHp)P.vamp=0;else{P.vamp=(P.vamp||0)+dmg*0.08;const h=Math.floor(P.vamp);
      if(h>=1){P.vamp-=h;P.e.hp=Math.min(P.e.maxHp,P.e.hp+h);floatText(new V3(P.e.pos.x,2.3*P.e.scale,P.e.pos.z),'+'+h,'#8dff9a',14);}}}
  if(t.isPlayer&&!by.isPlayer&&!by.ally&&!by.ranged&&!by.dead){
    if(blocked&&P.relics.dornen){sparks(new V3(by.pos.x,1.3*by.scale,by.pos.z),0x7ad04a,8);applyDamage(by,amount*0.8,t.pos,6);}
    if(!blocked&&P.relics.frost&&!by.dead){by.slow=Math.max(by.slow||0,2);sparks(new V3(by.pos.x,1.2*by.scale,by.pos.z),0xbff0ff,8);play('chill',by.pos,0.05);}}
}
function relicRevive(){if(!P.relics.phoenix||P.phoenixUsed)return false;P.phoenixUsed=true;const e=P.e,c=new V3(e.pos.x,1,e.pos.z);
  e.hp=Math.round(e.maxHp*0.4);e.invuln=1.5;shake=0.5;play('fire');play('heal');
  floatText(new V3(e.pos.x,2.8*e.scale,e.pos.z),'Phönix!','#ffb22a',28);sparks(c,0xff8a2a,26);sparks(c,0xffd84a,14);
  const m=new THREE.Mesh(new THREE.RingGeometry(0.85,1,48),new THREE.MeshBasicMaterial({color:0xffa02a,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.set(e.pos.x,0.12,e.pos.z);scene.add(m);waves.push({m,r:4.5,t:0});
  for(const t of enemies){if(t.dead||t.spawnT<1)continue;if(Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z)>4.5+t.radius)continue;
    applyDamage(t,20+level*3,e.pos,14);t.burn=3;t.burnDps=Math.max(t.burnDps||0,8+level*1.5);}
  renderRelicHud();unlock('phoenix');toast('Die Phönixfeder rettet dich – einmal pro Level');return true;}
function relicOnKill(t){if(!P.relics.blut)return;for(const k in P.abCd)if(P.ab[k]>0)P.abCd[k]=Math.max(0,P.abCd[k]-1.5);}
function relicDodgeStart(){P.rollHit=new Set();P.trailT=0;}
function relicDodge(dt){const e=P.e;
  if(P.relics.funken){P.trailT-=dt;if(P.trailT<=0){P.trailT=0.07;makeFire(new V3(e.pos.x,0,e.pos.z),0.85,4,2.4,(6+level*1.3)*(P.bladeSel==='fire'?2:1));}}
  if(P.relics.sturm)for(const t of enemies){if(t.dead||t.spawnT<1||P.rollHit.has(t))continue;
    if(Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z)<e.radius+t.radius+0.45){P.rollHit.add(t);applyDamage(t,5+level,e.pos,t.boss?4:12);
      if(!t.boss){t.stagger=Math.max(t.stagger,0.7);if(t.state==='wind'){t.state='idle';t.cd=0.5;}}}}}
function relicTick(dt){if(!P.relics.trommel)return;for(const a of allies)if(!a.dead&&a.hp<a.maxHp&&nearPlayer(a,TROMMEL_R))a.hp=Math.min(a.maxHp,a.hp+a.maxHp*0.015*dt);}
